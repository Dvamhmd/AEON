(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const DOM = PG.dom;
  const appState = PG.state;
  const playSfx = PG.audio.playSfx;

  const WEAPON_ICONS = {
    'normal:unarmed': '<img src="icon-unarmed.png" alt="" draggable="false">',
    'normal:knife': '<img src="icon-knife.png" alt="" draggable="false">',
    'normal:dagger': '<img src="icon-teleport-dagger.png" alt="" draggable="false">',
    'normal:pistol': '<img src="icon-pistol.png" alt="" draggable="false">',
    'knight:unarmed': '<img src="icon-knight-unarmed.png" alt="" draggable="false">',
    'knight:sword': '<img src="icon-knight-sword.png" alt="" draggable="false">',
  };
  let lastWeaponIconKey = '';
  let lastAmmoStr = '';
  let lastAmmoVisible = null;
  let lastAmmoState = '';
  let lastCdOverlayVisible = null;
  let lastCdOverlayMode = '';
  let lastCdFillRatio = '';
  let lastWeaponCooldownFlag = null;
  let lastShotsStr = '';
  let lastHpStr = '';
  let lastHpTier = '';
  let lastHpRatio = '';
  let lastHpMax = 0;
  let lastKnightHpStr = '';
  let lastKnightHpRatio = '';
  let lastKnightHpVisible = null;
  let lastKnightHpLocked = null;
  let lastKillsStr = '';

  function syncHud() {
    const isKnight = appState.form === 'knight';
    const isKnightSword = isKnight && appState.knightWeapon === 'sword';
    const isKnife = appState.weapon === 'knife';
    const isPistol = appState.weapon === 'pistol';
    const weaponLabel = isKnight
      ? isKnightSword
        ? 'PEDANG'
        : 'KOSONG'
      : isKnife
        ? 'TELEPORT'
        : isPistol
          ? 'PISTOL'
          : 'KOSONG';
    if (DOM.actionEl && DOM.actionEl.textContent !== appState.actionLabel) {
      DOM.actionEl.textContent = appState.actionLabel;
    }
    if (DOM.weaponEl && DOM.weaponEl.textContent !== weaponLabel) {
      DOM.weaponEl.textContent = weaponLabel;
    }
    const isDaggerForm = Boolean(
      !isKnight &&
        isKnife &&
        PG.activeScene &&
        PG.activeScene.isDaggerFormActive &&
        PG.activeScene.isDaggerFormActive(),
    );
    const weaponIconKey = isKnight
      ? `knight:${isKnightSword ? 'sword' : 'unarmed'}`
      : `normal:${isKnife ? (isDaggerForm ? 'dagger' : 'knife') : isPistol ? 'pistol' : 'unarmed'}`;
    if (weaponIconKey !== lastWeaponIconKey) {
      lastWeaponIconKey = weaponIconKey;
      if (DOM.weaponIconEl) {
        DOM.weaponIconEl.innerHTML = WEAPON_ICONS[weaponIconKey] || WEAPON_ICONS['normal:unarmed'];
      }
      if (DOM.weaponIndicatorEl) {
        DOM.weaponIndicatorEl.classList.toggle('is-knight', isKnight);
        DOM.weaponIndicatorEl.classList.toggle('is-asset', true);
      }
      if (DOM.weaponIndicatorNumEl) {
        DOM.weaponIndicatorNumEl.textContent = isKnight
          ? isKnightSword
            ? '2'
            : '1'
          : isKnife
            ? '2'
            : isPistol
              ? '3'
              : '1';
      }
    }
    const showPistolAmmo = !isKnight && isPistol;
    const showDaggerCharges = !isKnight && isKnife;
    const scene = PG.activeScene;
    const isTrainingArena = Boolean(scene && scene.inTrainingArena);
    const isUnlimitedDev = Boolean((appState.devMode && appState.devUnlimitedResources) || isTrainingArena);
    const maxCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
    const daggerCharges = isUnlimitedDev
      ? maxCharges
      : showDaggerCharges && scene && Number.isFinite(scene.humanTeleportCharges)
        ? Math.max(0, Math.min(maxCharges, scene.humanTeleportCharges))
        : maxCharges;
    const daggerEmptyCd = isUnlimitedDev ? 0 : showDaggerCharges && scene
      ? Math.max(0, scene.humanTeleportEmptyCooldown || 0)
      : 0;
    const daggerChargeCd = isUnlimitedDev ? 0 : showDaggerCharges && scene
      ? Math.max(0, scene.humanTeleportChargeTimer || 0)
      : 0;
    const daggerIsEmptyCd = showDaggerCharges && !isUnlimitedDev && daggerEmptyCd > 0;
    const daggerIsWaiting = showDaggerCharges && !isUnlimitedDev && !daggerIsEmptyCd && daggerCharges < maxCharges && Boolean(scene && scene.humanTeleportChargeWaiting);
    const daggerIsRecharging = showDaggerCharges && !isUnlimitedDev && !daggerIsEmptyCd && !daggerIsWaiting && daggerCharges < maxCharges && daggerChargeCd > 0;

    if (DOM.weaponIndicatorEl && daggerIsEmptyCd !== lastWeaponCooldownFlag) {
      lastWeaponCooldownFlag = daggerIsEmptyCd;
      DOM.weaponIndicatorEl.classList.toggle('is-cooldown', daggerIsEmptyCd);
    }
    if (DOM.weaponAmmoEl) {
      const showAmmo = showPistolAmmo || showDaggerCharges;
      if (showAmmo !== lastAmmoVisible) {
        lastAmmoVisible = showAmmo;
        DOM.weaponAmmoEl.hidden = !showAmmo;
      }
      if (showPistolAmmo) {
        const isInfinite = isUnlimitedDev;
        const ammo = Math.max(0, appState.ammo);
        const ammoStr = isInfinite ? '∞' : `${ammo}/${C.PISTOL_MAX_AMMO}`;
        if (ammoStr !== lastAmmoStr) {
          lastAmmoStr = ammoStr;
          DOM.weaponAmmoEl.textContent = ammoStr;
        }
        const ammoState = isInfinite ? 'ok' : ammo === 0 ? 'empty' : ammo <= 3 ? 'low' : 'ok';
        if (ammoState !== lastAmmoState) {
          lastAmmoState = ammoState;
          DOM.weaponAmmoEl.classList.toggle('is-empty', ammoState === 'empty');
          DOM.weaponAmmoEl.classList.toggle('is-low', ammoState === 'low');
        }
      } else if (showDaggerCharges) {
        const chargeStr = isUnlimitedDev ? '∞' : `${daggerCharges}/${maxCharges}`;
        if (chargeStr !== lastAmmoStr) {
          lastAmmoStr = chargeStr;
          DOM.weaponAmmoEl.textContent = chargeStr;
        }
        const ammoState = isUnlimitedDev ? 'ok' : daggerIsEmptyCd ? 'empty' : daggerCharges <= 2 ? 'low' : 'ok';
        if (ammoState !== lastAmmoState) {
          lastAmmoState = ammoState;
          DOM.weaponAmmoEl.classList.toggle('is-empty', ammoState === 'empty');
          DOM.weaponAmmoEl.classList.toggle('is-low', ammoState === 'low');
        }
      }
    }
    if (DOM.weaponCdOverlayEl) {
      const showCdOverlay = daggerIsEmptyCd || daggerIsRecharging;
      if (showCdOverlay !== lastCdOverlayVisible) {
        lastCdOverlayVisible = showCdOverlay;
        DOM.weaponCdOverlayEl.hidden = !showCdOverlay;
      }
      if (showCdOverlay) {
        const overlayMode = daggerIsEmptyCd ? 'empty' : 'recharging';
        if (overlayMode !== lastCdOverlayMode) {
          lastCdOverlayMode = overlayMode;
          DOM.weaponCdOverlayEl.classList.toggle('is-recharging', overlayMode === 'recharging');
        }
        const emptyMax = C.HUMAN_TELEPORT_EMPTY_COOLDOWN || 15;
        const chargeMax = C.HUMAN_TELEPORT_CHARGE_COOLDOWN || 3;
        const frac = daggerIsEmptyCd
          ? Math.max(0, Math.min(1, 1 - daggerEmptyCd / emptyMax))
          : Math.max(0, Math.min(1, 1 - daggerChargeCd / chargeMax));
        const deg = (frac * 360).toFixed(1);
        const fillKey = `${overlayMode}:${deg}`;
        if (fillKey !== lastCdFillRatio) {
          lastCdFillRatio = fillKey;
          DOM.weaponCdOverlayEl.style.setProperty('--cd-angle', `${deg}deg`);
          DOM.weaponCdOverlayEl.style.setProperty('--cd-hand', `${deg}deg`);
        }
      }
    }
    if (DOM.shotsEl) {
      const shotsStr = String(appState.shotsCount);
      if (shotsStr !== lastShotsStr) {
        lastShotsStr = shotsStr;
        DOM.shotsEl.textContent = shotsStr;
      }
    }
    if (DOM.hpEl || DOM.hpBarFillEl) {
      const clampedHp = Math.max(0, appState.hp);
      const maxHp = isKnight ? C.KNIGHT_MAX_HP : C.PLAYER_MAX_HP;
      const hpStr = String(clampedHp);
      if (hpStr !== lastHpStr) {
        lastHpStr = hpStr;
        if (DOM.hpEl) DOM.hpEl.textContent = hpStr;
        if (DOM.hpBarEl) DOM.hpBarEl.setAttribute('aria-valuenow', String(Math.round(clampedHp)));
      }
      const ratio = Math.min(1, clampedHp / maxHp);
      const ratioStr = ratio.toFixed(3);
      if (DOM.hpBarFillEl && ratioStr !== lastHpRatio) {
        lastHpRatio = ratioStr;
        DOM.hpBarFillEl.style.transform = `scaleX(${ratioStr})`;
      }
      if (DOM.hpBarEl && maxHp !== lastHpMax) {
        lastHpMax = maxHp;
        DOM.hpBarEl.setAttribute('aria-valuemax', String(maxHp));
      }
      const tier = appState.hp <= maxHp * 0.3 ? 'low' : appState.hp <= maxHp * 0.6 ? 'mid' : 'high';
      if (tier !== lastHpTier) {
        lastHpTier = tier;
        if (DOM.hpEl) {
          DOM.hpEl.classList.toggle('is-low', tier === 'low');
          DOM.hpEl.classList.toggle('is-mid', tier === 'mid');
        }
        if (DOM.hpBarFillEl) {
          DOM.hpBarFillEl.classList.toggle('is-low', tier === 'low');
          DOM.hpBarFillEl.classList.toggle('is-mid', tier === 'mid');
        }
      }
    }
    if (DOM.knightHpGroupEl && (DOM.knightHpEl || DOM.knightHpBarFillEl)) {
      const showKnightHp = !isKnight;
      if (showKnightHp !== lastKnightHpVisible) {
        lastKnightHpVisible = showKnightHp;
        DOM.knightHpGroupEl.hidden = !showKnightHp;
      }
      if (showKnightHp) {
        const displayKnightHp = Math.floor(Math.max(0, appState.knightHp));
        const knightHpStr = String(displayKnightHp);
        if (DOM.knightHpEl && knightHpStr !== lastKnightHpStr) {
          lastKnightHpStr = knightHpStr;
          DOM.knightHpEl.textContent = knightHpStr;
        }
        const knightRatio = Math.min(1, Math.max(0, appState.knightHp) / C.KNIGHT_MAX_HP);
        const knightRatioStr = knightRatio.toFixed(3);
        if (DOM.knightHpBarFillEl && knightRatioStr !== lastKnightHpRatio) {
          lastKnightHpRatio = knightRatioStr;
          DOM.knightHpBarFillEl.style.transform = `scaleX(${knightRatioStr})`;
          if (DOM.knightHpBarEl) {
            DOM.knightHpBarEl.setAttribute('aria-valuenow', String(displayKnightHp));
          }
        }
        const isLocked =
          !(appState.devMode && appState.devMasterTransform) &&
          !(PG.activeScene && PG.activeScene.inTrainingArena) &&
          appState.knightHp < C.KNIGHT_MIN_TRANSFORM_HP;
        if (isLocked !== lastKnightHpLocked) {
          lastKnightHpLocked = isLocked;
          if (DOM.knightHpEl) {
            DOM.knightHpEl.classList.toggle('is-low', isLocked);
          }
          if (DOM.knightHpBarFillEl) {
            DOM.knightHpBarFillEl.classList.toggle('is-low', isLocked);
          }
        }
      }
    }
    if (DOM.killsEl) {
      const killStr = String(appState.kills);
      if (killStr !== lastKillsStr) {
        lastKillsStr = killStr;
        DOM.killsEl.textContent = killStr;
      }
    }
  }

  function resetHudCache() {
    lastWeaponIconKey = '';
    lastAmmoStr = '';
    lastAmmoVisible = null;
    lastAmmoState = '';
    lastCdOverlayVisible = null;
    lastCdOverlayMode = '';
    lastCdFillRatio = '';
    lastWeaponCooldownFlag = null;
    lastShotsStr = '';
    lastHpStr = '';
    lastHpTier = '';
    lastHpRatio = '';
    lastHpMax = 0;
    lastKnightHpStr = '';
    lastKnightHpRatio = '';
    lastKnightHpVisible = null;
    lastKnightHpLocked = null;
    lastKillsStr = '';
  }

  function toggleTransform() {
    if (
      !PG.activeScene ||
      PG.activeScene.isPaused ||
      PG.activeScene.transformTimer > 0 ||
      (PG.activeScene.isPlayerControlLocked && PG.activeScene.isPlayerControlLocked()) ||
      (PG.activeScene.isHumanTutorialFreezeActive && PG.activeScene.isHumanTutorialFreezeActive())
    ) {
      return;
    }
    const nextForm = appState.form === 'knight' ? 'normal' : 'knight';
    const isMasterTransform = Boolean(
      (appState.devMode && appState.devMasterTransform) || PG.activeScene.inTrainingArena,
    );
    if (nextForm === 'knight' && PG.activeScene.inBedroom && !isMasterTransform) {
      if (PG.activeScene.showNotice) {
        PG.activeScene.showNotice('Tidak perlu berubah di dalam kamar.');
      }
      playSfx('switch-unarmed');
      return;
    }
    if (
      !isMasterTransform &&
      nextForm === 'knight' &&
      PG.activeScene.isKnightTransformBlocked &&
      PG.activeScene.isKnightTransformBlocked()
    ) {
      if (PG.activeScene.showEmergencyWarning) {
        PG.activeScene.showEmergencyWarning('Knight Access Denied');
      } else if (PG.activeScene.showNotice) {
        PG.activeScene.showNotice('Knight Access Denied');
      }
      playSfx('switch-unarmed');
      return;
    }
    if (!isMasterTransform && nextForm === 'knight' && appState.knightHp < C.KNIGHT_MIN_TRANSFORM_HP) {
      const displayHp = Math.floor(Math.max(0, appState.knightHp));
      const waitSec = Math.ceil(
        (C.KNIGHT_MIN_TRANSFORM_HP - appState.knightHp) / C.KNIGHT_REGEN_PER_SEC,
      );
      if (PG.activeScene.showNotice) {
        PG.activeScene.showNotice(
          `HP Knight ${displayHp}/${C.KNIGHT_MIN_TRANSFORM_HP} (tunggu ${waitSec}d)`,
        );
      }
      playSfx('switch-unarmed');
      return;
    }
    PG.activeScene.startTransform(nextForm);
  }

  function switchWeapon(targetWeapon = null) {
    if (
      PG.activeScene &&
      (PG.activeScene.isPaused ||
        PG.activeScene.transformTimer > 0 ||
        (PG.activeScene.isPlayerControlLocked && PG.activeScene.isPlayerControlLocked()))
    ) {
      return;
    }
    if (
      PG.activeScene &&
      PG.activeScene.isHumanTutorialFreezeActive &&
      PG.activeScene.isHumanTutorialFreezeActive() &&
      !(targetWeapon === 'knife' && PG.activeScene.isTutorialActionAllowed('weapon-knife'))
    ) {
      return;
    }
    const order = ['unarmed', 'knife', 'pistol'];
    let nextWeapon =
      order.includes(targetWeapon)
        ? targetWeapon
        : order[(order.indexOf(appState.weapon) + 1) % order.length];
    const wasKnight = appState.form === 'knight';
    if (wasKnight) {
      if (targetWeapon === 'pistol') {
        if (PG.activeScene && PG.activeScene.showNotice) {
          PG.activeScene.showNotice('Knight belum memiliki pistol');
        }
        playSfx('switch-unarmed');
        return;
      }
      const nextKnightWeapon =
        targetWeapon === 'knife'
          ? 'sword'
          : targetWeapon === 'unarmed'
            ? 'unarmed'
            : appState.knightWeapon === 'sword'
              ? 'unarmed'
              : 'sword';
      if (nextKnightWeapon === appState.knightWeapon) return;
      if (PG.activeScene && PG.activeScene.clearRunStow) PG.activeScene.clearRunStow();
      if (nextKnightWeapon === 'unarmed') {
        if (PG.activeScene && PG.activeScene.beginKnightSwordSheathe && PG.activeScene.beginKnightSwordSheathe('unarmed')) {
          playSfx('switch-unarmed');
          return;
        }
        appState.knightWeapon = 'unarmed';
        playSfx('switch-unarmed');
      } else {
        appState.knightWeapon = 'sword';
        if (PG.activeScene && PG.activeScene.beginKnightSwordSummon) {
          PG.activeScene.beginKnightSwordSummon();
        }
        playSfx('switch-knife');
      }
      syncHud();
      return;
    }
    const allWeaponsDev = Boolean(
      (appState.devMode && appState.devUnlockAllWeapons) ||
        (PG.activeScene && PG.activeScene.inTrainingArena),
    );
    const noPistolHere = !allWeaponsDev && (!appState.pistolUnlocked || Boolean(PG.activeScene && PG.activeScene.inLorong));
    const daggerAway =
      PG.activeScene &&
      PG.activeScene.humanTeleportWeaponActive &&
      PG.activeScene.humanTeleportWeaponDisarmed;
    if (noPistolHere && nextWeapon === 'pistol') {
      if (targetWeapon === 'pistol') {
        if (PG.activeScene.showNotice) {
          PG.activeScene.showNotice('Belum memiliki pistol!');
        }
        playSfx('switch-unarmed');
        return;
      }
      nextWeapon = 'unarmed';
      if (nextWeapon === appState.weapon && daggerAway) {
        if (PG.activeScene.showNotice) {
          PG.activeScene.showNotice('Belati Teleport belum diambil!');
        }
        playSfx('switch-unarmed');
        return;
      }
    }
    if (daggerAway && nextWeapon === 'knife') {
      if (targetWeapon === 'knife') {
        if (PG.activeScene.showNotice) {
          PG.activeScene.showNotice('Belati Teleport belum diambil!');
        }
        playSfx('switch-unarmed');
        return;
      }
      nextWeapon = noPistolHere ? 'unarmed' : 'pistol';
    }
    if (nextWeapon === appState.weapon) return;
    if (PG.activeScene && PG.activeScene.clearRunStow) PG.activeScene.clearRunStow();

    const prevWeapon = appState.weapon;
    if (PG.activeScene && prevWeapon === 'pistol' && nextWeapon !== 'pistol' && PG.activeScene.beginPistolHolster) {
      if (PG.activeScene.beginPistolHolster(nextWeapon)) {
        playSfx(nextWeapon === 'knife' ? 'switch-knife' : 'switch-unarmed');
        return;
      }
    }
    if (PG.activeScene && prevWeapon === 'knife' && nextWeapon !== 'knife' && PG.activeScene.beginKnifeSheathe) {
      if (PG.activeScene.beginKnifeSheathe(nextWeapon)) {
        playSfx(nextWeapon === 'pistol' ? 'switch-pistol' : 'switch-unarmed');
        return;
      }
    }

    appState.weapon = nextWeapon;
    if (PG.activeScene) {
      PG.activeScene.onWeaponChanged(prevWeapon);
    }
    playSfx(
      nextWeapon === 'knife'
        ? 'switch-knife'
        : nextWeapon === 'pistol'
          ? 'switch-pistol'
          : 'switch-unarmed',
    );
    syncHud();
  }


  function toggleLocation() {
    if (PG.activeScene && PG.activeScene.inBedroom) {
      if (PG.activeScene.exitBedroomToKompleks) {
        PG.activeScene.exitBedroomToKompleks();
      }
      return;
    }
    if (PG.activeScene && PG.activeScene.inKompleks) {
      if (PG.activeScene.exitKompleksToCity) {
        PG.activeScene.exitKompleksToCity();
      }
      return;
    }
    const locations = (C && C.LOCATIONS) || [
      { id: 'city', label: 'KOTA MALAM', shortLabel: 'KOTA' },
      { id: 'desert', label: 'GURUN SIANG', shortLabel: 'GURUN' },
    ];
    const curIdx = locations.findIndex((loc) => loc.id === appState.location);
    const nextLoc = locations[(curIdx + 1) % locations.length];
    appState.location = nextLoc.id;
    if (DOM.locationToggleBtn) {
      DOM.locationToggleBtn.textContent = `LOKASI: ${nextLoc.shortLabel}`;
      DOM.locationToggleBtn.setAttribute('aria-label', `Lokasi saat ini: ${nextLoc.label}. Klik untuk mengganti.`);
    }
    if (PG.activeScene && PG.activeScene.applyLocation) {
      PG.activeScene.applyLocation();
    }
    if (PG.activeScene && PG.activeScene.isPlaying && PG.activeScene.showNotice) {
      PG.activeScene.showNotice(`LOKASI: ${nextLoc.label}`);
    }
  }

  function saveDevOptions() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(
          C.DEV_OPTIONS_KEY,
          JSON.stringify({
            unlockAllWeapons: Boolean(appState.devUnlockAllWeapons),
            masterTransform: Boolean(appState.devMasterTransform),
            unlimitedResources: Boolean(appState.devUnlimitedResources),
            alwaysDagger: Boolean(appState.devAlwaysDagger),
          }),
        );
      }
    } catch (_err) {
      // Abaikan jika localStorage tidak tersedia
    }
  }

  function syncDevModeButtons() {
    const isDev = Boolean(appState.devMode);
    const label = isDev ? 'MODE DEV: ON' : 'MODE DEV: OFF';
    const pressed = String(isDev);
    [DOM.devModeToggleBtn, DOM.menuDevModeBtn].forEach((btn) => {
      if (!btn) return;
      btn.textContent = label;
      btn.setAttribute('aria-pressed', pressed);
      btn.classList.toggle('is-active', isDev);
    });
    if (DOM.pauseDevMenuBtn) {
      DOM.pauseDevMenuBtn.textContent = isDev ? 'MODE DEV • ON' : 'MODE DEV';
      DOM.pauseDevMenuBtn.setAttribute('aria-pressed', pressed);
      DOM.pauseDevMenuBtn.classList.toggle('is-active', isDev);
    }
    if (DOM.pauseDevOptionsEl) {
      DOM.pauseDevOptionsEl.hidden = false;
      DOM.pauseDevOptionsEl.classList.toggle('is-disabled', !isDev);
    }
    const syncOpt = (btn, active, onText, offText) => {
      if (!btn) return;
      const val = Boolean(isDev && active);
      btn.textContent = val ? onText : offText;
      btn.setAttribute('aria-pressed', String(val));
      btn.classList.toggle('is-active', val);
      btn.disabled = !isDev;
    };
    syncOpt(DOM.devUnlockWeaponsBtn, appState.devUnlockAllWeapons, 'SEMUA SENJATA: ON', 'SEMUA SENJATA: OFF');
    syncOpt(DOM.devMasterTransformBtn, appState.devMasterTransform, 'MASTER TRANSFORM: ON', 'MASTER TRANSFORM: OFF');
    syncOpt(DOM.devUnlimitedBtn, appState.devUnlimitedResources, 'PELURU & TP ∞: ON', 'PELURU & TP ∞: OFF');
    syncOpt(DOM.devAlwaysDaggerBtn, appState.devAlwaysDagger, 'BELATI TP SELALU: ON', 'BELATI TP SELALU: OFF');
  }

  function toggleDevMode() {
    appState.devMode = !appState.devMode;
    appState.masterControl = Boolean(appState.devMode && appState.devMasterTransform);
    try {
      if (window.localStorage) {
        window.localStorage.setItem(C.DEV_MODE_KEY, appState.devMode ? '1' : '0');
      }
    } catch (_err) {
      // Abaikan jika localStorage tidak tersedia
    }
    if (!appState.devMode && appState.weapon === 'pistol' && !appState.pistolUnlocked) {
      appState.weapon = 'unarmed';
      if (PG.activeScene && PG.activeScene.onWeaponChanged) {
        PG.activeScene.onWeaponChanged('pistol');
      }
    }
    syncDevModeButtons();
    syncHud();
    if (PG.activeScene && PG.activeScene.isPlaying && PG.activeScene.showNotice) {
      PG.activeScene.showNotice(
        appState.devMode
          ? 'MODE DEV ON: Atur opsi dev di menu Pause'
          : 'MODE DEV OFF: Kembali ke aturan canon Chapter 1',
      );
    }
  }

  function toggleDevOption(optionKey) {
    if (!appState.devMode) return;
    let notice = '';
    if (optionKey === 'unlockAllWeapons') {
      appState.devUnlockAllWeapons = !appState.devUnlockAllWeapons;
      if (!appState.devUnlockAllWeapons && appState.weapon === 'pistol' && !appState.pistolUnlocked) {
        appState.weapon = 'unarmed';
        if (PG.activeScene && PG.activeScene.onWeaponChanged) {
          PG.activeScene.onWeaponChanged('pistol');
        }
      }
      notice = appState.devUnlockAllWeapons
        ? 'DEV: Semua senjata terbuka (termasuk Pistol)'
        : 'DEV: Senjata kembali sesuai canon Chapter 1';
    } else if (optionKey === 'masterTransform') {
      appState.devMasterTransform = !appState.devMasterTransform;
      appState.masterControl = Boolean(appState.devMode && appState.devMasterTransform);
      notice = appState.devMasterTransform
        ? 'DEV: Master Transform aktif'
        : 'DEV: Master Transform nonaktif';
    } else if (optionKey === 'unlimitedResources') {
      appState.devUnlimitedResources = !appState.devUnlimitedResources;
      if (appState.devUnlimitedResources) {
        appState.ammo = C.PISTOL_MAX_AMMO;
        if (PG.activeScene) {
          PG.activeScene.teleportCooldown = 0;
          PG.activeScene.humanTeleportEmptyCooldown = 0;
          PG.activeScene.humanTeleportChargeTimer = 0;
          PG.activeScene.humanTeleportChargeWaiting = false;
          PG.activeScene.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
        }
      }
      notice = appState.devUnlimitedResources
        ? 'DEV: Peluru & Teleport tak terbatas aktif'
        : 'DEV: Peluru & Teleport kembali normal';
    } else if (optionKey === 'alwaysDagger') {
      appState.devAlwaysDagger = !appState.devAlwaysDagger;
      notice = appState.devAlwaysDagger
        ? 'DEV: Belati Teleport selalu aktif'
        : 'DEV: Belati Teleport kembali normal (aktif saat ada monster)';
    } else {
      return;
    }
    saveDevOptions();
    syncDevModeButtons();
    syncHud();
    if (PG.activeScene && PG.activeScene.isPlaying && PG.activeScene.showNotice && notice) {
      PG.activeScene.showNotice(notice);
    }
  }

  PG.hud = {
    WEAPON_ICONS,
    syncHud,
    resetHudCache,
    toggleTransform,
    switchWeapon,
    toggleLocation,
    syncDevModeButtons,
    toggleDevMode,
    toggleDevOption,
  };
})();
