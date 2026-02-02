#!/usr/bin/env node

const { Command } = require('commander');
const Downloader = require('./core/handler');
const program = new Command();
const downloader = new Downloader();

program
    .name('yt-downloader')
    .description('Download videos using yt-dlp wrapper')
    .version('1.0.0');

program
    .argument('<url>', 'URL of video or playlist')
    .option('-p, --playlist', 'Download as playlist', false)
    .option('-l, --limit <number>', 'Limit number of videos (playlist only)', parseInt)
    .option('-q, --quality <string>', 'Quality (best, 1080, 720, etc)', 'best')
    .action(async (url, options) => {
        console.log(`Starting download for: ${url}`);

        // Subscribe to events
        downloader.on('progress', (percent) => {
            process.stdout.write(`\rProgress: ${percent}%`);
        });

        downloader.on('log', (msg) => {
            // Keep stdout clean for progress bar, log only meaningful changes if needed
            // For now, let's just log "new video" etc.
            if (msg.startsWith('[download] Destination:')) {
                process.stdout.write(`\nFetching: ${msg}\n`);
            }
            if (msg.includes('recorded in archive')) {
                process.stdout.write(`\nSkipping (Already downloaded): ${msg}\n`);
            }
        });

        downloader.on('error', (err) => {
            console.error('\nERROR:', err.message);
        });

        try {
            await downloader.download(url, {
                isPlaylist: options.playlist,
                limit: options.limit,
                quality: options.quality
            });
            console.log('\nDownload Complete!');
        } catch (e) {
            console.error('\nDownload failed.');
            console.error('Exit Code:', e.exitCode);
            console.error('Signal:', e.signal);
            console.error('Short Message:', e.shortMessage);
            console.error('Original Message:', e.message);
            process.exit(1);
        }
    });

program.parse();
