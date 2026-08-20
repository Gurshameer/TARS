# ?? TARS — Tactical AI Neural Command Center & Avatar

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![WebGL](https://img.shields.io/badge/WebGL-2.0-cyan.svg)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black.svg)](https://threejs.org/)

**TARS** is an interactive, real-time, audio-reactive WebGL humanoid avatar and Tactical AI Command Center engineered from glowing cold-ice wire filaments. Featuring full multi-agent orchestration, live telemetry, and multi-harmonic audio waveforms.

![TARS Tactical AI Command Center](assets/tars_command_center.png)

---

## ? Key Capabilities

### 1. ? Standby Awakening & 4-Corner Thread Convergence
- Starts in a low-power, dormant dark void standby mode with a sleek centered command bar.
- When summoned via voice or text containing **"TARS"** (e.g. *"wakeup TARS"*, *"tars"*, *"hello TARS"*):
  - Automatically requests **Fullscreen mode**.
  - Cold-ice filaments stream inward from all four screen corners, physically assembling the humanoid figure in the center.
  - Tactical HUD widgets appear concurrently around TARS.
  - TARS announces: **"Agent TARS at your service sir !"** before settling into `IDLE` ready state.

### 2. ??? Tactical AI Command Center HUD
- **Status Widget**: Live status monitor featuring an animated **Quantum Particle Corona Vortex** and anamorphic starburst lens flare.
- **Active Sub-Agents Roster**: Real-time status monitors for `Research Agent`, `Data Analyst`, `Code Executor`, `Web Scraper`, and `Report Generator`.
- **System Resources Telemetry**: Dynamic CPU, Memory, and Network throughput meters.
- **Mission Control**: Concentric animated SVG radar gauge and mission objective tracker.
- **Task Queue**: Interactive queue with `IN PROGRESS`, `QUEUED`, and `DONE` states.
- **Communication Log**: Real-time event stream tracking agent communication.
- **Tactical Command Console**: Quick-action command chips (`EXECUTE TASK`, `ANALYZE DATA`, `GENERATE REPORT`, `SEARCH WEB`, `MORE`) and natural language input.

### 3. ?? Dual Harmonic State Waveforms
- **Speaking Mode ("06 | BREATH WAVE")**:
  - 16-strand fluid harmonic luminous silk ribbon wave with progressive phase shifts and central crest modulation across the mouth aperture.
- **Listening Mode ("DUAL FREQUENCY BURST")**:
  - Symmetrical multi-harmonic frequency packet waveforms with razor-thin white laser core lines radiating horizontally from both ear canals.
- **Thinking Mode (Cranial Neural Vortex)**:
  - High-speed synaptic vortex and cranial aurora flaring across the upper crown matrix.

### 4. ??? Multi-Modal Voice & Audio Reactivity
- **Speech Synthesis (TTS)**: Built-in speech synthesis with clean buffer management and phoneme-synchronized visual waveform output.
- **Live Microphone Analyzer**: Web Audio API integration with FFT frequency band analysis (Bass, Mid, Treble).
- **Speech Recognition**: Voice recognition supporting wake-word activation and hands-free commanding.

---

## ?? Quick Start

### 1. Launch with Python
Run the included launcher:
```bash
python server.py
```
This boots the local HTTP server and opens `http://localhost:8000` in your default browser.

### 2. Direct Web Server
You can also serve using Node.js or any static file server:
```bash
npx serve .
```

---

## ?? Hotkeys & Controls

| Shortcut | Action |
|---|---|
| **Space / V / M** | Toggle Live Microphone / Listening Mode |
| **F** | Toggle Fullscreen Mode |
| **Enter** | Send Command / Awaken TARS |
| **1** | Force State: **IDLE** |
| **2** | Force State: **LISTENING** |
| **3** | Force State: **THINKING** |
| **4** | Force State: **SPEAKING** |

---

## ?? Repository Structure

```
TARS/
+-- assets/
¦   +-- tars_command_center.png # Tactical AI Command Center preview
¦   +-- head_threads.png        # High-resolution metallic filament artwork
¦   +-- head_threads.jpg        # Fallback source texture
+-- css/
¦   +-- style.css               # Obsidian cyan HUD & glassmorphism styles
+-- js/
¦   +-- shaders.js              # GLSL fragment & vertex shaders for WebGL
¦   +-- avatar.js               # Three.js scene, state machine & manifestation
¦   +-- audio.js                # Web Audio API analyzer & FFT spectrum engine
¦   +-- api-bridge.js           # Integration bridge for external AI backends
¦   +-- main.js                 # Event loop, dashboard controller & hotkeys
+-- server.py                   # Multi-threaded Python server & browser launcher
+-- index.html                  # Main application entry point
+-- README.md                   # Project documentation
```

---

## ?? License
MIT License. Created by [Gurshameer](https://github.com/Gurshameer).
