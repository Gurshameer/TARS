/**
 * AI Neural Thread Avatar - Clean High-Fidelity Silver-Platinum Core
 * Background: Pure Obsidian Dark Space
 * Threads: Luminous Metallic Silver-Platinum with Electric Cyan Highlights
 * Posture: Regal, Poised, and Still (Zero Mechanical Head Bobbing / Nodding)
 */

const NeuralShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0.0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uImageResolution: { value: new THREE.Vector2(600, 544) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    
    // Scale & Position (Shifted higher and slightly scaled down)
    uScale: { value: 0.98 },
    uOffsetY: { value: -0.05 },
    
    // Smooth Corner Convergence (0.0 = corners, 1.0 = fully assembled center figure)
    uManifestProgress: { value: 0.0 },
    
    // Audio Reactive (Smoothed)
    uAudioLevel: { value: 0.0 },
    uAudioBass: { value: 0.0 },
    uAudioMid: { value: 0.0 },
    uAudioTreble: { value: 0.0 },
    
    // State Weights (Continuous smooth interpolation 0..1)
    uStateIdle: { value: 1.0 },
    uStateListening: { value: 0.0 },
    uStateThinking: { value: 0.0 },
    uStateSpeaking: { value: 0.0 },
    
    // Aesthetic Tuning (Uniform Cold Ice Across Entire Head & Body)
    uFlowSpeed: { value: 0.55 },
    uDisplacementStrength: { value: 0.010 },
    uGlowIntensity: { value: 0.45 },
    uThemeColor: { value: new THREE.Vector3(0.75, 0.90, 1.00) }, // Glacial Ice Core
    uSecondaryColor: { value: new THREE.Vector3(0.40, 0.65, 0.92) }, // Arctic Ice Tone
    uMonochromeMix: { value: 0.35 }
  },

  vertexShader: `
    varying vec2 vUv;
    varying vec2 vPosition;
    uniform vec2 uMouse;
    uniform float uAudioBass;
    uniform float uManifestProgress;

    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Gentle 2.5D mouse parallax
      vec2 mouseOffset = (uMouse - 0.5) * 0.015;
      pos.x += mouseOffset.x * (1.0 - uv.y);
      pos.y += mouseOffset.y * (1.0 - uv.y);
      
      // Organic deep breathing (subtle, dignified chest expansion)
      float breath = sin(pos.y * 1.5) * uAudioBass * 0.004;
      pos.x *= (1.0 + breath);
      
      vPosition = pos.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,

  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uImageResolution;
    uniform float uScale;
    uniform float uOffsetY;
    uniform float uManifestProgress;
    
    uniform float uAudioLevel;
    uniform float uAudioBass;
    uniform float uAudioMid;
    uniform float uAudioTreble;
    
    uniform float uStateIdle;
    uniform float uStateListening;
    uniform float uStateThinking;
    uniform float uStateSpeaking;
    
    uniform float uFlowSpeed;
    uniform float uDisplacementStrength;
    uniform float uGlowIntensity;
    uniform vec3 uThemeColor;
    uniform vec3 uSecondaryColor;
    uniform float uMonochromeMix;
    
    varying vec2 vUv;
    varying vec2 vPosition;

    // --- Simplex Noise ---
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
        + i.x + vec3(0.0, i1.x, 1.0 ));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
        dot(x12.zw,x12.zw)), 0.0);
      m = m*m*m*m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    vec2 silkFlow(vec2 p, float t) {
      float n1 = snoise(p * 2.2 + vec2(0.0, t * 0.22));
      float n2 = snoise(p * 2.2 + vec2(t * 0.22, 3.7));
      return vec2(n1, n2);
    }

    // Aspect contain UV mapper with vertical offset
    vec2 getFittedUv(vec2 uv, vec2 screenRes, vec2 imgRes, float scaleFactor, float offsetY) {
      float screenRatio = screenRes.x / screenRes.y;
      float imgRatio = imgRes.x / imgRes.y;
      vec2 p = uv - vec2(0.5, 0.5 + offsetY);
      if (screenRatio > imgRatio) {
        p.x *= (screenRatio / imgRatio);
      } else {
        p.y *= (imgRatio / screenRatio);
      }
      p /= max(0.1, scaleFactor);
      return p + vec2(0.5);
    }

    void main() {
      // 0. Standby check (Pure dark void)
      if (uManifestProgress <= 0.0001) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // 1. Aspect Fitting with Bottom Shift
      vec2 baseUv = getFittedUv(vUv, uResolution, uImageResolution, uScale, uOffsetY);
      float imgAspect = uImageResolution.x / uImageResolution.y;
      
      // Controlled, steady time
      float t = uTime * uFlowSpeed;
      vec2 headCenter = vec2(0.5, 0.48);
      vec2 fromCenter = baseUv - headCenter;
      float distToCenter = length(fromCenter);

      // 2. Ultra-Smooth Corner-to-Center Inward Weaving
      float smoothProg = smoothstep(0.0, 1.0, uManifestProgress);
      float pull = pow(1.0 - smoothProg, 1.8);
      vec2 cornerDir = normalize(fromCenter + vec2(0.0001));
      float cornerAngle = atan(fromCenter.y, fromCenter.x);
      
      vec2 threadMovement = silkFlow(baseUv * 2.4, t * 1.4);
      vec2 swirl = vec2(-sin(cornerAngle), cos(cornerAngle)) * sin(cornerAngle * 2.0 + t) * 0.14;
      vec2 cornerConvergence = (cornerDir * 1.30 + swirl + threadMovement * 0.25) * pull;
      
      // =========================================================================
      // 3. PHYSICAL LIVING FILAMENT DYNAMICS
      // =========================================================================
      
      // (A) IDLE: Calm Sentient Equilibrium & Silk Drift
      float idleBreath = sin(t * 1.3) * 0.0025;
      vec2 idleDisp = vec2(threadMovement.x * 0.006, threadMovement.y * 0.008 + idleBreath * (baseUv.y - 0.45));

      // (B) LISTENING: Acoustic String Tension around Head Core
      float faceZone = smoothstep(0.40, 0.02, distance(baseUv, vec2(0.5, 0.50)));
      float listenStringHarmonic = sin(baseUv.y * 85.0 + t * 12.0) * (uAudioLevel * 0.004 + 0.0008);
      vec2 listenDisp = vec2(sin(baseUv.x * 45.0 + t * 8.0) * 0.001, listenStringHarmonic) * faceZone +
                        threadMovement * 0.005;

      // (C) THINKING: Cranial Neural Vortex Flow (Computational Brain Matrix)
      float crownZone = smoothstep(0.35, 0.78, baseUv.y) * smoothstep(0.38, 0.05, abs(baseUv.x - 0.5));
      vec2 brainCenter = vec2(0.5, 0.66);
      vec2 fromBrain = baseUv - brainCenter;
      float brainTheta = atan(fromBrain.y, fromBrain.x);
      float brainDist = length(fromBrain);
      vec2 vortexFlow = vec2(-sin(brainTheta + t * 2.2), cos(brainTheta + t * 2.2)) * exp(-brainDist * 3.0) * 0.012 * crownZone;
      vec2 thinkDisp = vortexFlow + threadMovement * 0.006;

      // (D) SPEAKING: Exact Horizontal Fine Voice Waveform Modulation
      vec2 mouthPos = vec2(0.508, 0.490);
      float mouthDx = (baseUv.x - mouthPos.x) * imgAspect;
      float mouthXEnvelope = smoothstep(0.32, 0.04, abs(mouthDx)) * exp(-pow(mouthDx / 0.16, 2.0));
      
      float voiceHarmonic1 = sin(baseUv.x * 120.0 + t * 24.0) * 0.42;
      float voiceHarmonic2 = sin(baseUv.x * 240.0 - t * 36.0) * 0.30;
      float voiceHarmonic3 = sin(baseUv.x * 480.0 + t * 18.0) * 0.18;
      float voiceHarmonic4 = sin(baseUv.x * 850.0 - t * 45.0) * 0.10;
      float voiceSpike = (voiceHarmonic1 + voiceHarmonic2 + voiceHarmonic3 + voiceHarmonic4) * (uAudioLevel * 0.035 + 0.008) * mouthXEnvelope;
      
      float distToMouthLine = abs(baseUv.y - mouthPos.y);
      float mouthLineZone = smoothstep(0.045, 0.005, distToMouthLine) * mouthXEnvelope;
      vec2 mouthDisp = vec2(sin(baseUv.x * 40.0 + t * 12.0) * 0.0004, voiceSpike * 0.4) * mouthLineZone;

      // Combine Continuous State Displacements
      vec2 stateDisp = (idleDisp * uStateIdle) +
                       (listenDisp * uStateListening) +
                       (thinkDisp * uStateThinking) +
                       (mouthDisp * uStateSpeaking);

      vec2 totalOffset = cornerConvergence + stateDisp * uDisplacementStrength * 70.0;
      vec2 distortedUv = baseUv + totalOffset;

      // Soft edge border fade
      float borderFade = smoothstep(0.0, 0.04, distortedUv.x) * smoothstep(1.0, 0.96, distortedUv.x) *
                         smoothstep(0.0, 0.04, distortedUv.y) * smoothstep(1.0, 0.96, distortedUv.y);
      vec2 clampedUv = clamp(distortedUv, 0.0, 1.0);

      // 4. Sample High-Resolution Thread Texture
      float ca = 0.0010 * (uStateSpeaking * (1.0 + uAudioLevel * 1.5) + uStateThinking * 0.4);
      vec2 caDir = normalize(clampedUv - 0.5 + 0.0001);
      
      float texR = texture2D(tDiffuse, clamp(clampedUv + caDir * ca, 0.0, 1.0)).r;
      float texG = texture2D(tDiffuse, clampedUv).g;
      float texB = texture2D(tDiffuse, clamp(clampedUv - caDir * ca, 0.0, 1.0)).b;

      vec3 baseTex = vec3(texR, texG, texB) * borderFade;
      float rawLum = dot(baseTex, vec3(0.299, 0.587, 0.114));

      // FULL THREAD GENERATION: Clear, crisp wire filaments across full face, neck, and shoulders
      float threadFull = pow(rawLum, 0.82) * 1.15;
      threadFull = clamp(threadFull, 0.0, 1.3);
      float figurePresence = smoothstep(0.02, 0.22, threadFull);

      // 5. ORGANIC SYNAPTIC FIBER CURRENTS (Strictly Mapped to Fine Wire Strands)
      float fiberNoise = snoise(clampedUv * 6.5 + vec2(0.0, -t * 0.7));
      float synapticWave = smoothstep(0.55, 0.95, fiberNoise) * smoothstep(0.25, 0.85, threadFull);
      float synapticLight = synapticWave * (0.40 + uStateThinking * 1.0 + uStateListening * 0.20);

      // =========================================================================
      // 6. STATE WAVE ANIMATIONS
      // =========================================================================

      // (A) LISTENING MODE: Ultra-Fine Longitudinal Acoustic Waves Radiating from Ears
      vec2 leftEar = vec2(0.330, 0.630);
      vec2 rightEar = vec2(0.690, 0.630);
      
      vec2 dEarL = vec2((clampedUv.x - leftEar.x) * imgAspect, clampedUv.y - leftEar.y);
      vec2 dEarR = vec2((clampedUv.x - rightEar.x) * imgAspect, clampedUv.y - rightEar.y);
      
      // Longitudinal distance metric (slender Y curvature for sleek vertical acoustic lines)
      float distEarL = length(vec2(dEarL.x, dEarL.y * 0.45));
      float distEarR = length(vec2(dEarR.x, dEarR.y * 0.45));

      // Angular & vertical envelope (flatter longitudinal brackets facing outward)
      float angleEarL = atan(dEarL.y * 0.45, -dEarL.x);
      float arcMaskL = smoothstep(-0.20, 0.45, cos(angleEarL)) * step(clampedUv.x, leftEar.x + 0.02) * smoothstep(0.11, 0.03, abs(dEarL.y));

      float angleEarR = atan(dEarR.y * 0.45, dEarR.x);
      float arcMaskR = smoothstep(-0.20, 0.45, cos(angleEarR)) * step(rightEar.x - 0.02, clampedUv.x) * smoothstep(0.11, 0.03, abs(dEarR.y));

      // 4 to 5 compact, ultra-fine longitudinal ripple waves
      float waveEarL = sin(distEarL * 350.0 - t * 16.0);
      float waveEarR = sin(distEarR * 350.0 - t * 16.0);
      
      float ringEarL = pow(clamp((waveEarL - 0.76) / 0.22, 0.0, 1.0), 4.2) * smoothstep(0.11, 0.025, distEarL) * smoothstep(0.003, 0.015, distEarL);
      float ringEarR = pow(clamp((waveEarR - 0.76) / 0.22, 0.0, 1.0), 4.2) * smoothstep(0.11, 0.025, distEarR) * smoothstep(0.003, 0.015, distEarR);

      float earWaveTotal = (ringEarL * arcMaskL + ringEarR * arcMaskR) * uStateListening * (1.0 + uAudioLevel * 2.5);
      vec3 earWaveColor = vec3(1.0, 0.98, 0.92) * earWaveTotal * 3.2;

      // (B) SPEAKING MODE: Exact Horizontal Fine Voice Waveform (As in Concept 2)
      float curMouthDx = (clampedUv.x - mouthPos.x) * imgAspect;
      float curXEnv = smoothstep(0.34, 0.05, abs(curMouthDx)) * exp(-pow(curMouthDx / 0.18, 2.0));
      
      float maxWaveH = (uAudioLevel * 0.045 + 0.012) * curXEnv;
      
      float f1 = sin(clampedUv.x * 120.0 + t * 24.0);
      float f2 = sin(clampedUv.x * 240.0 - t * 36.0);
      float f3 = sin(clampedUv.x * 480.0 + t * 18.0);
      float f4 = sin(clampedUv.x * 850.0 - t * 45.0);
      float curWaveSpike = (f1 * 0.42 + f2 * 0.30 + f3 * 0.18 + f4 * 0.10) * maxWaveH;
      
      float wavePeakY = mouthPos.y + curWaveSpike;
      float waveMirrorY = mouthPos.y - curWaveSpike;
      
      // 1. Continuous Oscillating Waveform Lines (Top & Mirror Bottom)
      float distToPeak = abs(clampedUv.y - wavePeakY);
      float waveLine = smoothstep(0.0028, 0.0004, distToPeak) * curXEnv;
      
      float distToMirror = abs(clampedUv.y - waveMirrorY);
      float mirrorLine = smoothstep(0.0028, 0.0004, distToMirror) * curXEnv;
      
      // 2. Dense Vertical Equalizer Frequency Bars (High-tech audio spectrum teeth)
      float barPattern = pow(clamp(sin(clampedUv.x * 550.0), 0.0, 1.0), 4.0);
      float distFromCenterY = abs(clampedUv.y - mouthPos.y);
      float inBarSpan = step(distFromCenterY, abs(curWaveSpike)) * smoothstep(abs(curWaveSpike), abs(curWaveSpike) * 0.65, distFromCenterY);
      float verticalBars = barPattern * inBarSpan * curXEnv;
      
      // 3. Central Horizontal Laser Baseline Beam
      float distToCenterBeam = abs(clampedUv.y - mouthPos.y);
      float axisLine = smoothstep(0.0022, 0.0003, distToCenterBeam) * curXEnv;
      float axisGlow = smoothstep(0.0085, 0.0008, distToCenterBeam) * curXEnv * 0.38;
      
      // 4. Outer Data Needle Pulses
      float outerDots = pow(clamp(sin(clampedUv.x * 350.0), 0.0, 1.0), 6.0) * smoothstep(0.0025, 0.0004, distToCenterBeam) * smoothstep(0.05, 0.20, abs(curMouthDx)) * smoothstep(0.34, 0.22, abs(curMouthDx));
      
      float totalWaveform = (waveLine * 1.6 + mirrorLine * 1.3 + verticalBars * 1.5 + axisLine * 2.0 + axisGlow + outerDots * 1.6) * uStateSpeaking;
      
      // Colors: Cyan & White Laser Core
      vec3 waveCyan = vec3(0.0, 0.94, 1.0);
      vec3 waveWhite = vec3(1.0, 1.0, 1.0);
      float coreMix = clamp(axisLine + waveLine * 0.7, 0.0, 1.0);
      vec3 speechWaveColor = mix(waveCyan, waveWhite, coreMix) * totalWaveform * (1.0 + uAudioLevel * 2.4);

      // (C) THINKING MODE: Crown Neural Aurora
      float crownAurora = crownZone * uStateThinking * (0.35 + 0.35 * sin(brainTheta * 2.0 + t * 2.2)) * smoothstep(0.25, 0.85, threadFull);
      vec3 auroraColor = mix(uSecondaryColor, vec3(0.85, 0.95, 1.0), 0.6) * crownAurora * 1.0;

      // =========================================================================
      // 7. UNIFIED COLD ICE COLOR HARMONY (Identical Color Across Head & Body)
      // =========================================================================
      
      vec3 coldIceCore = uThemeColor; // Glacial Ice White (0.75, 0.90, 1.00)
      vec3 coldIceShadow = uSecondaryColor; // Arctic Ice Tone (0.40, 0.65, 0.92)
      vec3 coldIceHighlight = vec3(0.92, 0.97, 1.00);
      
      // Uniform Cold Ice shading across all wires (head, face, neck, body)
      vec3 filamentTone = mix(coldIceShadow, coldIceCore, clamp(threadFull * 0.95, 0.0, 1.0));
      vec3 baseLit = mix(filamentTone * threadFull * 1.05, vec3(threadFull) * coldIceHighlight, uMonochromeMix);

      // Light Highlights strictly mapped to individual wire strands
      vec3 pulseColor = coldIceHighlight * synapticLight * uGlowIntensity * 0.85;
      
      // Tight Ice Bloom (Uniform across all filaments)
      vec3 subtleBloom = coldIceCore * pow(threadFull * 0.55, 2.8) * 0.10 * uGlowIntensity;

      // Subtle Viewport Atmosphere
      float sparkVal = snoise(vUv * 5.0 - vec2(0.0, t * 0.15));
      float dust = smoothstep(0.94, 1.0, sparkVal) * (0.03 + uAudioTreble * 0.15) * uManifestProgress;

      vec3 finalColor = (baseLit + pulseColor + auroraColor + speechWaveColor + earWaveColor + subtleBloom) * uManifestProgress + vec3(dust) * coldIceShadow;
      
      // Crisp contrast & deep space background
      finalColor = pow(finalColor, vec3(1.05));
      float vignette = smoothstep(1.4, 0.35, length(vUv - vec2(0.5, 0.45)));
      finalColor *= vignette;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

window.NeuralShader = NeuralShader;
