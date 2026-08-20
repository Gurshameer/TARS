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
  async awaken(userName = "Guri", greetingPhrase = "") {
    if (this.isAwake) return;
    this.isAwake = true;
    this.targetManifestProgress = 1.0;
    this.setState(AvatarState.IDLE);

    // Wait for the threads to stream from the 4 corners and construct the figure in center-bottom
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Speak personal greeting
    const phrase = greetingPhrase || `TARS is ready for your service, sir.`;
    this.speak(phrase, {
      onComplete: () => {
        this.setState(AvatarState.IDLE);
      }
    });
  }

  sleep() {
    this.isAwake = false;
    this.targetManifestProgress = 0.0;
    this.setState(AvatarState.DORMANT);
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
    this.manifestProgress += (this.targetManifestProgress - this.manifestProgress) * 0.024;
    if (Math.abs(this.targetManifestProgress - this.manifestProgress) < 0.001) {
      this.manifestProgress = this.targetManifestProgress;
    }

    // 2. Continuous State Weight Blending
    const blendRate = 0.065;
    this.stateWeights.idle += (this.targetWeights.idle - this.stateWeights.idle) * blendRate;
    this.stateWeights.listening += (this.targetWeights.listening - this.stateWeights.listening) * blendRate;
    this.stateWeights.thinking += (this.targetWeights.thinking - this.stateWeights.thinking) * blendRate;
    this.stateWeights.speaking += (this.targetWeights.speaking - this.stateWeights.speaking) * blendRate;

    // 3. Audio Update
    const audioData = this.audioEngine.update(delta);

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
