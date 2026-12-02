(() => {
  if (document.getElementById('x-space-mixer-root')) return;
  const mixer = window.__X_SPACE_MIXER__;
  if (!mixer) return;

  const host = document.createElement('div');
  host.id = 'x-space-mixer-root';
  host.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; }
    .pill {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.92);
      color: #eff3f4;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(12px);
      cursor: grab;
      font-size: 13px;
      font-weight: 600;
      user-select: none;
      touch-action: none;
      transition: transform 0.12s ease, border-color 0.12s ease;
    }
    .pill:hover { border-color: #1d9bf0; transform: translateY(-1px); }
    .pill.dragging { cursor: grabbing; transition: none; transform: none; }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #71767b;
      flex-shrink: 0;
    }
    .dot.live { background: #00ba7c; box-shadow: 0 0 8px #00ba7c; }
    .dot.music { background: #1d9bf0; box-shadow: 0 0 8px #1d9bf0; }

    .panel {
      width: 296px;
      border-radius: 16px;
      background: rgba(15, 20, 25, 0.94);
      color: #eff3f4;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(16px);
      overflow: hidden;
      font-size: 13px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      cursor: grab;
      user-select: none;
      touch-action: none;
    }
    .header:active, .header.dragging { cursor: grabbing; }
    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 13px;
    }
    .icon-btn {
      background: transparent;
      border: none;
      color: #8b98a5;
      cursor: pointer;
      font-size: 16px;
      line-height: 1;
      padding: 2px 6px;
      border-radius: 6px;
    }
    .icon-btn:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }

    .body {
      padding: 12px 14px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .status-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #8b98a5;
      background: rgba(255, 255, 255, 0.04);
      padding: 7px 10px;
      border-radius: 10px;
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      color: #eff3f4;
    }

    .btn-row {
      display: flex;
      gap: 8px;
    }
    .primary-btn {
      flex: 1;
      padding: 9px 12px;
      border-radius: 999px;
      border: none;
      background: #1d9bf0;
      color: #fff;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: background 0.12s ease;
    }
    .primary-btn:hover { background: #1a8cd8; }
    .danger-btn {
      padding: 9px 12px;
      border-radius: 999px;
      background: rgba(244, 33, 46, 0.16);
      color: #f4212e;
      border: 1px solid rgba(244, 33, 46, 0.4);
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .danger-btn:hover { background: rgba(244, 33, 46, 0.25); }

    .channel {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .channel-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .channel-label {
      font-weight: 600;
      font-size: 12px;
      color: #e7e9ea;
    }
    .channel-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .mini-btn {
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: transparent;
      color: #eff3f4;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
    }
    .mini-btn:hover { background: rgba(255, 255, 255, 0.1); }
    .mini-btn.active {
      background: #f4212e;
      border-color: #f4212e;
      color: #fff;
    }
    .mini-btn.duck-active {
      background: #ffad1f;
      border-color: #ffad1f;
      color: #0f1419;
    }

    input[type="range"] {
      width: 100%;
      accent-color: #1d9bf0;
      cursor: pointer;
      height: 4px;
    }
    .meter-track {
      width: 100%;
      height: 4px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
    }
    .meter-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      transition: width 0.06s linear;
    }
    .meter-fill.music { background: linear-gradient(90deg, #1d9bf0, #00ba7c); }
    .meter-fill.mic { background: linear-gradient(90deg, #7856ff, #00ba7c); }

    select {
      width: 100%;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: #16181c;
      color: #eff3f4;
      font-size: 12px;
      outline: none;
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #8b98a5;
    }
    .toast {
      font-size: 11px;
      color: #ffad1f;
      line-height: 1.4;
      display: none;
    }
    .toast.show { display: block; }
    .hidden { display: none !important; }
  `;
  shadow.appendChild(style);

  const container = document.createElement('div');
  container.innerHTML = `
    <div id="pill" class="pill">
      <span id="pill-dot" class="dot"></span>
      <span>Space Mixer</span>
    </div>
    <div id="panel" class="panel hidden">
      <div id="drag-handle" class="header">
        <div class="title">
          <span id="header-dot" class="dot"></span>
          <span>X Space Mixer</span>
        </div>
        <button id="collapse-btn" class="icon-btn" title="收起">–</button>
      </div>
      <div class="body">
        <div class="status-row">
          <span class="status-badge">
            <span id="space-dot" class="dot"></span>
            <span id="space-text">等待进入 Space</span>
          </span>
          <span id="tab-status">未接入音乐</span>
        </div>

        <div class="btn-row">
          <button id="tab-btn" class="primary-btn">接入 YouTube 标签页</button>
          <button id="disconnect-btn" class="danger-btn hidden">断开</button>
        </div>
        <div id="toast" class="toast"></div>

        <div class="channel">
          <div class="channel-top">
            <span class="channel-label">音乐音量 <span id="music-pct">75%</span></span>
            <div class="channel-actions">
              <button id="duck-btn" class="mini-btn" title="说话时一键把音乐降到22%">压低音乐</button>
              <button id="music-mute-btn" class="mini-btn">静音</button>
            </div>
          </div>
          <input id="music-slider" type="range" min="0" max="1.5" step="0.01" value="0.75" />
          <div class="meter-track"><div id="music-meter" class="meter-fill music"></div></div>
        </div>

        <div class="channel">
          <div class="channel-top">
            <span class="channel-label">人声麦克风 <span id="mic-pct">100%</span></span>
            <div class="channel-actions">
              <button id="mic-mute-btn" class="mini-btn">闭麦</button>
            </div>
          </div>
          <input id="mic-slider" type="range" min="0" max="1.5" step="0.01" value="1.0" />
          <div class="meter-track"><div id="mic-meter" class="meter-fill mic"></div></div>
        </div>

        <div class="channel">
          <div class="channel-top">
            <span class="channel-label">麦克风设备（避开蓝牙麦防降质）</span>
          </div>
          <select id="mic-select">
            <option value="">自动优先 MacBook 内置麦</option>
          </select>
        </div>

        <div class="toggle-row">
          <span>关闭 WebRTC 降噪（保真音乐）</span>
          <input id="hifi-checkbox" type="checkbox" checked />
        </div>
      </div>
    </div>
  `;
  shadow.appendChild(container);

  const el = {
    pill: shadow.getElementById('pill'),
    pillDot: shadow.getElementById('pill-dot'),
    panel: shadow.getElementById('panel'),
    headerDot: shadow.getElementById('header-dot'),
    dragHandle: shadow.getElementById('drag-handle'),
    collapseBtn: shadow.getElementById('collapse-btn'),
    spaceDot: shadow.getElementById('space-dot'),
    spaceText: shadow.getElementById('space-text'),
    tabStatus: shadow.getElementById('tab-status'),
    tabBtn: shadow.getElementById('tab-btn'),
    disconnectBtn: shadow.getElementById('disconnect-btn'),
    toast: shadow.getElementById('toast'),
    musicPct: shadow.getElementById('music-pct'),
    micPct: shadow.getElementById('mic-pct'),
    musicSlider: shadow.getElementById('music-slider'),
    micSlider: shadow.getElementById('mic-slider'),
    musicMeter: shadow.getElementById('music-meter'),
    micMeter: shadow.getElementById('mic-meter'),
    duckBtn: shadow.getElementById('duck-btn'),
    musicMuteBtn: shadow.getElementById('music-mute-btn'),
    micMuteBtn: shadow.getElementById('mic-mute-btn'),
    micSelect: shadow.getElementById('mic-select'),
    hifiCheckbox: shadow.getElementById('hifi-checkbox'),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 4500);
  }

  async function refreshMicList() {
    const mics = await mixer.listMicrophones();
    const current = mixer.getSnapshot().selectedMicId;
    el.micSelect.innerHTML = '<option value="">自动优先 MacBook 内置麦</option>';
    for (const m of mics) {
      const opt = document.createElement('option');
      opt.value = m.deviceId;
      opt.textContent = m.isBluetooth ? `${m.label} (蓝牙会降音质)` : m.label;
      if (m.deviceId === current) opt.selected = true;
      el.micSelect.appendChild(opt);
    }
  }

  let suppressPillClick = false;

  el.pill.addEventListener('click', async () => {
    if (suppressPillClick) {
      suppressPillClick = false;
      return;
    }
    el.pill.classList.add('hidden');
    el.panel.classList.remove('hidden');
    clampCurrentPosition();
    await refreshMicList();
  });

  el.collapseBtn.addEventListener('click', () => {
    el.panel.classList.add('hidden');
    el.pill.classList.remove('hidden');
    clampCurrentPosition();
  });

  el.tabBtn.addEventListener('click', async () => {
    try {
      await mixer.connectTabAudio();
    } catch (err) {
      if (err && err.message === 'NO_AUDIO_TRACK') {
        showToast('未检测到音频轨：请在弹窗左下角勾选「同时分享标签页音频」。');
      } else if (err && err.name !== 'NotAllowedError') {
        showToast(`接入失败：${err.message || err}`);
      }
    }
  });

  el.disconnectBtn.addEventListener('click', () => {
    mixer.disconnectTabAudio();
  });

  el.musicSlider.addEventListener('input', (e) => {
    mixer.setMusicVolume(e.target.value);
  });

  el.micSlider.addEventListener('input', (e) => {
    mixer.setMicVolume(e.target.value);
  });

  el.duckBtn.addEventListener('click', () => mixer.toggleDuck());
  el.musicMuteBtn.addEventListener('click', () => mixer.toggleMusicMute());
  el.micMuteBtn.addEventListener('click', () => mixer.toggleMicMute());
  el.hifiCheckbox.addEventListener('change', () => {
    mixer.toggleHiFi();
    showToast('降噪设置将在下次上麦 / 切换麦克风时生效。');
  });

  el.micSelect.addEventListener('change', async (e) => {
    try {
      await mixer.switchMic(e.target.value);
    } catch (err) {
      showToast(`切换麦克风失败：${err.message || err}`);
    }
  });

  // Dragging (pill & panel header) + viewport clamping + position persistence
  const MARGIN = 8;
  const POS_KEY = 'x-space-mixer-pos';
  let hasCustomPos = false;

  function setPosition(x, y, persist = false) {
    const rect = host.getBoundingClientRect();
    const maxX = Math.max(MARGIN, window.innerWidth - rect.width - MARGIN);
    const maxY = Math.max(MARGIN, window.innerHeight - rect.height - MARGIN);
    const clampedX = Math.max(MARGIN, Math.min(maxX, x));
    const clampedY = Math.max(MARGIN, Math.min(maxY, y));
    host.style.right = 'auto';
    host.style.bottom = 'auto';
    host.style.left = `${clampedX}px`;
    host.style.top = `${clampedY}px`;
    hasCustomPos = true;
    if (persist) {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ x: clampedX, y: clampedY }));
      } catch (_) {}
    }
  }

  function clampCurrentPosition() {
    if (!hasCustomPos) return;
    const rect = host.getBoundingClientRect();
    setPosition(rect.left, rect.top, false);
  }

  try {
    const saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
      setPosition(saved.x, saved.y, false);
    }
  } catch (_) {}

  window.addEventListener('resize', clampCurrentPosition);

  function makeDraggable(handle, { isPill = false } = {}) {
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;
    let moved = false;

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (!isPill && e.target.closest('button')) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const rect = host.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      moved = false;
      try {
        handle.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    handle.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved) {
        if (Math.hypot(dx, dy) < 4) return;
        moved = true;
        handle.classList.add('dragging');
      }
      setPosition(originLeft + dx, originTop + dy, false);
    });

    const finishDrag = (e) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      handle.classList.remove('dragging');
      if (handle.hasPointerCapture(e.pointerId)) {
        handle.releasePointerCapture(e.pointerId);
      }
      if (moved) {
        const rect = host.getBoundingClientRect();
        setPosition(rect.left, rect.top, true);
        if (isPill) {
          suppressPillClick = true;
          setTimeout(() => {
            suppressPillClick = false;
          }, 0);
        }
      }
    };

    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
  }

  makeDraggable(el.pill, { isPill: true });
  makeDraggable(el.dragHandle);

  mixer.subscribe((snap) => {
    const liveClass = snap.spaceConnected ? 'live' : snap.tabConnected ? 'music' : '';
    el.pillDot.className = `dot ${liveClass}`;
    el.headerDot.className = `dot ${liveClass}`;
    el.spaceDot.className = `dot ${snap.spaceConnected ? 'live' : ''}`;
    el.spaceText.textContent = snap.spaceConnected ? 'Space 已接入混音' : '等待进入 Space';
    el.tabStatus.textContent = snap.tabConnected ? '音乐已接入' : '未接入音乐';

    el.tabBtn.textContent = snap.tabConnected ? '切换音乐标签页' : '接入 YouTube 标签页';
    el.disconnectBtn.classList.toggle('hidden', !snap.tabConnected);

    el.musicPct.textContent = `${Math.round(snap.musicVolume * 100)}%`;
    el.micPct.textContent = `${Math.round(snap.micVolume * 100)}%`;

    el.duckBtn.classList.toggle('duck-active', snap.ducked);
    el.musicMuteBtn.classList.toggle('active', snap.musicMuted);
    el.musicMuteBtn.textContent = snap.musicMuted ? '已静音' : '静音';
    el.micMuteBtn.classList.toggle('active', snap.micMuted);
    el.micMuteBtn.textContent = snap.micMuted ? '已闭麦' : '闭麦';
    el.hifiCheckbox.checked = snap.hiFiMode;

    if (snap.spaceConnected) {
      refreshMicList();
    }
  });

  function updateMeters() {
    if (!el.panel.classList.contains('hidden')) {
      const levels = mixer.getLevels();
      el.musicMeter.style.width = `${Math.round(levels.music * 100)}%`;
      el.micMeter.style.width = `${Math.round(levels.mic * 100)}%`;
    }
    requestAnimationFrame(updateMeters);
  }
  requestAnimationFrame(updateMeters);
})();
