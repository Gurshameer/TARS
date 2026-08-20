/**
 * AI Avatar Audio Reactivity Engine
 * Web Audio API spectrum analysis, band-splitting, and multi-source inputs
 */

class AvatarAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.analyser = null;
    this.dataArray = null;
    this.timeDataArray = null;
    this.sourceNode = null;
    this.micStream = null;
    this.audioElement = null;
    
    // Extracted Levels (Smoothed)
    this.level = 0.0;
    this.bass = 0.0;
    this.mid = 0.0;
    this.treble = 0.0;
    this.transient = 0.0;
    
    // Sensitivity and Envelope settings
    this.sensitivity = 1.6;
    this.smoothing = 0.82;
    this.prevLevel = 0.0;
    
    // Active Source Type: 'none' | 'mic' | 'file' | 'tts' | 'sim'
    this.activeSource = 'none';
    this.isInitialized = false;
    this.isMuted = false;
    
    // Synthetic TTS Speech Envelope Generator
    this.syntheticSpeechActive = false;
    this.synthInterval = null;

    // Preload voices
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }

  async initAudioContext() {
    if (this.isInitialized && this.audioCtx) {
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = new AudioContextClass();
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = this.smoothing;
    
    const bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(bufferLength);
    this.timeDataArray = new Uint8Array(bufferLength);
    
    this.isInitialized = true;
  }

  // --- 1. Microphone Input ---
  async startMicrophone() {
    await this.initAudioContext();
    this.stopCurrentSource();

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      this.sourceNode = this.audioCtx.createMediaStreamSource(this.micStream);
      this.sourceNode.connect(this.analyser);
      // Do NOT connect mic to destination to avoid feedback loop
      
      this.activeSource = 'mic';
      return true;
    } catch (err) {
      console.warn('Microphone access denied or error:', err);
      this.activeSource = 'none';
      throw err;
    }
  }

  // --- 2. Audio File Playback ---
  async playAudioFile(fileOrUrl) {
    await this.initAudioContext();
    this.stopCurrentSource();

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }

    this.audioElement = new Audio();
    this.audioElement.crossOrigin = 'anonymous';

    if (fileOrUrl instanceof File) {
      this.audioElement.src = URL.createObjectURL(fileOrUrl);
    } else {
      this.audioElement.src = fileOrUrl;
    }

    this.sourceNode = this.audioCtx.createMediaElementSource(this.audioElement);
    this.sourceNode.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination); // Play audio to speakers

    await this.audioElement.play();
    this.activeSource = 'file';

    this.audioElement.onended = () => {
      this.activeSource = 'none';
    };

    return this.audioElement;
  }

  // --- 3. TTS Speech Synthesis ---
  speakText(text, options = {}) {
    if (!('speechSynthesis' in window)) {
      console.warn('Web Speech API not supported in this browser.');
      if (options.onComplete) options.onComplete();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    // Heavy, resonant baritone delivery for TARS
    utterance.rate = options.rate !== undefined ? options.rate : 0.92;
    utterance.pitch = options.pitch !== undefined ? options.pitch : 0.78;
    
    // Choose deep / heavy male baritone voice
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const preferred = voices.find(v => (v.name.includes('David') || v.name.includes('Mark') || v.name.includes('George') || v.name.includes('Guy') || v.name.includes('James') || v.name.includes('Male')) && v.lang.startsWith('en')) ||
                        voices.find(v => (v.name.includes('Natural') || v.name.includes('Google')) && v.lang.startsWith('en')) ||
                        voices.find(v => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
    }

    this.startSyntheticSpeech();

    utterance.onend = () => {
      this.stopSyntheticSpeech();
      if (options.onComplete) options.onComplete();
    };

    utterance.onerror = (e) => {
      console.warn('TTS Error:', e);
      this.stopSyntheticSpeech();
      if (options.onComplete) options.onComplete();
    };

    window.speechSynthesis.speak(utterance);
    this.activeSource = 'tts';
  }

  // Synthetic speech wave simulation (ensures lifelike speech modulation in all scenarios)
  startSyntheticSpeech() {
    this.syntheticSpeechActive = true;
  }

  stopSyntheticSpeech() {
    this.syntheticSpeechActive = false;
  }

  // --- Stop / Reset Sources ---
  stopCurrentSource() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
      this.audioElement = null;
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch (e) {}
      this.sourceNode = null;
    }

    this.stopSyntheticSpeech();
    this.activeSource = 'none';
  }

  // --- Real-Time Update Loop (Called every animation frame) ---
  update(delta = 0.016) {
    let rawLevel = 0.0;
    let rawBass = 0.0;
    let rawMid = 0.0;
    let rawTreble = 0.0;

    // 1. Process Analyser FFT Data if active
    if (this.analyser && (this.activeSource === 'mic' || this.activeSource === 'file')) {
      this.analyser.getByteFrequencyData(this.dataArray);
      this.analyser.getByteTimeDomainData(this.timeDataArray);

      const binCount = this.analyser.frequencyBinCount;
      const sampleRate = this.audioCtx.sampleRate;
      const binHz = sampleRate / (binCount * 2);

      // Frequency Bin Ranges
      const bassMaxBin = Math.min(binCount, Math.floor(250 / binHz));
      const midMaxBin = Math.min(binCount, Math.floor(3000 / binHz));
      const trebleMaxBin = Math.min(binCount, Math.floor(8000 / binHz));

      let bassSum = 0, midSum = 0, trebleSum = 0, totalSum = 0;

      for (let i = 0; i < binCount; i++) {
        const val = this.dataArray[i] / 255.0;
        totalSum += val;
        if (i <= bassMaxBin) bassSum += val;
        else if (i <= midMaxBin) midSum += val;
        else if (i <= trebleMaxBin) trebleSum += val;
      }

      rawBass = (bassSum / (bassMaxBin + 1)) * this.sensitivity;
      rawMid = (midSum / (midMaxBin - bassMaxBin + 1)) * this.sensitivity;
      rawTreble = (trebleSum / (trebleMaxBin - midMaxBin + 1)) * this.sensitivity * 1.5;
      rawLevel = (totalSum / binCount) * this.sensitivity;
    }

    // 2. Synthesize Speech Envelopes if TTS or Simulator active
    if (this.syntheticSpeechActive) {
      const now = performance.now() * 0.001;
      // Multi-syllable speech rhythm simulation
      const syllable = Math.sin(now * 12.0) * Math.cos(now * 5.0);
      const cadence = Math.abs(Math.sin(now * 3.5));
      const phoneme = Math.abs(syllable) * cadence;

      rawLevel = Math.max(rawLevel, phoneme * 0.85);
      rawBass = Math.max(rawBass, cadence * 0.6);
      rawMid = Math.max(rawMid, phoneme * 0.95);
      rawTreble = Math.max(rawTreble, Math.abs(Math.sin(now * 25.0)) * 0.7);
    }

    // Smooth values (Attack/Release envelope follower)
    const attack = 0.45;
    const release = 0.15;

    this.level += (rawLevel - this.level) * (rawLevel > this.level ? attack : release);
    this.bass += (rawBass - this.bass) * (rawBass > this.bass ? attack : release);
    this.mid += (rawMid - this.mid) * (rawMid > this.mid ? attack : release);
    this.treble += (rawTreble - this.treble) * (rawTreble > this.treble ? attack : release);

    // Transient Detection (Glitch on sharp peaks)
    const deltaLevel = Math.max(0, this.level - this.prevLevel);
    this.transient = Math.min(1.0, deltaLevel * 8.0);
    this.prevLevel = this.level;

    return {
      level: clamp01(this.level),
      bass: clamp01(this.bass),
      mid: clamp01(this.mid),
      treble: clamp01(this.treble),
      transient: clamp01(this.transient)
    };
  }

  // Visualizer rendering for HUD canvas
  drawVisualizer(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    if (this.timeDataArray && (this.activeSource === 'mic' || this.activeSource === 'file')) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#00f0ff';
      ctx.beginPath();

      const sliceWidth = width / this.timeDataArray.length;
      let x = 0;

      for (let i = 0; i < this.timeDataArray.length; i++) {
        const v = this.timeDataArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

        x += sliceWidth;
      }

      ctx.lineTo(width, height / 2);
      ctx.stroke();
    } else if (this.syntheticSpeechActive) {
      // Draw synthetic speech waveform
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#00f0ff';
      ctx.beginPath();
      const now = performance.now() * 0.005;
      for (let x = 0; x < width; x++) {
        const normX = x / width;
        const y = height / 2 + Math.sin(normX * 20.0 + now) * Math.sin(normX * 8.0) * (height * 0.35 * this.mid);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      // Idle line with subtle hum
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      const now = performance.now() * 0.002;
      for (let x = 0; x < width; x++) {
        const y = height / 2 + Math.sin((x / width) * 10.0 + now) * 2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, v));
}

window.AvatarAudioEngine = AvatarAudioEngine;
