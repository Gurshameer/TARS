/**
 * AIAvatarEngine - Pure Single-Animation 4-Corner Converging Manifestation & State Machine
 */

const AvatarState = {
  DORMANT: -1,
  IDLE: 0,
  LISTENING: 1,
  THINKING: 2,
  SPEAKING: 3
};

const ColorThemes = {
  iceCold: {
    primary: new THREE.Vector3(0.75, 0.90, 1.00),
    secondary: new THREE.Vector3(0.40, 0.65, 0.92),
    monochromeMix: 0.35
  },
  cyan: {
    primary: new THREE.Vector3(0.0, 0.94, 1.0),
    secondary: new THREE.Vector3(0.15, 0.45, 1.0),
    monochromeMix: 0.35
  }
};

class AIAvatarEngine {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.audioEngine = new AvatarAudioEngine();
    
    // Scene Setup (Single Mesh, Single Pure Shader)
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.material = null;
    this.mesh = null;
    this.texture = null;

    // Awake & Manifestation (Single unified progress)
    this.isAwake = false;
    this.manifestProgress = 0.0;
    this.targetManifestProgress = 0.0;
    
    // State Tracking
    this.currentState = AvatarState.DORMANT;
    this.targetState = AvatarState.DORMANT;
    
    // Smooth State Blend Weights
    this.stateWeights = {
      idle: 1.0,
      listening: 0.0,
      thinking: 0.0,
      speaking: 0.0
    };

    this.targetWeights = {
      idle: 1.0,
      listening: 0.0,
      thinking: 0.0,
      speaking: 0.0
    };
    
    // Mouse & Parallax
    this.mouse = { x: 0.5, y: 0.5 };
    this.targetMouse = { x: 0.5, y: 0.5 };

