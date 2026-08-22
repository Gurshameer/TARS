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
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Web Speech API not supported in this browser.');
      if (options.onComplete) options.onComplete();
      return;
    }

    // Cancel previous speech queue
    window.speechSynthesis.cancel();

    const cleanText = String(text).replace(/[^\w\s.,!?'"-]/g, ' ').trim();
    if (!cleanText) {
      if (options.onComplete) options.onComplete();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Select crisp tactical voice
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const preferred = voices.find(v => (v.name.includes('Natural') || v.name.includes('David') || v.name.includes('Google US English') || v.name.includes('Guy')) && (v.lang === 'en-US' || v.lang.startsWith('en'))) ||
                        voices.find(v => v.lang === 'en-US') ||
                        voices.find(v => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
    }

    this.startSyntheticSpeech();

    utterance.onend = () => {
      this.stopSyntheticSpeech();
      if (options.onComplete) options.onComplete();
    };

    utterance.onerror = (e) => {
      console.warn('TTS Speech Error:', e);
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

      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;
      let totalSum = 0;

      for (let i = 0; i < binCount; i++) {
        const val = this.dataArray[i] / 255.0;
        totalSum += val;
        if (i <= bassMaxBin) bassSum += val;
        else if (i <= midMaxBin) midSum += val;
        else if (i <= trebleMaxBin) trebleSum += val;
      }

      rawLevel = (totalSum / binCount) * this.sensitivity;
      rawBass = (bassSum / (bassMaxBin + 1)) * this.sensitivity * 1.2;
      rawMid = (midSum / (midMaxBin - bassMaxBin + 1)) * this.sensitivity;
      rawTreble = (trebleSum / (trebleMaxBin - midMaxBin + 1)) * this.sensitivity * 1.4;
    } 
    // 2. Synthetic TTS Speech Wave (Modulated Voice Dynamics)
    else if (this.syntheticSpeechActive) {
      const now = performance.now() * 0.001;
      const syllable = Math.sin(now * 12.0) * 0.4 + Math.sin(now * 6.0) * 0.35 + Math.sin(now * 24.0) * 0.25;
      const cadence = (Math.sin(now * 3.5) + 1.0) * 0.5; // Natural sentence rhythm
      rawLevel = Math.max(0.08, (syllable * 0.5 + 0.5) * cadence * 0.85);
      rawBass = rawLevel * 0.8;
      rawMid = rawLevel * 1.1;
      rawTreble = rawLevel * 0.6;
    }

    // 3. Smooth Envelope Values
    const lerpFactor = Math.min(1.0, delta * 12.0);
    this.level += (rawLevel - this.level) * lerpFactor;
    this.bass += (rawBass - this.bass) * lerpFactor;
    this.mid += (rawMid - this.mid) * lerpFactor;
    this.treble += (rawTreble - this.treble) * lerpFactor;

    // Transient Detection (Spikes)
    const diff = Math.max(0.0, this.level - this.prevLevel);
    this.transient = diff > 0.15 ? 1.0 : this.transient * 0.85;
    this.prevLevel = this.level;

    return this.getMetrics();
  }

  // Get current processed audio metrics
  getMetrics() {
    return {
      level: Math.min(1.0, this.level || 0.0),
      bass: Math.min(1.0, this.bass || 0.0),
      mid: Math.min(1.0, this.mid || 0.0),
      treble: Math.min(1.0, this.treble || 0.0),
      transient: this.transient || 0.0,
      source: this.activeSource
    };
  }
}

/**
 * High-End Neural Speech-to-Text Recognizer (Instant Real-Time Streaming & Fast Silence Detection)
 */
/**
 * High-End Neural Speech-to-Text Recognizer (Real-Time Voice Streaming & Push-to-Talk Support)
 */
class NeuralSpeechRecognizer {
  constructor(options = {}) {
    this.onInterimResult = options.onInterimResult || (() => {});
    this.onFinalResult = options.onFinalResult || (() => {});
    this.onStateChange = options.onStateChange || (() => {});
    
    this.isListening = false;
    this.isRecognizing = false;
    this.speechRecognition = null;
    this.latestRecognizedText = '';
    this.silenceTimer = null;
    this.silenceDelay = 1800; // Relaxed silence threshold so speech is never cut off prematurely
    this.autoCommitOnSilence = true;
    this.isProcessingFinal = false;
  }

  setupAndStartRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('[Neural STT]: Web Speech API is not supported in this browser environment.');
      return;
    }

    try {
      if (this.speechRecognition) {
        try {
          this.speechRecognition.onend = null;
          this.speechRecognition.onerror = null;
          this.speechRecognition.abort();
        } catch (e) {}
      }

      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = true;
      this.speechRecognition.interimResults = true;
      this.speechRecognition.maxAlternatives = 1;
      this.speechRecognition.lang = 'en-US';

      this.speechRecognition.onstart = () => {
        this.isRecognizing = true;
        console.log('[Neural STT]: Real-time speech stream active.');
      };

      this.speechRecognition.onresult = (evt) => {
        if (!this.isListening) return;

        let fullFinal = '';
        let fullInterim = '';

        for (let i = 0; i < evt.results.length; i++) {
          const res = evt.results[i];
          if (res && res[0] && res[0].transcript) {
            if (res.isFinal) {
              fullFinal += res[0].transcript + ' ';
            } else {
              fullInterim += res[0].transcript;
            }
          }
        }

        const combinedText = (fullFinal + fullInterim).trim();
        if (combinedText) {
          this.latestRecognizedText = combinedText;
          // Deliver live text directly to input box for real-time conversion
          this.onInterimResult(combinedText);

          // Only auto-commit if enabled and not in push-to-talk mode
          if (this.autoCommitOnSilence) {
            if (this.silenceTimer) clearTimeout(this.silenceTimer);
            this.silenceTimer = setTimeout(() => {
              if (this.isListening && this.latestRecognizedText.trim().length > 0 && !this.isProcessingFinal) {
                this.commitFinalResult(this.latestRecognizedText.trim());
              }
            }, this.silenceDelay);
          }
        }
      };

      this.speechRecognition.onerror = (e) => {
        if (e.error === 'no-speech') {
          return;
        }
        console.warn('[Neural STT Notice]:', e.error);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          this.isListening = false;
          this.onStateChange(false);
        }
      };

      this.speechRecognition.onend = () => {
        this.isRecognizing = false;
        if (this.isListening) {
          setTimeout(() => {
            if (this.isListening && !this.isRecognizing) {
              try {
                this.speechRecognition.start();
              } catch (e) {
                try {
                  this.setupAndStartRecognition();
                } catch (e2) {}
              }
            }
          }, 40);
        }
      };

      this.speechRecognition.start();
    } catch (err) {
      console.warn('[Neural STT]: Start failed:', err);
    }
  }

  commitFinalResult(text) {
    const clean = (text || this.latestRecognizedText || '').trim();
    if (!clean || this.isProcessingFinal) return;
    this.isProcessingFinal = true;
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    
    this.latestRecognizedText = '';
    this.stop(false);
    
    // Send finalized text to dialogue stream callback
    this.onFinalResult(clean, 'neural-speech-engine');
    
    setTimeout(() => {
      this.isProcessingFinal = false;
    }, 200);
  }

  async start(autoCommit = true) {
    if (this.isListening) return;
    this.isListening = true;
    this.autoCommitOnSilence = autoCommit;
    this.latestRecognizedText = '';
    this.isProcessingFinal = false;
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }

    this.setupAndStartRecognition();
    this.onStateChange(true);
  }

  async stop(shouldCommit = true) {
    const pendingText = (this.latestRecognizedText || '').trim();
    this.isListening = false;
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }

    if (this.speechRecognition) {
      try {
        this.speechRecognition.onend = null;
        this.speechRecognition.onerror = null;
        this.speechRecognition.stop();
      } catch (e) {}
    }
    this.isRecognizing = false;

    this.onStateChange(false);

    if (shouldCommit && pendingText && !this.isProcessingFinal) {
      this.commitFinalResult(pendingText);
    }
    this.latestRecognizedText = '';
  }
}
