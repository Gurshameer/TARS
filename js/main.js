/**
 * TARS AI  Tactical Neural Command Core Controller
 * Complete Multi-Agent Dashboard & Standby Awakening Workflow
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements - Standby Apex Bar
  const apexBarContainer = document.getElementById('apex-bar-container');
  const apexCommandBar = document.querySelector('.apex-command-bar');
  const apexCommandInput = document.getElementById('apex-command-input');
  const btnApexSend = document.getElementById('btn-apex-send');
  const btnApexMic = document.getElementById('btn-apex-mic');

  // Elements - HUD Dashboard
  const hudDashboard = document.getElementById('hud-dashboard');
  const consoleBox = document.querySelector('.console-box');
  const commandInput = document.getElementById('command-input');
  const btnSendCommand = document.getElementById('btn-send-command');
  const cornerMicControl = document.getElementById('corner-mic-control');
  const cornerMicBtn = document.getElementById('btn-corner-mic');
  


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
    // Start dormant: threads pulled to 4 corners, center dark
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

  // Re-enter Fullscreen on window focus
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

    // Create 220 dense crystalline rim sparks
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

      // 1. Center Pinpoint Dot
      ctx.beginPath();
      ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.85)';
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // 2. Crisp Electric Cyan Circular Rim Line
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
      ctx.lineWidth = 1.0;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3. Dense Crystalline Rim Sparks & Needles
      particles.forEach((p, idx) => {
        p.angle += p.speed;
        
        // Micro-undulation along the rim
        const wave = Math.sin(p.angle * 10.0 + t * 3.0) * 0.8;
        const currentR = baseRadius + p.radialOffset + wave;
        const px = cx + Math.cos(p.angle) * currentR;
        const py = cy + Math.sin(p.angle) * currentR;

        const twinkle = Math.sin(t * p.twinkleSpeed + idx) * 0.35 + 0.65;
        const currentAlpha = Math.max(0.15, Math.min(1.0, p.alpha * twinkle));

        // Sharp radial needle flare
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

        // Sparkle Core Dot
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

      // 4. Anamorphic Lens Flare Starburst Glint (Top-Right at ~2 o'clock)
      const glintAngle = -Math.PI * 0.25; // 45 degrees top-right
      const gx = cx + Math.cos(glintAngle) * baseRadius;
      const gy = cy + Math.sin(glintAngle) * baseRadius;
      const flarePulse = 0.9 + Math.sin(t * 5.0) * 0.18;

      // Outer Cyan Flare Halo
      ctx.beginPath();
      ctx.arc(gx, gy, 5.0 * flarePulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Bright Star Core
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2 * flarePulse, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffffff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Long Horizontal Anamorphic Ray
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

      // Long Vertical Anamorphic Ray
      const vLen = 16 * flarePulse;
      const vGrad = ctx.createLinearGradient(gx, gy - vLen, gx, gy + vLen);
      vGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
      vGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.beginPath();
      ctx.moveTo(gx, gy - vLen);
      ctx.lineTo(gx, gy + vLen);
      ctx.strokeStyle = vGrad;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // 45-degree Diagonal Micro-Rays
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
    
    // SVG Arc (Circumference 2 * PI * 42 ~= 264)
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

  // 7. Communication Log Event Stream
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

    // Keep log max 15 entries
    while (commsLogList.children.length > 15) {
      commsLogList.removeChild(commsLogList.lastChild);
    }
  }

  // 8. Task Queue Management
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

    // Keep queue max 6 items
    while (taskQueueList.children.length > 6) {
      taskQueueList.removeChild(taskQueueList.lastChild);
    }

    // Auto-complete task after 5s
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

  // 9. State Synchronization & HUD Updates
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
    } else if (state === AvatarState.IDLE) {
      if (agentStatusSubpill) agentStatusSubpill.innerText = 'READY FOR COMMAND';
      if (cornerMicBtn) cornerMicBtn.classList.remove('active');
    }
  });

  // =========================================================================
  // 10. TARS AWAKENING WORKFLOW (Instant Manifestation + Widgets Reveal + Spoken Greeting)
  // =========================================================================

  function triggerTarsAwakening() {
    if (avatar.isAwake) return;

    // 1. Enter Fullscreen
    requestFullscreenAuto();

    // 2. Hide Standby Apex Bar & clear input
    if (apexBarContainer) {
      apexBarContainer.classList.add('hidden');
    }
    if (apexCommandInput) {
      apexCommandInput.value = '';
    }

    // 3. Reveal Tactical HUD Dashboard IMMEDIATELY as figure appears
    if (hudDashboard) {
      hudDashboard.classList.remove('hidden');
      hudDashboard.classList.add('visible');
    }

    // 4. Animate 4-Corner Thread Convergence (0.0 -> 1.0)
    avatar.awaken(1200, () => {
      addCommLog('TARS Tactical AI Core Online', 'All Systems Operational');
      
      // 5. Speak ONLY AFTER the figure is 100% fully assembled and visible
      avatar.speak("Agent TARS at your service sir !", {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
          if (commandInput) {
            commandInput.value = '';
            commandInput.focus();
          }
        }
      });
    });
  }

  function triggerTarsStandby() {
    if (!avatar.isAwake) return;

    avatar.speak("Entering low-power standby mode, sir.", {
      onComplete: () => {
        // Hide HUD Dashboard
        if (hudDashboard) {
          hudDashboard.classList.add('hidden');
          hudDashboard.classList.remove('visible');
        }

        // Show Standby Bar
        if (apexBarContainer) {
          apexBarContainer.classList.remove('hidden');
          if (apexCommandInput) {
            apexCommandInput.value = '';
            setTimeout(() => apexCommandInput.focus(), 200);
          }
        }

        // Disperse threads to 4 corners
        avatar.sleep();
      }
    });
  }

  // Check if text has wake word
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
      triggerTarsAwakening();
    });
  }

  // 11. Command Submission & Quick Actions (Inside HUD Dashboard)
  function executeUserCommand(commandText) {
    const text = commandText.trim();
    if (!text) return;

    if (!avatar.isAwake) {
      triggerTarsAwakening();
      return;
    }

    if (commandInput) commandInput.value = '';
    const lower = text.toLowerCase();

    // Check for standby / sleep command
    if (lower.includes('sleep') || lower.includes('standby') || lower.includes('shutdown') || lower.includes('rest')) {
      triggerTarsStandby();
      return;
    }

    // Direct TARS greeting trigger
    if (lower === 'tars' || lower === 'hello tars' || lower === 'hey tars' || lower === 'wakeup tars' || lower === 'wake up tars') {
      avatar.speak("Agent TARS at your service sir !", {
        onComplete: () => {
          avatar.setState(AvatarState.IDLE);
        }
      });
      return;
    }

    // 1. Add Log
    addCommLog(`Command: ${text}`, `TARS Core`);

    // 2. Delegate to Sub-Agents based on keyword
    if (lower.includes('data') || lower.includes('analyze') || lower.includes('dataset')) {
      setSubAgentStatus('data', 'WORKING', 'tag-progress');
      addTaskToQueue(`Data analysis: ${text}`, 'Data Analyst', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        avatar.speak(`Data Analyst dispatched. Processing analytical dataset.`, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('data', 'IDLE', 'tag-idle');
          }
        });
      }, 1000);
    } else if (lower.includes('report') || lower.includes('generate')) {
      setSubAgentStatus('report', 'WORKING', 'tag-progress');
      addTaskToQueue(`Generate report: ${text}`, 'Report Generator', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        avatar.speak(`Report Generator is compiling telemetry insights.`, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('report', 'IDLE', 'tag-idle');
          }
        });
      }, 1000);
    } else if (lower.includes('web') || lower.includes('search') || lower.includes('scrape')) {
      setSubAgentStatus('scraper', 'WORKING', 'tag-progress');
      addTaskToQueue(`Web scrape: ${text}`, 'Web Scraper', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        avatar.speak(`Web Scraper active. Crawling network endpoints.`, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('scraper', 'IDLE', 'tag-idle');
          }
        });
      }, 1000);
    } else if (lower.includes('execute') || lower.includes('code') || lower.includes('train')) {
      setSubAgentStatus('code', 'WORKING', 'tag-progress');
      addTaskToQueue(`Code execution: ${text}`, 'Code Executor', 'IN PROGRESS');
      avatar.setState(AvatarState.THINKING);
      
      setTimeout(() => {
        avatar.speak(`Code Executor initialized. Running operational pipeline.`, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
            setSubAgentStatus('code', 'IDLE', 'tag-idle');
          }
        });
      }, 1000);
    } else {
      // General TARS Response
      avatar.setState(AvatarState.THINKING);
      setTimeout(() => {
        let reply = `Tactical parameters nominal. Ready for next instruction, sir.`;
        if (lower.includes('status')) {
          reply = `All sub-agents and neural pipelines operating at peak efficiency.`;
        } else if (lower.includes('who are you') || lower.includes('identify')) {
          reply = `I am TARS, your prime tactical neural intelligence core, sir.`;
        }
        avatar.speak(reply, {
          onComplete: () => {
            avatar.setState(AvatarState.IDLE);
          }
        });
      }, 900);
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

  // Quick Action Chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (cmd) {
        executeUserCommand(cmd);
      }
    });
  });



  // 13. Mic / Listening Toggle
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
      } catch (err) {
        console.warn('Microphone start notice:', err);
      }
    } else {
      if (cornerMicBtn) cornerMicBtn.classList.remove('active');
      avatar.setState(AvatarState.IDLE);
      avatar.audioEngine.stopCurrentSource();
    }
  }

  if (cornerMicBtn) {
    cornerMicBtn.addEventListener('click', () => {
      toggleListeningMode();
    });
  }

  // 14. Global Shortcuts (Space / V / M / F)
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      return;
    }

    const key = e.key.toLowerCase();
    if (key === ' ' || key === 'v' || key === 'm') {
      e.preventDefault();
      toggleListeningMode();
    } else if (key === 'f') {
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

  // Speech Recognition (Wake word: "TARS" or "wakeup TARS")
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (evt) => {
      const last = evt.results.length - 1;
      const transcript = evt.results[last][0].transcript.trim();
      console.log('[Speech recognized]:', transcript);

      if (!avatar.isAwake) {
        if (isTarsWakeTrigger(transcript)) {
          triggerTarsAwakening();
        }
      } else {
        executeUserCommand(transcript);
      }
    };

    recognition.onerror = (e) => {
      console.warn('[Speech Recognition notice]:', e.error);
    };

    try {
      recognition.start();
    } catch (e) {}
  }

});
