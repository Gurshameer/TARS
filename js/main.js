/**
 * Main Application Controller - TARS Tactical AI Core
 * Wake word: "TARS" (e.g. "wakeup TARS") -> Auto Fullscreen -> Smooth 4-Corner Convergence -> "TARS is ready for your service, sir."
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const commandInput = document.getElementById('apex-command-input');
  const micBtn = document.getElementById('btn-apex-mic');
  const sendBtn = document.getElementById('btn-apex-send');
  const statusDot = document.getElementById('apex-status-dot');
  const userDisplayName = document.getElementById('user-display-name');
  const apexBarContainer = document.querySelector('.apex-bar-container');
  const cornerMicControl = document.getElementById('corner-mic-control');
  const cornerMicBtn = document.getElementById('btn-corner-mic');

  const stateCapsuleContainer = document.getElementById('state-capsule-container');
  const stateCapsuleText = document.getElementById('state-capsule-text');
  const stateCapsuleDot = document.getElementById('state-capsule-dot');
  const stateCapsulePill = document.querySelector('.state-capsule');

  // Static User Name
  const currentUserName = 'Guri';
  if (userDisplayName) userDisplayName.innerText = currentUserName;

  let isMicActive = false;

  // 1. Initialize Avatar Engine (Starts dormant in standby)
  const avatar = new AIAvatarEngine('canvas-container');
  window.avatar = avatar;

  try {
    await avatar.init('assets/head_threads.png');
    console.log('[TARS AI] Tactical Neural Core initialized in Standby Mode.');
  } catch (err) {
    console.error('Failed to initialize TARS Avatar:', err);
    return;
  }

  // 2. Initialize API Bridge
  const bridge = new AIAvatarBridge(avatar);
  window.avatarBridge = bridge;

  // Persistent Fullscreen State Management (Maintains fullscreen across tab switches)
  let shouldBeFullscreen = false;

  function enterFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        shouldBeFullscreen = true;
      }).catch(err => {
        console.log('[Fullscreen] Gesture required notice:', err.message);
      });
    } else {
      shouldBeFullscreen = true;
    }
  }

  function requestFullscreenAuto() {
    shouldBeFullscreen = true;
    enterFullscreen();
  }

  function checkAndRestoreFullscreen() {
    if ((shouldBeFullscreen || avatar.isAwake) && !document.fullscreenElement) {
      enterFullscreen();
    }
  }

  // Sync state on fullscreen changes & trigger canvas resize
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      shouldBeFullscreen = true;
    }
    if (avatar) avatar.onResize();
  });

  // Re-enter Fullscreen when returning to this tab
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkAndRestoreFullscreen();
    }
  });

  // Re-enter Fullscreen on window focus (e.g. Alt+Tab or clicking window)
  window.addEventListener('focus', () => {
    checkAndRestoreFullscreen();
  });

  // Interaction safety: Ensure any pointer/touch/key immediately restores fullscreen upon return
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(evtType => {
    window.addEventListener(evtType, () => {
      if ((shouldBeFullscreen || avatar.isAwake) && !document.fullscreenElement) {
        enterFullscreen();
      }
    }, { capture: true, passive: true });
  });

  // 3. Status Dot, State Capsule & Corner Mic Synchronization
  avatar.onStateChange((state) => {
    const stateName = avatar.getStateName();
    if (stateCapsuleText) stateCapsuleText.innerText = stateName;

    if (state === AvatarState.DORMANT) {
      if (stateCapsuleContainer) stateCapsuleContainer.classList.add('hidden');
      statusDot.style.backgroundColor = '#00f0ff';
      statusDot.style.boxShadow = '0 0 10px #00f0ff';
    } else {
      if (stateCapsuleContainer) stateCapsuleContainer.classList.remove('hidden');

      if (state === AvatarState.SPEAKING) {
        statusDot.style.backgroundColor = '#38bdf8';
        statusDot.style.boxShadow = '0 0 18px #38bdf8';
        if (stateCapsulePill) {
          stateCapsulePill.style.borderColor = 'rgba(56, 189, 248, 0.55)';
          stateCapsulePill.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.7), 0 0 20px rgba(56, 189, 248, 0.35)';
          stateCapsulePill.style.color = '#e0f2fe';
        }
        if (stateCapsuleDot) {
          stateCapsuleDot.style.backgroundColor = '#38bdf8';
          stateCapsuleDot.style.boxShadow = '0 0 10px #38bdf8';
        }
      } else if (state === AvatarState.THINKING) {
        statusDot.style.backgroundColor = '#818cf8';
        statusDot.style.boxShadow = '0 0 18px #818cf8';
        if (stateCapsulePill) {
          stateCapsulePill.style.borderColor = 'rgba(129, 140, 248, 0.50)';
          stateCapsulePill.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.7), 0 0 20px rgba(129, 140, 248, 0.35)';
          stateCapsulePill.style.color = '#c7d2fe';
        }
        if (stateCapsuleDot) {
          stateCapsuleDot.style.backgroundColor = '#818cf8';
          stateCapsuleDot.style.boxShadow = '0 0 10px #818cf8';
        }
      } else if (state === AvatarState.LISTENING) {
        statusDot.style.backgroundColor = '#06b6d4';
        statusDot.style.boxShadow = '0 0 18px #06b6d4';
        if (stateCapsulePill) {
          stateCapsulePill.style.borderColor = 'rgba(6, 182, 212, 0.50)';
          stateCapsulePill.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.7), 0 0 20px rgba(6, 182, 212, 0.35)';
          stateCapsulePill.style.color = '#a5f3fc';
        }
        if (stateCapsuleDot) {
          stateCapsuleDot.style.backgroundColor = '#06b6d4';
          stateCapsuleDot.style.boxShadow = '0 0 10px #06b6d4';
        }
        if (cornerMicBtn) cornerMicBtn.classList.add('active');
      } else {
        // IDLE
        statusDot.style.backgroundColor = '#64748b';
        statusDot.style.boxShadow = '0 0 10px #64748b';
        if (stateCapsulePill) {
          stateCapsulePill.style.borderColor = 'rgba(56, 189, 248, 0.32)';
          stateCapsulePill.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.7), 0 0 15px rgba(56, 189, 248, 0.20)';
          stateCapsulePill.style.color = '#bae6fd';
        }
        if (stateCapsuleDot) {
          stateCapsuleDot.style.backgroundColor = '#38bdf8';
          stateCapsuleDot.style.boxShadow = '0 0 8px #38bdf8';
        }
        if (cornerMicBtn) cornerMicBtn.classList.remove('active');
      }
    }
  });

  // 4. Awakening / Summon Trigger Function for TARS
  async function triggerTarsAwakening() {
    requestFullscreenAuto();
    commandInput.value = '';
    
    // Command bar disappears smoothly
    if (apexBarContainer) {
      apexBarContainer.classList.add('hidden');
    }

    // Awaken and smoothly assemble threads from all 4 corners into the humanoid center
    await avatar.awaken(currentUserName, `TARS is ready for your service, sir.`);

    // When manifestation & greeting is complete, reveal bottom-right mic button
    if (cornerMicControl) {
      cornerMicControl.classList.remove('hidden');
    }
    if (cornerMicBtn) {
      cornerMicBtn.classList.remove('active');
      isMicActive = false;
    }
  }

  // Check if text triggers TARS awakening
  function isTarsTrigger(text) {
    const lower = text.toLowerCase();
    return lower.includes('tars') || lower.includes('tar') || lower.includes('taars') || lower.includes('start') || lower.includes('wake');
  }

  // 5. Mic / Listening Toggle (Triggered by Space, M key, or Corner Mic button)
  async function toggleListeningMode() {
    if (!avatar.isAwake) {
      triggerTarsAwakening();
      return;
    }

    isMicActive = !isMicActive;

    if (isMicActive) {
      if (cornerMicBtn) cornerMicBtn.classList.add('active');
      avatar.setState(AvatarState.LISTENING);
      try {
        await avatar.audioEngine.startMicrophone();
        if (recognition) recognition.start();
      } catch (err) {
        console.warn('Microphone error:', err);
      }
    } else {
      if (cornerMicBtn) cornerMicBtn.classList.remove('active');
      avatar.setState(AvatarState.IDLE);
      avatar.audioEngine.stopCurrentSource();
      if (recognition) recognition.stop();
    }
  }

  if (cornerMicBtn) {
    cornerMicBtn.addEventListener('click', () => {
      requestFullscreenAuto();
      toggleListeningMode();
    });
  }

  const capsuleSpeakBtn = document.getElementById('btn-capsule-speak');
  if (capsuleSpeakBtn) {
    capsuleSpeakBtn.addEventListener('click', () => {
      requestFullscreenAuto();
      if (!avatar.isAwake) {
        triggerTarsAwakening();
        setTimeout(() => {
          avatar.speak("Ready for service, sir!", {
            onComplete: () => {
              avatar.setState(AvatarState.IDLE);
            }
          });
        }, 1500);
        return;
      }
      avatar.speak("Ready for service, sir!", {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
        }
      });
    });
  }

  // 6. Command Submission Handler
  function handleCommandSubmit() {
    const text = commandInput.value.trim();
    if (!text) return;

    const lower = text.toLowerCase();

    // Check for TARS wake trigger in any word / sentence
    if (!avatar.isAwake || isTarsTrigger(lower)) {
      if (!avatar.isAwake) {
        triggerTarsAwakening();
        return;
      }
    }

    // Follow-up interaction when already awake
    commandInput.value = '';
    avatar.setState(AvatarState.THINKING);

    setTimeout(() => {
      let reply = `Processing parameters. Tactical computation complete.`;
      if (lower.includes('who are you') || lower.includes('what are you') || lower.includes('identify')) {
        reply = `I am TARS, your tactical neural intelligence core, sir.`;
      } else if (lower.includes('sleep') || lower.includes('standby') || lower.includes('shutdown') || lower.includes('rest')) {
        reply = `Entering low-power standby mode, sir.`;
        avatar.speak(reply, {
          onComplete: () => {
            avatar.sleep();
            if (apexBarContainer) apexBarContainer.classList.remove('hidden');
            if (cornerMicControl) cornerMicControl.classList.add('hidden');
            commandInput.placeholder = "Say or type anything with 'TARS' (e.g. 'wakeup TARS')...";
          }
        });
        return;
      } else if (lower.includes('ready') || lower.includes('status')) {
        reply = `All tactical and neural parameters are nominal, sir.`;
      }

      avatar.speak(reply, {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
          if (cornerMicBtn) cornerMicBtn.classList.remove('active');
          isMicActive = false;
        }
      });
    }, 1200);
  }

  sendBtn.addEventListener('click', () => {
    requestFullscreenAuto();
    handleCommandSubmit();
  });

  commandInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      requestFullscreenAuto();
      handleCommandSubmit();
    }
  });

  // 7. Speech Recognition & Wake-Word ("TARS", "wakeup TARS")
  let recognition = null;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      requestFullscreenAuto();
      const lastResult = event.results[event.results.length - 1];
      const transcript = lastResult[0].transcript.trim();
      console.log('[Voice Input Received]:', transcript);

      if (isTarsTrigger(transcript)) {
        if (!avatar.isAwake) {
          triggerTarsAwakening();
        } else {
          commandInput.value = transcript;
          handleCommandSubmit();
        }
      } else if (avatar.isAwake) {
        commandInput.value = transcript;
        handleCommandSubmit();
      }
    };

    recognition.onerror = (err) => {
      console.warn('[Speech Recognition Notice]:', err.error);
    };

    recognition.onend = () => {
      if (isMicActive || !avatar.isAwake) {
        try { recognition.start(); } catch (e) {}
      }
    };

    // Attempt passive background listening for wake word
    try {
      recognition.start();
    } catch (e) {}
  }

  micBtn.addEventListener('click', async () => {
    requestFullscreenAuto();
    if (!avatar.isAwake) {
      triggerTarsAwakening();
    } else {
      toggleListeningMode();
    }
  });

  // 8. Global Keyboard Shortcuts (Space or M to toggle Mic)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;

    const key = e.key.toLowerCase();

    if (key === ' ' || key === 'm') {
      e.preventDefault();
      requestFullscreenAuto();
      toggleListeningMode();
    } else if (key === 'enter') {
      if (apexBarContainer) {
        apexBarContainer.classList.remove('hidden');
        commandInput.focus();
      }
    } else if (key === 'f') {
      if (!document.fullscreenElement) {
        requestFullscreenAuto();
      } else {
        shouldBeFullscreen = false;
        document.exitFullscreen();
      }
    }
  });
});
