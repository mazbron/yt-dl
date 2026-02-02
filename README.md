# 🎥 YouTube Downloader (Node.js)

A powerful, self-hosted YouTube downloader featuring both a premium Web UI and a robust Command Line Interface (CLI). Built with Node.js and `yt-dlp`.

## ✨ Features
- **Web UI**: Modern, dark-themed interface with real-time progress.
- **CLI Support**: Scriptable command-line tool.
- **Batched Downloads**: Support for Channels and Playlists.
- **Smart History**: Tracks downloaded videos to prevent duplicates.
- **Quality Control**: Select specific resolutions or Audio-only.
- **No Global Dependencies**: Includes standalone `yt-dlp` binary.

---

## 🚀 Installation

### 1. Prerequisites
Ensure you have the following installed on your system:
- **Node.js** (v14 or higher)
- **FFmpeg** (Required for merging best video + audio streams)
  ```bash
  # Linux (Ubuntu/Debian)
  sudo apt update && sudo apt install ffmpeg
  ```

### 2. Setup (If not already done)
Open a terminal in the project directory and install dependencies:
```bash
cd yt-downloader
npm install
```

---

## 🖥️ Usage

### Option A: Web Interface (GUI)
The easiest way to use the downloader.
1. Start the server:
   ```bash
   npm start
   ```
2. Open your browser and navigate to:
   `http://localhost:3000`

### Option B: Command Line Interface (CLI)
Use the downloader directly from your terminal.

**Basic Syntax:**
```bash
npm run cli "<URL>" -- [OPTIONS]
```
*(Note: The `--` after `npm run cli` is required to pass arguments to the script)*

#### 🔧 Available Options (Flags)

| Flag | System | Description |
| :--- | :--- | :--- |
| `-p, --playlist` | Boolean | Enable playlist/channel processing. |
| `-l, --limit <n>` | Number | Max number of videos to download (Playlist mode only). |
| `-q, --quality <val>` | String | Set quality. Values: `best`, `1080`, `720`, `480`, `audio`. |
| `-h, --help` | - | Display help information. |

#### 💡 Examples

**1. Download a single video (Best Quality)**
```bash
npm run cli "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```

**2. Download Audio Only (MP3/M4A)**
```bash
npm run cli "https://www.youtube.com/watch?v=dQw4w9WgXcQ" -- --quality audio
```

**3. Download a Playlist (Top 5 videos only)**
```bash
npm run cli "https://www.youtube.com/playlist?list=PL..." -- --playlist --limit 5
```

**4. Download a Channel (1080p limit)**
```bash
npm run cli "https://www.youtube.com/@ChannelName/videos" -- --playlist --quality 1080
```

---

## 📂 Output
- All downloads are saved to the `downloads/` folder.
- Download history is stored in `history.txt` to avoid re-downloading the same videos in the future.