    this.clock = new THREE.Clock();
    this.onStateChangeCallbacks = [];
  }

  async init(imageSrc = 'assets/head_threads.png') {
    // 1. Three.js Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.position.z = 1;

    // 2. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 3. Load Texture
    const textureLoader = new THREE.TextureLoader();
    this.texture = await new Promise((resolve, reject) => {
      textureLoader.load(
        imageSrc,
        (tex) => {
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          resolve(tex);
        },
        undefined,
        (err) => reject(err)
      );
    });

    // 4. Create Custom Shader Material
    const uniforms = THREE.UniformsUtils.clone(NeuralShader.uniforms);
    uniforms.tDiffuse.value = this.texture;
    uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    if (this.texture.image) {
      uniforms.uImageResolution.value.set(this.texture.image.width, this.texture.image.height);
    }

    this.material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: NeuralShader.vertexShader,
      fragmentShader: NeuralShader.fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false
    });

    // 5. Plane Mesh (Single mesh executing the unified thread animation)
    const geometry = new THREE.PlaneGeometry(2, 2, 64, 64);
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.scene.add(this.mesh);

    // 6. Event Listeners
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('touchmove', (e) => this.onTouchMove(e));

    // Start Loop
    this.animate();
  }

  onResize() {
    if (!this.renderer || !this.material) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height);
    this.material.uniforms.uResolution.value.set(width, height);
  }

  onMouseMove(event) {
    this.targetMouse.x = event.clientX / window.innerWidth;
    this.targetMouse.y = 1.0 - (event.clientY / window.innerHeight);
  }

  onTouchMove(event) {
    if (event.touches.length > 0) {
      this.targetMouse.x = event.touches[0].clientX / window.innerWidth;
      this.targetMouse.y = 1.0 - (event.touches[0].clientY / window.innerHeight);
    }
  }

  // --- Awakening: Threads physically stream in from all 4 corners into the center-bottom ---
  awaken(duration = 1200, onComplete = null) {
    if (this.isAwake) return;
    this.isAwake = true;
    this.setState(AvatarState.IDLE);

    const startTime = performance.now();
    const startVal = this.manifestProgress;
    const targetVal = 1.0;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1.0, elapsed / duration);
      // Smooth cubic ease-out
      const ease = 1.0 - Math.pow(1.0 - progress, 3.0);
      this.manifestProgress = startVal + (targetVal - startVal) * ease;
      this.targetManifestProgress = targetVal;

      if (progress < 1.0) {
        requestAnimationFrame(step);
      } else {
        this.manifestProgress = 1.0;
        this.targetManifestProgress = 1.0;
        // Small pause to let the figure fully lock into place before speech begins
        setTimeout(() => {
          if (typeof onComplete === 'function') {
            onComplete();
          }
        }, 150);
      }
    };
    requestAnimationFrame(step);
  }

  sleep(duration = 800, onComplete = null) {
    this.isAwake = false;
    this.setState(AvatarState.DORMANT);

    const startTime = performance.now();
    const startVal = this.manifestProgress;
    const targetVal = 0.0;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1.0, elapsed / duration);
      const ease = Math.pow(progress, 2.5);
      this.manifestProgress = startVal + (targetVal - startVal) * ease;
      this.targetManifestProgress = targetVal;

      if (progress < 1.0) {
        requestAnimationFrame(step);
      } else {
        this.manifestProgress = 0.0;
        this.targetManifestProgress = 0.0;
        if (typeof onComplete === 'function') {
          onComplete();
        }
      }
    };
    requestAnimationFrame(step);
  }

  // --- Smooth State Machine ---
  setState(state) {
    if (typeof state === 'string') {
      const upper = state.toUpperCase();
      if (AvatarState[upper] !== undefined) {
        state = AvatarState[upper];
      }
    }

    this.currentState = state;

    this.targetWeights.idle = 0.0;
    this.targetWeights.listening = 0.0;
    this.targetWeights.thinking = 0.0;
    this.targetWeights.speaking = 0.0;

    switch(state) {
      case AvatarState.LISTENING:
        this.targetWeights.listening = 1.0;
        break;
      case AvatarState.THINKING:
        this.targetWeights.thinking = 1.0;
        break;
      case AvatarState.SPEAKING:
        this.targetWeights.speaking = 1.0;
        break;
      case AvatarState.IDLE:
      default:
        this.targetWeights.idle = 1.0;
        break;
    }

    this.onStateChangeCallbacks.forEach(cb => cb(state));
  }

  getState() {
    return this.currentState;
  }

  getStateName() {
    switch(this.currentState) {
      case AvatarState.IDLE: return 'IDLE';
      case AvatarState.LISTENING: return 'LISTENING';
      case AvatarState.THINKING: return 'THINKING';
      case AvatarState.SPEAKING: return 'SPEAKING';
      case AvatarState.DORMANT: return 'STANDBY';
      default: return 'IDLE';
    }
  }

  onStateChange(callback) {
    this.onStateChangeCallbacks.push(callback);
  }

  // --- Static Configuration Helpers ---
  setScale(scale) {
    if (this.material && this.material.uniforms && this.material.uniforms.uScale) {
      this.material.uniforms.uScale.value = scale;
    }
  }

  setOffsetY(offsetY) {
    if (this.material && this.material.uniforms && this.material.uniforms.uOffsetY) {
      this.material.uniforms.uOffsetY.value = offsetY;
    }
  }

  // --- Cinematic Neural Matrix Zoom Transitions (Seamless Head / Cranial Core Focus) ---
  zoomIntoNeuralMatrix(duration = 750, onMidpoint = null, onComplete = null) {
    const startTime = performance.now();
    const startScale = (this.material && this.material.uniforms && this.material.uniforms.uScale.value) || 0.98;
    const targetScale = 6.4;
    const startOffsetY = (this.material && this.material.uniforms && this.material.uniforms.uOffsetY.value) || -0.05;
    const targetOffsetY = -1.40; // Precision target: Forehead / Cranial Neural Core
    const startGlow = (this.material && this.material.uniforms && this.material.uniforms.uGlowIntensity.value) || 0.45;
    const targetGlow = 2.4;
    const canvasContainer = document.getElementById(this.containerId);
    let midpointTriggered = false;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1.0, elapsed / duration);
      // Smooth sinusoidal ease-in-out
      const ease = Math.sin((progress - 0.5) * Math.PI) * 0.5 + 0.5;

      if (this.material && this.material.uniforms) {
        this.material.uniforms.uScale.value = startScale + (targetScale - startScale) * ease;
        this.material.uniforms.uOffsetY.value = startOffsetY + (targetOffsetY - startOffsetY) * ease;
        this.material.uniforms.uGlowIntensity.value = startGlow + (targetGlow - startGlow) * Math.sin(progress * Math.PI);
        this.material.uniforms.uDisplacementStrength.value = 0.010 + 0.038 * ease;
      }

      // Midpoint trigger to cross-fade dashboard smoothly before zoom completes
      if (progress >= 0.58 && !midpointTriggered) {
        midpointTriggered = true;
        if (typeof onMidpoint === 'function') onMidpoint();
      }

      if (canvasContainer) {
        if (progress > 0.70) {
          const fadeProgress = (progress - 0.70) / 0.30;
          canvasContainer.style.opacity = String(Math.max(0, 1.0 - fadeProgress));
        } else {
          canvasContainer.style.opacity = '1';
        }
      }

      if (progress < 1.0) {
        requestAnimationFrame(step);
      } else {
        if (canvasContainer) canvasContainer.style.opacity = '0';
        if (typeof onComplete === 'function') onComplete();
      }
    };
    requestAnimationFrame(step);
  }

  zoomOutOfNeuralMatrix(duration = 750, onComplete = null) {
    const startTime = performance.now();
    const startScale = 6.4;
    const targetScale = 0.98;
    const startOffsetY = -1.40;
    const targetOffsetY = -0.05;
    const canvasContainer = document.getElementById(this.containerId);
    if (canvasContainer) canvasContainer.style.opacity = '1';

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1.0, elapsed / duration);
      // Smooth cubic ease-out
      const ease = 1.0 - Math.pow(1.0 - progress, 3.0);

      if (this.material && this.material.uniforms) {
        this.material.uniforms.uScale.value = startScale + (targetScale - startScale) * ease;
        this.material.uniforms.uOffsetY.value = startOffsetY + (targetOffsetY - startOffsetY) * ease;
        this.material.uniforms.uGlowIntensity.value = 0.45;
        this.material.uniforms.uDisplacementStrength.value = 0.010;
      }

      if (progress < 1.0) {
        requestAnimationFrame(step);
      } else {
        if (canvasContainer) canvasContainer.style.opacity = '1';
        if (this.material && this.material.uniforms) {
          this.material.uniforms.uScale.value = targetScale;
          this.material.uniforms.uOffsetY.value = targetOffsetY;
        }
        if (typeof onComplete === 'function') onComplete();
      }
    };
    requestAnimationFrame(step);
  }

  // --- Speech & AI Actions ---
  speak(text, options = {}) {
    this.setState(AvatarState.SPEAKING);
    
    const subtitleEl = document.getElementById('speech-subtitle');
    const subtitleBox = document.getElementById('speech-subtitle-box');
    if (subtitleEl && subtitleBox) {
      subtitleEl.innerText = text;
      subtitleBox.classList.remove('hidden');
    }

    this.audioEngine.speakText(text, {
      ...options,
      onComplete: () => {
        if (subtitleBox) subtitleBox.classList.add('hidden');
        this.setState(AvatarState.IDLE);
        if (options.onComplete) options.onComplete();
      }
    });
  }

  async startListening() {
    this.setState(AvatarState.LISTENING);
    await this.audioEngine.startMicrophone();
  }

  stopListening() {
    this.audioEngine.stopCurrentSource();
    this.setState(AvatarState.IDLE);
  }

  think(durationMs = 0) {
    this.setState(AvatarState.THINKING);
    if (durationMs > 0) {
      setTimeout(() => {
        if (this.currentState === AvatarState.THINKING) {
          this.setState(AvatarState.IDLE);
        }
      }, durationMs);
    }
  }

  // --- Animation Loop ---
  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Single Pure Manifestation Progress (0.0 -> 1.0)
    this.manifestProgress = Math.max(0.0, Math.min(1.0, this.manifestProgress));

    // 2. Continuous State Weight Blending
    const blendRate = 0.065;
    this.stateWeights.idle += (this.targetWeights.idle - this.stateWeights.idle) * blendRate;
    this.stateWeights.listening += (this.targetWeights.listening - this.stateWeights.listening) * blendRate;
    this.stateWeights.thinking += (this.targetWeights.thinking - this.stateWeights.thinking) * blendRate;
    this.stateWeights.speaking += (this.targetWeights.speaking - this.stateWeights.speaking) * blendRate;

    // 3. Audio Update
    const audioData = (this.audioEngine && typeof this.audioEngine.update === 'function') 
      ? (this.audioEngine.update(delta) || this.audioEngine.getMetrics()) 
      : { level: 0, bass: 0, mid: 0, treble: 0 };

    // 4. Smooth Mouse Parallax
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.04;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.04;

    // 5. Update Uniforms
    if (this.material && this.material.uniforms) {
      const u = this.material.uniforms;
      u.uTime.value = elapsedTime;
      u.uMouse.value.set(this.mouse.x, this.mouse.y);
      u.uManifestProgress.value = this.manifestProgress;

      u.uStateIdle.value = this.stateWeights.idle;
      u.uStateListening.value = this.stateWeights.listening;
      u.uStateThinking.value = this.stateWeights.thinking;
      u.uStateSpeaking.value = this.stateWeights.speaking;

      u.uAudioLevel.value = audioData.level;
      u.uAudioBass.value = audioData.bass;
      u.uAudioMid.value = audioData.mid;
      u.uAudioTreble.value = audioData.treble;
    }

    // 6. Render Scene (Single Draw Call)
    this.renderer.render(this.scene, this.camera);
  }
}

window.AIAvatarEngine = AIAvatarEngine;
window.AvatarState = AvatarState;
