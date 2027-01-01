(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const S = PG.sprites;
  const appState = PG.state;
  PG.sceneMixins = PG.sceneMixins || {};

  PG.sceneMixins.visualSync = {
    getAnimPrefix() {
      return appState.weapon === 'knife' ? 'player-knife' : 'player';
    },

    getKnifeAnimKey(baseKey) {
      const wantDagger = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      if (wantDagger) return baseKey;
      const plainKey = baseKey.replace(/^knife-/, 'knife-plain-');
      return this.anims && this.anims.exists(plainKey) ? plainKey : baseKey;
    },

    resetHumanKnifeSpriteToReady() {
      if (!this.humanKnifeSprite) return;
      const wantDagger = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const baseTex = wantDagger || !this.textures.exists('human_knife_plain') ? 'human_knife' : 'human_knife_plain';
      if (this.humanKnifeSprite.anims) this.humanKnifeSprite.anims.stop();
      if (this.textures.exists(baseTex)) {
        this.humanKnifeSprite.setTexture(baseTex, 3);
      } else {
        this.humanKnifeSprite.setFrame(3);
      }
    },

    syncKnifeSkin(force = false) {
      const wantDagger = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
      const swapSprite = (sprite, daggerTex, plainTex) => {
        if (!sprite || !sprite.texture) return;
        const curTex = sprite.texture.key;
        const comboMatch =
          sprite === this.humanKnifeSprite ? curTex.match(/^human_knife(?:_plain)?(_combo[23])$/) : null;
        const resolvedDaggerTex = comboMatch ? `human_knife${comboMatch[1]}` : daggerTex;
        const resolvedPlainTex = comboMatch ? `human_knife_plain${comboMatch[1]}` : plainTex;
        const desiredTex = wantDagger || !this.textures.exists(resolvedPlainTex) ? resolvedDaggerTex : resolvedPlainTex;
        if (curTex === desiredTex || !this.textures.exists(desiredTex)) return;
        const frameIdx = sprite.frame ? Number(sprite.frame.name) : 0;
        const anims = sprite.anims;
        const curAnim = anims && anims.isPlaying && anims.currentAnim ? anims.currentAnim.key : null;
        const curProgress = curAnim ? anims.getProgress() : 0;
        const curTimeScale = anims ? anims.timeScale : 1;
        sprite.setTexture(desiredTex, Number.isFinite(frameIdx) ? frameIdx : 0);
        if (curAnim && anims) {
          const baseAnim = curAnim.replace(/^knife-plain-/, 'knife-');
          const nextAnim = wantDagger
            ? baseAnim
            : this.anims.exists(baseAnim.replace(/^knife-/, 'knife-plain-'))
              ? baseAnim.replace(/^knife-/, 'knife-plain-')
              : baseAnim;
          if (this.anims.exists(nextAnim)) {
            sprite.play(nextAnim, false);
            anims.setProgress(curProgress);
            anims.timeScale = curTimeScale;
          }
        }
      };
      swapSprite(this.humanKnifeSprite, 'human_knife', 'human_knife_plain');
      swapSprite(this.humanKnifeWalkSprite, 'human_knife_walk', 'human_knife_plain_walk');
      swapSprite(this.humanKnifeCarrySprite, 'human_knife_carry', 'human_knife_plain_carry');
      swapSprite(this.humanKnifeRunStowSprite, 'human_knife_run_stow', 'human_plain_knife_run_stow');
      const hadPrev = typeof this.knifeSkinIsDagger === 'boolean';
      const changed = hadPrev && this.knifeSkinIsDagger !== wantDagger;
      this.knifeSkinIsDagger = wantDagger;
      if (changed && this.spawnKnifeTransitionFx) {
        this.spawnKnifeTransitionFx(wantDagger ? 'toDagger' : 'toPlain');
      }
      if ((changed || !hadPrev || force) && PG.hud && PG.hud.syncHud && appState.form !== 'knight' && appState.weapon === 'knife') {
        PG.hud.syncHud();
      }
    },

    getKnifeTransitionAnchor() {
      if (this.humanTeleportWeaponActive && this.humanTeleportWeapon) {
        const w = this.humanTeleportWeapon;
        const isDropped = w.phase === 'dropped';
        return {
          x: w.x,
          y: isDropped ? w.groundY - 2 : w.groundY - (w.heightOffset || 0),
          groundY: w.groundY,
          thrown: true,
        };
      }
      const pos = this.getHumanTeleportOriginPos
        ? this.getHumanTeleportOriginPos()
        : { x: this.player.x + this.facing * 9.8, y: this.playerGroundY - (this.playerJumpZ || 0) - 15.6 };
      return {
        x: pos.x,
        y: pos.y,
        groundY: this.playerGroundY,
        thrown: false,
      };
    },

    spawnKnifeTransitionFx(mode) {
      if (!this.isPlaying || !this.player) return;
      const thrownActive = Boolean(this.humanTeleportWeaponActive && this.humanTeleportWeapon);
      const holdingKnife =
        appState.form !== 'knight' &&
        appState.weapon === 'knife' &&
        !this.isTeleporting &&
        !(this.inLorong && this.lorongFocusActive);
      if (!holdingKnife && !thrownActive) return;

      const anchor = this.getKnifeTransitionAnchor();
      const particles = [];
      if (mode === 'toDagger') {
        // 6 percik bara halus melayang lembut ke atas di sekitar bilah
        for (let i = 0; i < 6; i += 1) {
          const ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.55;
          const dist = 2 + Math.random() * 4.5;
          particles.push({
            x: anchor.x + Math.cos(ang) * dist,
            y: anchor.y + Math.sin(ang) * dist * 0.65,
            vx: Math.cos(ang) * (4 + Math.random() * 7),
            vy: -10 - Math.random() * 14,
            size: 0.9 + Math.random() * 0.9,
            delay: Math.random() * 0.08,
            life: 0.36 + Math.random() * 0.22,
            phase: Math.random() * Math.PI * 2,
            color: i % 3 === 0 ? 0xfee2e2 : 0xf87171,
            alpha: 0.5 + Math.random() * 0.28,
          });
        }
      } else {
        // 11 butiran debu halus melayang alami saat energi belati memudar
        const dustColors = [0xd6d3d1, 0xcbd5e1, 0x9ca3af, 0xe2b4b8];
        for (let i = 0; i < 11; i += 1) {
          const ox = (Math.random() - 0.5) * 11;
          const oy = (Math.random() - 0.5) * 7;
          particles.push({
            x: anchor.x + ox,
            y: anchor.y + oy,
            vx: ox * 0.45 + (Math.random() - 0.5) * 8,
            vy: -7 - Math.random() * 12,
            size: 0.85 + Math.random() * 1.15,
            delay: Math.random() * 0.14,
            life: 0.42 + Math.random() * 0.32,
            phase: Math.random() * Math.PI * 2,
            freq: 4.5 + Math.random() * 3.5,
            color: i < 3 ? dustColors[3] : dustColors[i % 3],
            alpha: 0.42 + Math.random() * 0.26,
          });
        }
      }
      this.knifeTransitionFx = {
        mode,
        age: 0,
        dur: mode === 'toDagger' ? 0.62 : 0.78,
        particles,
        anchorX: anchor.x,
        anchorY: anchor.y,
        groundY: anchor.groundY,
      };
      if (!this.knifeTransitionFxGfx && this.add && this.add.graphics) {
        this.knifeTransitionFxGfx = this.add.graphics();
      }
    },

    updateKnifeTransitionFx(timeSec) {
      const fx = this.knifeTransitionFx;
      const g = this.knifeTransitionFxGfx;
      const dt = Number.isFinite(this._knifeFxLastTime)
        ? Phaser.Math.Clamp(timeSec - this._knifeFxLastTime, 0, 0.05)
        : 0.016;
      this._knifeFxLastTime = timeSec;
      if (!fx) {
        if (g) g.clear();
        return;
      }
      const thrownActive = Boolean(this.humanTeleportWeaponActive && this.humanTeleportWeapon);
      const holdingKnife = appState.form !== 'knight' && appState.weapon === 'knife';
      if (!this.isPlaying || (!holdingKnife && !thrownActive)) {
        this.knifeTransitionFx = null;
        if (g) g.clear();
        return;
      }
      fx.age += dt;
      if (fx.age >= fx.dur) {
        this.knifeTransitionFx = null;
        if (g) g.clear();
        return;
      }
      if (!g) return;
      g.clear();

      const anchor = this.getKnifeTransitionAnchor();
      const depthOffset = (anchor.groundY - C.ROAD_MIN_Y) * 0.01;
      g.setDepth(4 + depthOffset + 0.0004);

      const t = Phaser.Math.Clamp(fx.age / fx.dur, 0, 1);

      if (fx.mode === 'toDagger') {
        // Envelope lembut: naik halus (0..0.22), lalu memudar natural (0.22..1.0)
        const env =
          t < 0.22
            ? Math.sin((t / 0.22) * (Math.PI / 2))
            : Math.pow(1 - (t - 0.22) / 0.78, 1.75);
        const ax = anchor.x;
        const ay = anchor.y;
        const expand = 0.85 + t * 0.55;

        // 3 lapis bloom elips merah lembut mengikuti bilah
        g.fillStyle(0x991b1b, 0.14 * env);
        g.fillEllipse(ax, ay, 24 * expand, 13 * expand);
        g.fillStyle(0xef4444, 0.24 * env);
        g.fillEllipse(ax, ay, 14.5 * expand, 8.2 * expand);
        g.fillStyle(0xfee2e2, 0.36 * env);
        g.fillEllipse(ax, ay, 6.2 * (0.9 + t * 0.25), 3.6 * (0.9 + t * 0.25));

        // Kilau bintang 4 titik tipis (tapered diamond)
        const rayLen = (4.2 + t * 4.5) * (1 - t * 0.32);
        const rayW = 0.75 * env;
        g.fillStyle(0xffe4e6, 0.58 * env);
        g.beginPath();
        g.moveTo(ax, ay - rayLen);
        g.lineTo(ax + rayW, ay);
        g.lineTo(ax, ay + rayLen);
        g.lineTo(ax - rayW, ay);
        g.closePath();
        g.fillPath();
        g.beginPath();
        g.moveTo(ax - rayLen * 1.2, ay);
        g.lineTo(ax, ay - rayW);
        g.lineTo(ax + rayLen * 1.2, ay);
        g.lineTo(ax, ay + rayW);
        g.closePath();
        g.fillPath();

        // Bara merah kecil mengapung ke atas
        for (let i = 0; i < fx.particles.length; i += 1) {
          const p = fx.particles[i];
          const pa = fx.age - p.delay;
          if (pa <= 0 || pa >= p.life) continue;
          const pt = pa / p.life;
          const pf = Math.sin(pt * Math.PI);
          p.x += (p.vx + Math.sin(fx.age * 7 + p.phase) * 5) * dt;
          p.y += p.vy * dt;
          const r = p.size * (1 - pt * 0.45);
          g.fillStyle(p.color, p.alpha * pf);
          g.fillCircle(p.x, p.y, r);
        }
      } else {
        // Transisi belati -> pisau biasa: kepulan tipis & debu halus berterbangan
        const puffT = Math.min(1, fx.age / 0.42);
        if (puffT < 1) {
          const puffEnv = Math.sin(puffT * Math.PI) * (1 - puffT * 0.4);
          g.fillStyle(0x94a3b8, 0.1 * puffEnv);
          g.fillEllipse(
            fx.anchorX,
            fx.anchorY - puffT * 3.5,
            13 + puffT * 9,
            6.5 + puffT * 5,
          );
        }
        for (let i = 0; i < fx.particles.length; i += 1) {
          const p = fx.particles[i];
          const pa = fx.age - p.delay;
          if (pa <= 0 || pa >= p.life) continue;
          const pt = pa / p.life;
          const fade = Math.pow(1 - pt, 1.35) * Math.min(1, pt * 5);
          // Angin lembut ke atas & sedikit berayun horizontal
          p.vx *= Math.pow(0.28, dt);
          p.vy *= Math.pow(0.62, dt);
          p.x += (p.vx + Math.sin(fx.age * p.freq + p.phase) * 7.5 + 3.2) * dt;
          p.y += p.vy * dt;
          const rx = p.size * (1 - pt * 0.55);
          const ry = rx * 0.72;
          g.fillStyle(p.color, p.alpha * fade);
          g.fillEllipse(p.x, p.y, Math.max(0.5, rx * 2), Math.max(0.4, ry * 2));
        }
      }
    },

    getActiveDisplaySprite() {
      if (appState.form === 'knight') {
        if (this.knightDetransformMaskRunSprite && this.knightDetransformMaskRunSprite.visible) {
          return this.knightDetransformMaskRunSprite;
        }
        if (this.knightDetransformMaskWalkSprite && this.knightDetransformMaskWalkSprite.visible) {
          return this.knightDetransformMaskWalkSprite;
        }
        if (this.knightDetransformMaskIdleSprite && this.knightDetransformMaskIdleSprite.visible) {
          return this.knightDetransformMaskIdleSprite;
        }
        if (this.knightDetransformRunSprite && this.knightDetransformRunSprite.visible) {
          return this.knightDetransformRunSprite;
        }
        if (this.knightDetransformWalkSprite && this.knightDetransformWalkSprite.visible) {
          return this.knightDetransformWalkSprite;
        }
        if (this.knightDetransformIdleSprite && this.knightDetransformIdleSprite.visible) {
          return this.knightDetransformIdleSprite;
        }
        if (this.knightDashSprite && this.knightDashSprite.visible) {
          return this.knightDashSprite;
        }
        if (this.knightBlockSprite && this.knightBlockSprite.visible) {
          return this.knightBlockSprite;
        }
        if (this.knightSwordWalkSprite && this.knightSwordWalkSprite.visible) {
          return this.knightSwordWalkSprite;
        }
        if (this.knightSwordCarrySprite && this.knightSwordCarrySprite.visible) {
          return this.knightSwordCarrySprite;
        }
        if (this.knightSwordSprite && this.knightSwordSprite.visible) {
          return this.knightSwordSprite;
        }
        if (this.knightPunchWalkSprite && this.knightPunchWalkSprite.visible) {
          return this.knightPunchWalkSprite;
        }
        if (this.knightFightSprite && this.knightFightSprite.visible) {
          return this.knightFightSprite;
        }
        if (this.knightRunSprite && this.knightRunSprite.visible) {
          return this.knightRunSprite;
        }
        if (this.knightSprite) {
          return this.knightSprite;
        }
      }
      if (this.humanDeathSprite && this.humanDeathSprite.visible) {
        return this.humanDeathSprite;
      }
      if (this.humanDrinkSprite && this.humanDrinkSprite.visible) {
        return this.humanDrinkSprite;
      }
      if (this.humanMaskEquipSprite && this.humanMaskEquipSprite.visible) {
        return this.humanMaskEquipSprite;
      }
      if (this.humanAirThrowSprite && this.humanAirThrowSprite.visible) {
        return this.humanAirThrowSprite;
      }
      if (this.humanThrowSprite && this.humanThrowSprite.visible) {
        return this.humanThrowSprite;
      }
      if (this.humanPickupSprite && this.humanPickupSprite.visible) {
        return this.humanPickupSprite;
      }
      if (this.humanFallSprite && this.humanFallSprite.visible) {
        return this.humanFallSprite;
      }
      if (this.humanJumpUpSprite && this.humanJumpUpSprite.visible) {
        return this.humanJumpUpSprite;
      }
      if (this.humanJumpSprite && this.humanJumpSprite.visible) {
        return this.humanJumpSprite;
      }
      if (this.humanTransformMaskRunSprite && this.humanTransformMaskRunSprite.visible) {
        return this.humanTransformMaskRunSprite;
      }
      if (this.humanTransformMaskWalkSprite && this.humanTransformMaskWalkSprite.visible) {
        return this.humanTransformMaskWalkSprite;
      }
      if (this.humanTransformMaskIdleSprite && this.humanTransformMaskIdleSprite.visible) {
        return this.humanTransformMaskIdleSprite;
      }
      if (this.humanTransformRunSprite && this.humanTransformRunSprite.visible) {
        return this.humanTransformRunSprite;
      }
      if (this.humanTransformWalkSprite && this.humanTransformWalkSprite.visible) {
        return this.humanTransformWalkSprite;
      }
      if (this.humanTransformIdleSprite && this.humanTransformIdleSprite.visible) {
        return this.humanTransformIdleSprite;
      }
      if (this.humanDashStabSprite && this.humanDashStabSprite.visible) {
        return this.humanDashStabSprite;
      }
      if (this.humanDodgeBackSprite && this.humanDodgeBackSprite.visible) {
        return this.humanDodgeBackSprite;
      }
      if (this.humanDashSprite && this.humanDashSprite.visible) {
        return this.humanDashSprite;
      }
      if (this.humanBlockMaskSprite && this.humanBlockMaskSprite.visible) {
        return this.humanBlockMaskSprite;
      }
      if (this.humanBlockSprite && this.humanBlockSprite.visible) {
        return this.humanBlockSprite;
      }
      if (this.humanPunchWalkSprite && this.humanPunchWalkSprite.visible) {
        return this.humanPunchWalkSprite;
      }
      if (this.humanPunchSprite && this.humanPunchSprite.visible) {
        return this.humanPunchSprite;
      }
      if (this.humanKnifeWalkSprite && this.humanKnifeWalkSprite.visible) {
        return this.humanKnifeWalkSprite;
      }
      if (this.humanKnifeCarrySprite && this.humanKnifeCarrySprite.visible) {
        return this.humanKnifeCarrySprite;
      }
      if (this.humanKnifeRunStowSprite && this.humanKnifeRunStowSprite.visible) {
        return this.humanKnifeRunStowSprite;
      }
      if (this.humanPistolRunStowSprite && this.humanPistolRunStowSprite.visible) {
        return this.humanPistolRunStowSprite;
      }
      if (this.humanKnifeSprite && this.humanKnifeSprite.visible) {
        return this.humanKnifeSprite;
      }
      if (this.humanPistolWalkSprite && this.humanPistolWalkSprite.visible) {
        return this.humanPistolWalkSprite;
      }
      if (this.humanPistolCarrySprite && this.humanPistolCarrySprite.visible) {
        return this.humanPistolCarrySprite;
      }
      if (this.humanPistolSprite && this.humanPistolSprite.visible) {
        return this.humanPistolSprite;
      }
      if (this.humanRunSprite && this.humanRunSprite.visible) {
        return this.humanRunSprite;
      }
      if (this.humanSprite && this.humanSprite.visible) {
        return this.humanSprite;
      }
      if (this.humanIdleSprite) {
        return this.humanIdleSprite;
      }
      if (this.humanSprite) {
        return this.humanSprite;
      }
      return this.player;
    },

    syncActiveFormSprite(timeSec, onGround, vx, isRunning = false) {
      if (this.syncKnifeSkin) this.syncKnifeSkin();
      if (this.updateKnifeTransitionFx) this.updateKnifeTransitionFx(timeSec);
      const isKnight = appState.form === 'knight' && Boolean(this.knightSprite);
      const isKnightSwordAction =
        isKnight &&
        Boolean(this.knightSwordSprite) &&
        (this.knightSwordPhase === 'summoning' ||
          this.knightSwordPhase === 'sheathing' ||
          this.knightSwordPhase === 'slashing');
      const detIdleSpr = appState.wearingMask && this.knightDetransformMaskIdleSprite
        ? this.knightDetransformMaskIdleSprite
        : this.knightDetransformIdleSprite;
      const detWalkSpr = appState.wearingMask && this.knightDetransformMaskWalkSprite
        ? this.knightDetransformMaskWalkSprite
        : this.knightDetransformWalkSprite;
      const detRunSpr = appState.wearingMask && this.knightDetransformMaskRunSprite
        ? this.knightDetransformMaskRunSprite
        : this.knightDetransformRunSprite;
      const useKnightDetransformSheet =
        isKnight &&
        this.transformTimer > 0 &&
        this.transformPhase === 'detransform' &&
        !this.transformSwapped &&
        Boolean(detIdleSpr || detWalkSpr || detRunSpr);
      const detransformSprite = useKnightDetransformSheet
        ? Math.abs(vx) > 8 && isRunning
          ? detRunSpr || detWalkSpr || detIdleSpr
          : Math.abs(vx) > 8
            ? detWalkSpr || detRunSpr || detIdleSpr
            : detIdleSpr || detWalkSpr || detRunSpr
        : null;
      const useKnightDashSheet =
        isKnight &&
        !useKnightDetransformSheet &&
        Boolean(this.knightDashSprite) &&
        this.isDashing;
      const useKnightBlockSheet =
        isKnight &&
        !useKnightDashSheet &&
        Boolean(this.knightBlockSprite) &&
        this.isBlocking;
      const isKnightWalking = Boolean(this.isMoveInputHeld && Math.hypot(vx, this.playerVy || 0) > 8);
      const useKnightPunchWalkSheet =
        isKnight &&
        !useKnightDashSheet &&
        !this.isBlocking &&
        !isKnightSwordAction &&
        Boolean(this.knightPunchWalkSprite) &&
        appState.knightWeapon === 'unarmed' &&
        onGround &&
        isKnightWalking &&
        (this.isKnightFighting || this.shootAnimTimer > 0);
      const useKnightFightSheet =
        isKnight &&
        !useKnightDashSheet &&
        !this.isBlocking &&
        !isKnightSwordAction &&
        !useKnightPunchWalkSheet &&
        Boolean(this.knightFightSprite) &&
        this.isKnightFighting;
      const useKnightSwordWalkSheet =
        isKnight &&
        !this.isBlocking &&
        !useKnightPunchWalkSheet &&
        !useKnightFightSheet &&
        Boolean(this.knightSwordWalkSprite) &&
        appState.knightWeapon === 'sword' &&
        onGround &&
        isKnightWalking &&
        (this.knightSwordPhase === 'slashing' || this.shootAnimTimer > 0) &&
        this.knightSwordPhase !== 'summoning' &&
        this.knightSwordPhase !== 'sheathing';
      const useKnightSwordCarrySheet =
        isKnight &&
        !useKnightDashSheet &&
        !this.isBlocking &&
        !useKnightPunchWalkSheet &&
        !useKnightFightSheet &&
        !useKnightSwordWalkSheet &&
        !isKnightSwordAction &&
        Boolean(this.knightSwordCarrySprite) &&
        appState.knightWeapon === 'sword' &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        Math.abs(vx) > 8;
      const useKnightSwordSheet =
        isKnight &&
        !this.isBlocking &&
        !useKnightPunchWalkSheet &&
        !useKnightFightSheet &&
        !useKnightSwordWalkSheet &&
        !useKnightSwordCarrySheet &&
        Boolean(this.knightSwordSprite) &&
        (isKnightSwordAction ||
          (appState.knightWeapon === 'sword' &&
            (Math.abs(vx) <= 8 || !onGround || this.shootAnimTimer > 0)));
      const isKnightMoving =
        isKnight &&
        !this.isBlocking &&
        !useKnightPunchWalkSheet &&
        !useKnightFightSheet &&
        !useKnightSwordWalkSheet &&
        !useKnightSwordCarrySheet &&
        !useKnightSwordSheet &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        Math.abs(vx) > 8;
      const useKnightRunSheet =
        isKnight &&
        !this.isBlocking &&
        !useKnightPunchWalkSheet &&
        !useKnightFightSheet &&
        !useKnightSwordWalkSheet &&
        !useKnightSwordCarrySheet &&
        !useKnightSwordSheet &&
        Boolean(this.knightRunSprite) &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        ((isKnightMoving && isRunning) ||
          this.knightWalkPhase === 'starting-run' ||
          this.knightWalkPhase === 'stopping-run' ||
          (this.knightWalkPhase === 'running' && Math.abs(vx) <= 8));
      const isPistolAction =
        !isKnight &&
        Boolean(this.humanPistolSprite) &&
        (this.humanPistolPhase === 'drawing' ||
          this.humanPistolPhase === 'holstering' ||
          this.humanPistolPhase === 'shooting');
      const isKnifeAction =
        !isKnight &&
        Boolean(this.humanKnifeSprite) &&
        (this.humanKnifePhase === 'drawing' ||
          this.humanKnifePhase === 'sheathing' ||
          this.humanKnifePhase === 'slashing');
      const useHumanDeathSheet =
        !isKnight &&
        Boolean(this.humanDeathSprite) &&
        this.isPlayerDying;
      const trIdleSpr = appState.wearingMask && this.humanTransformMaskIdleSprite
        ? this.humanTransformMaskIdleSprite
        : this.humanTransformIdleSprite;
      const trWalkSpr = appState.wearingMask && this.humanTransformMaskWalkSprite
        ? this.humanTransformMaskWalkSprite
        : this.humanTransformWalkSprite;
      const trRunSpr = appState.wearingMask && this.humanTransformMaskRunSprite
        ? this.humanTransformMaskRunSprite
        : this.humanTransformRunSprite;
      const useHumanTransformSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        this.transformTimer > 0 &&
        this.transformMode !== 'armor-break' &&
        this.transformTargetForm === 'knight' &&
        !this.transformSwapped &&
        Boolean(trIdleSpr || trWalkSpr || trRunSpr);
      const transformSprite = useHumanTransformSheet
        ? Math.abs(vx) > 8 && isRunning
          ? trRunSpr || trWalkSpr || trIdleSpr
          : Math.abs(vx) > 8
            ? trWalkSpr || trRunSpr || trIdleSpr
            : trIdleSpr || trWalkSpr || trRunSpr
        : null;
      const useHumanDrinkSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        Boolean(this.humanDrinkSprite) &&
        this.isDrinking;
      const useHumanMaskEquipSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        !useHumanDrinkSheet &&
        Boolean(this.humanMaskEquipSprite) &&
        this.isMaskEquipAnim;
      const useHumanPickupSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        !useHumanDrinkSheet &&
        !useHumanMaskEquipSheet &&
        Boolean(this.humanPickupSprite) &&
        this.isHumanPickingUp;
      const useHumanThrowSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        !useHumanDrinkSheet &&
        !useHumanMaskEquipSheet &&
        !useHumanPickupSheet &&
        Boolean(this.humanThrowSprite || this.humanAirThrowSprite) &&
        this.isHumanThrowing;
      const useHumanFallSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        !useHumanDrinkSheet &&
        !useHumanMaskEquipSheet &&
        !useHumanPickupSheet &&
        !useHumanThrowSheet &&
        !this.isDashing &&
        !this.isBlocking &&
        Boolean(this.humanFallSprite) &&
        Boolean(this.humanFallActive || this.humanFallLandingTimer > 0);
      const wantsHumanJumpSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanTransformSheet &&
        !useHumanDrinkSheet &&
        !useHumanPickupSheet &&
        !useHumanThrowSheet &&
        !useHumanFallSheet &&
        !this.isDashing &&
        !this.isBlocking &&
        !this.isPunching &&
        !(this.shootAnimTimer > 0) &&
        !this.isPistolAiming &&
        Boolean(this.humanJumpActive || this.humanJumpLandingTimer > 0);
      const useHumanJumpUpSheet =
        wantsHumanJumpSheet &&
        Boolean(this.humanJumpIsVertical) &&
        Boolean(this.humanJumpUpSprite);
      const useHumanJumpSheet =
        wantsHumanJumpSheet &&
        !useHumanJumpUpSheet &&
        Boolean(this.humanJumpSprite);
      const useHumanDashSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDrinkSheet &&
        !useHumanThrowSheet &&
        Boolean(this.humanDashSprite || this.humanDodgeBackSprite || this.humanDashStabSprite) &&
        this.isDashing;
      const useHumanBlockSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        Boolean(this.humanBlockSprite || this.humanBlockMaskSprite) &&
        this.isBlocking;
      const useHumanBlockMaskSheet =
        useHumanBlockSheet &&
        Boolean(appState.wearingMask) &&
        Boolean(this.humanBlockMaskSprite);
      const useHumanPunchWalkSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        Boolean(this.humanPunchWalkSprite) &&
        appState.weapon === 'unarmed' &&
        onGround &&
        Boolean(this.isMoveInputHeld && Math.abs(vx) > 8) &&
        (this.isPunching || this.shootAnimTimer > 0) &&
        this.humanPistolPhase !== 'holstering' &&
        this.humanKnifePhase !== 'sheathing';
      const useHumanPunchSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPunchWalkSheet &&
        Boolean(this.humanPunchSprite) &&
        appState.weapon === 'unarmed' &&
        (this.isPunching || this.shootAnimTimer > 0) &&
        this.humanPistolPhase !== 'holstering' &&
        this.humanKnifePhase !== 'sheathing';
      const useHumanPistolRunStowSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        this.runStowState === 'stowing' &&
        Boolean(this.runStowUseRunSprite) &&
        this.humanPistolPhase === 'holstering' &&
        Boolean(this.humanPistolRunStowSprite);
      const useHumanKnifeRunStowSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPistolRunStowSheet &&
        this.runStowState === 'stowing' &&
        Boolean(this.runStowUseRunSprite) &&
        this.humanKnifePhase === 'sheathing' &&
        Boolean(this.humanKnifeRunStowSprite);
      const useHumanKnifeWalkSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPistolRunStowSheet &&
        !useHumanKnifeRunStowSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        Boolean(this.humanKnifeWalkSprite) &&
        !isPistolAction &&
        appState.weapon === 'knife' &&
        onGround &&
        Boolean(this.isMoveInputHeld && Math.abs(vx) > 8) &&
        (this.humanKnifePhase === 'slashing' || this.shootAnimTimer > 0) &&
        this.humanKnifePhase !== 'drawing' &&
        this.humanKnifePhase !== 'sheathing';
      const useHumanKnifeCarrySheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !isKnifeAction &&
        !isPistolAction &&
        Boolean(this.humanKnifeCarrySprite) &&
        appState.weapon === 'knife' &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        Math.abs(vx) > 8;
      const useHumanKnifeSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPistolRunStowSheet &&
        !useHumanKnifeRunStowSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        Boolean(this.humanKnifeSprite) &&
        (isKnifeAction ||
          (!isPistolAction &&
            appState.weapon === 'knife' &&
            (Math.abs(vx) <= 8 || !onGround || this.shootAnimTimer > 0)));
      const useHumanPistolWalkSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        !useHumanKnifeSheet &&
        Boolean(this.humanPistolWalkSprite) &&
        appState.weapon === 'pistol' &&
        onGround &&
        Boolean(this.isMoveInputHeld && Math.abs(vx) > 8) &&
        this.shootAnimTimer > 0 &&
        this.humanPistolPhase !== 'drawing' &&
        this.humanPistolPhase !== 'holstering';
      const useHumanPistolCarrySheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        !useHumanKnifeSheet &&
        !useHumanPistolWalkSheet &&
        !isPistolAction &&
        Boolean(this.humanPistolCarrySprite) &&
        appState.weapon === 'pistol' &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        Math.abs(vx) > 8;
      const useHumanPistolSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPistolRunStowSheet &&
        !useHumanKnifeRunStowSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        !useHumanKnifeSheet &&
        !useHumanPistolWalkSheet &&
        !useHumanPistolCarrySheet &&
        Boolean(this.humanPistolSprite) &&
        (isPistolAction ||
          (appState.weapon === 'pistol' &&
            (Math.abs(vx) <= 8 || !onGround || this.shootAnimTimer > 0)));
      const useHumanRunSheet =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPistolRunStowSheet &&
        !useHumanKnifeRunStowSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        !useHumanKnifeSheet &&
        !useHumanPistolWalkSheet &&
        !useHumanPistolCarrySheet &&
        !useHumanPistolSheet &&
        Boolean(this.humanRunSprite) &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        ((Math.abs(vx) > 8 && isRunning) ||
          this.humanRunPhase === 'starting-run' ||
          this.humanRunPhase === 'stopping-run' ||
          (this.humanRunPhase === 'running' && Math.abs(vx) <= 8));
      const isHumanWalking =
        !isKnight &&
        !useHumanDeathSheet &&
        !useHumanDashSheet &&
        !useHumanBlockSheet &&
        !useHumanPunchWalkSheet &&
        !useHumanPunchSheet &&
        !useHumanKnifeWalkSheet &&
        !useHumanKnifeCarrySheet &&
        !useHumanKnifeSheet &&
        !useHumanPistolWalkSheet &&
        !useHumanPistolSheet &&
        !useHumanRunSheet &&
        onGround &&
        this.shootAnimTimer <= 0 &&
        Math.abs(vx) > 8 &&
        Boolean(this.humanSprite);
      const activeSprite = isKnight
        ? useKnightDetransformSheet
          ? detransformSprite
          : useKnightDashSheet
          ? this.knightDashSprite
          : useKnightBlockSheet
            ? this.knightBlockSprite
          : useKnightPunchWalkSheet
            ? this.knightPunchWalkSprite
            : useKnightFightSheet
              ? this.knightFightSprite
              : useKnightSwordWalkSheet
                ? this.knightSwordWalkSprite
                : useKnightSwordCarrySheet
                  ? this.knightSwordCarrySprite
                  : useKnightSwordSheet
                    ? this.knightSwordSprite
                    : useKnightRunSheet
                      ? this.knightRunSprite
                      : this.knightSprite
        : useHumanDeathSheet
          ? this.humanDeathSprite
          : useHumanTransformSheet
            ? transformSprite
            : useHumanDrinkSheet
              ? this.humanDrinkSprite
              : useHumanMaskEquipSheet
                ? this.humanMaskEquipSprite
                : useHumanPickupSheet
                ? this.humanPickupSprite
                : useHumanThrowSheet
                  ? this.humanAirThrowActive && this.humanAirThrowSprite
                    ? this.humanAirThrowSprite
                    : this.humanThrowSprite
                : useHumanFallSheet
                  ? this.humanFallSprite
                  : useHumanJumpUpSheet
                    ? this.humanJumpUpSprite
                  : useHumanJumpSheet
                    ? this.humanJumpSprite
                  : useHumanDashSheet
            ? this.dashIsStab && this.humanDashStabSprite
              ? this.humanDashStabSprite
              : this.dashIsBackward && this.humanDodgeBackSprite
                ? this.humanDodgeBackSprite
                : this.humanDashSprite
            : useHumanBlockSheet
              ? useHumanBlockMaskSheet
                ? this.humanBlockMaskSprite
                : this.humanBlockSprite
            : useHumanPunchWalkSheet
              ? this.humanPunchWalkSprite
              : useHumanPunchSheet
                ? this.humanPunchSprite
                : useHumanPistolRunStowSheet
                  ? this.humanPistolRunStowSprite
                  : useHumanKnifeRunStowSheet
                    ? this.humanKnifeRunStowSprite
                    : useHumanKnifeWalkSheet
                      ? this.humanKnifeWalkSprite
                  : useHumanKnifeCarrySheet
                    ? this.humanKnifeCarrySprite
                    : useHumanKnifeSheet
                      ? this.humanKnifeSprite
                      : useHumanPistolWalkSheet
                        ? this.humanPistolWalkSprite
                        : useHumanPistolCarrySheet
                          ? this.humanPistolCarrySprite
                          : useHumanPistolSheet
                            ? this.humanPistolSprite
                            : useHumanRunSheet
                              ? this.humanRunSprite
                              : isHumanWalking
                                ? this.humanSprite
                                : this.humanIdleSprite || this.humanSprite;

      const hidePlayerInLorongFocus = Boolean(this.inLorong && this.lorongFocusActive);
      if (this.isTeleporting || hidePlayerInLorongFocus) {
        if (this.knightSprite) this.knightSprite.setVisible(false);
        if (this.knightRunSprite) this.knightRunSprite.setVisible(false);
        if (this.knightFightSprite) this.knightFightSprite.setVisible(false);
        if (this.knightPunchWalkSprite) this.knightPunchWalkSprite.setVisible(false);
        if (this.knightSwordSprite) this.knightSwordSprite.setVisible(false);
        if (this.knightSwordGlow) this.knightSwordGlow.setVisible(false);
        if (this.knightSwordWalkSprite) this.knightSwordWalkSprite.setVisible(false);
        if (this.knightSwordWalkGlow) this.knightSwordWalkGlow.setVisible(false);
        if (this.knightSwordCarrySprite) this.knightSwordCarrySprite.setVisible(false);
        if (this.knightSwordCarryGlow) this.knightSwordCarryGlow.setVisible(false);
        if (this.knightBlockSprite) this.knightBlockSprite.setVisible(false);
        if (this.knightDashSprite) this.knightDashSprite.setVisible(false);
        if (this.knightDetransformIdleSprite) this.knightDetransformIdleSprite.setVisible(false);
        if (this.knightDetransformWalkSprite) this.knightDetransformWalkSprite.setVisible(false);
        if (this.knightDetransformRunSprite) this.knightDetransformRunSprite.setVisible(false);
        if (this.knightDetransformMaskIdleSprite) this.knightDetransformMaskIdleSprite.setVisible(false);
        if (this.knightDetransformMaskWalkSprite) this.knightDetransformMaskWalkSprite.setVisible(false);
        if (this.knightDetransformMaskRunSprite) this.knightDetransformMaskRunSprite.setVisible(false);
        if (this.knightShieldGlow) this.knightShieldGlow.setVisible(false);
        if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
        if (this.transformEyeFlareNear) this.transformEyeFlareNear.setVisible(false);
        if (this.transformEyeFlareFar) this.transformEyeFlareFar.setVisible(false);
        if (this.humanIdleSprite) this.humanIdleSprite.setVisible(false);
        if (this.humanSprite) this.humanSprite.setVisible(false);
        if (this.humanRunSprite) this.humanRunSprite.setVisible(false);
        if (this.humanTransformIdleSprite) this.humanTransformIdleSprite.setVisible(false);
        if (this.humanTransformWalkSprite) this.humanTransformWalkSprite.setVisible(false);
        if (this.humanTransformRunSprite) this.humanTransformRunSprite.setVisible(false);
        if (this.humanTransformMaskIdleSprite) this.humanTransformMaskIdleSprite.setVisible(false);
        if (this.humanTransformMaskWalkSprite) this.humanTransformMaskWalkSprite.setVisible(false);
        if (this.humanTransformMaskRunSprite) this.humanTransformMaskRunSprite.setVisible(false);
        if (this.humanPistolSprite) this.humanPistolSprite.setVisible(false);
        if (this.humanPistolRunStowSprite) this.humanPistolRunStowSprite.setVisible(false);
        if (this.humanPistolWalkSprite) this.humanPistolWalkSprite.setVisible(false);
        if (this.humanPistolCarrySprite) this.humanPistolCarrySprite.setVisible(false);
        if (this.humanKnifeSprite) this.humanKnifeSprite.setVisible(false);
        if (this.humanKnifeRunStowSprite) this.humanKnifeRunStowSprite.setVisible(false);
        if (this.humanKnifeWalkSprite) this.humanKnifeWalkSprite.setVisible(false);
        if (this.humanKnifeCarrySprite) this.humanKnifeCarrySprite.setVisible(false);
        if (this.humanPunchSprite) this.humanPunchSprite.setVisible(false);
        if (this.humanPunchWalkSprite) this.humanPunchWalkSprite.setVisible(false);
        if (this.humanBlockSprite) this.humanBlockSprite.setVisible(false);
        if (this.humanBlockMaskSprite) this.humanBlockMaskSprite.setVisible(false);
        if (this.humanDashSprite) this.humanDashSprite.setVisible(false);
        if (this.humanDodgeBackSprite) this.humanDodgeBackSprite.setVisible(false);
        if (this.humanDashStabSprite) this.humanDashStabSprite.setVisible(false);
        if (this.humanDrinkSprite) this.humanDrinkSprite.setVisible(false);
        if (this.humanMaskEquipSprite) this.humanMaskEquipSprite.setVisible(false);
        if (this.humanPickupSprite) this.humanPickupSprite.setVisible(false);
        if (this.humanThrowSprite) this.humanThrowSprite.setVisible(false);
        if (this.humanAirThrowSprite) this.humanAirThrowSprite.setVisible(false);
        if (this.humanFallSprite) this.humanFallSprite.setVisible(false);
        if (this.humanJumpSprite) this.humanJumpSprite.setVisible(false);
        if (this.humanJumpUpSprite) this.humanJumpUpSprite.setVisible(false);
        if (this.hideHumanThrowHeldDagger) this.hideHumanThrowHeldDagger();
        if (this.humanDeathSprite) this.humanDeathSprite.setVisible(false);
        if (hidePlayerInLorongFocus && this.playerShadow) this.playerShadow.setVisible(false);
        this.player.setVisible(false);
        return;
      }
      if (this.playerShadow && !this.playerShadow.visible) {
        this.playerShadow.setVisible(true);
      }

      if (this.knightSprite) this.knightSprite.setVisible(activeSprite === this.knightSprite);
      if (this.knightRunSprite) this.knightRunSprite.setVisible(activeSprite === this.knightRunSprite);
      if (this.knightFightSprite) this.knightFightSprite.setVisible(activeSprite === this.knightFightSprite);
      if (this.knightPunchWalkSprite) this.knightPunchWalkSprite.setVisible(activeSprite === this.knightPunchWalkSprite);
      if (this.knightSwordSprite) this.knightSwordSprite.setVisible(activeSprite === this.knightSwordSprite);
      if (this.knightSwordWalkSprite) this.knightSwordWalkSprite.setVisible(activeSprite === this.knightSwordWalkSprite);
      if (this.knightSwordCarrySprite) this.knightSwordCarrySprite.setVisible(activeSprite === this.knightSwordCarrySprite);
      if (this.knightBlockSprite) this.knightBlockSprite.setVisible(activeSprite === this.knightBlockSprite);
      if (this.knightDashSprite) this.knightDashSprite.setVisible(activeSprite === this.knightDashSprite);
      if (this.knightDetransformIdleSprite) {
        this.knightDetransformIdleSprite.setVisible(activeSprite === this.knightDetransformIdleSprite);
      }
      if (this.knightDetransformWalkSprite) {
        this.knightDetransformWalkSprite.setVisible(activeSprite === this.knightDetransformWalkSprite);
      }
      if (this.knightDetransformRunSprite) {
        this.knightDetransformRunSprite.setVisible(activeSprite === this.knightDetransformRunSprite);
      }
      if (this.knightDetransformMaskIdleSprite) {
        this.knightDetransformMaskIdleSprite.setVisible(activeSprite === this.knightDetransformMaskIdleSprite);
      }
      if (this.knightDetransformMaskWalkSprite) {
        this.knightDetransformMaskWalkSprite.setVisible(activeSprite === this.knightDetransformMaskWalkSprite);
      }
      if (this.knightDetransformMaskRunSprite) {
        this.knightDetransformMaskRunSprite.setVisible(activeSprite === this.knightDetransformMaskRunSprite);
      }
      if (this.humanIdleSprite) this.humanIdleSprite.setVisible(activeSprite === this.humanIdleSprite);
      if (this.humanSprite) this.humanSprite.setVisible(activeSprite === this.humanSprite);
      if (this.humanRunSprite) this.humanRunSprite.setVisible(activeSprite === this.humanRunSprite);
      if (this.humanTransformIdleSprite) {
        this.humanTransformIdleSprite.setVisible(activeSprite === this.humanTransformIdleSprite);
      }
      if (this.humanTransformWalkSprite) {
        this.humanTransformWalkSprite.setVisible(activeSprite === this.humanTransformWalkSprite);
      }
      if (this.humanTransformRunSprite) {
        this.humanTransformRunSprite.setVisible(activeSprite === this.humanTransformRunSprite);
      }
      if (this.humanTransformMaskIdleSprite) {
        this.humanTransformMaskIdleSprite.setVisible(activeSprite === this.humanTransformMaskIdleSprite);
      }
      if (this.humanTransformMaskWalkSprite) {
        this.humanTransformMaskWalkSprite.setVisible(activeSprite === this.humanTransformMaskWalkSprite);
      }
      if (this.humanTransformMaskRunSprite) {
        this.humanTransformMaskRunSprite.setVisible(activeSprite === this.humanTransformMaskRunSprite);
      }
      // Transisi silang halus (cross-fade) dari wujud manusia normal ke aura merah saat awal transform
      const transformPreProg = Math.max(0, Math.min(1, this.transformPreProgress || 0));
      const isTransformIgniting =
        useHumanTransformSheet && this.transformPhase === 'pre' && transformPreProg < 0.42;
      const transformBaseSprite = isTransformIgniting
        ? Math.abs(vx) > 8 && isRunning
          ? this.humanRunSprite || this.humanSprite || this.humanIdleSprite
          : Math.abs(vx) > 8
            ? this.humanSprite || this.humanIdleSprite
            : this.humanIdleSprite || this.humanSprite
        : null;
      if (transformBaseSprite && transformBaseSprite !== activeSprite) {
        transformBaseSprite.setVisible(true);
      }
      if (this.humanPistolSprite) this.humanPistolSprite.setVisible(activeSprite === this.humanPistolSprite);
      if (this.humanPistolRunStowSprite) this.humanPistolRunStowSprite.setVisible(activeSprite === this.humanPistolRunStowSprite);
      if (this.humanPistolWalkSprite) this.humanPistolWalkSprite.setVisible(activeSprite === this.humanPistolWalkSprite);
      if (this.humanPistolCarrySprite) this.humanPistolCarrySprite.setVisible(activeSprite === this.humanPistolCarrySprite);
      if (this.humanKnifeSprite) this.humanKnifeSprite.setVisible(activeSprite === this.humanKnifeSprite);
      if (this.humanKnifeRunStowSprite) this.humanKnifeRunStowSprite.setVisible(activeSprite === this.humanKnifeRunStowSprite);
      if (this.humanKnifeWalkSprite) this.humanKnifeWalkSprite.setVisible(activeSprite === this.humanKnifeWalkSprite);
      if (this.humanKnifeCarrySprite) this.humanKnifeCarrySprite.setVisible(activeSprite === this.humanKnifeCarrySprite);
      if (this.humanPunchSprite) this.humanPunchSprite.setVisible(activeSprite === this.humanPunchSprite);
      if (this.humanPunchWalkSprite) this.humanPunchWalkSprite.setVisible(activeSprite === this.humanPunchWalkSprite);
      if (this.humanBlockSprite) this.humanBlockSprite.setVisible(activeSprite === this.humanBlockSprite);
      if (this.humanBlockMaskSprite) this.humanBlockMaskSprite.setVisible(activeSprite === this.humanBlockMaskSprite);
      if (this.humanDashSprite) this.humanDashSprite.setVisible(activeSprite === this.humanDashSprite);
      if (this.humanDodgeBackSprite) this.humanDodgeBackSprite.setVisible(activeSprite === this.humanDodgeBackSprite);
      if (this.humanDashStabSprite) this.humanDashStabSprite.setVisible(activeSprite === this.humanDashStabSprite);
      if (this.humanDrinkSprite) this.humanDrinkSprite.setVisible(activeSprite === this.humanDrinkSprite);
      if (this.humanMaskEquipSprite) this.humanMaskEquipSprite.setVisible(activeSprite === this.humanMaskEquipSprite);
      if (this.humanPickupSprite) this.humanPickupSprite.setVisible(activeSprite === this.humanPickupSprite);
      if (this.humanThrowSprite) this.humanThrowSprite.setVisible(activeSprite === this.humanThrowSprite);
      if (this.humanAirThrowSprite) this.humanAirThrowSprite.setVisible(activeSprite === this.humanAirThrowSprite);
      if (this.humanFallSprite) this.humanFallSprite.setVisible(activeSprite === this.humanFallSprite);
      if (this.humanJumpSprite) this.humanJumpSprite.setVisible(activeSprite === this.humanJumpSprite);
      if (this.humanJumpUpSprite) this.humanJumpUpSprite.setVisible(activeSprite === this.humanJumpUpSprite);
      if (this.humanDeathSprite) this.humanDeathSprite.setVisible(activeSprite === this.humanDeathSprite);
      this.player.setVisible(Boolean(appState.easterEggPixelGunner) && !activeSprite);

      if (!activeSprite) {
        if (this.humanMaskSprite) this.humanMaskSprite.setVisible(false);
        return;
      }

      const baseScale = isKnight
        ? S.KNIGHT_BASE_SCALE
        : !useHumanTransformSheet && (useHumanPistolSheet || useHumanPistolWalkSheet)
          ? S.HUMAN_PISTOL_SCALE
          : !useHumanTransformSheet && useHumanKnifeCarrySheet
            ? S.HUMAN_KNIFE_CARRY_SCALE
            : S.HUMAN_BASE_SCALE;
      const isLeftDefaultSheet =
        activeSprite === this.humanSprite ||
        activeSprite === this.humanRunSprite ||
        activeSprite === this.humanTransformIdleSprite ||
        activeSprite === this.humanTransformWalkSprite ||
        activeSprite === this.humanTransformRunSprite ||
        activeSprite === this.humanTransformMaskIdleSprite ||
        activeSprite === this.humanTransformMaskWalkSprite ||
        activeSprite === this.humanTransformMaskRunSprite ||
        activeSprite === this.humanPistolSprite ||
        activeSprite === this.humanPistolRunStowSprite ||
        activeSprite === this.humanPistolWalkSprite ||
        activeSprite === this.humanPistolCarrySprite ||
        activeSprite === this.humanKnifeSprite ||
        activeSprite === this.humanKnifeRunStowSprite ||
        activeSprite === this.humanKnifeWalkSprite ||
        activeSprite === this.humanKnifeCarrySprite ||
        activeSprite === this.humanPunchSprite ||
        activeSprite === this.humanPunchWalkSprite ||
        activeSprite === this.humanDrinkSprite ||
        activeSprite === this.humanMaskEquipSprite ||
        activeSprite === this.humanPickupSprite ||
        activeSprite === this.humanFallSprite ||
        activeSprite === this.humanJumpSprite ||
        activeSprite === this.humanJumpUpSprite ||
        activeSprite === this.humanDeathSprite ||
        activeSprite === this.humanDodgeBackSprite ||
        activeSprite === this.humanAirThrowSprite ||
        activeSprite === this.knightSprite ||
        activeSprite === this.knightRunSprite ||
        activeSprite === this.knightFightSprite ||
        activeSprite === this.knightPunchWalkSprite ||
        activeSprite === this.knightSwordSprite ||
        activeSprite === this.knightSwordWalkSprite ||
        activeSprite === this.knightSwordCarrySprite ||
        activeSprite === this.knightBlockSprite ||
        activeSprite === this.knightDetransformIdleSprite ||
        activeSprite === this.knightDetransformWalkSprite ||
        activeSprite === this.knightDetransformRunSprite ||
        activeSprite === this.knightDetransformMaskIdleSprite ||
        activeSprite === this.knightDetransformMaskWalkSprite ||
        activeSprite === this.knightDetransformMaskRunSprite;
      // 'player_walk', 'human_run', 'human_pistol', 'human_knife', 'human_punch', 'knight', 'knight_run', 'knight_fight', & 'knight_sword' hadap kiri default
      activeSprite.setFlipX(isLeftDefaultSheet ? this.facing === 1 : this.facing === -1);
      let offsetX = 0;
      let offsetY = 0;
      let scaleX = baseScale;
      let scaleY = baseScale;
      let angle = 0;

      if (isKnight && this.knightSprite && this.transformTimer <= 0) {
        if (this.isBlocking && !this.knightBlockSprite) {
          this.knightSprite.setTint(0x93c5fd);
        } else {
          this.knightSprite.clearTint();
        }
      }

      if (!isKnight) {
        if (useHumanDeathSheet) {
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
        } else if (useHumanTransformSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite && this.humanRunSprite !== transformBaseSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite && this.humanSprite !== transformBaseSprite) {
            this.humanSprite.anims.timeScale = 1;
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          const frameCount = S.HUMAN_TRANSFORM_FRAME_COUNT || 10;
          const maxFrame = frameCount - 1;
          let preFrame = maxFrame;
          if (this.transformPhase === 'pre') {
            const p = transformPreProg;
            if (p < 0.25) {
              preFrame = 0;
            } else {
              const animT = (p - 0.25) / 0.75;
              preFrame = Math.min(maxFrame, Math.floor(animT * frameCount));
            }
          }
          activeSprite.anims.stop();
          activeSprite.setFrame(preFrame);
          if (isTransformIgniting) {
            const igniteT = Math.min(1, transformPreProg / 0.42);
            const ease = igniteT * igniteT * (3 - 2 * igniteT);
            activeSprite.setAlpha(ease);
            const igniteScale = 1.04 - ease * 0.04;
            scaleX = baseScale * igniteScale;
            scaleY = baseScale * igniteScale;
          } else {
            activeSprite.setAlpha(1);
          }
        } else if (useHumanDrinkSheet) {
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          // Efek tegukan halus (~2 tegukan selama 1.5 detik) pada frame meneguk (indeks 4)
          const drinkFrame = Number(activeSprite.frame?.name ?? 0);
          if (drinkFrame === 4) {
            const gulp = Math.pow(Math.max(0, Math.sin(timeSec * Math.PI * 2.6)), 2);
            scaleY = baseScale * (1 - gulp * 0.007);
            scaleX = baseScale * (1 + gulp * 0.004);
            angle = -this.facing * gulp * 0.6;
          }
        } else if (useHumanMaskEquipSheet) {
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          // Selaraskan anchor kaki/kepala & tinggi terhadap human_idle (offset -2px, tinggi 99->100px); berdiri stabil tanpa goyang
          offsetX += -this.facing * 2.0 * baseScale;
          scaleX = baseScale;
          scaleY = baseScale * 1.01;
          angle = 0;
        } else if (useHumanFallSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          let fallFrame = 0;
          if (this.humanFallActive) {
            const peakZ = Math.max(1, this.humanFallPeakZ || this.playerJumpZ || 1);
            const prog = Phaser.Math.Clamp(1 - (this.playerJumpZ || 0) / peakZ, 0, 1);
            fallFrame = prog < 0.25 ? 0 : prog < 0.55 ? 1 : prog < 0.82 ? 2 : 3;
          } else {
            const dur = Math.max(0.01, this.humanFallLandingDuration || 0.42);
            const p = Phaser.Math.Clamp((this.humanFallLandingElapsed || 0) / dur, 0, 1);
            fallFrame = p < 0.26 ? 4 : p < 0.55 ? 5 : p < 0.79 ? 6 : 7;
            if (fallFrame === 4) {
              const impact = 1 - p / 0.26;
              scaleX = baseScale * (1 + 0.045 * impact);
              scaleY = baseScale * (1 - 0.055 * impact);
            }
          }
          activeSprite.setFrame(fallFrame);
        } else if (useHumanJumpUpSheet || useHumanJumpSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          let jumpFrame = 0;
          if (this.humanJumpActive) {
            const elapsed = this.humanJumpElapsed || 0;
            const vz = this.playerJumpVz || 0;
            const takeoffVz = Math.max(120, Math.abs(C.JUMP_VELOCITY || 212));
            const vzNorm = Phaser.Math.Clamp(vz / takeoffVz, -1.6, 1.2);
            const isDirectional = useHumanJumpSheet;
            if (elapsed < 0.068) {
              jumpFrame = 1;
              const t = Phaser.Math.Clamp(elapsed / 0.068, 0, 1);
              const squash = Math.sin(t * Math.PI);
              const release = 1 - t * t;
              scaleX = baseScale * (1 + 0.055 * squash);
              scaleY = baseScale * (1 - 0.07 * squash);
              offsetY = 1.8 * release;
            } else if (vzNorm > 0.48) {
              jumpFrame = 2;
              const t = Phaser.Math.Clamp((vzNorm - 0.48) / 0.52, 0, 1);
              const stretch = t * t * (3 - 2 * t);
              scaleX = baseScale * (1 - 0.045 * stretch);
              scaleY = baseScale * (1 + 0.065 * stretch);
              if (isDirectional) {
                angle = this.facing * 3.8 * stretch;
              }
            } else if (vzNorm > 0.14) {
              jumpFrame = 3;
              const t = Phaser.Math.Clamp((vzNorm - 0.14) / 0.34, 0, 1);
              const ease = t * t * (3 - 2 * t);
              scaleX = baseScale * (1 - 0.02 * ease);
              scaleY = baseScale * (1 + 0.028 * ease);
              if (isDirectional) {
                angle = this.facing * 2.4 * ease;
              }
            } else if (vzNorm >= -0.28) {
              jumpFrame = 4;
              const apexT = Phaser.Math.Clamp((vzNorm + 0.28) / 0.42, 0, 1);
              const apexWave = Math.sin(apexT * Math.PI);
              scaleX = baseScale * (1 + 0.022 * apexWave);
              scaleY = baseScale * (1 - 0.024 * apexWave);
              if (isDirectional) {
                angle = this.facing * 0.9 * (apexT - 0.5) * 2;
              }
            } else {
              jumpFrame = 5;
              const fallT = Phaser.Math.Clamp((-vzNorm - 0.28) / 0.95, 0, 1);
              const stretch = fallT * (2 - fallT);
              scaleX = baseScale * (1 - 0.032 * stretch);
              scaleY = baseScale * (1 + 0.048 * stretch);
              if (isDirectional) {
                angle = this.facing * -2.2 * stretch;
              }
            }
          } else {
            const dur = Math.max(0.01, this.humanJumpLandingDuration || 0.28);
            const p = Phaser.Math.Clamp((this.humanJumpLandingElapsed || 0) / dur, 0, 1);
            if (p < 0.52) {
              jumpFrame = 6;
              const q = Phaser.Math.Clamp(p / 0.52, 0, 1);
              const impact = Math.sin(Math.pow(q, 0.72) * Math.PI);
              scaleX = baseScale * (1 + 0.065 * impact);
              scaleY = baseScale * (1 - 0.085 * impact);
              offsetY = 0.9 * impact;
            } else {
              jumpFrame = 7;
              const r = Phaser.Math.Clamp((p - 0.52) / 0.48, 0, 1);
              const rebound = Math.sin(r * Math.PI) * (1 - r * 0.35);
              scaleX = baseScale * (1 - 0.018 * rebound);
              scaleY = baseScale * (1 + 0.026 * rebound);
            }
          }
          activeSprite.setFrame(jumpFrame);
        } else if (useHumanThrowSheet) {
          activeSprite.anims.timeScale =
            activeSprite === this.humanAirThrowSprite
              ? 1 / Math.max(0.2, (this.anims && this.anims.globalTimeScale) || 1)
              : 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          // Gerak sekunder 60fps: ancang-ancang -> dorongan lempar -> settle halus tanpa patah
          const throwDur = this.humanThrowDuration || 0.338;
          const p = Math.max(0, Math.min(1, (this.humanThrowElapsed || 0) / throwDur));
          const smooth = (t) => t * t * (3 - 2 * t);
          let shift = 0;
          let lean = 0;
          let sxMul = 1;
          let syMul = 1;
          if (p < 0.46) {
            const e = smooth(p / 0.46);
            shift = -1.6 * e;
            lean = -2.4 * e;
            sxMul = 1 + 0.024 * e;
            syMul = 1 - 0.024 * e;
          } else if (p < 0.6) {
            const e = smooth((p - 0.46) / 0.14);
            shift = -1.6 + 3.7 * e;
            lean = -2.4 + 5.5 * e;
            sxMul = 1.024 + 0.012 * e;
            syMul = 0.976 - 0.004 * e;
          } else {
            const e = smooth((p - 0.6) / 0.4);
            const settle = 1 - e;
            shift = 2.1 * settle;
            lean = 3.1 * settle;
            sxMul = 1 + 0.036 * settle;
            syMul = 1 - 0.028 * settle;
          }
          offsetX = this.facing * shift;
          angle = this.facing * lean;
          scaleX = baseScale * sxMul;
          scaleY = baseScale * syMul;
        } else if (useHumanPickupSheet) {
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
        } else if (useHumanDashSheet) {
          offsetX = this.dashIsStab || this.dashIsBackward ? 0 : -this.facing * 4;
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
        } else if (useHumanBlockSheet) {
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
        } else if (useHumanPunchWalkSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          this.isPunching = false;
          if (this.humanPunchSprite) {
            this.humanPunchSprite.anims.stop();
            this.humanPunchSprite.setFrame(0);
          }
          if (this.anims.exists('punch-walk')) {
            activeSprite.anims.timeScale = 1;
            activeSprite.play('punch-walk', true);
          }
        } else if (useHumanPunchSheet) {
          offsetX = this.facing * 1.6;
          activeSprite.anims.timeScale = 1;
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
        } else if (useHumanKnifeWalkSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.humanKnifePhase === 'slashing') {
            this.humanKnifePhase = 'ready';
          }
          if (this.humanKnifeSprite) {
            if (this.resetHumanKnifeSpriteToReady) {
              this.resetHumanKnifeSpriteToReady();
            } else {
              this.humanKnifeSprite.anims.stop();
              this.humanKnifeSprite.setFrame(3);
            }
          }
          const walkSlashKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-walk-slash') : 'knife-walk-slash';
          if (this.anims.exists(walkSlashKey)) {
            activeSprite.anims.timeScale = 1;
            activeSprite.play(walkSlashKey, true);
          }
        } else if (useHumanKnifeCarrySheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.humanKnifeSprite) {
            if (this.resetHumanKnifeSpriteToReady) {
              this.resetHumanKnifeSpriteToReady();
            } else {
              this.humanKnifeSprite.anims.stop();
              this.humanKnifeSprite.setFrame(3);
            }
          }
          const carryWalkKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-carry-walk') : 'knife-carry-walk';
          if (this.anims.exists(carryWalkKey)) {
            activeSprite.anims.timeScale = isRunning ? 1.45 : 0.72;
            activeSprite.play(carryWalkKey, true);
          }
        } else if (useHumanKnifeSheet) {
          activeSprite.anims.timeScale = 1;
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          this.humanRunPhase = 'idle';
          if (this.humanKnifePhase === 'ready' || this.humanKnifePhase === 'idle') {
            activeSprite.anims.stop();
            activeSprite.setFrame(3);
            if (!onGround) {
              angle = this.facing * -3;
            } else {
              // Efek bernafas halus saat siaga memegang pisau
              const breath = Math.sin(timeSec * 3.1);
              scaleY = baseScale * (1 + breath * 0.018);
              scaleX = baseScale * (1 - breath * 0.008);
            }
          }
        } else if (useHumanPistolWalkSheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.humanPistolPhase === 'shooting') {
            this.humanPistolPhase = 'aiming';
          }
          if (this.humanPistolSprite) {
            this.humanPistolSprite.anims.stop();
            this.humanPistolSprite.setFrame(2);
          }
          if (this.anims.exists('pistol-walk-shoot')) {
            activeSprite.anims.timeScale = 1;
            activeSprite.play('pistol-walk-shoot', true);
          }
        } else if (useHumanPistolRunStowSheet || useHumanKnifeRunStowSheet) {
          activeSprite.anims.timeScale = 1;
          const expectedKey = useHumanPistolRunStowSheet
            ? 'pistol-run-holster'
            : this.getKnifeAnimKey
              ? this.getKnifeAnimKey('knife-run-sheathe')
              : 'knife-run-sheathe';
          if (
            this.anims.exists(expectedKey) &&
            (!activeSprite.anims.isPlaying || activeSprite.anims.currentAnim?.key !== expectedKey)
          ) {
            activeSprite.play(expectedKey, true);
          }
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.humanPistolSprite) {
            this.humanPistolSprite.anims.stop();
            this.humanPistolSprite.setFrame(0);
          }
          if (this.humanKnifeSprite) {
            this.humanKnifeSprite.anims.stop();
            this.humanKnifeSprite.setFrame(0);
          }
          this.humanRunPhase = 'running';
        } else if (useHumanPistolCarrySheet) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.humanPistolSprite) {
            this.humanPistolSprite.anims.stop();
            this.humanPistolSprite.setFrame(2);
          }
          if (this.anims.exists('pistol-carry-walk')) {
            activeSprite.anims.timeScale = isRunning ? 1.45 : 0.85;
            activeSprite.play('pistol-carry-walk', true);
          }
        } else if (useHumanPistolSheet) {
          // Koreksi offset horizontal karena sel pistol lebih lebar di sisi laras & kilatan api
          offsetX = this.facing * 1.6;
          activeSprite.anims.timeScale = 1;
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          this.humanRunPhase = 'idle';
          if (
            this.humanPistolPhase === 'aiming' ||
            this.humanPistolPhase === 'idle'
          ) {
            activeSprite.anims.stop();
            activeSprite.setFrame(2);
            if (!onGround) {
              angle = this.facing * -3;
            } else {
              // Efek bernafas halus saat membidik pistol
              const breath = Math.sin(timeSec * 3.1);
              scaleY = baseScale * (1 + breath * 0.02);
              scaleX = baseScale * (1 - breath * 0.008);
            }
          }
        } else if (useHumanRunSheet) {
          if (this.humanSprite) {
            this.humanSprite.anims.timeScale = 1;
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          activeSprite.anims.timeScale = 1;
          if (Math.abs(vx) > 8 && isRunning) {
            // Transisi lari manusia: idle(0) -> mulai lari(1) -> loop lari(2..5)
            if (this.runStowState === 'running' && this.anims.exists('human-run')) {
              this.humanRunPhase = 'running';
              if (!activeSprite.anims.isPlaying || activeSprite.anims.currentAnim?.key !== 'human-run') {
                activeSprite.play('human-run', true);
              }
            } else if (this.humanRunPhase === 'idle' || this.humanRunPhase === 'stopping-run') {
              this.humanRunPhase = 'starting-run';
              if (this.anims.exists('human-start-run')) {
                activeSprite.play('human-start-run', true);
              }
            } else if (
              this.humanRunPhase === 'running' &&
              this.anims.exists('human-run') &&
              (!activeSprite.anims.isPlaying || activeSprite.anims.currentAnim?.key !== 'human-run')
            ) {
              activeSprite.play('human-run', true);
            }
          } else if (this.humanRunPhase === 'running' || this.humanRunPhase === 'starting-run') {
            // Transisi berhenti dari lari: (6, 7) -> kembali idle
            this.humanRunPhase = 'stopping-run';
            if (this.anims.exists('human-stop-run')) {
              activeSprite.play('human-stop-run', true);
            } else {
              this.humanRunPhase = 'idle';
              activeSprite.setFrame(0);
            }
          }
        } else if (isHumanWalking) {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.anims.exists('walk')) {
            activeSprite.play('walk', true);
            activeSprite.anims.timeScale = 0.65;
          }
        } else {
          this.humanRunPhase = 'idle';
          if (this.humanRunSprite) {
            this.humanRunSprite.anims.stop();
            this.humanRunSprite.setFrame(0);
          }
          if (this.humanSprite) {
            this.humanSprite.anims.timeScale = 1;
            this.humanSprite.anims.stop();
            this.humanSprite.setFrame(1);
          }
          if (this.shootAnimTimer > 0) {
            if (appState.weapon === 'pistol') {
              offsetX = this.facing * -1.5;
              angle = this.facing * -2;
              scaleX = baseScale * 0.98;
              scaleY = baseScale * 1.02;
            } else {
              offsetX = this.facing * 4;
              angle = this.facing * 9;
              scaleX = baseScale * 1.07;
              scaleY = baseScale * 0.96;
            }
          } else if (!onGround) {
            angle = this.facing * -4;
            scaleX = baseScale * 0.98;
            scaleY = baseScale * 1.03;
          } else {
            // Pose idle/siaga sesuai gambar referensi + efek bernafas halus
            const breath = Math.sin(timeSec * 3.1);
            scaleY = baseScale * (1 + breath * 0.025);
            scaleX = baseScale * (1 - breath * 0.01);
          }
        }
      } else if (useKnightDetransformSheet) {
        this.knightWalkPhase = 'idle';
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        const frameCount = S.KNIGHT_DETRANSFORM_FRAME_COUNT || 20;
        const maxFrame = frameCount - 1;
        const p = Math.max(0, Math.min(1, this.transformDetransformProgress || 0));
        const frameIdx = Math.min(maxFrame, Math.floor(p * frameCount));
        activeSprite.anims.stop();
        activeSprite.setFrame(frameIdx);
        activeSprite.setAlpha(1);
        activeSprite.clearTint();
      } else if (useKnightDashSheet) {
        offsetX = -this.facing * 2.8;
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
      } else if (useKnightBlockSheet) {
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.blockImpactTimer > 0) {
          const t = Math.min(1, this.blockImpactTimer / 0.28);
          offsetX = -this.facing * 2.2 * t;
          scaleX = baseScale * (1 - 0.05 * t);
          scaleY = baseScale * (1 + 0.04 * t);
        }
      } else if (useKnightSwordWalkSheet) {
        this.knightWalkPhase = 'idle';
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.knightSwordPhase === 'slashing') {
          this.knightSwordPhase = 'ready';
        }
        if (this.knightSwordSprite) {
          this.knightSwordSprite.anims.stop();
          this.knightSwordSprite.setTexture('knight_sword', 5);
        }
        if (this.anims.exists('knight-sword-walk')) {
          activeSprite.anims.timeScale = 1;
          activeSprite.play('knight-sword-walk', true);
        }
      } else if (useKnightSwordCarrySheet) {
        this.knightWalkPhase = 'idle';
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.knightSwordSprite) {
          this.knightSwordSprite.anims.stop();
          this.knightSwordSprite.setTexture('knight_sword', 5);
        }
        if (this.anims.exists('knight-sword-carry-walk')) {
          activeSprite.anims.timeScale = isRunning ? 1.45 : 0.85;
          activeSprite.play('knight-sword-carry-walk', true);
        }
      } else if (useKnightSwordSheet) {
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.knightSwordPhase === 'ready' || this.knightSwordPhase === 'idle') {
          activeSprite.anims.stop();
          activeSprite.setFrame(5);
          if (!onGround) {
            angle = this.facing * -3;
          } else {
            // Efek bernafas halus saat siaga memegang pedang
            const breath = Math.sin(timeSec * 3.1);
            scaleY = baseScale * (1 + breath * 0.02);
            scaleX = baseScale * (1 - breath * 0.008);
          }
        }
      } else if (useKnightPunchWalkSheet) {
        this.knightWalkPhase = 'idle';
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.knightFightSprite) {
          this.knightFightSprite.anims.stop();
          this.knightFightSprite.setFrame(0);
        }
        if (this.anims.exists('knight-punch-walk')) {
          activeSprite.anims.timeScale = 1;
          activeSprite.play('knight-punch-walk', true);
        }
      } else if (useKnightFightSheet) {
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
      } else if (this.shootAnimTimer > 0) {
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        activeSprite.anims.stop();
        activeSprite.setFrame(0);
        offsetX = this.facing * 4;
        angle = this.facing * 9;
        scaleX = baseScale * 1.07;
        scaleY = baseScale * 0.96;
      } else if (!onGround) {
        this.knightWalkPhase = 'idle';
        activeSprite.anims.timeScale = 1;
        activeSprite.anims.stop();
        activeSprite.setFrame(2);
        angle = this.facing * -5;
        scaleX = baseScale * 0.97;
        scaleY = baseScale * 1.04;
      } else if (Math.abs(vx) > 8 && isRunning && this.knightRunSprite) {
        // Transisi lari: idle(0) -> mulai lari(1) -> loop lari(2..5)
        activeSprite.anims.timeScale = 1;
        if (this.knightWalkPhase === 'walking' || this.knightWalkPhase === 'starting-walk') {
          this.knightWalkPhase = 'running';
          if (this.anims.exists('knight-run')) {
            activeSprite.play('knight-run', true);
          }
        } else if (
          this.knightWalkPhase === 'idle' ||
          this.knightWalkPhase === 'stopping-walk' ||
          this.knightWalkPhase === 'stopping-run'
        ) {
          this.knightWalkPhase = 'starting-run';
          if (this.anims.exists('knight-start-run')) {
            activeSprite.play('knight-start-run', true);
          }
        } else if (
          this.knightWalkPhase === 'running' &&
          this.anims.exists('knight-run') &&
          activeSprite.anims.currentAnim?.key !== 'knight-run'
        ) {
          activeSprite.play('knight-run', true);
        }
      } else if (Math.abs(vx) > 8) {
        // Transisi jalan: idle(0) -> mulai jalan(1) -> loop jalan(2..5)
        activeSprite.anims.timeScale = isRunning ? 1.55 : 0.65;
        if (this.knightWalkPhase === 'running' || this.knightWalkPhase === 'starting-run') {
          this.knightWalkPhase = 'walking';
          if (this.anims.exists('knight-walk')) {
            activeSprite.play('knight-walk', true);
          }
        } else if (
          this.knightWalkPhase === 'idle' ||
          this.knightWalkPhase === 'stopping-walk' ||
          this.knightWalkPhase === 'stopping-run'
        ) {
          this.knightWalkPhase = 'starting-walk';
          if (this.anims.exists('knight-start-walk')) {
            activeSprite.play('knight-start-walk', true);
          }
        } else if (
          this.knightWalkPhase === 'walking' &&
          this.anims.exists('knight-walk') &&
          activeSprite.anims.currentAnim?.key !== 'knight-walk'
        ) {
          activeSprite.play('knight-walk', true);
        }
      } else if (this.knightWalkPhase === 'running' || this.knightWalkPhase === 'starting-run') {
        // Transisi berhenti dari lari: (6, 7) -> idle(0)
        activeSprite.anims.timeScale = 1;
        this.knightWalkPhase = 'stopping-run';
        if (this.anims.exists('knight-stop-run')) {
          activeSprite.play('knight-stop-run', true);
        } else {
          this.knightWalkPhase = 'idle';
          activeSprite.setFrame(0);
        }
      } else if (this.knightWalkPhase === 'walking' || this.knightWalkPhase === 'starting-walk') {
        // Transisi berhenti dari jalan: (6, 7) -> idle(0)
        activeSprite.anims.timeScale = 1;
        this.knightWalkPhase = 'stopping-walk';
        if (this.anims.exists('knight-stop-walk')) {
          activeSprite.play('knight-stop-walk', true);
        } else {
          this.knightWalkPhase = 'idle';
          activeSprite.setFrame(0);
        }
      } else if (this.knightWalkPhase === 'idle') {
        activeSprite.anims.timeScale = 1;
        activeSprite.anims.stop();
        activeSprite.setFrame(0);
        // Efek bernafas halus untuk wujud Knight (kaki tetap menapak di tanah)
        const breath = Math.sin(timeSec * 3.1);
        scaleY = baseScale * (1 + breath * 0.025);
        scaleX = baseScale * (1 - breath * 0.01);
      }

      activeSprite.setPosition(
        this.player.x + offsetX,
        this.player.y + offsetY,
      );
      activeSprite.setScale(scaleX, scaleY);
      activeSprite.setAngle(angle);
      const playerDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
      activeSprite.setDepth(4 + playerDepthOffset + (isTransformIgniting ? 0.0002 : 0));

      // Sinkronkan masker wajah terpisah (menempel tepat di bawah mata pada setiap animasi manusia)
      if (this.humanMaskSprite) {
        const isBakedMaskTransform =
          activeSprite === this.humanTransformMaskIdleSprite ||
          activeSprite === this.humanTransformMaskWalkSprite ||
          activeSprite === this.humanTransformMaskRunSprite;
        const isBakedMaskBlock = activeSprite === this.humanBlockMaskSprite;
        const useBaseMaskForCrossfade = Boolean(isBakedMaskTransform && isTransformIgniting && transformBaseSprite);
        const maskHost = useBaseMaskForCrossfade ? transformBaseSprite : activeSprite;
        const maskTexKey = maskHost.texture && maskHost.texture.key;
        const maskAnchors = S.HUMAN_MASK_ANCHORS && maskTexKey ? S.HUMAN_MASK_ANCHORS[maskTexKey] : null;
        const rawMaskFrameIdx = Number(maskHost.frame?.name);
        const maskFrameIdx = Number.isFinite(rawMaskFrameIdx) ? rawMaskFrameIdx : 0;
        const maskAnchor = maskAnchors
          ? maskAnchors[Math.min(Math.max(0, maskFrameIdx), maskAnchors.length - 1)]
          : null;
        const showMask =
          Boolean(appState.wearingMask) &&
          !isKnight &&
          (!isBakedMaskTransform || useBaseMaskForCrossfade) &&
          !isBakedMaskBlock &&
          !useHumanDrinkSheet &&
          !useHumanMaskEquipSheet &&
          !this.isTeleporting &&
          Boolean(maskHost.visible) &&
          Array.isArray(maskAnchor);
        if (showMask) {
          const [frontX, topY] = maskAnchor;
          const halfMaskW = (S.HUMAN_MASK_W || 22) * 0.5;
          const maskOffsetX = S.HUMAN_MASK_OFFSET_X || 0;
          const maskOffsetY = S.HUMAN_MASK_OFFSET_Y || 0;
          const maskScaleMult = S.HUMAN_MASK_SCALE_MULT || 1;
          const hostScaleX = useBaseMaskForCrossfade ? S.HUMAN_BASE_SCALE : scaleX;
          const hostScaleY = useBaseMaskForCrossfade ? S.HUMAN_BASE_SCALE : scaleY;
          const hostAngle = useBaseMaskForCrossfade ? 0 : angle;
          const localMaskX = this.facing * (frontX + maskOffsetX - halfMaskW) * hostScaleX;
          const localMaskY = (topY + maskOffsetY) * hostScaleY;
          const maskRad = Phaser.Math.DegToRad(hostAngle);
          const maskCos = Math.cos(maskRad);
          const maskSin = Math.sin(maskRad);
          this.humanMaskSprite.setOrigin(0.5, S.HUMAN_MASK_ORIGIN_Y ?? 0);
          this.humanMaskSprite.setPosition(
            maskHost.x + localMaskX * maskCos - localMaskY * maskSin,
            maskHost.y + localMaskX * maskSin + localMaskY * maskCos,
          );
          this.humanMaskSprite.setScale(hostScaleX * maskScaleMult, hostScaleY * maskScaleMult);
          this.humanMaskSprite.setAngle(hostAngle);
          // Texture masker default menghadap kiri -> flip saat facing === 1
          this.humanMaskSprite.setFlipX(this.facing === 1);
          this.humanMaskSprite.setAlpha(useBaseMaskForCrossfade ? 1 : maskHost.alpha);
          if (useBaseMaskForCrossfade) {
            const pNorm = Math.min(1, transformPreProg / 0.42);
            const ease = pNorm * pNorm * (3 - 2 * pNorm);
            this.humanMaskSprite.setTint(
              Phaser.Display.Color.GetColor(255, Math.round(255 - ease * 195), Math.round(255 - ease * 210)),
            );
            this.humanMaskSprite.setDepth(4 + playerDepthOffset + 0.0001);
          } else {
            this.humanMaskSprite.clearTint();
            this.humanMaskSprite.setDepth(activeSprite.depth + 0.0002);
          }
          this.humanMaskSprite.setVisible(true);
        } else {
          this.humanMaskSprite.clearTint();
          this.humanMaskSprite.setVisible(false);
        }
      }

      // Sinkronkan belati teleport yang digenggam di tangan pada animasi lempar (frame 0..3) & jatuh/mendarat (frame 0..7)
      const throwFrame = useHumanThrowSheet ? Number(activeSprite.frame?.name ?? 0) : -1;
      const fallFrameIdx = useHumanFallSheet ? Number(activeSprite.frame?.name ?? 0) : -1;
      const isFallDagger =
        useHumanFallSheet &&
        fallFrameIdx >= 0 &&
        fallFrameIdx <= 7 &&
        appState.weapon === 'knife';
      const showHeldThrowDagger =
        ((useHumanThrowSheet && !this.humanAirThrowActive && throwFrame >= 0 && throwFrame <= 3) || isFallDagger) &&
        !this.humanTeleportWeaponActive &&
        Boolean(this.ensureHumanThrowHeldDaggerSprites && this.ensureHumanThrowHeldDaggerSprites()) &&
        Boolean(this.humanThrowHeldDaggerSprite);
      if (showHeldThrowDagger) {
        let localX = 0;
        let localY = 0;
        let rot = 0;
        let flipY = this.facing === -1;
        if (isFallDagger) {
          // Koordinat genggaman telapak tangan depan pada human_fall 80x100 (default hadap kiri, pusat x=40, kaki y=100)
          const fallGrips = [
            { gx: 12, gy: 43, deg: 148 },
            { gx: 11, gy: 52, deg: 155 },
            { gx: 13, gy: 62, deg: 162 },
            { gx: 12, gy: 68, deg: 168 },
            { gx: 68, gy: 70, deg: 35 },
            { gx: 63, gy: 75, deg: 22 },
            { gx: 17, gy: 69, deg: 160 },
            { gx: 16, gy: 63, deg: 160 },
          ];
          const fg = fallGrips[fallFrameIdx];
          localX = -this.facing * (fg.gx - 40) * scaleX;
          localY = (fg.gy - 100) * scaleY;
          if (this.isTeleportAiming && fallFrameIdx <= 3 && Number.isFinite(this.teleportAimX) && Number.isFinite(this.teleportAimY)) {
            const aimHx = this.player.x + offsetX + localX;
            const aimHy = this.player.y + offsetY + localY;
            rot = Math.atan2(this.teleportAimY - aimHy, this.teleportAimX - aimHx);
            flipY = this.facing === -1;
          } else {
            rot = Phaser.Math.DegToRad(
              this.facing === -1 ? fg.deg + angle : 180 - fg.deg + angle,
            );
            flipY = this.facing === 1;
          }
        } else {
          // Posisi genggaman (relatif terhadap pusat frame x=42, kaki y=100) & sudut bilah per frame
          const grips = [
            { lx: -26, ly: -47, deg: -32 },
            { lx: -36, ly: -68, deg: -44 },
            { lx: -26, ly: -74, deg: -22 },
            { lx: 27, ly: -59, deg: 4 },
          ];
          const grip = grips[throwFrame];
          localX = this.facing * grip.lx * scaleX;
          localY = grip.ly * scaleY;
          let bladeDeg = grip.deg;
          if (throwFrame === 3 && this.pendingHumanTeleportThrow) {
            const aimOrigin = this.getHumanTeleportOriginPos
              ? this.getHumanTeleportOriginPos()
              : { x: this.player.x, y: this.playerGroundY - (this.playerJumpZ || 0) - 15.6 };
            const pdx = this.pendingHumanTeleportThrow.targetX - aimOrigin.x;
            const pdy = this.pendingHumanTeleportThrow.targetY - aimOrigin.y;
            const aimRad = Math.atan2(pdy, Math.max(1, Math.abs(pdx)));
            bladeDeg = Phaser.Math.RadToDeg(aimRad);
          }
          const bladeRad = Phaser.Math.DegToRad(bladeDeg + (this.facing === 1 ? angle : -angle));
          rot = this.facing === 1 ? bladeRad : Math.PI - bladeRad;
        }
        const sprRad = Phaser.Math.DegToRad(angle);
        const cosR = Math.cos(sprRad);
        const sinR = Math.sin(sprRad);
        const hx = this.player.x + offsetX + localX * cosR - localY * sinR;
        const hy = this.player.y + offsetY + localX * sinR + localY * cosR;
        const daggerScale = 16 / 256;
        const isDaggerForm = Boolean(this.isDaggerFormActive && this.isDaggerFormActive());
        const glowPulse = 0.85 + Math.sin(timeSec * 22) * 0.15;
        if (this.humanThrowHeldDaggerGlow) {
          if (isDaggerForm) {
            this.humanThrowHeldDaggerGlow.setPosition(hx, hy);
            this.humanThrowHeldDaggerGlow.setRotation(rot);
            this.humanThrowHeldDaggerGlow.setFlipY(flipY);
            this.humanThrowHeldDaggerGlow.setScale(daggerScale * (1.02 + Math.sin(timeSec * 24) * 0.06));
            this.humanThrowHeldDaggerGlow.setAlpha(0.76 * glowPulse);
            this.humanThrowHeldDaggerGlow.setDepth(4 + playerDepthOffset + 0.0003);
            this.humanThrowHeldDaggerGlow.setVisible(true);
          } else {
            this.humanThrowHeldDaggerGlow.setVisible(false);
          }
        }
        this.humanThrowHeldDaggerSprite.setPosition(hx, hy);
        this.humanThrowHeldDaggerSprite.setRotation(rot);
        this.humanThrowHeldDaggerSprite.setFlipY(flipY);
        this.humanThrowHeldDaggerSprite.setScale(daggerScale);
        this.humanThrowHeldDaggerSprite.setAlpha(1);
        this.humanThrowHeldDaggerSprite.setDepth(4 + playerDepthOffset + 0.0004);
        this.humanThrowHeldDaggerSprite.setVisible(true);
      } else if (this.hideHumanThrowHeldDagger) {
        this.hideHumanThrowHeldDagger();
      }

      // Sinkronkan pose & pewarnaan panas pada wujud manusia normal saat cross-fade
      if (isTransformIgniting && transformBaseSprite) {
        const igniteT = Math.min(1, transformPreProg / 0.42);
        const ease = igniteT * igniteT * (3 - 2 * igniteT);
        const baseIsLeft =
          transformBaseSprite === this.humanSprite || transformBaseSprite === this.humanRunSprite;
        transformBaseSprite.setFlipX(baseIsLeft ? this.facing === 1 : this.facing === -1);
        transformBaseSprite.setPosition(this.player.x, this.player.y);
        transformBaseSprite.setScale(S.HUMAN_BASE_SCALE, S.HUMAN_BASE_SCALE);
        transformBaseSprite.setAngle(0);
        transformBaseSprite.setDepth(4 + playerDepthOffset);
        transformBaseSprite.setAlpha(1);
        if (transformBaseSprite === this.humanSprite && this.anims.exists('walk')) {
          transformBaseSprite.play('walk', true);
          transformBaseSprite.anims.timeScale = 0.65;
        } else if (transformBaseSprite === this.humanRunSprite && this.anims.exists('human-run')) {
          transformBaseSprite.play('human-run', true);
          transformBaseSprite.anims.timeScale = 1;
        }
        const gCh = Math.round(255 - ease * 195);
        const bCh = Math.round(255 - ease * 210);
        transformBaseSprite.setTint(Phaser.Display.Color.GetColor(255, gCh, bCh));
      } else if (!useHumanTransformSheet && this.transformTimer <= 0) {
        if (this.humanIdleSprite && this.humanIdleSprite.alpha !== 1) this.humanIdleSprite.setAlpha(1);
        if (this.humanTransformIdleSprite && this.humanTransformIdleSprite.alpha !== 1) {
          this.humanTransformIdleSprite.setAlpha(1);
        }
        if (this.humanTransformWalkSprite && this.humanTransformWalkSprite.alpha !== 1) {
          this.humanTransformWalkSprite.setAlpha(1);
        }
        if (this.humanTransformRunSprite && this.humanTransformRunSprite.alpha !== 1) {
          this.humanTransformRunSprite.setAlpha(1);
        }
        if (this.humanTransformMaskIdleSprite && this.humanTransformMaskIdleSprite.alpha !== 1) {
          this.humanTransformMaskIdleSprite.setAlpha(1);
        }
        if (this.humanTransformMaskWalkSprite && this.humanTransformMaskWalkSprite.alpha !== 1) {
          this.humanTransformMaskWalkSprite.setAlpha(1);
        }
        if (this.humanTransformMaskRunSprite && this.humanTransformMaskRunSprite.alpha !== 1) {
          this.humanTransformMaskRunSprite.setAlpha(1);
        }
      }

      if (this.knightShieldGlow) {
        const curBlockFrame = Number(activeSprite.frame?.name ?? 0);
        const showShieldGlow =
          activeSprite === this.knightBlockSprite && curBlockFrame === 3;
        if (showShieldGlow) {
          const isImpact = this.blockImpactTimer > 0;
          const pulse = Math.sin(timeSec * (isImpact ? 24 : 11));
          const glowScale = isImpact
            ? 1.18 + Math.max(0, pulse) * 0.16
            : 0.98 + pulse * 0.06;
          const glowAlpha = isImpact
            ? 0.85 + Math.max(0, pulse) * 0.15
            : 0.62 + pulse * 0.14;
          this.knightShieldGlow.setPosition(
            this.player.x + offsetX + this.facing * 9.5,
            this.player.y - 17,
          );
          this.knightShieldGlow.setScale(glowScale * 0.95, glowScale);
          this.knightShieldGlow.setAlpha(glowAlpha);
          this.knightShieldGlow.setDepth(activeSprite.depth + 0.0004);
          this.knightShieldGlow.setVisible(true);
        } else {
          this.knightShieldGlow.setVisible(false);
        }
      }

      if (this.transformEyeFlareNear && this.transformEyeFlareFar) {
        const showEyeFlare =
          useHumanTransformSheet &&
          this.transformPhase === 'pre' &&
          !this.isTeleporting &&
          (transformPreProg > 0.06);
        if (showEyeFlare) {
          const pNorm = Math.min(1, Math.max(0, (transformPreProg - 0.06) / 0.94));
          const intensity = Math.pow(pNorm, 0.72);
          const pulse = 0.92 + Math.sin(timeSec * 28) * 0.08;
          const flareAlpha = Math.min(1, intensity * pulse);
          const frameIdx = Number(activeSprite.frame?.name ?? 0);
          const isRunSpr =
            activeSprite === this.humanTransformRunSprite ||
            activeSprite === this.humanTransformMaskRunSprite;
          const isWalkSpr =
            activeSprite === this.humanTransformWalkSprite ||
            activeSprite === this.humanTransformMaskWalkSprite;
          // Exact eye coordinates from sprite origin (0.5, 114/120), facing default LEFT
          // (-0.5px Y optical lift balances ADD bloom over dark upper lid vs bright cheek)
          let nearDx = -3.0;
          let farDx = -12.0;
          let eyeDy = -74.5;
          if (isWalkSpr) {
            nearDx = -4.0;
            farDx = -13.0;
            eyeDy = frameIdx % 4 === 0 ? -75.5 : -74.5;
          } else if (isRunSpr) {
            const pose = frameIdx % 4;
            if (pose === 0) {
              nearDx = -10.0;
              farDx = -18.0;
              eyeDy = -72.5;
            } else if (pose === 1) {
              nearDx = -12.0;
              farDx = -20.0;
              eyeDy = -74.5;
            } else if (pose === 2) {
              nearDx = -7.0;
              farDx = -15.0;
              eyeDy = -74.5;
            } else {
              nearDx = -9.0;
              farDx = -17.0;
              eyeDy = -71.5;
            }
          }
          const dirSign = this.facing === 1 ? -1 : 1;
          const eyeScaleX = Math.abs(activeSprite.scaleX);
          const eyeScaleY = Math.abs(activeSprite.scaleY);
          const baseX = activeSprite.x;
          const baseY = activeSprite.y;
          const nearX = baseX + nearDx * eyeScaleX * dirSign;
          const farX = baseX + farDx * eyeScaleX * dirSign;
          const eyeY = baseY + eyeDy * eyeScaleY;
          const flareDepth = activeSprite.depth + 0.0003;

          const nearSc = (0.095 + intensity * 0.085) * (0.95 + Math.sin(timeSec * 32) * 0.05);
          const farSc = nearSc * 0.86;
          this.transformEyeFlareNear.setPosition(nearX, eyeY);
          this.transformEyeFlareNear.setScale(nearSc * 1.15, nearSc);
          this.transformEyeFlareNear.setAlpha(flareAlpha);
          this.transformEyeFlareNear.setDepth(flareDepth);
          this.transformEyeFlareNear.setVisible(true);

          this.transformEyeFlareFar.setPosition(farX, eyeY);
          this.transformEyeFlareFar.setScale(farSc * 1.1, farSc);
          this.transformEyeFlareFar.setAlpha(flareAlpha * 0.94);
          this.transformEyeFlareFar.setDepth(flareDepth);
          this.transformEyeFlareFar.setVisible(true);
        } else {
          this.transformEyeFlareNear.setVisible(false);
          this.transformEyeFlareFar.setVisible(false);
        }
        if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
      }

      if (this.knightSwordGlow) {
        const showSwordGlow =
          activeSprite === this.knightSwordSprite &&
          activeSprite.texture.key === 'knight_sword' &&
          this.knightSwordPhase === 'slashing';
        if (showSwordGlow) {
          const curFrame = Number(activeSprite.frame?.name ?? 5);
          const isPeakArc =
            curFrame === 8 ||
            curFrame === 9 ||
            curFrame === 13 ||
            curFrame === 17 ||
            curFrame === 19;
          const glowAlpha = (isPeakArc ? 0.62 : 0.36) + Math.sin(timeSec * 22) * 0.05;
          this.knightSwordGlow.setFrame(curFrame);
          this.knightSwordGlow.setPosition(activeSprite.x, activeSprite.y);
          this.knightSwordGlow.setScale(scaleX, scaleY);
          this.knightSwordGlow.setAngle(angle);
          this.knightSwordGlow.setFlipX(activeSprite.flipX);
          this.knightSwordGlow.setAlpha(glowAlpha);
          this.knightSwordGlow.setDepth(activeSprite.depth + 0.0002);
          this.knightSwordGlow.setVisible(true);
        } else {
          this.knightSwordGlow.setVisible(false);
        }
      }

      if (this.knightSwordWalkGlow) {
        const showSwordWalkGlow = activeSprite === this.knightSwordWalkSprite;
        if (showSwordWalkGlow) {
          const curFrame = Number(activeSprite.frame?.name ?? 0);
          const isPeakArc = curFrame === 3 || curFrame === 4;
          const glowAlpha = (isPeakArc ? 0.62 : 0.36) + Math.sin(timeSec * 22) * 0.05;
          this.knightSwordWalkGlow.setFrame(curFrame);
          this.knightSwordWalkGlow.setPosition(activeSprite.x, activeSprite.y);
          this.knightSwordWalkGlow.setScale(scaleX, scaleY);
          this.knightSwordWalkGlow.setAngle(angle);
          this.knightSwordWalkGlow.setFlipX(activeSprite.flipX);
          this.knightSwordWalkGlow.setAlpha(glowAlpha);
          this.knightSwordWalkGlow.setDepth(activeSprite.depth + 0.0002);
          this.knightSwordWalkGlow.setVisible(true);
        } else {
          this.knightSwordWalkGlow.setVisible(false);
        }
      }

      if (this.knightSwordCarryGlow) {
        const showSwordCarryGlow = activeSprite === this.knightSwordCarrySprite;
        if (showSwordCarryGlow) {
          const curFrame = Number(activeSprite.frame?.name ?? 0);
          const glowAlpha = 0.28 + Math.sin(timeSec * 12) * 0.06;
          this.knightSwordCarryGlow.setFrame(curFrame);
          this.knightSwordCarryGlow.setPosition(activeSprite.x, activeSprite.y);
          this.knightSwordCarryGlow.setScale(scaleX, scaleY);
          this.knightSwordCarryGlow.setAngle(angle);
          this.knightSwordCarryGlow.setFlipX(activeSprite.flipX);
          this.knightSwordCarryGlow.setAlpha(glowAlpha);
          this.knightSwordCarryGlow.setDepth(activeSprite.depth + 0.0002);
          this.knightSwordCarryGlow.setVisible(true);
        } else {
          this.knightSwordCarryGlow.setVisible(false);
        }
      }
    },

    showEmergencyWarning(message) {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) {
        this.showNotice(message);
        return;
      }
      if (!this.emergencyWarningEl || this.emergencyWarningEl.parentNode !== stageEl) {
        const el = document.createElement('div');
        el.className = 'emergency-warning';
        el.setAttribute('role', 'alert');
        el.setAttribute('aria-live', 'assertive');
        el.innerHTML =
          '<img class="emergency-warning__img" src="assets/ui/knight-transform-denied.png" alt="" draggable="false">';
        el.hidden = true;
        stageEl.appendChild(el);
        this.emergencyWarningEl = el;
      }
      const el = this.emergencyWarningEl;
      el.setAttribute('aria-label', message);
      if (this.emergencyWarningTimer) {
        clearTimeout(this.emergencyWarningTimer);
        this.emergencyWarningTimer = null;
      }
      if (this.emergencyWarningHideTimer) {
        clearTimeout(this.emergencyWarningHideTimer);
        this.emergencyWarningHideTimer = null;
      }
      if (el.hidden) {
        el.hidden = false;
        el.classList.remove('is-active');
        void el.offsetWidth;
      }
      el.classList.add('is-active');
      this.emergencyWarningTimer = setTimeout(() => {
        this.hideEmergencyWarning();
      }, 2600);
    },

    hideEmergencyWarning(immediate = false) {
      if (this.emergencyWarningTimer) {
        clearTimeout(this.emergencyWarningTimer);
        this.emergencyWarningTimer = null;
      }
      if (this.emergencyWarningHideTimer) {
        clearTimeout(this.emergencyWarningHideTimer);
        this.emergencyWarningHideTimer = null;
      }
      const el = this.emergencyWarningEl;
      if (!el) return;
      el.classList.remove('is-active');
      if (immediate || el.hidden) {
        el.hidden = true;
        return;
      }
      this.emergencyWarningHideTimer = setTimeout(() => {
        this.emergencyWarningHideTimer = null;
        if (this.emergencyWarningEl === el && !el.classList.contains('is-active')) {
          el.hidden = true;
        }
      }, 420);
    },

    showNotice(message) {
      if (this.noticeText) {
        this.noticeText.destroy();
        this.noticeText = null;
      }
      if (this.noticeTween) {
        this.noticeTween.stop();
        this.noticeTween = null;
      }
      const txt = this.add.text(this.scale.width / 2, 24, message, {
        fontFamily: 'monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: 'rgba(9, 11, 18, 0.88)',
        padding: { x: 8, y: 4 },
        align: 'center',
      });
      txt.setOrigin(0.5, 0.5);
      txt.setScrollFactor(0);
      txt.setDepth(30);
      txt.setResolution(2);
      this.noticeText = txt;

      this.noticeTween = this.tweens.add({
        targets: txt,
        y: 18,
        alpha: 0,
        delay: 1100,
        duration: 380,
        ease: 'Quad.Out',
        onComplete: () => {
          if (this.noticeText === txt) {
            this.noticeText = null;
            this.noticeTween = null;
          }
          txt.destroy();
        },
      });
    },

  };
})();
