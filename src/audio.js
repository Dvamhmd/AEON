(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const appState = PG.state;

  let audioCtx = null;
  let noiseBuffer = null;
  let monsterGritCurve = null;
  let activeMonsterAttack = null;
  const TRANSFORM_SFX_PATH = 'assets/sound/lightning.mp3';
  const EYE_SHINE_SFX_PATH = 'assets/sound/eye-shine.mp3';
  const EYE_SHINE_SFX_OFFSET = 0.026;
  const EYE_SHINE_DEFAULT_DUR = 0.8;
  const TELEPORT_SFX_PATH = 'assets/sound/teleport.mp3';
  const DODGE_SFX_PATH = 'assets/sound/dodge.mp3';
  const DODGE_POOL_SIZE = 2;
  const DOOR_LOCK_SFX_PATH = 'assets/sound/door-lock.mp3';
  const PARRY_SFX_PATH = 'assets/sound/parry.mp3';
  const PARRY_POOL_SIZE = 3;
  // Irisan presisi dari hasil analisis frame MP3 assets/sound/parry.mp3 (12.696s, 10 klip terpisah):
  // Normal parry: singkat, tajam, responsif | Perfect parry: paling berat, keras & bergema panjang
  const PARRY_NORMAL_CLIPS = [
    { offset: 2.86, dur: 0.57 },  // Clip 3 (0.55s) - snappy clang
    { offset: 6.78, dur: 0.72 },  // Clip 6 (0.71s) - sharp deflect
    { offset: 10.44, dur: 0.46 }, // Clip 9 (0.44s) - crisp tap
  ];
  const PARRY_PERFECT_CLIPS = [
    { offset: 7.93, dur: 0.90 },  // Clip 7 (0.89s, loudness & complexity tertinggi)
    { offset: 3.85, dur: 1.30 },  // Clip 4 (1.28s, resonansi terpanjang)
    { offset: 1.37, dur: 1.06 },  // Clip 2 (1.05s, benturan logam berat)
  ];
  const TELEPORT_SFX_OFFSET = 0.85;
  const TELEPORT_SFX_DUR = 1.45;
  const TELEPORT_POOL_SIZE = 2;
  const GUN_SFX_PATH = 'assets/sound/gun.mp3';
  const GUN_POOL_SIZE = 4;
  // Irisan presisi dari hasil analisis frame MP3 assets/sound/gun.mp3 (4.598s, 44.1kHz):
  // Draw/kokang: dipercepat (rate 2.15) agar ketukan "chk-clack" pas dengan animasi pistol-draw (3 frame @ 12fps = 0.25s)
  // Gunshot: 2.22s - 3.66s (stop sebelum spike selongsong/tick di 3.736s)
  const GUN_DRAW_CLIP = { offset: 0.32, dur: 0.78, rate: 2.15, fadeOut: 0.06 };
  const GUN_SHOOT_CLIP = { offset: 2.22, dur: 1.44, rate: 1, fadeOut: 0.28 };
  const RADIO_SFX_PATH = 'assets/sound/radio.mp3';
  const INTRO_BGM_PATH = 'assets/sound/intro-bgm.mp3';
  // First 4.05s of the track is digital silence; start right on the opening gamelan gong
  const INTRO_BGM_OFFSET = 4.05;
  const INTRO_BGM_VOLUME = 0.4;
  const INTRO_BGM_FADE_IN_MS = 180;
  const INTRO_BGM_FADE_OUT_MS = 1600;
  const SWORD_SFX_CONFIG = [
    // Trim dead silence so both clips hit immediately and peak together at ~45ms
    { path: 'assets/sound/sword_1.mp3', offset: 0.215, dur: 0.24 },
    { path: 'assets/sound/sword_2.mp3', offset: 0.345, dur: 0.28 },
  ];
  const SWORD_POOL_SIZE = 3;
  let transformAudio = null;
  let eyeShineAudio = null;
  let eyeShineAudioTimer = null;
  let eyeShineBuffer = null;
  let eyeShineBufferLoading = false;
  let activeEyeShineStop = null;
  let teleportPool = null;
  let teleportPoolTimers = null;
  let teleportPoolCursor = 0;
  let teleportBuffer = null;
  let teleportBufferLoading = false;
  let dodgeAudioPool = null;
  let dodgePoolCursor = 0;
  let dodgeBuffer = null;
  let dodgeBufferLoading = false;
  let doorLockAudio = null;
  let doorLockBuffer = null;
  let doorLockBufferLoading = false;
  let parryAudioPool = null;
  let parryPoolTimers = [];
  let parryPoolCursor = 0;
  let parryNormalCursor = 0;
  let parryPerfectCursor = 0;
  let parryBuffer = null;
  let parryBufferLoading = false;
  let radioAudioPool = null;
  let radioAudioTimer = null;
  let radioFadeTimer = null;
  let radioActiveDeck = 0;
  let radioBuffer = null;
  let radioLoopData = null;
  let radioBufferLoading = false;
  let activeRadioNode = null;
  let radioLoopActive = false;
  let introBgmAudio = null;
  let introBgmActive = false;
  let introBgmFadeTimer = null;
  let introBgmMetaHandler = null;
  const RADIO_LOOP_START = 1.35;
  const RADIO_LOOP_TAIL_TRIM = 0.14;
  const RADIO_LOOP_END_FALLBACK = 3.34;
  const RADIO_CROSSFADE_SEC = 0.45;
  let swordPools = null;
  let swordPoolTimers = null;
  let swordPoolCursor = [0, 0];
  let swordBuffers = [null, null];
  let swordBuffersLoading = false;
  let gunBuffer = null;
  let gunDrawBuffer = null;
  let gunShootBuffer = null;
  let gunBufferLoading = false;
  let gunBufferFetchFailed = false;
  let gunShootPool = null;
  let gunShootPoolTimers = null;
  let gunShootPoolCursor = 0;
  let gunDrawPool = null;
  let gunDrawPoolTimers = null;
  let gunDrawPoolCursor = 0;
  let knightSlashCounter = 0;
  let knifeSlashCounter = 0;
  let monsterAttackCounter = 0;

  function loadSwordBuffers(ac) {
    if (swordBuffersLoading || typeof fetch !== 'function') return;
    if (window.location && window.location.protocol === 'file:') return;
    if (!ac || typeof ac.decodeAudioData !== 'function') return;
    swordBuffersLoading = true;
    SWORD_SFX_CONFIG.forEach((cfg, index) => {
      fetch(cfg.path)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((ab) => (ab ? ac.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) swordBuffers[index] = buf;
        })
        .catch(() => {});
    });
  }

  function getSwordPools() {
    if (!swordPools && typeof Audio === 'function') {
      swordPools = SWORD_SFX_CONFIG.map((cfg) =>
        Array.from({ length: SWORD_POOL_SIZE }, () => {
          const audio = new Audio(cfg.path);
          audio.preload = 'auto';
          audio.addEventListener(
            'loadedmetadata',
            () => {
              try {
                audio.currentTime = cfg.offset;
              } catch (_) {}
            },
            { once: true },
          );
          return audio;
        }),
      );
      swordPoolTimers = SWORD_SFX_CONFIG.map(() => new Array(SWORD_POOL_SIZE).fill(null));
    }
    return swordPools;
  }

  function playSwordBuffer(index, volume, playbackRate, maxDur) {
    const ac = ensureAudio();
    const buf = swordBuffers[index];
    if (!ac || !buf) return false;

    const cfg = SWORD_SFX_CONFIG[index];
    const dur = Math.min(maxDur || cfg.dur, buf.duration - cfg.offset);
    if (dur <= 0.02) return false;

    const now = ac.currentTime;
    const outDur = dur / playbackRate;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(playbackRate, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.004);
    gain.gain.setValueAtTime(volume, now + Math.max(0.02, outDur * 0.55));
    gain.gain.exponentialRampToValueAtTime(0.001, now + outDur);

    src.connect(gain);
    gain.connect(ac.destination);
    src.start(now, cfg.offset, dur);
    return true;
  }

  function playPooledSwordClip(index, volume = 0.85, playbackRate = 1, maxDur = null) {
    if (playSwordBuffer(index, volume, playbackRate, maxDur)) return;

    const pools = getSwordPools();
    if (!pools || !pools[index]) return;
    const cfg = SWORD_SFX_CONFIG[index];
    const dur = maxDur || cfg.dur;
    const pool = pools[index];
    const timers = swordPoolTimers[index];
    const cursor = swordPoolCursor[index] % pool.length;
    swordPoolCursor[index] = cursor + 1;
    const sfx = pool[cursor];

    if (timers[cursor]) {
      clearTimeout(timers[cursor]);
      timers[cursor] = null;
    }

    sfx.volume = Math.min(1, volume);
    if ('preservesPitch' in sfx) sfx.preservesPitch = false;
    sfx.playbackRate = playbackRate;
    if (Math.abs(sfx.currentTime - cfg.offset) > 0.02) {
      try {
        sfx.currentTime = cfg.offset;
      } catch (_) {}
    }

    const playPromise = sfx.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }

    timers[cursor] = setTimeout(() => {
      sfx.pause();
      try {
        sfx.currentTime = cfg.offset;
      } catch (_) {}
      timers[cursor] = null;
    }, Math.ceil((dur / playbackRate) * 1000) + 12);
  }

  function playKnightSlashSfx(variant) {
    const step = typeof variant === 'number' ? Math.abs(variant) % 3 : knightSlashCounter % 3;
    knightSlashCounter = (step + 1) % 3;
    // Slight instant air-snap on the exact tap frame for crisp rhythmic feel
    playNoiseBurst(0.045, 0.026, 2800);
    if (step === 0) {
      // Forward slash (0.33s anim, 0.32s cooldown)
      playPooledSwordClip(0, 0.9, 1.0, 0.24);
    } else if (step === 1) {
      // Upward slash (0.33s anim, 0.32s cooldown)
      playPooledSwordClip(1, 0.85, 1.06, 0.28);
    } else {
      // Sideways finisher (0.25s anim, 0.28s cooldown): both peaks aligned at ~43ms
      playPooledSwordClip(0, 0.62, 1.08, 0.23);
      playPooledSwordClip(1, 0.66, 1.02, 0.23);
    }
  }

  function getTransformAudio() {
    if (!transformAudio && typeof Audio === 'function') {
      transformAudio = new Audio(TRANSFORM_SFX_PATH);
      transformAudio.preload = 'auto';
      transformAudio.volume = 0.7;
    }
    return transformAudio;
  }

  function clearIntroBgmFade() {
    if (introBgmFadeTimer) {
      clearInterval(introBgmFadeTimer);
      introBgmFadeTimer = null;
    }
  }

  function getIntroBgmAudio() {
    if (!introBgmAudio && typeof Audio === 'function') {
      introBgmAudio = new Audio(INTRO_BGM_PATH);
      introBgmAudio.preload = 'auto';
      introBgmAudio.volume = 0;
      introBgmAudio.addEventListener(
        'loadedmetadata',
        () => {
          try {
            if (introBgmAudio.currentTime < INTRO_BGM_OFFSET) {
              introBgmAudio.currentTime = INTRO_BGM_OFFSET;
            }
          } catch (_) {}
        },
        { once: true },
      );
      introBgmAudio.addEventListener('ended', () => {
        if (!introBgmActive || !appState.soundEnabled) return;
        try {
          introBgmAudio.currentTime = INTRO_BGM_OFFSET;
        } catch (_) {}
        const p = introBgmAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      });
    }
    return introBgmAudio;
  }

  function fadeIntroBgmTo(targetVol, durationMs, onDone) {
    clearIntroBgmFade();
    const audio = introBgmAudio;
    if (!audio) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (!durationMs || durationMs <= 0) {
      audio.volume = clampedTarget;
      if (typeof onDone === 'function') onDone();
      return;
    }
    const startVol = audio.volume;
    const stepMs = 40;
    const steps = Math.max(1, Math.round(durationMs / stepMs));
    let step = 0;
    introBgmFadeTimer = setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      audio.volume = startVol + (clampedTarget - startVol) * t;
      if (t >= 1) {
        clearIntroBgmFade();
        if (typeof onDone === 'function') onDone();
      }
    }, stepMs);
  }

  function playIntroBgm() {
    if (!appState.soundEnabled) return;
    const audio = getIntroBgmAudio();
    if (!audio) return;
    clearIntroBgmFade();
    if (introBgmMetaHandler) {
      audio.removeEventListener('loadedmetadata', introBgmMetaHandler);
      introBgmMetaHandler = null;
    }
    introBgmActive = true;

    const startPlayback = () => {
      if (!introBgmActive || !appState.soundEnabled) return;
      try {
        audio.currentTime = INTRO_BGM_OFFSET;
      } catch (_) {}
      audio.volume = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      fadeIntroBgmTo(INTRO_BGM_VOLUME, INTRO_BGM_FADE_IN_MS);
    };

    if (audio.readyState >= 1) {
      startPlayback();
    } else {
      introBgmMetaHandler = () => {
        introBgmMetaHandler = null;
        startPlayback();
      };
      audio.addEventListener('loadedmetadata', introBgmMetaHandler, { once: true });
      try {
        audio.load();
      } catch (_) {}
    }
  }

  function fadeIntroBgm(targetVol, durationMs = 2800) {
    if (!introBgmAudio || !introBgmActive || !appState.soundEnabled) return;
    fadeIntroBgmTo(targetVol, durationMs);
  }

  function stopIntroBgm(fadeMs = INTRO_BGM_FADE_OUT_MS) {
    introBgmActive = false;
    const audio = introBgmAudio;
    if (!audio) return;
    if (introBgmMetaHandler) {
      audio.removeEventListener('loadedmetadata', introBgmMetaHandler);
      introBgmMetaHandler = null;
    }
    const finalize = () => {
      if (introBgmActive) return;
      audio.pause();
      try {
        audio.currentTime = INTRO_BGM_OFFSET;
      } catch (_) {}
    };
    if (!fadeMs || fadeMs <= 0 || audio.paused) {
      clearIntroBgmFade();
      audio.volume = 0;
      finalize();
      return;
    }
    fadeIntroBgmTo(0, fadeMs, finalize);
  }

  function playTransformSfx() {
    const sfx = getTransformAudio();
    if (!sfx) return;
    sfx.currentTime = 0;
    const playPromise = sfx.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }

  function loadEyeShineBuffer(ac) {
    if (eyeShineBufferLoading || typeof fetch !== 'function') return;
    if (window.location && window.location.protocol === 'file:') return;
    if (!ac || typeof ac.decodeAudioData !== 'function') return;
    eyeShineBufferLoading = true;
    fetch(EYE_SHINE_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((ab) => (ab ? ac.decodeAudioData(ab) : null))
      .then((buf) => {
        if (buf) eyeShineBuffer = buf;
      })
      .catch(() => {});
  }

  function getEyeShineAudio() {
    if (!eyeShineAudio && typeof Audio === 'function') {
      eyeShineAudio = new Audio(EYE_SHINE_SFX_PATH);
      eyeShineAudio.preload = 'auto';
      eyeShineAudio.volume = 0.32;
    }
    return eyeShineAudio;
  }

  function stopEyeShineSfx() {
    if (typeof activeEyeShineStop === 'function') {
      activeEyeShineStop();
      activeEyeShineStop = null;
    }
    if (eyeShineAudioTimer) {
      clearTimeout(eyeShineAudioTimer);
      eyeShineAudioTimer = null;
    }
    if (eyeShineAudio) {
      eyeShineAudio.pause();
      try {
        eyeShineAudio.currentTime = EYE_SHINE_SFX_OFFSET;
      } catch (_) {}
    }
  }

  function playEyeShineBuffer(duration) {
    const ac = ensureAudio();
    if (!ac || !eyeShineBuffer) return false;
    stopEyeShineSfx();

    const now = ac.currentTime;
    const totalDur = Math.max(
      0.28,
      Math.min(duration || EYE_SHINE_DEFAULT_DUR, eyeShineBuffer.duration - EYE_SHINE_SFX_OFFSET),
    );
    const tailFadeDur = 0.14;
    const endAt = now + totalDur + tailFadeDur;

    // Anime eye glint trimmed to finish seamlessly as lightning strikes
    const src = ac.createBufferSource();
    src.buffer = eyeShineBuffer;
    src.playbackRate.setValueAtTime(1.0, now);

    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(180, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    gain.gain.setValueAtTime(0.3, now + Math.min(0.18, totalDur * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.16, now + totalDur * 0.78);
    gain.gain.exponentialRampToValueAtTime(0.001, endAt);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(ac.destination);
    src.start(now, EYE_SHINE_SFX_OFFSET);
    src.stop(endAt + 0.02);

    // Subtle rising aura swell bridging the bright eye glint into the lightning boom
    const osc = ac.createOscillator();
    const oscGain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + totalDur);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.055, now + totalDur * 0.55);
    oscGain.gain.exponentialRampToValueAtTime(0.09, now + totalDur);
    oscGain.gain.exponentialRampToValueAtTime(0.001, endAt);
    osc.connect(oscGain);
    oscGain.connect(ac.destination);
    osc.start(now);
    osc.stop(endAt + 0.02);

    activeEyeShineStop = () => {
      const t = ac.currentTime;
      try {
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        oscGain.gain.cancelScheduledValues(t);
        oscGain.gain.setValueAtTime(Math.max(0.001, oscGain.gain.value), t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        src.stop(t + 0.08);
        osc.stop(t + 0.08);
      } catch (_) {}
    };
    return true;
  }

  function playEyeShineSfx(duration) {
    const dur = Math.max(0.28, Number(duration) || EYE_SHINE_DEFAULT_DUR);
    if (playEyeShineBuffer(dur)) return;

    const sfx = getEyeShineAudio();
    if (!sfx) return;
    stopEyeShineSfx();
    sfx.volume = 0.32;
    try {
      sfx.currentTime = EYE_SHINE_SFX_OFFSET;
    } catch (_) {}
    const playPromise = sfx.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
    eyeShineAudioTimer = setTimeout(() => {
      sfx.pause();
      try {
        sfx.currentTime = EYE_SHINE_SFX_OFFSET;
      } catch (_) {}
      eyeShineAudioTimer = null;
    }, Math.ceil((dur + 0.12) * 1000));
  }

  function loadTeleportBuffer(ac) {
    if (teleportBufferLoading || typeof fetch !== 'function') return;
    if (window.location && window.location.protocol === 'file:') return;
    if (!ac || typeof ac.decodeAudioData !== 'function') return;
    teleportBufferLoading = true;
    fetch(TELEPORT_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((ab) => (ab ? ac.decodeAudioData(ab) : null))
      .then((buf) => {
        if (buf) teleportBuffer = buf;
      })
      .catch(() => {});
  }

  function getTeleportPool() {
    if (!teleportPool && typeof Audio === 'function') {
      teleportPool = Array.from({ length: TELEPORT_POOL_SIZE }, () => {
        const audio = new Audio(TELEPORT_SFX_PATH);
        audio.preload = 'auto';
        audio.addEventListener(
          'loadedmetadata',
          () => {
            try {
              audio.currentTime = TELEPORT_SFX_OFFSET;
            } catch (_) {}
          },
          { once: true },
        );
        return audio;
      });
      teleportPoolTimers = new Array(TELEPORT_POOL_SIZE).fill(null);
    }
    return teleportPool;
  }

  function playTeleportBuffer(volume) {
    const ac = ensureAudio();
    if (!ac || !teleportBuffer) return false;
    const dur = Math.min(TELEPORT_SFX_DUR, teleportBuffer.duration - TELEPORT_SFX_OFFSET);
    if (dur <= 0.02) return false;

    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = teleportBuffer;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.004);
    gain.gain.setValueAtTime(volume, now + Math.max(0.02, dur - 0.08));
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(gain);
    gain.connect(ac.destination);
    src.start(now, TELEPORT_SFX_OFFSET, dur);
    return true;
  }

  function loadDodgeBuffer() {
    if (dodgeBuffer || dodgeBufferLoading) return;
    const ac = ensureAudio();
    if (!ac || typeof fetch !== 'function') return;
    dodgeBufferLoading = true;
    fetch(DODGE_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ac.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) dodgeBuffer = decoded;
      })
      .catch(() => {})
      .finally(() => {
        dodgeBufferLoading = false;
      });
  }

  function getDodgePool() {
    if (!dodgeAudioPool && typeof Audio === 'function') {
      dodgeAudioPool = Array.from({ length: DODGE_POOL_SIZE }, () => {
        const audio = new Audio(DODGE_SFX_PATH);
        audio.preload = 'auto';
        audio.volume = 0.72;
        return audio;
      });
    }
    return dodgeAudioPool;
  }

  function playDodgeSfx(volume = 0.72) {
    loadDodgeBuffer();
    if (dodgeBuffer) {
      const ac = ensureAudio();
      if (ac) {
        const src = ac.createBufferSource();
        src.buffer = dodgeBuffer;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(Math.min(1, volume), ac.currentTime);
        src.connect(gain);
        gain.connect(ac.destination);
        src.start(ac.currentTime);
        return;
      }
    }
    const pool = getDodgePool();
    if (!pool) return;
    const sfx = pool[dodgePoolCursor % pool.length];
    dodgePoolCursor += 1;
    sfx.volume = Math.min(1, volume);
    try {
      sfx.currentTime = 0;
    } catch (_) {}
    const p = sfx.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function loadDoorLockBuffer(ac) {
    if (doorLockBuffer || doorLockBufferLoading) return;
    const ctx = ac || audioCtx;
    if (!ctx || typeof fetch !== 'function') return;
    doorLockBufferLoading = true;
    fetch(DOOR_LOCK_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) doorLockBuffer = decoded;
      })
      .catch(() => {})
      .finally(() => {
        doorLockBufferLoading = false;
      });
  }

  function getDoorLockAudio() {
    if (!doorLockAudio && typeof Audio === 'function') {
      doorLockAudio = new Audio(DOOR_LOCK_SFX_PATH);
      doorLockAudio.preload = 'auto';
      doorLockAudio.volume = 0.85;
    }
    return doorLockAudio;
  }

  function playDoorLockSfx(volume = 0.85) {
    if (!appState.soundEnabled) return;
    const ac = ensureAudio();
    loadDoorLockBuffer(ac);
    if (doorLockBuffer && ac) {
      const src = ac.createBufferSource();
      src.buffer = doorLockBuffer;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(Math.min(1, volume), ac.currentTime);
      src.connect(gain);
      gain.connect(ac.destination);
      src.start(ac.currentTime);
      return;
    }
    const sfx = getDoorLockAudio();
    if (!sfx) return;
    sfx.volume = Math.min(1, volume);
    try {
      sfx.currentTime = 0;
    } catch (_) {}
    const p = sfx.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function loadParryBuffer() {
    if (parryBuffer || parryBufferLoading) return;
    const ac = ensureAudio();
    if (!ac || typeof fetch !== 'function') return;
    parryBufferLoading = true;
    fetch(PARRY_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ac.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) parryBuffer = decoded;
      })
      .catch(() => {})
      .finally(() => {
        parryBufferLoading = false;
      });
  }

  function getParryPool() {
    if (!parryAudioPool && typeof Audio === 'function') {
      parryAudioPool = Array.from({ length: PARRY_POOL_SIZE }, () => {
        const audio = new Audio(PARRY_SFX_PATH);
        audio.preload = 'auto';
        audio.volume = 0.85;
        return audio;
      });
      parryPoolTimers = new Array(PARRY_POOL_SIZE).fill(null);
    }
    return parryAudioPool;
  }

  function playParrySfx(isPerfect = false, volume) {
    loadParryBuffer();
    const list = isPerfect ? PARRY_PERFECT_CLIPS : PARRY_NORMAL_CLIPS;
    const clip = isPerfect
      ? list[parryPerfectCursor++ % list.length]
      : list[parryNormalCursor++ % list.length];
    const effVol = Math.min(1, typeof volume === 'number' ? volume : isPerfect ? 0.92 : 0.78);
    if (parryBuffer) {
      const ac = ensureAudio();
      if (ac) {
        const now = ac.currentTime;
        const src = ac.createBufferSource();
        src.buffer = parryBuffer;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(effVol, now);
        // Fade out halus 45ms di akhir klip agar bebas klik
        const fadeStart = now + Math.max(0.05, clip.dur - 0.045);
        gain.gain.setValueAtTime(effVol, fadeStart);
        gain.gain.linearRampToValueAtTime(0.0001, now + clip.dur);
        src.connect(gain);
        gain.connect(ac.destination);
        src.start(now, clip.offset, clip.dur);
        return;
      }
    }
    const pool = getParryPool();
    if (!pool) return;
    const idx = parryPoolCursor++ % pool.length;
    const sfx = pool[idx];
    if (parryPoolTimers[idx]) {
      clearTimeout(parryPoolTimers[idx]);
      parryPoolTimers[idx] = null;
    }
    sfx.volume = effVol;
    try {
      sfx.currentTime = clip.offset;
    } catch (_) {}
    const p = sfx.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    parryPoolTimers[idx] = setTimeout(() => {
      sfx.pause();
      parryPoolTimers[idx] = null;
    }, Math.ceil(clip.dur * 1000) + 18);
  }

  function playTeleportSfx(volume = 0.8) {
    if (playTeleportBuffer(volume)) return;

    const pool = getTeleportPool();
    if (!pool) return;
    const cursor = teleportPoolCursor % pool.length;
    teleportPoolCursor = cursor + 1;
    const sfx = pool[cursor];

    if (teleportPoolTimers[cursor]) {
      clearTimeout(teleportPoolTimers[cursor]);
      teleportPoolTimers[cursor] = null;
    }

    sfx.volume = Math.min(1, volume);
    if (Math.abs(sfx.currentTime - TELEPORT_SFX_OFFSET) > 0.02) {
      try {
        sfx.currentTime = TELEPORT_SFX_OFFSET;
      } catch (_) {}
    }

    const playPromise = sfx.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }

    teleportPoolTimers[cursor] = setTimeout(() => {
      sfx.pause();
      try {
        sfx.currentTime = TELEPORT_SFX_OFFSET;
      } catch (_) {}
      teleportPoolTimers[cursor] = null;
    }, Math.ceil(TELEPORT_SFX_DUR * 1000) + 12);
  }

  function buildRadioLoopData(ac, srcBuf) {
    if (!ac || !srcBuf || srcBuf.duration <= 2.0) return null;
    const sr = srcBuf.sampleRate;
    const totalSamples = srcBuf.length;
    const startSample = Math.floor(RADIO_LOOP_START * sr);
    const endSample = Math.min(
      totalSamples,
      Math.floor(Math.max(RADIO_LOOP_START + 1.0, srcBuf.duration - RADIO_LOOP_TAIL_TRIM) * sr),
    );
    const segLen = endSample - startSample;
    const fadeSamples = Math.min(Math.floor(RADIO_CROSSFADE_SEC * sr), Math.floor(segLen * 0.3));
    const loopLen = segLen - fadeSamples;
    if (loopLen <= Math.floor(0.4 * sr) || fadeSamples <= 0) return null;

    // Equal-power crossfade (cos^2 + sin^2 = 1) where sample 0 is src[endSample - fadeSamples],
    // immediately following intro end and loop end sample src[endSample - fadeSamples - 1].
    const loopBuf = ac.createBuffer(srcBuf.numberOfChannels, loopLen, sr);
    for (let ch = 0; ch < srcBuf.numberOfChannels; ch += 1) {
      const src = srcBuf.getChannelData(ch);
      const out = loopBuf.getChannelData(ch);
      for (let i = 0; i < fadeSamples; i += 1) {
        const angle = (i / fadeSamples) * Math.PI * 0.5;
        out[i] = src[endSample - fadeSamples + i] * Math.cos(angle) + src[startSample + i] * Math.sin(angle);
      }
      for (let i = fadeSamples; i < loopLen; i += 1) {
        out[i] = src[startSample + i];
      }
    }
    return {
      loopBuffer: loopBuf,
      introEndSec: (endSample - fadeSamples) / sr,
    };
  }

  function loadRadioBuffer(ac) {
    if (radioBufferLoading || typeof fetch !== 'function') return;
    if (window.location && window.location.protocol === 'file:') return;
    if (!ac || typeof ac.decodeAudioData !== 'function') return;
    radioBufferLoading = true;
    fetch(RADIO_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((ab) => (ab ? ac.decodeAudioData(ab) : null))
      .then((buf) => {
        if (!buf) return;
        radioBuffer = buf;
        radioLoopData = buildRadioLoopData(ac, buf);
      })
      .catch(() => {});
  }

  function clearRadioFallbackTimers() {
    if (radioAudioTimer) {
      clearTimeout(radioAudioTimer);
      radioAudioTimer = null;
    }
    if (radioFadeTimer) {
      clearInterval(radioFadeTimer);
      radioFadeTimer = null;
    }
  }

  function getRadioAudioPool() {
    if (!radioAudioPool && typeof Audio === 'function') {
      radioAudioPool = [0, 1].map(() => {
        const el = new Audio(RADIO_SFX_PATH);
        el.preload = 'auto';
        el.volume = 0.56;
        return el;
      });
    }
    return radioAudioPool;
  }

  function scheduleRadioFallbackCrossfade(currentDeck, startPos) {
    if (radioAudioTimer) {
      clearTimeout(radioAudioTimer);
      radioAudioTimer = null;
    }
    if (!radioLoopActive) return;
    const pool = getRadioAudioPool();
    if (!pool) return;
    const activeEl = pool[currentDeck];
    const nextDeck = 1 - currentDeck;
    const nextEl = pool[nextDeck];
    const endTime =
      Number.isFinite(activeEl.duration) && activeEl.duration > 2.0
        ? activeEl.duration - RADIO_LOOP_TAIL_TRIM
        : RADIO_LOOP_END_FALLBACK;
    const delayMs = Math.max(200, (endTime - startPos - RADIO_CROSSFADE_SEC) * 1000);

    radioAudioTimer = setTimeout(() => {
      radioAudioTimer = null;
      if (!radioLoopActive) return;
      const targetVol = 0.48;
      const fromVol = activeEl.volume;
      nextEl.volume = 0;
      try {
        if (Math.abs(nextEl.currentTime - RADIO_LOOP_START) > 0.08) {
          nextEl.currentTime = RADIO_LOOP_START;
        }
      } catch (_) {}
      const p = nextEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      radioActiveDeck = nextDeck;

      if (radioFadeTimer) {
        clearInterval(radioFadeTimer);
        radioFadeTimer = null;
      }
      const fadeMs = RADIO_CROSSFADE_SEC * 1000;
      const startedAt = Date.now();
      radioFadeTimer = setInterval(() => {
        if (!radioLoopActive) {
          clearRadioFallbackTimers();
          return;
        }
        const t = Math.min(1, (Date.now() - startedAt) / fadeMs);
        const angle = t * Math.PI * 0.5;
        activeEl.volume = Math.max(0, fromVol * Math.cos(angle));
        nextEl.volume = Math.min(1, targetVol * Math.sin(angle));
        if (t >= 1) {
          clearInterval(radioFadeTimer);
          radioFadeTimer = null;
          try {
            activeEl.pause();
            activeEl.currentTime = RADIO_LOOP_START;
          } catch (_) {}
          activeEl.volume = targetVol;
        }
      }, 25);

      scheduleRadioFallbackCrossfade(nextDeck, RADIO_LOOP_START);
    }, delayMs);
  }

  function stopRadioSfx() {
    radioLoopActive = false;
    clearRadioFallbackTimers();
    if (activeRadioNode && audioCtx) {
      const { sources, gain } = activeRadioNode;
      activeRadioNode = null;
      const now = audioCtx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      } catch (_) {}
      sources.forEach((src) => {
        try {
          src.stop(now + 0.2);
        } catch (_) {}
      });
    }
    if (radioAudioPool) {
      radioAudioPool.forEach((el) => {
        try {
          el.pause();
          el.currentTime = 0;
        } catch (_) {}
      });
    }
  }

  function ensureAudio() {
    if (!appState.soundEnabled) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      try {
        audioCtx = new AudioContextClass({ latencyHint: 'interactive' });
      } catch (_) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (!swordBuffersLoading && audioCtx) {
      loadSwordBuffers(audioCtx);
    }
    if (!teleportBufferLoading && audioCtx) {
      loadTeleportBuffer(audioCtx);
    }
    if (!gunBufferLoading && !gunBuffer && !gunBufferFetchFailed && audioCtx) {
      loadGunBuffer(audioCtx);
    }
    if (!radioBufferLoading && audioCtx) {
      loadRadioBuffer(audioCtx);
    }
    if (!eyeShineBufferLoading && audioCtx) {
      loadEyeShineBuffer(audioCtx);
    }
    if (!eyeShineAudio && !eyeShineBuffer) {
      getEyeShineAudio();
    }
    if (!doorLockBufferLoading && !doorLockBuffer && audioCtx) {
      loadDoorLockBuffer(audioCtx);
    }
    if (!doorLockAudio && !doorLockBuffer) {
      getDoorLockAudio();
    }
    if (!teleportPool && !teleportBuffer) {
      getTeleportPool();
    }
    if (!radioAudioPool && !radioBuffer) {
      getRadioAudioPool();
    }
    if (!introBgmAudio) {
      getIntroBgmAudio();
    }
    return audioCtx;
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) {
      return noiseBuffer;
    }
    const sampleCount = Math.floor(ac.sampleRate * 0.55);
    const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function getMonsterGritCurve() {
    if (monsterGritCurve) return monsterGritCurve;
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i += 1) {
      const x = (i * 2) / samples - 1;
      // Asymmetric soft saturation for harsh, organic vocal-cord rasp
      const driven = x * 3.4 + 0.18 * x * x;
      curve[i] = Math.tanh(driven);
    }
    monsterGritCurve = curve;
    return curve;
  }

  function stopMonsterAttackSfx() {
    if (!activeMonsterAttack || !audioCtx) return;
    const { gain, nodes } = activeMonsterAttack;
    activeMonsterAttack = null;
    const now = audioCtx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.03);
    } catch (_) {}
    nodes.forEach((node) => {
      try {
        node.stop(now + 0.04);
      } catch (_) {}
    });
  }

  function playMonsterAttackSfx() {
    const ac = ensureAudio();
    if (!ac) return;

    stopMonsterAttackSfx();

    const buf = getNoiseBuffer(ac);
    const now = ac.currentTime;
    // Sinkron dengan animasi monster-attack (frame 11..16 @ 12fps = 500ms; hit frame 13-14 = 167-333ms)
    const step = monsterAttackCounter % 2;
    monsterAttackCounter = (step + 1) % 2;
    const pitch = (step === 0 ? 0.96 : 1.04) * (0.97 + Math.random() * 0.06);
    const nOff = Math.random() * 0.08;
    const nodes = [];

    const master = ac.createGain();
    master.gain.setValueAtTime(0.76, now);
    master.connect(ac.destination);

    // 1. Suara tenggorokan serak & geraman (wind-up 0-155ms -> raungan 155-310ms -> nafas sisa 310-465ms)
    const shaper = ac.createWaveShaper();
    shaper.curve = getMonsterGritCurve();
    const formant = ac.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.setValueAtTime(1.8, now);
    formant.frequency.setValueAtTime(240 * pitch, now);
    formant.frequency.exponentialRampToValueAtTime(420 * pitch, now + 0.145);
    formant.frequency.exponentialRampToValueAtTime(980 * pitch, now + 0.195);
    formant.frequency.exponentialRampToValueAtTime(520 * pitch, now + 0.305);
    formant.frequency.exponentialRampToValueAtTime(210 * pitch, now + 0.455);

    const vocalLp = ac.createBiquadFilter();
    vocalLp.type = 'lowpass';
    vocalLp.frequency.setValueAtTime(860 * pitch, now);
    vocalLp.frequency.exponentialRampToValueAtTime(1750 * pitch, now + 0.195);
    vocalLp.frequency.exponentialRampToValueAtTime(640 * pitch, now + 0.46);

    const vocalGain = ac.createGain();
    vocalGain.gain.setValueAtTime(0.001, now);
    vocalGain.gain.linearRampToValueAtTime(0.11, now + 0.055);
    vocalGain.gain.exponentialRampToValueAtTime(0.18, now + 0.145);
    vocalGain.gain.linearRampToValueAtTime(0.32, now + 0.185);
    vocalGain.gain.exponentialRampToValueAtTime(0.16, now + 0.3);
    vocalGain.gain.exponentialRampToValueAtTime(0.001, now + 0.465);

    const oscA = ac.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(74 * pitch, now);
    oscA.frequency.exponentialRampToValueAtTime(62 * pitch, now + 0.13);
    oscA.frequency.exponentialRampToValueAtTime(126 * pitch, now + 0.185);
    oscA.frequency.exponentialRampToValueAtTime(86 * pitch, now + 0.29);
    oscA.frequency.exponentialRampToValueAtTime(52 * pitch, now + 0.46);

    const oscB = ac.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(111 * pitch, now);
    oscB.frequency.exponentialRampToValueAtTime(93 * pitch, now + 0.13);
    oscB.frequency.exponentialRampToValueAtTime(188 * pitch, now + 0.185);
    oscB.frequency.exponentialRampToValueAtTime(124 * pitch, now + 0.29);
    oscB.frequency.exponentialRampToValueAtTime(76 * pitch, now + 0.46);

    // Vibrato kasar (FM flutter) agar terdengar seperti pita suara monster asli
    const flutter = ac.createOscillator();
    flutter.type = 'sine';
    flutter.frequency.setValueAtTime(32, now);
    flutter.frequency.linearRampToValueAtTime(42, now + 0.19);
    flutter.frequency.linearRampToValueAtTime(24, now + 0.46);
    const flutterDepth = ac.createGain();
    flutterDepth.gain.setValueAtTime(10 * pitch, now);
    flutterDepth.gain.linearRampToValueAtTime(24 * pitch, now + 0.185);
    flutterDepth.gain.linearRampToValueAtTime(9 * pitch, now + 0.45);
    flutter.connect(flutterDepth);
    flutterDepth.connect(oscA.frequency);
    flutterDepth.connect(oscB.frequency);

    const oscBGain = ac.createGain();
    oscBGain.gain.value = 0.65;
    oscA.connect(shaper);
    oscB.connect(oscBGain);
    oscBGain.connect(shaper);
    shaper.connect(formant);
    formant.connect(vocalLp);
    vocalLp.connect(vocalGain);
    vocalGain.connect(master);

    oscA.start(now);
    oscB.start(now);
    flutter.start(now);
    oscA.stop(now + 0.47);
    oscB.stop(now + 0.47);
    flutter.stop(now + 0.47);
    nodes.push(oscA, oscB, flutter);

    // 2. Tarikan nafas berat saat ancang-ancang (Frame 11-12: 0-165ms)
    const inhaleSrc = ac.createBufferSource();
    inhaleSrc.buffer = buf;
    const inhaleBp = ac.createBiquadFilter();
    inhaleBp.type = 'bandpass';
    inhaleBp.Q.setValueAtTime(0.9, now);
    inhaleBp.frequency.setValueAtTime(260 * pitch, now);
    inhaleBp.frequency.exponentialRampToValueAtTime(740 * pitch, now + 0.155);
    const inhaleGain = ac.createGain();
    inhaleGain.gain.setValueAtTime(0.001, now);
    inhaleGain.gain.linearRampToValueAtTime(0.11, now + 0.085);
    inhaleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    inhaleSrc.connect(inhaleBp);
    inhaleBp.connect(inhaleGain);
    inhaleGain.connect(master);
    inhaleSrc.start(now, nOff, 0.175);
    nodes.push(inhaleSrc);

    // 3. Hentakan sub-bass tepat di ketukan serangan (Frame 13: ~162ms)
    const subOsc = ac.createOscillator();
    subOsc.type = 'sine';
    const subStart = now + 0.155;
    subOsc.frequency.setValueAtTime(102 * pitch, subStart);
    subOsc.frequency.exponentialRampToValueAtTime(34 * pitch, subStart + 0.145);
    const subGain = ac.createGain();
    subGain.gain.setValueAtTime(0.001, subStart);
    subGain.gain.linearRampToValueAtTime(0.28, subStart + 0.014);
    subGain.gain.exponentialRampToValueAtTime(0.001, subStart + 0.16);
    subOsc.connect(subGain);
    subGain.connect(master);
    subOsc.start(subStart);
    subOsc.stop(subStart + 0.165);
    nodes.push(subOsc);

    // 4. Koyakan udara / ayunan cakar berat (puncak ~180ms tepat di Frame 13-14)
    const swipeStart = now + 0.135;
    const swipeSrc = ac.createBufferSource();
    swipeSrc.buffer = buf;
    const swipeBp = ac.createBiquadFilter();
    swipeBp.type = 'bandpass';
    swipeBp.Q.setValueAtTime(1.2, swipeStart);
    swipeBp.Q.linearRampToValueAtTime(2.0, swipeStart + 0.048);
    swipeBp.Q.linearRampToValueAtTime(1.1, swipeStart + 0.19);
    swipeBp.frequency.setValueAtTime(420 * pitch, swipeStart);
    swipeBp.frequency.exponentialRampToValueAtTime(2350 * pitch, swipeStart + 0.05);
    swipeBp.frequency.exponentialRampToValueAtTime(480 * pitch, swipeStart + 0.2);
    const swipeGain = ac.createGain();
    swipeGain.gain.setValueAtTime(0.001, swipeStart);
    swipeGain.gain.exponentialRampToValueAtTime(0.32, swipeStart + 0.046);
    swipeGain.gain.exponentialRampToValueAtTime(0.11, swipeStart + 0.115);
    swipeGain.gain.exponentialRampToValueAtTime(0.001, swipeStart + 0.21);
    swipeSrc.connect(swipeBp);
    swipeBp.connect(swipeGain);
    swipeGain.connect(master);
    swipeSrc.start(swipeStart, (nOff + 0.12) % 0.25, 0.215);
    nodes.push(swipeSrc);

    // 5. Desisan tajam cakar merobek udara (Frame 13-14: 156-282ms)
    const clawStart = now + 0.156;
    const clawSrc = ac.createBufferSource();
    clawSrc.buffer = buf;
    const clawHp = ac.createBiquadFilter();
    clawHp.type = 'highpass';
    clawHp.frequency.setValueAtTime(2300 * pitch, clawStart);
    const clawBp = ac.createBiquadFilter();
    clawBp.type = 'bandpass';
    clawBp.Q.setValueAtTime(3.1, clawStart);
    clawBp.frequency.setValueAtTime(3100 * pitch, clawStart);
    clawBp.frequency.exponentialRampToValueAtTime(5500 * pitch, clawStart + 0.036);
    clawBp.frequency.exponentialRampToValueAtTime(2050 * pitch, clawStart + 0.12);
    const clawGain = ac.createGain();
    clawGain.gain.setValueAtTime(0.001, clawStart);
    clawGain.gain.exponentialRampToValueAtTime(0.16, clawStart + 0.03);
    clawGain.gain.exponentialRampToValueAtTime(0.001, clawStart + 0.128);
    clawSrc.connect(clawHp);
    clawHp.connect(clawBp);
    clawBp.connect(clawGain);
    clawGain.connect(master);
    clawSrc.start(clawStart, (nOff + 0.22) % 0.3, 0.132);
    nodes.push(clawSrc);

    // 6. Hembusan nafas serak penutup (Frame 15-16: 290-465ms)
    const exhaleStart = now + 0.29;
    const exhaleSrc = ac.createBufferSource();
    exhaleSrc.buffer = buf;
    const exhaleLp = ac.createBiquadFilter();
    exhaleLp.type = 'lowpass';
    exhaleLp.frequency.setValueAtTime(920 * pitch, exhaleStart);
    exhaleLp.frequency.exponentialRampToValueAtTime(280 * pitch, exhaleStart + 0.17);
    const exhaleGain = ac.createGain();
    exhaleGain.gain.setValueAtTime(0.001, exhaleStart);
    exhaleGain.gain.linearRampToValueAtTime(0.09, exhaleStart + 0.025);
    exhaleGain.gain.exponentialRampToValueAtTime(0.001, exhaleStart + 0.175);
    exhaleSrc.connect(exhaleLp);
    exhaleLp.connect(exhaleGain);
    exhaleGain.connect(master);
    exhaleSrc.start(exhaleStart, (nOff + 0.31) % 0.34, 0.18);
    nodes.push(exhaleSrc);

    const handle = { gain: master, nodes };
    activeMonsterAttack = handle;
    oscA.onended = () => {
      if (activeMonsterAttack === handle) activeMonsterAttack = null;
    };
  }

  function playMonsterImpactSfx() {
    const ac = ensureAudio();
    if (!ac) return;

    const buf = getNoiseBuffer(ac);
    const now = ac.currentTime;
    const pitch = 0.94 + Math.random() * 0.12;

    // 1. Dentuman daging & tulang saat cakar mengenai pemain
    const thud = ac.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(118 * pitch, now);
    thud.frequency.exponentialRampToValueAtTime(34 * pitch, now + 0.14);
    const thudGain = ac.createGain();
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.155);
    thud.connect(thudGain);
    thudGain.connect(ac.destination);
    thud.start(now);
    thud.stop(now + 0.16);

    // 2. Retakan / hantaman awal sangat tajam (0-38ms)
    const crackSrc = ac.createBufferSource();
    crackSrc.buffer = buf;
    const crackBp = ac.createBiquadFilter();
    crackBp.type = 'bandpass';
    crackBp.Q.setValueAtTime(1.5, now);
    crackBp.frequency.setValueAtTime(1850 * pitch, now);
    crackBp.frequency.exponentialRampToValueAtTime(620 * pitch, now + 0.045);
    const crackGain = ac.createGain();
    crackGain.gain.setValueAtTime(0.18, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    crackSrc.connect(crackBp);
    crackBp.connect(crackGain);
    crackGain.connect(ac.destination);
    crackSrc.start(now, Math.random() * 0.1, 0.058);

    // 3. Robekan berat singkat (0-185ms)
    const tearSrc = ac.createBufferSource();
    tearSrc.buffer = buf;
    const tearBp = ac.createBiquadFilter();
    tearBp.type = 'bandpass';
    tearBp.Q.setValueAtTime(1.1, now);
    tearBp.frequency.setValueAtTime(520 * pitch, now);
    tearBp.frequency.exponentialRampToValueAtTime(1320 * pitch, now + 0.04);
    tearBp.frequency.exponentialRampToValueAtTime(290 * pitch, now + 0.175);
    const tearGain = ac.createGain();
    tearGain.gain.setValueAtTime(0.001, now);
    tearGain.gain.linearRampToValueAtTime(0.17, now + 0.016);
    tearGain.gain.exponentialRampToValueAtTime(0.001, now + 0.185);
    tearSrc.connect(tearBp);
    tearBp.connect(tearGain);
    tearGain.connect(ac.destination);
    tearSrc.start(now, 0.14 + Math.random() * 0.08, 0.19);
  }

  function playTone(freq, duration, type = 'square', gainValue = 0.06, slideTo = null) {
    const ac = ensureAudio();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    osc.stop(now + duration);
  }


  function playNoiseBurst(duration = 0.06, gainValue = 0.06, centerFreq = 1400) {
    const ac = ensureAudio();
    if (!ac) return;

    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = centerFreq;
    filter.Q.value = 0.8;

    const gain = ac.createGain();
    const now = ac.currentTime;
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now, 0, duration);
  }

  function sliceAudioBufferTight(ac, srcBuf, offsetSec, durSec, threshold = 0.03) {
    const sr = srcBuf.sampleRate;
    const rawStart = Math.max(0, Math.floor(offsetSec * sr));
    const rawEnd = Math.min(srcBuf.length, Math.floor((offsetSec + durSec) * sr));
    if (rawEnd <= rawStart + 64) return null;
    // Pangkas keheningan awal agar transien tembakan/kokang langsung berbunyi di 0ms
    const ch0 = srcBuf.getChannelData(0);
    let trimStart = rawStart;
    const scanLimit = Math.min(rawEnd, rawStart + Math.floor(0.2 * sr));
    for (let i = rawStart; i < scanLimit; i += 1) {
      if (Math.abs(ch0[i]) >= threshold) {
        trimStart = Math.max(rawStart, i - Math.floor(0.002 * sr));
        break;
      }
    }
    const len = rawEnd - trimStart;
    if (len <= 64) return null;
    const out = ac.createBuffer(srcBuf.numberOfChannels, len, sr);
    for (let ch = 0; ch < srcBuf.numberOfChannels; ch += 1) {
      out.getChannelData(ch).set(srcBuf.getChannelData(ch).subarray(trimStart, rawEnd));
    }
    return out;
  }

  function loadGunBuffer(ac) {
    if (gunBuffer || gunBufferLoading || gunBufferFetchFailed) return;
    if (!ac || typeof fetch !== 'function') return;
    gunBufferLoading = true;
    fetch(GUN_SFX_PATH)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ac.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) {
          gunBuffer = decoded;
          gunDrawBuffer = sliceAudioBufferTight(ac, decoded, GUN_DRAW_CLIP.offset, GUN_DRAW_CLIP.dur, 0.02);
          gunShootBuffer = sliceAudioBufferTight(ac, decoded, GUN_SHOOT_CLIP.offset, GUN_SHOOT_CLIP.dur, 0.04);
        } else {
          gunBufferFetchFailed = true;
        }
      })
      .catch(() => {
        gunBufferFetchFailed = true;
      })
      .finally(() => {
        gunBufferLoading = false;
      });
  }

  function makeGunAudioPool(offset, size) {
    const pool = Array.from({ length: size }, () => {
      const audio = new Audio(GUN_SFX_PATH);
      audio.preload = 'auto';
      audio.addEventListener(
        'loadedmetadata',
        () => {
          try {
            audio.currentTime = offset;
          } catch (_) {}
        },
        { once: true },
      );
      return audio;
    });
    return { pool, timers: new Array(size).fill(null) };
  }

  function playGunClip(clip, volume = 0.72, pitchJitter = 0) {
    const ac = ensureAudio();
    if (ac && !gunBuffer && !gunBufferFetchFailed) {
      loadGunBuffer(ac);
    }
    const isShoot = clip === GUN_SHOOT_CLIP;
    const baseRate = clip.rate || 1;
    const slicedBuf = isShoot ? gunShootBuffer : gunDrawBuffer;
    if (ac && (slicedBuf || gunBuffer)) {
      if (ac.state === 'suspended') {
        ac.resume().catch(() => {});
      }
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = slicedBuf || gunBuffer;
      const rate = pitchJitter > 0 ? baseRate * (1 + (Math.random() * 2 - 1) * pitchJitter) : baseRate;
      src.playbackRate.setValueAtTime(rate, now);
      const gain = ac.createGain();
      const peak = Math.min(1, volume);
      const safeDur = slicedBuf
        ? slicedBuf.duration
        : Math.max(0.05, Math.min(clip.dur, gunBuffer.duration - clip.offset));
      const realDur = safeDur / rate;
      const fadeOutSec = Math.min(realDur * 0.6, clip.fadeOut || 0.045);
      const fadeOutStart = Math.max(0.01, realDur - fadeOutSec);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.setValueAtTime(peak, now + fadeOutStart);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + realDur);
      src.connect(gain);
      gain.connect(ac.destination);
      if (slicedBuf) {
        src.start(now);
      } else {
        src.start(now, clip.offset, safeDur);
      }
      return;
    }
    if (typeof Audio !== 'function') return;
    if (isShoot) {
      if (!gunShootPool) {
        const created = makeGunAudioPool(clip.offset, GUN_POOL_SIZE);
        gunShootPool = created.pool;
        gunShootPoolTimers = created.timers;
      }
    } else if (!gunDrawPool) {
      const created = makeGunAudioPool(clip.offset, 2);
      gunDrawPool = created.pool;
      gunDrawPoolTimers = created.timers;
    }
    const pool = isShoot ? gunShootPool : gunDrawPool;
    const timers = isShoot ? gunShootPoolTimers : gunDrawPoolTimers;
    const idx = (isShoot ? gunShootPoolCursor++ : gunDrawPoolCursor++) % pool.length;
    const sfx = pool[idx];
    if (timers[idx]) {
      clearTimeout(timers[idx]);
      timers[idx] = null;
    }
    sfx.volume = Math.min(1, volume);
    sfx.playbackRate = baseRate;
    if (Math.abs(sfx.currentTime - clip.offset) > 0.03) {
      try {
        sfx.currentTime = clip.offset;
      } catch (_) {}
    }
    const p = sfx.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    timers[idx] = setTimeout(() => {
      sfx.pause();
      try {
        sfx.currentTime = clip.offset;
      } catch (_) {}
      timers[idx] = null;
    }, Math.ceil((clip.dur / baseRate) * 1000));
  }

  function playKnifeSlashSfx() {
    const ac = ensureAudio();
    if (!ac) return;

    const buf = getNoiseBuffer(ac);
    const now = ac.currentTime;
    // Variasi halus kiri/kanan agar ayunan beruntun terdengar natural namun tetap tepat ketukan
    const step = knifeSlashCounter % 2;
    knifeSlashCounter = (step + 1) % 2;
    const pitchScale = (step === 0 ? 1.0 : 1.08) * (0.97 + Math.random() * 0.06);
    const noiseOffset = Math.random() * 0.1;

    // 1. Sentakan pergelangan/lengan tepat di awal tap (Frame 4: 0–55ms)
    const snapSrc = ac.createBufferSource();
    snapSrc.buffer = buf;
    const snapFilter = ac.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(980 * pitchScale, now);
    snapFilter.frequency.exponentialRampToValueAtTime(420 * pitchScale, now + 0.045);
    snapFilter.Q.setValueAtTime(1.1, now);
    const snapGain = ac.createGain();
    snapGain.gain.setValueAtTime(0.001, now);
    snapGain.gain.linearRampToValueAtTime(0.075, now + 0.006);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ac.destination);
    snapSrc.start(now, noiseOffset, 0.058);

    // 2. Desiran angin bilah utama (puncak di Frame 5 ~60ms, selesai sebelum animasi 222ms)
    const whooshSrc = ac.createBufferSource();
    whooshSrc.buffer = buf;
    const whooshFilter = ac.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.Q.setValueAtTime(1.3, now);
    whooshFilter.Q.linearRampToValueAtTime(2.5, now + 0.06);
    whooshFilter.Q.linearRampToValueAtTime(1.4, now + 0.195);
    whooshFilter.frequency.setValueAtTime(760 * pitchScale, now);
    whooshFilter.frequency.exponentialRampToValueAtTime(3400 * pitchScale, now + 0.058);
    whooshFilter.frequency.exponentialRampToValueAtTime(1950 * pitchScale, now + 0.115);
    whooshFilter.frequency.exponentialRampToValueAtTime(520 * pitchScale, now + 0.205);
    const whooshGain = ac.createGain();
    whooshGain.gain.setValueAtTime(0.001, now);
    whooshGain.gain.exponentialRampToValueAtTime(0.22, now + 0.056);
    whooshGain.gain.exponentialRampToValueAtTime(0.09, now + 0.105);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.208);
    whooshSrc.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(ac.destination);
    whooshSrc.start(now, (noiseOffset + 0.06) % 0.12, 0.215);

    // 3. Desisan tajam sisi baja tipis membelah udara tepat saat puncak tebasan (Frame 5–6)
    const edgeSrc = ac.createBufferSource();
    edgeSrc.buffer = buf;
    const edgeHp = ac.createBiquadFilter();
    edgeHp.type = 'highpass';
    edgeHp.frequency.setValueAtTime(3600 * pitchScale, now + 0.014);
    const edgeBp = ac.createBiquadFilter();
    edgeBp.type = 'bandpass';
    edgeBp.Q.setValueAtTime(3.0, now + 0.014);
    edgeBp.frequency.setValueAtTime(4200 * pitchScale, now + 0.014);
    edgeBp.frequency.exponentialRampToValueAtTime(6800 * pitchScale, now + 0.062);
    edgeBp.frequency.exponentialRampToValueAtTime(2900 * pitchScale, now + 0.155);
    const edgeGain = ac.createGain();
    edgeGain.gain.setValueAtTime(0.001, now + 0.014);
    edgeGain.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
    edgeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.165);
    edgeSrc.connect(edgeHp);
    edgeHp.connect(edgeBp);
    edgeBp.connect(edgeGain);
    edgeGain.connect(ac.destination);
    edgeSrc.start(now + 0.014, (noiseOffset + 0.03) % 0.12, 0.155);
  }

  function playRadioSfx(option) {
    stopRadioSfx();
    const loop = Boolean(option && option.loop);
    radioLoopActive = loop;
    const ac = ensureAudio();
    if (ac && radioBuffer) {
      const now = ac.currentTime;
      const dur = radioBuffer.duration;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.62, now + 0.02);
      gain.connect(ac.destination);

      if (loop && radioLoopData) {
        const introSrc = ac.createBufferSource();
        introSrc.buffer = radioBuffer;
        introSrc.connect(gain);

        const loopSrc = ac.createBufferSource();
        loopSrc.buffer = radioLoopData.loopBuffer;
        loopSrc.loop = true;
        loopSrc.connect(gain);

        gain.gain.setValueAtTime(0.62, now + 0.7);
        gain.gain.linearRampToValueAtTime(0.45, now + 1.4);

        const entry = { sources: [introSrc, loopSrc], gain };
        activeRadioNode = entry;
        introSrc.start(now, 0, radioLoopData.introEndSec);
        loopSrc.start(now + radioLoopData.introEndSec);
        return;
      }

      const src = ac.createBufferSource();
      src.buffer = radioBuffer;
      if (dur > 0.6) {
        gain.gain.setValueAtTime(0.62, now + dur - 0.55);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      }
      src.connect(gain);
      const entry = { sources: [src], gain };
      activeRadioNode = entry;
      src.onended = () => {
        if (activeRadioNode === entry) {
          activeRadioNode = null;
          radioLoopActive = false;
        }
      };
      src.start(now);
      return;
    }

    const pool = getRadioAudioPool();
    if (!pool) return;
    radioActiveDeck = 0;
    const sfx = pool[0];
    const standby = pool[1];
    sfx.volume = loop ? 0.56 : 0.65;
    standby.volume = 0;
    try {
      sfx.currentTime = 0;
      standby.pause();
      standby.currentTime = RADIO_LOOP_START;
    } catch (_) {}
    const playPromise = sfx.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
    if (loop) {
      scheduleRadioFallbackCrossfade(0, 0);
    }
  }

  function playSfx(kind, option) {
    if (!appState.soundEnabled) return;
    if (kind === 'shoot') {
      playGunClip(GUN_SHOOT_CLIP, 0.78, 0.03);
    } else if (kind === 'slash') {
      playKnifeSlashSfx();
    } else if (kind === 'punch') {
      // Hantaman berat: dentuman bass + ledakan angin cepat
      playNoiseBurst(0.085, 0.085, 1150);
      playTone(125, 0.11, 'sine', 0.095, 40);
      playTone(240, 0.06, 'sawtooth', 0.045, 70);
    } else if (kind === 'switch-unarmed') {
      playTone(280, 0.05, 'triangle', 0.035, 160);
    } else if (kind === 'switch-knife') {
      playTone(620, 0.06, 'triangle', 0.04, 1180);
    } else if (kind === 'switch-pistol') {
      playGunClip(GUN_DRAW_CLIP, 0.58, 0.02);
    } else if (kind === 'jump') {
      playTone(250, 0.11, 'square', 0.045, 520);
    } else if (kind === 'armor-break') {
      // Suara armor retak & luruh menjadi debu yang berterbangan
      playNoiseBurst(0.22, 0.085, 1600);
      playNoiseBurst(0.45, 0.06, 680);
      playTone(220, 0.28, 'triangle', 0.06, 72);
    } else if (kind === 'mantra-peel') {
      // Suara mantra dukun retak & terkelupas menjadi debu halus di udara
      playNoiseBurst(0.18, 0.055, 2200);
      playNoiseBurst(0.65, 0.07, 920);
      playNoiseBurst(0.85, 0.045, 420);
      playTone(340, 0.36, 'sine', 0.04, 110);
      playTone(158, 0.58, 'triangle', 0.055, 58);
    } else if (kind === 'transform') {
      playTransformSfx();
    } else if (kind === 'eye-shine') {
      playEyeShineSfx(option);
    } else if (kind === 'teleport') {
      playTeleportSfx();
    } else if (kind === 'dodge') {
      playDodgeSfx();
    } else if (kind === 'knight-slash') {
      playKnightSlashSfx(option);
    } else if (kind === 'monster-attack') {
      playMonsterAttackSfx();
    } else if (kind === 'monster-hit') {
      playNoiseBurst(0.06, 0.065, 950);
      playTone(150, 0.07, 'square', 0.045, 70);
    } else if (kind === 'player-hurt') {
      playMonsterImpactSfx();
    } else if (kind === 'block') {
      playNoiseBurst(0.07, 0.075, 1900);
      playTone(320, 0.08, 'triangle', 0.06, 120);
      playTone(880, 0.05, 'sine', 0.035, 420);
    } else if (kind === 'parry') {
      playParrySfx(false, typeof option === 'number' ? option : undefined);
    } else if (kind === 'perfect-parry') {
      playParrySfx(true, typeof option === 'number' ? option : undefined);
    } else if (kind === 'sword-clash') {
      playParrySfx(true, typeof option === 'number' ? option : undefined);
    } else if (kind === 'monster-death') {
      stopMonsterAttackSfx();
      playNoiseBurst(0.24, 0.1, 480);
      playTone(110, 0.28, 'sawtooth', 0.075, 38);
    } else if (kind === 'radio') {
      playRadioSfx(option);
    } else if (kind === 'door') {
      playNoiseBurst(0.11, 0.045, 720);
      playTone(150, 0.12, 'triangle', 0.04, 82);
    } else if (kind === 'door-lock') {
      playDoorLockSfx();
    }
  }


  PG.audio = {
    ensureAudio,
    playTone,
    playNoiseBurst,
    playSfx,
    stopRadioSfx,
    playIntroBgm,
    fadeIntroBgm,
    stopIntroBgm,
  };
})();
