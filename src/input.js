(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const DOM = PG.dom;
  const appState = PG.state;
  const DASH_DOUBLE_TAP_MS = (PG.constants && PG.constants.DASH_DOUBLE_TAP_MS) || 260;
  let lastDashTapLeft = 0;
  let lastDashTapRight = 0;
  let lastDashTapUp = 0;
  let lastDashTapDown = 0;

function getRandomDodgeDir(scene) {
  const C = PG.constants || {};
  const minY = scene && scene.getWalkMinY ? scene.getWalkMinY() : 196;
  const maxY =
    scene && scene.inTrainingArena
      ? C.TRAINING_MAX_Y
      : scene && scene.inBedroom
        ? C.BEDROOM_MAX_Y
        : scene && scene.inLorong
          ? C.LORONG_MAX_Y
          : scene && scene.inKompleks
            ? C.KOMPLEKS_MAX_Y
            : C.ROAD_MAX_Y || 236;
  const cam = scene && scene.cameras && scene.cameras.main;
  const wv = cam && cam.worldView;
  const worldMinX = scene && Number.isFinite(scene.worldMinX) ? scene.worldMinX : 0;
  const worldMaxX = scene && Number.isFinite(scene.worldWidth) ? scene.worldWidth : 320;
  const viewMinX = wv && wv.width > 0 ? Math.max(worldMinX, wv.x) : worldMinX;
  const viewMaxX = wv && wv.width > 0 ? Math.min(worldMaxX, wv.right) : worldMaxX;
  const px = scene && scene.player && Number.isFinite(scene.player.x) ? scene.player.x : (viewMinX + viewMaxX) * 0.5;
  const py = scene && Number.isFinite(scene.playerGroundY) ? scene.playerGroundY : (minY + maxY) * 0.5;

  const leftSpace = px - (viewMinX + 14);
  const rightSpace = viewMaxX - 14 - px;
  const upSpace = py - minY;
  const downSpace = maxY - py;

  const HORIZ_NEED = 34;
  const VERT_NEED = 9;
  const canDir = (dx, dy) => {
    if (dx < 0 && leftSpace < HORIZ_NEED) return false;
    if (dx > 0 && rightSpace < HORIZ_NEED) return false;
    if (dy < 0 && upSpace < VERT_NEED) return false;
    if (dy > 0 && downSpace < VERT_NEED) return false;
    return true;
  };

  // Dodge biasa Q: selalu prioritaskan menjauh dari musuh, lalu sesuaikan ruang gerak bila sisi itu penuh
  const enemy = scene && scene.getNearestCombatEnemy ? scene.getNearestCombatEnemy() : null;
  const awayX = enemy && Number.isFinite(enemy.x)
    ? (enemy.x >= px ? -1 : 1)
    : -(scene && scene.facing ? scene.facing : 1);
  const oppX = -awayX;

  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const awayCandidates = [
    [awayX, 0],
    [awayX, -1],
    [awayX, 1],
  ].filter(([dx, dy]) => canDir(dx, dy));
  if (awayCandidates.length > 0) return pick(awayCandidates);

  const oppCandidates = [
    [oppX, 0],
    [oppX, -1],
    [oppX, 1],
  ].filter(([dx, dy]) => canDir(dx, dy));
  if (oppCandidates.length > 0) return pick(oppCandidates);

  const vertCandidates = [
    [0, -1],
    [0, 1],
  ].filter(([dx, dy]) => canDir(dx, dy));
  if (vertCandidates.length > 0) return pick(vertCandidates);

  return [leftSpace >= rightSpace ? -1 : 1, 0];
}

function clearBlockInput() {
  appState.keyBlock = false;
  const keys = PG.activeScene && PG.activeScene.keys;
  if (keys && keys.blockAlt && keys.blockAlt.reset) {
    keys.blockAlt.reset();
  }
}

function isAltKeyEvent(code, key) {
  return code === 'AltLeft' || code === 'AltRight' || key === 'alt' || key === 'altgraph';
}

function syncBlockKeyFromEvent(event, isAltEvent) {
  if (!isAltEvent && !event.altKey) {
    const keys = PG.activeScene && PG.activeScene.keys;
    if (appState.keyBlock || (keys && keys.blockAlt && keys.blockAlt.isDown)) {
      clearBlockInput();
    }
  }
}

function clearAllInputs() {
  lastDashTapLeft = 0;
  lastDashTapRight = 0;
  lastDashTapUp = 0;
  lastDashTapDown = 0;
  appState.keyLeft = false;
  appState.keyRight = false;
  appState.keyUp = false;
  appState.keyDown = false;
  appState.keyRun = false;
  appState.keyJump = false;
  appState.keyShoot = false;
  clearBlockInput();
  appState.touchLeft = false;
  appState.touchRight = false;
  appState.touchRun = false;
  appState.touchJump = false;
  appState.touchShoot = false;
  if (PG.skipHold && PG.skipHold.cancel) PG.skipHold.cancel();
  if (PG.activeScene && PG.activeScene.cancelKnightTeleportAim) {
    PG.activeScene.cancelKnightTeleportAim();
  }
  if (PG.activeScene && PG.activeScene.cancelPistolAim) {
    PG.activeScene.cancelPistolAim();
  }
  if (
    PG.activeScene &&
    PG.activeScene.input &&
    PG.activeScene.input.keyboard &&
    PG.activeScene.input.keyboard.resetKeys
  ) {
    PG.activeScene.input.keyboard.resetKeys();
  }
}

// Pelacakan keyboard langsung lewat window agar A/D/W/Spasi selalu responsif
window.addEventListener('keydown', (event) => {
  const code = event.code;
  const key = (event.key || '').toLowerCase();
  syncBlockKeyFromEvent(event, isAltKeyEvent(code, key));

  if ((event.ctrlKey || event.metaKey) && (code === 'KeyS' || key === 's')) {
    event.preventDefault();
    if (DOM.overlayScreen && !DOM.overlayScreen.hidden) return;
    if (!event.repeat) {
      const inDevEdit = Boolean(
        PG.devWalkable && PG.devWalkable.isOpen && PG.devWalkable.isOpen(),
      );
      const areaSaved = inDevEdit ? Boolean(PG.devWalkable.saveToStorage(true)) : false;
      const gameSaved =
        PG.activeScene && PG.activeScene.saveGame ? Boolean(PG.activeScene.saveGame()) : false;
      if (inDevEdit && PG.activeScene && PG.activeScene.showSaveToast) {
        if (areaSaved && gameSaved) {
          PG.activeScene.showSaveToast('Area & progress tersimpan!');
        } else if (areaSaved) {
          PG.activeScene.showSaveToast('Area kamar tersimpan!');
        } else if (gameSaved) {
          PG.activeScene.showSaveToast('Progress tersimpan, area gagal disimpan');
        } else {
          PG.activeScene.showSaveToast('Gagal menyimpan area & progress');
        }
      }
    }
    return;
  }

  if (
    DOM.overlayScreen &&
    !DOM.overlayScreen.hidden &&
    DOM.overlayScreen.classList.contains('is-main-menu')
  ) {
    if (!event.repeat && (code === 'Escape' || key === 'escape')) {
      if (DOM.menuLoadView && !DOM.menuLoadView.hidden && PG.activeScene && PG.activeScene.setMenuView) {
        event.preventDefault();
        PG.activeScene.setMenuView('main');
      }
    }
    return;
  }

  if (PG.dialogue && PG.dialogue.isActive()) {
    if (event.repeat) return;
    if (code === 'Escape' || key === 'escape') {
      event.preventDefault();
      PG.dialogue.close();
    } else if (
      code === 'Space' ||
      code === 'Enter' ||
      code === 'KeyJ' ||
      code === 'ArrowRight' ||
      key === ' ' ||
      key === 'enter' ||
      key === 'j' ||
      key === 'arrowright'
    ) {
      event.preventDefault();
      PG.dialogue.advance();
    }
    return;
  }

  if (PG.cutscene && PG.cutscene.isActive()) {
    if (code === 'Space' || key === ' ') {
      event.preventDefault();
      if (!event.repeat && PG.skipHold && PG.skipHold.onKeyDown) {
        PG.skipHold.onKeyDown();
      }
      return;
    }
    if (event.repeat) return;
    if (code === 'Escape' || key === 'escape') {
      event.preventDefault();
      PG.cutscene.skip();
    } else if (
      code === 'Enter' ||
      code === 'KeyJ' ||
      code === 'ArrowRight' ||
      key === 'enter' ||
      key === 'j' ||
      key === 'arrowright'
    ) {
      event.preventDefault();
      PG.cutscene.advance();
    }
    return;
  }

  // Jeda 1 detik untuk semua tombol setelah conversation selesai agar tidak kepencet
  if (Date.now() < (appState.dialogueInputLockUntil || 0)) {
    event.preventDefault();
    return;
  }

  if (
    (code === 'Space' || key === ' ') &&
    PG.skipHold &&
    PG.skipHold.hasAdeganContext &&
    PG.skipHold.hasAdeganContext()
  ) {
    event.preventDefault();
    if (!event.repeat) PG.skipHold.onKeyDown();
    return;
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    PG.devWalkable &&
    PG.devWalkable.isOpen &&
    PG.devWalkable.isOpen()
  ) {
    if (code === 'Equal' || code === 'NumpadAdd' || key === '+' || key === '=') {
      event.preventDefault();
      PG.devWalkable.zoomBy(1.25);
      return;
    }
    if (code === 'Minus' || code === 'NumpadSubtract' || key === '-' || key === '_') {
      event.preventDefault();
      PG.devWalkable.zoomBy(1 / 1.25);
      return;
    }
    if (code === 'Digit0' || code === 'Numpad0' || key === '0') {
      event.preventDefault();
      PG.devWalkable.resetZoom();
      return;
    }
    if (!event.repeat && !event.shiftKey && (code === 'KeyZ' || key === 'z')) {
      event.preventDefault();
      PG.devWalkable.undo();
      return;
    }
  }

  if (
    !event.repeat &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    (code === 'KeyV' || key === 'v') &&
    PG.devWalkable &&
    PG.devWalkable.isOpen &&
    PG.devWalkable.isOpen()
  ) {
    event.preventDefault();
    PG.devWalkable.togglePan();
    return;
  }

  if (!event.repeat && (code === 'Escape' || code === 'KeyP' || key === 'escape' || key === 'p')) {
    if (PG.devWalkable && PG.devWalkable.isOpen && PG.devWalkable.isOpen()) {
      event.preventDefault();
      PG.devWalkable.closeEditor(false);
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isKompleksPosterPopupOpen &&
      PG.activeScene.isKompleksPosterPopupOpen()
    ) {
      event.preventDefault();
      PG.activeScene.closeKompleksPosterPopup();
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isHumanTeleportInfoPopupOpen &&
      PG.activeScene.isHumanTeleportInfoPopupOpen()
    ) {
      event.preventDefault();
      PG.activeScene.closeHumanTeleportInfoPopup();
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isTeleportUnlockPopupOpen &&
      PG.activeScene.isTeleportUnlockPopupOpen()
    ) {
      event.preventDefault();
      PG.activeScene.closeTeleportUnlockPopup();
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isCityIntroPopupOpen &&
      PG.activeScene.isCityIntroPopupOpen()
    ) {
      event.preventDefault();
      PG.activeScene.closeCityIntroPopup();
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isBegalTutorialDonePopupOpen &&
      PG.activeScene.isBegalTutorialDonePopupOpen()
    ) {
      event.preventDefault();
      PG.activeScene.closeBegalTutorialDonePopup();
      return;
    }
    if (PG.activeScene && PG.activeScene.isPlaying) {
      event.preventDefault();
      if (
        PG.activeScene.isPaused &&
        (PG.activeScene.pauseView === 'tutorial' || PG.activeScene.pauseView === 'dev') &&
        (code === 'Escape' || key === 'escape')
      ) {
        PG.activeScene.setPauseView('main');
      } else {
        PG.activeScene.togglePause();
      }
    }
    return;
  }

  if (PG.activeScene && PG.activeScene.isPaused) {
    if (!event.repeat && (code === 'Enter' || key === 'enter')) {
      event.preventDefault();
      if (PG.activeScene.pauseView === 'tutorial' || PG.activeScene.pauseView === 'dev') {
        PG.activeScene.setPauseView('main');
      } else {
        PG.activeScene.resumeGame();
      }
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat pop-up info mekanisme belati terbuka
  if (
    PG.activeScene &&
    PG.activeScene.isHumanTeleportInfoPopupOpen &&
    PG.activeScene.isHumanTeleportInfoPopupOpen()
  ) {
    if (!event.repeat && (code === 'ArrowLeft' || code === 'KeyA' || key === 'a')) {
      event.preventDefault();
      PG.activeScene.stepHumanTeleportInfoPopup(-1);
    } else if (!event.repeat && (code === 'ArrowRight' || code === 'KeyD' || key === 'd')) {
      event.preventDefault();
      PG.activeScene.stepHumanTeleportInfoPopup(1);
    } else if (!event.repeat && (code === 'Enter' || key === 'enter' || code === 'Space' || key === ' ')) {
      event.preventDefault();
      PG.activeScene.stepHumanTeleportInfoPopup(1);
    } else if (code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat pop-up skill teleport terbuka
  if (
    PG.activeScene &&
    PG.activeScene.isTeleportUnlockPopupOpen &&
    PG.activeScene.isTeleportUnlockPopupOpen()
  ) {
    if (!event.repeat && (code === 'Enter' || key === 'enter' || code === 'Space' || key === ' ')) {
      event.preventDefault();
      PG.activeScene.closeTeleportUnlockPopup();
    } else if (code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat pop-up peringatan Jalan Raya terbuka
  if (
    PG.activeScene &&
    PG.activeScene.isCityIntroPopupOpen &&
    PG.activeScene.isCityIntroPopupOpen()
  ) {
    if (!event.repeat && (code === 'Enter' || key === 'enter' || code === 'Space' || key === ' ')) {
      event.preventDefault();
      PG.activeScene.closeCityIntroPopup();
    } else if (code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat pop-up tutorial bertarung selesai terbuka
  if (
    PG.activeScene &&
    PG.activeScene.isBegalTutorialDonePopupOpen &&
    PG.activeScene.isBegalTutorialDonePopupOpen()
  ) {
    if (!event.repeat && (code === 'Enter' || key === 'enter' || code === 'Space' || key === ' ')) {
      event.preventDefault();
      PG.activeScene.closeBegalTutorialDonePopup();
    } else if (code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat popup poster terbuka
  if (
    PG.activeScene &&
    PG.activeScene.isKompleksPosterPopupOpen &&
    PG.activeScene.isKompleksPosterPopupOpen()
  ) {
    if (
      !event.repeat &&
      (code === 'KeyE' ||
        key === 'e' ||
        code === 'KeyC' ||
        key === 'c' ||
        code === 'Enter' ||
        key === 'enter' ||
        code === 'Space' ||
        key === ' ')
    ) {
      event.preventDefault();
      PG.activeScene.closeKompleksPosterPopup();
    } else if (code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  // Nonaktifkan semua tombol gerak & aksi player saat kamera fokus ke pengendara (player di luar layar)
  // atau saat player sudah berhenti menunggu cutscene pembegalan dimulai.
  if (
    PG.activeScene &&
    PG.activeScene.isPlaying &&
    PG.activeScene.isPlayerControlLocked &&
    PG.activeScene.isPlayerControlLocked()
  ) {
    if (code === 'Space' || key === ' ' || code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  if (
    PG.activeScene &&
    PG.activeScene.isHumanTutorialFreezeActive &&
    PG.activeScene.isHumanTutorialFreezeActive()
  ) {
    if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
      if (PG.activeScene.isTutorialActionAllowed('shift')) {
        appState.keyRun = true;
      }
      return;
    }
    if (!event.repeat && (code === 'Digit2' || key === '2')) {
      if (PG.activeScene.isTutorialActionAllowed('weapon-knife')) {
        PG.audio.ensureAudio();
        PG.hud.switchWeapon('knife');
      }
      return;
    }
    if (!event.repeat && (code === 'KeyG' || key === 'g')) {
      if (PG.activeScene.isTutorialActionAllowed('mask') && PG.activeScene.toggleHumanMask) {
        PG.audio.ensureAudio();
        PG.activeScene.toggleHumanMask();
        event.preventDefault();
      }
      return;
    }
    if (code === 'KeyW' || key === 'w' || code === 'ArrowUp' || key === 'arrowup') {
      if (PG.activeScene.isTutorialActionAllowed('dodge')) {
        if (!event.repeat && (code === 'KeyW' || key === 'w')) {
          const now = performance.now();
          if (now - lastDashTapUp <= DASH_DOUBLE_TAP_MS) {
            lastDashTapUp = 0;
            const dirX = (appState.keyRight ? 1 : 0) - (appState.keyLeft ? 1 : 0);
            if (PG.activeScene.startDash) PG.activeScene.startDash(dirX, -1, false);
          } else {
            lastDashTapUp = now;
            lastDashTapDown = 0;
          }
        }
        appState.keyUp = true;
      }
      event.preventDefault();
      return;
    }
    if (code === 'KeyS' || key === 's' || code === 'ArrowDown' || key === 'arrowdown') {
      if (PG.activeScene.isTutorialActionAllowed('dodge')) {
        if (!event.repeat && (code === 'KeyS' || key === 's')) {
          const now = performance.now();
          if (now - lastDashTapDown <= DASH_DOUBLE_TAP_MS) {
            lastDashTapDown = 0;
            const dirX = (appState.keyRight ? 1 : 0) - (appState.keyLeft ? 1 : 0);
            if (PG.activeScene.startDash) PG.activeScene.startDash(dirX, 1, false);
          } else {
            lastDashTapDown = now;
            lastDashTapUp = 0;
          }
        }
        appState.keyDown = true;
      }
      event.preventDefault();
      return;
    }
    if (!event.repeat && (code === 'KeyQ' || key === 'q')) {
      if (PG.activeScene.isTutorialActionAllowed('dodge') && PG.activeScene.startDash) {
        const [dirX, dirY] = getRandomDodgeDir(PG.activeScene);
        PG.activeScene.startDash(dirX, dirY, true);
        event.preventDefault();
      }
      return;
    }
    if (code === 'KeyA' || key === 'a' || code === 'ArrowLeft' || key === 'arrowleft') {
      if (
        !event.repeat &&
        (code === 'KeyA' || key === 'a') &&
        (PG.activeScene.isTutorialActionAllowed('dodge') ||
          PG.activeScene.isTutorialActionAllowed('stab-left'))
      ) {
        const now = performance.now();
        if (now - lastDashTapLeft <= DASH_DOUBLE_TAP_MS) {
          lastDashTapLeft = 0;
          const dirY = (appState.keyDown ? 1 : 0) - (appState.keyUp ? 1 : 0);
          if (PG.activeScene.startDash) PG.activeScene.startDash(-1, dirY, false);
        } else {
          lastDashTapLeft = now;
          lastDashTapRight = 0;
        }
      }
      event.preventDefault();
      return;
    }
    if (code === 'KeyD' || key === 'd' || code === 'ArrowRight' || key === 'arrowright') {
      if (
        !event.repeat &&
        (code === 'KeyD' || key === 'd') &&
        (PG.activeScene.isTutorialActionAllowed('dodge') ||
          PG.activeScene.isTutorialActionAllowed('stab-right'))
      ) {
        const now = performance.now();
        if (now - lastDashTapRight <= DASH_DOUBLE_TAP_MS) {
          lastDashTapRight = 0;
          const dirY = (appState.keyDown ? 1 : 0) - (appState.keyUp ? 1 : 0);
          if (PG.activeScene.startDash) PG.activeScene.startDash(1, dirY, false);
        } else {
          lastDashTapRight = now;
          lastDashTapLeft = 0;
        }
      }
      event.preventDefault();
      return;
    }
    if (isAltKeyEvent(code, key)) {
      event.preventDefault();
      if (PG.activeScene.isTutorialActionAllowed('block')) {
        appState.keyBlock = true;
        if (!event.repeat && PG.activeScene.onBegalCombatTutorialEvent) {
          PG.activeScene.onBegalCombatTutorialEvent('block');
        }
      }
      return;
    }
    if (
      code === 'KeyJ' ||
      code === 'KeyF' ||
      code === 'KeyZ' ||
      key === 'j' ||
      key === 'f' ||
      key === 'z'
    ) {
      if (PG.activeScene.isTutorialActionAllowed('attack')) {
        appState.keyShoot = true;
        if (!event.repeat && PG.activeScene.tryAttack) {
          PG.activeScene.tryAttack();
        }
        event.preventDefault();
      }
      return;
    }
    if (code === 'Space' || key === ' ' || code.startsWith('Arrow') || code === 'Tab' || key === 'tab') {
      event.preventDefault();
    }
    return;
  }

  if (code === 'ArrowLeft' || code === 'KeyA' || key === 'a' || key === 'arrowleft') {
    appState.keyLeft = true;
    if (!event.repeat && (code === 'KeyA' || key === 'a')) {
      const now = performance.now();
      if (now - lastDashTapLeft <= DASH_DOUBLE_TAP_MS) {
        lastDashTapLeft = 0;
        if (PG.activeScene && PG.activeScene.startDash) {
          const dirY = (appState.keyDown ? 1 : 0) - (appState.keyUp ? 1 : 0);
          PG.activeScene.startDash(-1, dirY, false);
        }
      } else {
        lastDashTapLeft = now;
        lastDashTapRight = 0;
      }
    }
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (code === 'ArrowRight' || code === 'KeyD' || key === 'd' || key === 'arrowright') {
    appState.keyRight = true;
    if (!event.repeat && (code === 'KeyD' || key === 'd')) {
      const now = performance.now();
      if (now - lastDashTapRight <= DASH_DOUBLE_TAP_MS) {
        lastDashTapRight = 0;
        if (PG.activeScene && PG.activeScene.startDash) {
          const dirY = (appState.keyDown ? 1 : 0) - (appState.keyUp ? 1 : 0);
          PG.activeScene.startDash(1, dirY, false);
        }
      } else {
        lastDashTapRight = now;
        lastDashTapLeft = 0;
      }
    }
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (!event.repeat && (code === 'KeyQ' || key === 'q')) {
    if (PG.activeScene && PG.activeScene.startDash) {
      const [dirX, dirY] = getRandomDodgeDir(PG.activeScene);
      if (PG.activeScene.startDash(dirX, dirY, true)) {
        event.preventDefault();
      }
    }
  } else if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
    appState.keyRun = true;
  } else if (code === 'ArrowUp' || code === 'KeyW' || key === 'w' || key === 'arrowup') {
    const wasUpDown = appState.keyUp;
    appState.keyUp = true;
    if (
      !event.repeat &&
      !wasUpDown &&
      (code === 'KeyW' || key === 'w') &&
      PG.activeScene &&
      PG.activeScene.isPlaying &&
      PG.activeScene.startDash
    ) {
      const now = performance.now();
      if (now - lastDashTapUp <= DASH_DOUBLE_TAP_MS) {
        lastDashTapUp = 0;
        const dirX = (appState.keyRight ? 1 : 0) - (appState.keyLeft ? 1 : 0);
        PG.activeScene.startDash(dirX, -1, false);
      } else {
        lastDashTapUp = now;
        lastDashTapDown = 0;
      }
    }
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (code === 'ArrowDown' || code === 'KeyS' || key === 's' || key === 'arrowdown') {
    const wasDownDown = appState.keyDown;
    appState.keyDown = true;
    if (
      !event.repeat &&
      !wasDownDown &&
      (code === 'KeyS' || key === 's') &&
      PG.activeScene &&
      PG.activeScene.isPlaying &&
      PG.activeScene.startDash
    ) {
      const now = performance.now();
      if (now - lastDashTapDown <= DASH_DOUBLE_TAP_MS) {
        lastDashTapDown = 0;
        const dirX = (appState.keyRight ? 1 : 0) - (appState.keyLeft ? 1 : 0);
        PG.activeScene.startDash(dirX, 1, false);
      } else {
        lastDashTapDown = now;
        lastDashTapUp = 0;
      }
    }
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (code === 'Space' || code === 'KeyK' || key === ' ' || key === 'k') {
    appState.keyJump = true;
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (isAltKeyEvent(code, key)) {
    appState.keyBlock = true;
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (
    code === 'KeyJ' ||
    code === 'KeyF' ||
    code === 'KeyZ' ||
    key === 'j' ||
    key === 'f' ||
    key === 'z'
  ) {
    appState.keyShoot = true;
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (code === 'Tab' || key === 'tab') {
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
    if (!event.repeat) {
      PG.audio.ensureAudio();
      PG.hud.switchWeapon();
    }
  } else if (!event.repeat && (code === 'Digit1' || key === '1')) {
    PG.audio.ensureAudio();
    PG.hud.switchWeapon('unarmed');
  } else if (!event.repeat && (code === 'Digit2' || key === '2')) {
    PG.audio.ensureAudio();
    PG.hud.switchWeapon('knife');
  } else if (!event.repeat && (code === 'Digit3' || key === '3')) {
    PG.audio.ensureAudio();
    PG.hud.switchWeapon('pistol');
  } else if (!event.repeat && (code === 'CapsLock' || key === 'capslock')) {
    PG.audio.ensureAudio();
    PG.hud.toggleTransform();
  } else if (!event.repeat && (code === 'KeyM' || key === 'm')) {
    if (PG.activeScene && PG.activeScene.isPlaying) {
      PG.audio.ensureAudio();
      PG.activeScene.summonMonster();
      event.preventDefault();
    }
  } else if (!event.repeat && (code === 'KeyG' || key === 'g')) {
    if (PG.activeScene && PG.activeScene.isPlaying && PG.activeScene.toggleHumanMask) {
      PG.audio.ensureAudio();
      PG.activeScene.toggleHumanMask();
      event.preventDefault();
    }
  } else if (
    !event.repeat &&
    (code === 'KeyC' || key === 'c' || code === 'KeyE' || key === 'e') &&
    PG.activeScene &&
    PG.activeScene.isPlaying
  ) {
    if (PG.activeScene.inBedroom && PG.activeScene.tryExitBedroom && PG.activeScene.tryExitBedroom()) {
      event.preventDefault();
    } else if (
      PG.activeScene.inBedroom &&
      PG.activeScene.tryInteractBedroomGalon &&
      PG.activeScene.tryInteractBedroomGalon()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inBedroom &&
      PG.activeScene.tryInteractBedroomRadio &&
      PG.activeScene.tryInteractBedroomRadio()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryInteractKompleksPoster &&
      PG.activeScene.tryInteractKompleksPoster()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryExitKompleks &&
      PG.activeScene.tryExitKompleks()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryEnterHomeFromKompleks &&
      PG.activeScene.tryEnterHomeFromKompleks()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryEnterLorongKosan &&
      PG.activeScene.tryEnterLorongKosan()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryOpenVendorDialogue &&
      PG.activeScene.tryOpenVendorDialogue()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryOpenSatpamDialogue &&
      PG.activeScene.tryOpenSatpamDialogue()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryOpenMontirDialogue &&
      PG.activeScene.tryOpenMontirDialogue()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inKompleks &&
      PG.activeScene.tryOpenUstadDialogue &&
      PG.activeScene.tryOpenUstadDialogue()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inLorong &&
      PG.activeScene.tryOpenKosGirlDialogue &&
      PG.activeScene.tryOpenKosGirlDialogue()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inLorong &&
      PG.activeScene.tryExitLorong &&
      PG.activeScene.tryExitLorong()
    ) {
      event.preventDefault();
    } else if (
      PG.activeScene.inTrainingArena &&
      PG.activeScene.tryEnterBedroomFromTraining &&
      PG.activeScene.tryEnterBedroomFromTraining()
    ) {
      event.preventDefault();
    } else if (
      !PG.activeScene.inBedroom &&
      !PG.activeScene.inKompleks &&
      !PG.activeScene.inLorong &&
      !PG.activeScene.inTrainingArena &&
      PG.activeScene.tryReturnCityToKompleks &&
      PG.activeScene.tryReturnCityToKompleks()
    ) {
      event.preventDefault();
    } else if (
      (code === 'KeyC' || key === 'c') &&
      PG.activeScene.tryOpenRiderDialogue &&
      PG.activeScene.tryOpenRiderDialogue()
    ) {
      event.preventDefault();
    }
  } else if (
    !event.repeat &&
    (code === 'Enter' || key === 'enter') &&
    PG.activeScene &&
    PG.activeScene.isPlaying &&
    (PG.activeScene.inKompleks || PG.activeScene.inLorong || PG.activeScene.inTrainingArena) &&
    ((PG.activeScene.tryEnterHomeFromKompleks && PG.activeScene.tryEnterHomeFromKompleks()) ||
      (PG.activeScene.tryExitLorong && PG.activeScene.tryExitLorong()) ||
      (PG.activeScene.tryEnterBedroomFromTraining && PG.activeScene.tryEnterBedroomFromTraining()))
  ) {
    event.preventDefault();
  } else if ((code === 'Enter' || key === 'enter') && PG.activeScene && !PG.activeScene.isPlaying) {
    PG.audio.ensureAudio();
    PG.activeScene.startNewGame();
  }
});

window.addEventListener('keyup', (event) => {
  const code = event.code;
  const key = (event.key || '').toLowerCase();
  const isAlt = isAltKeyEvent(code, key);
  if (isAlt) {
    clearBlockInput();
  } else {
    syncBlockKeyFromEvent(event, false);
  }

  if ((code === 'Space' || key === ' ') && PG.skipHold && PG.skipHold.isHolding && PG.skipHold.isHolding()) {
    event.preventDefault();
    PG.skipHold.onKeyUp();
    appState.keyJump = false;
    appState.keyShoot = false;
    return;
  }

  if (code === 'ArrowLeft' || code === 'KeyA' || key === 'a' || key === 'arrowleft') {
    appState.keyLeft = false;
  } else if (code === 'ArrowRight' || code === 'KeyD' || key === 'd' || key === 'arrowright') {
    appState.keyRight = false;
  } else if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
    appState.keyRun = false;
  } else if (code === 'ArrowUp' || code === 'KeyW' || key === 'w' || key === 'arrowup') {
    appState.keyUp = false;
  } else if (code === 'ArrowDown' || code === 'KeyS' || key === 's' || key === 'arrowdown') {
    appState.keyDown = false;
  } else if (code === 'Space' || code === 'KeyK' || key === ' ' || key === 'k') {
    appState.keyJump = false;
  } else if (isAlt) {
    clearBlockInput();
    if (PG.activeScene && PG.activeScene.isPlaying) event.preventDefault();
  } else if (
    code === 'KeyJ' ||
    code === 'KeyF' ||
    code === 'KeyZ' ||
    key === 'j' ||
    key === 'f' ||
    key === 'z'
  ) {
    appState.keyShoot = false;
  }
});

window.addEventListener('blur', clearAllInputs);
window.addEventListener('contextmenu', clearBlockInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearAllInputs();
});
window.addEventListener('pointerdown', (event) => {
  syncBlockKeyFromEvent(event, false);
});
window.addEventListener('pointermove', (event) => {
  syncBlockKeyFromEvent(event, false);
});

DOM.startBtn.addEventListener('click', () => {
  DOM.startBtn.blur();
  PG.audio.ensureAudio();
  if (!PG.activeScene) return;
  const isGameOver = Boolean(
    DOM.overlayScreen && DOM.overlayScreen.classList.contains('is-gameover'),
  );
  if (
    isGameOver &&
    PG.activeScene.hasSavedGame &&
    PG.activeScene.hasSavedGame() &&
    PG.activeScene.loadSavedGame
  ) {
    PG.activeScene.loadSavedGame();
  } else {
    PG.activeScene.startNewGame();
  }
});

if (DOM.menuTrainingBtn) {
  DOM.menuTrainingBtn.addEventListener('click', () => {
    DOM.menuTrainingBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene && PG.activeScene.enterTrainingArena) {
      PG.activeScene.enterTrainingArena();
    }
  });
}

if (DOM.overlayLoadBtn) {
  DOM.overlayLoadBtn.addEventListener('click', () => {
    DOM.overlayLoadBtn.blur();
    PG.audio.ensureAudio();
    if (!PG.activeScene) return;
    if (
      DOM.overlayScreen &&
      (DOM.overlayScreen.classList.contains('is-main-menu') ||
        DOM.overlayScreen.classList.contains('is-gameover')) &&
      PG.activeScene.setMenuView
    ) {
      PG.activeScene.setMenuView('load');
    } else if (PG.activeScene.loadSavedGame) {
      PG.activeScene.loadSavedGame();
    }
  });
}

if (DOM.menuLoadBackBtn) {
  DOM.menuLoadBackBtn.addEventListener('click', () => {
    DOM.menuLoadBackBtn.blur();
    if (PG.activeScene && PG.activeScene.setMenuView) {
      PG.activeScene.setMenuView('main');
    }
  });
}

if (DOM.menuLoadConfirmBtn) {
  DOM.menuLoadConfirmBtn.addEventListener('click', () => {
    DOM.menuLoadConfirmBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene && PG.activeScene.loadSavedGame) {
      PG.activeScene.loadSavedGame(false, PG.activeScene.selectedSaveId || null);
    }
  });
}

if (DOM.menuDeleteSaveBtn) {
  DOM.menuDeleteSaveBtn.addEventListener('click', () => {
    DOM.menuDeleteSaveBtn.blur();
    if (DOM.menuDeleteConfirm) DOM.menuDeleteConfirm.hidden = false;
  });
}

if (DOM.menuDeleteNoBtn) {
  DOM.menuDeleteNoBtn.addEventListener('click', () => {
    DOM.menuDeleteNoBtn.blur();
    if (DOM.menuDeleteConfirm) DOM.menuDeleteConfirm.hidden = true;
  });
}

if (DOM.menuDeleteYesBtn) {
  DOM.menuDeleteYesBtn.addEventListener('click', () => {
    DOM.menuDeleteYesBtn.blur();
    if (PG.activeScene && PG.activeScene.deleteSavedGame) {
      PG.activeScene.deleteSavedGame(PG.activeScene.selectedSaveId || null);
    }
  });
}

if (DOM.pauseResumeBtn) {
  DOM.pauseResumeBtn.addEventListener('click', () => {
    DOM.pauseResumeBtn.blur();
    if (PG.activeScene) {
      PG.activeScene.resumeGame();
    }
  });
}

if (DOM.pauseLoadBtn) {
  DOM.pauseLoadBtn.addEventListener('click', () => {
    DOM.pauseLoadBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene && PG.activeScene.loadSavedGame) {
      PG.activeScene.loadSavedGame();
    }
  });
}

if (DOM.pauseRestartBtn) {
  DOM.pauseRestartBtn.addEventListener('click', () => {
    DOM.pauseRestartBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene) {
      PG.activeScene.startNewGame();
    }
  });
}

if (DOM.pauseTutorialBtn) {
  DOM.pauseTutorialBtn.addEventListener('click', () => {
    DOM.pauseTutorialBtn.blur();
    if (PG.activeScene && PG.activeScene.setPauseView) {
      PG.activeScene.setPauseView('tutorial');
    }
  });
}

if (DOM.pauseTrainingBtn) {
  DOM.pauseTrainingBtn.addEventListener('click', () => {
    DOM.pauseTrainingBtn.blur();
    PG.audio.ensureAudio();
    if (!PG.activeScene) return;
    if (PG.activeScene.inTrainingArena && PG.activeScene.returnToMainStoryFromTraining) {
      PG.activeScene.returnToMainStoryFromTraining();
    } else if (PG.activeScene.enterTrainingArena) {
      PG.activeScene.enterTrainingArena();
    }
  });
}

if (DOM.pauseMenuBtn) {
  DOM.pauseMenuBtn.addEventListener('click', () => {
    DOM.pauseMenuBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene && PG.activeScene.returnToMainMenu) {
      PG.activeScene.returnToMainMenu();
    }
  });
}

if (DOM.pauseTutorialBackBtn) {
  DOM.pauseTutorialBackBtn.addEventListener('click', () => {
    DOM.pauseTutorialBackBtn.blur();
    if (PG.activeScene && PG.activeScene.setPauseView) {
      PG.activeScene.setPauseView('main');
    }
  });
}

if (DOM.pauseDevMenuBtn) {
  DOM.pauseDevMenuBtn.addEventListener('click', () => {
    DOM.pauseDevMenuBtn.blur();
    PG.audio.ensureAudio();
    if (PG.hud && PG.hud.syncDevModeButtons) {
      PG.hud.syncDevModeButtons();
    }
    if (PG.activeScene && PG.activeScene.setPauseView) {
      PG.activeScene.setPauseView('dev');
    }
  });
}

if (DOM.pauseDevBackBtn) {
  DOM.pauseDevBackBtn.addEventListener('click', () => {
    DOM.pauseDevBackBtn.blur();
    if (PG.activeScene && PG.activeScene.setPauseView) {
      PG.activeScene.setPauseView('main');
    }
  });
}

if (DOM.devModeBtn) {
  DOM.devModeBtn.addEventListener('click', () => {
    DOM.devModeBtn.blur();
    if (PG.devWalkable && PG.devWalkable.openEditor) {
      PG.devWalkable.openEditor();
    }
  });
}

if (DOM.spawnMonsterBtn) {
  DOM.spawnMonsterBtn.addEventListener('click', () => {
    DOM.spawnMonsterBtn.blur();
    PG.audio.ensureAudio();
    if (PG.activeScene) {
      PG.activeScene.summonMonster();
    }
  });
}

if (PG.hud && PG.hud.syncDevModeButtons) {
  PG.hud.syncDevModeButtons();
}

[DOM.devModeToggleBtn, DOM.menuDevModeBtn].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    btn.blur();
    PG.audio.ensureAudio();
    if (PG.hud && PG.hud.toggleDevMode) {
      PG.hud.toggleDevMode();
    }
  });
});

[
  [DOM.devUnlockWeaponsBtn, 'unlockAllWeapons'],
  [DOM.devMasterTransformBtn, 'masterTransform'],
  [DOM.devUnlimitedBtn, 'unlimitedResources'],
  [DOM.devAlwaysDaggerBtn, 'alwaysDagger'],
].forEach(([btn, key]) => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    btn.blur();
    PG.audio.ensureAudio();
    if (PG.hud && PG.hud.toggleDevOption) {
      PG.hud.toggleDevOption(key);
    }
  });
});

if (DOM.locationToggleBtn) {
  DOM.locationToggleBtn.addEventListener('click', () => {
    DOM.locationToggleBtn.blur();
    PG.audio.ensureAudio();
    if (PG.hud && PG.hud.toggleLocation) {
      PG.hud.toggleLocation();
    }
  });
}

function syncSoundButtons() {
  const label = appState.soundEnabled ? 'SFX: ON' : 'SFX: OFF';
  const pressed = String(appState.soundEnabled);
  [DOM.soundToggleBtn, DOM.menuSoundBtn].forEach((btn) => {
    if (!btn) return;
    btn.textContent = label;
    btn.setAttribute('aria-pressed', pressed);
  });
}

DOM.soundToggleBtn.addEventListener('click', () => {
  DOM.soundToggleBtn.blur();
  appState.soundEnabled = !appState.soundEnabled;
  syncSoundButtons();
  if (appState.soundEnabled) PG.audio.ensureAudio();
  else if (PG.audio.stopIntroBgm) PG.audio.stopIntroBgm(150);
});

if (DOM.menuSoundBtn) {
  DOM.menuSoundBtn.addEventListener('click', () => {
    DOM.menuSoundBtn.blur();
    appState.soundEnabled = !appState.soundEnabled;
    syncSoundButtons();
    if (appState.soundEnabled) PG.audio.ensureAudio();
    else if (PG.audio.stopIntroBgm) PG.audio.stopIntroBgm(150);
  });
}

if (DOM.fullscreenToggleBtn) {
  if (!document.fullscreenEnabled) {
    DOM.fullscreenToggleBtn.hidden = true;
    if (DOM.menuFullscreenBtn) DOM.menuFullscreenBtn.hidden = true;
  } else {
    const syncFullscreenBtn = () => {
      const isFs = Boolean(document.fullscreenElement);
      const label = isFs ? '✕ EXIT' : '⛶ FULL';
      const pressed = String(isFs);
      [DOM.fullscreenToggleBtn, DOM.menuFullscreenBtn].forEach((btn) => {
        if (!btn) return;
        btn.textContent = label;
        btn.setAttribute('aria-pressed', pressed);
      });
    };

    const toggleFullscreen = (btn) => {
      if (btn) btn.blur();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    };

    DOM.fullscreenToggleBtn.addEventListener('click', () =>
      toggleFullscreen(DOM.fullscreenToggleBtn),
    );
    if (DOM.menuFullscreenBtn) {
      DOM.menuFullscreenBtn.addEventListener('click', () =>
        toggleFullscreen(DOM.menuFullscreenBtn),
      );
    }

    document.addEventListener('fullscreenchange', syncFullscreenBtn);
    syncFullscreenBtn();
  }
}

  PG.input = { clearAllInputs };
})();
