(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  const COMIC_SRC = 'assets/cutscenes/begal-comic.jpg';
  const IMG_W = 1500;
  const IMG_H = 2000;
  const EXIT_MS = 420;

  // Tiap panel dipotong langsung dari 1 gambar komik (1500x2000) dengan polygon presisi
  // agar efek pop-out rambut & balon dialog tetap utuh tanpa tepi putih.
  const BEGAL_SCENES = [
    {
      id: 'standoff',
      duration: 2900,
      anim: 'wide-push',
      accent: 'rgba(130, 170, 255, 0.34)',
      pts: [
        [76, 76],
        [1424, 76],
        [1424, 508],
        [76, 508],
      ],
      sfx: 'standoff',
    },
    {
      id: 'threat',
      duration: 2450,
      anim: 'slam-left',
      accent: 'rgba(255, 130, 36, 0.48)',
      pts: [
        [76, 596],
        [346, 584],
        [362, 530],
        [588, 524],
        [600, 568],
        [614, 522],
        [792, 522],
        [806, 562],
        [938, 558],
        [848, 926],
        [76, 1008],
      ],
      sfx: 'impact-low',
    },
    {
      id: 'fear',
      duration: 2250,
      anim: 'cut-right',
      accent: 'rgba(255, 168, 76, 0.38)',
      pts: [
        [972, 620],
        [1012, 616],
        [1028, 574],
        [1188, 572],
        [1222, 582],
        [1424, 564],
        [1424, 932],
        [872, 980],
      ],
      sfx: 'tension-tick',
    },
    {
      id: 'approach',
      duration: 3300,
      anim: 'fog-approach',
      accent: 'rgba(155, 185, 225, 0.38)',
      pts: [
        [130, 1036],
        [1370, 968],
        [1370, 1346],
        [1120, 1334],
        [940, 1322],
        [130, 1298],
      ],
      sfx: 'footsteps',
    },
    {
      id: 'shock',
      duration: 2250,
      anim: 'snap-left',
      accent: 'rgba(255, 118, 32, 0.45)',
      pts: [
        [76, 1308],
        [748, 1352],
        [660, 1628],
        [76, 1696],
      ],
      sfx: 'impact-sharp',
    },
    {
      id: 'redeyes',
      duration: 3500,
      anim: 'crimson-climax',
      accent: 'rgba(255, 26, 48, 0.62)',
      pts: [
        [748, 1452],
        [832, 1442],
        [866, 1356],
        [1045, 1328],
        [1195, 1338],
        [1294, 1388],
        [1496, 1370],
        [1496, 1996],
        [242, 1996],
        [242, 1708],
        [688, 1658],
      ],
      sfx: 'climax-boom',
      redEyeFlare: true,
    },
  ];

  // Precompute bounding box & CSS polygon string once
  const PREPARED_SCENES = BEGAL_SCENES.map((scene) => {
    let minX = IMG_W;
    let maxX = 0;
    let minY = IMG_H;
    let maxY = 0;
    for (let i = 0; i < scene.pts.length; i += 1) {
      const [x, y] = scene.pts[i];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const bw = maxX - minX;
    const bh = maxY - minY;
    const poly = scene.pts
      .map(([x, y]) => `${(((x - minX) / bw) * 100).toFixed(2)}% ${(((y - minY) / bh) * 100).toFixed(2)}%`)
      .join(', ');
    return {
      ...scene,
      minX,
      minY,
      bw,
      bh,
      aspect: bw / bh,
      clipPolygon: `polygon(${poly})`,
      imgWidthPct: (IMG_W / bw) * 100,
      imgHeightPct: (IMG_H / bh) * 100,
      imgLeftPct: (-minX / bw) * 100,
      imgTopPct: (-minY / bh) * 100,
    };
  });

  // Preload comic image so first cutscene opens instantly without flicker
  const preloadedImg = new Image();
  preloadedImg.src = COMIC_SRC;

  let active = false;
  let exiting = false;
  let sceneIndex = -1;
  let autoTimer = null;
  let exitTimer = null;
  let sfxTimers = [];
  let onCompleteCb = null;

  let rootEl = null;
  let stageEl = null;
  let panelFrameEl = null;
  let panelClipEl = null;
  let panelImgEl = null;
  let eyeFlareEl = null;
  let flashEl = null;
  let pipsEl = null;
  let skipBtnEl = null;
  let boundEvents = false;

  function clearTimers() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
    if (exitTimer) {
      clearTimeout(exitTimer);
      exitTimer = null;
    }
    for (let i = 0; i < sfxTimers.length; i += 1) {
      clearTimeout(sfxTimers[i]);
    }
    sfxTimers = [];
  }

  function playCue(sfx) {
    const audio = PG.audio;
    if (!audio) return;
    if (sfx === 'standoff') {
      audio.playTone(92, 0.75, 'triangle', 0.045, 58);
      audio.playNoiseBurst(0.28, 0.03, 520);
    } else if (sfx === 'impact-low') {
      audio.playTone(125, 0.24, 'sawtooth', 0.075, 42);
      audio.playNoiseBurst(0.14, 0.065, 920);
    } else if (sfx === 'tension-tick') {
      audio.playTone(210, 0.16, 'triangle', 0.04, 150);
    } else if (sfx === 'footsteps') {
      const step = (delay, freq) => {
        const id = setTimeout(() => {
          if (!active || exiting) return;
          audio.playNoiseBurst(0.055, 0.055, freq);
          audio.playTone(115, 0.075, 'sine', 0.04, 55);
        }, delay);
        sfxTimers.push(id);
      };
      step(420, 680);
      step(1150, 740);
      step(1900, 660);
    } else if (sfx === 'impact-sharp') {
      audio.playTone(185, 0.22, 'sawtooth', 0.07, 48);
      audio.playNoiseBurst(0.13, 0.08, 1380);
    } else if (sfx === 'climax-boom') {
      audio.playTone(86, 0.9, 'sawtooth', 0.09, 28);
      audio.playTone(54, 1.15, 'triangle', 0.095, 24);
      audio.playNoiseBurst(0.32, 0.085, 480);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playTone(440, 0.48, 'sawtooth', 0.028, 110);
      }, 120);
      sfxTimers.push(id);
    }
  }

  function ensureElements() {
    if (rootEl && boundEvents) return true;
    rootEl = document.getElementById('begal-cutscene');
    if (!rootEl) return false;
    stageEl = rootEl.querySelector('.comic-cutscene__stage');
    panelFrameEl = rootEl.querySelector('.comic-panel-frame');
    panelClipEl = rootEl.querySelector('.comic-panel-clip');
    panelImgEl = rootEl.querySelector('.comic-panel-img');
    eyeFlareEl = rootEl.querySelector('.comic-eye-flare');
    flashEl = rootEl.querySelector('.comic-cutscene__flash');
    pipsEl = rootEl.querySelector('.comic-cutscene__pips');
    skipBtnEl = rootEl.querySelector('#cutscene-skip-btn');

    if (pipsEl && pipsEl.children.length !== PREPARED_SCENES.length) {
      pipsEl.innerHTML = PREPARED_SCENES.map(
        (_, idx) => `<span class="comic-cutscene__pip" data-idx="${idx}"></span>`,
      ).join('');
    }

    if (!boundEvents) {
      boundEvents = true;
      rootEl.addEventListener('click', (event) => {
        if (!active || exiting) return;
        if (event.target && event.target.closest('#cutscene-skip-btn')) {
          return;
        }
        advance();
      });
      if (skipBtnEl) {
        skipBtnEl.addEventListener('click', (event) => {
          event.stopPropagation();
          skip();
        });
      }
    }
    return true;
  }

  function updatePips(idx) {
    if (!pipsEl) return;
    const children = pipsEl.children;
    for (let i = 0; i < children.length; i += 1) {
      const pip = children[i];
      pip.classList.toggle('is-done', i < idx);
      pip.classList.toggle('is-active', i === idx);
    }
  }

  function triggerFlash(isCrimson) {
    if (!flashEl) return;
    flashEl.classList.remove('is-white', 'is-crimson');
    void flashEl.offsetWidth;
    flashEl.classList.add(isCrimson ? 'is-crimson' : 'is-white');
  }

  function showScene(idx) {
    if (!active || exiting) return;
    const scene = PREPARED_SCENES[idx];
    if (!scene) {
      finishCutscene();
      return;
    }
    sceneIndex = idx;
    clearTimers();

    if (panelImgEl.getAttribute('src') !== COMIC_SRC) {
      panelImgEl.setAttribute('src', COMIC_SRC);
    }

    rootEl.style.setProperty('--scene-accent', scene.accent);
    rootEl.dataset.scene = scene.id;

    panelFrameEl.style.setProperty('--panel-aspect', scene.aspect.toFixed(4));
    panelClipEl.style.clipPath = scene.clipPolygon;
    panelClipEl.style.webkitClipPath = scene.clipPolygon;
    panelImgEl.style.width = `${scene.imgWidthPct.toFixed(3)}%`;
    panelImgEl.style.height = `${scene.imgHeightPct.toFixed(3)}%`;
    panelImgEl.style.left = `${scene.imgLeftPct.toFixed(3)}%`;
    panelImgEl.style.top = `${scene.imgTopPct.toFixed(3)}%`;

    // Reset & restart CSS animation cleanly
    stageEl.className = 'comic-cutscene__stage';
    panelFrameEl.className = 'comic-panel-frame';
    void panelFrameEl.offsetWidth;
    stageEl.classList.add(`is-${scene.anim}`);
    panelFrameEl.classList.add(`anim-${scene.anim}`);
    panelFrameEl.style.setProperty('--scene-dur', `${scene.duration}ms`);

    if (eyeFlareEl) {
      eyeFlareEl.hidden = !scene.redEyeFlare;
    }
    if (scene.redEyeFlare) {
      triggerFlash(true);
    } else if (idx === 1 || idx === 4) {
      triggerFlash(false);
    }

    updatePips(idx);
    playCue(scene.sfx);

    autoTimer = setTimeout(() => {
      if (!active || exiting) return;
      if (sceneIndex < PREPARED_SCENES.length - 1) {
        showScene(sceneIndex + 1);
      } else {
        finishCutscene();
      }
    }, scene.duration);
  }

  function finishCutscene() {
    if (!active || exiting) return;
    exiting = true;
    clearTimers();
    if (rootEl) {
      rootEl.classList.add('is-exiting');
      rootEl.classList.remove('is-open');
    }
    const cb = onCompleteCb;
    onCompleteCb = null;
    exitTimer = setTimeout(() => {
      active = false;
      exiting = false;
      sceneIndex = -1;
      if (rootEl) {
        rootEl.hidden = true;
        rootEl.classList.remove('is-exiting', 'is-open');
        delete rootEl.dataset.scene;
      }
      if (eyeFlareEl) eyeFlareEl.hidden = true;
      if (typeof cb === 'function') cb();
    }, EXIT_MS);
  }

  function playBegalCutscene(onComplete) {
    if (active) return false;
    if (!ensureElements()) {
      if (typeof onComplete === 'function') onComplete();
      return false;
    }
    if (PG.audio && PG.audio.ensureAudio) PG.audio.ensureAudio();
    if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();

    active = true;
    exiting = false;
    onCompleteCb = onComplete || null;

    rootEl.hidden = false;
    rootEl.classList.remove('is-exiting');
    void rootEl.offsetWidth;
    rootEl.classList.add('is-open');

    showScene(0);
    return true;
  }

  function advance() {
    if (!active || exiting) return;
    if (sceneIndex < PREPARED_SCENES.length - 1) {
      showScene(sceneIndex + 1);
    } else {
      finishCutscene();
    }
  }

  function skip() {
    if (!active || exiting) return;
    finishCutscene();
  }

  function reset() {
    clearTimers();
    active = false;
    exiting = false;
    sceneIndex = -1;
    onCompleteCb = null;
    if (rootEl) {
      rootEl.hidden = true;
      rootEl.classList.remove('is-open', 'is-exiting');
      delete rootEl.dataset.scene;
    }
    if (eyeFlareEl) eyeFlareEl.hidden = true;
  }

  function isActive() {
    return active;
  }

  PG.cutscene = {
    isActive,
    playBegalCutscene,
    advance,
    skip,
    reset,
  };
})();
