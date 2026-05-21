# ClipIntelli

<p align="center">
  <img src="assets/icon.png" alt="ClipIntelli Logo" width="128" height="128">
</p>

<p align="center">
  <strong>Intelligent Clipboard Manager with AI</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Electron-42.2.0-47848F?logo=electron" alt="Electron">
  <img src="https://img.shields.io/badge/Platform-Linux%20%7C%20macOS%20%7C%20Windows-blue" alt="Platform">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

---

## Features

- **Smart Content Detection** - Automatically detects URLs, emails, phone numbers, colors, code, terminal commands, OTP codes, and images
- **AI Command Explanation** - Get instant explanations for terminal commands (powered by DeepInfra)
- **Temporal Intelligence** - Auto-expiring items based on content type (OTP expires in 2 min, text in 3 days, etc.)
- **Activity Dashboard** - GitHub-style contribution grid showing your clipboard activity
- **Color Intelligence** - Detects colors in any format (hex, rgb, hsl, CSS names) with complementary color display
- **URL Cleaning** - Automatically removes tracking parameters (UTM, fbclid, etc.)
- **Smart Pinning** - Auto-pins frequently used items and sensitive data (API keys, tokens)
- **SQLite Storage** - Fast, reliable local database

## Screenshots

| Main View | Activity Panel | Settings |
|-----------|---------------|----------|
| Clipboard history with smart badges | GitHub-style activity grid | AI configuration |

## Installation

### Ubuntu/Debian
```bash
sudo dpkg -i clipintelli_1.0.0_amd64.deb
```

### AppImage (Any Linux)
```bash
chmod +x ClipIntelli-1.0.0.AppImage
./ClipIntelli-1.0.0.AppImage
```

### From Source
```bash
git clone https://github.com/YOUR_USERNAME/clipintelli.git
cd clipintelli
npm install
npm start
```

## Usage

- **Alt+V** - Open ClipIntelli window
- **Alt+1 to Alt+5** - Quick copy items 1-5
- **P** - Pin/unpin selected item
- **Escape** - Hide window

## Build

```bash
# Linux (deb + AppImage)
npm run build:linux

# macOS
npm run build:mac

# Windows
npm run build
```

## Tech Stack

- **Electron** - Cross-platform desktop app
- **Vercel AI SDK** - Streaming AI responses
- **DeepInfra** - LLM provider (Llama 3.3 70B)
- **sql.js** - SQLite in WebAssembly
- **Vanilla JS** - No framework, pure performance

## Configuration

Open settings (gear icon) to:
- Enable/disable AI features
- Set your DeepInfra API key (free tier available)
- Configure history limit

## License

MIT
