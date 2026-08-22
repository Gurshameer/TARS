# ⚡ TARS - Tactical AI Neural Command Center & Avatar

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![WebGL](https://img.shields.io/badge/WebGL-2.0-cyan.svg)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black.svg)](https://threejs.org/)
[![FastAPI / Web Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API-teal.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

**TARS** is an interactive, real-time, audio-reactive WebGL humanoid avatar and **Tactical AI Command Center** engineered from glowing cold-ice wire filaments. Featuring full multi-agent orchestration, live telemetry sparklines, Push-to-Talk speech recognition, and zero-hold optical warp transitions into the **TARS PRIME Command Center**.

---

## 📸 Interface Showcases

### 1. 🌌 Holographic 3D Avatar HUD & Dialogue Stream
![TARS Holographic 3D Avatar HUD](assets/screenshots/tars_avatar_hud.png)

### 2. 🎛️ TARS PRIME AI Command Center Dashboard
![TARS PRIME AI Command Center Dashboard](assets/screenshots/tars_prime_dashboard.png)

---

## 🚀 Key Capabilities

### 1. 🧠 Seamless Head-to-Dashboard Warp Transition
- **Universal Trigger**: Say or type any phrase containing `"dashboard"` (e.g., *"show me dashboard"*, *"goto dashboard"*, *"open command center"*).
- **Phased Fluid Sequence**:
  1. Holographic HUD widgets, status capsules, and dialogue stream cleanly disperse outward.
  2. The camera smoothly accelerates with sinusoidal ease **directly into the cerebral brain / head core** (`targetOffsetY: -1.40`).
  3. An optical midpoint cross-fade dissolves directly into the **TARS PRIME Command Center Dashboard** with zero pauses or black frames.
- **Reverse Flow**: Click **`AVATAR VIEW`** or say *"back to avatar"* to seamlessly zoom back out from the head into center posture as widgets glide back into place.

### 2. 🤖 Connected Agents Cluster & Management
- **Connected Agents Grid**: Dynamic status cards for `Research Agent`, `Code Agent`, `Data Agent`, `Testing Agent`, and `Deploy Agent` with live progress meters, task ratios, and uptime timers.
- **+ ADD AGENT Modal**: Deploy new custom nodes with preset archetype chips (🛡️ Security, 👁️ Vision, 🎙️ Audio, ⚡ Optimizer, 💾 DB Sync), custom mission directives, initial status, and CPU core allocation sliders.
- **VIEW ALL Connected Agents Roster**: Tactical multi-agent table with search filtering, status count tabs (`ALL`, `ACTIVE`, `BUSY`, `STANDBY`, `IDLE`), and action controls (`PAUSE/RESUME`, `REASSIGN`, `TERMINATE`).
- **Individual Agent Profile Modal**: Click any agent card to inspect its full operational profile, sub-tasks checklist, telemetry meters (CPU load, VRAM, Latency), transmission trace, and direct instruction dispatch console.

### 3. 🎙️ Dual-Mode Push-to-Talk & Dialogue Stream
- **Hold <kbd>Space</kbd> Push-to-Talk**: Live speech recognition streams directly into the active command bar (on both Avatar HUD and TARS PRIME Dashboard) without premature buffer loss.
- **Dialogue Stream**: Interactive transcript tracking conversational history with instant verbal responses from TARS.
- **Acoustic Echo Prevention**: Speech recognition automatically suspends during TTS playback to avoid audio feedback loops.

### 4. 📊 Live Telemetry & Waveform Visualizers
- **Real-Time Oscillating Sparklines**: Animated live canvas telemetry monitors for CPU (42%), Memory (58%), GPU (31%), and Network (68%).
- **Audio Sine Waveform**: Dynamic audio visualizer reacting in real-time to speech synthesis and microphone input.
- **Quantum Orbital Core**: High-tech canvas particle vortex and rotating orbital rings.

---

## ⚡ Quick Start

### 1. Launch with Python Server
```bash
python server.py
```
Boots the server and opens `http://localhost:8000` in your default browser.

### 2. Direct Static Server
```bash
npx serve .
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| **<kbd>Space</kbd> (Hold)** | Push-to-Talk speech recognition (Avatar HUD & Dashboard) |
| **<kbd>Esc</kbd>** | Close active modal / Return from Dashboard to Avatar View |
| **<kbd>F</kbd>** | Toggle Fullscreen Mode |
| **<kbd>1</kbd> - <kbd>4</kbd>** | Manual Avatar State switch (`IDLE`, `LISTENING`, `THINKING`, `SPEAKING`) |

---

## 📄 License
MIT License. Crafted for next-generation agentic pair programming and tactical AI commanding.