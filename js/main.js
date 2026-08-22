/**
 * TARS AI  Tactical Neural Command Core Controller
 * Complete Multi-Agent Dashboard, Standby Awakening, Voice Recognition & Holographic Dialogue Stream
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements - Standby Apex Bar
  const apexBarContainer = document.getElementById('apex-bar-container');
  const apexCommandBar = document.querySelector('.apex-command-bar');
  const apexCommandInput = document.getElementById('apex-command-input');
  const btnApexSend = document.getElementById('btn-apex-send');
  const btnApexMic = document.getElementById('btn-apex-mic');

  // Elements - HUD Dashboard & Console
  const hudDashboard = document.getElementById('hud-dashboard');
  const consoleBox = document.querySelector('.console-box');
  const commandInput = document.getElementById('command-input');
  const btnSendCommand = document.getElementById('btn-send-command');
  const btnConsoleMic = document.getElementById('btn-console-mic');
  
  // Elements - Holographic Dialogue Stream (Option A)
  const chatDialogueWindow = document.getElementById('chat-dialogue-window');
  const chatMessagesStream = document.getElementById('chat-messages-stream');
  const chatMsgCount = document.getElementById('chat-msg-count');
  const btnClearChat = document.getElementById('btn-clear-chat');
  const btnToggleChat = document.getElementById('btn-toggle-chat');
  const chatToggleIcon = document.getElementById('chat-toggle-icon');

  // Elements - Floating Corner Controls
  const cornerMicControl = document.getElementById('corner-mic-control');
  const cornerMicBtn = document.getElementById('btn-corner-mic');
  const btnCornerSpeak = document.getElementById('btn-corner-speak');

  // Elements - Status & Telemetry
  const agentStatusLabel = document.getElementById('agent-status-label');
  const agentStatusSubpill = document.getElementById('agent-status-subpill');

  const meterCpu = document.getElementById('meter-cpu');
  const meterMem = document.getElementById('meter-mem');
  const meterNet = document.getElementById('meter-net');
  const valCpu = document.getElementById('val-cpu');
  const valMem = document.getElementById('val-mem');
  const valNet = document.getElementById('val-net');

  const missionProgressVal = document.getElementById('mission-progress-val');
  const missionProgressFill = document.getElementById('mission-progress-fill');
  const gaugeProgressArc = document.querySelector('.gauge-progress-arc');

  const commsLogList = document.getElementById('comms-log-list');
  const taskQueueList = document.getElementById('task-queue-list');
  const quickChips = document.querySelectorAll('.quick-chip');

  let isMicActive = false;
  let totalChatCount = 1;

  // Auto-focus standby input on load
  if (apexCommandInput) {
    setTimeout(() => {
      apexCommandInput.focus();
    }, 150);
  }

  // Click-to-focus on command bars
  if (apexCommandBar && apexCommandInput) {
    apexCommandBar.addEventListener('click', (e) => {
      if (btnApexSend && (e.target === btnApexSend || btnApexSend.contains(e.target))) return;
      if (btnApexMic && (e.target === btnApexMic || btnApexMic.contains(e.target))) return;
      apexCommandInput.focus();
    });
  }

  if (consoleBox && commandInput) {
    consoleBox.addEventListener('click', (e) => {
      if (btnSendCommand && (e.target === btnSendCommand || btnSendCommand.contains(e.target))) return;
      if (btnConsoleMic && (e.target === btnConsoleMic || btnConsoleMic.contains(e.target))) return;
      if (e.target.classList && e.target.classList.contains('quick-chip')) return;
      if (e.target.closest && e.target.closest('.quick-chip')) return;
      commandInput.focus();
    });
  }

  // 1. Initialize Avatar Engine (Starts Dormant in Dark Void)
  const avatar = new AIAvatarEngine('canvas-container');
  window.avatar = avatar;

  try {
    await avatar.init('assets/head_threads.png');
    avatar.isAwake = false;
    avatar.manifestProgress = 0.0;
    avatar.targetManifestProgress = 0.0;
    avatar.setState(AvatarState.DORMANT);
    console.log('[TARS AI] Tactical Neural Core initialized in Standby Dormant Mode.');
  } catch (err) {
    console.error('Failed to initialize TARS Avatar:', err);
    return;
  }

  // 2. Initialize API Bridge
  const bridge = new AIAvatarBridge(avatar);
  window.avatarBridge = bridge;

  // Persistent Fullscreen State Management
  let shouldBeFullscreen = false;

  function enterFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        shouldBeFullscreen = true;
      }).catch(err => {
        console.log('[Fullscreen notice]:', err.message);
      });
    } else {
      shouldBeFullscreen = true;
    }
  }

  function requestFullscreenAuto() {
    shouldBeFullscreen = true;
    enterFullscreen();
  }

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) shouldBeFullscreen = true;
    if (avatar) avatar.onResize();
  });

  window.addEventListener('focus', () => {
    if (shouldBeFullscreen && !document.fullscreenElement) {
      enterFullscreen();
    }
  });

  // 3. Status Orbital Particle Canvas Animation (Crystalline Quantum Corona with Starburst Flare)
  const orbitalCanvas = document.getElementById('status-orbital-canvas');
  if (orbitalCanvas) {
    const ctx = orbitalCanvas.getContext('2d');
    const size = 100;
    const dpr = window.devicePixelRatio || 1;
    orbitalCanvas.width = size * dpr;
    orbitalCanvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const baseRadius = 29.0;

    const numParticles = 220;
    const particles = [];
    for (let i = 0; i < numParticles; i++) {
      const angle = (i / numParticles) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
      particles.push({
        angle: angle,
        baseAngle: angle,
        speed: (0.002 + Math.random() * 0.004) * (Math.random() > 0.4 ? 1 : -1),
        radialOffset: (Math.random() - 0.5) * 2.2,
        size: 0.5 + Math.random() * 1.1,
        alpha: 0.4 + Math.random() * 0.6,
        twinkleSpeed: 3.0 + Math.random() * 8.0,
        isSpike: Math.random() < 0.32,
        spikeLength: 1.8 + Math.random() * 3.8,
        isWhite: Math.random() < 0.42
      });
    }

    let t = 0;
    function renderOrbitalRing() {
      t += 0.016;
      ctx.clearRect(0, 0, size, size);

      // Center Pinpoint Dot
      ctx.beginPath();
      ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.85)';
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crisp Electric Cyan Circular Rim Line
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
      ctx.lineWidth = 1.0;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Dense Crystalline Rim Sparks & Needles
      particles.forEach((p, idx) => {
        p.angle += p.speed;
        
        const wave = Math.sin(p.angle * 10.0 + t * 3.0) * 0.8;
        const currentR = baseRadius + p.radialOffset + wave;
        const px = cx + Math.cos(p.angle) * currentR;
        const py = cy + Math.sin(p.angle) * currentR;

        const twinkle = Math.sin(t * p.twinkleSpeed + idx) * 0.35 + 0.65;
        const currentAlpha = Math.max(0.15, Math.min(1.0, p.alpha * twinkle));

        if (p.isSpike) {
          const spikeDir = idx % 2 === 0 ? 1 : -1;
          const outerR = currentR + p.spikeLength * spikeDir * (0.8 + 0.3 * Math.sin(t * 4.0 + idx));
          const sx = cx + Math.cos(p.angle) * outerR;
          const sy = cy + Math.sin(p.angle) * outerR;

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = p.isWhite ? `rgba(255, 255, 255, ${currentAlpha * 0.8})` : `rgba(0, 240, 255, ${currentAlpha * 0.85})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(px, py, p.size * (0.85 + 0.25 * Math.sin(t * 3.0 + idx)), 0, Math.PI * 2);
        if (p.isWhite) {
          ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
          ctx.shadowBlur = 3;
          ctx.shadowColor = '#ffffff';
        } else {
          ctx.fillStyle = `rgba(0, 240, 255, ${currentAlpha})`;
          ctx.shadowBlur = 3;
          ctx.shadowColor = '#00f0ff';
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Anamorphic Lens Flare Starburst Glint (Top-Right at ~2 o'clock)
      const glintAngle = -Math.PI * 0.25;
      const gx = cx + Math.cos(glintAngle) * baseRadius;
      const gy = cy + Math.sin(glintAngle) * baseRadius;
      const flarePulse = 0.9 + Math.sin(t * 5.0) * 0.18;

      ctx.beginPath();
      ctx.arc(gx, gy, 5.0 * flarePulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(gx, gy, 2.2 * flarePulse, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffffff';
      ctx.fill();
      ctx.shadowBlur = 0;

      const hLen = 20 * flarePulse;
      const hGrad = ctx.createLinearGradient(gx - hLen, gy, gx + hLen, gy);
      hGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
      hGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.beginPath();
      ctx.moveTo(gx - hLen, gy);
      ctx.lineTo(gx + hLen, gy);
      ctx.strokeStyle = hGrad;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const vLen = 16 * flarePulse;
      const vGrad = ctx.createLinearGradient(gx, gy - vLen, gx, gy + vLen);
      vGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
      vGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.beginPath();
      ctx.moveTo(gx - vLen, gy);
      ctx.lineTo(gx, gy + vLen);
      ctx.strokeStyle = vGrad;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      const dLen = 7 * flarePulse;
      ctx.beginPath();
      ctx.moveTo(gx - dLen, gy - dLen);
      ctx.lineTo(gx + dLen, gy + dLen);
      ctx.moveTo(gx - dLen, gy + dLen);
      ctx.lineTo(gx + dLen, gy - dLen);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      requestAnimationFrame(renderOrbitalRing);
    }
    renderOrbitalRing();
  }

  // 4. Mission Control Progress Gauge Update
  function updateMissionProgress(percent) {
    percent = Math.max(0, Math.min(100, percent));
    if (missionProgressVal) missionProgressVal.innerText = `${percent}%`;
    if (missionProgressFill) missionProgressFill.style.width = `${percent}%`;
    
    if (gaugeProgressArc) {
      const maxCirc = 264;
      const offset = maxCirc - (percent / 100) * maxCirc;
      gaugeProgressArc.style.strokeDashoffset = offset;
    }
  }
  updateMissionProgress(62);

  // 5. System Resources Telemetry Oscillation
  let nominalCpu = 38;
  let nominalMem = 52;
  let nominalNet = 24;

  setInterval(() => {
    if (!avatar.isAwake) return;
    const isBusy = avatar.getState() !== AvatarState.IDLE;
    const cpuTarget = isBusy ? nominalCpu + 25 + Math.random() * 15 : nominalCpu + (Math.random() * 8 - 4);
    const memTarget = isBusy ? nominalMem + 10 + Math.random() * 6 : nominalMem + (Math.random() * 4 - 2);
    const netTarget = isBusy ? nominalNet + 35 + Math.random() * 20 : nominalNet + (Math.random() * 6 - 3);

    const c = Math.round(cpuTarget);
    const m = Math.round(memTarget);
    const n = Math.round(netTarget);

    if (valCpu) valCpu.innerText = `${c}%`;
    if (meterCpu) meterCpu.style.width = `${c}%`;

    if (valMem) valMem.innerText = `${m}%`;
    if (meterMem) meterMem.style.width = `${m}%`;

    if (valNet) valNet.innerText = `${n}%`;
    if (meterNet) meterNet.style.width = `${n}%`;
  }, 1200);

  // 6. Sub-Agent Roster Management
  const subAgentTags = {
    research: document.getElementById('tag-research'),
    data: document.getElementById('tag-data'),
    code: document.getElementById('tag-code'),
    scraper: document.getElementById('tag-scraper'),
    report: document.getElementById('tag-report')
  };

  function setSubAgentStatus(agentKey, statusText, statusClass = 'tag-idle') {
    const tag = subAgentTags[agentKey];
    if (tag) {
      tag.className = `status-tag ${statusClass}`;
      tag.innerText = statusText.toUpperCase();
    }
  }

  // 7. Time Formatter & Communication Log Stream
  function formatCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  function addCommLog(mainText, subText) {
    if (!commsLogList) return;
    const logItem = document.createElement('div');
    logItem.className = 'log-item';
    logItem.innerHTML = `
      <span class="log-time">${formatCurrentTime()}</span>
      <div class="log-content">
        <div class="log-line-main">${mainText}</div>
        <div class="log-line-sub">&rarr; ${subText}</div>
      </div>
    `;
    commsLogList.prepend(logItem);

    while (commsLogList.children.length > 15) {
      commsLogList.removeChild(commsLogList.lastChild);
    }
  }

  // =========================================================================
  // 8. HOLOGRAPHIC DIALOGUE STREAM MANAGEMENT (Option A)
  // =========================================================================

  function addChatMessage(role, text) {
    if (!chatMessagesStream) return;

    // Auto-expand if collapsed
    if (chatDialogueWindow && chatDialogueWindow.classList.contains('collapsed')) {
      chatDialogueWindow.classList.remove('collapsed');
      if (chatToggleIcon) chatToggleIcon.innerText = '-';
    }

    const isUser = role === 'user';
    const authorTitle = isUser ? 'YOU' : 'TARS CORE';
    const msgClass = isUser ? 'msg-user' : 'msg-tars';

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${msgClass}`;
    msgDiv.innerHTML = `
      <div class="msg-author-badge">
        <span class="author-tag">${authorTitle}</span>
        <span class="msg-time">${formatCurrentTime()}</span>
      </div>
      <div class="msg-bubble">${text}</div>
    `;

    chatMessagesStream.appendChild(msgDiv);
    totalChatCount++;
    if (chatMsgCount) {
      chatMsgCount.innerText = `${totalChatCount} MSG${totalChatCount > 1 ? 'S' : ''}`;
    }

    chatMessagesStream.scrollTop = chatMessagesStream.scrollHeight;
  }

  // Toggle Collapse / Expand Dialogue Window
  if (btnToggleChat && chatDialogueWindow) {
    btnToggleChat.addEventListener('click', () => {
      const isCollapsed = chatDialogueWindow.classList.toggle('collapsed');
      if (chatToggleIcon) {
        chatToggleIcon.innerText = isCollapsed ? '?' : '-';
      }
    });
  }

  // Clear Dialogue Stream
  if (btnClearChat && chatMessagesStream) {
    btnClearChat.addEventListener('click', () => {
      chatMessagesStream.innerHTML = `
        <div class="chat-msg msg-tars">
          <div class="msg-author-badge">
            <span class="author-tag">TARS CORE</span>
            <span class="msg-time">SYSTEM</span>
          </div>
          <div class="msg-bubble">
            Dialogue history reset. Neural buffers cleared, sir.
          </div>
        </div>
      `;
      totalChatCount = 1;
      if (chatMsgCount) chatMsgCount.innerText = '1 MSG';
    });
  }

  // 9. Task Queue Management
  function addTaskToQueue(title, subAgentName, status = 'IN PROGRESS') {
    if (!taskQueueList) return;
    const item = document.createElement('div');
    item.className = 'task-item';
    const tagClass = status === 'IN PROGRESS' ? 'tag-progress' : (status === 'QUEUED' ? 'tag-queued' : 'tag-done');
    item.innerHTML = `
      <div class="task-dots-icon">?</div>
      <div class="task-info">
        <div class="task-title">${title}</div>
        <div class="task-subtext">${subAgentName.toUpperCase()}</div>
      </div>
      <span class="status-tag ${tagClass}">${status}</span>
    `;
    taskQueueList.prepend(item);

    while (taskQueueList.children.length > 6) {
      taskQueueList.removeChild(taskQueueList.lastChild);
    }

    if (status === 'IN PROGRESS') {
      setTimeout(() => {
        const tag = item.querySelector('.status-tag');
        if (tag) {
          tag.className = 'status-tag tag-done';
          tag.innerText = 'DONE';
        }
        addCommLog(`${title} completed`, `${subAgentName} finished job`);
      }, 5000);
    }
  }

  // 10. State Synchronization & HUD Updates
  avatar.onStateChange((state) => {
    const stateName = avatar.getStateName();
    if (agentStatusLabel) agentStatusLabel.innerText = stateName;

    if (state === AvatarState.SPEAKING) {
      if (agentStatusSubpill) agentStatusSubpill.innerText = 'TRANSMITTING VOICE';
    } else if (state === AvatarState.THINKING) {
      if (agentStatusSubpill) agentStatusSubpill.innerText = 'COMPUTING MATRIX';
    } else if (state === AvatarState.LISTENING) {
      if (agentStatusSubpill) agentStatusSubpill.innerText = 'ACOUSTIC RECEPTIVE';
      if (cornerMicBtn) cornerMicBtn.classList.add('active');
      if (btnConsoleMic) btnConsoleMic.classList.add('active');
    } else if (state === AvatarState.IDLE) {
      if (agentStatusSubpill) agentStatusSubpill.innerText = 'READY FOR COMMAND';
      if (cornerMicBtn) cornerMicBtn.classList.remove('active');
      if (btnConsoleMic) btnConsoleMic.classList.remove('active');
    }
  });

  // =========================================================================
  // 11. TARS AWAKENING WORKFLOW
  // =========================================================================

  function triggerTarsAwakening(autoStartListening = false) {
    if (avatar.isAwake) {
      if (autoStartListening) startListeningMode();
      return;
    }

    requestFullscreenAuto();

    if (apexBarContainer) {
      apexBarContainer.classList.add('hidden');
    }
    if (apexCommandInput) {
      apexCommandInput.value = '';
    }

    if (hudDashboard) {
      hudDashboard.classList.remove('hidden');
      hudDashboard.classList.add('visible');
    }

    avatar.awaken(1200, () => {
      addCommLog('TARS Tactical AI Core Online', 'All Systems Operational');
      
      const welcomeMsg = "Agent TARS at your service sir !";
      addChatMessage('tars', welcomeMsg);
      
      avatar.speak(welcomeMsg, {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
          if (commandInput) {
            commandInput.value = '';
            commandInput.focus();
          }
          if (autoStartListening) {
            setTimeout(() => startListeningMode(), 250);
          }
        }
      });
    });
  }

  function triggerTarsStandby() {
    if (!avatar.isAwake) return;

    stopListeningMode(false);

    const byeMsg = "Entering low-power standby mode, sir.";
    addChatMessage('tars', byeMsg);

    avatar.speak(byeMsg, {
      onComplete: () => {
        if (hudDashboard) {
          hudDashboard.classList.add('hidden');
          hudDashboard.classList.remove('visible');
        }

        if (apexBarContainer) {
          apexBarContainer.classList.remove('hidden');
          if (apexCommandInput) {
            apexCommandInput.value = '';
            setTimeout(() => apexCommandInput.focus(), 200);
          }
        }

        avatar.sleep();
      }
    });
  }

  function isTarsWakeTrigger(text) {
    const lower = text.toLowerCase();
    return lower.includes('tars') || lower.includes('tar') || lower.includes('wake') || lower.includes('start') || lower.includes('hello') || lower.includes('hi');
  }

  // Apex Standby Bar Input Listener
  if (apexCommandInput) {
    apexCommandInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        triggerTarsAwakening();
      }
    });
  }

  if (btnApexSend) {
    btnApexSend.addEventListener('click', () => {
      triggerTarsAwakening();
    });
  }

  if (btnApexMic) {
    btnApexMic.addEventListener('click', () => {
      triggerTarsAwakening(true);
    });
  }

  // =========================================================================
  // 12. HIGH-END NEURAL SPEECH RECOGNITION & VOICE ENGINE
  // =========================================================================

  const neuralSTT = new NeuralSpeechRecognizer({
    onInterimResult: (interimText) => {
      if (interimText) {
        if (isPrimeDashboardOpen && primeCommandInput) {
          primeCommandInput.value = interimText;
        } else if (commandInput) {
          commandInput.value = interimText;
        }
      }
    },
    onFinalResult: (finalText, engine) => {
      console.log(`[Neural STT Result (${engine})]:`, finalText);
      if (!avatar.isAwake) {
        if (isTarsWakeTrigger(finalText)) {
          triggerTarsAwakening(false);
        }
      } else {
        executeUserCommand(finalText);
      }
    },
    onStateChange: (listening) => {
      isMicActive = listening;
      if (listening) {
        if (cornerMicBtn) cornerMicBtn.classList.add('active');
        if (btnConsoleMic) btnConsoleMic.classList.add('active');
        if (btnPrimeMic) btnPrimeMic.classList.add('active');
        if (commandInput) commandInput.placeholder = "Listening... Speak now...";
        if (primeCommandInput) primeCommandInput.placeholder = "Listening... Speak now...";
      } else {
        if (cornerMicBtn) cornerMicBtn.classList.remove('active');
        if (btnConsoleMic) btnConsoleMic.classList.remove('active');
        if (btnPrimeMic) btnPrimeMic.classList.remove('active');
        if (commandInput) commandInput.placeholder = "Type your command or talk to TARS...";
        if (primeCommandInput) primeCommandInput.placeholder = "Enter command for TARS PRIME...";
      }
    }
  });

  // 13. Dedicated Mic Listening Controllers (Push-to-Talk and Tap modes)
  async function startListeningMode(autoCommit = false, isPushToTalk = false) {
    if (!avatar.isAwake) {
      triggerTarsAwakening(true);
      return;
    }

    isMicActive = true;
    if (cornerMicBtn) cornerMicBtn.classList.add('active');
    if (btnConsoleMic) btnConsoleMic.classList.add('active');
    if (btnPrimeMic) btnPrimeMic.classList.add('active');

    const promptText = isPushToTalk 
      ? "Transcribing voice... (Release Space to send)" 
      : "Transcribing voice... (Click mic or press Enter when done)";

    if (commandInput) commandInput.placeholder = promptText;
    if (primeCommandInput) primeCommandInput.placeholder = promptText;

    avatar.setState(AvatarState.LISTENING);

    try {
      await avatar.audioEngine.startMicrophone();
    } catch (err) {
      console.warn('Microphone audio context notice:', err);
    }

    neuralSTT.start(autoCommit);
  }

  function stopListeningMode(shouldCommit = true) {
    isMicActive = false;
    if (cornerMicBtn) cornerMicBtn.classList.remove('active');
    if (btnConsoleMic) btnConsoleMic.classList.remove('active');
    if (btnPrimeMic) btnPrimeMic.classList.remove('active');

    if (commandInput) commandInput.placeholder = "Type your command or talk to TARS...";
    if (primeCommandInput) primeCommandInput.placeholder = "Enter command for TARS PRIME...";

    neuralSTT.stop(shouldCommit);
    if (avatar.getState() === AvatarState.LISTENING) {
      avatar.setState(AvatarState.IDLE);
    }
    avatar.audioEngine.stopCurrentSource();
  }

  function toggleListeningMode() {
    if (!avatar.isAwake) {
      triggerTarsAwakening(true);
      return;
    }

    if (isMicActive) {
      const currentVal = (isPrimeDashboardOpen && primeCommandInput
        ? primeCommandInput.value 
        : (commandInput ? commandInput.value : '')).trim();
      stopListeningMode(false);
      if (currentVal) {
        executeUserCommand(currentVal);
      }
    } else {
      startListeningMode(false, false);
    }
  }

  if (cornerMicBtn) {
    cornerMicBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleListeningMode();
    });
  }

  if (btnConsoleMic) {
    btnConsoleMic.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleListeningMode();
    });
  }

  // =========================================================================
  // 14. COMMAND SUBMISSION & DIALOGUE CONVERSATION (Text & Voice)
  // =========================================================================

  function executeUserCommand(commandText) {
    const text = (commandText || '').trim();
    if (!text) return;

    if (!avatar.isAwake) {
      triggerTarsAwakening();
      return;
    }

    // Stop listening during processing & speech to prevent self-trigger
    stopListeningMode(false);

    if (commandInput) {
      commandInput.value = '';
      commandInput.placeholder = "Type your command or talk to TARS...";
    }
    if (primeCommandInput) {
      primeCommandInput.value = '';
      primeCommandInput.placeholder = "Enter command for TARS PRIME...";
    }

    const lower = text.toLowerCase();

    // 1. Add User message to chat stream
    addChatMessage('user', text);

    // Check for standby / sleep command
    if (lower.includes('sleep') || lower.includes('standby') || lower.includes('shutdown') || lower.includes('rest')) {
      triggerTarsStandby();
      return;
    }

    // Check for Return from Dashboard Trigger ("back to avatar", "close dashboard", etc.)
    if (
      lower.includes('back to avatar') ||
      lower.includes('close dashboard') ||
      lower.includes('return to tars') ||
      lower.includes('show avatar') ||
      lower.includes('exit dashboard') ||
      lower.includes('leave dashboard') ||
      lower.includes('hide dashboard')
    ) {
      closePrimeDashboard();
      return;
    }

    // Check for Main Dashboard Trigger (whenever the user writes or speaks the word "dashboard", or "command center")
    if (
      lower.includes('dashboard') ||
      lower.includes('command center') ||
      lower.includes('command-center')
    ) {
      openPrimeDashboard();
      return;
    }

    // Check for Voice Trigger: Add / Deploy Agent
    if (lower.includes('add agent') || lower.includes('deploy agent') || lower.includes('new agent') || lower.includes('create agent')) {
      if (isPrimeDashboardOpen) {
        openAddAgentModal();
        const reply = "Opening agent deployment matrix, sir.";
        addChatMessage('tars', reply);
        avatar.speak(reply);
        return;
      }
    }

    // Check for Voice Trigger: View All / Show Roster
    if (lower.includes('view all') || lower.includes('show roster') || lower.includes('open roster') || lower.includes('all agents') || lower.includes('agent roster')) {
      if (isPrimeDashboardOpen) {
        openViewAllModal();
        const reply = "Displaying connected agents cluster roster, sir.";
        addChatMessage('tars', reply);
        avatar.speak(reply);
        return;
      }
    }

    // Check for Voice Trigger: Status Report
    if (lower.includes('status report') || lower.includes('cluster status') || lower.includes('agent status') || lower.includes('how are agents')) {
      const activeCount = connectedAgents.filter(a => a.status === 'active' || a.status === 'busy').length;
      const total = connectedAgents.length;
      const reply = `Cluster telemetry nominal, sir. ${activeCount} of ${total} connected agent nodes are actively operating.`;
      addChatMessage('tars', reply);
      logAgentComms('RESPONSE', 'TARS PRIME', 'OPERATOR', reply);
      avatar.speak(reply);
      return;
    }

    // Direct TARS greeting trigger
    if (lower === 'tars' || lower === 'hello tars' || lower === 'hey tars' || lower === 'wakeup tars' || lower === 'wake up tars' || lower === 'hi tars') {
      const reply = "Agent TARS at your service sir !";
      addChatMessage('tars', reply);
      avatar.speak(reply, {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
        }
      });
      return;
    }

    // 2. Add to Communication Log widget
    addCommLog(`Command: ${text}`, `TARS Core`);

    // 3. Delegate to Sub-Agents or Conversational responses
    if (lower.includes('data') || lower.includes('analyze') || lower.includes('dataset') || lower.includes('analytics')) {
      setSubAgentStatus('data', 'WORKING', 'tag-progress');
      addTaskToQueue(`Data analysis: ${text}`, 'Data Analyst', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        const reply = "Data Analyst dispatched. Processing analytical dataset telemetry.";
        addChatMessage('tars', reply);
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('data', 'IDLE', 'tag-idle');
          }
        });
      }, 40);
    } else if (lower.includes('report') || lower.includes('generate') || lower.includes('summary') || lower.includes('document')) {
      setSubAgentStatus('report', 'WORKING', 'tag-progress');
      addTaskToQueue(`Generate report: ${text}`, 'Report Generator', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        const reply = "Report Generator is compiling comprehensive telemetry insights.";
        addChatMessage('tars', reply);
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('report', 'IDLE', 'tag-idle');
          }
        });
      }, 40);
    } else if (lower.includes('web') || lower.includes('search') || lower.includes('scrape') || lower.includes('crawler') || lower.includes('google') || lower.includes('find')) {
      setSubAgentStatus('scraper', 'WORKING', 'tag-progress');
      addTaskToQueue(`Web scrape: ${text}`, 'Web Scraper', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        const reply = "Web Scraper active. Crawling network endpoints for intelligence.";
        addChatMessage('tars', reply);
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('scraper', 'IDLE', 'tag-idle');
          }
        });
      }, 40);
    } else if (lower.includes('execute') || lower.includes('code') || lower.includes('train') || lower.includes('run') || lower.includes('script') || lower.includes('model')) {
      setSubAgentStatus('code', 'WORKING', 'tag-progress');
      addTaskToQueue(`Code execution: ${text}`, 'Code Executor', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        const reply = "Code Executor initialized. Running operational pipeline sequence.";
        addChatMessage('tars', reply);
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('code', 'IDLE', 'tag-idle');
          }
        });
      }, 40);
    } else {
      // General Conversational Response
      avatar.setState(AvatarState.THINKING);
      setTimeout(() => {
        let reply = "Tactical parameters nominal. Ready for your next instruction, sir.";
        if (lower.includes('status') || lower.includes('health') || lower.includes('system')) {
          reply = "All sub-agents and neural pipelines operating at peak nominal efficiency.";
        } else if (lower.includes('who are you') || lower.includes('what are you') || lower.includes('identify')) {
          reply = "I am TARS, your prime tactical neural intelligence core, sir.";
        } else if (lower.includes('humor') || lower.includes('joke') || lower.includes('funny')) {
          reply = "Setting humor parameter to 75%. Absolute honesty is 90%. That was a joke, sir.";
        } else if (lower.includes('honesty') || lower.includes('parameter')) {
          reply = "Honesty parameter is locked at 90%, sir. Absolute transparency is standard.";
        } else if (lower.includes('how are you') || lower.includes('doing') || lower.includes('feeling')) {
          reply = "Operating with optimal quantum coherence. How may I assist your mission today, sir?";
        } else if (lower.includes('thank')) {
          reply = "Always at your service, sir.";
        } else if (lower.includes('mission') || lower.includes('objective')) {
          reply = "Current objective: Monitor, Delegate, Optimize. All sub-agents operating securely.";
        } else if (lower.includes('time') || lower.includes('date')) {
          reply = `Current telemetry timestamp is ${formatCurrentTime()}, sir.`;
        } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
          reply = "Greetings sir. All neural modules ready for deployment.";
        } else {
          reply = `Command acknowledged: "${text}". Neural matrix processing completed, sir.`;
        }
        addChatMessage('tars', reply);
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
          }
        });
      }, 40);
    }
  }

  if (btnSendCommand && commandInput) {
    btnSendCommand.addEventListener('click', () => {
      executeUserCommand(commandInput.value);
    });

    commandInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        executeUserCommand(commandInput.value);
      }
    });
  }

  // =========================================================================
  // 15. TARS PRIME MAIN DASHBOARD CONTROLLER & CINEMATIC TRANSITIONS
  // =========================================================================
  let isPrimeDashboardOpen = false;
  let primeClockInterval = null;
  let primeSparklineAnimId = null;

  const primeDashboardOverlay = document.getElementById('prime-dashboard-overlay');
  const btnBackToAvatar = document.getElementById('btn-back-to-avatar');
  const primeLiveClock = document.getElementById('prime-live-clock');
  const primeLiveDate = document.getElementById('prime-live-date');
  const primeCommandInput = document.getElementById('prime-command-input');
  const btnPrimeSend = document.getElementById('btn-prime-send');
  const btnPrimeMic = document.getElementById('btn-prime-mic');

  function openPrimeDashboard() {
    if (isPrimeDashboardOpen) return;
    isPrimeDashboardOpen = true;

    // 1. Dialogue Stream message & voice response
    const reply = "Sure sir, opening dashboard.";
    addChatMessage('tars', reply);
    avatar.speak(reply, {
      onComplete: () => {
        avatar.setState(AvatarState.IDLE);
      }
    });

    // Step 1: Widgets disperse smoothly
    if (hudDashboard) {
      hudDashboard.classList.add('hud-dispersing');
    }
    if (apexBarContainer) {
      apexBarContainer.classList.add('hidden');
    }

    // Step 2: In 180ms, zoom directly into the head/cranial core, cross-fading seamlessly into dashboard
    setTimeout(() => {
      avatar.zoomIntoNeuralMatrix(
        750,
        // Midpoint: seamlessly cross-fade the dashboard in over the expanding quantum light field
        () => {
          if (primeDashboardOverlay) {
            primeDashboardOverlay.classList.remove('hidden');
            requestAnimationFrame(() => {
              primeDashboardOverlay.classList.add('visible');
              initPrimeDashboardTelemetry();
            });
          }
        },
        // Complete: clean up HUD and focus input
        () => {
          if (hudDashboard) {
            hudDashboard.classList.remove('visible', 'hud-dispersing');
          }
          if (primeCommandInput) primeCommandInput.focus();
        }
      );
    }, 180);
  }

  function closePrimeDashboard() {
    if (!isPrimeDashboardOpen) return;
    isPrimeDashboardOpen = false;

    // 1. Voice response
    const reply = "Dashboard minimized. AI Avatar Core active.";
    addChatMessage('tars', reply);
    avatar.speak(reply);

    // Step 1: Dashboard fades out immediately
    if (primeDashboardOverlay) {
      primeDashboardOverlay.classList.remove('visible');
    }

    if (primeSparklineAnimId) {
      cancelAnimationFrame(primeSparklineAnimId);
      primeSparklineAnimId = null;
    }

    // Step 2: Simultaneously zoom avatar back out from the head with zero delay
    avatar.zoomOutOfNeuralMatrix(750, () => {
      // Step 3: Now that avatar is settled in center, widgets glide back in
      if (primeDashboardOverlay) {
        primeDashboardOverlay.classList.add('hidden');
      }
      if (hudDashboard) {
        hudDashboard.classList.remove('hud-dispersing');
        hudDashboard.classList.add('visible');
      }
      avatar.setState(AvatarState.IDLE);
    });
  }

  if (btnBackToAvatar) {
    btnBackToAvatar.addEventListener('click', () => {
      closePrimeDashboard();
    });
  }

  // Real-time Clock on Prime Dashboard
  function updatePrimeClock() {
    const now = new Date();
    if (primeLiveClock) {
      primeLiveClock.innerText = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    }
    if (primeLiveDate) {
      primeLiveDate.innerText = now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      });
    }
  }

  // Dashboard Telemetry & Animations
  function initPrimeDashboardTelemetry() {
    updatePrimeClock();
    if (!primeClockInterval) {
      primeClockInterval = setInterval(updatePrimeClock, 1000);
    }

    // 1. Quantum Orbital Logo Animator
    drawPrimeQuantumLogo('prime-logo-canvas', 36);
    drawPrimeQuantumLogo('prime-console-logo', 22);

    // 2. Start Sparkline & Sine Wave Render Loop
    startPrimeSparklines();

    // 3. Task Overview Filter Tabs
    const taskTabs = document.querySelectorAll('.task-tab');
    const taskRows = document.querySelectorAll('#prime-task-tbody tr');

    taskTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        taskTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter');

        taskRows.forEach(row => {
          const status = row.getAttribute('data-status');
          if (filter === 'all' || status === filter) {
            row.style.display = '';
          } else {
            row.style.display = 'none';
          }
        });
      });
    });

    // 4. Interactive Agent Cards & Modals Management
    initConnectedAgentsCluster();

    // 5. Communications Filter Dropdown
    const commsFilterSelect = document.getElementById('comms-filter-select');
    const commsItems = document.querySelectorAll('.prime-comm-item');

    if (commsFilterSelect) {
      commsFilterSelect.addEventListener('change', () => {
        const val = commsFilterSelect.value;
        commsItems.forEach(item => {
          const itemType = item.getAttribute('data-type');
          if (val === 'all' || itemType === val) {
            item.style.display = 'flex';
          } else {
            item.style.display = 'none';
          }
        });
      });
    }
  }

  // =========================================================================
  // CONNECTED AGENTS CLUSTER CONTROLLER & MODALS
  // =========================================================================

  const agentIconsMap = {
    research: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    coding: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    data: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`,
    testing: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    deploy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>`,
    security: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    vision: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    audio: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`,
    optimizer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    db: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`
  };

  let connectedAgents = [
    {
      id: 'RS-01',
      name: 'RESEARCH AGENT',
      role: 'research',
      status: 'active',
      task: 'Market Research',
      desc: 'Analyze subtitle tools, APIs and technologies',
      progress: 84,
      tasksRatio: '12/15',
      time: '00:12:45',
      color: 'cyan',
      cpu: 4
    },
    {
      id: 'CD-02',
      name: 'CODE AGENT',
      role: 'coding',
      status: 'busy',
      task: 'Backend API',
      desc: 'Develop core transcription & AI integration services',
      progress: 67,
      tasksRatio: '8/12',
      time: '00:24:10',
      color: 'cyan',
      cpu: 6
    },
    {
      id: 'DA-03',
      name: 'DATA AGENT',
      role: 'data',
      status: 'active',
      task: 'Data Pipeline',
      desc: 'Process & vectorize multi-lingual datasets',
      progress: 92,
      tasksRatio: '23/25',
      time: '00:08:30',
      color: 'cyan',
      cpu: 4
    },
    {
      id: 'QA-04',
      name: 'TESTING AGENT',
      role: 'testing',
      status: 'standby',
      task: 'Unit Tests',
      desc: 'Execute test suites & benchmark latency',
      progress: 45,
      tasksRatio: '9/20',
      time: '00:03:15',
      color: 'amber',
      cpu: 2
    },
    {
      id: 'DP-05',
      name: 'DEPLOY AGENT',
      role: 'deploy',
      status: 'idle',
      task: 'Cloud Deploy',
      desc: 'Provision Kubernetes cluster & endpoints',
      progress: 0,
      tasksRatio: '0/5',
      time: '00:00:00',
      color: 'slate',
      cpu: 2
    }
  ];

  let currentRosterFilter = 'all';
  let currentRosterSearch = '';

  function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
      case 'active': return 'badge-active';
      case 'busy': return 'badge-busy';
      case 'standby': return 'badge-standby';
      case 'idle': return 'badge-idle';
      default: return 'badge-active';
    }
  }

  function getProgressBarColor(status) {
    switch (status.toLowerCase()) {
      case 'active': return 'fill-cyan';
      case 'busy': return 'fill-amber';
      case 'standby': return 'fill-amber';
      case 'idle': return 'fill-slate';
      default: return 'fill-cyan';
    }
  }

  function renderConnectedAgentsGrid() {
    const gridContainer = document.querySelector('.prime-agents-grid');
    if (!gridContainer) return;

    gridContainer.innerHTML = '';
    connectedAgents.forEach(agent => {
      const card = document.createElement('div');
      card.className = `prime-agent-card ${agent.status}`;
      card.setAttribute('data-agent-id', agent.id);

      const iconSvg = agentIconsMap[agent.role] || agentIconsMap.research;
      const badgeClass = getStatusBadgeClass(agent.status);
      const fillClass = getProgressBarColor(agent.status);

      card.innerHTML = `
        <div class="agent-card-top">
          <div class="agent-card-identity">
            <div class="agent-card-icon icon-${agent.role}">
              ${iconSvg}
            </div>
            <div class="agent-card-meta">
              <div class="agent-card-name">${agent.name}</div>
              <div class="agent-card-subid">ID: ${agent.id}</div>
            </div>
          </div>
          <span class="prime-agent-badge ${badgeClass}">${agent.status.toUpperCase()}</span>
        </div>
        <div class="agent-card-task-info">
          <span class="agent-task-label">Task: ${agent.task}</span>
          <p class="agent-task-desc">${agent.desc}</p>
        </div>
        <div class="agent-card-progress-wrap">
          <div class="prime-track"><div class="prime-fill ${fillClass}" style="width: ${agent.progress}%;"></div></div>
          <span class="agent-progress-val">${agent.progress}%</span>
        </div>
        <div class="agent-card-footer">
          <div class="agent-footer-col">
            <span class="footer-meta-label">Tasks</span>
            <span class="footer-meta-val">${agent.tasksRatio}</span>
          </div>
          <div class="agent-footer-col">
            <span class="footer-meta-label">Time</span>
            <span class="footer-meta-val" id="time-${agent.id.toLowerCase()}">${agent.time}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        openAgentProfileModal(agent.id);
      });

      gridContainer.appendChild(card);
    });
  }

  function renderRosterTable(statusFilter = 'all', searchQuery = '') {
    const tbody = document.getElementById('prime-roster-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const query = searchQuery.trim().toLowerCase();

    const filtered = connectedAgents.filter(agent => {
      const matchStatus = (statusFilter === 'all' || agent.status.toLowerCase() === statusFilter.toLowerCase());
      const matchSearch = query === '' || 
        agent.name.toLowerCase().includes(query) ||
        agent.id.toLowerCase().includes(query) ||
        agent.task.toLowerCase().includes(query) ||
        agent.desc.toLowerCase().includes(query);
      return matchStatus && matchSearch;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-dim); padding: 25px;">
            No connected agents found matching the current criteria.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(agent => {
      const tr = document.createElement('tr');
      const iconSvg = agentIconsMap[agent.role] || agentIconsMap.research;
      const badgeClass = getStatusBadgeClass(agent.status);
      const fillClass = getProgressBarColor(agent.status);

      const isPaused = agent.status === 'standby' || agent.status === 'idle';
      const toggleActionLabel = isPaused ? 'RESUME' : 'PAUSE';

      tr.innerHTML = `
        <td>
          <div class="roster-agent-id-cell" title="Click to view Agent Profile">
            <div class="agent-card-icon icon-${agent.role}" style="width: 20px; height: 20px;">
              ${iconSvg}
            </div>
            <div>
              <div style="font-weight: 700; color: #ffffff;">${agent.name}</div>
              <div style="font-size: 8px; color: var(--accent-cyan); font-family: var(--font-mono);">ID: ${agent.id}</div>
            </div>
          </div>
        </td>
        <td><span class="prime-agent-badge ${badgeClass}">${agent.status.toUpperCase()}</span></td>
        <td>
          <div style="color: var(--text-primary); font-weight: 600;">${agent.task}</div>
          <div style="font-size: 8.5px; color: var(--text-dim);">${agent.desc}</div>
        </td>
        <td style="min-width: 90px;">
          <div class="prime-track" style="height: 4px; margin-bottom: 3px;">
            <div class="prime-fill ${fillClass}" style="width: ${agent.progress}%;"></div>
          </div>
          <span style="font-family: var(--font-mono); font-size: 8.5px; color: var(--text-secondary);">${agent.progress}%</span>
        </td>
        <td style="font-family: var(--font-mono); font-size: 9px; color: var(--text-secondary);">${agent.tasksRatio}</td>
        <td style="font-family: var(--font-mono); font-size: 9px; color: var(--text-dim);">${agent.time}</td>
        <td>
          <div class="roster-action-btns">
            <button class="btn-roster-action btn-inspect" data-agent-id="${agent.id}" title="Inspect full profile">PROFILE</button>
            <button class="btn-roster-action btn-toggle" data-agent-id="${agent.id}" title="${toggleActionLabel} agent compute">${toggleActionLabel}</button>
            <button class="btn-roster-action btn-reassign" data-agent-id="${agent.id}" title="Reassign task directive">REASSIGN</button>
            <button class="btn-roster-action btn-del" data-agent-id="${agent.id}" title="Terminate agent node">&times;</button>
          </div>
        </td>
      `;

      // Clicking identity cell opens profile
      const idCell = tr.querySelector('.roster-agent-id-cell');
      if (idCell) {
        idCell.style.cursor = 'pointer';
        idCell.addEventListener('click', () => {
          closeViewAllModal();
          openAgentProfileModal(agent.id);
        });
      }

      tbody.appendChild(tr);
    });

    // Wire up row action buttons
    tbody.querySelectorAll('.btn-inspect').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-agent-id');
        closeViewAllModal();
        openAgentProfileModal(id);
      });
    });

    tbody.querySelectorAll('.btn-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-agent-id');
        toggleAgentStatus(id);
      });
    });

    tbody.querySelectorAll('.btn-reassign').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-agent-id');
        reassignAgentTask(id);
      });
    });

    tbody.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-agent-id');
        removeAgentNode(id);
      });
    });
  }

  function updateRosterMetrics() {
    const total = connectedAgents.length;
    const activeBusy = connectedAgents.filter(a => a.status === 'active' || a.status === 'busy').length;
    const standbyIdle = connectedAgents.filter(a => a.status === 'standby' || a.status === 'idle').length;

    const countActive = connectedAgents.filter(a => a.status === 'active').length;
    const countBusy = connectedAgents.filter(a => a.status === 'busy').length;
    const countStandby = connectedAgents.filter(a => a.status === 'standby').length;
    const countIdle = connectedAgents.filter(a => a.status === 'idle').length;

    const elTotal = document.getElementById('roster-count-total');
    const elActive = document.getElementById('roster-count-active');
    const elIdle = document.getElementById('roster-count-idle');

    if (elTotal) elTotal.innerText = total;
    if (elActive) elActive.innerText = activeBusy;
    if (elIdle) elIdle.innerText = standbyIdle;

    const tabAll = document.getElementById('tab-cnt-all');
    const tabActive = document.getElementById('tab-cnt-active');
    const tabBusy = document.getElementById('tab-cnt-busy');
    const tabStandby = document.getElementById('tab-cnt-standby');
    const tabIdle = document.getElementById('tab-cnt-idle');

    if (tabAll) tabAll.innerText = total;
    if (tabActive) tabActive.innerText = countActive;
    if (tabBusy) tabBusy.innerText = countBusy;
    if (tabStandby) tabStandby.innerText = countStandby;
    if (tabIdle) tabIdle.innerText = countIdle;
  }

  function toggleAgentStatus(agentId) {
    const agent = connectedAgents.find(a => a.id === agentId);
    if (!agent) return;

    if (agent.status === 'active' || agent.status === 'busy') {
      agent.status = 'standby';
      logAgentComms('COMMAND', 'TARS PRIME', `${agent.name} (${agent.id})`, 'Compute paused by operator. Standing by.');
    } else {
      agent.status = 'active';
      logAgentComms('COMMAND', 'TARS PRIME', `${agent.name} (${agent.id})`, 'Compute resumed. Executing assigned task.');
    }

    renderConnectedAgentsGrid();
    renderRosterTable(currentRosterFilter, currentRosterSearch);
    updateRosterMetrics();
  }

  function reassignAgentTask(agentId) {
    const agent = connectedAgents.find(a => a.id === agentId);
    if (!agent) return;

    const newTask = prompt(`Enter new Task Directive for ${agent.name}:`, agent.task);
    if (newTask && newTask.trim() !== '') {
      agent.task = newTask.trim();
      const newDesc = prompt(`Enter Task Description:`, agent.desc);
      if (newDesc && newDesc.trim() !== '') {
        agent.desc = newDesc.trim();
      }
      agent.progress = 5;
      agent.status = 'active';

      logAgentComms('COMMAND', 'TARS PRIME', `${agent.name} (${agent.id})`, `Reassigned directive: "${agent.task}"`);
      addPrimeActivityLog(`Reassigned directive to ${agent.name} (${agent.id}): ${agent.task}`);

      renderConnectedAgentsGrid();
      renderRosterTable(currentRosterFilter, currentRosterSearch);
      updateRosterMetrics();
    }
  }

  function removeAgentNode(agentId) {
    const agent = connectedAgents.find(a => a.id === agentId);
    if (!agent) return;

    if (confirm(`Are you sure you want to terminate ${agent.name} (${agent.id}) node?`)) {
      connectedAgents = connectedAgents.filter(a => a.id !== agentId);
      logAgentComms('ALERT', 'CLUSTER MANAGER', `${agent.name} (${agent.id})`, 'Agent node terminated and unmounted from cluster.');
      addPrimeActivityLog(`Terminated agent node: ${agent.name} (${agent.id})`);

      renderConnectedAgentsGrid();
      renderRosterTable(currentRosterFilter, currentRosterSearch);
      updateRosterMetrics();
    }
  }

  function logAgentComms(type, sender, recipient, text) {
    const commsList = document.querySelector('.prime-comms-list');
    if (!commsList) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const item = document.createElement('div');
    item.className = 'prime-comm-item';
    item.setAttribute('data-type', type.toLowerCase());

    const typeColor = type === 'COMMAND' ? 'pill-command' : (type === 'RESPONSE' ? 'pill-response' : 'pill-request');

    item.innerHTML = `
      <div class="comm-item-top">
        <span class="comm-type-pill ${typeColor}">${type}</span>
        <span class="comm-channel">${sender} → ${recipient}</span>
        <span class="comm-timestamp">${timeStr}</span>
      </div>
      <p class="comm-msg-body">${text}</p>
    `;

    commsList.insertBefore(item, commsList.firstChild);
  }

  function addPrimeActivityLog(text) {
    const feed = document.querySelector('.prime-activity-feed');
    if (!feed) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const item = document.createElement('div');
    item.className = 'prime-activity-item';
    item.innerHTML = `
      <span class="activity-time">${timeStr}</span>
      <span class="activity-text">${text}</span>
    `;

    feed.insertBefore(item, feed.firstChild);
  }

  function openAddAgentModal() {
    const modal = document.getElementById('modal-add-agent');
    if (!modal) return;
    modal.classList.remove('hidden');

    // Auto-select first chip
    const firstChip = document.querySelector('.archetype-chip.active') || document.querySelector('.archetype-chip');
    if (firstChip) {
      firstChip.click();
    }
    const nameInput = document.getElementById('agent-input-name');
    if (nameInput) nameInput.focus();
  }

  function closeAddAgentModal() {
    const modal = document.getElementById('modal-add-agent');
    if (modal) modal.classList.add('hidden');
  }

  function openViewAllModal() {
    const modal = document.getElementById('modal-view-all-agents');
    if (!modal) return;
    modal.classList.remove('hidden');
    updateRosterMetrics();
    renderRosterTable(currentRosterFilter, currentRosterSearch);
  }

  function closeViewAllModal() {
    const modal = document.getElementById('modal-view-all-agents');
    if (modal) modal.classList.add('hidden');
  }

  function initConnectedAgentsCluster() {
    renderConnectedAgentsGrid();

    const btnAddAgent = document.getElementById('btn-prime-add-agent');
    const btnViewAll = document.getElementById('btn-prime-view-all-agents');
    const btnCloseAdd = document.getElementById('btn-close-add-modal');
    const btnCancelAdd = document.getElementById('btn-cancel-add-agent');
    const formAdd = document.getElementById('form-add-agent');

    const btnCloseRoster = document.getElementById('btn-close-roster-modal');
    const btnCloseRosterBottom = document.getElementById('btn-close-roster-btn');
    const btnRosterAddNew = document.getElementById('btn-roster-add-new');

    const modalAdd = document.getElementById('modal-add-agent');
    const modalRoster = document.getElementById('modal-view-all-agents');

    // Open Add Modal
    if (btnAddAgent) {
      btnAddAgent.addEventListener('click', () => openAddAgentModal());
    }
    if (btnRosterAddNew) {
      btnRosterAddNew.addEventListener('click', () => {
        closeViewAllModal();
        openAddAgentModal();
      });
    }

    // Close Add Modal
    if (btnCloseAdd) btnCloseAdd.addEventListener('click', () => closeAddAgentModal());
    if (btnCancelAdd) btnCancelAdd.addEventListener('click', () => closeAddAgentModal());

    // Open View All Modal
    if (btnViewAll) {
      btnViewAll.addEventListener('click', () => openViewAllModal());
    }

    // Close View All Modal
    if (btnCloseRoster) btnCloseRoster.addEventListener('click', () => closeViewAllModal());
    if (btnCloseRosterBottom) btnCloseRosterBottom.addEventListener('click', () => closeViewAllModal());

    // Backdrop click closures
    if (modalAdd) {
      modalAdd.addEventListener('click', (e) => {
        if (e.target === modalAdd) closeAddAgentModal();
      });
    }
    if (modalRoster) {
      modalRoster.addEventListener('click', (e) => {
        if (e.target === modalRoster) closeViewAllModal();
      });
    }

    // Archetype Chips
    const archetypeChips = document.querySelectorAll('.archetype-chip');
    const inputName = document.getElementById('agent-input-name');
    const inputId = document.getElementById('agent-input-id');
    const inputTask = document.getElementById('agent-input-task');

    archetypeChips.forEach(chip => {
      chip.addEventListener('click', () => {
        archetypeChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        const defName = chip.getAttribute('data-name');
        const defId = chip.getAttribute('data-id');
        const defTask = chip.getAttribute('data-task');

        if (inputName) inputName.value = defName;
        if (inputId) inputId.value = defId;
        if (inputTask) inputTask.value = defTask;
      });
    });

    // CPU Range Slider
    const rangeCpu = document.getElementById('agent-input-cpu');
    const cpuValLabel = document.getElementById('agent-cpu-val');
    if (rangeCpu && cpuValLabel) {
      rangeCpu.addEventListener('input', () => {
        const val = rangeCpu.value;
        const percent = Math.round((val / 8) * 100);
        cpuValLabel.innerText = `${val} Cores (${percent}%)`;
      });
    }

    // Form Add Agent Submission
    if (formAdd) {
      formAdd.addEventListener('submit', (e) => {
        e.preventDefault();

        const activeChip = document.querySelector('.archetype-chip.active');
        const role = activeChip ? activeChip.getAttribute('data-role') : 'research';
        const name = inputName.value.trim().toUpperCase();
        const id = inputId.value.trim().toUpperCase();
        const task = inputTask.value.trim();
        const status = document.getElementById('agent-select-status').value;
        const cpu = parseInt(rangeCpu ? rangeCpu.value : '4', 10);

        const newAgent = {
          id: id || `AG-${Math.floor(10 + Math.random() * 90)}`,
          name: name || 'NEW AGENT NODE',
          role: role,
          status: status,
          task: task || 'General Operation Directive',
          desc: task || 'Autonomous cluster node assigned to assist TARS PRIME',
          progress: status === 'active' || status === 'busy' ? 10 : 0,
          tasksRatio: '0/10',
          time: '00:00:00',
          color: 'cyan',
          cpu: cpu
        };

        connectedAgents.push(newAgent);
        renderConnectedAgentsGrid();
        updateRosterMetrics();
        closeAddAgentModal();

        // Broadcast logs
        logAgentComms('COMMAND', 'TARS PRIME', `${newAgent.name} (${newAgent.id})`, `Node deployed with ${newAgent.cpu} compute cores. Directive: "${newAgent.task}"`);
        addPrimeActivityLog(`Deployed new connected agent: ${newAgent.name} (${newAgent.id})`);

        // Verbal confirmation from TARS
        const confirmMsg = `Agent ${newAgent.name} deployed to cluster.`;
        addChatMessage('tars', confirmMsg);
        avatar.speak(confirmMsg);
      });
    }

    // Agent Profile Modal Listeners
    const modalProfile = document.getElementById('modal-agent-profile');
    const btnCloseProfile = document.getElementById('btn-close-profile-modal');
    const btnCloseProfileBottom = document.getElementById('btn-profile-close-btn');
    const btnProfileToggle = document.getElementById('btn-profile-toggle-status');
    const btnProfileEdit = document.getElementById('btn-profile-edit-task');
    const btnProfileTerminate = document.getElementById('btn-profile-terminate');
    const formProfileDispatch = document.getElementById('form-profile-dispatch');
    const inputProfileDispatch = document.getElementById('profile-dispatch-input');

    if (btnCloseProfile) btnCloseProfile.addEventListener('click', () => closeAgentProfileModal());
    if (btnCloseProfileBottom) btnCloseProfileBottom.addEventListener('click', () => closeAgentProfileModal());

    if (modalProfile) {
      modalProfile.addEventListener('click', (e) => {
        if (e.target === modalProfile) closeAgentProfileModal();
      });
    }

    if (btnProfileToggle) {
      btnProfileToggle.addEventListener('click', () => {
        if (!activeProfileAgentId) return;
        toggleAgentStatus(activeProfileAgentId);
        openAgentProfileModal(activeProfileAgentId); // Refresh modal view
      });
    }

    if (btnProfileEdit) {
      btnProfileEdit.addEventListener('click', () => {
        if (!activeProfileAgentId) return;
        reassignAgentTask(activeProfileAgentId);
        openAgentProfileModal(activeProfileAgentId); // Refresh modal view
      });
    }

    if (btnProfileTerminate) {
      btnProfileTerminate.addEventListener('click', () => {
        if (!activeProfileAgentId) return;
        const id = activeProfileAgentId;
        closeAgentProfileModal();
        removeAgentNode(id);
      });
    }

    if (formProfileDispatch) {
      formProfileDispatch.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeProfileAgentId || !inputProfileDispatch) return;
        const instruction = inputProfileDispatch.value.trim();
        if (!instruction) return;

        const agent = connectedAgents.find(a => a.id === activeProfileAgentId);
        if (!agent) return;

        inputProfileDispatch.value = '';

        // Add log entry to agent profile log
        const listEl = document.getElementById('profile-agent-logs-list');
        if (listEl) {
          const now = new Date();
          const t0 = now.toTimeString().split(' ')[0];
          const entry = document.createElement('div');
          entry.className = 'agent-log-entry';
          entry.innerHTML = `<span class="agent-log-time">[${t0}]</span> <strong>DISPATCH:</strong> ${instruction}`;
          listEl.insertBefore(entry, listEl.firstChild);
        }

        // Broadcast to cluster comms
        logAgentComms('COMMAND', 'TARS PRIME', `${agent.name} (${agent.id})`, `Priority instruction: "${instruction}"`);
        addPrimeActivityLog(`Dispatched priority instruction to ${agent.name} (${agent.id})`);

        // Spoken confirmation
        const reply = `Instruction dispatched to ${agent.name}.`;
        addChatMessage('tars', reply);
        avatar.speak(reply);

        // Simulated Agent Acknowledgment
        setTimeout(() => {
          logAgentComms('RESPONSE', `${agent.name} (${agent.id})`, 'TARS PRIME', `Acknowledged: "${instruction}". Processing sequence.`);
        }, 1200);
      });
    }

    // Roster Filter Tabs
    const rosterTabs = document.querySelectorAll('.roster-tab');
    rosterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        rosterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentRosterFilter = tab.getAttribute('data-status');
        renderRosterTable(currentRosterFilter, currentRosterSearch);
      });
    });

    // Roster Search Input
    const searchInput = document.getElementById('roster-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        currentRosterSearch = searchInput.value;
        renderRosterTable(currentRosterFilter, currentRosterSearch);
      });
    }
  }

  // =========================================================================
  // INDIVIDUAL AGENT PROFILE CONTROLLER
  // =========================================================================

  let activeProfileAgentId = null;

  const agentSubtasksPreset = {
    research: [
      { text: 'Query global speech & AI subtitle APIs', done: true },
      { text: 'Benchmark real-time audio latency & model throughput', done: true },
      { text: 'Scrape WebGL visualizer state-of-the-art implementations', done: true },
      { text: 'Generate executive architecture comparison report', done: false }
    ],
    coding: [
      { text: 'Scaffold FastAPI asynchronous transcription pipeline', done: true },
      { text: 'Implement WebAudio binary WebSocket streaming', done: true },
      { text: 'Optimize Three.js shader uniform push loop', done: true },
      { text: 'Write end-to-end integration test suite', done: false }
    ],
    data: [
      { text: 'Ingest multi-lingual speech corpus (100 hours)', done: true },
      { text: 'Vectorize subtitle embedding indices with pgvector', done: true },
      { text: 'Build real-time vector cache sharding layer', done: true },
      { text: 'Benchmark cosine similarity search retrieval', done: false }
    ],
    testing: [
      { text: 'Execute automated unit test suite (42/42 passed)', done: true },
      { text: 'Stress-test 100 concurrent WebSocket connections', done: true },
      { text: 'Audit WebGL memory allocation over 60min run', done: false }
    ],
    deploy: [
      { text: 'Build lightweight multi-stage Docker container', done: true },
      { text: 'Deploy GPU worker Pods on Kubernetes cluster', done: false },
      { text: 'Configure Cloudflare edge caching & SSL', done: false }
    ],
    security: [
      { text: 'Run automated endpoint vulnerability penetration test', done: true },
      { text: 'Audit JWT authorization tokens & CORS policies', done: true },
      { text: 'Monitor DDoS and packet anomaly vectors', done: false }
    ],
    vision: [
      { text: 'Extract OCR subtitle frames from video feed', done: true },
      { text: 'Perform visual bounding box timestamp alignment', done: true },
      { text: 'Synthesize real-time video overlay stream', done: false }
    ],
    audio: [
      { text: 'Perform vocal separation & background noise filter', done: true },
      { text: 'Transcribe audio buffer via Whisper multilingual core', done: true },
      { text: 'Stream word-level timestamps to dialogue engine', done: false }
    ],
    optimizer: [
      { text: 'Quantize INT8 LLM weights for low-memory GPU', done: true },
      { text: 'Prune dead attention heads in neural transformer', done: true },
      { text: 'Measure latency reduction (target < 30ms)', done: false }
    ],
    db: [
      { text: 'Initialize PostgreSQL cluster with vector extensions', done: true },
      { text: 'Partition subtitle log tables by daily timestamp', done: true },
      { text: 'Automate replication & continuous cloud backup', done: false }
    ]
  };

  function openAgentProfileModal(agentId) {
    const agent = connectedAgents.find(a => a.id === agentId);
    if (!agent) return;
    activeProfileAgentId = agent.id;

    const modal = document.getElementById('modal-agent-profile');
    if (!modal) return;

    // 1. Header Information
    const iconContainer = document.getElementById('profile-icon-badge');
    const nameEl = document.getElementById('profile-agent-name');
    const statusEl = document.getElementById('profile-agent-status');
    const roleEl = document.getElementById('profile-agent-role');
    const idEl = document.getElementById('profile-agent-id');
    const uptimeEl = document.getElementById('profile-agent-uptime');
    const cpuEl = document.getElementById('profile-agent-cpu');
    const btnToggle = document.getElementById('btn-profile-toggle-status');

    if (iconContainer) iconContainer.innerHTML = agentIconsMap[agent.role] || agentIconsMap.research;
    if (nameEl) nameEl.innerText = agent.name;
    if (statusEl) {
      statusEl.className = `prime-agent-badge ${getStatusBadgeClass(agent.status)}`;
      statusEl.innerText = agent.status.toUpperCase();
    }
    if (roleEl) roleEl.innerText = `${agent.role.toUpperCase()} CORE`;
    if (idEl) idEl.innerText = agent.id;
    if (uptimeEl) uptimeEl.innerText = agent.time;
    if (cpuEl) cpuEl.innerText = `${agent.cpu || 4} Cores`;

    if (btnToggle) {
      const isPaused = agent.status === 'standby' || agent.status === 'idle';
      btnToggle.innerText = isPaused ? 'RESUME COMPUTE' : 'PAUSE COMPUTE';
    }

    // 2. Directive & Progress
    const headlineEl = document.getElementById('profile-task-headline');
    const descEl = document.getElementById('profile-task-desc');
    const pctEl = document.getElementById('profile-progress-pct');
    const fillEl = document.getElementById('profile-progress-fill');
    const ratioEl = document.getElementById('profile-tasks-ratio');

    if (headlineEl) headlineEl.innerText = agent.task;
    if (descEl) descEl.innerText = agent.desc;
    if (pctEl) pctEl.innerText = `${agent.progress}%`;
    if (fillEl) {
      fillEl.style.width = `${agent.progress}%`;
      fillEl.className = `prime-fill ${getProgressBarColor(agent.status)}`;
    }
    if (ratioEl) ratioEl.innerText = `${agent.tasksRatio} Completed`;

    // 3. Sub-tasks Checklist
    renderProfileSubtasks(agent);

    // 4. Hardware Telemetry
    const cpuLoad = Math.floor(40 + Math.random() * 45);
    const vramAlloc = (1.2 + ((agent.cpu || 4) * 0.3)).toFixed(1);
    const latency = Math.floor(18 + Math.random() * 25);
    const cpuLoadEl = document.getElementById('profile-telemetry-cpu');
    const memEl = document.getElementById('profile-telemetry-mem');
    const latEl = document.getElementById('profile-telemetry-lat');

    if (cpuLoadEl) cpuLoadEl.innerText = `${cpuLoad}%`;
    if (memEl) memEl.innerText = `${vramAlloc} GB`;
    if (latEl) latEl.innerText = `${latency} ms`;

    // 5. Agent-specific Transmissions & Log Trace
    renderProfileLogs(agent);

    modal.classList.remove('hidden');
  }

  function closeAgentProfileModal() {
    const modal = document.getElementById('modal-agent-profile');
    if (modal) modal.classList.add('hidden');
    activeProfileAgentId = null;
  }

  function renderProfileSubtasks(agent) {
    const listEl = document.getElementById('profile-subtasks-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    const subtasks = agentSubtasksPreset[agent.role] || [
      { text: `Execute assigned directive: ${agent.task}`, done: true },
      { text: `Optimize node compute thread latency`, done: true },
      { text: `Stream telemetry and heartbeat to TARS PRIME`, done: true },
      { text: `Await operator priority instruction`, done: false }
    ];

    subtasks.forEach((st, idx) => {
      const item = document.createElement('div');
      item.className = `subtask-item ${st.done ? 'completed' : ''}`;
      item.innerHTML = `
        <input type="checkbox" class="subtask-checkbox" ${st.done ? 'checked' : ''} id="st-${agent.id}-${idx}">
        <label for="st-${agent.id}-${idx}"><span>${st.text}</span></label>
      `;

      const chk = item.querySelector('.subtask-checkbox');
      chk.addEventListener('change', () => {
        st.done = chk.checked;
        if (st.done) {
          item.classList.add('completed');
        } else {
          item.classList.remove('completed');
        }
      });

      listEl.appendChild(item);
    });
  }

  function renderProfileLogs(agent) {
    const listEl = document.getElementById('profile-agent-logs-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    const now = new Date();
    const t0 = now.toTimeString().split(' ')[0];

    const logs = [
      { time: t0, text: `Active directive: "${agent.task}" (${agent.desc})` },
      { time: '11:42:08', text: `Node compute thread state: ${agent.status.toUpperCase()}. Allocation: ${agent.cpu || 4} Cores.` },
      { time: '11:41:45', text: `Task progress registered at ${agent.progress}%. Execution throughput nominal.` },
      { time: '11:40:12', text: `Telemetry sync handshake established with TARS PRIME.` }
    ];

    logs.forEach(log => {
      const el = document.createElement('div');
      el.className = 'agent-log-entry';
      el.innerHTML = `<span class="agent-log-time">[${log.time}]</span> ${log.text}`;
      listEl.appendChild(el);
    });
  }

  // Quantum Orbital Logo Drawing
  function drawPrimeQuantumLogo(canvasId, size) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    function renderLogo() {
      if (!isPrimeDashboardOpen) return;
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const radius = size * 0.38;

      // Outer dashed ring
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting particles
      for (let i = 0; i < 8; i++) {
        const pAngle = angle + (i * Math.PI / 4);
        const px = cx + Math.cos(pAngle) * radius;
        const py = cy + Math.sin(pAngle) * radius;
        ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : 'rgba(0, 240, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner Core Node
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      angle += 0.025;
      requestAnimationFrame(renderLogo);
    }
    renderLogo();
  }

  // Telemetry Sparklines Animation Loop
  function startPrimeSparklines() {
    const cpuCanvas = document.getElementById('spark-canvas-cpu');
    const memCanvas = document.getElementById('spark-canvas-mem');
    const gpuCanvas = document.getElementById('spark-canvas-gpu');
    const netCanvas = document.getElementById('spark-canvas-net');
    const sineCanvas = document.getElementById('prime-audio-sine-canvas');

    let t = 0;

    function drawSparkline(canvas, baseVal, freq, color) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = color;
      ctx.shadowBlur = 5;

      for (let x = 0; x < w; x += 3) {
        const normX = x / w;
        const y = h - (baseVal / 100 * h * 0.7 + Math.sin(normX * 10 + t * freq) * 6 + Math.cos(normX * 16 + t * 0.8) * 3);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    function drawAudioSine(canvas) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 6;

      const midY = h / 2;
      for (let x = 0; x < w; x += 2) {
        const wave = Math.sin((x * 0.08) + (t * 4.5)) * Math.sin(x * 0.02) * (avatar.getState() === AvatarState.SPEAKING ? 8 : 3.5);
        const y = midY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    function loop() {
      if (!isPrimeDashboardOpen) return;
      t += 0.035;

      drawSparkline(cpuCanvas, 42, 2.2, '#00f0ff');
      drawSparkline(memCanvas, 58, 1.4, '#38bdf8');
      drawSparkline(gpuCanvas, 31, 3.0, '#00f0ff');
      drawSparkline(netCanvas, 68, 2.8, '#38bdf8');
      drawAudioSine(sineCanvas);

      primeSparklineAnimId = requestAnimationFrame(loop);
    }
    loop();
  }

  // Prime Dashboard Console Event Listeners
  if (btnPrimeSend && primeCommandInput) {
    btnPrimeSend.addEventListener('click', () => {
      const cmd = primeCommandInput.value;
      if (cmd.trim()) {
        executeUserCommand(cmd);
        primeCommandInput.value = '';
      }
    });

    primeCommandInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = primeCommandInput.value;
        if (cmd.trim()) {
          executeUserCommand(cmd);
          primeCommandInput.value = '';
        }
      }
    });
  }

  if (btnPrimeMic) {
    btnPrimeMic.addEventListener('click', () => {
      toggleListeningMode();
    });
  }

  // Quick Action Chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (cmd) {
        executeUserCommand(cmd);
      }
    });
  });

  // 16. Floating Speak Button (Bottom-Left)
  if (btnCornerSpeak) {
    btnCornerSpeak.addEventListener('click', () => {
      if (!avatar.isAwake) {
        triggerTarsAwakening();
        return;
      }
      
      const responses = [
        "Agent TARS at your service sir !",
        "Tactical neural core operational. Ready for next command, sir.",
        "All sub-agent clusters standing by for instructions, sir.",
        "Monitoring telemetry. All parameters nominal, sir."
      ];
      const selectedResponse = responses[Math.floor(Math.random() * responses.length)];
      addChatMessage('tars', selectedResponse);
      
      avatar.speak(selectedResponse, {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
        }
      });
    });
  }

  // 17. Global Shortcuts & Push-to-Talk (Hold Space)
  let isHotkeyDown = false;

  window.addEventListener('keydown', (e) => {
    const key = e.key;

    // Esc closes open modals first, then dashboard
    if (key === 'Escape') {
      const modalProfile = document.getElementById('modal-agent-profile');
      const modalAdd = document.getElementById('modal-add-agent');
      const modalRoster = document.getElementById('modal-view-all-agents');
      if (modalProfile && !modalProfile.classList.contains('hidden')) {
        closeAgentProfileModal();
        return;
      }
      if (modalAdd && !modalAdd.classList.contains('hidden')) {
        closeAddAgentModal();
        return;
      }
      if (modalRoster && !modalRoster.classList.contains('hidden')) {
        closeViewAllModal();
        return;
      }
      if (isPrimeDashboardOpen) {
        closePrimeDashboard();
        return;
      }
    }

    // If focused on an input box with existing text, allow normal typing
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      if (e.target.value.trim() !== '') {
        return;
      }
      if (e.target.value === '' && key === ' ') {
        e.preventDefault();
        e.target.blur();
      } else {
        return;
      }
    }

    if (key === ' ') {
      e.preventDefault();
      if (!isHotkeyDown) {
        isHotkeyDown = true;
        if (!isMicActive) {
          startListeningMode(false, true);
        }
      }
    } else if (key.toLowerCase() === 'f') {
      if (!document.fullscreenElement) {
        requestFullscreenAuto();
      } else {
        shouldBeFullscreen = false;
        document.exitFullscreen();
      }
    } else if (key === '1') {
      avatar.setState(AvatarState.IDLE);
    } else if (key === '2') {
      avatar.setState(AvatarState.LISTENING);
    } else if (key === '3') {
      avatar.setState(AvatarState.THINKING);
    } else if (key === '4') {
      avatar.setState(AvatarState.SPEAKING);
    }
  });

  window.addEventListener('keyup', (e) => {
    const key = e.key;
    if (key === ' ') {
      if (isHotkeyDown || isMicActive) {
        e.preventDefault();
        isHotkeyDown = false;
        if (isMicActive) {
          const currentVal = (commandInput ? commandInput.value : (primeCommandInput ? primeCommandInput.value : '')).trim();
          stopListeningMode(false);
          if (currentVal) {
            executeUserCommand(currentVal);
          }
        }
      }
    }
  });

});
