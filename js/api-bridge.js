/**
 * AI Avatar Integration Bridge
 * Connects the visual avatar with external AI systems (Python, Node.js, WebSockets, PostMessage, REST)
 */

class AIAvatarBridge {
  constructor(avatarEngine) {
    this.avatar = avatarEngine;
    this.ws = null;
    this.wsUrl = null;
    this.autoReconnect = true;
    this.reconnectTimeout = null;

    this.initPostMessageBridge();
  }

  // --- WebSocket Connection for Backend AI Systems (Python, FastAPI, Node.js) ---
  connectWebSocket(url = 'ws://localhost:8765') {
    this.wsUrl = url;
    if (this.ws) {
      this.ws.close();
    }

    try {
      this.ws = new WebSocket(url);
      
      this.ws.onopen = () => {
        console.log(`[AI Avatar Bridge] Connected to AI WebSocket at ${url}`);
        this.sendEvent({ type: 'client_ready', timestamp: Date.now() });
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.handleIncomingMessage(msg);
        } catch (err) {
          console.warn('[AI Avatar Bridge] Received non-JSON message:', event.data);
        }
      };

      this.ws.onclose = () => {
        console.log('[AI Avatar Bridge] WebSocket connection closed.');
        if (this.autoReconnect) {
          this.reconnectTimeout = setTimeout(() => this.connectWebSocket(this.wsUrl), 3000);
        }
      };

      this.ws.onerror = (err) => {
        console.warn('[AI Avatar Bridge] WebSocket error:', err);
      };
    } catch (e) {
      console.warn('[AI Avatar Bridge] Could not establish WebSocket:', e);
    }
  }

  disconnectWebSocket() {
    this.autoReconnect = false;
    clearTimeout(this.reconnectTimeout);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  sendEvent(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  // --- PostMessage Bridge for iframe or Electron embedding ---
  initPostMessageBridge() {
    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (msg && typeof msg === 'object') {
        this.handleIncomingMessage(msg);
      }
    });
  }

  // --- Dispatcher for Incoming AI Commands ---
  handleIncomingMessage(msg) {
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'set_state':
      case 'state':
        if (msg.state) {
          this.avatar.setState(msg.state);
        }
        break;

      case 'speak':
      case 'tts':
        if (msg.text) {
          const subtitleEl = document.getElementById('speech-subtitle');
          const subtitleBox = document.getElementById('speech-subtitle-box');
          if (subtitleEl && subtitleBox) {
            subtitleEl.innerText = msg.text;
            subtitleBox.classList.remove('hidden');
          }

          this.avatar.speak(msg.text, {
            rate: msg.rate || 1.0,
            pitch: msg.pitch || 0.95,
            onComplete: () => {
              if (subtitleBox) subtitleBox.classList.add('hidden');
              this.sendEvent({ type: 'speech_ended', text: msg.text });
            }
          });
        }
        break;

      case 'think':
        this.avatar.think(msg.duration || 0);
        break;

      case 'play_audio':
        if (msg.url) {
          this.avatar.setState(AvatarState.SPEAKING);
          this.avatar.audioEngine.playAudioFile(msg.url).then(() => {
            this.avatar.setState(AvatarState.IDLE);
            this.sendEvent({ type: 'audio_ended', url: msg.url });
          });
        }
        break;

      case 'set_theme':
      case 'theme':
        if (msg.theme) {
          this.avatar.setTheme(msg.theme);
        } else if (msg.color) {
          this.avatar.setCustomColor(msg.color);
        }
        break;

      case 'direct_audio_levels':
        // For streaming raw PCM or server-side frequency bands
        if (this.avatar.material && this.avatar.material.uniforms) {
          const u = this.avatar.material.uniforms;
          if (msg.level !== undefined) u.uAudioLevel.value = msg.level;
          if (msg.bass !== undefined) u.uAudioBass.value = msg.bass;
          if (msg.mid !== undefined) u.uAudioMid.value = msg.mid;
          if (msg.treble !== undefined) u.uAudioTreble.value = msg.treble;
        }
        break;

      default:
        console.log('[AI Avatar Bridge] Unhandled command:', msg.type);
    }
  }
}

window.AIAvatarBridge = AIAvatarBridge;
