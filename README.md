# ? TARS — AI Neural Thread Humanoid Avatar

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![WebGL](https://img.shields.io/badge/WebGL-2.0-cyan.svg)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black.svg)](https://threejs.org/)

**TARS** is an interactive, real-time, audio-reactive WebGL humanoid avatar engineered from intricate glowing cold-ice wire filaments. Designed as a next-generation visual identity, speaking head, and tactical neural core for AI assistants, conversational agents, and streaming interfaces.

![TARS Neural Avatar](assets/head_threads.png)

---

## ? Key Capabilities

### 1. ?? 4-Corner Thread Convergence & Manifestation
- Starts in a low-power, dormant dark void standby mode.
- When summoned via voice or text containing **"TARS"** (e.g. *"wakeup TARS"*, *"hey TARS"*, *"hello TARS"*):
  - Automatically activates fullscreen.
  - Metallic wire filaments stream inward from all four screen corners over 2 seconds, physically assembling the humanoid figure in the center.
  - TARS announces *"TARS is ready for your service, sir."* with the synchronized voice waveform before transitioning to IDLE.

### 2. ?? Cold-Ice Uniform Shading & Synaptic Light Impulses
- Uniform glacial ice core (#c0e6ff) and arctic ice tone (#66a6eb) lighting across the head, face, neck, and torso.
- High-frequency synaptic electrical impulses illuminate directly along fine wire filaments.

### 3. ?? Dual Harmonic State Waveforms
- **Speaking Mode (SPEAKING)**:
  - High-tech horizontal audio waveform across the mouth aperture with central laser baseline beam, dense vertical equalizer teeth (550Hz), and multi-harmonic frequency spikes (120Hz, 240Hz, 480Hz, 850Hz) glowing in electric cyan and laser-white.
- **Listening Mode (LISTENING)**:
  - Ultra-fine longitudinal acoustic wave bars radiating outward from the ear coordinates in real-time response to incoming microphone frequencies.
- **Thinking Mode (THINKING)**:
  - High-speed neural synaptic vortex and cranial aurora flaring across the upper crown matrix.

### 4. ??? Multi-Modal Voice & Input Engine
- **Wake Word Recognition**: Always-on passive speech recognition listening for *"TARS"*.
- **Live Microphone Reactive**: Connects to the Web Audio API with real-time FFT frequency band analysis (Bass, Mid, Treble).
- **Text-to-Speech (TTS) Integration**: Built-in speech synthesis with phoneme-synchronized visual waveform output.
- **Full State Capsule & Quick-Speak**: Interactive frosted glass status indicator pill with an instant one-click "SPEAK" trigger.

---

## ?? Quick Start

### 1. Launch with Python
Run the included multi-threaded launcher:
`ash
python server.py
`
This automatically boots a local HTTP server and opens http://localhost:8000 in your default browser.

### 2. Direct Web Server
You can also serve using Node.js or any static file server:
`ash
npx serve .
`

---

## ?? Hotkeys & Controls

| Shortcut | Action |
|---|---|
| Space or M | Toggle Live Microphone / Listening Mode |
| F | Toggle Fullscreen Mode |
| H | Toggle HUD Overlays |
| Enter | Focus / Reveal Command Input Bar |
| 1 | Force State: **IDLE** |
| 2 | Force State: **LISTENING** |
| 3 | Force State: **THINKING** |
| 4 | Force State: **SPEAKING** |

---

## ?? API Bridge Integration

Access the global bridge instance via window.avatarBridge or window.avatar:

`javascript
// 1. Wake up and manifest TARS
await avatar.awaken("Sir", "TARS is ready for your service, sir.");

// 2. Set Avatar State
avatar.setState('thinking'); // 'idle' | 'listening' | 'thinking' | 'speaking'

// 3. Trigger Speech
avatar.speak("Analyzing tactical parameters.", {
  onComplete: () => {
    avatar.setState('idle');
  }
});

// 4. Send TARS to Sleep / Standby
avatar.sleep();
`

---

## ?? Repository Structure

`
TARS/
+-- assets/
¦   +-- head_threads.png      # High-resolution metallic filament artwork
¦   +-- head_threads.jpg      # Fallback source texture
+-- css/
¦   +-- style.css             # Cyberpunk UI, state capsule & HUD styles
+-- js/
¦   +-- shaders.js            # GLSL fragment & vertex shaders for WebGL
¦   +-- avatar.js             # Three.js scene, state machine & manifestation
¦   +-- audio.js              # Web Audio API analyzer & FFT spectrum engine
¦   +-- api-bridge.js         # Integration bridge for external AI backends
¦   +-- main.js               # Event loop, hotkeys, speech & wake-word engine
+-- server.py                 # Multi-threaded Python server & browser launcher
+-- index.html                # Main application entry point
+-- README.md                 # Project documentation
`

---

## ?? License
MIT License. Created by [Gurshameer](https://github.com/Gurshameer).
