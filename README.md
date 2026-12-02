# X Space Music Mixer

> Mix YouTube (or any Chrome tab) audio with your microphone directly into **X Spaces** — pure Chrome Extension, zero local apps, zero virtual audio drivers.

[English](#english) | [中文](#中文)

---

## English

### Features

- **Zero Virtual Audio Drivers**: No BlackHole, VB-Cable, or loopback apps required. Runs 100% inside Chrome via Web Audio API (`48 kHz` stereo).
- **Tab + Mic Real-Time Mixing**: Capture audio from YouTube, Spotify Web, or any Chrome tab and mix it seamlessly with your microphone into X Spaces.
- **Independent Controls & Live Meters**: Separate volume sliders (`0%–150%`), mute toggles, and real-time level meters for both music and voice.
- **One-Click Ducking**: Instantly lower music volume to `22%` while speaking, then restore with one click.
- **Hi-Fi Music Mode**: Disables WebRTC noise suppression, echo cancellation, and auto-gain control so music isn't crushed by voice-chat filters.
- **Bluetooth Headset Protection**: Automatically prefers non-Bluetooth mics (e.g., MacBook built-in mic) so your Bluetooth headphones stay in high-quality A2DP stereo instead of switching to muffled HFP hands-free mode.
- **Draggable Floating UI**: Drag either the collapsed **Space Mixer** pill or the expanded panel anywhere on screen; position is clamped to the viewport and saved automatically.
- **Local & Private**: No backend, no telemetry, no extra Chrome permissions—everything runs locally on `x.com` / `twitter.com`.

### Installation

1. Clone or download this repository:
   ```bash
   git clone https://github.com/oakvillechen/x-space-music-mixer.git
   ```
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `x-space-music-mixer` folder.

### Usage

1. **Tab 1**: Open YouTube (or any music site) and start playing audio.
2. **Tab 2**: Open `https://x.com` and refresh the page — a **Space Mixer** pill appears on screen (drag it anywhere you like).
3. Click **Space Mixer** → click **接入 YouTube 标签页 (Connect Tab)** → choose your music tab in the picker and make sure **"Also share tab audio"** is checked at the bottom-left.
4. Join an X Space as a speaker and unmute. The status switches to **Space 已接入混音**, and both level meters will bounce as music and voice stream together.

### How It Works

- `mixer.js` injects at `document_start` (`world: "MAIN"`) and wraps `navigator.mediaDevices.getUserMedia`.
- When X Space requests microphone audio, the extension routes your mic and the captured tab audio (`getDisplayMedia`) through Web Audio `GainNode`s and `AnalyserNode`s into a single `MediaStreamAudioDestinationNode` returned to X Space.
- `ui.js` mounts an isolated Shadow DOM floating controller at `document_idle`.

---

## 中文

纯 Chrome 插件，**零本地 App、零虚拟声卡**（无需 BlackHole / VB-Cable），通过 Web Audio API 将 YouTube（或任意 Chrome 标签页）音频与你的麦克风实时混音送进 **X Space**。

### 核心功能

- **零虚拟声卡**：纯浏览器内混音（48 kHz 立体声），装完即用，不改动系统音频设置。
- **独立音量与实时电平条**：音乐和人声各自独立音量滑块（0%–150%）、静音/闭麦开关及实时电平条。
- **一键压低音乐（Ducking）**：说话时一键将音乐降至 22%，说完一键恢复。
- **保真音乐模式**：关闭 WebRTC 降噪、回声消除与自动增益，避免音乐被语音算法压扁失真。
- **蓝牙耳机防降质**：默认优先选用 MacBook 内置麦等非蓝牙麦克风，避免蓝牙耳机被迫切到低音质 HFP 通话模式，始终保持 A2DP 高音质立体声。
- **自由拖拽悬浮窗**：收起状态的胶囊和展开后的面板均可自由拖动到屏幕任意位置，自动防出界并记忆位置。
- **纯本地运行**：无后端、无追踪、零额外扩展权限，仅在 `x.com` / `twitter.com` 本地生效。

### 安装步骤

1. 克隆或下载本仓库：
   ```bash
   git clone https://github.com/oakvillechen/x-space-music-mixer.git
   ```
2. Chrome 打开 `chrome://extensions/`
3. 打开右上角 **开发者模式**
4. 点击 **加载已解压的扩展程序**，选择 `x-space-music-mixer` 文件夹

### 使用方法

1. **Tab 1**：打开 YouTube（或其他音乐网页）正常播歌（蓝牙耳机直接听）
2. **Tab 2**：打开 `x.com` 并刷新页面，屏幕上会出现 **Space Mixer** 悬浮胶囊（可随意拖拽摆放）
3. 点开 **Space Mixer** → 点击 **接入 YouTube 标签页** → 在弹窗中选择你的音乐标签页（**务必勾选左下角「同时分享标签页音频」**）
4. 正常进入 X Space 上麦/开麦，状态变为 **Space 已接入混音**，音乐和人声两条电平条跳动即代表混音正在推流

### 蓝牙耳机防降质说明

插件默认优先选择 `MacBook Pro Microphone`（自动避开蓝牙耳机麦），确保你的蓝牙耳机始终工作在 A2DP 高音质立体声模式；也可以在面板下拉菜单中手动切换任意麦克风。

---

## License

[MIT](./LICENSE)
