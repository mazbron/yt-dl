const socket = io();

const urlInput = document.getElementById('urlInput');
const qualityInput = document.getElementById('qualityInput');
const playlistInput = document.getElementById('playlistInput');
const limitInput = document.getElementById('limitInput');
const downloadBtn = document.getElementById('downloadBtn');

const progressBar = document.getElementById('progressBar');
const statusText = document.getElementById('statusText');
const terminalLogs = document.getElementById('terminalLogs');
const fileList = document.getElementById('fileList');
const optionsPanel = document.getElementById('optionsPanel');

// Toggle Options
let optionsVisible = false;
function toggleOptions() {
    optionsVisible = !optionsVisible;
    optionsPanel.style.display = optionsVisible ? 'grid' : 'none';
    document.querySelector('.arrow').style.transform = optionsVisible ? 'rotate(180deg)' : 'rotate(0deg)';
}

// Playlist input affects Limit input
playlistInput.addEventListener('change', (e) => {
    document.getElementById('limitGroup').style.display = e.target.checked ? 'block' : 'none';
});

// Download Action
downloadBtn.addEventListener('click', () => {
    const url = urlInput.value.trim();
    if (!url) return alert('Please enter a URL');

    const options = {
        url: url,
        quality: qualityInput.value,
        playlist: playlistInput.checked,
        limit: limitInput.value
    };

    // Reset UI
    progressBar.style.width = '0%';
    statusText.innerText = 'Initializing...';
    statusText.style.color = '#fff';
    downloadBtn.disabled = true;
    downloadBtn.innerText = 'DOWNLOADING...';

    socket.emit('start-download', options);
});

// Socket Events
socket.on('log', (msg) => {
    const div = document.createElement('div');
    div.className = 'log-line';
    div.innerText = `> ${msg}`;
    terminalLogs.appendChild(div);
    terminalLogs.scrollTop = terminalLogs.scrollHeight; // Auto scroll
});

socket.on('progress', (percent) => {
    progressBar.style.width = `${percent}%`;
    statusText.innerText = `Downloading: ${percent}%`;
});

socket.on('done', () => {
    statusText.innerText = 'Download Completed Successfully';
    statusText.style.color = '#00f2ff';
    downloadBtn.disabled = false;
    downloadBtn.innerText = 'INITIALIZE DOWNLOAD';
});

socket.on('error', (msg) => {
    statusText.innerText = 'Error Occurred';
    statusText.style.color = '#ff0055';
    downloadBtn.disabled = false;
    downloadBtn.innerText = 'RETRY DOWNLOAD';
});

socket.on('file-list', (files) => {
    fileList.innerHTML = '';
    if (files.length === 0) {
        fileList.innerHTML = '<div style="color:var(--text-dim); text-align:center;">No files yet</div>';
        return;
    }

    files.forEach(f => {
        const item = document.createElement('div');
        item.className = 'file-item';
        // Simple file mapping
        let icon = '🎬';
        if (f.endsWith('.mp3') || f.endsWith('.m4a')) icon = '🎵';
        if (f.endsWith('.jpg') || f.endsWith('.webp')) icon = '🖼';

        item.innerHTML = `<span class="file-icon">${icon}</span> ${f}`;
        fileList.appendChild(item);
    });
});
