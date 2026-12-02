(() => {
  if (window.__X_SPACE_MIXER__) return;

  const origGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);

  const state = {
    ctx: null,
    destNode: null,
    destStream: null,

    micStream: null,
    micSource: null,
    micGain: null,
    micAnalyser: null,

    tabStream: null,
    tabSource: null,
    musicGain: null,
    musicAnalyser: null,
    tabLabel: '',

    micVolume: 1.0,
    musicVolume: 0.75,
    micMuted: false,
    musicMuted: false,
    ducked: false,
    hiFiMode: true,
    selectedMicId: '',

    spaceConnected: false,
    listeners: new Set(),
  };

  function emit() {
    const snapshot = getSnapshot();
    for (const fn of state.listeners) {
      try {
        fn(snapshot);
      } catch (err) {
        console.error('[XSpaceMixer] listener error:', err);
      }
    }
  }

  function getSnapshot() {
    return {
      spaceConnected: state.spaceConnected,
      tabConnected: Boolean(state.tabStream && state.tabStream.active),
      tabLabel: state.tabLabel,
      micVolume: state.micVolume,
      musicVolume: state.musicVolume,
      micMuted: state.micMuted,
      musicMuted: state.musicMuted,
      ducked: state.ducked,
      hiFiMode: state.hiFiMode,
      selectedMicId: state.selectedMicId,
    };
  }

  async function ensureAudioGraph() {
    if (!state.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.ctx = new AudioCtx({ sampleRate: 48000 });
    }
    if (state.ctx.state === 'suspended') {
      await state.ctx.resume();
    }
    if (!state.micGain) {
      state.micGain = state.ctx.createGain();
      state.micAnalyser = state.ctx.createAnalyser();
      state.micAnalyser.fftSize = 256;
      state.micGain.connect(state.micAnalyser);
    }
    if (!state.musicGain) {
      state.musicGain = state.ctx.createGain();
      state.musicAnalyser = state.ctx.createAnalyser();
      state.musicAnalyser.fftSize = 256;
      state.musicGain.connect(state.musicAnalyser);
    }
    if (!state.destNode) {
      state.destNode = state.ctx.createMediaStreamDestination();
      state.destNode.channelCount = 2;
      state.micGain.connect(state.destNode);
      state.musicGain.connect(state.destNode);
    }
    applyGains();
  }

  function applyGains() {
    if (!state.ctx) return;
    const now = state.ctx.currentTime;
    if (state.micGain) {
      const targetMic = state.micMuted ? 0 : state.micVolume;
      state.micGain.gain.setTargetAtTime(targetMic, now, 0.015);
    }
    if (state.musicGain) {
      const duckFactor = state.ducked ? 0.22 : 1.0;
      const targetMusic = state.musicMuted ? 0 : state.musicVolume * duckFactor;
      state.musicGain.gain.setTargetAtTime(targetMusic, now, 0.03);
    }
  }

  function isLikelyBluetoothMic(label) {
    return /airpods|bluetooth|hands-free|beats|bose|sony wh|sony wf|jabra|headset/i.test(label);
  }

  async function pickPreferredMicId() {
    if (state.selectedMicId) return state.selectedMicId;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === 'audioinput' && d.deviceId);
      const macBuiltIn = mics.find((d) => /macbook|built-in|internal/i.test(d.label));
      if (macBuiltIn) return macBuiltIn.deviceId;
      const nonBt = mics.find(
        (d) => d.deviceId !== 'default' && d.deviceId !== 'communications' && !isLikelyBluetoothMic(d.label),
      );
      if (nonBt) return nonBt.deviceId;
    } catch (err) {
      console.warn('[XSpaceMixer] enumerateDevices failed:', err);
    }
    return '';
  }

  function buildMicConstraints(origAudio, preferredId) {
    const base = typeof origAudio === 'object' && origAudio !== null ? { ...origAudio } : {};
    if (preferredId) {
      base.deviceId = { ideal: preferredId };
    }
    if (state.hiFiMode) {
      base.echoCancellation = false;
      base.noiseSuppression = false;
      base.autoGainControl = false;
    }
    return base;
  }

  async function attachMicStream(stream) {
    await ensureAudioGraph();
    if (state.micSource) {
      try {
        state.micSource.disconnect();
      } catch (_) {}
      state.micSource = null;
    }
    if (state.micStream && state.micStream !== stream) {
      for (const track of state.micStream.getTracks()) {
        track.stop();
      }
    }
    state.micStream = stream;
    state.micSource = state.ctx.createMediaStreamSource(stream);
    state.micSource.connect(state.micGain);
  }

  async function switchMic(deviceId) {
    state.selectedMicId = deviceId;
    emit();
    if (!state.spaceConnected) return;
    try {
      const audio = buildMicConstraints({}, deviceId);
      const newStream = await origGetUserMedia({ audio, video: false });
      await attachMicStream(newStream);
      emit();
    } catch (err) {
      console.error('[XSpaceMixer] switchMic failed:', err);
      throw err;
    }
  }

  async function connectTabAudio() {
    await ensureAudioGraph();

    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { width: { max: 2 }, height: { max: 2 }, frameRate: { max: 1 } },
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        suppressLocalAudioPlayback: false,
      },
      preferCurrentTab: false,
      selfBrowserSurface: 'exclude',
      systemAudio: 'exclude',
    });

    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) {
      for (const t of stream.getTracks()) t.stop();
      throw new Error('NO_AUDIO_TRACK');
    }

    const prevSource = state.tabSource;
    const prevStream = state.tabStream;

    state.tabStream = stream;
    state.tabLabel = audioTracks[0].label || 'YouTube / Chrome Tab';
    state.tabSource = state.ctx.createMediaStreamSource(new MediaStream(audioTracks));
    state.tabSource.connect(state.musicGain);

    // Clean up previous tab seamlessly after new tab is attached
    if (prevSource) {
      try {
        prevSource.disconnect();
      } catch (_) {}
    }
    if (prevStream) {
      for (const track of prevStream.getTracks()) {
        try {
          track.stop();
        } catch (_) {}
      }
    }

    const onEnded = () => {
      if (state.tabStream === stream) {
        disconnectTabAudio();
      }
    };
    audioTracks[0].addEventListener('ended', onEnded, { once: true });
    for (const vt of stream.getVideoTracks()) {
      vt.addEventListener('ended', onEnded, { once: true });
    }

    applyGains();
    emit();
  }

  function disconnectTabAudio() {
    if (state.tabSource) {
      try {
        state.tabSource.disconnect();
      } catch (_) {}
      state.tabSource = null;
    }
    if (state.tabStream) {
      for (const track of state.tabStream.getTracks()) {
        try {
          track.stop();
        } catch (_) {}
      }
      state.tabStream = null;
    }
    state.tabLabel = '';
    emit();
  }

  function readLevel(analyser) {
    if (!analyser) return 0;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    return Math.min(1, rms * 3.2);
  }

  function getLevels() {
    return {
      mic: state.micMuted ? 0 : readLevel(state.micAnalyser),
      music: state.musicMuted || !state.tabStream ? 0 : readLevel(state.musicAnalyser),
    };
  }

  async function listMicrophones() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
          isBluetooth: isLikelyBluetoothMic(d.label || ''),
        }));
    } catch (err) {
      console.warn('[XSpaceMixer] listMicrophones failed:', err);
      return [];
    }
  }

  navigator.mediaDevices.getUserMedia = async (constraints) => {
    if (!constraints || !constraints.audio) {
      return origGetUserMedia(constraints);
    }

    const preferredId = await pickPreferredMicId();
    const patchedAudio = buildMicConstraints(constraints.audio, preferredId);
    const rawStream = await origGetUserMedia({
      ...constraints,
      audio: patchedAudio,
    });

    await ensureAudioGraph();

    // Recreate destination if previous Space stopped the track
    if (state.destNode) {
      const existingTracks = state.destNode.stream.getAudioTracks();
      if (existingTracks.length === 0 || existingTracks[0].readyState === 'ended') {
        try {
          state.micGain.disconnect(state.destNode);
          state.musicGain.disconnect(state.destNode);
        } catch (_) {}
        state.destNode = state.ctx.createMediaStreamDestination();
        state.destNode.channelCount = 2;
        state.micGain.connect(state.destNode);
        state.musicGain.connect(state.destNode);
      }
    }

    const audioOnlyMic = new MediaStream(rawStream.getAudioTracks());
    await attachMicStream(audioOnlyMic);

    const outStream = new MediaStream();
    for (const vt of rawStream.getVideoTracks()) {
      outStream.addTrack(vt);
    }

    const mixedTrack = state.destNode.stream.getAudioTracks()[0];
    const origStop = mixedTrack.stop.bind(mixedTrack);
    mixedTrack.stop = () => {
      origStop();
      if (state.micStream) {
        for (const t of state.micStream.getTracks()) {
          try {
            t.stop();
          } catch (_) {}
        }
        state.micStream = null;
      }
      state.spaceConnected = false;
      emit();
    };

    outStream.addTrack(mixedTrack);
    state.destStream = outStream;
    state.spaceConnected = true;
    emit();

    return outStream;
  };

  window.__X_SPACE_MIXER__ = {
    subscribe(fn) {
      state.listeners.add(fn);
      fn(getSnapshot());
      return () => state.listeners.delete(fn);
    },
    getSnapshot,
    getLevels,
    listMicrophones,
    connectTabAudio,
    disconnectTabAudio,
    switchMic,
    setMicVolume(v) {
      state.micVolume = Math.max(0, Math.min(2, Number(v)));
      applyGains();
      emit();
    },
    setMusicVolume(v) {
      state.musicVolume = Math.max(0, Math.min(2, Number(v)));
      applyGains();
      emit();
    },
    toggleMicMute() {
      state.micMuted = !state.micMuted;
      applyGains();
      emit();
    },
    toggleMusicMute() {
      state.musicMuted = !state.musicMuted;
      applyGains();
      emit();
    },
    toggleDuck() {
      state.ducked = !state.ducked;
      applyGains();
      emit();
    },
    toggleHiFi() {
      state.hiFiMode = !state.hiFiMode;
      emit();
    },
  };
})();
