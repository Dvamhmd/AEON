(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const appState = PG.state;
  PG.sceneMixins = PG.sceneMixins || {};

  PG.sceneMixins.combat = {
    beginPistolHolster(targetWeapon) {
      if (!this.humanPistolSprite || !this.anims.exists('pistol-holster')) return false;
      if (this.cancelPistolAim) this.cancelPistolAim();
      this.pendingWeapon = targetWeapon;
      this.humanPistolPhase = 'holstering';
      this.shootAnimTimer = 0;
      this.humanPistolSprite.play('pistol-holster', true);
      return true;
    },

    beginKnightSwordSummon() {
      if (!this.knightSwordSprite || !this.anims.exists('knight-sword-summon')) return false;
      this.pendingKnightWeapon = null;
      this.isKnightFighting = false;
      this.knightPunchBuffered = false;
      this.knightSwordPhase = 'summoning';
      this.shootAnimTimer = 0;
      this.knightSwordSprite.play('knight-sword-summon', true);
      return true;
    },

    beginKnightSwordSheathe(targetWeapon) {
      if (!this.knightSwordSprite || !this.anims.exists('knight-sword-sheathe')) return false;
      this.pendingKnightWeapon = targetWeapon;
      this.isKnightFighting = false;
      this.knightPunchBuffered = false;
      this.knightSwordPhase = 'sheathing';
      this.shootAnimTimer = 0;
      this.knightSwordSprite.play('knight-sword-sheathe', true);
      return true;
    },

    beginKnifeSheathe(targetWeapon) {
      const sheatheKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-sheathe') : 'knife-sheathe';
      if (!this.humanKnifeSprite || !this.anims.exists(sheatheKey)) return false;
      this.pendingWeapon = targetWeapon;
      this.humanKnifePhase = 'sheathing';
      this.shootAnimTimer = 0;
      this.humanKnifeSprite.play(sheatheKey, true);
      return true;
    },

    resetRunStowAnimSpeed() {
      if (this.humanPistolSprite && this.humanPistolSprite.anims) {
        this.humanPistolSprite.anims.timeScale = 1;
      }
      if (this.humanKnifeSprite && this.humanKnifeSprite.anims) {
        this.humanKnifeSprite.anims.timeScale = 1;
      }
      if (this.knightSwordSprite && this.knightSwordSprite.anims) {
        this.knightSwordSprite.anims.timeScale = 1;
      }
      if (this.humanPistolRunStowSprite && this.humanPistolRunStowSprite.anims) {
        this.humanPistolRunStowSprite.anims.timeScale = 1;
      }
      if (this.humanKnifeRunStowSprite && this.humanKnifeRunStowSprite.anims) {
        this.humanKnifeRunStowSprite.anims.timeScale = 1;
      }
    },

    clearRunStow() {
      this.resetRunStowAnimSpeed();
      if (this.humanPistolRunStowSprite && this.humanPistolRunStowSprite.anims) {
        this.humanPistolRunStowSprite.anims.stop();
        this.humanPistolRunStowSprite.setFrame(0);
      }
      if (this.humanKnifeRunStowSprite && this.humanKnifeRunStowSprite.anims) {
        this.humanKnifeRunStowSprite.anims.stop();
        this.humanKnifeRunStowSprite.setFrame(0);
      }
      this.runStowedWeapon = null;
      this.runStowedKnightWeapon = null;
      this.runStowState = null;
      this.runStowUseRunSprite = false;
      this.runStowStopTimer = 0;
    },

    beginRunStowWeapon() {
      if (this.runStowState === 'stowing') return true;
      if (appState.form === 'knight') {
        if (appState.knightWeapon !== 'sword') return false;
        if (!this.beginKnightSwordSheathe('unarmed')) return false;
        if (this.knightSwordSprite && this.knightSwordSprite.anims) {
          this.knightSwordSprite.anims.timeScale = 1.45;
        }
        this.runStowedKnightWeapon = 'sword';
        this.runStowedWeapon = null;
        this.runStowState = 'stowing';
        this.runStowUseRunSprite = false;
        this.runStowStopTimer = 0;
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-unarmed');
        return true;
      }
      if (appState.weapon === 'pistol') {
        if (this.humanPistolRunStowSprite && this.anims.exists('pistol-run-holster')) {
          if (this.cancelPistolAim) this.cancelPistolAim();
          if (this.humanPistolSprite && this.humanPistolSprite.anims) {
            this.humanPistolSprite.anims.stop();
          }
          this.pendingWeapon = 'unarmed';
          this.humanPistolPhase = 'holstering';
          this.shootAnimTimer = 0;
          if (this.humanPistolRunStowSprite.anims) {
            this.humanPistolRunStowSprite.anims.stop();
            this.humanPistolRunStowSprite.anims.timeScale = 1;
          }
          this.humanPistolRunStowSprite.setFrame(0);
          this.humanPistolRunStowSprite.play('pistol-run-holster', false);
          this.runStowedWeapon = 'pistol';
          this.runStowedKnightWeapon = null;
          this.runStowState = 'stowing';
          this.runStowUseRunSprite = true;
          this.runStowStopTimer = 0;
          if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-unarmed');
          return true;
        }
        if (!this.beginPistolHolster('unarmed')) return false;
        if (this.humanPistolSprite && this.humanPistolSprite.anims) {
          this.humanPistolSprite.anims.timeScale = 1.45;
        }
        this.runStowedWeapon = 'pistol';
        this.runStowedKnightWeapon = null;
        this.runStowState = 'stowing';
        this.runStowUseRunSprite = false;
        this.runStowStopTimer = 0;
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-unarmed');
        return true;
      }
      if (appState.weapon === 'knife') {
        const runSheatheKey = this.getKnifeAnimKey
          ? this.getKnifeAnimKey('knife-run-sheathe')
          : 'knife-run-sheathe';
        if (this.humanKnifeRunStowSprite && this.anims.exists(runSheatheKey)) {
          if (this.humanKnifeSprite && this.humanKnifeSprite.anims) {
            this.humanKnifeSprite.anims.stop();
          }
          this.pendingWeapon = 'unarmed';
          this.humanKnifePhase = 'sheathing';
          this.shootAnimTimer = 0;
          if (this.humanKnifeRunStowSprite.anims) {
            this.humanKnifeRunStowSprite.anims.stop();
            this.humanKnifeRunStowSprite.anims.timeScale = 1;
          }
          this.humanKnifeRunStowSprite.setFrame(0);
          this.humanKnifeRunStowSprite.play(runSheatheKey, false);
          this.runStowedWeapon = 'knife';
          this.runStowedKnightWeapon = null;
          this.runStowState = 'stowing';
          this.runStowUseRunSprite = true;
          this.runStowStopTimer = 0;
          if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-unarmed');
          return true;
        }
        if (!this.beginKnifeSheathe('unarmed')) return false;
        if (this.humanKnifeSprite && this.humanKnifeSprite.anims) {
          this.humanKnifeSprite.anims.timeScale = 1.45;
        }
        this.runStowedWeapon = 'knife';
        this.runStowedKnightWeapon = null;
        this.runStowState = 'stowing';
        this.runStowUseRunSprite = false;
        this.runStowStopTimer = 0;
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-unarmed');
        return true;
      }
      return false;
    },

    redrawRunStowedWeapon() {
      if (appState.form === 'knight') {
        const w = this.runStowedKnightWeapon;
        this.clearRunStow();
        if (w !== 'sword' || appState.knightWeapon !== 'unarmed') return false;
        appState.knightWeapon = 'sword';
        if (!this.beginKnightSwordSummon()) {
          this.knightSwordPhase = 'ready';
        }
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-knife');
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        return true;
      }
      const w = this.runStowedWeapon;
      this.clearRunStow();
      if (!w || appState.weapon !== 'unarmed') return false;
      if (w === 'knife' && this.humanTeleportWeaponActive && this.humanTeleportWeaponDisarmed) {
        return false;
      }
      if (w === 'pistol') {
        appState.weapon = 'pistol';
        if (this.humanPistolSprite && this.anims.exists('pistol-draw')) {
          this.humanPistolPhase = 'drawing';
          this.humanPistolSprite.play('pistol-draw', true);
        } else {
          this.humanPistolPhase = 'aiming';
        }
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-pistol');
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        return true;
      }
      if (w === 'knife') {
        const drawKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-draw') : 'knife-draw';
        appState.weapon = 'knife';
        if (this.humanKnifeSprite && this.anims.exists(drawKey)) {
          this.humanKnifePhase = 'drawing';
          this.humanKnifeSprite.play(drawKey, true);
        } else {
          this.humanKnifePhase = 'ready';
        }
        if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('switch-knife');
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        return true;
      }
      return false;
    },

    onWeaponChanged() {
      if (this.cancelPistolAim) this.cancelPistolAim();
      if (this.clearRunStow) this.clearRunStow();
      this.shootAnimTimer = 0;
      this.fireCooldown = 0;
      this.isKnightFighting = false;
      this.knightFightCombo = 0;
      this.knightFightResetTimer = 0;
      this.knightPunchBuffered = false;
      this.pendingWeapon = null;
      if (appState.form !== 'knight' && appState.weapon === 'pistol' && this.humanPistolSprite && this.anims.exists('pistol-draw')) {
        this.humanPistolPhase = 'drawing';
        this.humanPistolSprite.play('pistol-draw', true);
      } else {
        this.humanPistolPhase = 'idle';
      }
      const drawKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-draw') : 'knife-draw';
      if (appState.form !== 'knight' && appState.weapon === 'knife' && this.humanKnifeSprite && this.anims.exists(drawKey)) {
        this.humanKnifePhase = 'drawing';
        this.humanKnifeSprite.play(drawKey, true);
      } else {
        this.humanKnifePhase = 'idle';
      }
      if (this.player) {
        this.player.play(`${this.getAnimPrefix()}-idle`, true);
      }
      this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, 0);
    },

    startTransform(targetForm, mode = 'lightning') {
      if (!this.player || this.isPlayerDying) return;
      if (!((appState.devMode && appState.devMasterTransform) || this.inTrainingArena) && targetForm === 'knight' && this.isKnightTransformBlocked && this.isKnightTransformBlocked()) return;
      if (!(appState.devMode && appState.devMasterTransform) && targetForm === 'knight' && appState.knightHp < C.KNIGHT_MIN_TRANSFORM_HP) return;
      if (this.isTeleporting) this.resetKnightTeleport();
      this.cancelKnightTeleportAim();
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (this.cancelHumanPickup) this.cancelHumanPickup();
      if (this.clearHumanTeleportWeapon) this.clearHumanTeleportWeapon();
      if (this.cancelPistolAim) this.cancelPistolAim();
      if (this.clearRunStow) this.clearRunStow();
      this.pendingWeapon = null;
      this.pendingKnightWeapon = null;
      this.humanPistolPhase = appState.weapon === 'pistol' ? 'aiming' : 'idle';
      this.humanKnifePhase = appState.weapon === 'knife' ? 'ready' : 'idle';
      this.knightSwordPhase = appState.knightWeapon === 'sword' ? 'ready' : 'idle';
      const hasTransformPreSprites = Boolean(
        this.humanTransformIdleSprite ||
          this.humanTransformWalkSprite ||
          this.humanTransformRunSprite,
      );
      const hasDetransformSprites = Boolean(
        this.knightDetransformIdleSprite ||
          this.knightDetransformWalkSprite ||
          this.knightDetransformRunSprite,
      );
      const isToHuman = targetForm !== 'knight' && appState.form === 'knight';
      const usePrePhase =
        mode === 'lightning' &&
        targetForm === 'knight' &&
        appState.form !== 'knight' &&
        hasTransformPreSprites;
      const useDetransformPhase = isToHuman && hasDetransformSprites;
      const effectiveMode = isToHuman && mode !== 'armor-break' ? 'detransform' : mode;
      this.transformTargetForm = targetForm;
      this.transformMode = effectiveMode;
      this.transformPhase = usePrePhase
        ? 'pre'
        : useDetransformPhase
          ? 'detransform'
          : isToHuman || mode === 'armor-break'
            ? 'armor-break'
            : 'lightning';
      this.transformPreProgress = 0;
      this.transformDetransformProgress = 0;
      this.transformActiveDuration = usePrePhase
        ? this.transformPreDuration || 0.85
        : useDetransformPhase
          ? this.detransformDuration || 1.25
          : isToHuman || mode === 'armor-break'
            ? 1.1
            : this.transformDuration;
      this.transformTimer = this.transformActiveDuration;
      this.transformSwapped = false;
      this.eyeShineSfxPlayed = false;
      this.armorDustParticles = [];
      this.shootAnimTimer = 0;
      this.fireCooldown = 0;
      this.isKnightFighting = false;
      this.knightFightCombo = 0;
      this.knightFightResetTimer = 0;
      this.knightPunchBuffered = false;
      this.shockwaveRadius = 4;
      this.lightningFlashAlpha =
        isToHuman || mode === 'armor-break' || usePrePhase ? 0 : 0.72;
      if (mode === 'armor-break') {
        const px = Math.round(this.player.x);
        const py = Math.round(this.player.y);
        if (!useDetransformPhase) {
          this.spawnArmorDust(px, py, 28, 1.0);
        }
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        appState.actionLabel = 'ARMOR HANCUR';
        PG.audio.playSfx('armor-break');
      } else if (useDetransformPhase || isToHuman) {
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        appState.actionLabel = 'TRANSFORM';
      } else if (usePrePhase) {
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        appState.actionLabel = 'TRANSFORM';
      } else {
        appState.actionLabel = 'TRANSFORM';
        PG.audio.playSfx('transform');
      }
      PG.hud.syncHud();
    },

    spawnArmorDust(px, py, count, speedMult = 1) {
      if (!this.armorDustParticles) this.armorDustParticles = [];
      const colors = [
        0x1f2937,
        0x334155,
        0x475569,
        0x64748b,
        0x94a3b8,
        0xcbd5e1,
        0x991b1b,
        0x7f1d1d,
      ];
      const windDir = -(this.facing || 1);
      for (let i = 0; i < count; i += 1) {
        const ox = (Math.random() - 0.5) * 20;
        const oy = -3 - Math.random() * 34;
        const maxLife = 0.5 + Math.random() * 0.55;
        this.armorDustParticles.push({
          x: px + ox,
          y: py + oy,
          vx: (windDir * (14 + Math.random() * 32) + (Math.random() - 0.5) * 22) * speedMult,
          vy: (-12 - Math.random() * 34) * speedMult,
          size: Math.random() < 0.35 ? 3 : Math.random() < 0.7 ? 2 : 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: maxLife,
          maxLife,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 6 + Math.random() * 14,
        });
      }
    },

    clearAllPlayerTintsAndResetAlpha() {
      const sprites = [
        this.player,
        this.humanIdleSprite,
        this.humanSprite,
        this.humanRunSprite,
        this.humanTransformIdleSprite,
        this.humanTransformWalkSprite,
        this.humanTransformRunSprite,
        this.knightDetransformIdleSprite,
        this.knightDetransformWalkSprite,
        this.knightDetransformRunSprite,
        this.humanPistolSprite,
        this.humanPistolWalkSprite,
        this.humanPistolCarrySprite,
        this.humanKnifeSprite,
        this.humanKnifeWalkSprite,
        this.humanKnifeCarrySprite,
        this.humanPunchSprite,
        this.humanPunchWalkSprite,
        this.humanBlockSprite,
        this.humanDashSprite,
        this.humanDashStabSprite,
        this.humanThrowSprite,
        this.knightSprite,
        this.knightRunSprite,
        this.knightFightSprite,
        this.knightPunchWalkSprite,
        this.knightSwordSprite,
        this.knightSwordWalkSprite,
        this.knightSwordCarrySprite,
        this.knightBlockSprite,
        this.knightDashSprite,
      ];
      for (const s of sprites) {
        if (!s) continue;
        s.clearTint();
        s.setAlpha(1);
      }
      if (this.knightShieldGlow) this.knightShieldGlow.setVisible(false);
      if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
      if (this.transformEyeFlareNear) this.transformEyeFlareNear.setVisible(false);
      if (this.transformEyeFlareFar) this.transformEyeFlareFar.setVisible(false);
      if (this.knightSwordGlow) this.knightSwordGlow.setVisible(false);
      if (this.knightSwordWalkGlow) this.knightSwordWalkGlow.setVisible(false);
      if (this.knightSwordCarryGlow) this.knightSwordCarryGlow.setVisible(false);
    },

    drawBoltPath(g, x1, y1, x2, y2, segments, jitter, color, width, alpha) {
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(Math.round(x1), Math.round(y1));
      let lastX = x1;
      let lastY = y1;
      for (let i = 1; i < segments; i += 1) {
        const t = i / segments;
        const bx = Phaser.Math.Linear(x1, x2, t) + (Math.random() - 0.5) * jitter;
        const by = Phaser.Math.Linear(y1, y2, t) + (Math.random() - 0.5) * (jitter * 0.25);
        g.lineTo(Math.round(bx), Math.round(by));
        lastX = bx;
        lastY = by;
      }
      g.lineTo(Math.round(x2), Math.round(y2));
      g.strokePath();
      return { x: lastX, y: lastY };
    },

    updateTransformEffect(dt) {
      if (!this.lightningGfx || !this.player) return;
      const g = this.lightningGfx;
      g.clear();

      this.transformTimer = Math.max(0, this.transformTimer - dt);
      const totalDur = this.transformActiveDuration || this.transformDuration;
      const progress = 1 - this.transformTimer / totalDur;
      const px = Math.round(this.player.x);
      const py = Math.round(this.player.y);
      const isArmorBreak = this.transformMode === 'armor-break' || this.transformPhase === 'armor-break';

      // Fase peralihan Knight -> Manusia menggunakan sprite sheet khusus (tanpa sambaran petir)
      if (this.transformPhase === 'detransform') {
        this.transformDetransformProgress = Math.min(1, progress);
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        this.lightningFlashAlpha = 0;

        if (this.transformTimer <= 0) {
          this.transformSwapped = true;
          if (this.transformMode === 'armor-break') {
            appState.knightHp = 0;
          } else if (appState.form === 'knight') {
            appState.knightHp = Math.max(0, Math.min(C.KNIGHT_MAX_HP, appState.hp));
          }
          appState.form = this.transformTargetForm;
          appState.weapon = 'unarmed';
          appState.knightWeapon = 'unarmed';
          this.pendingWeapon = null;
          this.pendingKnightWeapon = null;
          this.humanPistolPhase = 'idle';
          this.humanKnifePhase = 'idle';
          this.knightSwordPhase = 'idle';
          appState.hp = appState.hp <= 0 ? C.PLAYER_MAX_HP : Math.min(appState.hp, C.PLAYER_MAX_HP);
          this.clearAllPlayerTintsAndResetAlpha();
          this.armorDustParticles = [];
          this.transformMode = 'lightning';
          this.transformPhase = 'lightning';
          this.transformPreProgress = 0;
          this.transformDetransformProgress = 0;
          g.clear();
          if (this.lightningFlash) this.lightningFlash.setAlpha(0);
          const curSpeed = Math.hypot(this.player.body ? this.player.body.velocity.x : 0, this.playerVy || 0);
          const isMovingNow = curSpeed > 8;
          const isRunningNow = isMovingNow && curSpeed > 110;
          this.player.play(`${this.getAnimPrefix()}-${isMovingNow ? 'walk' : 'idle'}`, true);
          this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, isMovingNow ? curSpeed : 0, isRunningNow);
          appState.actionLabel = 'SIAGA';
          PG.hud.syncHud();
        }
        return;
      }

      // Fase peralihan halus wujud karakter -> aura merah sebelum sambaran petir (sederhana & natural)
      if (this.transformPhase === 'pre') {
        this.transformPreProgress = Math.min(1, progress);
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        if (!this.eyeShineSfxPlayed && progress >= 0.06 && this.transformTimer > 0) {
          this.eyeShineSfxPlayed = true;
          PG.audio.playSfx('eye-shine', this.transformTimer);
        }

        // Satu cincin aura tipis di tanah yang berdenyut halus
        const ringAlpha = Math.min(0.36, 0.12 + progress * 0.24);
        const ringRx = 11 + progress * 7;
        const ringRy = Math.max(2.5, ringRx * 0.24);
        g.lineStyle(1, 0xef4444, ringAlpha);
        g.strokeEllipse(px, py - 1, ringRx * 2, ringRy * 2);

        // Percikan bara halus secukupnya mengikuti aura merah di sekitar tubuh
        const emberEmitter = this.transformEmberEmitter || this.lightningSparkEmitter;
        if (emberEmitter && Math.random() < 0.14 + progress * 0.18) {
          emberEmitter.explode(
            1,
            px + (Math.random() - 0.5) * 14,
            py - 4 - Math.random() * 20,
          );
        }
        if (this.transformTimer <= 0) {
          this.clearAllPlayerTintsAndResetAlpha();
          this.transformPhase = 'lightning';
          this.transformPreProgress = 1;
          this.transformActiveDuration = this.transformDuration;
          this.transformTimer = this.transformDuration;
          this.transformSwapped = false;
      this.eyeShineSfxPlayed = false;
          this.shockwaveRadius = 4;
          this.lightningFlashAlpha = 0.72;
          PG.audio.playSfx('transform');
        }
        return;
      }

      if (isArmorBreak) {
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);

        // Armor terus hancur menjadi serpihan debu sebelum wujud manusia muncul
        if (!this.transformSwapped) {
          this.spawnArmorDust(px, py, Math.random() < 0.75 ? 3 : 2, 0.9);
        }

        // Tukar ke wujud manusia saat armor sudah luruh menjadi debu
        if (!this.transformSwapped && progress >= 0.48) {
          this.transformSwapped = true;
          appState.knightHp = 0;
          appState.form = this.transformTargetForm;
          appState.weapon = 'unarmed';
          appState.knightWeapon = 'unarmed';
          this.pendingWeapon = null;
          this.pendingKnightWeapon = null;
          this.humanPistolPhase = 'idle';
          this.humanKnifePhase = 'idle';
          this.knightSwordPhase = 'idle';
          appState.hp = appState.hp <= 0 ? C.PLAYER_MAX_HP : Math.min(appState.hp, C.PLAYER_MAX_HP);
          const curSpeed = Math.hypot(this.player.body ? this.player.body.velocity.x : 0, this.playerVy || 0);
          const isMovingNow = curSpeed > 8;
          const isRunningNow = isMovingNow && curSpeed > 110;
          this.player.play(`${this.getAnimPrefix()}-${isMovingNow ? 'walk' : 'idle'}`, true);
          this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, isMovingNow ? curSpeed : 0, isRunningNow);
          this.spawnArmorDust(px, py, 40, 1.35);
          PG.hud.syncHud();
        }

        // Kepulan debu lembut di sekitar tubuh & kaki saat armor runtuh
        if (progress > 0.12 && progress < 0.85) {
          const puffT = progress < 0.48 ? (progress - 0.12) / 0.36 : 1 - (progress - 0.48) / 0.37;
          const puffAlpha = Math.max(0, puffT * 0.32);
          const windDir = -(this.facing || 1);
          const drift = progress * 16 * windDir;
          g.fillStyle(0x94a3b8, puffAlpha);
          g.fillEllipse(px + drift * 0.6, py - 18, 22 + progress * 18, 26 + progress * 10);
          g.fillStyle(0x64748b, puffAlpha * 0.85);
          g.fillEllipse(px + drift - windDir * 4, py - 6, 26 + progress * 22, 9 + progress * 4);
        }

        // Gerakkan & gambar seluruh partikel debu armor yang berterbangan
        const particles = this.armorDustParticles || [];
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          p.swayPhase += dt * 7;
          p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
          p.y += p.vy * dt;
          p.vx *= Math.pow(0.88, dt * 60);
          p.vy -= 4 * dt; // Debu ringan sedikit melayang naik terbawa angin
          const alpha = Math.max(0, p.life / p.maxLife);
          g.fillStyle(p.color, alpha);
          g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }

        // Transisi fade & tint abu-abu pada knight lalu wujud manusia muncul perlahan
        const activeSprite = this.getActiveDisplaySprite();
        this.clearAllPlayerTintsAndResetAlpha();
        if (activeSprite) {
          if (!this.transformSwapped) {
            const crumble = progress / 0.48;
            activeSprite.setTint(crumble > 0.55 ? 0x64748b : 0x94a3b8);
            activeSprite.setAlpha(Math.max(0.22, 1 - crumble * 0.78));
          } else {
            const emerge = Math.min(1, (progress - 0.48) / 0.4);
            if (emerge < 0.5) activeSprite.setTint(0xe2e8f0);
            activeSprite.setAlpha(0.3 + emerge * 0.7);
          }
        }

        if (this.transformTimer <= 0) {
          this.clearAllPlayerTintsAndResetAlpha();
          this.armorDustParticles = [];
          this.transformMode = 'lightning';
          this.transformPhase = 'lightning';
          this.transformPreProgress = 0;
          g.clear();
          if (this.lightningFlash) this.lightningFlash.setAlpha(0);
          appState.actionLabel = 'SIAGA';
          PG.hud.syncHud();
        }
        return;
      }

      const toKnight = this.transformTargetForm === 'knight';
      const glowColor = toKnight ? 0xef4444 : 0xfbbf24;

      // Kilatan layar singkat & memudar cepat
      this.lightningFlashAlpha = Math.max(0, this.lightningFlashAlpha - dt * 2.2);
      if (this.lightningFlash) {
        this.lightningFlash.setFillStyle(toKnight ? 0xfee2e2 : 0xfef3c7, this.lightningFlashAlpha);
      }

      // Tukar wujud karakter tepat saat puncak sambaran petir
      if (!this.transformSwapped && progress >= 0.42) {
        this.transformSwapped = true;
        if (this.transformTargetForm === 'knight') {
          appState.hp = Math.max(
            C.KNIGHT_MIN_TRANSFORM_HP,
            Math.min(C.KNIGHT_MAX_HP, Math.floor(appState.knightHp)),
          );
          appState.knightHp = appState.hp;
        } else {
          if (appState.form === 'knight') {
            appState.knightHp = Math.max(0, Math.min(C.KNIGHT_MAX_HP, appState.hp));
          }
          appState.hp = appState.hp <= 0 ? C.PLAYER_MAX_HP : Math.min(appState.hp, C.PLAYER_MAX_HP);
        }
        appState.form = this.transformTargetForm;
        appState.weapon = 'unarmed';
        appState.knightWeapon = 'unarmed';
        this.pendingWeapon = null;
        this.pendingKnightWeapon = null;
        this.humanPistolPhase = 'idle';
        this.humanKnifePhase = 'idle';
        this.knightSwordPhase = 'idle';
        const curSpeed = Math.hypot(this.player.body ? this.player.body.velocity.x : 0, this.playerVy || 0);
        const isMovingNow = curSpeed > 8;
        const isRunningNow = isMovingNow && curSpeed > 110;
        this.player.play(`${this.getAnimPrefix()}-${isMovingNow ? 'walk' : 'idle'}`, true);
        this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, isMovingNow ? curSpeed : 0, isRunningNow);
        this.lightningFlashAlpha = 0.85;
        if (this.lightningSparkEmitter) {
          this.lightningSparkEmitter.explode(26, px, py - 18);
        }
        PG.hud.syncHud();
      }

      // Sambaran petir utama dari langit ke karakter (fase 0% - 68%)
      if (progress < 0.68) {
        const boltAlpha = progress < 0.48 ? 1 : (0.68 - progress) / 0.2;
        const strikeCount = progress < 0.5 ? 2 : 1;
        for (let b = 0; b < strikeCount; b += 1) {
          const topX = px + (Math.random() - 0.5) * 44;
          const jitter = b === 0 ? 18 : 26;
          this.drawBoltPath(g, topX, 0, px, py - 2, 9, jitter, glowColor, 5, boltAlpha * 0.6);
          this.drawBoltPath(g, topX, 0, px, py - 2, 9, jitter * 0.75, 0xffffff, 2, boltAlpha);

          // Cabang petir samping
          if (Math.random() < 0.85) {
            const branchStartY = 38 + Math.random() * 90;
            const side = Math.random() < 0.5 ? -1 : 1;
            const bx = px + side * (22 + Math.random() * 26);
            this.drawBoltPath(
              g,
              px + (Math.random() - 0.5) * 8,
              branchStartY,
              bx,
              branchStartY + 38 + Math.random() * 24,
              4,
              12,
              glowColor,
              2,
              boltAlpha * 0.8,
            );
          }
        }
      }

      // Busur petir mengelilingi tubuh karakter
      const arcAlpha = Math.max(0, 1 - progress * 1.15);
      for (let i = 0; i < 3; i += 1) {
        const a1 = Math.random() * Math.PI * 2;
        const r1 = 10 + Math.random() * 8;
        const a2 = a1 + (Math.random() < 0.5 ? 1.2 : -1.2);
        const r2 = 12 + Math.random() * 10;
        this.drawBoltPath(
          g,
          px + Math.cos(a1) * r1,
          py - 18 + Math.sin(a1) * (r1 * 1.2),
          px + Math.cos(a2) * r2,
          py - 18 + Math.sin(a2) * (r2 * 1.2),
          4,
          7,
          glowColor,
          2,
          arcAlpha * 0.9,
        );
        this.drawBoltPath(
          g,
          px + Math.cos(a1) * r1,
          py - 18 + Math.sin(a1) * (r1 * 1.2),
          px + Math.cos(a2) * r2,
          py - 18 + Math.sin(a2) * (r2 * 1.2),
          4,
          5,
          0xffffff,
          1,
          arcAlpha,
        );
      }

      // Gelombang kejut listrik di permukaan tanah
      if (progress >= 0.3) {
        this.shockwaveRadius += dt * 115;
        const ringAlpha = Math.max(0, 1 - (progress - 0.3) / 0.7);
        const rx = Math.round(this.shockwaveRadius);
        const ry = Math.max(2, Math.round(this.shockwaveRadius * 0.22));
        g.lineStyle(2, glowColor, ringAlpha);
        g.strokeEllipse(px, py - 1, rx * 2, ry * 2);
        g.lineStyle(1, 0xffffff, ringAlpha);
        g.strokeEllipse(px, py - 1, Math.max(4, rx * 2 - 4), Math.max(2, ry * 2 - 2));
      }

      // Percikan listrik acak di sekitar tubuh
      if (this.lightningSparkEmitter && Math.random() < 0.55) {
        this.lightningSparkEmitter.explode(2, px + (Math.random() - 0.5) * 18, py - 8 - Math.random() * 22);
      }

      // Kedipan siluet putih/cyan pada sprite karakter aktif
      const activeSprite = this.getActiveDisplaySprite();
      this.player.clearTint();
      if (this.humanIdleSprite) this.humanIdleSprite.clearTint();
      if (this.humanSprite) this.humanSprite.clearTint();
      if (this.humanRunSprite) this.humanRunSprite.clearTint();
      if (this.humanTransformIdleSprite) this.humanTransformIdleSprite.clearTint();
      if (this.humanTransformWalkSprite) this.humanTransformWalkSprite.clearTint();
      if (this.humanTransformRunSprite) this.humanTransformRunSprite.clearTint();
      if (this.knightDetransformIdleSprite) this.knightDetransformIdleSprite.clearTint();
      if (this.knightDetransformWalkSprite) this.knightDetransformWalkSprite.clearTint();
      if (this.knightDetransformRunSprite) this.knightDetransformRunSprite.clearTint();
      if (this.humanPistolSprite) this.humanPistolSprite.clearTint();
      if (this.humanPistolWalkSprite) this.humanPistolWalkSprite.clearTint();
      if (this.humanPistolCarrySprite) this.humanPistolCarrySprite.clearTint();
      if (this.humanKnifeSprite) this.humanKnifeSprite.clearTint();
      if (this.humanKnifeWalkSprite) this.humanKnifeWalkSprite.clearTint();
      if (this.humanKnifeCarrySprite) this.humanKnifeCarrySprite.clearTint();
      if (this.humanPunchSprite) this.humanPunchSprite.clearTint();
      if (this.humanPunchWalkSprite) this.humanPunchWalkSprite.clearTint();
      if (this.humanBlockSprite) this.humanBlockSprite.clearTint();
      if (this.humanDashSprite) this.humanDashSprite.clearTint();
      if (this.humanDashStabSprite) this.humanDashStabSprite.clearTint();
      if (this.knightSprite) this.knightSprite.clearTint();
      if (this.knightRunSprite) this.knightRunSprite.clearTint();
      if (this.knightFightSprite) this.knightFightSprite.clearTint();
      if (this.knightPunchWalkSprite) this.knightPunchWalkSprite.clearTint();
      if (this.knightSwordSprite) this.knightSwordSprite.clearTint();
      if (this.knightSwordWalkSprite) this.knightSwordWalkSprite.clearTint();
      if (this.knightSwordCarrySprite) this.knightSwordCarrySprite.clearTint();
      if (this.knightBlockSprite) this.knightBlockSprite.clearTint();
      if (this.knightDashSprite) this.knightDashSprite.clearTint();
      if (this.knightShieldGlow) this.knightShieldGlow.setVisible(false);
      if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
      if (this.transformEyeFlareNear) this.transformEyeFlareNear.setVisible(false);
      if (this.transformEyeFlareFar) this.transformEyeFlareFar.setVisible(false);
      if (this.knightSwordGlow) this.knightSwordGlow.setVisible(false);
      if (this.knightSwordWalkGlow) this.knightSwordWalkGlow.setVisible(false);
      if (this.knightSwordCarryGlow) this.knightSwordCarryGlow.setVisible(false);
      if (progress < 0.75) {
        const flicker = Math.floor(progress * 28) % 3;
        if (flicker === 0) {
          activeSprite.setTintFill(0xffffff);
        } else if (flicker === 1) {
          activeSprite.setTint(glowColor);
        }
      }

      // Selesai transformasi
      if (this.transformTimer <= 0) {
        this.player.clearTint();
        if (this.humanIdleSprite) this.humanIdleSprite.clearTint();
        if (this.humanSprite) this.humanSprite.clearTint();
        if (this.humanRunSprite) this.humanRunSprite.clearTint();
      if (this.humanTransformIdleSprite) this.humanTransformIdleSprite.clearTint();
      if (this.humanTransformWalkSprite) this.humanTransformWalkSprite.clearTint();
      if (this.humanTransformRunSprite) this.humanTransformRunSprite.clearTint();
      if (this.knightDetransformIdleSprite) this.knightDetransformIdleSprite.clearTint();
      if (this.knightDetransformWalkSprite) this.knightDetransformWalkSprite.clearTint();
      if (this.knightDetransformRunSprite) this.knightDetransformRunSprite.clearTint();
        if (this.humanPistolSprite) this.humanPistolSprite.clearTint();
        if (this.humanPistolWalkSprite) this.humanPistolWalkSprite.clearTint();
      if (this.humanPistolCarrySprite) this.humanPistolCarrySprite.clearTint();
        if (this.humanKnifeSprite) this.humanKnifeSprite.clearTint();
        if (this.humanKnifeWalkSprite) this.humanKnifeWalkSprite.clearTint();
        if (this.humanKnifeCarrySprite) this.humanKnifeCarrySprite.clearTint();
        if (this.humanPunchSprite) this.humanPunchSprite.clearTint();
        if (this.humanPunchWalkSprite) this.humanPunchWalkSprite.clearTint();
      if (this.humanBlockSprite) this.humanBlockSprite.clearTint();
      if (this.humanDashSprite) this.humanDashSprite.clearTint();
      if (this.humanDashStabSprite) this.humanDashStabSprite.clearTint();
        if (this.knightSprite) this.knightSprite.clearTint();
        if (this.knightRunSprite) this.knightRunSprite.clearTint();
        if (this.knightFightSprite) this.knightFightSprite.clearTint();
        if (this.knightPunchWalkSprite) this.knightPunchWalkSprite.clearTint();
        if (this.knightSwordSprite) this.knightSwordSprite.clearTint();
        if (this.knightSwordWalkSprite) this.knightSwordWalkSprite.clearTint();
      if (this.knightSwordCarrySprite) this.knightSwordCarrySprite.clearTint();
      if (this.knightBlockSprite) this.knightBlockSprite.clearTint();
      if (this.knightDashSprite) this.knightDashSprite.clearTint();
      if (this.knightShieldGlow) this.knightShieldGlow.setVisible(false);
      if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
      if (this.transformEyeFlareNear) this.transformEyeFlareNear.setVisible(false);
      if (this.transformEyeFlareFar) this.transformEyeFlareFar.setVisible(false);
      if (this.knightSwordGlow) this.knightSwordGlow.setVisible(false);
      if (this.knightSwordWalkGlow) this.knightSwordWalkGlow.setVisible(false);
      if (this.knightSwordCarryGlow) this.knightSwordCarryGlow.setVisible(false);
        this.transformPhase = 'lightning';
        this.transformPreProgress = 0;
        g.clear();
        if (this.lightningFlash) this.lightningFlash.setAlpha(0);
        appState.actionLabel = 'SIAGA';
        PG.hud.syncHud();
      }
    },

    tryAttack() {
      if (this.transformTimer > 0 || this.isBlocking || this.isHumanPickingUp) return;
      if (this.fireCooldown > 0) {
        this.attackBufferTimer = C.ATTACK_BUFFER_WINDOW || 0.16;
        return;
      }
      this.attackBufferTimer = 0;
      if (
        (this.humanTeleportEmptyCooldown || 0) <= 0 &&
        Number.isFinite(this.humanTeleportCharges) &&
        this.humanTeleportCharges < (C.HUMAN_TELEPORT_MAX_CHARGES || 7)
      ) {
        this.humanTeleportChargeTimer = C.HUMAN_TELEPORT_CHARGE_COOLDOWN || 3.0;
        this.humanTeleportChargeWaiting = true;
      }
      if (this.onHumanTeleportTutorialEvent) {
        this.onHumanTeleportTutorialEvent('attacked');
      }
      if (this.onBegalCombatTutorialEvent) {
        this.onBegalCombatTutorialEvent('attacked');
      }
      const isMeleeMode = appState.form === 'knight' || appState.weapon !== 'pistol';
      if (isMeleeMode && this.tryAttackClashParry && this.tryAttackClashParry()) {
        return;
      }
      if (appState.form === 'knight') {
        if (appState.knightWeapon === 'sword') {
          this.tryKnightSwordSlash();
        } else {
          this.tryKnightSlash();
        }
      } else if (appState.weapon === 'knife') {
        this.tryKnifeSlash();
      } else if (appState.weapon === 'pistol') {
        this.tryFireBullet();
      } else {
        this.tryPunch();
      }
    },

    tryPunch() {
      if (!this.isPlaying || this.fireCooldown > 0) return;

      const comboStep = (this.humanPunchCombo || 0) % 3;
      const isFinisher = comboStep === 2;
      this.humanPunchCombo = (comboStep + 1) % 3;
      this.humanPunchResetTimer = 0.72;

      const comboSpec = isFinisher
        ? { cooldown: 0.29, animTime: 0.27, lunge: 92, dmgMult: 2, reach: 48, sparks: 6 }
        : comboStep === 1
          ? { cooldown: 0.19, animTime: 0.20, lunge: 68, dmgMult: 1, reach: 45, sparks: 3 }
          : { cooldown: 0.19, animTime: 0.20, lunge: 54, dmgMult: 1, reach: 44, sparks: 2 };

      this.fireCooldown = comboSpec.cooldown;
      this.shootAnimTimer = comboSpec.animTime;
      appState.shotsCount += 1;

      const isWalkingUnarmed =
        appState.form !== 'knight' &&
        appState.weapon === 'unarmed' &&
        this.playerJumpZ <= 0.5 &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.humanPunchWalkSprite);
      if (!isWalkingUnarmed && this.humanPunchSprite && this.anims.exists('punch-combo-a')) {
        this.isPunching = true;
        const punchAnim = comboStep === 1 ? 'punch-combo-b' : 'punch-combo-a';
        this.punchComboAlt = comboStep === 0;
        this.humanPunchSprite.play(punchAnim, true);
      }

      const lungeVx = Phaser.Math.Clamp(
        this.player.body.velocity.x + this.facing * comboSpec.lunge,
        -215,
        215,
      );
      this.player.setVelocityX(lungeVx);

      const hitX = this.player.x + this.facing * (isFinisher ? 20 : 17);
      const hitY = this.player.y - 21;
      const punchEmitter = this.facing === 1 ? this.punchSparkRight : this.punchSparkLeft;
      if (punchEmitter) {
        punchEmitter.setDepth(8);
        punchEmitter.explode(comboSpec.sparks, hitX, hitY);
      }

      const isCounter = (this.counterReadyTimer || 0) > 0;
      const baseDmg = C.DAMAGE_TABLE.normal.unarmed * comboSpec.dmgMult;
      const finalDmg = isCounter ? Math.max(baseDmg + 1, Math.round(baseDmg * 1.6)) : baseDmg;
      // Efek pukulan organik di titik benturan (lebih besar saat finisher / counter)
      this.spawnPunchImpact(
        hitX,
        hitY,
        this.facing,
        isCounter ? 0xfacc15 : isFinisher ? 0xfde68a : 0xffffff,
        isFinisher || isCounter ? 1.45 : 1,
        { comboStep, isFinisher, isCounter },
      );
      this.checkMeleeHitMonster(comboSpec.reach, finalDmg, false, true, {
        isFinisher,
        isCounter,
        extraKnockback: isFinisher ? 11 : isCounter ? 8 : 0,
      });

      PG.audio.playSfx('punch');
    },

    spawnPunchImpact(hitX, hitY, facing, color = 0xffffff, sizeMult = 1, meta = null) {
      if (!this.punchRingGfx) {
        this.punchRingGfx = this.add.graphics();
        this.punchRingGfx.setDepth(9);
      }
      const fx = this.punchRingGfx;
      if (this.punchRingTween) {
        this.punchRingTween.stop();
        this.punchRingTween = null;
      }

      const isCounter = Boolean(meta && meta.isCounter);
      const isFinisher = Boolean(meta && meta.isFinisher) || sizeMult > 1.2;
      const comboStep = meta && typeof meta.comboStep === 'number' ? meta.comboStep : isFinisher ? 2 : 0;
      const heavy = isFinisher || isCounter || sizeMult > 1.05;

      // Palet berlapis alami sesuai jenis pukulan
      const outerColor = isCounter ? 0xea580c : isFinisher ? 0xf97316 : 0xfbbf24;
      const midColor = isCounter ? 0xfacc15 : isFinisher ? 0xfde68a : color;
      const coreColor = isCounter ? 0xfffbeb : 0xffffff;
      const hazeColor = isCounter ? 0xfef08a : isFinisher ? 0xffedd5 : 0xf1f5f9;

      // Seed per-pukulan agar gerakan halus & organik tanpa jitter antar-frame
      const dirAng = facing >= 0 ? 0 : Math.PI;
      const baseTilt = comboStep === 1 ? 0.22 : comboStep === 2 ? -0.07 : -0.14;
      const arcTilt = facing * (baseTilt + (Math.random() - 0.5) * 0.14);
      const starRot = arcTilt * 0.6 + (Math.random() - 0.5) * 0.22;
      const smearFlip = comboStep === 1 ? -1 : 1;

      const rayCount = heavy ? 4 : 3;
      const rays = [];
      for (let i = 0; i < rayCount; i += 1) {
        const u = rayCount > 1 ? i / (rayCount - 1) : 0.5;
        const spread = (u - 0.5) * (heavy ? 1.45 : 1.15) + (Math.random() - 0.5) * 0.16;
        rays.push({
          ang: dirAng + spread + arcTilt * 0.3,
          len: (heavy ? 6.5 : 4.6) + Math.random() * (heavy ? 4.2 : 2.8),
          dist: (heavy ? 7.2 : 5.4) + Math.random() * (heavy ? 4.8 : 3.2),
          hw: 0.48 + Math.random() * (heavy ? 0.45 : 0.3),
          isBright: i % 2 === 0,
        });
      }

      const wispCount = heavy ? 3 : 2;
      const wisps = [];
      for (let i = 0; i < wispCount; i += 1) {
        const ang = dirAng + (Math.random() - 0.5) * 1.4;
        wisps.push({
          ang,
          startDist: 2 + Math.random() * 2.5,
          travel: (heavy ? 9.5 : 6.8) + Math.random() * 4.5,
          lift: 1.4 + Math.random() * 2.2,
          rx: 0.95 + Math.random() * (heavy ? 0.85 : 0.55),
          ry: 0.65 + Math.random() * 0.5,
          warm: Math.random() < 0.5,
        });
      }

      const drawSoftBloom = (cx, cy, rx, ry, alpha) => {
        if (alpha <= 0.01) return;
        const layers = [
          { m: 1.0, c: outerColor, a: 0.18 },
          { m: 0.48, c: coreColor, a: 0.42 },
        ];
        for (let i = 0; i < layers.length; i += 1) {
          const l = layers[i];
          fx.fillStyle(l.c, alpha * l.a);
          fx.fillEllipse(cx, cy, rx * 2 * l.m, ry * 2 * l.m);
        }
      };

      const drawTaperedRibbon = (pts, maxHalfW, fillCol, alpha) => {
        if (alpha <= 0.01 || maxHalfW <= 0.06 || pts.length < 3) return;
        const leftPts = [];
        const rightPts = [];
        const last = pts.length - 1;
        for (let i = 0; i <= last; i += 1) {
          const p0 = pts[Math.max(0, i - 1)];
          const p1 = pts[Math.min(last, i + 1)];
          const tx = p1.x - p0.x;
          const ty = p1.y - p0.y;
          const tLen = Math.hypot(tx, ty) || 1;
          const nx = -ty / tLen;
          const ny = tx / tLen;
          const u = i / last;
          const w = Math.pow(Math.sin(u * Math.PI), 0.78) * maxHalfW;
          leftPts.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
          rightPts.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
        }
        fx.fillStyle(fillCol, alpha);
        fx.beginPath();
        fx.moveTo(leftPts[0].x, leftPts[0].y);
        for (let i = 1; i < leftPts.length; i += 1) {
          fx.lineTo(leftPts[i].x, leftPts[i].y);
        }
        for (let i = rightPts.length - 1; i >= 0; i -= 1) {
          fx.lineTo(rightPts[i].x, rightPts[i].y);
        }
        fx.closePath();
        fx.fillPath();
      };

      const drawTaperedArc = (cx, cy, rx, ry, startAng, endAng, tilt, maxHalfW, fillCol, alpha, segs = 12) => {
        if (alpha <= 0.01) return;
        const ct = Math.cos(tilt);
        const st = Math.sin(tilt);
        const pts = [];
        for (let i = 0; i <= segs; i += 1) {
          const a = startAng + (endAng - startAng) * (i / segs);
          const lx = Math.cos(a) * rx;
          const ly = Math.sin(a) * ry;
          pts.push({
            x: cx + lx * ct - ly * st,
            y: cy + lx * st + ly * ct,
          });
        }
        drawTaperedRibbon(pts, maxHalfW, fillCol, alpha);
      };

      const drawTaperedNeedle = (cx, cy, ang, tailLen, tipLen, halfW, fillCol, alpha) => {
        if (alpha <= 0.01 || tailLen + tipLen <= 0.25) return;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const px = -sa;
        const py = ca;
        fx.fillStyle(fillCol, alpha);
        fx.beginPath();
        fx.moveTo(cx + ca * tipLen, cy + sa * tipLen);
        fx.lineTo(cx + px * halfW, cy + py * halfW);
        fx.lineTo(cx - ca * tailLen, cy - sa * tailLen);
        fx.lineTo(cx - px * halfW, cy - py * halfW);
        fx.closePath();
        fx.fillPath();
      };

      const drawOrganicStar = (cx, cy, hLen, vLen, rot, alpha) => {
        if (alpha <= 0.01) return;
        // Lapis luar hangat + tengah + inti putih tajam
        drawTaperedNeedle(cx, cy, rot, hLen, hLen, 1.8 * alpha + 0.22, outerColor, alpha * 0.36);
        drawTaperedNeedle(cx, cy, rot + Math.PI * 0.5, vLen, vLen, 1.45 * alpha + 0.18, outerColor, alpha * 0.36);
        drawTaperedNeedle(cx, cy, rot, hLen * 0.84, hLen * 0.84, 1.0 * alpha + 0.16, midColor, alpha * 0.78);
        drawTaperedNeedle(cx, cy, rot + Math.PI * 0.5, vLen * 0.84, vLen * 0.84, 0.82 * alpha + 0.14, midColor, alpha * 0.78);
        drawTaperedNeedle(cx, cy, rot, hLen * 0.58, hLen * 0.58, 0.45 * alpha + 0.1, coreColor, alpha * 0.96);
        drawTaperedNeedle(cx, cy, rot + Math.PI * 0.5, vLen * 0.58, vLen * 0.58, 0.38 * alpha + 0.08, coreColor, alpha * 0.96);
      };

      const state = { t: 0 };
      this.punchRingTween = this.tweens.add({
        targets: state,
        t: 1,
        duration: isCounter ? 185 : heavy ? 175 : 130,
        ease: 'Linear',
        onUpdate: () => {
          const p = state.t;
          const fastEase = 1 - Math.pow(1 - p, 3.3);
          const midEase = 1 - Math.pow(1 - p, 2.2);
          const slowEase = 1 - Math.pow(1 - p, 1.55);
          const cx = hitX + facing * (midEase * (heavy ? 7.2 : 4.8));
          const cy = hitY + smearFlip * (fastEase * 0.6);

          fx.clear();

          // 1. Pendar benturan lembut berlapis (tanpa pinggiran kotak)
          if (p < 0.78) {
            const bp = p / 0.78;
            const ba = Math.pow(1 - bp, 1.45);
            drawSoftBloom(
              cx,
              cy,
              (5.2 + midEase * 7.8) * sizeMult,
              (4.2 + midEase * 6.0) * sizeMult,
              ba * (heavy ? 0.92 : 0.72),
            );
          }

          // 2. Sapuan angin kepalan melengkung (Quadratic Bezier meruncing halus)
          if (p < 0.72) {
            const sp = p / 0.72;
            const sa = Math.pow(1 - sp, 1.35);
            const sweep = heavy ? 14 : 10.5;
            const startX = hitX - facing * (3.5 + sp * 1.2);
            const startY = hitY + smearFlip * (6.2 * sizeMult - sp * 1.4);
            const ctrlX = hitX + facing * ((heavy ? 11.5 : 8.5) + fastEase * 5.2);
            const ctrlY = hitY + smearFlip * (0.4 * sizeMult) + arcTilt * 5;
            const endX = hitX + facing * (2.5 + fastEase * sweep * 0.45);
            const endY = hitY - smearFlip * ((5.6 + sp * 2.2) * sizeMult);
            const smearPts = [];
            const steps = 10;
            for (let i = 0; i <= steps; i += 1) {
              const u = i / steps;
              const inv = 1 - u;
              smearPts.push({
                x: inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX,
                y: inv * inv * startY + 2 * inv * u * ctrlY + u * u * endY,
              });
            }
            drawTaperedRibbon(smearPts, (heavy ? 2.0 : 1.45) * sa + 0.14, midColor, sa * 0.42);
            drawTaperedRibbon(smearPts, (heavy ? 0.85 : 0.6) * sa + 0.1, coreColor, sa * 0.86);
          }

          // 3. Gelombang kejut elips terpecah & meruncing (bukan lingkaran kaku)
          const waveFade = Math.pow(1 - p, 1.45);
          const rxFront = (4.2 + midEase * 10.8) * sizeMult;
          const ryFront = (3.4 + midEase * 8.6) * sizeMult;
          const frontHalfW = (heavy ? 1.3 : 0.95) * (1 - p * 0.72) + 0.12;
          drawTaperedArc(cx, cy, rxFront, ryFront, dirAng - 1.12, dirAng + 1.12, arcTilt, frontHalfW, coreColor, waveFade * 0.78, 12);

          if (heavy) {
            const rxBack = (3.0 + slowEase * 8.4) * sizeMult;
            const ryBack = (2.5 + slowEase * 6.8) * sizeMult;
            drawTaperedArc(cx - facing * 1.2, cy, rxBack, ryBack, dirAng + Math.PI - 0.78, dirAng + Math.PI + 0.78, arcTilt, frontHalfW * 0.65, hazeColor, waveFade * 0.4, 8);
          }

          // 4. Sinar kinetik tipis melesat keluar dari titik hantaman
          const rayFade = Math.pow(1 - p, 1.25);
          for (let i = 0; i < rays.length; i += 1) {
            const r = rays[i];
            const dist = (1.5 + midEase * r.dist) * (0.85 + sizeMult * 0.18);
            const rcx = hitX + Math.cos(r.ang) * dist;
            const rcy = hitY + Math.sin(r.ang) * dist * 0.84;
            const curLen = r.len * (1 - p * 0.62);
            const curHw = r.hw * (1 - p * 0.68) + 0.08;
            drawTaperedNeedle(
              rcx,
              rcy,
              r.ang,
              curLen * 0.42,
              curLen * 0.68,
              curHw,
              r.isBright ? coreColor : midColor,
              rayFade * (r.isBright ? 0.9 : 0.72),
            );
          }

          // 5. Kilau bintang 4-ujung meruncing di pusat benturan
          if (p < 0.56) {
            const fp = p / 0.56;
            const fa = Math.pow(1 - fp, 1.28);
            const hLen = ((heavy ? 7.2 : 4.6) + fastEase * (heavy ? 7.5 : 4.0)) * (1 - fp * 0.35);
            const vLen = ((heavy ? 5.6 : 3.4) + fastEase * (heavy ? 5.2 : 2.8)) * (1 - fp * 0.38);
            drawOrganicStar(cx, cy, hLen, vLen, starRot, fa * (heavy ? 0.96 : 0.82));
          }

          // 6. Kepulan/percikan debu halus melayang naik mengikuti arus udara
          const wispFade = Math.pow(1 - p, 1.15);
          for (let i = 0; i < wisps.length; i += 1) {
            const w = wisps[i];
            const d = w.startDist + slowEase * w.travel * (0.85 + sizeMult * 0.16);
            const wx = hitX + Math.cos(w.ang) * d;
            const wy = hitY + Math.sin(w.ang) * d * 0.78 - slowEase * w.lift;
            const scale = (1 - p * 0.45) * (0.7 + slowEase * 0.55);
            fx.fillStyle(w.warm ? midColor : hazeColor, wispFade * (w.warm ? 0.56 : 0.42));
            fx.fillEllipse(wx, wy, w.rx * 2 * scale, w.ry * 2 * scale);
          }
        },
        onComplete: () => {
          fx.clear();
          this.punchRingTween = null;
        },
      });
    },

    tryKnightSwordSlash() {
      if (!this.isPlaying || this.fireCooldown > 0) return;
      if (this.knightSwordPhase === 'summoning' || this.knightSwordPhase === 'sheathing') return;

      const combos = [
        { key: 'knight-sword-forward', cooldown: 0.32, animTime: 0.31, lunge: 66, sx: 22, sy: -16 },
        { key: 'knight-sword-upward', cooldown: 0.32, animTime: 0.31, lunge: 50, sx: 16, sy: -28 },
        { key: 'knight-sword-sideways', cooldown: 0.28, animTime: 0.26, lunge: 58, sx: 18, sy: -18 },
      ];
      const comboIndex = this.knightSwordCombo % combos.length;
      const combo = combos[comboIndex];
      this.knightSwordCombo = (comboIndex + 1) % combos.length;

      this.fireCooldown = combo.cooldown;
      this.shootAnimTimer = combo.animTime;
      appState.shotsCount += 1;

      const isWalkingWithSword =
        this.playerJumpZ <= 0.5 &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.knightSwordWalkSprite);
      if (!isWalkingWithSword && this.knightSwordSprite && this.anims.exists(combo.key)) {
        this.knightSwordPhase = 'slashing';
        this.knightSwordSprite.play(combo.key, true);
      }

      // Dorongan langkah kecil agar ayunan pedang terasa ringan dan natural
      const lungeVx = Phaser.Math.Clamp(
        this.player.body.velocity.x + this.facing * combo.lunge,
        -200,
        200,
      );
      this.player.setVelocityX(lungeVx);

      // Percikan halus sesuai arah tebasan (jejak busur biru sudah menyatu di sprite)
      if (this.lightningSparkEmitter) {
        this.lightningSparkEmitter.explode(4, this.player.x + this.facing * combo.sx, this.player.y + combo.sy);
      }
      this.checkMeleeHitMonster(64, C.DAMAGE_TABLE.knight.sword, true);
      PG.audio.playSfx('knight-slash', comboIndex);
    },

    tryKnightSlash() {
      if (!this.isPlaying || this.fireCooldown > 0) return;

      // 5 frame sinkron 1:1 dengan tiap ketukan/tap:
      // 0=jab lurus, 1=cross visor, 2=kuda-kuda rendah, 3=uppercut naik, 4=mendarat/recovery
      const steps = [
        { frame: 0, cooldown: 0.13, hold: 0.16, lunge: 58, hitOffsetX: 21, hitOffsetY: -20, sparks: 4, sfx: 'punch', ring: true },
        { frame: 1, cooldown: 0.13, hold: 0.16, lunge: 68, hitOffsetX: 22, hitOffsetY: -20, sparks: 5, sfx: 'punch', ring: true },
        { frame: 2, cooldown: 0.12, hold: 0.15, lunge: 26, hitOffsetX: 8, hitOffsetY: -4, sparks: 0, sfx: 'switch-unarmed', ring: false },
        { frame: 3, cooldown: 0.16, hold: 0.19, lunge: 60, hitOffsetX: 16, hitOffsetY: -29, sparks: 7, sfx: 'punch', ring: true },
        { frame: 4, cooldown: 0.14, hold: 0.17, lunge: 28, hitOffsetX: 12, hitOffsetY: -3, sparks: 2, sfx: 'switch-unarmed', ring: false },
      ];
      const step = steps[this.knightFightCombo % steps.length];
      this.knightFightCombo = (this.knightFightCombo + 1) % steps.length;
      this.knightFightResetTimer = 0.6;

      const isWalkingUnarmedKnight =
        this.playerJumpZ <= 0.5 &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.knightPunchWalkSprite);
      this.fireCooldown = step.cooldown;
      this.shootAnimTimer = isWalkingUnarmedKnight ? Math.max(step.hold, 0.22) : step.hold;
      appState.shotsCount += 1;

      if (!isWalkingUnarmedKnight && this.knightFightSprite) {
        this.isKnightFighting = true;
        this.knightFightSprite.anims.stop();
        this.knightFightSprite.setFrame(step.frame);
      } else if (isWalkingUnarmedKnight) {
        this.isKnightFighting = true;
      }

      const lungeVx = Phaser.Math.Clamp(
        this.player.body.velocity.x + this.facing * step.lunge,
        -210,
        210,
      );
      this.player.setVelocityX(lungeVx);

      const hitX = this.player.x + this.facing * step.hitOffsetX;
      const hitY = this.player.y + step.hitOffsetY;
      if (step.sparks > 0) {
        const punchEmitter = this.facing === 1 ? this.punchSparkRight : this.punchSparkLeft;
        if (punchEmitter) {
          punchEmitter.setDepth(8);
          punchEmitter.explode(step.sparks, hitX, hitY);
        }
      }
      if (step.ring) {
        this.spawnPunchImpact(hitX, hitY, this.facing);
      }
      if (step.sparks > 0) {
        this.checkMeleeHitMonster(48, C.DAMAGE_TABLE.knight.unarmed, true);
      }
      PG.audio.playSfx(step.sfx);
    },

    tryKnifeSlash() {
      if (!this.isPlaying || this.fireCooldown > 0) return;
      if (this.humanKnifePhase === 'sheathing' || this.humanKnifePhase === 'drawing') return;

      const isWalkingWithKnife =
        appState.form !== 'knight' &&
        appState.weapon === 'knife' &&
        this.playerJumpZ <= 0.5 &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.humanKnifeWalkSprite);

      // 3-hit hack-and-slash dagger combo saat berdiri:
      // 0 = tebasan diagonal cepat, 1 = rising uppercut melompat, 2 = spinning forward lunge cleave (finisher)
      const comboStep = isWalkingWithKnife ? 0 : (this.humanKnifeCombo || 0) % 3;
      const comboCfg = [
        {
          baseAnim: 'knife-slash',
          cooldown: Math.max(0.20, C.KNIFE_COOLDOWN),
          animTimer: 0.24,
          lunge: 58,
          reach: 50,
          bonusDmg: 0,
          sparkCount: 3,
          sparkY: -18,
          extraKb: 0,
          flareScale: 0,
        },
        {
          baseAnim: 'knife-combo-2',
          cooldown: 0.25,
          animTimer: 0.27,
          lunge: 82,
          reach: 54,
          bonusDmg: 1,
          sparkCount: 5,
          sparkY: -24,
          extraKb: 3,
          flareScale: 0.9,
        },
        {
          baseAnim: 'knife-combo-3',
          cooldown: 0.30,
          animTimer: 0.32,
          lunge: 132,
          reach: 66,
          bonusDmg: 4,
          sparkCount: 8,
          sparkY: -16,
          extraKb: 11,
          flareScale: 1.35,
        },
      ][comboStep];

      this.fireCooldown = comboCfg.cooldown;
      this.shootAnimTimer = comboCfg.animTimer;
      appState.shotsCount += 1;

      if (!isWalkingWithKnife) {
        this.humanKnifeCombo = (comboStep + 1) % 3;
        this.humanKnifeComboResetTimer = 0.72;
      }

      const rawSlashKey = this.getKnifeAnimKey ? this.getKnifeAnimKey(comboCfg.baseAnim) : comboCfg.baseAnim;
      const fallbackSlashKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-slash') : 'knife-slash';
      const slashKey = this.anims.exists(rawSlashKey) ? rawSlashKey : fallbackSlashKey;
      if (!isWalkingWithKnife && this.humanKnifeSprite && this.anims.exists(slashKey)) {
        this.humanKnifePhase = 'slashing';
        this.humanKnifeSprite.play(slashKey, true);
      }

      // Dorongan langkah / lunge mengikuti tahap kombo agar mengalir khas hack and slash
      const lungeVx = Phaser.Math.Clamp(
        this.player.body.velocity.x + this.facing * comboCfg.lunge,
        -220,
        220,
      );
      this.player.setVelocityX(lungeVx);

      const sparkEmitter = this.facing === 1 ? this.slashSparkRight : this.slashSparkLeft;
      if (sparkEmitter) {
        sparkEmitter.setDepth(7);
        sparkEmitter.explode(comboCfg.sparkCount, this.player.x + this.facing * (comboStep === 2 ? 24 : 18), this.player.y + comboCfg.sparkY);
      }
      const isDagger = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const isCounter = (this.counterReadyTimer || 0) > 0;
      const baseDmg = C.DAMAGE_TABLE.normal.knife + comboCfg.bonusDmg;
      const finalDmg = isCounter ? Math.max(baseDmg + 2, Math.round(baseDmg * 1.6)) : baseDmg;
      if ((isCounter || comboCfg.flareScale > 0) && this.spawnCombatFlare) {
        const flareColor = isCounter ? 0xfacc15 : isDagger ? 0xff4d6d : 0xe2e8f0;
        this.spawnCombatFlare(
          this.player.x + this.facing * (comboStep === 2 ? 26 : 20),
          this.player.y + comboCfg.sparkY,
          flareColor,
          isCounter ? Math.max(1.3, comboCfg.flareScale) : comboCfg.flareScale,
        );
      }
      this.checkMeleeHitMonster(comboCfg.reach, finalDmg, false, false, {
        isCounter,
        extraKnockback: (isCounter ? 7 : 0) + comboCfg.extraKb,
      });

      PG.audio.playSfx('slash');
    },

    tryFireBullet() {
      if (!this.isPlaying || this.fireCooldown > 0) return;
      if (this.humanPistolPhase === 'holstering') return;
      const isUnlimitedDev = Boolean((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena);
      if (!isUnlimitedDev && appState.ammo <= 0) {
        this.fireCooldown = C.FIRE_COOLDOWN;
        if (this.showNotice) this.showNotice('Peluru habis!');
        PG.audio.playSfx('switch-unarmed');
        return;
      }

      this.fireCooldown = C.FIRE_COOLDOWN;
      this.shootAnimTimer = 0.22;
      if (!isUnlimitedDev) {
        appState.ammo = Math.max(0, appState.ammo - 1);
      }
      appState.shotsCount += 1;

      const onGround = this.playerJumpZ <= 0.5;
      const isWalkingWithPistol =
        appState.form !== 'knight' &&
        appState.weapon === 'pistol' &&
        onGround &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.humanPistolWalkSprite);

      // Mainkan animasi menembak bergantian saat diam (frame 3 -> 4 -> 2 / frame 5 -> 4 -> 2)
      if (!isWalkingWithPistol && this.humanPistolSprite && this.anims.exists('pistol-fire-a')) {
        this.humanPistolPhase = 'shooting';
        const fireAnim = this.pistolShotAlt ? 'pistol-fire-b' : 'pistol-fire-a';
        this.pistolShotAlt = !this.pistolShotAlt;
        this.humanPistolSprite.play(fireAnim, true);
      }

      const isAiming = Boolean(this.isPistolAiming && appState.form !== 'knight' && appState.weapon === 'pistol');
      const prevFacing = this.facing;
      if (isAiming) {
        this.facing = this.pistolAimX < this.player.x ? -1 : 1;
        if (this.facing !== prevFacing && this.syncActiveFormSprite) {
          this.syncActiveFormSprite(this.time.now / 1000, onGround, 0);
        }
      }
      const { x: muzzleX, y: muzzleY } = this.getPistolMuzzlePos();

      const bullet = this.bullets.create(muzzleX, muzzleY, 'bullet', 0);
      bullet.setData('groundY', this.playerGroundY);
      bullet.setData('prevX', muzzleX);
      bullet.setData('prevY', muzzleY);
      bullet.body.setSize(5, 3).setOffset(0, 0);
      if (isAiming) {
        const dx = this.pistolAimX - muzzleX;
        const dy = this.pistolAimY - muzzleY;
        const len = Math.hypot(dx, dy);
        const ux = len > 1 ? dx / len : this.facing;
        const uy = len > 1 ? dy / len : 0;
        const aimedSpeed = C.BULLET_SPEED * 1.45;
        bullet.setDepth(24);
        bullet.setFlipX(false);
        bullet.setRotation(Math.atan2(uy, ux));
        bullet.setVelocity(ux * aimedSpeed, uy * aimedSpeed);
        bullet.setData('aimed', true);
        const aimHit = this.getPistolAimHit(this.pistolAimX, this.pistolAimY);
        if (aimHit && aimHit.isHeadshot) {
          bullet.setData('headshotTarget', aimHit.key);
        }
      } else {
        // Tembakan tanpa aim (hipfire) meleset secara acak & damage hanya 1/3
        const sign = Math.random() < 0.5 ? -1 : 1;
        const spreadDeg = 10 + Math.random() * 14;
        const shotAngle = (this.facing === 1 ? 0 : Math.PI) + (sign * spreadDeg * Math.PI) / 180;
        bullet.setDepth(4.5 + (this.playerGroundY - C.ROAD_MIN_Y) * 0.01);
        bullet.setFlipX(false);
        bullet.setRotation(shotAngle);
        bullet.setVelocity(
          Math.cos(shotAngle) * C.BULLET_SPEED,
          Math.sin(shotAngle) * C.BULLET_SPEED,
        );
        bullet.setData('aimed', false);
      }

      // Jika memakai sprite pistol baru, kilatan api sudah tergambar tajam pada frame 3 & 5
      if (!this.humanPistolSprite) {
        const flashFrame = Math.random() < 0.5 ? 0 : 1;
        const flash = this.add.sprite(muzzleX, muzzleY, 'muzzle', flashFrame);
        flash.setDepth(7);
        flash.setOrigin(this.facing === 1 ? 0 : 1, 0.5);
        flash.setFlipX(this.facing === -1);
        this.tweens.add({
          targets: flash,
          alpha: 0,
          scaleX: 1.25,
          scaleY: 0.7,
          duration: 85,
          ease: 'Quad.Out',
          onComplete: () => flash.destroy(),
        });
      }

      // Semburan api & asap mesiu searah tembakan
      const fireEmitter = this.facing === 1 ? this.fireEmitterRight : this.fireEmitterLeft;
      fireEmitter.setDepth(7);
      fireEmitter.explode(10, muzzleX, muzzleY);

      this.smokeEmitter.setDepth(6);
      this.smokeEmitter.explode(4, muzzleX + this.facing * 3, muzzleY - 1);

      // Selongsong peluru kuningan terlempar natural dari ejection port slide pistol
      const casing = this.casings.create(
        muzzleX - this.facing * 5.5,
        muzzleY - 0.8,
        'casing',
      );
      const casingDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
      casing.setDepth(4.0002 + casingDepthOffset);
      casing.setScale(0.36, 0.34);
      casing.setAngle((Math.random() - 0.5) * 40);
      casing.body.setGravityY(490);
      casing.setVelocity(
        -this.facing * (34 + Math.random() * 28),
        -(88 + Math.random() * 42),
      );
      casing.setData('rotVel', -this.facing * (540 + Math.random() * 420));
      casing.setData('settled', false);
      casing.setData('bounces', 0);
      casing.setData('life', 1.45 + Math.random() * 0.4);
      casing.setData('floorY', this.playerGroundY + (Math.random() - 0.5) * 2.5);

      PG.audio.playSfx('shoot');
    },

    spawnTeleportSparks(x, y, count) {
      if (!this.teleportSparkEmitter) return;
      this.teleportSparkEmitter.setDepth(10);
      this.teleportSparkEmitter.explode(count, Math.round(x), Math.round(y));
    },

    getHumanTeleportOriginPos() {
      const S = PG.sprites || {};
      const defaultScale = S.HUMAN_BASE_SCALE || 0.4;
      if (this.humanKnifeSprite && this.humanKnifeSprite.visible) {
        const scX = Math.abs(this.humanKnifeSprite.scaleX || defaultScale);
        const scY = Math.abs(this.humanKnifeSprite.scaleY || defaultScale);
        return {
          x: this.humanKnifeSprite.x + this.facing * (24.4 * scX),
          y: this.humanKnifeSprite.y - 39.0 * scY,
        };
      }
      if (this.humanKnifeCarrySprite && this.humanKnifeCarrySprite.visible) {
        const scX = Math.abs(this.humanKnifeCarrySprite.scaleX || S.HUMAN_KNIFE_CARRY_SCALE || defaultScale);
        const scY = Math.abs(this.humanKnifeCarrySprite.scaleY || S.HUMAN_KNIFE_CARRY_SCALE || defaultScale);
        return {
          x: this.humanKnifeCarrySprite.x + this.facing * (20.5 * scX),
          y: this.humanKnifeCarrySprite.y - 41.2 * scY,
        };
      }
      if (this.humanKnifeWalkSprite && this.humanKnifeWalkSprite.visible) {
        const scX = Math.abs(this.humanKnifeWalkSprite.scaleX || defaultScale);
        const scY = Math.abs(this.humanKnifeWalkSprite.scaleY || defaultScale);
        return {
          x: this.humanKnifeWalkSprite.x + this.facing * (18.0 * scX),
          y: this.humanKnifeWalkSprite.y - 44.0 * scY,
        };
      }
      if (this.humanFallSprite && this.humanFallSprite.visible) {
        const scX = Math.abs(this.humanFallSprite.scaleX || defaultScale);
        const scY = Math.abs(this.humanFallSprite.scaleY || defaultScale);
        const fIdx = Math.min(7, Math.max(0, Number(this.humanFallSprite.frame?.name ?? 0)));
        const fallGrips = [
          { gx: 12, gy: 43 },
          { gx: 11, gy: 52 },
          { gx: 13, gy: 62 },
          { gx: 12, gy: 68 },
          { gx: 68, gy: 70 },
          { gx: 63, gy: 75 },
          { gx: 17, gy: 69 },
          { gx: 16, gy: 63 },
        ];
        const fg = fallGrips[fIdx];
        return {
          x: this.humanFallSprite.x - this.facing * ((fg.gx - 40) * scX),
          y: this.humanFallSprite.y + (fg.gy - 100) * scY,
        };
      }
      const baseY = this.playerGroundY - (this.playerJumpZ || 0);
      return {
        x: this.player.x + this.facing * 9.8,
        y: baseY - 15.6,
      };
    },

    clampHumanTeleportAimTarget(targetX, targetY) {
      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      let minX = viewLeft + 6;
      let maxX = viewRight - 6;
      const leash = this.getRiderDialogueLeash ? this.getRiderDialogueLeash() : null;
      if (leash) {
        minX = Math.max(minX, leash.minX);
        maxX = Math.min(maxX, leash.maxX);
        if (minX > maxX) {
          minX = maxX = leash.anchorX;
        }
      }
      return {
        x: Phaser.Math.Clamp(targetX, minX, maxX),
        y: Phaser.Math.Clamp(targetY, 8, C.BASE_HEIGHT - 6),
      };
    },

    clampKnightTeleportTarget(targetX, targetY) {
      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      let minX = viewLeft + 14;
      let maxX = viewRight - 14;
      const leash = this.getRiderDialogueLeash ? this.getRiderDialogueLeash() : null;
      if (leash) {
        minX = Math.max(minX, leash.minX);
        maxX = Math.min(maxX, leash.maxX);
        if (minX > maxX) {
          minX = maxX = leash.anchorX;
        }
      }
      const minRoadY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
      return {
        x: Phaser.Math.Clamp(targetX, minX, maxX),
        y: Phaser.Math.Clamp(targetY, minRoadY, C.ROAD_MAX_Y),
      };
    },

    ensureHumanTeleportWeaponGfx() {
      if (!this.humanTeleportWeaponGfx && this.add && this.add.graphics) {
        this.humanTeleportWeaponGfx = this.add.graphics();
      }
      return this.humanTeleportWeaponGfx;
    },

    ensureHumanTeleportWeaponTexture() {
      if (this.textures.exists('teleport_dagger') || this._loadingTeleportDagger) return;
      const S = PG.sprites || {};
      const src = S.TELEPORT_DAGGER_DATA_URI || 'assets/sprites/teleport-dagger.png';
      this._loadingTeleportDagger = true;
      const img = new Image();
      img.onload = () => {
        try {
          if (!this.textures.exists('teleport_dagger')) {
            this.textures.addImage('teleport_dagger', img);
          }
          if (!this.textures.exists('teleport_dagger_glow')) {
            const pad = 28;
            const cw = img.width + pad * 2;
            const ch = img.height + pad * 2;
            const maskCanvas = document.createElement('canvas');
            maskCanvas.width = img.width;
            maskCanvas.height = img.height;
            const mctx = maskCanvas.getContext('2d');
            mctx.drawImage(img, 0, 0);
            mctx.globalCompositeOperation = 'source-in';
            mctx.fillStyle = '#ff2a3c';
            mctx.fillRect(0, 0, img.width, img.height);

            const glowTex = this.textures.createCanvas('teleport_dagger_glow', cw, ch);
            const actx = glowTex.getContext();
            actx.clearRect(0, 0, cw, ch);
            actx.shadowColor = 'rgba(255, 42, 60, 0.95)';
            actx.shadowBlur = 18;
            actx.drawImage(maskCanvas, pad, pad);
            actx.shadowBlur = 8;
            actx.drawImage(maskCanvas, pad, pad);
            glowTex.refresh();
          }
        } finally {
          this._loadingTeleportDagger = false;
        }
      };
      img.onerror = () => {
        this._loadingTeleportDagger = false;
      };
      img.src = src;
    },

    ensurePlainKnifeTexture() {
      if (this.textures.exists('plain_knife') || this._loadingPlainKnife) return;
      const S = PG.sprites || {};
      const src = S.PLAIN_KNIFE_DATA_URI || 'assets/sprites/plain-knife.png';
      this._loadingPlainKnife = true;
      const img = new Image();
      img.onload = () => {
        try {
          if (!this.textures.exists('plain_knife')) {
            this.textures.addImage('plain_knife', img);
          }
        } finally {
          this._loadingPlainKnife = false;
        }
      };
      img.onerror = () => {
        this._loadingPlainKnife = false;
      };
      img.src = src;
    },

    ensureHumanTeleportWeaponSprites() {
      this.ensureHumanTeleportWeaponTexture();
      this.ensurePlainKnifeTexture();
      const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const wantTex =
        isDaggerForm || !this.textures.exists('plain_knife') ? 'teleport_dagger' : 'plain_knife';
      if (!this.textures.exists(wantTex)) return false;
      if (!this.humanTeleportWeaponGlow && this.textures.exists('teleport_dagger_glow')) {
        this.humanTeleportWeaponGlow = this.add.image(0, 0, 'teleport_dagger_glow');
        this.humanTeleportWeaponGlow.setOrigin(0.5, 0.5);
        this.humanTeleportWeaponGlow.setBlendMode(Phaser.BlendModes.ADD);
        this.humanTeleportWeaponGlow.setVisible(false);
      }
      if (!this.humanTeleportWeaponSprite) {
        this.humanTeleportWeaponSprite = this.add.image(0, 0, wantTex);
        this.humanTeleportWeaponSprite.setOrigin(0.5, 0.5);
        this.humanTeleportWeaponSprite.setVisible(false);
      } else if (this.humanTeleportWeaponSprite.texture.key !== wantTex) {
        this.humanTeleportWeaponSprite.setTexture(wantTex);
      }
      return true;
    },

    clearHumanTeleportWeapon(restoreWeapon = false) {
      const shouldRestoreKnife = Boolean(restoreWeapon && this.humanTeleportWeaponDisarmed);
      this.humanTeleportWeaponActive = false;
      this.humanTeleportWeapon = null;
      this.humanTeleportWeaponDisarmed = false;
      if (this.humanTeleportWeaponGfx) {
        this.humanTeleportWeaponGfx.clear();
      }
      if (this.humanTeleportWeaponGlow) {
        this.humanTeleportWeaponGlow.setVisible(false);
      }
      if (this.humanTeleportWeaponSprite) {
        this.humanTeleportWeaponSprite.setVisible(false);
      }
      if (shouldRestoreKnife && appState.form !== 'knight' && appState.weapon === 'unarmed') {
        appState.weapon = 'knife';
        this.humanKnifePhase = 'ready';
        if (this.humanKnifeSprite) {
          this.humanKnifeSprite.anims.stop();
          this.humanKnifeSprite.setFrame(3);
        }
        if (PG.hud && PG.hud.syncHud) {
          PG.hud.syncHud();
        }
      }
    },

    ensureHumanThrowHeldDaggerSprites() {
      this.ensureHumanTeleportWeaponTexture();
      this.ensurePlainKnifeTexture();
      const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const wantTex =
        isDaggerForm || !this.textures.exists('plain_knife') ? 'teleport_dagger' : 'plain_knife';
      if (!this.textures.exists(wantTex)) return false;
      if (!this.humanThrowHeldDaggerGlow && this.textures.exists('teleport_dagger_glow')) {
        this.humanThrowHeldDaggerGlow = this.add.image(0, 0, 'teleport_dagger_glow');
        this.humanThrowHeldDaggerGlow.setOrigin((28 + 256 * 0.24) / 312, 0.5);
        this.humanThrowHeldDaggerGlow.setBlendMode(Phaser.BlendModes.ADD);
        this.humanThrowHeldDaggerGlow.setVisible(false);
      }
      if (!this.humanThrowHeldDaggerSprite) {
        this.humanThrowHeldDaggerSprite = this.add.image(0, 0, wantTex);
        this.humanThrowHeldDaggerSprite.setOrigin(0.24, 0.5);
        this.humanThrowHeldDaggerSprite.setVisible(false);
      } else if (this.humanThrowHeldDaggerSprite.texture.key !== wantTex) {
        this.humanThrowHeldDaggerSprite.setTexture(wantTex);
      }
      return true;
    },

    hideHumanThrowHeldDagger() {
      if (this.humanThrowHeldDaggerGlow) {
        this.humanThrowHeldDaggerGlow.setVisible(false);
      }
      if (this.humanThrowHeldDaggerSprite) {
        this.humanThrowHeldDaggerSprite.setVisible(false);
      }
    },

    cancelHumanThrow() {
      this.isHumanThrowing = false;
      this.humanAirThrowActive = false;
      this.humanAirThrowFacing = 0;
      this.humanThrowTimer = 0;
      this.humanThrowElapsed = 0;
      this.pendingHumanTeleportThrow = null;
      this.hideHumanThrowHeldDagger();
      if (this.humanThrowSprite) {
        this.humanThrowSprite.anims.stop();
        this.humanThrowSprite.setFrame(0);
        this.humanThrowSprite.setVisible(false);
      }
      if (this.humanAirThrowSprite) {
        this.humanAirThrowSprite.anims.stop();
        this.humanAirThrowSprite.setFrame(0);
        this.humanAirThrowSprite.setVisible(false);
      }
    },

    completeHumanPickup() {
      const pending = this.pendingHumanPickup;
      if (!pending) return false;
      this.pendingHumanPickup = null;
      if (typeof pending.onGrab === 'function') {
        pending.onGrab();
      }
      return true;
    },

    cancelHumanPickup() {
      this.isHumanPickingUp = false;
      this.humanPickupTimer = 0;
      this.pendingHumanPickup = null;
      this.humanPickupAlign = null;
      if (this.humanPickupSprite) {
        this.humanPickupSprite.anims.stop();
        this.humanPickupSprite.setFrame(0);
        this.humanPickupSprite.setVisible(false);
      }
    },

    startHumanPickup(targetX, onGrab, targetY = null) {
      if (this.isHumanPickingUp) return false;
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        appState.form === 'knight' ||
        !this.humanPickupSprite ||
        !this.anims.exists('human-pickup')
      ) {
        if (typeof onGrab === 'function') onGrab();
        return false;
      }
      if (Number.isFinite(targetX) && this.player && Math.abs(targetX - this.player.x) > 1.5) {
        this.facing = targetX < this.player.x ? -1 : 1;
      }
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (this.cancelPistolAim) this.cancelPistolAim();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      this.isDashing = false;
      this.dashTimer = 0;
      this.isBlocking = false;
      this.isPunching = false;
      this.shootAnimTimer = 0;
      this.pointerShootHeld = false;
      this.pendingHumanPickup = { onGrab };
      this.isHumanPickingUp = true;
      this.humanPickupDuration = this.humanPickupDuration || 8 / 18;
      this.humanPickupTimer = this.humanPickupDuration + 0.1;
      if (this.player && Number.isFinite(targetX)) {
        const grabOffsetX = 8.2;
        const minRoadY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
        const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
        const viewLeft = camCenterX - this.worldWidth / 2;
        const viewRight = camCenterX + this.worldWidth / 2;
        const alignedX = Phaser.Math.Clamp(
          targetX - this.facing * grabOffsetX,
          viewLeft + 10,
          viewRight - 10,
        );
        const alignedY = Number.isFinite(targetY)
          ? Phaser.Math.Clamp(targetY, minRoadY, C.ROAD_MAX_Y)
          : this.playerGroundY;
        this.humanPickupAlign = {
          startX: this.player.x,
          startY: this.playerGroundY,
          targetX: alignedX,
          targetY: alignedY,
          elapsed: 0,
          duration: 0.15,
        };
      } else {
        this.humanPickupAlign = null;
      }
      if (this.player) {
        this.player.setVelocity(0, 0);
        const depthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
        this.humanPickupSprite.setPosition(this.player.x, this.player.y);
        this.humanPickupSprite.setDepth(4 + depthOffset);
        this.humanPickupSprite.setScale((PG.sprites && PG.sprites.HUMAN_BASE_SCALE) || 0.4);
      }
      this.playerVy = 0;
      this.humanPickupSprite.setFlipX(this.facing === 1);
      this.humanPickupSprite.setFrame(0);
      this.humanPickupSprite.play('human-pickup', true);
      if (this.syncActiveFormSprite) {
        this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, 0, false);
      } else {
        this.humanPickupSprite.setVisible(true);
      }
      appState.actionLabel = 'AMBIL';
      if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
      return true;
    },

    spawnHumanTeleportWeaponNow(targetX, targetY) {
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        appState.form === 'knight' ||
        !this.canUseTeleport()
      ) {
        return false;
      }
      const clamped = this.clampHumanTeleportAimTarget(targetX, targetY);
      this.facing = clamped.x < this.player.x - 0.5 ? -1 : clamped.x > this.player.x + 0.5 ? 1 : this.facing;
      const origin = this.getHumanTeleportOriginPos();
      const dx = clamped.x - origin.x;
      const dy = clamped.y - origin.y;
      const dist = Math.hypot(dx, dy);
      const ux = dist >= 6 ? dx / dist : this.facing;
      const uy = dist >= 6 ? dy / dist : 0;

      const startGroundY = this.playerGroundY;
      const startX = origin.x + ux * 4;
      const startY = Math.min(origin.y + uy * 4, startGroundY - 2);
      const heightOffset = Math.max(0, startGroundY - startY);
      const targetDist = Math.max(4, Math.hypot(clamped.x - startX, clamped.y - startY));
      const distNorm = Phaser.Math.Clamp((targetDist - 24) / 240, 0, 1);
      const throwSpeed = Math.round(Phaser.Math.Linear(155, 430, distNorm));
      const minRoadY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
      const targetGroundY =
        clamped.y > startGroundY
          ? Phaser.Math.Clamp(clamped.y, minRoadY, C.ROAD_MAX_Y)
          : startGroundY;
      const distToRoad =
        uy > 0.01 ? Math.max(1, (targetGroundY - startY) / uy) : Infinity;

      const hadKnife = appState.weapon === 'knife';
      const throwDir = ux < -0.05 ? -1 : ux > 0.05 ? 1 : this.facing;
      if ((this.playerJumpZ || 0) > 0.5) {
        this.humanAirThrowFacing = throwDir;
      }
      this.humanTeleportWeapon = {
        x: startX,
        y: startY,
        targetX: clamped.x,
        targetY: clamped.y,
        groundY: startGroundY,
        startGroundY,
        targetGroundY,
        distToRoad,
        ux,
        uy,
        vx: 0,
        vy: 0,
        vz: 0,
        phase: 'flying',
        bounced: false,
        damageBounced: false,
        dropAge: 0,
        throwDir,
        ang: Math.atan2(uy, ux),
        speed: throwSpeed,
        distNorm,
        targetDist,
        maxDist: targetDist,
        distTraveled: 0,
        heightOffset,
        sparkAcc: 0,
        isKnife: hadKnife,
        trail: [{ x: startX, y: startY }],
      };
      this.humanTeleportWeaponActive = true;
      if (hadKnife) {
        this.humanTeleportWeaponDisarmed = true;
        appState.weapon = 'unarmed';
        this.humanKnifePhase = 'idle';
        this.pendingWeapon = null;
        if (this.humanKnifeSprite) {
          this.humanKnifeSprite.anims.stop();
          this.humanKnifeSprite.setFrame(0);
        }
      }
      this.ensureHumanTeleportWeaponGfx();
      this.ensureHumanTeleportWeaponSprites();
      if (this.onHumanTeleportTutorialEvent) {
        this.onHumanTeleportTutorialEvent('thrown');
      }

      // Percikan merah di tangan saat senjata dilepas (hanya saat wujud belati)
      if (this.isDaggerFormActive && this.isDaggerFormActive()) {
        this.spawnTeleportSparks(startX, startGroundY - heightOffset, 8);
      }
      PG.audio.playSfx('slash');
      appState.actionLabel = 'LEMPAR';
      PG.hud.syncHud();
      return true;
    },

    releasePendingHumanTeleportWeapon() {
      const pending = this.pendingHumanTeleportThrow;
      if (!pending) return false;
      this.pendingHumanTeleportThrow = null;
      this.hideHumanThrowHeldDagger();
      if (this.isPlayerControlLocked && this.isPlayerControlLocked()) return false;
      return this.spawnHumanTeleportWeaponNow(pending.targetX, pending.targetY);
    },

    throwHumanTeleportWeapon(targetX, targetY) {
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        this.pendingHumanTeleportThrow ||
        appState.form === 'knight' ||
        !this.canUseTeleport()
      ) {
        return false;
      }
      const clamped = this.clampHumanTeleportAimTarget(targetX, targetY);
      this.facing = clamped.x < this.player.x - 0.5 ? -1 : clamped.x > this.player.x + 0.5 ? 1 : this.facing;
      const origin = this.getHumanTeleportOriginPos();
      const dx = clamped.x - origin.x;
      const dy = clamped.y - origin.y;
      const dist = Math.hypot(dx, dy);
      const ux = dist >= 6 ? dx / dist : this.facing;
      const uy = dist >= 6 ? dy / dist : 0;
      this.facing = ux < -0.05 ? -1 : ux > 0.05 ? 1 : this.facing;
      if ((this.playerJumpZ || 0) > 0.5) {
        this.humanAirThrowFacing = this.facing;
      }

      const useAirThrow =
        (this.playerJumpZ || 0) > 0.5 &&
        this.humanAirThrowSprite &&
        this.anims.exists('human-air-throw-mid');
      if (useAirThrow) {
        const animKey =
          uy < -0.32
            ? 'human-air-throw-up'
            : uy > 0.32
              ? 'human-air-throw-down'
              : 'human-air-throw-mid';
        this.pendingHumanTeleportThrow = { targetX: clamped.x, targetY: clamped.y };
        this.isHumanThrowing = true;
        this.humanAirThrowActive = true;
        this.humanThrowElapsed = 0;
        this.humanThrowDuration = this.humanAirThrowDuration || 0.304;
        this.humanThrowTimer = this.humanThrowDuration + 0.12;
        this.isPunching = false;
        this.shootAnimTimer = 0;
        this.humanAirThrowSprite.setFlipX(this.facing === 1);
        this.humanAirThrowSprite.setVisible(true);
        this.humanAirThrowSprite.play(animKey, true);
        this.humanTeleportHangTimer = 0;
        this.playerJumpVz = Math.max(this.playerJumpVz || 0, -55);
        appState.actionLabel = 'LEMPAR';
        PG.hud.syncHud();
        return true;
      }

      if (this.humanThrowSprite && this.anims.exists('human-throw')) {
        this.humanAirThrowActive = false;
        if (this.ensureHumanThrowHeldDaggerSprites) {
          this.ensureHumanThrowHeldDaggerSprites();
        }
        this.pendingHumanTeleportThrow = { targetX: clamped.x, targetY: clamped.y };
        this.isHumanThrowing = true;
        this.humanThrowElapsed = 0;
        this.humanThrowDuration = this.humanThrowDuration || 0.338;
        this.humanThrowTimer = this.humanThrowDuration + 0.1;
        this.isPunching = false;
        this.shootAnimTimer = 0;
        this.humanThrowSprite.setFlipX(this.facing === -1);
        this.humanThrowSprite.setVisible(true);
        this.humanThrowSprite.setFrame(0);
        this.humanThrowSprite.play('human-throw', true);
        if ((this.playerJumpZ || 0) > 0.5) {
          this.humanTeleportHangTimer = 0;
          this.playerJumpVz = Math.max(this.playerJumpVz || 0, -55);
        }
        appState.actionLabel = 'LEMPAR';
        PG.hud.syncHud();
        return true;
      }

      return this.spawnHumanTeleportWeaponNow(clamped.x, clamped.y);
    },

    triggerHumanTeleportToWeapon() {
      if (!this.humanTeleportWeaponActive || !this.humanTeleportWeapon) return false;
      const isUnlimitedDev = Boolean((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena);
      const hasTeleportPermission = this.humanTeleportWeaponDisarmed
        ? !this.isDrinking && Boolean(appState.humanTeleportUnlocked || isUnlimitedDev)
        : this.canUseTeleport();
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        (!isUnlimitedDev && this.teleportCooldown > 0) ||
        appState.form === 'knight' ||
        !hasTeleportPermission
      ) {
        return false;
      }
      const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      if (!isDaggerForm) {
        if ((this.teleportLockedNoticeTimer || 0) <= 0) {
          this.teleportLockedNoticeTimer = 1.4;
          if (this.showNotice) {
            this.showNotice('Pisau biasa tidak bisa untuk teleport!');
          }
        }
        return false;
      }
      if (!((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena) && (this.humanTeleportEmptyCooldown || 0) > 0) {
        if ((this.teleportLockedNoticeTimer || 0) <= 0) {
          this.teleportLockedNoticeTimer = 1.0;
          if (this.showNotice) {
            this.showNotice(
              `Teleport cooldown (${Math.ceil(this.humanTeleportEmptyCooldown)}d)`,
            );
          }
        }
        return false;
      }
      const w = this.humanTeleportWeapon;
      const tx = w.x;
      const ty = w.groundY;
      const heightOffset = Number.isFinite(w.heightOffset) ? w.heightOffset : 0;
      const rawToZ = w.phase === 'dropped' ? 0 : heightOffset - 15.6;
      const maxAirZ = Math.max(0, ty - 42);
      const toZ = rawToZ >= 6 ? Math.min(rawToZ, maxAirZ) : 0;
      const throwFacing = w.ux < -0.05 ? -1 : w.ux > 0.05 ? 1 : this.facing;
      this.spawnTeleportSparks(tx, ty - heightOffset, 8);
      this.cancelHumanThrow();
      if (this.cancelHumanPickup) this.cancelHumanPickup();
      this.clearHumanTeleportWeapon(true);
      const started = this.startKnightTeleport(tx, ty, throwFacing, toZ);
      if (this.onHumanTeleportTutorialEvent) {
        this.onHumanTeleportTutorialEvent('executed', {
          didStrike: Boolean(started && this.teleportStrikeActive),
        });
      }
      return started;
    },

    updateHumanTeleportWeapon(dt, timeSec) {
      if (!this.humanTeleportWeaponActive || !this.humanTeleportWeapon) {
        if (this.humanTeleportWeaponGfx) this.humanTeleportWeaponGfx.clear();
        return;
      }
      const switchedAway = this.humanTeleportWeaponDisarmed
        ? appState.weapon !== 'unarmed'
        : appState.weapon !== 'knife';
      if (
        !this.isPlaying ||
        this.isPlayerDying ||
        appState.form === 'knight' ||
        switchedAway ||
        this.isDrinking ||
        (this.isPlayerControlLocked && this.isPlayerControlLocked())
      ) {
        this.clearHumanTeleportWeapon(!switchedAway && appState.form !== 'knight' && !this.isPlayerDying);
        return;
      }

      const w = this.humanTeleportWeapon;
      const minRoadY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      const edgeMargin = 10;
      if (!w.phase) w.phase = 'flying';
      if (w.edgeBounceCd > 0) w.edgeBounceCd = Math.max(0, w.edgeBounceCd - dt);

      const boostHeld = Boolean(appState.keyRun || appState.touchRun);
      const boostTarget = boostHeld && w.phase === 'flying' ? 1 : 0;
      const prevBoost = w.boostBlend || 0;
      w.boostBlend = prevBoost + (boostTarget - prevBoost) * Math.min(1, dt * (boostHeld ? 12 : 10));

      const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const triggerEdgeBounce = (axis, bounceY) => {
        if ((w.edgeBounceCd || 0) > 0) return;
        w.edgeBounceCd = 0.08;
        w.damageBounced = true;
        if (w.hitSet) w.hitSet.clear();
        const wasFlying = w.phase === 'flying';
        const curFlightSpeed = w.speed * (1 + w.boostBlend * 1.25);
        const bx = Phaser.Math.Clamp(w.x, viewLeft + edgeMargin, viewRight - edgeMargin);
        const by = Math.max(10, Math.min(w.groundY, bounceY));
        if (isDaggerForm) this.spawnTeleportSparks(bx, by, 14);
        PG.audio.playSfx('switch-knife');
        if (axis === 'x') {
          const hitSpeed = wasFlying
            ? curFlightSpeed * Math.max(0.4, Math.abs(w.ux))
            : Math.abs(w.vx);
          const dirSign = w.x <= viewLeft + edgeMargin ? 1 : -1;
          w.x =
            w.x <= viewLeft + edgeMargin
              ? viewLeft + edgeMargin + 1
              : viewRight - edgeMargin - 1;
          w.phase = 'falling';
          w.bounced = false;
          w.vx = dirSign * Math.max(58, Math.min(220, hitSpeed * 0.48));
          w.vy = 0;
          w.vz = Math.max(46, Math.min(108, hitSpeed * 0.24));
          w.ux = dirSign;
          w.throwDir = dirSign;
          w.ang = Math.atan2(-w.vz, w.vx);
        } else {
          const baseSpeed = wasFlying ? curFlightSpeed : Math.hypot(w.vx, w.vz);
          w.y = 14;
          w.heightOffset = Math.max(0, w.groundY - w.y);
          w.phase = 'falling';
          w.bounced = false;
          w.vx = (w.ux || w.throwDir || 1) * Math.max(42, Math.min(185, baseSpeed * 0.46));
          w.vy = 0;
          w.vz = -Math.max(30, Math.min(82, baseSpeed * 0.2));
          w.ang = Math.atan2(-w.vz, w.vx);
        }
      };

      const beginFall = () => {
        if (w.phase !== 'flying') return;
        const curSpeed = w.speed * (1 + w.boostBlend * 1.25);
        w.phase = 'falling';
        // Pertahankan momentum terbang agar kurva jatuh melengkung natural (tidak tiba-tiba menukik)
        w.vx = w.ux * curSpeed * 0.88;
        w.vy = w.uy * Math.min(curSpeed * 0.25, 45);
        w.vz = Math.max(-24, -w.uy * curSpeed * 0.55) + 12;
        w.bounced = false;
      };

      if (w.phase === 'flying') {
        const holdForBoostTutorial = Boolean(
          this.inLorong &&
            this.humanTeleportTutorialActive &&
            !appState.humanTeleportTutorialDone &&
            this.humanTeleportTutorialStep === 'boost' &&
            w.distTraveled >= 65,
        );
        if (!holdForBoostTutorial) {
          const speedMult = 1 + w.boostBlend * 1.25;
          const targetDist = Number.isFinite(w.targetDist) ? w.targetDist : Infinity;
          const rawStep = w.speed * speedMult * dt;
          const step = boostHeld
            ? rawStep
            : Math.min(rawStep, Math.max(0, targetDist - w.distTraveled));
          const effUy = w.uy > 0 ? w.uy * (1 - w.boostBlend * 0.92) : w.uy;
          const effNorm = Math.hypot(w.ux, effUy) || 1;
          const moveUx = w.ux / effNorm;
          const moveUy = effUy / effNorm;
          w.x += moveUx * step;
          if (!Number.isFinite(w.y)) w.y = w.groundY - (w.heightOffset || 0);
          w.y += moveUy * step;
          w.distTraveled += step;
          w.ang = Math.atan2(moveUy, moveUx);

          if (Number.isFinite(w.distToRoad) && moveUy > 0.01) {
            const roadProg = Phaser.Math.Clamp(w.distTraveled / Math.max(1, w.distToRoad), 0, 1);
            const baseG = Number.isFinite(w.startGroundY) ? w.startGroundY : w.groundY;
            const targetG = Number.isFinite(w.targetGroundY) ? w.targetGroundY : baseG;
            w.groundY = Phaser.Math.Clamp(baseG + (targetG - baseG) * roadProg, minRoadY, C.ROAD_MAX_Y);
          }

          w.heightOffset = Math.max(0, w.groundY - w.y);

          const hitLeftEdge = w.ux < -0.05 && w.x <= viewLeft + edgeMargin;
          const hitRightEdge = w.ux > 0.05 && w.x >= viewRight - edgeMargin;
          const hitTopEdge = moveUy < -0.05 && w.y <= 14;

          if (hitLeftEdge || hitRightEdge) {
            triggerEdgeBounce('x', w.y);
          } else if (hitTopEdge) {
            triggerEdgeBounce('y', 14);
          } else if (moveUy > 0.01 && w.groundY - w.y <= 0) {
            // Sentuh permukaan jalan -> memantul kecil lalu jatuh rebah di jalan
            w.y = w.groundY;
            w.heightOffset = 0;
            w.phase = 'falling';
            w.bounced = true;
            w.damageBounced = true;
            if (w.hitSet) w.hitSet.clear();
            const distNorm = Number.isFinite(w.distNorm) ? w.distNorm : 0.6;
            w.vx = w.ux * Math.min(w.speed * 0.45, Phaser.Math.Linear(24, 130, distNorm));
            w.vy = 0;
            w.vz = Math.min(72, Math.max(22, moveUy * Phaser.Math.Linear(75, 145, distNorm)));
            if (isDaggerForm) this.spawnTeleportSparks(w.x, w.groundY, 5);
          } else if (!boostHeld && w.distTraveled >= targetDist - 0.5) {
            // Saat tidak menahan Shift, lepas ke lintasan parabola mulus dari jarak crosshair
            beginFall();
          }
        }
      } else if (w.phase === 'falling') {
        const gravity = 165;
        w.vz -= gravity * dt;
        w.heightOffset += w.vz * dt;
        const drag = Math.pow(0.58, dt);
        w.vx *= drag;
        w.vy *= drag;
        w.x += w.vx * dt;
        w.groundY += w.vy * dt;

        if (w.groundY < minRoadY || w.groundY > C.ROAD_MAX_Y) {
          w.groundY = w.groundY < minRoadY ? minRoadY : C.ROAD_MAX_Y;
          w.vy = 0;
        }
        if (w.x <= viewLeft + edgeMargin || w.x >= viewRight - edgeMargin) {
          if (Math.abs(w.vx) > 22) {
            triggerEdgeBounce('x', w.groundY - Math.max(0, w.heightOffset));
          } else {
            w.x = Phaser.Math.Clamp(w.x, viewLeft + edgeMargin, viewRight - edgeMargin);
            w.vx = 0;
          }
        }

        const dir = w.throwDir || (w.ux < -0.05 ? -1 : 1);
        const targetAng =
          Math.hypot(w.vx, w.vz) > 12
            ? Math.atan2(-w.vz, w.vx)
            : dir < 0
              ? Math.PI - 0.55
              : 0.55;
        const angDiff = Math.atan2(Math.sin(targetAng - w.ang), Math.cos(targetAng - w.ang));
        w.ang += angDiff * Math.min(1, dt * 7.5);

        if (w.heightOffset <= 0) {
          w.heightOffset = 0;
          if (!w.bounced && Math.abs(w.vz) > 55) {
            w.bounced = true;
            w.damageBounced = true;
            if (w.hitSet) w.hitSet.clear();
            w.vz = Math.abs(w.vz) * 0.28;
            w.vx *= 0.58;
            w.vy *= 0.45;
            if (isDaggerForm) this.spawnTeleportSparks(w.x, w.groundY, 4);
          } else {
            w.phase = 'dropped';
            w.vx = 0;
            w.vy = 0;
            w.vz = 0;
            w.dropAge = 0;
            w.trail = [];
            w.ang = dir < 0 ? Math.PI - 0.12 : 0.12;
            if (isDaggerForm) this.spawnTeleportSparks(w.x, w.groundY, 3);
          }
        }
      } else {
        w.dropAge = (w.dropAge || 0) + dt;
        const pickupDx = Math.abs(this.player.x - w.x);
        const pickupDy = Math.abs(this.playerGroundY - w.groundY);
        if (!this.isHumanPickingUp && w.dropAge > 0.12 && pickupDx <= 14 && pickupDy <= 7) {
          this.startHumanPickup(
            w.x,
            () => {
              if (!this.humanTeleportWeaponActive || !this.humanTeleportWeapon) return;
              const cur = this.humanTeleportWeapon;
              if (this.isDaggerFormActive && this.isDaggerFormActive()) {
                this.spawnTeleportSparks(cur.x, cur.groundY - 4, 6);
              }
              PG.audio.playSfx('switch-knife');
              this.clearHumanTeleportWeapon(true);
            },
            w.groundY,
          );
        }
      }

      const isDropped = w.phase === 'dropped';
      const bx = w.x;
      const by = isDropped ? w.groundY - 2 : w.groundY - (w.heightOffset || 0);

      // Belati yang mengenai musuh memberi damage saat masih di udara (1x per musuh per lemparan)
      if (!isDropped && (w.phase === 'flying' || w.heightOffset > 4)) {
        if (!w.hitSet) w.hitSet = new Set();
        const baseDaggerDmg = w.isKnife ? C.DAMAGE_TABLE.normal.knife : C.DAMAGE_TABLE.normal.unarmed;
        const isBoostedHit = Boolean(boostHeld || (w.boostBlend || 0) > 0.25);
        const rawDaggerDmg = isBoostedHit ? baseDaggerDmg * 2 : baseDaggerDmg;
        const daggerDmg = w.damageBounced ? rawDaggerDmg * 0.5 : rawDaggerDmg;
        const daggerDir = (w.throwDir || w.ux) < 0 ? -1 : 1;
        const checkDaggerHit = (hitKey, ex, ey, halfW, height, onHit) => {
          if (w.hitSet.has(hitKey)) return;
          if (
            Math.abs(bx - ex) <= halfW &&
            Math.abs(w.groundY - ey) <= C.LANE_HIT_TOLERANCE + 4 &&
            by >= ey - height &&
            by <= ey + 6
          ) {
            w.hitSet.add(hitKey);
            if (isDaggerForm) this.spawnTeleportSparks(bx, by, isBoostedHit ? 14 : 7);
            onHit();
          }
        };
        if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
          checkDaggerHit('monster', this.monsterSprite.x, this.monsterSprite.y, 20, 52, () => {
            this.damageMonster(daggerDmg, daggerDir, false);
          });
        }
        if (this.extraMonsters) {
          for (let i = 0; i < this.extraMonsters.length; i += 1) {
            const m = this.extraMonsters[i];
            if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') continue;
            checkDaggerHit(m, m.sprite.x, m.sprite.y, 20, 52, () => {
              this.damageExtraMonster(m, daggerDmg, daggerDir, false);
            });
          }
        }
        const suppressTutorialDmg = Boolean(
          this.isTutorialBasicTeleportPhase && this.isTutorialBasicTeleportPhase(),
        );
        if (!suppressTutorialDmg && this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
          checkDaggerHit('lorong-monster', this.lorongMonsterX, this.lorongMonsterY, 20, 56, () => {
            const curHp = this.lorongMonsterHp ?? (this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 135);
            const effDmg =
              this.inLorong && !this.inTrainingArena
                ? Math.min(daggerDmg, Math.max(0, curHp - 1))
                : daggerDmg;
            if (effDmg > 0) this.damageLorongMonster(effDmg, daggerDir, false);
          });
        }
        if (!suppressTutorialDmg && this.extraLorongMonsters) {
          for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
            const m = this.extraLorongMonsters[i];
            if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
            checkDaggerHit(m, m.x, m.y, 20, 56, () => {
              const curHp = m.hp ?? (m.maxHp || C.LORONG_MONSTER_MAX_HP || 135);
              const effDmg =
                this.inLorong && !this.inTrainingArena
                  ? Math.min(daggerDmg, Math.max(0, curHp - 1))
                  : daggerDmg;
              if (effDmg > 0) this.damageExtraLorongMonster(m, effDmg, daggerDir, false);
            });
          }
        }
        if (this.begalCombatActive && this.begalEnemies) {
          for (let i = 0; i < this.begalEnemies.length; i += 1) {
            const e = this.begalEnemies[i];
            if (!e || !e.sprite || !e.sprite.visible || e.state === 'death') continue;
            checkDaggerHit(e, e.sprite.x, e.sprite.y, 18, 48, () => {
              if (e.state === 'dodge') return;
              this.damageBegal(e, daggerDmg, daggerDir, false);
            });
          }
        }
      }

      if (!isDropped) {
        if (isDaggerForm) {
          w.trail.push({ x: bx, y: by });
          const maxTrail = w.boostBlend > 0.25 ? 15 : 10;
          while (w.trail.length > maxTrail) w.trail.shift();

          w.sparkAcc += dt;
          const sparkInterval = w.phase === 'falling' ? 0.08 : 0.045 - w.boostBlend * 0.02;
          if (w.sparkAcc >= sparkInterval) {
            w.sparkAcc = 0;
            this.spawnTeleportSparks(bx, by, 1);
          }
        } else if (w.trail.length > 0) {
          w.trail = [];
        }
      }

      const g = this.ensureHumanTeleportWeaponGfx();
      if (!g) return;
      g.clear();
      const depthOffset = (w.groundY - C.ROAD_MIN_Y) * 0.01;
      const baseDepth = 4 + depthOffset;
      g.setDepth(baseDepth + 0.0002);

      // Bayangan tanah (+ pantulan cahaya merah & cincin penanda hanya saat wujud belati)
      const pulseFreq = isDropped ? 6 : 16;
      const pulse = 1 + Math.sin(timeSec * pulseFreq) * (isDropped ? 0.08 : 0.12) + w.boostBlend * 0.14;
      const glowPulse =
        (isDropped
          ? 0.62 + Math.sin(timeSec * 5) * 0.18
          : 0.85 + Math.sin(timeSec * 22) * 0.15) *
        (1 + w.boostBlend * 0.25);
      g.fillStyle(0x000000, isDropped ? 0.5 : 0.42);
      g.fillEllipse(Math.round(bx), Math.round(w.groundY), isDropped ? 13 : 11, isDropped ? 3.8 : 3.4);
      if (isDaggerForm) {
        g.fillStyle(0xef4444, (isDropped ? 0.16 : 0.18) * glowPulse);
        g.fillEllipse(Math.round(bx), Math.round(w.groundY), 24 * pulse, 6.2 * pulse);
        g.lineStyle(1, 0xff4d6d, (isDropped ? 0.68 : 0.78) * glowPulse);
        g.strokeEllipse(Math.round(bx), Math.round(w.groundY), 13 * pulse, 4.2 * pulse);
      }

      // Jejak cahaya merah 3 lapis di belakang belati teleport
      const boostWidth = 1 + w.boostBlend * 0.4;
      if (isDaggerForm && !isDropped && w.trail.length >= 2) {
        for (let i = 1; i < w.trail.length; i += 1) {
          const p0 = w.trail[i - 1];
          const p1 = w.trail[i];
          const frac = i / (w.trail.length - 1);
          g.lineStyle(5.2 * frac * boostWidth, 0xdc2626, 0.2 * frac * glowPulse);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.strokePath();
          g.lineStyle(2.4 * frac * boostWidth, 0xff3b5c, 0.58 * frac * glowPulse);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.strokePath();
          g.lineStyle(0.95 * frac * boostWidth, 0xffe4e6, 0.9 * frac);
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.strokePath();
        }
      }

      // Halo cahaya merah lembut di sekitar belati (nonaktif untuk pisau biasa)
      const ang = Number.isFinite(w.ang) ? w.ang : Math.atan2(w.uy, w.ux);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const pt = (lx, ly) => ({
        x: bx + lx * cos - ly * sin,
        y: by + lx * sin + ly * cos,
      });

      if (isDaggerForm) {
        g.fillStyle(0xdc2626, 0.2 * glowPulse);
        g.fillCircle(bx, by, 9.5 * pulse);
        g.fillStyle(0xff2e4c, 0.24 * glowPulse);
        g.fillCircle(bx + cos * 1.2, by + sin * 1.2, 5.8 * pulse);
      }

      // Kilatan garis inti merah di sepanjang alur bilah & ujung belati
      const hasTex = this.ensureHumanTeleportWeaponSprites();
      if (hasTex && this.humanTeleportWeaponSprite) {
        const displayScale = 16 / 256;
        const flipY = cos < 0;
        if (this.humanTeleportWeaponGlow) {
          if (isDaggerForm) {
            const glowScale = displayScale * (1.02 + Math.sin(timeSec * 24) * 0.06);
            this.humanTeleportWeaponGlow.setPosition(bx, by);
            this.humanTeleportWeaponGlow.setRotation(ang);
            this.humanTeleportWeaponGlow.setFlipY(flipY);
            this.humanTeleportWeaponGlow.setScale(glowScale);
            this.humanTeleportWeaponGlow.setAlpha(0.86 * glowPulse);
            this.humanTeleportWeaponGlow.setDepth(baseDepth + 0.0003);
            this.humanTeleportWeaponGlow.setVisible(true);
          } else {
            this.humanTeleportWeaponGlow.setVisible(false);
          }
        }

        this.humanTeleportWeaponSprite.setPosition(bx, by);
        this.humanTeleportWeaponSprite.setRotation(ang);
        this.humanTeleportWeaponSprite.setFlipY(flipY);
        this.humanTeleportWeaponSprite.setScale(displayScale);
        this.humanTeleportWeaponSprite.setAlpha(1);
        this.humanTeleportWeaponSprite.setDepth(baseDepth + 0.0004);
        this.humanTeleportWeaponSprite.setVisible(true);

        // Kilau inti merah-putih tipis di alur tengah bilah (hanya belati)
        if (isDaggerForm) {
          const coreA = pt(0.5, 0);
          const coreB = pt(5.3, 0);
          g.lineStyle(1.7, 0xff2e4c, 0.45 * glowPulse);
          g.beginPath();
          g.moveTo(coreA.x, coreA.y);
          g.lineTo(coreB.x, coreB.y);
          g.strokePath();
        }
      } else {
        // Fallback garis bilah merah sementara PNG selesai dimuat
        const tip = pt(8.5, 0);
        const bTop = pt(0.5, -2.5);
        const bBot = pt(0.5, 2.5);
        const base = pt(-1.2, 0);
        const hEnd = pt(-6.5, 0);
        g.lineStyle(2.6, 0x111318, 0.95);
        g.beginPath();
        g.moveTo(base.x, base.y);
        g.lineTo(hEnd.x, hEnd.y);
        g.strokePath();
        g.fillStyle(0xe2e8f0, 1);
        g.lineStyle(1, 0x111318, 0.95);
        g.beginPath();
        g.moveTo(tip.x, tip.y);
        g.lineTo(bTop.x, bTop.y);
        g.lineTo(base.x, base.y);
        g.lineTo(bBot.x, bBot.y);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
    },

    canUseTeleport() {
      if (appState.form === 'knight') return true;
      if (appState.weapon !== 'knife' || this.isDrinking) return false;
      return Boolean(appState.humanTeleportUnlocked || (appState.devMode && (appState.devUnlimitedResources || appState.devAlwaysDagger)) || this.inTrainingArena);
    },

    isPlayerBusyForTeleportRecharge() {
      const moveInput = Boolean(
        appState.keyLeft ||
          appState.keyRight ||
          appState.keyUp ||
          appState.keyDown ||
          appState.touchLeft ||
          appState.touchRight ||
          appState.keyJump ||
          appState.touchJump ||
          appState.keyShoot ||
          appState.touchShoot ||
          this.pointerShootHeld,
      );
      const speedX =
        this.player && this.player.body ? Math.abs(this.player.body.velocity.x || 0) : 0;
      const speedY = Math.abs(this.playerVy || 0);
      const isMoving =
        moveInput ||
        speedX > 6 ||
        speedY > 6 ||
        (this.playerJumpZ || 0) > 0.5 ||
        Boolean(this.isDashing);
      const isAttacking = Boolean(
        this.isPunching ||
          this.isHumanThrowing ||
          this.humanKnifePhase === 'slashing' ||
          (this.shootAnimTimer || 0) > 0 ||
          this.isTeleporting ||
          this.isTeleportAiming ||
          this.humanTeleportWeaponActive ||
          this.pendingHumanTeleportThrow,
      );
      return isMoving || isAttacking;
    },

    updateHumanTeleportCharges(dt) {
      if (!(dt > 0)) return;
      const maxCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
      const chargeCd = C.HUMAN_TELEPORT_CHARGE_COOLDOWN || 3.0;
      if (!Number.isFinite(this.humanTeleportCharges)) {
        this.humanTeleportCharges = maxCharges;
      }
      if (this.humanTeleportEmptyCooldown > 0) {
        this.humanTeleportChargeWaiting = false;
        this.humanTeleportEmptyCooldown = Math.max(0, this.humanTeleportEmptyCooldown - dt);
        if (this.humanTeleportEmptyCooldown === 0) {
          // Teleport pertama pulih setelah 15 detik, selanjutnya 3 detik per bar
          this.humanTeleportCharges = 1;
          this.humanTeleportChargeTimer = chargeCd;
          this.humanTeleportChargeWaiting = this.isPlayerBusyForTeleportRecharge();
          if (this.showNotice && appState.form !== 'knight' && appState.weapon === 'knife') {
            this.showNotice(`Belati Teleport siap (1/${maxCharges})`);
          }
        }
        return;
      }
      if (this.humanTeleportCharges < maxCharges) {
        const isBusy = this.isPlayerBusyForTeleportRecharge();
        this.humanTeleportChargeWaiting = isBusy;
        if (isBusy) {
          // Batal/reset timer 2 detik jika player bergerak atau menyerang
          this.humanTeleportChargeTimer = chargeCd;
          return;
        }
        if (this.humanTeleportChargeTimer <= 0) {
          this.humanTeleportChargeTimer = chargeCd;
        }
        this.humanTeleportChargeTimer -= dt;
        if (this.humanTeleportChargeTimer <= 0) {
          this.humanTeleportCharges = Math.min(maxCharges, this.humanTeleportCharges + 1);
          this.humanTeleportChargeTimer =
            this.humanTeleportCharges < maxCharges
              ? chargeCd + this.humanTeleportChargeTimer
              : 0;
          if (this.humanTeleportCharges < maxCharges && this.humanTeleportChargeTimer <= 0) {
            this.humanTeleportChargeTimer = chargeCd;
          }
        }
      } else {
        this.humanTeleportChargeWaiting = false;
        this.humanTeleportChargeTimer = 0;
      }
    },

    consumeHumanTeleportCharge() {
      const maxCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
      if ((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena) {
        this.humanTeleportCharges = maxCharges;
        this.humanTeleportChargeTimer = 0;
        this.humanTeleportChargeWaiting = false;
        this.humanTeleportEmptyCooldown = 0;
        return;
      }
      if (!Number.isFinite(this.humanTeleportCharges)) {
        this.humanTeleportCharges = maxCharges;
      }
      this.humanTeleportCharges = Math.max(0, this.humanTeleportCharges - 1);
      if (this.humanTeleportCharges <= 0) {
        this.humanTeleportCharges = 0;
        this.humanTeleportChargeTimer = 0;
        this.humanTeleportChargeWaiting = false;
        this.humanTeleportEmptyCooldown = C.HUMAN_TELEPORT_EMPTY_COOLDOWN || 15.0;
        if (this.onHumanTeleportDepleted) {
          this.onHumanTeleportDepleted();
        }
      } else {
        this.humanTeleportChargeTimer = C.HUMAN_TELEPORT_CHARGE_COOLDOWN || 3.0;
        this.humanTeleportChargeWaiting = true;
      }
    },

    ensureHumanDashRedLightTexture() {
      const key = 'human_dash_red_light';
      if (this.textures.exists(key)) return true;
      if (!this.textures.exists('human_dash')) return false;
      const srcTex = this.textures.get('human_dash');
      const srcImg = srcTex && srcTex.getSourceImage ? srcTex.getSourceImage() : null;
      if (!srcImg || !srcImg.width || !srcImg.height) return false;

      const fw = (PG.sprites && PG.sprites.HUMAN_DASH_FRAME_W) || 96;
      const fh = (PG.sprites && PG.sprites.HUMAN_DASH_FRAME_H) || 100;
      const totalW = srcImg.width;
      const totalH = srcImg.height;
      const frameCount = Math.max(1, Math.floor(totalW / fw));

      const tmp = document.createElement('canvas');
      tmp.width = totalW;
      tmp.height = totalH;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(srcImg, 0, 0);
      const imgData = tctx.getImageData(0, 0, totalW, totalH);
      const d = imgData.data;

      // Ubah skin menjadi cahaya merah berkilau sambil mempertahankan detail kontras siluet
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a <= 85) {
          d[i + 3] = 0;
          continue;
        }
        const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
        d[i] = Math.min(255, Math.round(205 + lum * 50));
        d[i + 1] = Math.min(255, Math.round(12 + Math.pow(lum, 1.4) * 98));
        d[i + 2] = Math.min(255, Math.round(28 + Math.pow(lum, 1.6) * 92));
        d[i + 3] = Math.min(255, Math.round(a * 0.96));
      }
      tctx.putImageData(imgData, 0, 0);

      const out = document.createElement('canvas');
      out.width = totalW;
      out.height = totalH;
      const octx = out.getContext('2d');
      octx.clearRect(0, 0, totalW, totalH);

      // Gambar tiap frame terklip dengan aura merah lembut + mata merah menyala tajam
      const eyesByFrame = [
        [
          [64, 29],
          [74, 28],
        ],
        [
          [70, 27],
          [79, 26],
        ],
        [
          [70, 27],
          [79, 26],
        ],
        [
          [72, 25],
          [81, 24],
        ],
      ];

      for (let f = 0; f < frameCount; f += 1) {
        const fx = f * fw;
        octx.save();
        octx.beginPath();
        octx.rect(fx, 0, fw, fh);
        octx.clip();
        octx.shadowColor = 'rgba(255, 24, 52, 0.88)';
        octx.shadowBlur = 5;
        octx.drawImage(tmp, fx, 0, fw, fh, fx, 0, fw, fh);
        octx.shadowBlur = 0;
        octx.drawImage(tmp, fx, 0, fw, fh, fx, 0, fw, fh);

        const eyes = eyesByFrame[f];
        if (eyes) {
          for (let e = 0; e < eyes.length; e += 1) {
            const ex = fx + eyes[e][0];
            const ey = eyes[e][1];
            // Aura mata merah lembut + inti putih-merah menyala + kilau lancip tipis
            const grad = octx.createRadialGradient(ex, ey, 0.4, ex, ey, 5.2);
            grad.addColorStop(0, 'rgba(255, 242, 244, 0.98)');
            grad.addColorStop(0.32, 'rgba(255, 42, 68, 0.92)');
            grad.addColorStop(0.68, 'rgba(220, 24, 48, 0.42)');
            grad.addColorStop(1, 'rgba(220, 24, 48, 0)');
            octx.fillStyle = grad;
            octx.beginPath();
            octx.ellipse(ex, ey, 5.2, 3.3, 0, 0, Math.PI * 2);
            octx.fill();

            // Kilau mata lancip horizontal (organik, bukan kotak)
            octx.fillStyle = 'rgba(255, 245, 247, 0.96)';
            octx.beginPath();
            octx.moveTo(ex - 4.4, ey);
            octx.lineTo(ex, ey - 1.05);
            octx.lineTo(ex + 4.4, ey);
            octx.lineTo(ex, ey + 1.05);
            octx.closePath();
            octx.fill();

            octx.fillStyle = '#fff5f7';
            octx.beginPath();
            octx.ellipse(ex, ey, 1.35, 0.95, 0, 0, Math.PI * 2);
            octx.fill();
          }
        }
        octx.restore();
      }

      this.textures.addSpriteSheet(key, out, {
        frameWidth: fw,
        frameHeight: fh,
      });
      return true;
    },

    ensureHumanTeleportSprites() {
      const S = PG.sprites || {};
      const scale = S.HUMAN_BASE_SCALE || 0.4;
      const hasRedLight = this.ensureHumanDashRedLightTexture();
      const baseTex = hasRedLight
        ? 'human_dash_red_light'
        : this.textures.exists('human_dash')
          ? 'human_dash'
          : this.textures.exists('human_idle')
            ? 'human_idle'
            : null;
      if (baseTex && !this.humanTeleportOutSprite) {
        this.humanTeleportOutSprite = this.add.sprite(this.player.x, this.player.y, baseTex, 0);
        this.humanTeleportOutSprite.setOrigin(0.5, 1);
        this.humanTeleportOutSprite.setScale(scale);
        if (!hasRedLight) this.humanTeleportOutSprite.setTint(0xff4d6d);
        this.humanTeleportOutSprite.setVisible(false);
      }
      if (baseTex && !this.humanTeleportInSprite) {
        this.humanTeleportInSprite = this.add.sprite(this.player.x, this.player.y, baseTex, 0);
        this.humanTeleportInSprite.setOrigin(0.5, 1);
        this.humanTeleportInSprite.setScale(scale);
        if (!hasRedLight) this.humanTeleportInSprite.setTint(0xff4d6d);
        this.humanTeleportInSprite.setVisible(false);
      }
      if (baseTex && !this.humanTeleportDashSprite) {
        this.humanTeleportDashSprite = this.add.sprite(this.player.x, this.player.y, baseTex, hasRedLight || baseTex === 'human_dash' ? 2 : 0);
        this.humanTeleportDashSprite.setOrigin(0.5, 1);
        this.humanTeleportDashSprite.setScale(scale);
        if (!hasRedLight) this.humanTeleportDashSprite.setTint(0xff4d6d);
        this.humanTeleportDashSprite.setVisible(false);
      }
      const strikeTex = this.textures.exists('human_punch')
        ? 'human_punch'
        : this.textures.exists('human_knife')
          ? 'human_knife'
          : baseTex;
      if (strikeTex && !this.humanTeleportStrikeSprite) {
        this.humanTeleportStrikeSprite = this.add.sprite(this.player.x, this.player.y, strikeTex, 0);
        this.humanTeleportStrikeSprite.setOrigin(0.5, 1);
        this.humanTeleportStrikeSprite.setScale(scale);
        this.humanTeleportStrikeSprite.setTint(0xff4d6d);
        this.humanTeleportStrikeSprite.setVisible(false);
      }
      return Boolean(this.humanTeleportOutSprite && this.humanTeleportInSprite);
    },

    startKnightTeleportAim(pointer) {
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        !this.canUseTeleport()
      ) {
        return false;
      }
      if (appState.form === 'knight' && (!this.knightTeleportOutSprite || !this.knightTeleportInSprite)) {
        return false;
      }
      this.isTeleportAiming = true;
      this.teleportAimPointer = pointer || null;
      this.updateKnightTeleportAim(this.time.now / 1000, pointer);
      return true;
    },

    cancelKnightTeleportAim() {
      this.isTeleportAiming = false;
      this.teleportAimPointer = null;
      this.teleportAimSurfaceBlend = 0;
      this.teleportAimLastTime = null;
      if (this.teleportAimGfx) this.teleportAimGfx.clear();
      if (!this.isPistolAiming && this.pistolAimOverlay) {
        this.pistolAimOverlay.svg.setAttribute('hidden', '');
        this.pistolAimOverlay.svg.style.display = 'none';
        this.pistolAimOverlay.img.hidden = true;
        this.pistolAimOverlay.img.classList.remove('is-teleport');
        this.pistolAimOverlay.stage.classList.remove('is-pistol-aiming');
      }
    },

    getPistolMuzzlePos() {
      const S = PG.sprites || {};
      if (this.humanPistolWalkSprite && this.humanPistolWalkSprite.visible) {
        const scX = Math.abs(this.humanPistolWalkSprite.scaleX || S.HUMAN_PISTOL_SCALE || 0.42);
        const scY = Math.abs(this.humanPistolWalkSprite.scaleY || S.HUMAN_PISTOL_SCALE || 0.42);
        return {
          x: this.humanPistolWalkSprite.x + this.facing * (30.5 * scX),
          y: this.humanPistolWalkSprite.y - 62.0 * scY,
        };
      }
      if (this.humanPistolCarrySprite && this.humanPistolCarrySprite.visible) {
        const scX = Math.abs(this.humanPistolCarrySprite.scaleX || S.HUMAN_BASE_SCALE || 0.4);
        const scY = Math.abs(this.humanPistolCarrySprite.scaleY || S.HUMAN_BASE_SCALE || 0.4);
        return {
          x: this.humanPistolCarrySprite.x + this.facing * (31.5 * scX),
          y: this.humanPistolCarrySprite.y - 63.0 * scY,
        };
      }
      if (this.humanPistolSprite && this.humanPistolSprite.visible) {
        const scX = Math.abs(this.humanPistolSprite.scaleX || S.HUMAN_PISTOL_SCALE || 0.42);
        const scY = Math.abs(this.humanPistolSprite.scaleY || S.HUMAN_PISTOL_SCALE || 0.42);
        return {
          x: this.humanPistolSprite.x + this.facing * (27.5 * scX),
          y: this.humanPistolSprite.y - 62.0 * scY,
        };
      }
      const onGround = this.playerJumpZ <= 0.5;
      return {
        x: this.player.x + this.facing * (onGround ? 13.2 : 12.8),
        y: this.player.y - (onGround ? 26.0 : 25.2),
      };
    },

    isPointInBox(x, y, box) {
      return Boolean(box && x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY);
    },

    doesSegmentHitBox(x0, y0, x1, y1, box) {
      if (!box) return false;
      const dx = x1 - x0;
      const dy = y1 - y0;
      let tMin = 0;
      let tMax = 1;
      if (Math.abs(dx) < 1e-6) {
        if (x0 < box.minX || x0 > box.maxX) return false;
      } else {
        const inv = 1 / dx;
        let t1 = (box.minX - x0) * inv;
        let t2 = (box.maxX - x0) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) return false;
      }
      if (Math.abs(dy) < 1e-6) {
        if (y0 < box.minY || y0 > box.maxY) return false;
      } else {
        const inv = 1 / dy;
        let t1 = (box.minY - y0) * inv;
        let t2 = (box.maxY - y0) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) return false;
      }
      return tMax >= tMin;
    },

    evaluateAimedBulletHit(bullet, targetKey, boxes) {
      const prevX = bullet.getData('prevX') ?? bullet.x;
      const prevY = bullet.getData('prevY') ?? bullet.y;
      const bx = bullet.x;
      const by = bullet.y;
      const inHead =
        this.isPointInBox(bx, by, boxes.head) ||
        this.doesSegmentHitBox(prevX, prevY, bx, by, boxes.head);
      if (inHead) {
        return { hit: true, isHeadshot: true };
      }
      const inBody =
        this.isPointInBox(bx, by, boxes.body) ||
        this.doesSegmentHitBox(prevX, prevY, bx, by, boxes.body);
      if (!inBody) {
        return { hit: false, isHeadshot: false };
      }
      const isLockedHead = bullet.getData('headshotTarget') === targetKey;
      if (!isLockedHead) {
        return { hit: true, isHeadshot: false };
      }
      const vx = bullet.body ? bullet.body.velocity.x : 0;
      const vy = bullet.body ? bullet.body.velocity.y : 0;
      if (vy < 0 && by > boxes.head.maxY) {
        const tClimb = (boxes.head.maxY - by) / vy;
        const xAtHead = bx + vx * tClimb;
        if (xAtHead >= boxes.head.minX && xAtHead <= boxes.head.maxX) {
          return { hit: false, isHeadshot: false };
        }
      }
      return { hit: true, isHeadshot: true };
    },

    intersectRayBox(x0, y0, x1, y1, box) {
      if (!box) return null;
      const dx = x1 - x0;
      const dy = y1 - y0;
      let tMin = -Infinity;
      let tMax = Infinity;
      if (Math.abs(dx) < 1e-6) {
        if (x0 < box.minX || x0 > box.maxX) return null;
      } else {
        const inv = 1 / dx;
        let t1 = (box.minX - x0) * inv;
        let t2 = (box.maxX - x0) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) return null;
      }
      if (Math.abs(dy) < 1e-6) {
        if (y0 < box.minY || y0 > box.maxY) return null;
      } else {
        const inv = 1 / dy;
        let t1 = (box.minY - y0) * inv;
        let t2 = (box.maxY - y0) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) return null;
      }
      if (tMin <= 0) return null;
      // Batasi maksimal di tengah garis potong objek (bukan tepi depan maupun belakang)
      const tMid = (tMin + tMax) * 0.5;
      if (tMid <= 0 || tMid > 1) return null;
      return tMid;
    },

    clampPistolAimToObjects(mx, my, rawX, rawY) {
      let bestT = null;
      const testBox = (box) => {
        const t = this.intersectRayBox(mx, my, rawX, rawY, box);
        if (t !== null && (bestT === null || t < bestT)) {
          bestT = t;
        }
      };

      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
        testBox(this.getEnemyHitBoxes('monster', this.monsterSprite).body);
      }
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') continue;
          testBox(this.getEnemyHitBoxes('extraMonster', m.sprite).body);
        }
      }
      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        testBox(this.getEnemyHitBoxes('lorongMonster', this.lorongMonsterSprite).body);
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
          testBox(this.getEnemyHitBoxes('lorongMonster', m.sprite).body);
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e || !e.sprite || !e.sprite.visible || e.state === 'death') continue;
          testBox(this.getEnemyHitBoxes('begal', e).body);
        }
      }
      if (
        this.motorcyclePhase === 'confrontation' &&
        this.motorcycleSprite &&
        this.motorcycleSprite.visible
      ) {
        const sx = this.motorcycleSprite.x;
        const sy = this.motorcycleY;
        testBox({ minX: sx - 18, maxX: sx + 18, minY: sy - 42, maxY: sy + 2 });
      }
      if (this.burningTireSprite && this.burningTireSprite.visible) {
        const sx = this.burningTireSprite.x;
        const sy = this.burningTireSprite.y;
        testBox({ minX: sx - 12, maxX: sx + 12, minY: sy - 18, maxY: sy + 2 });
      }

      if (bestT === null) {
        return { x: rawX, y: rawY };
      }
      const dx = rawX - mx;
      const dy = rawY - my;
      return {
        x: mx + dx * bestT,
        y: my + dy * bestT,
      };
    },

    getEnemyHitBoxes(kind, enemy) {
      if (kind === 'lorongMonster') {
        const sx = Number.isFinite(this.lorongMonsterX) ? this.lorongMonsterX : enemy.x;
        const sy = Number.isFinite(this.lorongMonsterY) ? this.lorongMonsterY : enemy.y;
        return {
          body: { minX: sx - 16, maxX: sx + 16, minY: sy - 54, maxY: sy + 4 },
          head: { minX: sx - 11, maxX: sx + 11, minY: sy - 55, maxY: sy - 38 },
        };
      }
      if (kind === 'begal') {
        const sx = enemy.sprite.x;
        const sy = enemy.sprite.y;
        const h = (enemy.frameH || 152) * (enemy.baseScale || 0.285);
        return {
          body: { minX: sx - 16, maxX: sx + 16, minY: sy - h - 2, maxY: sy + 4 },
          head: { minX: sx - 12, maxX: sx + 12, minY: sy - h - 3, maxY: sy - h * 0.68 },
        };
      }
      const sx = enemy.x;
      const sy = enemy.y;
      const dir = enemy.flipX ? -1 : 1;
      const xRange = (minDx, maxDx) => (
        dir === 1
          ? { minX: sx + minDx, maxX: sx + maxDx }
          : { minX: sx - maxDx, maxX: sx - minDx }
      );
      const frameIdx = Number(enemy.frame && enemy.frame.name);
      let bodyX;
      let headX;
      let bodyMinY;
      let headMinY;
      let headMaxY;
      if (frameIdx === 17) {
        bodyX = xRange(-24, 24);
        headX = xRange(2, 22);
        bodyMinY = sy - 54;
        headMinY = sy - 54;
        headMaxY = sy - 36;
      } else if (frameIdx === 18 || frameIdx === 19) {
        bodyX = xRange(-24, 24);
        headX = xRange(-10, 12);
        bodyMinY = sy - 56;
        headMinY = sy - 56;
        headMaxY = sy - 37;
      } else {
        bodyX = xRange(-26, 34);
        headX = xRange(13, 34);
        bodyMinY = sy - 49;
        headMinY = sy - 39;
        headMaxY = sy - 18;
      }
      return {
        body: { minX: bodyX.minX, maxX: bodyX.maxX, minY: bodyMinY, maxY: sy + 4 },
        head: { minX: headX.minX, maxX: headX.maxX, minY: headMinY, maxY: headMaxY },
      };
    },

    getPistolAimHit(aimX, aimY) {
      let best = null;
      const consider = (key, spriteY, boxes) => {
        const inHead = this.isPointInBox(aimX, aimY, boxes.head);
        const inBody = this.isPointInBox(aimX, aimY, boxes.body);
        if (!inHead && !inBody) return;
        const candidate = { key, isHeadshot: inHead, depthY: spriteY, boxes };
        if (!best) {
          best = candidate;
          return;
        }
        // Prioritaskan headshot; jika sama, pilih musuh yang paling depan (depthY terbesar)
        if (candidate.isHeadshot && !best.isHeadshot) {
          best = candidate;
        } else if (candidate.isHeadshot === best.isHeadshot && candidate.depthY > best.depthY) {
          best = candidate;
        }
      };

      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
        consider('monster', this.monsterSprite.y, this.getEnemyHitBoxes('monster', this.monsterSprite));
      }
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') continue;
          consider(m, m.sprite.y, this.getEnemyHitBoxes('extraMonster', m.sprite));
        }
      }
      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        consider(
          'lorong-monster',
          this.lorongMonsterY,
          this.getEnemyHitBoxes('lorongMonster', this.lorongMonsterSprite),
        );
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
          consider(m, m.y, this.getEnemyHitBoxes('lorongMonster', m.sprite));
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e || !e.sprite || !e.sprite.visible || e.state === 'death') continue;
          consider(e, e.sprite.y, this.getEnemyHitBoxes('begal', e));
        }
      }
      return best;
    },

    canUsePistolAim() {
      return Boolean(
        this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          this.transformTimer <= 0 &&
          !this.isBlocking &&
          !this.isDashing &&
          appState.form !== 'knight' &&
          appState.weapon === 'pistol' &&
          this.humanPistolPhase !== 'holstering',
      );
    },

    startPistolAim(pointer) {
      if (!this.canUsePistolAim()) return false;
      this.isPistolAiming = true;
      this.pistolAimPointer = pointer || null;
      this.updatePistolAim(this.time.now / 1000, pointer);
      return true;
    },

    ensurePistolAimOverlay() {
      if (
        this.pistolAimOverlay &&
        this.pistolAimOverlay.svg.isConnected &&
        this.pistolAimOverlay.img.isConnected
      ) {
        return this.pistolAimOverlay;
      }
      const stage = document.getElementById('game-stage');
      if (!stage) return null;
      const NS = 'http://www.w3.org/2000/svg';
      const el = (tag, attrs) => {
        const node = document.createElementNS(NS, tag);
        if (attrs) {
          Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
        }
        return node;
      };
      const svg = el('svg', {
        class: 'pistol-aim-overlay',
        'aria-hidden': 'true',
      });
      svg.setAttribute('hidden', '');
      svg.style.display = 'none';
      const laserHalo = el('line', { 'stroke-width': 8, 'stroke-linecap': 'round' });
      const laserGlow = el('line', { 'stroke-width': 3.6, 'stroke-linecap': 'round' });
      const laserCore = el('line', { 'stroke-width': 1.25, 'stroke-linecap': 'round' });
      svg.append(laserHalo, laserGlow, laserCore);

      const img = document.createElement('img');
      img.className = 'pistol-aim-img';
      img.src = 'assets/ui/crosshair.png?v=2';
      img.alt = '';
      img.draggable = false;
      img.hidden = true;

      stage.appendChild(svg);
      stage.appendChild(img);
      this.pistolAimOverlay = {
        stage,
        svg,
        img,
        laserHalo,
        laserGlow,
        laserCore,
      };
      return this.pistolAimOverlay;
    },

    cancelPistolAim() {
      this.isPistolAiming = false;
      this.pistolAimPointer = null;
      this.pistolAimTarget = null;
      if (this.pistolAimOverlay) {
        this.pistolAimOverlay.svg.setAttribute('hidden', '');
        this.pistolAimOverlay.svg.style.display = 'none';
        this.pistolAimOverlay.img.hidden = true;
        this.pistolAimOverlay.stage.classList.remove('is-pistol-aiming');
      }
    },

    updatePistolAim(timeSec, pointerOverride) {
      if (!this.isPistolAiming) {
        if (this.pistolAimOverlay) {
          this.pistolAimOverlay.svg.setAttribute('hidden', '');
          this.pistolAimOverlay.svg.style.display = 'none';
          this.pistolAimOverlay.img.hidden = true;
          this.pistolAimOverlay.stage.classList.remove('is-pistol-aiming');
        }
        return;
      }
      if (!this.canUsePistolAim()) {
        this.cancelPistolAim();
        return;
      }

      const pointer = pointerOverride || this.pistolAimPointer || (this.input && this.input.activePointer);
      if (pointer && typeof pointer.rightButtonDown === 'function' && !pointer.rightButtonDown()) {
        this.cancelPistolAim();
        return;
      }

      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      if (pointer) {
        if (pointer.updateWorldPoint && this.cameras && this.cameras.main) {
          pointer.updateWorldPoint(this.cameras.main);
        }
        this.pistolAimRawX = Phaser.Math.Clamp(pointer.worldX, viewLeft + 6, viewRight - 6);
        this.pistolAimRawY = Phaser.Math.Clamp(pointer.worldY, 8, C.BASE_HEIGHT - 6);
      }
      const rawX = Number.isFinite(this.pistolAimRawX) ? this.pistolAimRawX : this.pistolAimX;
      const rawY = Number.isFinite(this.pistolAimRawY) ? this.pistolAimRawY : this.pistolAimY;
      this.facing = rawX < this.player.x ? -1 : 1;

      const muzzle = this.getPistolMuzzlePos();
      const clampedAim = this.clampPistolAimToObjects(muzzle.x, muzzle.y, rawX, rawY);
      this.pistolAimX = clampedAim.x;
      this.pistolAimY = clampedAim.y;

      const target = this.getPistolAimHit(this.pistolAimX, this.pistolAimY);
      this.pistolAimTarget = target;
      const isHead = Boolean(target && target.isHeadshot);
      const isBody = Boolean(target && !target.isHeadshot);

      const ov = this.ensurePistolAimOverlay();
      const cam = this.cameras && this.cameras.main;
      const canvas = this.game && this.game.canvas;
      if (!ov || !cam || !canvas) return;

      const stageRect = ov.stage.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const wv = cam.worldView;
      if (!wv || wv.width <= 0 || wv.height <= 0 || canvasRect.width <= 0 || canvasRect.height <= 0) return;

      const scaleX = canvasRect.width / wv.width;
      const scaleY = canvasRect.height / wv.height;
      const offX = canvasRect.left - stageRect.left;
      const offY = canvasRect.top - stageRect.top;
      const toScreenX = (wx) => offX + (wx - wv.x) * scaleX;
      const toScreenY = (wy) => offY + (wy - wv.y) * scaleY;

      const mx = toScreenX(muzzle.x);
      const my = toScreenY(muzzle.y);
      const ax = toScreenX(this.pistolAimX);
      const ay = toScreenY(this.pistolAimY);

      const hasAmmo = Boolean((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena || appState.ammo > 0);
      const baseAlpha = hasAmmo ? 0.95 : 0.42;
      const fireMax = C.FIRE_COOLDOWN || 0.16;
      const recoil = this.fireCooldown > 0 ? Math.min(1, this.fireCooldown / fireMax) : 0;
      const pulse = Math.sin(timeSec * (isHead ? 16 : 6));
      const color = isHead ? '#ff3b30' : isBody ? '#fbbf24' : '#22d3ee';
      const coreColor = isHead ? '#ffb4ae' : isBody ? '#fef08a' : '#cffafe';
      const imgScale = (isHead ? 0.96 + pulse * 0.05 : isBody ? 0.98 : 1) + recoil * 0.22;
      const outer = 22 * imgScale;

      ov.svg.removeAttribute('hidden');
      ov.svg.style.display = 'block';
      ov.img.hidden = false;
      ov.stage.classList.add('is-pistol-aiming');

      // Laser neon berlapis glow dari ujung laras ke tepi crosshair
      const dx = ax - mx;
      const dy = ay - my;
      const dist = Math.hypot(dx, dy);
      if (dist > outer + 3) {
        const ux = dx / dist;
        const uy = dy / dist;
        const x1 = (mx + ux * 0.5).toFixed(2);
        const y1 = (my + uy * 0.5).toFixed(2);
        const x2 = (ax - ux * (outer + 1)).toFixed(2);
        const y2 = (ay - uy * (outer + 1)).toFixed(2);
        const glowPulse = isHead ? 1 + pulse * 0.14 : 1;
        const haloAlpha = Math.min(1, baseAlpha * (isHead ? 0.22 : isBody ? 0.16 : 0.13) * glowPulse);
        const midAlpha = Math.min(1, baseAlpha * (isHead ? 0.48 : isBody ? 0.34 : 0.28) * glowPulse);
        const coreAlpha = Math.min(1, baseAlpha * (isHead ? 0.92 : isBody ? 0.78 : 0.72));

        ov.laserHalo.setAttribute('x1', x1);
        ov.laserHalo.setAttribute('y1', y1);
        ov.laserHalo.setAttribute('x2', x2);
        ov.laserHalo.setAttribute('y2', y2);
        ov.laserHalo.setAttribute('stroke', color);
        ov.laserHalo.setAttribute('stroke-opacity', haloAlpha.toFixed(3));
        ov.laserGlow.setAttribute('x1', x1);
        ov.laserGlow.setAttribute('y1', y1);
        ov.laserGlow.setAttribute('x2', x2);
        ov.laserGlow.setAttribute('y2', y2);
        ov.laserGlow.setAttribute('stroke', color);
        ov.laserGlow.setAttribute('stroke-opacity', midAlpha.toFixed(3));
        ov.laserCore.setAttribute('x1', x1);
        ov.laserCore.setAttribute('y1', y1);
        ov.laserCore.setAttribute('x2', x2);
        ov.laserCore.setAttribute('y2', y2);
        ov.laserCore.setAttribute('stroke', coreColor);
        ov.laserCore.setAttribute('stroke-opacity', coreAlpha.toFixed(3));
        ov.laserHalo.style.display = '';
        ov.laserGlow.style.display = '';
        ov.laserCore.style.display = '';
      } else {
        ov.laserHalo.style.display = 'none';
        ov.laserGlow.style.display = 'none';
        ov.laserCore.style.display = 'none';
      }

      ov.img.style.left = `${ax.toFixed(2)}px`;
      ov.img.style.top = `${ay.toFixed(2)}px`;
      ov.img.style.transform = `translate(-50%, -50%) scale(${imgScale.toFixed(3)})`;
      ov.img.classList.toggle('is-head', isHead);
      ov.img.classList.toggle('is-body', isBody);
      ov.img.classList.remove('is-teleport');
      ov.img.classList.toggle('is-empty', !hasAmmo);
    },

    getNearestEnemyFacing(fromX, fromY, fallbackFacing) {
      let bestDist = Infinity;
      let bestDx = 0;

      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
        const dx = this.monsterSprite.x - fromX;
        const dy = this.monsterSprite.y - fromY;
        const dist = Math.hypot(dx, dy * 1.4);
        if (dist < bestDist) {
          bestDist = dist;
          bestDx = dx;
        }
      }

      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m.sprite || !m.sprite.visible || m.state === 'death') continue;
          const dx = m.sprite.x - fromX;
          const dy = m.sprite.y - fromY;
          const dist = Math.hypot(dx, dy * 1.4);
          if (dist < bestDist) {
            bestDist = dist;
            bestDx = dx;
          }
        }
      }

      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        const dx = this.lorongMonsterX - fromX;
        const dy = this.lorongMonsterY - fromY;
        const dist = Math.hypot(dx, dy * 1.4);
        if (dist < bestDist) {
          bestDist = dist;
          bestDx = dx;
        }
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
          const dx = m.x - fromX;
          const dy = m.y - fromY;
          const dist = Math.hypot(dx, dy * 1.4);
          if (dist < bestDist) {
            bestDist = dist;
            bestDx = dx;
          }
        }
      }

      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e.sprite || !e.sprite.visible || e.state === 'death') continue;
          const dx = e.sprite.x - fromX;
          const dy = e.sprite.y - fromY;
          const dist = Math.hypot(dx, dy * 1.4);
          if (dist < bestDist) {
            bestDist = dist;
            bestDx = dx;
          }
        }
      }

      if (bestDist < Infinity && Math.abs(bestDx) > 0.5) {
        return bestDx < 0 ? -1 : 1;
      }
      return fallbackFacing;
    },

    updateKnightTeleportAim(timeSec, pointerOverride) {
      if (!this.isTeleportAiming) {
        if (this.teleportAimGfx) this.teleportAimGfx.clear();
        if (!this.isPistolAiming && this.pistolAimOverlay) {
          this.pistolAimOverlay.svg.setAttribute('hidden', '');
          this.pistolAimOverlay.svg.style.display = 'none';
          this.pistolAimOverlay.img.hidden = true;
          this.pistolAimOverlay.img.classList.remove('is-teleport');
          this.pistolAimOverlay.stage.classList.remove('is-pistol-aiming');
        }
        return;
      }
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        !this.canUseTeleport()
      ) {
        this.cancelKnightTeleportAim();
        return;
      }

      const isHumanDagger = appState.form !== 'knight';
      const pointer = pointerOverride || this.teleportAimPointer;
      const clampTarget = isHumanDagger
        ? (wx, wy) => this.clampHumanTeleportAimTarget(wx, wy)
        : (wx, wy) => this.clampKnightTeleportTarget(wx, wy);
      if (pointer) {
        if (pointer.updateWorldPoint && this.cameras && this.cameras.main) {
          pointer.updateWorldPoint(this.cameras.main);
        }
        const clamped = clampTarget(pointer.worldX, pointer.worldY);
        this.teleportAimX = clamped.x;
        this.teleportAimY = clamped.y;
      } else {
        const clamped = clampTarget(this.teleportAimX, this.teleportAimY);
        this.teleportAimX = clamped.x;
        this.teleportAimY = clamped.y;
      }

      // Wujud manusia: indikator bidik bebas gaya pistol berwarna merah (laser + crosshair)
      if (isHumanDagger) {
        if (this.teleportAimGfx) this.teleportAimGfx.clear();
        const tx = this.teleportAimX;
        const ty = this.teleportAimY;
        this.facing = tx < this.player.x ? -1 : tx > this.player.x ? 1 : this.facing;
        const origin = this.getHumanTeleportOriginPos();
        const wdx = tx - origin.x;
        const wdy = ty - origin.y;
        const dist = Math.hypot(wdx, wdy);

        const ov = this.ensurePistolAimOverlay();
        const cam = this.cameras && this.cameras.main;
        const canvas = this.game && this.game.canvas;
        if (!ov || !cam || !canvas) return;

        const stageRect = ov.stage.getBoundingClientRect();
        const canvasRect = canvas.getBoundingClientRect();
        const wv = cam.worldView;
        if (!wv || wv.width <= 0 || wv.height <= 0 || canvasRect.width <= 0 || canvasRect.height <= 0) return;

        const scaleX = canvasRect.width / wv.width;
        const scaleY = canvasRect.height / wv.height;
        const offX = canvasRect.left - stageRect.left;
        const offY = canvasRect.top - stageRect.top;
        const toScreenX = (wx) => offX + (wx - wv.x) * scaleX;
        const toScreenY = (wy) => offY + (wy - wv.y) * scaleY;

        const mx = toScreenX(origin.x);
        const my = toScreenY(origin.y);
        const ax = toScreenX(tx);
        const ay = toScreenY(ty);

        const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
        const isReady = (this.teleportCooldown <= 0 || Boolean(appState.devMode && appState.devUnlimitedResources)) && dist >= 6;
        const baseAlpha = isReady ? 0.95 : 0.42;
        const pulse = Math.sin(timeSec * (isReady ? 9 : 4));
        const color = isDaggerForm ? '#ff3b30' : '#22d3ee';
        const coreColor = isDaggerForm ? '#ffb4ae' : '#cffafe';
        const imgScale = 1 + pulse * (isReady ? 0.035 : 0.01);

        // Transisi 2.5D halus saat crosshair diarahkan ke permukaan jalan yang bisa diakses player
        const minRoadY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
        const maxRoadY = C.ROAD_MAX_Y;
        const onWalkableSurface = ty >= minRoadY && ty <= maxRoadY;
        const depthFrac = Phaser.Math.Clamp((ty - minRoadY) / Math.max(1, maxRoadY - minRoadY), 0, 1);
        const dtAim = Number.isFinite(this.teleportAimLastTime)
          ? Phaser.Math.Clamp(timeSec - this.teleportAimLastTime, 0, 0.05)
          : 0.016;
        this.teleportAimLastTime = timeSec;
        const targetBlend = onWalkableSurface ? 1 : 0;
        const prevBlend = Number.isFinite(this.teleportAimSurfaceBlend) ? this.teleportAimSurfaceBlend : 0;
        const blend = prevBlend + (targetBlend - prevBlend) * Math.min(1, dtAim * 18);
        this.teleportAimSurfaceBlend = Math.abs(targetBlend - blend) < 0.004 ? targetBlend : blend;

        const targetRotX = 72 - depthFrac * 10;
        const rotX = this.teleportAimSurfaceBlend * targetRotX;
        const perspScale = 1 + this.teleportAimSurfaceBlend * (0.14 + (depthFrac - 0.5) * 0.24);
        const finalScale = imgScale * perspScale;
        const rx = 22 * finalScale;
        const ry = rx * Math.max(0.28, Math.cos(Phaser.Math.DegToRad(rotX)));

        ov.svg.removeAttribute('hidden');
        ov.svg.style.display = 'block';
        ov.img.hidden = false;
        ov.stage.classList.add('is-pistol-aiming');

        const dx = ax - mx;
        const dy = ay - my;
        const sDist = Math.hypot(dx, dy);
        const ux = sDist > 0.001 ? dx / sDist : 1;
        const uy = sDist > 0.001 ? dy / sDist : 0;
        const edgeDist = (rx * ry) / Math.max(0.001, Math.hypot(rx * uy, ry * ux));
        if (sDist > edgeDist + 3) {
          const x1 = (mx + ux * 0.5).toFixed(2);
          const y1 = (my + uy * 0.5).toFixed(2);
          const x2 = (ax - ux * (edgeDist + 1)).toFixed(2);
          const y2 = (ay - uy * (edgeDist + 1)).toFixed(2);
          const glowPulse = isReady ? 1 + pulse * 0.12 : 0.9;

          ov.laserHalo.setAttribute('x1', x1);
          ov.laserHalo.setAttribute('y1', y1);
          ov.laserHalo.setAttribute('x2', x2);
          ov.laserHalo.setAttribute('y2', y2);
          ov.laserHalo.setAttribute('stroke', color);
          ov.laserHalo.setAttribute('stroke-opacity', Math.min(1, baseAlpha * 0.2 * glowPulse).toFixed(3));
          ov.laserGlow.setAttribute('x1', x1);
          ov.laserGlow.setAttribute('y1', y1);
          ov.laserGlow.setAttribute('x2', x2);
          ov.laserGlow.setAttribute('y2', y2);
          ov.laserGlow.setAttribute('stroke', color);
          ov.laserGlow.setAttribute('stroke-opacity', Math.min(1, baseAlpha * 0.44 * glowPulse).toFixed(3));
          ov.laserCore.setAttribute('x1', x1);
          ov.laserCore.setAttribute('y1', y1);
          ov.laserCore.setAttribute('x2', x2);
          ov.laserCore.setAttribute('y2', y2);
          ov.laserCore.setAttribute('stroke', coreColor);
          ov.laserCore.setAttribute('stroke-opacity', Math.min(1, baseAlpha * 0.9).toFixed(3));
          ov.laserHalo.style.display = '';
          ov.laserGlow.style.display = '';
          ov.laserCore.style.display = '';
        } else {
          ov.laserHalo.style.display = 'none';
          ov.laserGlow.style.display = 'none';
          ov.laserCore.style.display = 'none';
        }

        ov.img.style.left = `${ax.toFixed(2)}px`;
        ov.img.style.top = `${ay.toFixed(2)}px`;
        ov.img.style.transform =
          this.teleportAimSurfaceBlend > 0.005
            ? `translate(-50%, -50%) perspective(180px) rotateX(${rotX.toFixed(2)}deg) scale(${finalScale.toFixed(3)})`
            : `translate(-50%, -50%) scale(${finalScale.toFixed(3)})`;
        ov.img.classList.remove('is-head', 'is-body');
        ov.img.classList.toggle('is-teleport', isDaggerForm);
        ov.img.classList.toggle('is-empty', !isReady);
        return;
      }

      if (!this.isPistolAiming && this.pistolAimOverlay) {
        this.pistolAimOverlay.svg.setAttribute('hidden', '');
        this.pistolAimOverlay.svg.style.display = 'none';
        this.pistolAimOverlay.img.hidden = true;
        this.pistolAimOverlay.img.classList.remove('is-teleport');
        this.pistolAimOverlay.stage.classList.remove('is-pistol-aiming');
      }

      const g = this.teleportAimGfx;
      if (!g) return;
      g.clear();

      const fromX = this.player.x;
      const fromY = this.playerGroundY;
      const tx = this.teleportAimX;
      const ty = this.teleportAimY;
      const dx = tx - fromX;
      const dy = ty - fromY;
      const dist = Math.hypot(dx, dy);
      const isReady = (this.teleportCooldown <= 0 || Boolean(appState.devMode && appState.devUnlimitedResources)) && dist >= 6;
      const baseAlpha = isReady ? 0.94 : 0.42;

      // Perspektif permukaan jalan (sedikit mengecil di belakang, membesar di depan)
      const roadT = Phaser.Math.Clamp(
        (ty - C.ROAD_MIN_Y) / Math.max(1, C.ROAD_MAX_Y - C.ROAD_MIN_Y),
        0,
        1,
      );
      const perspScale = 0.88 + roadT * 0.2;
      const pulse = 1 + Math.sin(timeSec * 7.5) * 0.045;
      const rx = 15.5 * perspScale * pulse;
      const ry = rx * 0.3;

      g.setDepth(3.45);

      // Garis lintasan halus + arus garis putus-putus + double chevron di permukaan jalan
      if (dist >= 6) {
        const ux = dx / dist;
        const uy = dy / dist;
        const edgeDist = 1 / Math.hypot(ux / (rx * 1.12), uy / (ry * 1.12));
        const startOff = 4;
        const lineEnd = dist - edgeDist - 2;
        const lineLen = lineEnd - startOff;

        // Jangkar berlian kecil berongga di kaki Knight
        const ox = fromX;
        const oy = fromY;
        g.lineStyle(1, 0xef4444, baseAlpha * 0.72);
        g.beginPath();
        g.moveTo(ox, oy - 1.4);
        g.lineTo(ox + 3.4, oy);
        g.lineTo(ox, oy + 1.4);
        g.lineTo(ox - 3.4, oy);
        g.closePath();
        g.strokePath();

        if (lineLen > 2) {
          const sx = fromX + ux * startOff;
          const sy = fromY + uy * startOff;
          const ex = fromX + ux * lineEnd;
          const ey = fromY + uy * lineEnd;
          const glowPulse = 0.88 + Math.sin(timeSec * 8) * 0.16;

          // Efek glow merah berlapis tipis di sepanjang garis sambung
          g.lineStyle(4.2, 0xdc2626, baseAlpha * 0.14 * glowPulse);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(ex, ey);
          g.strokePath();

          g.lineStyle(2.3, 0xef4444, baseAlpha * 0.28 * glowPulse);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(ex, ey);
          g.strokePath();

          // Garis inti merah tipis & menyambung
          g.lineStyle(0.95, 0xff6b6b, baseAlpha * 0.96);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(ex, ey);
          g.strokePath();

          // Double chevron tipis pipih mengikuti perspektif jalan tepat sebelum crosshair
          const px = -uy;
          const py = ux * 0.42;
          const drawChevron = (offset, wing, len, color, alpha, width) => {
            if (offset < startOff + 2) return;
            const cx = fromX + ux * offset;
            const cy = fromY + uy * offset;
            g.lineStyle(width, color, alpha);
            g.beginPath();
            g.moveTo(cx - ux * len + px * wing, cy - uy * len + py * wing);
            g.lineTo(cx, cy);
            g.lineTo(cx - ux * len - px * wing, cy - uy * len - py * wing);
            g.strokePath();
          };
          drawChevron(lineEnd, 3.3, 3.6, 0xef4444, baseAlpha * 0.28 * glowPulse, 2.8);
          drawChevron(lineEnd, 3.3, 3.6, 0xff6b6b, baseAlpha, 1.05);
          drawChevron(lineEnd - 4.2, 2.3, 2.5, 0xef4444, baseAlpha * 0.5, 0.85);
        }
      }

      // Crosshair merah tanpa latar belakang dengan 2 cincin berlawanan arah & reticle berlian pipih
      const drawArcRad = (rX, rY, startRad, endRad, steps) => {
        g.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const rad = startRad + ((endRad - startRad) * i) / steps;
          const ax = tx + Math.cos(rad) * rX;
          const ay = ty + Math.sin(rad) * rY;
          if (i === 0) g.moveTo(ax, ay);
          else g.lineTo(ax, ay);
        }
        g.strokePath();
      };

      const rotSpeed = isReady ? 1 : 0.25;
      const outerRot = timeSec * 0.95 * rotSpeed;
      const innerRot = -timeSec * 1.55 * rotSpeed;

      // 4 busur luar terputus + rotasi perspektif halus
      g.lineStyle(1.25, 0xef4444, baseAlpha);
      for (let q = 0; q < 4; q += 1) {
        const start = outerRot + q * (Math.PI / 2) + 0.28;
        const end = outerRot + (q + 1) * (Math.PI / 2) - 0.28;
        drawArcRad(rx, ry, start, end, 7);
      }

      // 4 busur dalam tipis berputar berlawanan arah
      const irx = rx * 0.56;
      const iry = ry * 0.56;
      g.lineStyle(0.9, 0xf87171, baseAlpha * 0.85);
      for (let q = 0; q < 4; q += 1) {
        const start = innerRot + q * (Math.PI / 2) + 0.34;
        const end = innerRot + (q + 1) * (Math.PI / 2) - 0.34;
        drawArcRad(irx, iry, start, end, 5);
      }

      // 4 penanda bidik kardinal tetap (ujung luar beraksen + jarum dalam tajam)
      g.lineStyle(1.2, 0xff3b30, baseAlpha);
      g.beginPath();
      // Kiri & kanan
      g.moveTo(tx - rx * 1.28, ty);
      g.lineTo(tx - rx * 0.72, ty);
      g.moveTo(tx + rx * 0.72, ty);
      g.lineTo(tx + rx * 1.28, ty);
      // Atas & bawah (dipipihkan mengikuti perspektif)
      g.moveTo(tx, ty - ry * 1.56);
      g.lineTo(tx, ty - ry * 0.74);
      g.moveTo(tx, ty + ry * 0.74);
      g.lineTo(tx, ty + ry * 1.56);
      g.strokePath();

      // Sayap penahan tipis di ujung luar sumbu horizontal agar siluet lebih tajam
      g.lineStyle(0.9, 0xf87171, baseAlpha * 0.75);
      g.beginPath();
      g.moveTo(tx - rx * 1.28, ty - 1.5 * perspScale);
      g.lineTo(tx - rx * 1.28, ty + 1.5 * perspScale);
      g.moveTo(tx + rx * 1.28, ty - 1.5 * perspScale);
      g.lineTo(tx + rx * 1.28, ty + 1.5 * perspScale);
      g.moveTo(tx - 1.9 * perspScale, ty - ry * 1.56);
      g.lineTo(tx + 1.9 * perspScale, ty - ry * 1.56);
      g.moveTo(tx - 1.9 * perspScale, ty + ry * 1.56);
      g.lineTo(tx + 1.9 * perspScale, ty + ry * 1.56);
      g.strokePath();

      // Reticle berlian pipih berongga di tengah + titik bidik mikro (tanpa latar belakang)
      const drx = 3.5 * perspScale;
      const dry = 1.45 * perspScale;
      g.lineStyle(0.95, 0xff6b6b, baseAlpha);
      g.beginPath();
      g.moveTo(tx, ty - dry);
      g.lineTo(tx + drx, ty);
      g.lineTo(tx, ty + dry);
      g.lineTo(tx - drx, ty);
      g.closePath();
      g.strokePath();

      g.fillStyle(0xfecaca, baseAlpha);
      g.fillEllipse(tx, ty, 1.8 * perspScale, 0.9 * perspScale);
    },

    findTeleportPathEnemies(fromX, fromY, toX, toY, reach, fallbackFacing = null, forcedFacing = null) {
      const dxSeg = toX - fromX;
      const dySeg = toY - fromY;
      const segLenSq = dxSeg * dxSeg + dySeg * dySeg;
      const passRadiusX = Math.max(24, reach * 0.52);
      const travelFacing =
        forcedFacing ??
        (dxSeg < -0.5 ? -1 : dxSeg > 0.5 ? 1 : (fallbackFacing ?? this.facing));
      const candidates = [];
      let firstPass = null;
      let firstU = Infinity;
      let closestArrival = null;
      let closestArrivalDist = Infinity;

      const consider = (type, enemy, ex, ey) => {
        const u =
          segLenSq > 0.001
            ? Phaser.Math.Clamp(((ex - fromX) * dxSeg + (ey - fromY) * dySeg) / segLenSq, 0, 1)
            : 1;
        const px = fromX + dxSeg * u;
        const py = fromY + dySeg * u;
        const distX = Math.abs(ex - px);
        const distY = Math.abs(ey - py);
        const crossedPath =
          segLenSq > 36 &&
          u > 0.01 &&
          u < 0.99 &&
          distX <= passRadiusX &&
          distY <= C.LANE_HIT_TOLERANCE;

        const adx = ex - toX;
        const ady = ey - toY;
        const nearArrival = Math.abs(ady) <= C.LANE_HIT_TOLERANCE && Math.abs(adx) <= reach;
        if (!crossedPath && !nearArrival) return;

        const item = { type, enemy, ex, ey, px, py, u, adx, ady, crossedPath, nearArrival };
        candidates.push(item);

        if (crossedPath && u < firstU) {
          firstU = u;
          firstPass = item;
        }
        if (nearArrival) {
          const adist = Math.hypot(adx, ady);
          if (adist < closestArrivalDist) {
            closestArrivalDist = adist;
            closestArrival = item;
          }
        }
      };

      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
        consider('monster', null, this.monsterSprite.x, this.monsterSprite.y);
      }

      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m.sprite || !m.sprite.visible || m.state === 'death') continue;
          consider('extra-monster', m, m.sprite.x, m.sprite.y);
        }
      }

      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        consider('lorong-monster', null, this.lorongMonsterX, this.lorongMonsterY);
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
          consider('extra-lorong-monster', m, m.x, m.y);
        }
      }

      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e.sprite || !e.sprite.visible || e.state === 'death') continue;
          consider('begal', e, e.sprite.x, e.sprite.y);
        }
      }

      if (candidates.length === 0) {
        return { mode: null, facing: fallbackFacing ?? this.facing, targets: [], strikeX: toX, strikeY: toY };
      }

      // Jika musuh dilewati di tengah lintasan A -> C (cukup jauh dari C), tampilkan animasi berpapasan di titik B
      const distFirstToEnd = firstPass ? Math.hypot(firstPass.ex - toX, firstPass.ey - toY) : 0;
      if (firstPass && distFirstToEnd > 34) {
        const minX = Math.min(fromX, toX);
        const maxX = Math.max(fromX, toX);
        const strikeX = Phaser.Math.Clamp(firstPass.ex, minX, maxX);
        const strikeY = Phaser.Math.Clamp(firstPass.ey, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
        const targets = candidates.filter(
          (c) => c.crossedPath || Math.abs(c.adx) <= 18 || (c.adx > 0 ? 1 : -1) === travelFacing,
        );
        return { mode: 'passthrough', facing: travelFacing, targets, strikeX, strikeY };
      }

      const ref = closestArrival || firstPass;
      const strikeFacing =
        forcedFacing ??
        (ref.adx < -0.5 ? -1 : ref.adx > 0.5 ? 1 : (fallbackFacing ?? this.facing));
      const targets = candidates.filter(
        (c) => c.crossedPath || Math.abs(c.adx) <= 18 || (c.adx > 0 ? 1 : -1) === strikeFacing,
      );
      return { mode: 'arrival', facing: strikeFacing, targets, strikeX: toX, strikeY: toY };
    },

    executeTeleportStrikeHit(strikeX, strikeY, strikeFacing, strikeWeapon, presetTargets = null) {
      const isHuman = Boolean(this.teleportIsHuman);
      const isKnightHit = !isHuman;
      const isSword = strikeWeapon === 'sword' || strikeWeapon === true;
      const isKnife = strikeWeapon === 'knife';
      const isSlash = isSword || isKnife;
      const dmg = isSword
        ? C.DAMAGE_TABLE.knight.sword
        : isKnife
          ? C.DAMAGE_TABLE.normal.knife
          : isHuman
            ? C.DAMAGE_TABLE.normal.unarmed
            : C.DAMAGE_TABLE.knight.unarmed;
      const targets = presetTargets || [];

      const hitX = strikeX + strikeFacing * (isSword ? 22 : isKnife ? 19 : isHuman ? 17 : 21);
      const hitY = strikeY - (isSword ? 18 : isKnife ? 18 : 20);
      if (isSword) {
        if (this.lightningSparkEmitter) {
          this.lightningSparkEmitter.setDepth(8);
          this.lightningSparkEmitter.explode(6, hitX, hitY);
        }
        PG.audio.playSfx('knight-slash', 0);
      } else if (isKnife) {
        const slashEmitter = strikeFacing === 1 ? this.slashSparkRight : this.slashSparkLeft;
        if (slashEmitter) {
          slashEmitter.setDepth(8);
          slashEmitter.explode(5, hitX, hitY);
        }
        PG.audio.playSfx('slash');
      } else {
        const punchEmitter = strikeFacing === 1 ? this.punchSparkRight : this.punchSparkLeft;
        if (punchEmitter) {
          punchEmitter.setDepth(8);
          punchEmitter.explode(isHuman ? 4 : 6, hitX, hitY);
        }
        this.spawnPunchImpact(hitX, hitY, strikeFacing);
        PG.audio.playSfx('punch');
      }
      this.spawnTeleportSparks(hitX, hitY, isSlash ? 10 : 8);

      let killedSumX = 0;
      let killedCount = 0;
      for (let i = 0; i < targets.length; i += 1) {
        const t = targets[i];
        if (t.type === 'monster') {
          if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
            this.spawnTeleportSparks(this.monsterSprite.x, this.monsterSprite.y - 18, 6);
            this.damageMonster(dmg, strikeFacing, isKnightHit);
            if (this.monsterState === 'death') {
              killedSumX += this.monsterSprite.x;
              killedCount += 1;
            }
          }
        } else if (t.type === 'extra-monster') {
          if (t.enemy && t.enemy.sprite && t.enemy.sprite.visible && t.enemy.state !== 'death') {
            this.spawnTeleportSparks(t.enemy.sprite.x, t.enemy.sprite.y - 18, 6);
            this.damageExtraMonster(t.enemy, dmg, strikeFacing, isKnightHit);
            if (t.enemy.state === 'death') {
              killedSumX += t.enemy.sprite.x;
              killedCount += 1;
            }
          }
        } else if (t.type === 'lorong-monster') {
          if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
            let lorongStrikeDmg = dmg;
            if (this.inLorong && !this.inTrainingArena && isKnife && !isKnightHit) {
              const maxHp = this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 135;
              const curHp = this.lorongMonsterHp ?? maxHp;
              if (curHp >= maxHp && (this.lorongTeleportStrikeHits || 0) > 0) {
                this.lorongTeleportStrikeHits = 0;
              }
              const hitCount = (this.lorongTeleportStrikeHits || 0) + 1;
              this.lorongTeleportStrikeHits = hitCount;
              const quarterDmg = Math.max(1, Math.ceil(maxHp / 4));
              lorongStrikeDmg =
                hitCount >= 4
                  ? Math.max(dmg, curHp)
                  : Math.min(Math.max(0, curHp - 1), quarterDmg);
            }
            this.spawnTeleportSparks(this.lorongMonsterX, this.lorongMonsterY - 22, 6);
            this.damageLorongMonster(lorongStrikeDmg, strikeFacing, isKnightHit);
            if (this.lorongMonsterState === 'death') {
              this.lorongTeleportStrikeHits = 0;
              killedSumX += this.lorongMonsterX;
              killedCount += 1;
            }
          }
        } else if (t.type === 'extra-lorong-monster') {
          const m = t.enemy;
          if (m && m.sprite && m.sprite.visible && m.state !== 'death' && (m.hp || 0) > 0) {
            let extraStrikeDmg = dmg;
            if (this.inLorong && !this.inTrainingArena && isKnife && !isKnightHit) {
              const maxHp = m.maxHp || C.LORONG_MONSTER_MAX_HP || 135;
              const curHp = m.hp ?? maxHp;
              if (curHp >= maxHp && (m.teleportStrikeHits || 0) > 0) {
                m.teleportStrikeHits = 0;
              }
              const hitCount = (m.teleportStrikeHits || 0) + 1;
              m.teleportStrikeHits = hitCount;
              const quarterDmg = Math.max(1, Math.ceil(maxHp / 4));
              extraStrikeDmg =
                hitCount >= 4
                  ? Math.max(dmg, curHp)
                  : Math.min(Math.max(0, curHp - 1), quarterDmg);
            }
            this.spawnTeleportSparks(m.x, m.y - 22, 6);
            this.damageExtraLorongMonster(m, extraStrikeDmg, strikeFacing, isKnightHit);
            if (m.state === 'death') {
              m.teleportStrikeHits = 0;
              killedSumX += m.x;
              killedCount += 1;
            }
          }
        } else if (t.enemy && t.enemy.sprite && t.enemy.sprite.visible && t.enemy.state !== 'death') {
          this.spawnTeleportSparks(t.enemy.sprite.x, t.enemy.sprite.y - 16, 6);
          this.damageBegal(t.enemy, dmg, strikeFacing, isKnightHit);
          if (t.enemy.state === 'death') {
            killedSumX += t.enemy.sprite.x;
            killedCount += 1;
          }
        }
      }
      if (killedCount > 0) {
        this.teleportKillFocusX = killedSumX / killedCount;
        this.teleportKillFocusTimer = 1.6;
      }
    },

    clearKnightTeleportTrail() {
      this.teleportTrailActive = false;
      if (this.knightTeleportOutSprite) {
        this.knightTeleportOutSprite.anims.stop();
        this.knightTeleportOutSprite.setVisible(false);
      }
      if (this.humanTeleportOutSprite) {
        this.humanTeleportOutSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportOutSprite.setVisible(false);
      }
      if (this.humanTeleportInSprite) {
        this.humanTeleportInSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportInSprite.setVisible(false);
      }
      if (this.humanTeleportDashSprite) {
        this.humanTeleportDashSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportDashSprite.setVisible(false);
      }
      if (this.teleportGlowOut) {
        this.teleportGlowOut.anims.stop();
        this.teleportGlowOut.setVisible(false);
      }
      if (this.teleportGlowIn) {
        this.teleportGlowIn.anims.stop();
        this.teleportGlowIn.setVisible(false);
      }
      if (this.teleportGfx) this.teleportGfx.clear();
    },

    getKnightTeleportMoveState() {
      const leftHeld = Boolean(
        appState.keyLeft ||
          this.cursors?.left?.isDown ||
          this.keys?.left?.isDown ||
          appState.touchLeft,
      );
      const rightHeld = Boolean(
        appState.keyRight ||
          this.cursors?.right?.isDown ||
          this.keys?.right?.isDown ||
          appState.touchRight,
      );
      const upHeld = Boolean(appState.keyUp || this.cursors?.up?.isDown || this.keys?.up?.isDown);
      const downHeld = Boolean(appState.keyDown || this.cursors?.down?.isDown || this.keys?.down?.isDown);
      let moveX = 0;
      let moveY = 0;
      if (leftHeld) moveX -= 1;
      if (rightHeld) moveX += 1;
      if (upHeld) moveY -= 1;
      if (downHeld) moveY += 1;
      const isHoldingWeapon =
        appState.form === 'knight'
          ? appState.knightWeapon !== 'unarmed'
          : appState.weapon !== 'unarmed';
      const runHeldNow = !isHoldingWeapon && Boolean(appState.keyRun || appState.touchRun);
      const autoRunDir = this.teleportPreserveRunDir || 0;
      const autoRunDirHeld = autoRunDir < 0 ? leftHeld : autoRunDir > 0 ? rightHeld : false;
      const keepAutoRun =
        !isHoldingWeapon && !runHeldNow && Boolean(this.teleportPreserveAutoRun) && autoRunDirHeld;
      const isRunning = !isHoldingWeapon && (runHeldNow || keepAutoRun);
      if (isRunning) {
        if (moveX === 0 && autoRunDir !== 0 && keepAutoRun) {
          moveX = autoRunDir;
        }
      }
      return {
        moveX,
        moveY,
        moveLen: Math.hypot(moveX, moveY),
        isRunning,
        keepAutoRun,
        autoRunDir,
      };
    },

    resumeKnightMovementAfterTeleport(move) {
      const state = move || this.getKnightTeleportMoveState();
      const isOnGround = (this.playerJumpZ || 0) <= 0.5;
      if (state.moveLen > 0) {
        const maxSpeed = state.isRunning ? 175 : 78;
        const vx = (state.moveX / state.moveLen) * maxSpeed;
        const vy = (state.moveY / state.moveLen) * maxSpeed * C.Y_SPEED_RATIO;
        this.player.setVelocity(vx, 0);
        this.playerVy = vy;
        this.isMoveInputHeld = true;
        if (state.moveX !== 0) {
          this.facing = state.moveX < 0 ? -1 : 1;
        }
        if (state.keepAutoRun && state.autoRunDir !== 0) {
          this.dashAutoRunTimer = C.DASH_AUTO_RUN_DURATION;
          this.runLatchedDir = state.autoRunDir;
        }
        this.knightWalkPhase = state.isRunning ? 'running' : 'walking';
        appState.actionLabel = state.isRunning ? 'LARI' : 'JALAN';
        this.syncActiveFormSprite(this.time.now / 1000, isOnGround, vx, state.isRunning);
        return true;
      }
      this.player.setVelocity(0, 0);
      this.playerVy = 0;
      this.isMoveInputHeld = false;
      appState.actionLabel = 'SIAGA';
      this.syncActiveFormSprite(this.time.now / 1000, isOnGround, 0, false);
      return false;
    },

    applyHumanTeleportBlinkSprite(sprite, baseX, baseY, progress, isOut) {
      if (!sprite) return;
      const baseScale = PG.sprites.HUMAN_BASE_SCALE || 0.4;
      const p = Phaser.Math.Clamp(progress, 0, 1);
      const isRedLight = sprite.texture && sprite.texture.key === 'human_dash_red_light';
      if (isOut) {
        // Shimmer harmonik halus (tanpa kedip kotak/square-wave kasar)
        const ease = p * p * (3 - 2 * p);
        const shimmer = 0.78 + 0.22 * Math.cos(p * Math.PI * 6);
        const alpha = shimmer * Math.pow(1 - ease, 0.85) * 0.96;
        const sx = baseScale * (1 - Math.pow(ease, 1.35) * 0.52);
        const sy = baseScale * (1 + Math.sin(p * Math.PI) * 0.2);
        const sway = Math.sin(p * 26) * (1.0 * (1 - p));
        sprite.setPosition(baseX + sway, baseY);
        sprite.setScale(sx, sy);
        if (isRedLight) {
          sprite.clearTint();
        } else {
          const tint = p < 0.22 ? 0xffe4e6 : p < 0.58 ? 0xff2e54 : 0xdc2626;
          sprite.setTint(tint);
        }
        sprite.setAlpha(alpha);
      } else {
        // Materialisasi lembut: siluet cahaya merah & mata menyala mereda mulus
        const snap = Math.min(1, p / 0.42);
        const ease = 1 - Math.pow(1 - snap, 3);
        const shimmer = 0.82 + 0.18 * Math.cos(p * Math.PI * 5);
        const alpha = shimmer * Math.pow(1 - p, 1.1) * 0.96;
        const sx = baseScale * (0.58 + ease * 0.44);
        const sy = baseScale * (1.16 - ease * 0.16);
        const sway = Math.sin(p * 28) * (0.85 * (1 - p));
        sprite.setPosition(baseX + sway, baseY);
        sprite.setScale(sx, sy);
        if (isRedLight) {
          sprite.clearTint();
        } else {
          const tint = p < 0.2 ? 0xfff1f2 : p < 0.55 ? 0xff3b5c : 0xe11d48;
          sprite.setTint(tint);
        }
        sprite.setAlpha(alpha);
      }
    },

    updateHumanTeleportDashGhost(t, arriveT, fromX, fromY, toX, toY) {
      if (!this.humanTeleportDashSprite) return;
      if (t >= arriveT + 0.08) {
        this.humanTeleportDashSprite.setVisible(false);
        return;
      }
      const hasRedLight = this.ensureHumanDashRedLightTexture();
      const dashTex = hasRedLight
        ? 'human_dash_red_light'
        : this.textures.exists('human_dash')
          ? 'human_dash'
          : 'human_idle';
      if (this.humanTeleportDashSprite.texture.key !== dashTex) {
        this.humanTeleportDashSprite.setTexture(dashTex);
      }
      const baseScale = (PG.sprites && PG.sprites.HUMAN_BASE_SCALE) || 0.4;
      const travelP = Phaser.Math.Clamp(t / Math.max(0.01, arriveT), 0, 1);
      const ease = 1 - Math.pow(1 - travelP, 2.4);
      const dx = fromX + (toX - fromX) * (0.12 + ease * 0.82);
      const dy = fromY + (toY - fromY) * (0.12 + ease * 0.82);
      const frameIdx = dashTex === 'human_idle' ? 0 : travelP < 0.5 ? 1 : 2;
      const fade =
        t < arriveT
          ? Math.sin(Math.min(1, travelP) * Math.PI * 0.92 + 0.08)
          : Math.max(0, 1 - (t - arriveT) / 0.08);
      const fromGroundY = Number.isFinite(this.teleportFromY) ? this.teleportFromY : fromY;
      const toGroundY = Number.isFinite(this.teleportToY) ? this.teleportToY : toY;
      const groundDy = fromGroundY + (toGroundY - fromGroundY) * (0.12 + ease * 0.82);
      const depthOff = (groundDy - C.ROAD_MIN_Y) * 0.01;
      const ghostFacing = Number.isFinite(this.teleportBlinkFacing)
        ? this.teleportBlinkFacing
        : toX < fromX
          ? -1
          : 1;
      this.humanTeleportDashSprite.setFrame(frameIdx);
      this.humanTeleportDashSprite.setPosition(dx, dy);
      this.humanTeleportDashSprite.setFlipX(ghostFacing === -1);
      this.humanTeleportDashSprite.setScale(baseScale * 1.14, baseScale * 0.94);
      if (hasRedLight) {
        this.humanTeleportDashSprite.clearTint();
      } else {
        this.humanTeleportDashSprite.setTint(0xff2e54);
      }
      this.humanTeleportDashSprite.setAlpha(0.88 * fade);
      this.humanTeleportDashSprite.setDepth(4 + depthOff + 0.0002);
      this.humanTeleportDashSprite.setVisible(fade > 0.03);
    },

    drawHumanTeleportBlinkFx(g, t, arriveT, endT, fromX, fromY, toX, toY) {
      if (!g) return;

      const drawSoftBloom = (cx, cy, rx, ry, alpha) => {
        if (alpha <= 0.01) return;
        const layers = [
          { m: 1.0, c: 0x991b1b, a: 0.14 },
          { m: 0.72, c: 0xdc2626, a: 0.22 },
          { m: 0.46, c: 0xff2e54, a: 0.3 },
          { m: 0.22, c: 0xfff1f2, a: 0.46 },
        ];
        for (let i = 0; i < layers.length; i += 1) {
          const l = layers[i];
          g.fillStyle(l.c, alpha * l.a);
          g.fillEllipse(cx, cy, rx * 2 * l.m, ry * 2 * l.m);
        }
      };

      const drawTaperedDiamond = (cx, cy, len, halfW, ang, color, alpha) => {
        if (alpha <= 0.01 || len <= 0.2) return;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const px = -s;
        const py = c;
        g.fillStyle(color, alpha);
        g.beginPath();
        g.moveTo(cx + c * len, cy + s * len);
        g.lineTo(cx + px * halfW, cy + py * halfW);
        g.lineTo(cx - c * len, cy - s * len);
        g.lineTo(cx - px * halfW, cy - py * halfW);
        g.closePath();
        g.fillPath();
      };

      const drawBlinkFlare = (cx, cy, hLen, vLen, alpha) => {
        if (alpha <= 0.01) return;
        drawTaperedDiamond(cx, cy, hLen, 2.2 * alpha + 0.35, 0, 0xdc2626, alpha * 0.38);
        drawTaperedDiamond(cx, cy, vLen, 1.6 * alpha + 0.25, Math.PI * 0.5, 0xdc2626, alpha * 0.38);
        drawTaperedDiamond(cx, cy, hLen * 0.86, 1.15 * alpha + 0.2, 0, 0xff2e54, alpha * 0.85);
        drawTaperedDiamond(cx, cy, vLen * 0.86, 0.9 * alpha + 0.16, Math.PI * 0.5, 0xff2e54, alpha * 0.85);
        drawTaperedDiamond(cx, cy, hLen * 0.65, 0.52 * alpha + 0.12, 0, 0xfff1f2, alpha);
        drawTaperedDiamond(cx, cy, vLen * 0.65, 0.42 * alpha + 0.1, Math.PI * 0.5, 0xfff1f2, alpha);
      };

      // Berangkat: cahaya merah lembut + kilau blink runcing singkat
      if (t < 0.24) {
        const p = t / 0.24;
        const fade = 1 - p * p * (3 - 2 * p);
        const fcy = fromY - 21;
        drawSoftBloom(fromX, fcy, 10 + p * 6, 18 + p * 4, fade * 0.62);
        if (p < 0.72) {
          const fp = p / 0.72;
          const fa = Math.pow(1 - fp, 1.25);
          drawBlinkFlare(fromX, fcy, 11 + fp * 14, 6 + fp * 7, fa * 0.92);
        }
      }

      // Kilatan cahaya merah melesat seperti efek dash dari titik awal ke tujuan
      const flashEnd = arriveT + 0.16;
      if (t >= 0.01 && t < flashEnd) {
        const sp = Phaser.Math.Clamp((t - 0.01) / (flashEnd - 0.01), 0, 1);
        const sa = Math.pow(1 - sp, 1.35);
        const reach = t < arriveT ? Phaser.Math.Clamp(t / Math.max(0.01, arriveT), 0, 1) : 1;
        const headEase = 1 - Math.pow(1 - reach, 2.2);
        const tailP = t < arriveT ? Math.max(0, headEase - 0.85) : Math.pow(sp, 1.15) * 0.92;
        const sy1 = fromY - 21;
        const sy2 = toY - 21;
        const dx = toX - fromX;
        const dy = sy2 - sy1;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const nx = -dy / dist;
          const ny = dx / dist;
          const drawTaperedStreak = (offN, t0, t1, halfW, color, alpha) => {
            if (alpha <= 0.01 || t1 - t0 <= 0.02) return;
            const ax = fromX + dx * t0 + nx * offN;
            const ay = sy1 + dy * t0 + ny * offN;
            const bx = fromX + dx * t1 + nx * offN;
            const by = sy1 + dy * t1 + ny * offN;
            const peak = t0 + (t1 - t0) * 0.72;
            const px = fromX + dx * peak + nx * offN;
            const py = sy1 + dy * peak + ny * offN;
            g.fillStyle(color, alpha);
            g.beginPath();
            g.moveTo(ax, ay);
            g.lineTo(px + nx * halfW, py + ny * halfW);
            g.lineTo(bx, by);
            g.lineTo(px - nx * halfW, py - ny * halfW);
            g.closePath();
            g.fillPath();
          };

          // Inti kilatan dash 3 lapis meruncing halus ke depan & belakang
          drawTaperedStreak(0, tailP, headEase, 6.2 * sa + 0.6, 0xdc2626, sa * 0.28);
          drawTaperedStreak(0, tailP, headEase, 3.0 * sa + 0.35, 0xff2e54, sa * 0.72);
          drawTaperedStreak(0, Math.min(headEase, tailP + 0.06), headEase, 1.15 * sa + 0.18, 0xfff1f2, sa * 0.96);

          // 2 garis kecepatan tipis organik sejajar lintasan dash
          drawTaperedStreak(7.5, Math.min(headEase, tailP + 0.12), Math.max(tailP, headEase - 0.06), 1.1 * sa + 0.15, 0xff2e54, sa * 0.58);
          drawTaperedStreak(-7.5, Math.min(headEase, tailP + 0.04), Math.max(tailP, headEase - 0.12), 0.9 * sa + 0.12, 0xffe4e6, sa * 0.5);
        }
      }

      // Kedatangan: cahaya merah lembut + kilau blink runcing singkat
      if (t >= arriveT) {
        const pIn = Phaser.Math.Clamp((t - arriveT) / Math.max(0.01, endT - arriveT), 0, 1);
        const ease = 1 - Math.pow(1 - pIn, 3);
        const fade = 1 - pIn;
        const tcy = toY - 21;
        drawSoftBloom(toX, tcy, 8 + ease * 10, 16 + ease * 8, Math.pow(fade, 1.25) * 0.56);
        if (pIn < 0.5) {
          const fp = pIn / 0.5;
          const fa = Math.pow(1 - fp, 1.3);
          const hLen = 10 + (1 - Math.pow(1 - fp, 2.6)) * 18;
          const vLen = 6 + (1 - Math.pow(1 - fp, 2.4)) * 9;
          drawBlinkFlare(toX, tcy, hLen, vLen, fa);
        }
      }
    },

    updateKnightTeleportTrail(dt) {
      if (!this.teleportTrailActive) return;
      this.teleportTimer += dt;
      const t = this.teleportTimer;
      const fromX = this.teleportFromX;
      const fromY = this.teleportFromY;
      const fromZ = this.teleportFromZ || 0;
      const fromVisualY = fromY - fromZ;
      const toX = this.teleportToX;
      const toY = this.teleportToY;
      const toZ = this.teleportToZ || 0;
      const toVisualY = toY - toZ;
      const arriveT = this.teleportTrailArriveT || 0.11;
      const trailEndT = 0.34;
      const toDepthOffset = (toY - C.ROAD_MIN_Y) * 0.01;

      if (this.teleportGlowOut) {
        if (t < 0.24) {
          const outProg = t / 0.24;
          this.teleportGlowOut.setAlpha(0.65 * (1 - outProg * 0.65));
        } else {
          this.teleportGlowOut.setVisible(false);
        }
      }
      if (t >= 0.24 && this.knightTeleportOutSprite && this.knightTeleportOutSprite.visible) {
        this.knightTeleportOutSprite.setVisible(false);
      }
      if (this.humanTeleportOutSprite && this.humanTeleportOutSprite.visible) {
        if (t < 0.24) {
          this.applyHumanTeleportBlinkSprite(this.humanTeleportOutSprite, fromX, fromVisualY, t / 0.24, true);
        } else {
          this.humanTeleportOutSprite.setVisible(false);
        }
      }
      if (this.teleportTrailIsHuman) {
        this.updateHumanTeleportDashGhost(t, arriveT, fromX, fromVisualY, toX, toVisualY);
      }
      if (this.humanTeleportInSprite && this.humanTeleportInSprite.visible) {
        const inProg = Phaser.Math.Clamp((t - arriveT) / Math.max(0.01, trailEndT - arriveT), 0, 1);
        this.applyHumanTeleportBlinkSprite(this.humanTeleportInSprite, toX, toVisualY, inProg, false);
        if (inProg >= 0.97) this.humanTeleportInSprite.setVisible(false);
      }
      if (this.teleportGlowIn) {
        const inProg = Phaser.Math.Clamp((t - arriveT) / 0.2, 0, 1);
        const fade = 1 - inProg;
        this.teleportGlowIn.setAlpha(0.68 * fade);
        this.teleportGlowIn.setVisible(fade > 0.03);
      }
      if (this.teleportGfx) {
        const g = this.teleportGfx;
        g.clear();
        g.setDepth(3.5 + toDepthOffset);
        if (this.teleportTrailIsHuman) {
          this.drawHumanTeleportBlinkFx(g, t, arriveT, trailEndT, fromX, fromVisualY, toX, toVisualY);
        } else {
          if (t < 0.24) {
            const p = t / 0.24;
            const ringA = (1 - p) * 0.55;
            g.lineStyle(1.2, 0xef4444, ringA);
            g.strokeEllipse(Math.round(fromX), Math.round(fromVisualY), (10 + p * 16) * 2, (2.8 + p * 4) * 2);
          }
          const pIn = Phaser.Math.Clamp((t - arriveT) / (trailEndT - arriveT), 0, 1);
          const ringAIn = (1 - pIn) * 0.6;
          g.lineStyle(1.2, 0xef4444, ringAIn);
          g.strokeEllipse(Math.round(toX), Math.round(toVisualY), (9 + pIn * 18) * 2, (2.5 + pIn * 4.5) * 2);
        }
      }
      if (t >= trailEndT) {
        this.clearKnightTeleportTrail();
        this.teleportPreserveAutoRun = false;
        this.teleportPreserveRunDir = 0;
      }
    },

    resetKnightTeleport() {
      this.cancelKnightTeleportAim();
      if (this.teleportStrikeTargets) {
        for (let i = 0; i < this.teleportStrikeTargets.length; i += 1) {
          const item = this.teleportStrikeTargets[i];
          const spr = item.type === 'monster' ? this.monsterSprite : (item.enemy ? item.enemy.sprite : null);
          if (spr) {
            spr.setAlpha(1);
            spr.clearTint();
          }
        }
      }
      this.isTeleporting = false;
      this.teleportIsHuman = false;
      this.teleportTimer = 0;
      this.teleportArrived = false;
      this.teleportFromZ = 0;
      this.teleportToZ = 0;
      this.teleportTrailActive = false;
      this.humanFallActive = false;
      this.humanFallPeakZ = 0;
      this.humanTeleportHangTimer = 0;
      this.humanTeleportHangDuration = 0.18;
      this.teleportPreserveAutoRun = false;
      this.teleportPreserveRunDir = 0;
      this.teleportStrikeActive = false;
      this.teleportStrikeStarted = false;
      this.teleportStrikeHitDone = false;
      this.teleportStrikeMode = null;
      this.teleportStrikeWeapon = null;
      this.teleportStrikeTargets = null;
      this.teleportStrikeX = 0;
      this.teleportStrikeY = 0;
      this.teleportStrikeFacing = 1;
      if (this.knightTeleportOutSprite) {
        this.knightTeleportOutSprite.anims.stop();
        this.knightTeleportOutSprite.setVisible(false);
      }
      if (this.knightTeleportInSprite) {
        this.knightTeleportInSprite.anims.stop();
        this.knightTeleportInSprite.setVisible(false);
      }
      if (this.humanTeleportOutSprite) {
        this.humanTeleportOutSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportOutSprite.setVisible(false);
      }
      if (this.humanTeleportInSprite) {
        this.humanTeleportInSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportInSprite.setVisible(false);
      }
      if (this.humanTeleportDashSprite) {
        this.humanTeleportDashSprite.setScale(PG.sprites.HUMAN_BASE_SCALE || 0.4);
        this.humanTeleportDashSprite.setVisible(false);
      }
      if (this.humanTeleportStrikeSprite) {
        this.humanTeleportStrikeSprite.setVisible(false);
      }
      if (this.teleportGlowOut) {
        this.teleportGlowOut.anims.stop();
        this.teleportGlowOut.setVisible(false);
      }
      if (this.teleportGlowIn) {
        this.teleportGlowIn.anims.stop();
        this.teleportGlowIn.setVisible(false);
      }
      if (this.knightTeleportPunchSprite) {
        this.knightTeleportPunchSprite.anims.stop();
        this.knightTeleportPunchSprite.setVisible(false);
      }
      if (this.knightTeleportPunchGlow) {
        this.knightTeleportPunchGlow.setVisible(false);
      }
      if (this.knightTeleportSwordSprite) {
        this.knightTeleportSwordSprite.anims.stop();
        this.knightTeleportSwordSprite.setVisible(false);
      }
      if (this.knightTeleportSwordGlow) {
        this.knightTeleportSwordGlow.setVisible(false);
      }
      if (this.teleportGfx) this.teleportGfx.clear();
      if (this.lightningFlash && this.transformTimer <= 0) {
        this.lightningFlash.setAlpha(0);
      }
      if (this.playerShadow && this.player) {
        const groundY = Number.isFinite(this.playerGroundY) ? this.playerGroundY : this.player.y;
        const depthOffset = (groundY - C.ROAD_MIN_Y) * 0.01;
        const shadowScale = Math.max(0.45, 1 - (this.playerJumpZ || 0) / 95);
        this.playerShadow.setPosition(this.player.x, groundY - 0.8);
        this.playerShadow.setDepth(3 + depthOffset);
        this.playerShadow.setScale((34 * shadowScale) / 48, 0.42 * shadowScale);
        this.playerShadow.setAlpha(0.86 * shadowScale);
      }
    },

    startKnightTeleport(targetX, targetY, forcedFacing = null, targetZ = 0) {
      const isUnlimitedDev = Boolean((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena);
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.transformTimer > 0 ||
        this.isTeleporting ||
        (!isUnlimitedDev && this.teleportCooldown > 0) ||
        (!isUnlimitedDev && appState.form !== 'knight' && (this.humanTeleportEmptyCooldown || 0) > 0) ||
        !this.canUseTeleport()
      ) {
        return false;
      }
      const isHuman = appState.form !== 'knight';
      if (isHuman) {
        this.ensureHumanTeleportSprites();
      } else if (!this.knightTeleportOutSprite || !this.knightTeleportInSprite) {
        return false;
      }

      this.clearKnightTeleportTrail();
      this.cancelKnightTeleportAim();
      const fromX = this.player.x;
      const fromY = this.playerGroundY;
      const fromZ = Math.max(0, this.playerJumpZ || 0);
      const fromVisualY = fromY - fromZ;
      const clamped = this.clampKnightTeleportTarget(targetX, targetY);
      const toX = clamped.x;
      const toY = clamped.y;
      const toZ = Math.max(0, Number.isFinite(targetZ) ? targetZ : 0);
      if (Math.hypot(toX - fromX, toY - fromY, toZ - fromZ) < 6) return false;

      const blinkFacing =
        forcedFacing === -1 || forcedFacing === 1
          ? forcedFacing
          : toX < fromX
            ? -1
            : toX > fromX
              ? 1
              : this.facing;
      this.teleportBlinkFacing = blinkFacing;
      this.facing = blinkFacing;
      this.isTeleporting = true;
      this.teleportIsHuman = isHuman;
      this.teleportArrived = false;
      this.teleportFromX = fromX;
      this.teleportFromY = fromY;
      this.teleportFromZ = fromZ;
      this.teleportToX = toX;
      this.teleportToY = toY;
      this.teleportToZ = toZ;
      this.teleportTimer = 0;
      this.teleportCooldown = ((appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena) ? 0 : C.KNIGHT_TELEPORT_COOLDOWN;
      if (isHuman && this.consumeHumanTeleportCharge) {
        this.consumeHumanTeleportCharge();
      }

      // Rencanakan serangan teleport lebih awal untuk mendeteksi musuh di sepanjang lintasan A -> C maupun tujuan C
      const isSword = !isHuman && appState.knightWeapon === 'sword';
      const isKnife = isHuman && appState.weapon === 'knife';
      const reach = isSword ? 64 : isKnife ? 56 : isHuman ? 46 : 48;
      const suppressTutorialStrike = Boolean(
        isHuman &&
          this.isTutorialBasicTeleportPhase &&
          this.isTutorialBasicTeleportPhase(),
      );
      const plan =
        suppressTutorialStrike || toZ > 56
          ? { mode: null, targets: [], strikeX: 0, strikeY: 0, facing: this.facing }
          : this.findTeleportPathEnemies(
              fromX,
              fromY,
              toX,
              toY,
              reach,
              this.facing,
              forcedFacing,
            );
      this.teleportStrikeActive = Boolean(plan.mode);
      this.teleportStrikeStarted = false;
      this.teleportStrikeHitDone = false;
      this.teleportStrikeMode = plan.mode;
      this.teleportStrikeWeapon = isSword ? 'sword' : isKnife ? 'knife' : 'unarmed';
      this.teleportStrikeTargets = plan.targets;
      this.teleportStrikeX = plan.strikeX;
      this.teleportStrikeY = plan.strikeY;
      this.teleportStrikeFacing = plan.facing;
      this.teleportDuration = plan.mode ? 0.72 : 0.36;

      // Bersihkan status gerak, serang, & tangkis saat mulai teleportasi (simpan status auto-run agar berlanjut mulus)
      const isHoldingWeapon = isHuman ? appState.weapon !== 'unarmed' : isSword;
      const preserveAutoRun = !isHoldingWeapon && this.dashAutoRunTimer > 0 && this.runLatchedDir !== 0;
      this.teleportPreserveAutoRun = preserveAutoRun;
      this.teleportPreserveRunDir = preserveAutoRun ? this.runLatchedDir : 0;
      this.isBlocking = false;
      this.blockImpactTimer = 0;
      this.isDashing = false;
      this.dashTimer = 0;
      this.dashIsDodge = false;
      this.dashIsStab = false;
      this.dashStabHitDone = false;
      this.dashStabTarget = null;
      this.dashAutoRunTimer = 0;
      if (this.knightDashSprite) {
        this.knightDashSprite.anims.stop();
        this.knightDashSprite.setFrame(0);
      }
      if (this.humanDashSprite) {
        this.humanDashSprite.anims.stop();
        this.humanDashSprite.setFrame(0);
      }
      if (this.humanDashStabSprite) {
        this.humanDashStabSprite.anims.stop();
        this.humanDashStabSprite.setFrame(0);
      }
      this.isKnightFighting = false;
      this.knightPunchBuffered = false;
      this.knightWalkPhase = 'idle';
      this.isPunching = false;
      this.shootAnimTimer = 0;
      this.pointerShootHeld = false;
      if (this.knightSwordPhase === 'slashing' || this.knightSwordPhase === 'summoning' || this.knightSwordPhase === 'sheathing') {
        this.knightSwordPhase = appState.knightWeapon === 'sword' ? 'ready' : 'idle';
      }
      if (this.humanKnifePhase === 'slashing' || this.humanKnifePhase === 'drawing' || this.humanKnifePhase === 'sheathing') {
        this.humanKnifePhase = appState.weapon === 'knife' ? 'ready' : 'idle';
      }
      this.player.setVelocity(0, 0);
      this.playerVy = 0;
      this.teleportInvulnTimer = Math.max(
        this.teleportInvulnTimer || 0,
        this.teleportStrikeActive ? 0.8 : 0.42,
      );

      const fromDepthOffset = (fromY - C.ROAD_MIN_Y) * 0.01;
      const flipRight = this.facing === 1;

      if (isHuman) {
        const hasRedLight = this.ensureHumanDashRedLightTexture();
        if (this.humanTeleportOutSprite) {
          const outTex = hasRedLight
            ? 'human_dash_red_light'
            : this.textures.exists('human_dash')
              ? 'human_dash'
              : 'human_idle';
          if (this.humanTeleportOutSprite.texture.key !== outTex) {
            this.humanTeleportOutSprite.setTexture(outTex);
          }
          this.humanTeleportOutSprite.setFrame(0);
          this.humanTeleportOutSprite.setPosition(Math.round(fromX), Math.round(fromVisualY));
          this.humanTeleportOutSprite.setFlipX(this.facing === -1);
          this.humanTeleportOutSprite.clearTint();
          if (!hasRedLight) this.humanTeleportOutSprite.setTint(0xff4d6d);
          this.humanTeleportOutSprite.setAlpha(0.95);
          this.humanTeleportOutSprite.setDepth(4 + fromDepthOffset + 0.0002);
          this.humanTeleportOutSprite.setVisible(true);
        }
        if (this.humanTeleportDashSprite) {
          this.updateHumanTeleportDashGhost(0, 0.11, fromX, fromVisualY, toX, toY - toZ);
        }
        if (this.humanTeleportInSprite) this.humanTeleportInSprite.setVisible(false);
        if (this.humanTeleportStrikeSprite) this.humanTeleportStrikeSprite.setVisible(false);
        if (this.knightTeleportOutSprite) this.knightTeleportOutSprite.setVisible(false);
        if (this.knightTeleportInSprite) this.knightTeleportInSprite.setVisible(false);
        if (this.teleportGlowOut) {
          this.teleportGlowOut.anims.stop();
          this.teleportGlowOut.setVisible(false);
        }
        if (this.teleportGlowIn) {
          this.teleportGlowIn.anims.stop();
          this.teleportGlowIn.setVisible(false);
        }
      } else {
        this.knightTeleportOutSprite.setPosition(Math.round(fromX), Math.round(fromVisualY));
        this.knightTeleportOutSprite.setFlipX(flipRight);
        this.knightTeleportOutSprite.setAlpha(1);
        this.knightTeleportOutSprite.setDepth(4.02 + fromDepthOffset);
        this.knightTeleportOutSprite.setVisible(true);
        if (this.anims.exists('knight-teleport-out')) {
          this.knightTeleportOutSprite.play('knight-teleport-out', true);
        } else {
          this.knightTeleportOutSprite.setFrame(0);
        }

        if (this.teleportGlowOut) {
          this.teleportGlowOut.setPosition(Math.round(fromX), Math.round(fromVisualY));
          this.teleportGlowOut.setFlipX(flipRight);
          this.teleportGlowOut.setAlpha(0.65);
          this.teleportGlowOut.setDepth(4.01 + fromDepthOffset);
          this.teleportGlowOut.setVisible(true);
          if (this.anims.exists('knight-teleport-glow-out')) {
            this.teleportGlowOut.play('knight-teleport-glow-out', true);
          } else {
            this.teleportGlowOut.setFrame(0);
          }
        }

        this.knightTeleportInSprite.setVisible(false);
        if (this.teleportGlowIn) {
          this.teleportGlowIn.anims.stop();
          this.teleportGlowIn.setVisible(false);
        }
      }

      if (!isHuman) {
        this.spawnTeleportSparks(fromX, fromVisualY - 20, 10);
      }
      this.syncActiveFormSprite(this.time.now / 1000, true, 0, false);

      appState.actionLabel = 'TELEPORT';
      PG.audio.playSfx('teleport');
      PG.hud.syncHud();
      return true;
    },

    updateKnightTeleport(dt) {
      if (!this.isTeleporting) return;

      this.teleportTimer += dt;
      const t = this.teleportTimer;
      const fromX = this.teleportFromX;
      const fromY = this.teleportFromY;
      const fromZ = this.teleportFromZ || 0;
      const fromVisualY = fromY - fromZ;
      const toX = this.teleportToX;
      const toY = this.teleportToY;
      const toZ = this.teleportToZ || 0;
      const toVisualY = toY - toZ;
      const fromDepthOffset = (fromY - C.ROAD_MIN_Y) * 0.01;
      const toDepthOffset = (toY - C.ROAD_MIN_Y) * 0.01;

      const isHuman = Boolean(this.teleportIsHuman);
      const isPassStrike = this.teleportStrikeActive && this.teleportStrikeMode === 'passthrough';
      const isArrivalStrike = this.teleportStrikeActive && this.teleportStrikeMode === 'arrival';
      const strikeWeapon = this.teleportStrikeWeapon || 'unarmed';
      const isSwordStrike = strikeWeapon === 'sword' || strikeWeapon === 'knife';
      const isKnifeStrike = strikeWeapon === 'knife';
      const strikeStartT = isPassStrike ? 0.04 : 0.09;
      const strikeHitT = strikeStartT + 0.2;
      const arriveT = isPassStrike ? 0.36 : 0.09;

      const startStrikeVisual = (sx, sy, sFacing) => {
        this.teleportStrikeStarted = true;
        if (isHuman) {
          const spr = this.humanTeleportStrikeSprite;
          if (spr) {
            const wantKnife = isKnifeStrike && this.textures.exists('human_knife');
            const wantPunch = !wantKnife && this.textures.exists('human_punch');
            const tex = wantKnife ? 'human_knife' : wantPunch ? 'human_punch' : 'human_idle';
            if (spr.texture.key !== tex) spr.setTexture(tex);
            const leftDefault = wantKnife || wantPunch;
            spr.setFlipX(leftDefault ? sFacing === 1 : sFacing === -1);
            spr.setFrame(wantKnife ? 4 : 0);
            spr.clearTint();
            spr.setTint(0xff4d6d);
            spr.setAlpha(1);
            spr.setDepth(4 + (sy - C.ROAD_MIN_Y) * 0.01 + 0.0004);
            spr.setPosition(Math.round(sx - sFacing * 2), Math.round(sy));
            spr.setVisible(true);
            this.spawnTeleportSparks(sx, sy - 14, 8);
            return true;
          }
          return false;
        }
        const strikeSprite = isSwordStrike
          ? this.knightTeleportSwordSprite
          : this.knightTeleportPunchSprite;
        const strikeGlow = isSwordStrike
          ? this.knightTeleportSwordGlow
          : this.knightTeleportPunchGlow;
        const strikeDepthOffset = (sy - C.ROAD_MIN_Y) * 0.01;

        if (strikeSprite) {
          strikeSprite.setPosition(Math.round(sx), Math.round(sy));
          strikeSprite.setFlipX(sFacing === 1);
          strikeSprite.setAlpha(1);
          strikeSprite.setDepth(4 + strikeDepthOffset + 0.0004);
          strikeSprite.setVisible(true);
          strikeSprite.anims.stop();
          strikeSprite.setFrame(0);
          strikeSprite.setX(Math.round(sx - sFacing * 2));
          if (strikeGlow) {
            strikeGlow.setVisible(false);
          }
          this.spawnTeleportSparks(sx, sy - 14, 8);
          return true;
        }
        return false;
      };

      // Mode berpapasan (A -> B -> C): tampilkan adegan tebasan/pukulan menyala tepat di titik B
      if (isPassStrike && !this.teleportStrikeStarted && t >= strikeStartT) {
        startStrikeVisual(this.teleportStrikeX, this.teleportStrikeY, this.teleportStrikeFacing);
      }

      // Mulai animasi kedatangan di titik tujuan C
      if (!this.teleportArrived && t >= arriveT) {
        this.teleportArrived = true;
        this.facing = isArrivalStrike
          ? this.teleportStrikeFacing
          : isPassStrike
            ? this.getNearestEnemyFacing(toX, toY, this.teleportStrikeFacing)
            : this.getNearestEnemyFacing(toX, toY, this.facing);
        this.playerGroundY = toY;
        this.playerJumpZ = toZ;
        this.playerJumpVz = 0;
        this.playerVy = 0;
        this.player.setPosition(toX, toVisualY);
        if (isHuman && toZ >= 6) {
          this.humanJumpActive = false;
          this.humanJumpDir = 0;
          this.humanJumpIsVertical = false;
          this.humanJumpTakeoffSpeed = 0;
          this.humanJumpLandingTimer = 0;
          this.humanJumpLandingElapsed = 0;
          this.humanFallPeakZ = Math.max(this.humanFallPeakZ || 0, toZ);
          this.humanFallActive = true;
          this.humanFallLandingTimer = 0;
          this.humanFallLandingElapsed = 0;
          // Hang-time ringan dengan gravitasi naik melandai agar transisi teleport -> jatuh terasa luwes
          this.humanTeleportHangDuration = 0.18;
          this.humanTeleportHangTimer = this.humanTeleportHangDuration;
          this.playerJumpVz = 28;
        } else {
          this.humanFallActive = false;
          this.humanFallPeakZ = 0;
          this.humanTeleportHangTimer = 0;
        }

        let hidTeleportIn = false;
        if (isArrivalStrike && !this.teleportStrikeStarted) {
          hidTeleportIn = startStrikeVisual(toX, toVisualY, this.teleportStrikeFacing);
        }

        if (hidTeleportIn) {
          if (this.knightTeleportInSprite) this.knightTeleportInSprite.setVisible(false);
          if (this.humanTeleportInSprite) this.humanTeleportInSprite.setVisible(false);
          if (this.teleportGlowIn) {
            this.teleportGlowIn.anims.stop();
            this.teleportGlowIn.setVisible(false);
          }
        } else {
          const resumeMove = !this.teleportStrikeActive ? this.getKnightTeleportMoveState() : null;
          const isAirborneRelease = isHuman && toZ >= 6 && !this.teleportStrikeActive;
          if (isAirborneRelease || (resumeMove && resumeMove.moveLen > 0)) {
            // Langsung lanjutkan jalan/lari/jatuh di titik tujuan tanpa jeda; biarkan efek siluet/cincin merah memudar di belakang
            this.isTeleporting = false;
            this.teleportTrailActive = true;
            this.teleportTrailArriveT = arriveT;
            this.teleportTrailIsHuman = isHuman;
            if (isHuman) {
              const hasRedLight = this.ensureHumanDashRedLightTexture();
              if (this.humanTeleportInSprite) {
                const inTex = hasRedLight
                  ? 'human_dash_red_light'
                  : this.textures.exists('human_dash')
                    ? 'human_dash'
                    : 'human_idle';
                if (this.humanTeleportInSprite.texture.key !== inTex) {
                  this.humanTeleportInSprite.setTexture(inTex);
                }
                this.humanTeleportInSprite.setFrame(0);
                this.humanTeleportInSprite.setPosition(Math.round(toX), Math.round(toVisualY));
                this.humanTeleportInSprite.setFlipX(this.facing === -1);
                this.humanTeleportInSprite.clearTint();
                if (!hasRedLight) this.humanTeleportInSprite.setTint(0xfff1f2);
                this.humanTeleportInSprite.setAlpha(0.96);
                this.humanTeleportInSprite.setDepth(4 + toDepthOffset + 0.0003);
                this.humanTeleportInSprite.setVisible(true);
              }
            } else {
              this.knightTeleportInSprite.anims.stop();
              this.knightTeleportInSprite.setVisible(false);
              if (this.teleportGlowIn) {
                this.teleportGlowIn.setPosition(Math.round(toX), Math.round(toVisualY));
                this.teleportGlowIn.setFlipX(this.facing === 1);
                this.teleportGlowIn.setAlpha(0.68);
                this.teleportGlowIn.setDepth(4.03 + toDepthOffset);
                this.teleportGlowIn.setVisible(true);
                if (this.anims.exists('knight-teleport-glow-in')) {
                  this.teleportGlowIn.play('knight-teleport-glow-in', true);
                } else {
                  this.teleportGlowIn.setFrame(4);
                }
              }
            }
            if (!isHuman) {
              this.spawnTeleportSparks(toX, toVisualY - 14, 12);
            }
            this.resumeKnightMovementAfterTeleport(resumeMove);
            this.teleportPreserveAutoRun = false;
            this.teleportPreserveRunDir = 0;
            PG.hud.syncHud();
            return;
          }
          if (isHuman) {
            const hasRedLight = this.ensureHumanDashRedLightTexture();
            if (this.humanTeleportInSprite) {
              const inTex = hasRedLight
                ? 'human_dash_red_light'
                : this.textures.exists('human_dash')
                  ? 'human_dash'
                  : 'human_idle';
              if (this.humanTeleportInSprite.texture.key !== inTex) {
                this.humanTeleportInSprite.setTexture(inTex);
              }
              this.humanTeleportInSprite.setFrame(0);
              this.humanTeleportInSprite.setPosition(Math.round(toX), Math.round(toVisualY));
              this.humanTeleportInSprite.setFlipX(this.facing === -1);
              this.humanTeleportInSprite.clearTint();
              if (!hasRedLight) this.humanTeleportInSprite.setTint(0xfff1f2);
              this.humanTeleportInSprite.setAlpha(0.96);
              this.humanTeleportInSprite.setDepth(4 + toDepthOffset + 0.0004);
              this.humanTeleportInSprite.setVisible(true);
            }
          } else {
            this.knightTeleportInSprite.setPosition(Math.round(toX), Math.round(toVisualY));
            this.knightTeleportInSprite.setFlipX(this.facing === 1);
            this.knightTeleportInSprite.setAlpha(1);
            this.knightTeleportInSprite.setDepth(4.04 + toDepthOffset);
            this.knightTeleportInSprite.setVisible(true);
            if (this.anims.exists('knight-teleport-in')) {
              this.knightTeleportInSprite.play('knight-teleport-in', true);
            } else {
              this.knightTeleportInSprite.setFrame(4);
            }

            if (this.teleportGlowIn) {
              this.teleportGlowIn.setPosition(Math.round(toX), Math.round(toVisualY));
              this.teleportGlowIn.setFlipX(this.facing === 1);
              this.teleportGlowIn.setAlpha(0.7);
              this.teleportGlowIn.setDepth(4.03 + toDepthOffset);
              this.teleportGlowIn.setVisible(true);
              if (this.anims.exists('knight-teleport-glow-in')) {
                this.teleportGlowIn.play('knight-teleport-glow-in', true);
              } else {
                this.teleportGlowIn.setFrame(4);
              }
            }
          }

          this.spawnTeleportSparks(toX, toVisualY - 14, 12);
        }
      }

      // Sinkronkan glow serangan teleport menyala & lepaskan damage pada frame benturan
      if (this.teleportStrikeActive && this.teleportStrikeStarted) {
        if (!this.teleportStrikeHitDone && t >= strikeHitT) {
          this.teleportStrikeHitDone = true;
          this.executeTeleportStrikeHit(
            this.teleportStrikeX,
            this.teleportStrikeY,
            this.teleportStrikeFacing,
            strikeWeapon,
            this.teleportStrikeTargets,
          );
        }
        const strikeSprite = isHuman
          ? this.humanTeleportStrikeSprite
          : isSwordStrike
            ? this.knightTeleportSwordSprite
            : this.knightTeleportPunchSprite;
        const strikeGlow = isHuman
          ? null
          : isSwordStrike
            ? this.knightTeleportSwordGlow
            : this.knightTeleportPunchGlow;
        const strikeDur = 0.62;
        const elapsed = t - strikeStartT;
        if (strikeSprite && strikeSprite.visible) {
          if (elapsed >= strikeDur) {
            strikeSprite.setVisible(false);
            if (strikeGlow) strikeGlow.setVisible(false);
          } else {
            const baseX = isPassStrike ? this.teleportStrikeX : toX;
            const baseY = isPassStrike ? this.teleportStrikeY : toVisualY;
            const sf = this.teleportStrikeFacing;
            let frameIdx = 0;
            let alpha = 1;
            let jitterX = 0;
            if (isHuman) {
              const isKnifeTex = strikeSprite.texture.key === 'human_knife';
              const isPunchTex = strikeSprite.texture.key === 'human_punch';
              if (elapsed < 0.08) {
                frameIdx = isKnifeTex ? 4 : 0; alpha = 0.95; jitterX = -sf * 2;
              } else if (elapsed < 0.16) {
                frameIdx = isKnifeTex ? 4 : isPunchTex ? 1 : 0; alpha = 0.55; jitterX = sf * 2;
              } else if (elapsed < 0.28) {
                frameIdx = isKnifeTex ? 5 : isPunchTex ? 2 : 0; alpha = 1; jitterX = sf * 1;
              } else if (elapsed < 0.42) {
                frameIdx = isKnifeTex ? 6 : isPunchTex ? 3 : 0; alpha = 0.92; jitterX = 0;
              } else if (elapsed < 0.54) {
                frameIdx = isKnifeTex ? 6 : isPunchTex ? 4 : 0; alpha = 0.72; jitterX = sf * 1;
              } else {
                frameIdx = isKnifeTex ? 6 : 0;
                alpha = Math.max(0, 0.72 * (1 - (elapsed - 0.54) / 0.08));
                jitterX = sf * 2;
              }
            } else if (isSwordStrike) {
              // Koreografi 6-frame glitch flicker & tebasan pedang merah di posisi target:
              // 0=glitch, 1=lunge merah, 2=bulan sabit merah, 3=X-slash impact, 4=slice glitch, 5=follow-through
              if (elapsed < 0.06) {
                frameIdx = 0; alpha = 1; jitterX = -sf * 2;
              } else if (elapsed < 0.11) {
                frameIdx = 1; alpha = 0.96; jitterX = sf * 1;
              } else if (elapsed < 0.16) {
                frameIdx = 4; alpha = 1; jitterX = -sf * 3;
              } else if (elapsed < 0.2) {
                frameIdx = 0; alpha = 0.45; jitterX = sf * 2;
              } else if (elapsed < 0.3) {
                frameIdx = 2; alpha = 1; jitterX = 0;
              } else if (elapsed < 0.4) {
                frameIdx = 3; alpha = 1; jitterX = sf * 1;
              } else if (elapsed < 0.45) {
                frameIdx = 4; alpha = 0.92; jitterX = -sf * 2;
              } else if (elapsed < 0.52) {
                frameIdx = 5; alpha = 0.95; jitterX = sf * 1;
              } else if (elapsed < 0.57) {
                frameIdx = 4; alpha = 0.58; jitterX = -sf * 1;
              } else {
                frameIdx = 5;
                alpha = Math.max(0, 0.78 * (1 - (elapsed - 0.57) / 0.05));
                jitterX = sf * 2;
              }
            } else {
              // Koreografi 5-frame glitch flicker & pukulan merah di posisi target:
              // 0=glitch, 1=lunge punch, 2=hook/uppercut arc merah, 3=slice glitch, 4=impact burst
              if (elapsed < 0.06) {
                frameIdx = 0; alpha = 1; jitterX = -sf * 2;
              } else if (elapsed < 0.11) {
                frameIdx = 1; alpha = 0.96; jitterX = sf * 1;
              } else if (elapsed < 0.16) {
                frameIdx = 3; alpha = 1; jitterX = -sf * 3;
              } else if (elapsed < 0.2) {
                frameIdx = 0; alpha = 0.45; jitterX = sf * 2;
              } else if (elapsed < 0.31) {
                frameIdx = 4; alpha = 1; jitterX = sf * 1;
              } else if (elapsed < 0.42) {
                frameIdx = 2; alpha = 1; jitterX = 0;
              } else if (elapsed < 0.47) {
                frameIdx = 3; alpha = 0.92; jitterX = -sf * 2;
              } else if (elapsed < 0.53) {
                frameIdx = 2; alpha = 0.95; jitterX = sf * 1;
              } else if (elapsed < 0.57) {
                frameIdx = 3; alpha = 0.58; jitterX = -sf * 1;
              } else {
                frameIdx = 2;
                alpha = Math.max(0, 0.78 * (1 - (elapsed - 0.57) / 0.05));
                jitterX = sf * 2;
              }
            }
            strikeSprite.setFrame(frameIdx);
            strikeSprite.setAlpha(alpha);
            strikeSprite.setPosition(Math.round(baseX + jitterX), Math.round(baseY));
          }
        }

        // Efek flicker pada target yang terkena serangan teleport (pedang maupun pukulan)
        if (this.teleportStrikeHitDone && this.teleportStrikeTargets) {
          const hitElapsed = t - strikeHitT;
          const flickerDur = 0.28;
          for (let i = 0; i < this.teleportStrikeTargets.length; i += 1) {
            const item = this.teleportStrikeTargets[i];
            const spr =
              item.type === 'monster'
                ? this.monsterSprite
                : item.type === 'lorong-monster'
                  ? this.lorongMonsterSprite
                  : item.enemy
                    ? item.enemy.sprite
                    : null;
            const isDead =
              item.type === 'monster'
                ? this.monsterState === 'death'
                : item.type === 'lorong-monster'
                  ? this.lorongMonsterState === 'death'
                  : item.enemy && item.enemy.state === 'death';
            if (!spr || !spr.visible || isDead) continue;
            if (hitElapsed >= flickerDur) {
              spr.setAlpha(1);
              spr.clearTint();
            } else {
              const step = Math.floor(hitElapsed / 0.04);
              if (step % 3 === 0) {
                spr.setTintFill(0xffffff);
                spr.setAlpha(0.95);
              } else if (step % 3 === 1) {
                spr.setTintFill(0xff2e4c);
                spr.setAlpha(0.45);
              } else {
                spr.clearTint();
                spr.setAlpha(0.75);
              }
            }
          }
        }
      }

      // Haluskan fade glow siluet di titik asal
      if (this.teleportGlowOut) {
        if (t < 0.24) {
          const outProg = t / 0.24;
          this.teleportGlowOut.setAlpha(0.65 * (1 - outProg * 0.65));
        } else {
          this.teleportGlowOut.setVisible(false);
        }
      }

      if (t >= 0.24 && this.knightTeleportOutSprite && this.knightTeleportOutSprite.visible) {
        this.knightTeleportOutSprite.setVisible(false);
      }
      if (this.humanTeleportOutSprite && this.humanTeleportOutSprite.visible) {
        if (t < 0.24) {
          this.applyHumanTeleportBlinkSprite(this.humanTeleportOutSprite, fromX, fromVisualY, t / 0.24, true);
        } else {
          this.humanTeleportOutSprite.setVisible(false);
        }
      }
      if (isHuman) {
        this.updateHumanTeleportDashGhost(t, arriveT, fromX, fromVisualY, toX, toVisualY);
      }
      if (isHuman && this.humanTeleportInSprite && this.teleportArrived && !isArrivalStrike) {
        const inProg = Phaser.Math.Clamp((t - arriveT) / Math.max(0.01, this.teleportDuration - arriveT), 0, 1);
        this.applyHumanTeleportBlinkSprite(this.humanTeleportInSprite, toX, toVisualY, inProg, false);
        this.humanTeleportInSprite.setVisible(inProg < 0.97);
      }

      // Haluskan fade glow siluet di titik tujuan (sembunyikan hanya saat arrival strike menggantikan teleport-in)
      if (this.teleportGlowIn && this.teleportArrived && !isArrivalStrike) {
        const inProg = Phaser.Math.Clamp((t - arriveT) / (this.teleportDuration - arriveT), 0, 1);
        const fade = 1 - inProg;
        this.teleportGlowIn.setAlpha(0.7 * fade);
        this.teleportGlowIn.setVisible(fade > 0.03);
      }

      // Cincin portal tipis di permukaan jalan + kilatan garis tebasan merah saat berpapasan A -> B -> C
      if (this.teleportGfx) {
        const g = this.teleportGfx;
        g.clear();
        g.setDepth(3.5 + (this.teleportArrived ? toDepthOffset : fromDepthOffset));

        // Kilatan efek benturan melintasi target saat teleport mengenai musuh (X-slash untuk pedang, shockwave untuk punch)
        if (this.teleportStrikeHitDone) {
          const hitElapsed = t - strikeHitT;
          const hitFxDur = 0.24;
          if (hitElapsed >= 0 && hitElapsed < hitFxDur) {
            const sp = hitElapsed / hitFxDur;
            const sa = 1 - sp;
            const sx = Math.round(isPassStrike ? this.teleportStrikeX : toX);
            const sy = Math.round((isPassStrike ? this.teleportStrikeY : toVisualY) - 18);
            const prevDepth = 4 + ((isPassStrike ? this.teleportStrikeY : toY) - C.ROAD_MIN_Y) * 0.01 + 0.0004;
            g.setDepth(prevDepth);
            if (isSwordStrike) {
              const reachX = 28 + sp * 18;
              const reachY = 12 + sp * 6;
              g.lineStyle(5 * sa + 1, 0xdc2626, sa * 0.52);
              g.beginPath();
              g.moveTo(sx - reachX, sy + reachY * 0.45);
              g.lineTo(sx + reachX, sy - reachY * 0.45);
              g.strokePath();
              g.lineStyle(2.2 * sa + 0.5, 0xff4d6d, sa * 0.92);
              g.beginPath();
              g.moveTo(sx - reachX * 0.92, sy + reachY * 0.4);
              g.lineTo(sx + reachX * 0.92, sy - reachY * 0.4);
              g.strokePath();
              g.lineStyle(1, 0xfff1f2, sa);
              g.beginPath();
              g.moveTo(sx - reachX * 0.78, sy + reachY * 0.34);
              g.lineTo(sx + reachX * 0.78, sy - reachY * 0.34);
              g.strokePath();
              g.lineStyle(3.2 * sa + 0.6, 0xef4444, sa * 0.7);
              g.beginPath();
              g.moveTo(sx - reachX * 0.55, sy - reachY * 0.78);
              g.lineTo(sx + reachX * 0.55, sy + reachY * 0.78);
              g.strokePath();
              g.lineStyle(1, 0xfff1f2, sa * 0.95);
              g.beginPath();
              g.moveTo(sx - reachX * 0.45, sy - reachY * 0.65);
              g.lineTo(sx + reachX * 0.45, sy + reachY * 0.65);
              g.strokePath();
            } else {
              // Shockwave ring + starburst punch merah-putih di posisi benturan
              const px = Math.round(sx + this.teleportStrikeFacing * 10);
              const r = 10 + sp * 22;
              g.lineStyle(4 * sa + 1, 0xdc2626, sa * 0.55);
              g.strokeCircle(px, sy, r);
              g.lineStyle(1.8 * sa + 0.4, 0xff4d6d, sa * 0.95);
              g.strokeCircle(px, sy, r * 0.88);
              g.lineStyle(1, 0xfff1f2, sa);
              g.strokeCircle(px, sy, r * 0.74);
              for (let k = 0; k < 4; k += 1) {
                const ang = (k * Math.PI) / 4;
                const r1 = 4 + sp * 6;
                const r2 = 16 + sp * 18;
                g.lineStyle(k % 2 === 0 ? 1.8 : 1.1, k % 2 === 0 ? 0xfff1f2 : 0xff4d6d, sa * 0.95);
                g.beginPath();
                g.moveTo(px + Math.cos(ang) * r1, sy + Math.sin(ang) * r1);
                g.lineTo(px + Math.cos(ang) * r2, sy + Math.sin(ang) * r2);
                g.moveTo(px - Math.cos(ang) * r1, sy - Math.sin(ang) * r1);
                g.lineTo(px - Math.cos(ang) * r2, sy - Math.sin(ang) * r2);
                g.strokePath();
              }
            }
          }
        }

        if (isPassStrike && t < 0.46) {
          const trailEnd = 0.42;
          const trailP = Phaser.Math.Clamp((t - 0.04) / trailEnd, 0, 1);
          const trailA = (1 - trailP) * 0.88;
          const sy1 = Math.round(fromVisualY - 18);
          const sy2 = Math.round(toVisualY - 18);
          g.lineStyle(5 * (1 - trailP * 0.45), 0xdc2626, trailA * 0.28);
          g.beginPath();
          g.moveTo(Math.round(fromX), sy1);
          g.lineTo(Math.round(toX), sy2);
          g.strokePath();
          g.lineStyle(2.2 * (1 - trailP * 0.5), 0xff4d5e, trailA * 0.72);
          g.beginPath();
          g.moveTo(Math.round(fromX), sy1);
          g.lineTo(Math.round(toX), sy2);
          g.strokePath();
          g.lineStyle(1, 0xffd6db, trailA);
          g.beginPath();
          g.moveTo(Math.round(fromX), sy1);
          g.lineTo(Math.round(toX), sy2);
          g.strokePath();
        }

        if (isHuman) {
          this.drawHumanTeleportBlinkFx(g, t, arriveT, this.teleportDuration, fromX, fromVisualY, toX, toVisualY);
        } else {
          if (t < 0.24) {
            const p = t / 0.24;
            const ringA = (1 - p) * 0.55;
            const rx = 10 + p * 16;
            const ry = 2.8 + p * 4;
            g.lineStyle(1.2, 0xef4444, ringA);
            g.strokeEllipse(Math.round(fromX), Math.round(fromVisualY), rx * 2, ry * 2);
          }

          if (this.teleportArrived) {
            const p = Phaser.Math.Clamp((t - arriveT) / (this.teleportDuration - arriveT), 0, 1);
            const ringA = (1 - p) * 0.6;
            const rx = 9 + p * 18;
            const ry = 2.5 + p * 4.5;
            g.lineStyle(1.2, 0xef4444, ringA);
            g.strokeEllipse(Math.round(toX), Math.round(toVisualY), rx * 2, ry * 2);
          }
        }
      }

      // Perbarui posisi & transparansi bayangan kaki (jaga skala & offset normal agar tidak mengecil lalu melonjak)
      if (this.playerShadow) {
        if (!this.teleportArrived) {
          const fadeOut = Math.max(0.1, 1 - t / arriveT);
          const fromShadowScale = Math.max(0.45, 1 - fromZ / 95);
          this.playerShadow.setPosition(fromX, fromY - 0.8);
          this.playerShadow.setDepth(3 + fromDepthOffset);
          this.playerShadow.setScale((34 * fromShadowScale) / 48, 0.42 * fromShadowScale);
          this.playerShadow.setAlpha(0.86 * fromShadowScale * fadeOut);
        } else {
          const fadeIn = Math.min(1, (t - arriveT) / 0.15);
          const toShadowScale = Math.max(0.45, 1 - toZ / 95);
          this.playerShadow.setPosition(toX, toY - 0.8);
          this.playerShadow.setDepth(3 + toDepthOffset);
          this.playerShadow.setScale((34 * toShadowScale) / 48, 0.42 * toShadowScale);
          this.playerShadow.setAlpha(0.86 * toShadowScale * fadeIn);
        }
      }

      if (t >= this.teleportDuration) {
        if (this.teleportStrikeActive && !this.teleportStrikeHitDone) {
          this.teleportStrikeHitDone = true;
          this.executeTeleportStrikeHit(
            this.teleportStrikeX,
            this.teleportStrikeY,
            this.teleportStrikeFacing,
            strikeWeapon,
            this.teleportStrikeTargets,
          );
        }
        const savedAutoRun = this.teleportPreserveAutoRun;
        const savedRunDir = this.teleportPreserveRunDir;
        this.resetKnightTeleport();
        this.teleportPreserveAutoRun = savedAutoRun;
        this.teleportPreserveRunDir = savedRunDir;
        this.resumeKnightMovementAfterTeleport();
        this.teleportPreserveAutoRun = false;
        this.teleportPreserveRunDir = 0;
        PG.hud.syncHud();
      }
    },

  };
})();
