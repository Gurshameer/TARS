---
name: tars-architecture
description: >-
  Architectural blueprint, state machines, and operational guidelines for TARS AI Assistant,
  including WebGL Three.js shaders, Web Audio API reactivity, Push-to-Talk speech recognition,
  holographic HUD dialogue streams, and the TARS PRIME AI Command Center.
---

# TARS AI Assistant — Architecture & Development Guide

This skill equips agents with end-to-end knowledge of the **TARS Tactical Neural AI Core**, ensuring modifications preserve audio responsiveness, 60fps WebGL rendering, and snappy user interactions.

---

## 1. System Components & File Map

| File / Directory | Purpose & Key Interfaces |
| :--- | :--- |
| **index.html** | Root document containing Standby Apex Bar, 3D Canvas, Holographic HUD, and TARS PRIME Dashboard. |
| **js/shaders.js** | Living filament simplex noise fragment & vertex GLSL shaders with `getFittedUv` aspect mapping. |
| **js/avatar.js** | Three.js scene controller, state machine (`DORMANT`, `IDLE`, `LISTENING`, `THINKING`, `SPEAKING`), and camera zoom dynamics. |
| **js/audio.js** | Web Audio FFT frequency analyzer (`uAudioBass`, `uAudioMid`, `uAudioTreble`), TTS synthesis, and `NeuralSpeechRecognizer`. |
| **js/main.js** | Application coordinator, global shortcuts (Space Push-to-Talk), holographic dialogue manager, and dashboard transitions. |
| **js/api-bridge.js** | REST/WebSocket bridge connecting UI events to backend sub-agent services. |
| **css/style.css** | Cyberpunk HUD glassmorphism, responsive grid layouts, animations, and telemetry sparklines. |
| **server.py** | Python FastAPI/Flask backend for speech-to-text, agent coordination, and dataset endpoints. |

---

## 2. Core Operational Principles

### A. 3D WebGL Avatar & Shader Coordinates
- **Aspect Ratio Containment**: `getFittedUv(uv, screenRes, imgRes, scaleFactor, offsetY)` ensures the avatar fits any monitor without distortion.
- **Head & Brain Zoom Focus**: In `getFittedUv`, the returned texture coordinate is `baseUv.y = 0.5 - (offsetY / scaleFactor)`. Because OpenGL UV 0.0 is bottom and 1.0 is top/crown:
  - Normal idle: `scale: 0.98, offsetY: -0.05`
  - Head/Brain zoom: `scale: 6.2 to 6.5, offsetY: -1.35 to -1.40`
- **Audio Reactivity**: `avatar.audioEngine` continuously updates `uAudioBass`, `uAudioMid`, `uAudioTreble`, and `uAudioLevel` (0.0 to 1.0) into the shader uniforms.

### B. Push-to-Talk & Dialogue Stream Flow
- **Hold Space**: Activates continuous streaming STT into `commandInput.value` with `autoCommitOnSilence: false` to prevent premature auto-submits.
- **Release Space**: Instantly commits the complete transcribed text, posts it to the **DIALOGUE STREAM** (`YOU: ...`), triggers TARS thinking/response, and speaks the reply aloud.
- **Microphone Echo Prevention**: Always stop speech recognition before TARS speaks TTS to prevent speaker audio loop feedback.

### C. TARS PRIME Command Center Transitions
- **Dashboard Trigger**: Any command containing `"dashboard"` or `"command center"` triggers `openPrimeDashboard()`.
- **Seamless 3-Step Warp**:
  1. HUD widgets, capsules, and chat window disperse into the periphery.
  2. Camera accelerates directly into the **head / cranial core** with high-speed sinusoidal ease.
  3. Midpoint optical cross-fade reveals the **TARS PRIME Command Center Dashboard** with zero black frames or pauses.
- **Reverse Flow**: Clicking `AVATAR VIEW` or saying `"back to avatar"` reverses the scale directly from the head and glides HUD widgets back into position.