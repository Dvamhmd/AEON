(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  const BEGAL_COMIC_SRC = 'assets/cutscenes/begal-comic.jpg';
  const BEGAL_IMG_W = 1500;
  const BEGAL_IMG_H = 2000;
  const KOSAN_COMIC_SRC = 'assets/cutscenes/kosan-comic.jpg';
  const KOSAN_IMG_W = 1498;
  const KOSAN_IMG_H = 2000;
  const LORONG_COMIC_SRC = 'assets/cutscenes/lorong-comic.jpg';
  const LORONG_IMG_W = 1500;
  const LORONG_IMG_H = 2000;
  const EXIT_MS = 420;

  // Tiap panel dipotong langsung dari 1 gambar komik dengan polygon presisi
  // agar efek pop-out rambut & balon dialog tetap utuh tanpa tepi putih.
  const BEGAL_SCENES = [
    {
      id: 'standoff',
      duration: 2900,
      anim: 'wide-push',
      accent: 'rgba(130, 170, 255, 0.34)',
      pts: [
        [70, 70],
        [1430, 70],
        [1430, 486],
        [70, 486],
      ],
      sfx: 'standoff',
    },
    {
      id: 'fear',
      duration: 2250,
      anim: 'slam-left',
      accent: 'rgba(255, 168, 76, 0.38)',
      pts: [
        [70, 509],
        [743, 509],
        [743, 829],
        [70, 829],
      ],
      sfx: 'tension-tick',
    },
    {
      id: 'threat',
      duration: 2450,
      anim: 'cut-right',
      accent: 'rgba(255, 130, 36, 0.48)',
      pts: [
        [757, 509],
        [1430, 509],
        [1430, 829],
        [757, 829],
      ],
      sfx: 'impact-low',
    },
    {
      id: 'dagger-throw',
      duration: 2650,
      anim: 'wide-push',
      accent: 'rgba(255, 196, 86, 0.46)',
      pts: [
        [70, 851],
        [1430, 851],
        [1430, 1106],
        [70, 1106],
      ],
      sfx: 'dagger-clang',
    },
    {
      id: 'dagger-shock',
      duration: 2450,
      anim: 'snap-left',
      accent: 'rgba(155, 185, 225, 0.4)',
      pts: [
        [70, 1128],
        [743, 1128],
        [743, 1484],
        [70, 1484],
      ],
      sfx: 'impact-sharp',
    },
    {
      id: 'who',
      duration: 2250,
      anim: 'cut-right',
      accent: 'rgba(255, 118, 32, 0.45)',
      pts: [
        [757, 1128],
        [1430, 1128],
        [1430, 1484],
        [757, 1484],
      ],
      sfx: 'tension-tick',
    },
    {
      id: 'approach',
      duration: 3100,
      anim: 'fog-approach',
      accent: 'rgba(155, 185, 225, 0.38)',
      pts: [
        [70, 1507],
        [674, 1507],
        [674, 1930],
        [70, 1930],
      ],
      sfx: 'footsteps',
    },
    {
      id: 'redeyes',
      duration: 3500,
      anim: 'crimson-climax',
      accent: 'rgba(255, 26, 48, 0.62)',
      pts: [
        [687, 1507],
        [1430, 1507],
        [1430, 1930],
        [687, 1930],
      ],
      sfx: 'climax-boom',
      redEyeFlare: true,
      eyeFlare: {
        lx: '39.6%',
        ly: '41.7%',
        rx: '59.9%',
        ry: '42.1%',
        mx: '49.8%',
        my: '41.9%',
      },
    },
  ];

  const KOSAN_SCENES = [
    {
      id: 'kosan-establishing',
      duration: 3000,
      anim: 'wide-push',
      accent: 'rgba(110, 155, 235, 0.34)',
      pts: [
        [71, 71],
        [1426, 71],
        [1426, 582],
        [71, 582],
      ],
      sfx: 'kosan-night',
    },
    {
      id: 'kosan-radio',
      duration: 2800,
      anim: 'slam-left',
      accent: 'rgba(255, 145, 52, 0.46)',
      pts: [
        [71, 606],
        [867, 606],
        [768, 988],
        [71, 988],
      ],
      sfx: 'radio-static',
    },
    {
      id: 'kosan-awake',
      duration: 2500,
      anim: 'cut-right',
      accent: 'rgba(120, 160, 225, 0.4)',
      pts: [
        [883, 606],
        [1426, 606],
        [1426, 988],
        [785, 988],
      ],
      sfx: 'tension-tick',
    },
    {
      id: 'kosan-turnoff',
      duration: 2800,
      anim: 'fog-approach',
      accent: 'rgba(145, 178, 222, 0.36)',
      pts: [
        [71, 1012],
        [1426, 1012],
        [1426, 1425],
        [71, 1425],
      ],
      sfx: 'radio-click',
    },
    {
      id: 'kosan-door',
      duration: 2600,
      anim: 'snap-left',
      accent: 'rgba(255, 128, 48, 0.42)',
      pts: [
        [71, 1449],
        [693, 1449],
        [598, 1928],
        [71, 1928],
      ],
      sfx: 'door-grip',
    },
    {
      id: 'kosan-redeyes',
      duration: 3500,
      anim: 'crimson-climax',
      accent: 'rgba(255, 26, 48, 0.62)',
      pts: [
        [709, 1449],
        [1426, 1449],
        [1426, 1928],
        [615, 1928],
      ],
      redEyeFlare: true,
      eyeFlare: {
        lx: '42.4%',
        ly: '40.6%',
        rx: '63.6%',
        ry: '40.7%',
        mx: '53.0%',
        my: '40.7%',
      },
    },
  ];

  // Precompute bounding box & CSS polygon string once
  function prepareScenes(rawScenes, imgW, imgH) {
    return rawScenes.map((scene) => {
      let minX = imgW;
      let maxX = 0;
      let minY = imgH;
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
        imgWidthPct: (imgW / bw) * 100,
        imgHeightPct: (imgH / bh) * 100,
        imgLeftPct: (-minX / bw) * 100,
        imgTopPct: (-minY / bh) * 100,
      };
    });
  }

  const INTRO_OPEN_DELAY_MS = 900;
  const INTRO_FADE_IN_MS = 1900;
  const INTRO_FADE_OUT_MS = 1350;
  const INTRO_GAP_MS = 680;
  const INTRO_TO_CHAPTER_GAP_MS = 1150;
  const INTRO_TO_COMIC_GAP_MS = 950;
  const INTRO_LINE_STAGGER_MS = 980;
  const INTRO_PHRASE_STAGGER_MS = 780;

  const KOSAN_INTRO_SLIDES = [
    {
      text: 'Jogja. Kota Pelajar...\nKota yang tak pernah benar-benar tidur.',
      holdMs: 2800,
    },
    {
      text: 'Saat matahari terbenam, suasana kota perlahan berubah...',
      holdMs: 2500,
    },
    {
      text: 'Jalanan yang biasanya ramai mulai sunyi.',
      holdMs: 2200,
    },
    {
      text: 'Sudut-sudut kota menyimpan cerita yang tak pernah dibicarakan.',
      holdMs: 2600,
    },
    {
      text: 'Mereka menyebutnya begal.\nNamun, sesuatu yang lebih mengerikan sedang terjadi.',
      holdMs: 3000,
    },
    {
      text: 'Orang-orang mulai menghilang. Tanpa saksi. Tanpa jejak. Tanpa jawaban.',
      holdMs: 2900,
    },
    {
      text: 'Di tengah kekacauan ini, tak seorang pun tahu apa yang sebenarnya bersembunyi di balik gelapnya malam.',
      holdMs: 3200,
    },
    {
      text: 'Tak seorang pun...',
      holdMs: 1900,
    },
    {
      text: 'Kecuali dia.',
      holdMs: 2400,
      emphasis: true,
    },
    {
      chapter: 'Chapter 1',
      text: 'Bersih-Bersih',
      holdMs: 2800,
    },
  ];

  const LORONG_SCENES = [
    {
      id: 'lorong-scream',
      duration: 3000,
      anim: 'wide-push',
      accent: 'rgba(130, 155, 220, 0.36)',
      pts: [
        [71, 71],
        [1428, 71],
        [1428, 540],
        [71, 540],
      ],
      sfx: 'lorong-shock',
    },
    {
      id: 'lorong-mc-worry',
      duration: 2550,
      anim: 'slam-left',
      accent: 'rgba(255, 168, 92, 0.42)',
      pts: [
        [71, 566],
        [797, 566],
        [709, 982],
        [71, 982],
      ],
      sfx: 'tension-tick',
    },
    {
      id: 'lorong-teleport',
      duration: 2200,
      anim: 'cut-right',
      accent: 'rgba(235, 48, 64, 0.56)',
      pts: [
        [812, 566],
        [1428, 566],
        [1428, 982],
        [726, 982],
      ],
      sfx: 'lorong-teleport',
    },
    {
      id: 'lorong-rescue',
      duration: 2500,
      anim: 'snap-left',
      accent: 'rgba(235, 58, 70, 0.5)',
      pts: [
        [71, 1007],
        [814, 1007],
        [712, 1410],
        [71, 1410],
      ],
      sfx: 'lorong-rescue',
    },
    {
      id: 'lorong-safe-drop',
      duration: 2500,
      anim: 'cut-right',
      accent: 'rgba(140, 175, 220, 0.36)',
      pts: [
        [832, 1007],
        [1428, 1007],
        [1428, 1410],
        [729, 1410],
      ],
      sfx: 'footsteps',
    },
    {
      id: 'lorong-standoff',
      duration: 3300,
      anim: 'crimson-climax',
      accent: 'rgba(255, 52, 48, 0.48)',
      pts: [
        [71, 1435],
        [1428, 1435],
        [1428, 1928],
        [71, 1928],
      ],
      sfx: 'climax-boom',
    },
  ];

  const CUTSCENE_DEFS = {
    begal: {
      src: BEGAL_COMIC_SRC,
      label: 'Cutscene Pembegalan',
      alt: 'Adegan komik pembegalan',
      scenes: prepareScenes(BEGAL_SCENES, BEGAL_IMG_W, BEGAL_IMG_H),
    },
    kosan: {
      src: KOSAN_COMIC_SRC,
      label: 'Cutscene Kosan',
      alt: 'Adegan komik pembuka di kosan',
      bgm: 'intro',
      introSlides: KOSAN_INTRO_SLIDES,
      scenes: prepareScenes(KOSAN_SCENES, KOSAN_IMG_W, KOSAN_IMG_H),
    },
    lorong: {
      src: LORONG_COMIC_SRC,
      label: 'Cutscene Lorong Kosan',
      alt: 'Adegan komik penyelamatan di lorong kosan',
      scenes: prepareScenes(LORONG_SCENES, LORONG_IMG_W, LORONG_IMG_H),
    },
  };

  // Preload comic images so cutscenes open instantly without flicker
  Object.values(CUTSCENE_DEFS).forEach((def) => {
    const img = new Image();
    img.src = def.src;
  });

  let currentDef = CUTSCENE_DEFS.begal;

  let active = false;
  let exiting = false;
  let introActive = false;
  let introIndex = -1;
  let introFading = false;
  let sceneIndex = -1;
  let autoTimer = null;
  let exitTimer = null;
  let introTimer = null;
  let sfxTimers = [];
  let onCompleteCb = null;
  let onExitStartCb = null;
  let currentExitMs = EXIT_MS;

  let rootEl = null;
  let stageEl = null;
  let panelFrameEl = null;
  let panelClipEl = null;
  let panelImgEl = null;
  let eyeFlareEl = null;
  let flashEl = null;
  let pipsEl = null;
  let skipBtnEl = null;
  let introEl = null;
  let introTextEl = null;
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
    if (introTimer) {
      clearTimeout(introTimer);
      introTimer = null;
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
    } else if (sfx === 'kosan-night') {
      audio.playTone(74, 0.9, 'sine', 0.032, 62);
      audio.playNoiseBurst(0.22, 0.038, 1650);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playNoiseBurst(0.14, 0.032, 1880);
      }, 650);
      sfxTimers.push(id);
    } else if (sfx === 'radio-static') {
      if (audio.playSfx) audio.playSfx('radio');
      audio.playNoiseBurst(0.18, 0.055, 1950);
      audio.playTone(138, 0.24, 'triangle', 0.045, 92);
    } else if (sfx === 'radio-click') {
      audio.playTone(320, 0.05, 'square', 0.045, 120);
      audio.playNoiseBurst(0.05, 0.06, 2200);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playTone(84, 0.65, 'triangle', 0.038, 56);
      }, 140);
      sfxTimers.push(id);
    } else if (sfx === 'door-grip') {
      audio.playTone(195, 0.14, 'triangle', 0.05, 108);
      audio.playNoiseBurst(0.07, 0.05, 2400);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playTone(98, 0.42, 'sine', 0.045, 48);
      }, 260);
      sfxTimers.push(id);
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
    } else if (sfx === 'dagger-clang') {
      audio.playNoiseBurst(0.12, 0.055, 2400);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playTone(1180, 0.32, 'triangle', 0.065, 620);
        audio.playTone(1760, 0.24, 'sine', 0.045, 1080);
        audio.playNoiseBurst(0.08, 0.075, 3200);
      }, 220);
      sfxTimers.push(id);
    } else if (sfx === 'impact-sharp') {
      audio.playTone(185, 0.22, 'sawtooth', 0.07, 48);
      audio.playNoiseBurst(0.13, 0.08, 1380);
    } else if (sfx === 'lorong-shock') {
      audio.playTone(108, 0.62, 'triangle', 0.065, 48);
      audio.playNoiseBurst(0.24, 0.048, 860);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playTone(290, 0.28, 'sine', 0.036, 170);
      }, 320);
      sfxTimers.push(id);
    } else if (sfx === 'lorong-teleport') {
      if (audio.playSfx) audio.playSfx('teleport');
      audio.playNoiseBurst(0.18, 0.06, 1850);
    } else if (sfx === 'lorong-rescue') {
      audio.playNoiseBurst(0.16, 0.07, 1520);
      audio.playTone(220, 0.16, 'sawtooth', 0.06, 62);
      const id = setTimeout(() => {
        if (!active || exiting) return;
        audio.playNoiseBurst(0.1, 0.055, 620);
      }, 240);
      sfxTimers.push(id);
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
    introEl = rootEl.querySelector('.comic-intro');
    introTextEl = rootEl.querySelector('.comic-intro__text');

    const scenes = currentDef.scenes;
    if (pipsEl && pipsEl.children.length !== scenes.length) {
      pipsEl.innerHTML = scenes.map(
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
    const scenes = currentDef.scenes;
    const scene = scenes[idx];
    if (!scene) {
      finishCutscene();
      return;
    }
    sceneIndex = idx;
    clearTimers();

    if (panelImgEl.getAttribute('src') !== currentDef.src) {
      panelImgEl.setAttribute('src', currentDef.src);
    }
    if (panelImgEl.getAttribute('alt') !== currentDef.alt) {
      panelImgEl.setAttribute('alt', currentDef.alt);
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
      if (scene.redEyeFlare && scene.eyeFlare) {
        eyeFlareEl.style.setProperty('--eye-l-x', scene.eyeFlare.lx);
        eyeFlareEl.style.setProperty('--eye-l-y', scene.eyeFlare.ly);
        eyeFlareEl.style.setProperty('--eye-r-x', scene.eyeFlare.rx);
        eyeFlareEl.style.setProperty('--eye-r-y', scene.eyeFlare.ry);
        eyeFlareEl.style.setProperty('--eye-m-x', scene.eyeFlare.mx);
        eyeFlareEl.style.setProperty('--eye-m-y', scene.eyeFlare.my);
      }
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
      if (sceneIndex < currentDef.scenes.length - 1) {
        showScene(sceneIndex + 1);
      } else {
        finishCutscene();
      }
    }, scene.duration);
  }

  function renderIntroContent(slide) {
    introTextEl.textContent = '';
    if (slide.chapter) {
      const numEl = document.createElement('span');
      numEl.className = 'comic-intro__chapter-num';
      numEl.textContent = slide.chapter;

      const ruleEl = document.createElement('span');
      ruleEl.className = 'comic-intro__chapter-rule';
      ruleEl.setAttribute('aria-hidden', 'true');

      const titleEl = document.createElement('span');
      titleEl.className = 'comic-intro__chapter-title';
      titleEl.textContent = slide.text;

      introTextEl.appendChild(numEl);
      introTextEl.appendChild(ruleEl);
      introTextEl.appendChild(titleEl);
      return 380;
    }
    const lines = String(slide.text || '').split('\n');
    let delayMs = 0;

    lines.forEach((rawLine, lineIdx) => {
      const lineText = rawLine.trim();
      if (!lineText) return;
      if (lineIdx > 0) {
        delayMs += INTRO_LINE_STAGGER_MS;
      }

      const lineEl = document.createElement('span');
      lineEl.className = 'comic-intro__line';

      const phrases = (lineText.match(/[^.!?]+(?:[.!?]+|$)/g) || [lineText])
        .map((part) => part.trim())
        .filter(Boolean);

      phrases.forEach((phrase, phraseIdx) => {
        if (phraseIdx > 0) {
          delayMs += INTRO_PHRASE_STAGGER_MS;
        }
        const beatEl = document.createElement('span');
        beatEl.className = 'comic-intro__beat';
        beatEl.style.setProperty('--beat-delay', `${delayMs}ms`);
        beatEl.textContent = phrase;
        lineEl.appendChild(beatEl);
      });

      introTextEl.appendChild(lineEl);
    });

    return delayMs;
  }

  function showIntroSlide(idx) {
    if (!active || exiting) return;
    const slides = currentDef.introSlides;
    const slide = slides && slides[idx];
    if (!slide || !introEl || !introTextEl) {
      startComicFromIntro();
      return;
    }
    clearTimers();
    introActive = true;
    introIndex = idx;
    introFading = false;

    const isEmphasis = Boolean(slide.emphasis);
    const isChapter = Boolean(slide.chapter);
    rootEl.classList.add('is-intro');
    rootEl.dataset.scene = isChapter ? 'intro-chapter' : `intro-${idx}`;
    introEl.hidden = false;
    introEl.classList.toggle('is-emphasis-bg', isEmphasis);
    introEl.classList.toggle('is-chapter-bg', isChapter);

    if (isChapter && currentDef && currentDef.bgm === 'intro' && PG.audio && PG.audio.fadeIntroBgm) {
      // Musik intro mulai mengecil halus saat masuk kartu Chapter 1 sebelum cutscene kamar kos
      PG.audio.fadeIntroBgm(0.09, 3800);
    }

    introTextEl.className = 'comic-intro__text';
    if (isEmphasis) {
      introTextEl.classList.add('is-emphasis');
    } else if (isChapter) {
      introTextEl.classList.add('is-chapter');
    }
    const lastBeatDelay = renderIntroContent(slide);
    const holdRatio = isEmphasis ? 1.28 : 1.05;
    const displayMs = isChapter
      ? INTRO_FADE_IN_MS + (slide.holdMs || 2800)
      : lastBeatDelay + INTRO_FADE_IN_MS + Math.round((slide.holdMs || 2400) * holdRatio);
    introTextEl.style.setProperty('--intro-dur', `${displayMs + INTRO_FADE_OUT_MS}ms`);

    // Force reflow so staggered reveal and drift animations start cleanly
    void introTextEl.offsetWidth;
    introTextEl.classList.add('is-visible');

    introTimer = setTimeout(() => {
      if (!active || exiting || !introActive) return;
      advanceIntroSlide();
    }, displayMs);
  }

  function startComicFromIntro() {
    clearTimers();
    introActive = false;
    introIndex = -1;
    introFading = false;
    if (introEl) {
      introEl.hidden = true;
      introEl.classList.remove('is-emphasis-bg', 'is-chapter-bg');
    }
    if (introTextEl) {
      introTextEl.textContent = '';
      introTextEl.className = 'comic-intro__text';
      introTextEl.style.removeProperty('--intro-dur');
    }
    if (rootEl) rootEl.classList.remove('is-intro');
    showScene(0);
  }

  function advanceIntroSlide(immediate) {
    if (!active || exiting || !introActive) return;
    const slides = currentDef.introSlides;
    if (!slides) {
      startComicFromIntro();
      return;
    }
    if (introIndex < 0) {
      showIntroSlide(0);
      return;
    }
    const nextIdx = introIndex + 1;
    if (immediate && introFading) {
      clearTimers();
      introFading = false;
      if (nextIdx < slides.length) {
        showIntroSlide(nextIdx);
      } else {
        startComicFromIntro();
      }
      return;
    }
    clearTimers();
    introFading = true;
    if (introTextEl) {
      introTextEl.classList.remove('is-visible');
      introTextEl.classList.add('is-fading');
    }
    const nextSlide = nextIdx < slides.length ? slides[nextIdx] : null;
    const gapMs = nextSlide
      ? nextSlide.chapter
        ? INTRO_TO_CHAPTER_GAP_MS
        : INTRO_GAP_MS
      : INTRO_TO_COMIC_GAP_MS;
    introTimer = setTimeout(() => {
      if (!active || exiting || !introActive) return;
      if (nextIdx < slides.length) {
        if (introTextEl) {
          introTextEl.textContent = '';
          introTextEl.className = 'comic-intro__text';
        }
        introTimer = setTimeout(() => {
          if (!active || exiting || !introActive) return;
          introFading = false;
          showIntroSlide(nextIdx);
        }, gapMs);
      } else {
        introTimer = setTimeout(() => {
          if (!active || exiting || !introActive) return;
          introFading = false;
          startComicFromIntro();
        }, gapMs);
      }
    }, INTRO_FADE_OUT_MS);
  }

  function finishCutscene() {
    if (!active || exiting) return;
    exiting = true;
    introActive = false;
    introFading = false;
    clearTimers();
    if (currentDef && currentDef.bgm === 'intro' && PG.audio && PG.audio.stopIntroBgm) {
      PG.audio.stopIntroBgm();
    }
    const exitStart = onExitStartCb;
    onExitStartCb = null;
    if (typeof exitStart === 'function') exitStart();
    if (rootEl) {
      if (currentExitMs !== EXIT_MS) rootEl.classList.add('is-smooth-exit');
      rootEl.classList.add('is-exiting');
      rootEl.classList.remove('is-open');
    }
    const cb = onCompleteCb;
    const waitMs = currentExitMs;
    onCompleteCb = null;
    currentExitMs = EXIT_MS;
    exitTimer = setTimeout(() => {
      active = false;
      exiting = false;
      introIndex = -1;
      sceneIndex = -1;
      if (rootEl) {
        rootEl.hidden = true;
        rootEl.classList.remove('is-exiting', 'is-open', 'is-intro', 'is-smooth-exit');
        delete rootEl.dataset.scene;
      }
      if (introEl) {
        introEl.hidden = true;
        introEl.classList.remove('is-emphasis-bg', 'is-chapter-bg');
      }
      if (introTextEl) {
        introTextEl.textContent = '';
        introTextEl.className = 'comic-intro__text';
        introTextEl.style.removeProperty('--intro-dur');
      }
      if (eyeFlareEl) eyeFlareEl.hidden = true;
      if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
      if (typeof cb === 'function') cb();
    }, waitMs);
  }

  function playCutscene(cutsceneKey, onComplete, options = {}) {
    if (active) return false;
    const def = CUTSCENE_DEFS[cutsceneKey] || CUTSCENE_DEFS.begal;
    currentDef = def;
    if (!ensureElements()) {
      if (typeof onComplete === 'function') onComplete();
      return false;
    }
    if (PG.audio && PG.audio.ensureAudio) PG.audio.ensureAudio();
    if (!options.skipBgm && def.bgm === 'intro' && PG.audio && PG.audio.playIntroBgm) {
      PG.audio.playIntroBgm();
    }
    if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();

    active = true;
    exiting = false;
    introActive = false;
    introIndex = -1;
    introFading = false;
    onCompleteCb = onComplete || null;
    onExitStartCb = typeof options.onExitStart === 'function' ? options.onExitStart : null;
    currentExitMs = Number.isFinite(options.exitMs) ? options.exitMs : EXIT_MS;

    if (pipsEl && pipsEl.children.length !== def.scenes.length) {
      pipsEl.innerHTML = def.scenes.map(
        (_, idx) => `<span class="comic-cutscene__pip" data-idx="${idx}"></span>`,
      ).join('');
    }
    rootEl.setAttribute('aria-label', def.label);
    rootEl.hidden = false;
    rootEl.classList.remove('is-exiting', 'is-intro', 'is-smooth-enter', 'is-open');
    if (introEl) introEl.hidden = true;
    if (def.introSlides && def.introSlides.length > 0 && introEl && introTextEl) {
      rootEl.classList.add('is-intro');
      if (options.smoothFade) rootEl.classList.add('is-smooth-enter');
    }
    void rootEl.offsetWidth;
    rootEl.classList.add('is-open');

    if (def.introSlides && def.introSlides.length > 0 && introEl && introTextEl) {
      introActive = true;
      introIndex = -1;
      introEl.hidden = false;
      introEl.classList.remove('is-emphasis-bg');
      introTextEl.textContent = '';
      introTextEl.className = 'comic-intro__text';
      const openDelay = Number.isFinite(options.openDelayMs)
        ? options.openDelayMs
        : INTRO_OPEN_DELAY_MS;
      introTimer = setTimeout(() => {
        if (!active || exiting || !introActive) return;
        showIntroSlide(0);
      }, openDelay);
    } else {
      showScene(0);
    }
    if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
    return true;
  }

  function playBegalCutscene(onComplete) {
    return playCutscene('begal', onComplete);
  }

  function playKosanCutscene(onComplete, options) {
    return playCutscene('kosan', onComplete, options);
  }

  function playLorongCutscene(onComplete, options) {
    return playCutscene('lorong', onComplete, options);
  }

  function advance() {
    if (!active || exiting) return;
    if (introActive) {
      advanceIntroSlide(true);
      return;
    }
    if (sceneIndex < currentDef.scenes.length - 1) {
      showScene(sceneIndex + 1);
    } else {
      finishCutscene();
    }
  }

  function skip() {
    if (!active || exiting) return;
    finishCutscene();
  }

  function reset(options = {}) {
    clearTimers();
    if (!options.keepBgm && PG.audio && PG.audio.stopIntroBgm) PG.audio.stopIntroBgm(0);
    active = false;
    exiting = false;
    introActive = false;
    introIndex = -1;
    introFading = false;
    sceneIndex = -1;
    onCompleteCb = null;
    onExitStartCb = null;
    currentExitMs = EXIT_MS;
    if (rootEl) {
      rootEl.hidden = true;
      rootEl.classList.remove('is-open', 'is-exiting', 'is-intro', 'is-smooth-enter', 'is-smooth-exit');
      delete rootEl.dataset.scene;
    }
    if (introEl) {
      introEl.hidden = true;
      introEl.classList.remove('is-emphasis-bg', 'is-chapter-bg');
    }
    if (introTextEl) {
      introTextEl.textContent = '';
      introTextEl.className = 'comic-intro__text';
      introTextEl.style.removeProperty('--intro-dur');
    }
    if (eyeFlareEl) eyeFlareEl.hidden = true;
    if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
  }

  function isActive() {
    return active;
  }

  // Indikator hold-Space bersama untuk cutscene (tap: next, tahan: skip) & adegan (tahan: skip saja)
  const SKIP_HOLD_MS = 850;
  const SKIP_RING_CIRC = 2 * Math.PI * 20;
  let skipEl = null;
  let skipFillEl = null;
  let skipBound = false;
  let skipHolding = false;
  let skipCompleted = false;
  let skipStartAt = 0;
  let skipRafId = 0;
  let skipCtx = null;

  function ensureSkipEl() {
    if (!skipEl) {
      skipEl = document.getElementById('skip-hold-indicator');
      skipFillEl = skipEl ? skipEl.querySelector('.skip-hold-indicator__fill') : null;
    }
    if (skipEl && !skipBound) {
      skipBound = true;
      skipEl.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        event.stopPropagation();
        event.preventDefault();
        startSkipHold();
      });
      const endPointer = (event) => {
        if (!skipHolding) return;
        event.stopPropagation();
        endSkipHold();
      };
      skipEl.addEventListener('pointerup', endPointer);
      skipEl.addEventListener('pointercancel', cancelSkipHold);
      skipEl.addEventListener('pointerleave', cancelSkipHold);
    }
    return skipEl;
  }

  function setSkipProgress(p) {
    if (!skipFillEl) return;
    const clamped = Math.max(0, Math.min(1, p));
    skipFillEl.style.strokeDashoffset = String(SKIP_RING_CIRC * (1 - clamped));
  }

  function getSkipContext() {
    if (active && !exiting) {
      return { canNext: true, onNext: advance, onSkip: skip };
    }
    if (PG.dialogue && PG.dialogue.isActive && PG.dialogue.isActive()) {
      return null;
    }
    if (PG.activeScene && PG.activeScene.getSkippableAdegan) {
      return PG.activeScene.getSkippableAdegan();
    }
    return null;
  }

  function syncSkipHold() {
    const el = ensureSkipEl();
    if (!el) return;
    const ctx = getSkipContext();
    if (!ctx) {
      if (skipHolding) cancelSkipHold();
      el.hidden = true;
      return;
    }
    el.setAttribute(
      'aria-label',
      ctx.canNext ? 'Tekan Spasi untuk lanjut, tahan untuk lewati' : 'Tahan Spasi untuk lewati adegan',
    );
    if (el.hidden) {
      setSkipProgress(0);
      el.hidden = false;
    }
  }

  function stepSkipHold(now) {
    if (!skipHolding) return;
    const ctx = getSkipContext();
    if (!ctx) {
      cancelSkipHold();
      syncSkipHold();
      return;
    }
    const progress = (now - skipStartAt) / SKIP_HOLD_MS;
    if (progress >= 1) {
      setSkipProgress(1);
      skipHolding = false;
      skipCompleted = true;
      skipRafId = 0;
      if (skipEl) skipEl.classList.remove('is-holding');
      setSkipProgress(0);
      if (typeof ctx.onSkip === 'function') ctx.onSkip();
      syncSkipHold();
      return;
    }
    setSkipProgress(progress);
    skipRafId = window.requestAnimationFrame(stepSkipHold);
  }

  function startSkipHold() {
    const ctx = getSkipContext();
    if (!ctx) return false;
    ensureSkipEl();
    if (skipHolding) return true;
    skipCtx = ctx;
    skipHolding = true;
    skipCompleted = false;
    skipStartAt = performance.now();
    if (skipEl) {
      skipEl.hidden = false;
      skipEl.classList.add('is-holding');
    }
    setSkipProgress(0);
    if (skipRafId) window.cancelAnimationFrame(skipRafId);
    skipRafId = window.requestAnimationFrame(stepSkipHold);
    return true;
  }

  function endSkipHold() {
    if (skipRafId) {
      window.cancelAnimationFrame(skipRafId);
      skipRafId = 0;
    }
    const wasHolding = skipHolding;
    const didComplete = skipCompleted;
    const ctx = skipCtx;
    skipHolding = false;
    skipCompleted = false;
    skipCtx = null;
    if (skipEl) skipEl.classList.remove('is-holding');
    setSkipProgress(0);
    if (wasHolding && !didComplete && ctx && ctx.canNext && typeof ctx.onNext === 'function') {
      const liveCtx = getSkipContext();
      if (liveCtx && liveCtx.canNext) ctx.onNext();
    }
    syncSkipHold();
  }

  function cancelSkipHold() {
    if (skipRafId) {
      window.cancelAnimationFrame(skipRafId);
      skipRafId = 0;
    }
    skipHolding = false;
    skipCompleted = false;
    skipCtx = null;
    if (skipEl) skipEl.classList.remove('is-holding');
    setSkipProgress(0);
  }

  PG.skipHold = {
    sync: syncSkipHold,
    onKeyDown: startSkipHold,
    onKeyUp: endSkipHold,
    cancel: cancelSkipHold,
    isHolding: () => skipHolding,
    hasAdeganContext: () => {
      const ctx = getSkipContext();
      return Boolean(ctx && !ctx.canNext);
    },
  };

  PG.cutscene = {
    isActive,
    playBegalCutscene,
    playKosanCutscene,
    playLorongCutscene,
    advance,
    skip,
    reset,
  };
})();
