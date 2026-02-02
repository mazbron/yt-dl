const execa = require('execa');
const path = require('path');
const fs = require('fs-extra');
const { EventEmitter } = require('events');

class Downloader extends EventEmitter {
    constructor() {
        super();
        this.binPath = path.resolve(__dirname, '../../bin/yt-dlp');
        this.downloadsDir = path.resolve(__dirname, '../../downloads');
        this.historyFile = path.resolve(__dirname, '../../history.txt');

        // Ensure directories exist
        fs.ensureDirSync(this.downloadsDir);
    }

    /**
     * Parse progress from yt-dlp stdout
     */
    parseProgress(data) {
        const str = data.toString();
        // [download]  24.5% of 10.00MiB at 2.00MiB/s ETA 00:05
        const match = str.match(/\[download\]\s+(\d+\.?\d*)%/);
        if (match) {
            return parseFloat(match[1]);
        }
        return null;
    }

    /**
     * Download video/playlist
     * @param {string} url 
     * @param {object} options 
     */
    async download(url, options = {}) {
        const {
            quality = 'best', // 'best', '1080p', '720p', etc.
            limit = null,     // Number of videos to download
            isPlaylist = false // If true, allows playlist downloading
        } = options;

        const args = [];

        // Basic Config
        args.push('--newline'); // For easier parsing
        args.push('--write-thumbnail'); // Download thumbnail
        args.push('--no-mtime'); // Don't preserve mtime (keeps file fresh)

        // Output Template
        // saves as: downloads/Title [id].ext
        args.push('-o', path.join(this.downloadsDir, '%(title)s [%(id)s].%(ext)s'));

        // History / Archive (prevent redownload)
        args.push('--download-archive', this.historyFile);

        // Quality
        if (quality === 'best') {
            args.push('-f', 'bestvideo+bestaudio/best');
        } else if (quality === 'audio') {
            args.push('-f', 'bestaudio/best');
        } else {
            // Try to match height
            // e.g. "best[height<=1080]"
            const height = parseInt(quality);
            if (!isNaN(height)) {
                args.push('-f', `bestvideo[height<=${height}]+bestaudio/best[height<=${height}]`);
            } else {
                args.push('-f', 'bestvideo+bestaudio/best');
            }
        }

        // Playlist Options
        if (isPlaylist) {
            args.push('--yes-playlist');
            if (limit) {
                args.push('--max-downloads', limit.toString());
            }
        } else {
            args.push('--no-playlist');
        }

        // The URL
        args.push(url);

        console.log(`Running yt-dlp with args: ${args.join(' ')}`);

        // Execute
        const subprocess = execa(this.binPath, args);

        subprocess.stdout.on('data', (data) => {
            const str = data.toString();
            console.log(`[STDOUT] ${str.trim()}`); // Debug log

            // Emit log event
            this.emit('log', str.trim());

            // Emit progress
            const percent = this.parseProgress(str);
            if (percent !== null) {
                this.emit('progress', percent);
            }

            // Check for file completion
            if (str.includes('[download] Destination:')) {
                // Formatting filename...
            }
        });

        subprocess.stderr.on('data', (data) => {
            const str = data.toString();
            console.error(`[STDERR] ${str.trim()}`);
            this.emit('error-log', str);
        });

        try {
            await subprocess;
            this.emit('done');
            return true;
        } catch (error) {
            this.emit('error', error);
            throw error;
        }
    }
}

module.exports = Downloader;
