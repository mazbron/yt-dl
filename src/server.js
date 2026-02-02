const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const open = require('open');
const Downloader = require('./core/handler');
const fs = require('fs-extra');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// middleware
app.use(express.static(path.join(__dirname, '../public')));
app.use('/downloads', express.static(path.join(__dirname, '../downloads')));

// Socket Logic
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // List existing downloads
    const downloadsDir = path.join(__dirname, '../downloads');
    fs.readdir(downloadsDir, (err, files) => {
        if (!err) {
            // Filter only video files roughly
            const valid = files.filter(f => !f.endsWith('.part') && !f.endsWith('.ytdl'));
            socket.emit('file-list', valid);
        }
    });

    socket.on('start-download', async (data) => {
        const { url, quality, limit, playlist } = data;

        socket.emit('log', `[Server] Starting download for: ${url}`);

        const downloader = new Downloader();

        // Forward events
        downloader.on('log', (msg) => {
            socket.emit('log', msg);
        });

        downloader.on('error-log', (msg) => {
            socket.emit('log', `[ERR] ${msg}`);
        });

        downloader.on('progress', (percent) => {
            socket.emit('progress', percent);
        });

        downloader.on('done', () => {
            socket.emit('done');
            socket.emit('log', '[Server] Download finished successfully.');

            // Refresh file list
            fs.readdir(downloadsDir, (err, files) => {
                if (!err) {
                    const valid = files.filter(f => !f.endsWith('.part') && !f.endsWith('.ytdl'));
                    socket.emit('file-list', valid);
                }
            });
        });

        downloader.on('error', (err) => {
            socket.emit('error', err.message);
            socket.emit('log', `[Server] CRITICAL ERROR: ${err.message}`);
        });

        try {
            await downloader.download(url, {
                quality: quality,
                limit: limit ? parseInt(limit) : null,
                isPlaylist: playlist
            });
        } catch (e) {
            // Error handled by event listener above
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
