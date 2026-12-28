(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const S = PG.sprites;
  const PIX = PG.pixelArt;
  PG.sceneMixins = PG.sceneMixins || {};

  PG.sceneMixins.spriteSetup = {
    handleResize(gameSize) {
      this.applyViewportSize(gameSize.width, gameSize.height);
    },

    ensureScrollingBackground() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bgLayerEl && this.bgLayerEl.parentNode === stageEl && this.bgCityBandEl && this.bgRoadBandEl) {
        const loc = this.inBedroom
          ? 'bedroom'
          : this.inKompleks
            ? 'kompleks'
            : (PG.state && PG.state.location) || 'city';
        if (this.bgLayerEl.dataset.location !== loc) {
          this.bgLayerEl.dataset.location = loc;
        }
        return this.bgLayerEl;
      }
      let layer = stageEl.querySelector('.bg-layer');
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'bg-layer';
        layer.setAttribute('aria-hidden', 'true');
        stageEl.insertBefore(layer, stageEl.firstChild);
      }

      if (!layer.querySelector('.bg-sky')) {
        const sky = document.createElement('div');
        sky.className = 'bg-sky';
        layer.appendChild(sky);
      }

      let cityBand = layer.querySelector('.bg-band--city');
      if (!cityBand) {
        cityBand = document.createElement('div');
        cityBand.className = 'bg-band bg-band--city';
        layer.appendChild(cityBand);
      }

      let roadBand = layer.querySelector('.bg-band--road');
      if (!roadBand) {
        roadBand = document.createElement('div');
        roadBand.className = 'bg-band bg-band--road';
        layer.appendChild(roadBand);
      }

      let bedroomImg = layer.querySelector('.bg-bedroom-img');
      if (!bedroomImg) {
        bedroomImg = document.createElement('img');
        bedroomImg.className = 'bg-bedroom-img';
        bedroomImg.src = 'assets/bg/bg-bedroom-spacious.jpg';
        bedroomImg.alt = '';
        bedroomImg.draggable = false;
        layer.appendChild(bedroomImg);
      }

      let kompleksImg = layer.querySelector('.bg-kompleks-img');
      if (!kompleksImg) {
        kompleksImg = document.createElement('img');
        kompleksImg.className = 'bg-kompleks-img';
        kompleksImg.src = 'assets/bg/bg-kompleks.jpg';
        kompleksImg.alt = '';
        kompleksImg.draggable = false;
        layer.appendChild(kompleksImg);
      }

      let kompleksExtImg = layer.querySelector('.bg-kompleks-ext-img');
      if (!kompleksExtImg) {
        kompleksExtImg = document.createElement('img');
        kompleksExtImg.className = 'bg-kompleks-img bg-kompleks-ext-img';
        kompleksExtImg.src = 'assets/bg/bg-kompleks-exit.jpg';
        kompleksExtImg.alt = '';
        kompleksExtImg.draggable = false;
        layer.appendChild(kompleksExtImg);
      }

      this.bgLayerEl = layer;
      this.bgLayerEl.dataset.location = this.inBedroom
        ? 'bedroom'
        : this.inKompleks
          ? 'kompleks'
          : (PG.state && PG.state.location) || 'city';
      this.bgCityBandEl = cityBand;
      this.bgRoadBandEl = roadBand;
      this.bgBedroomImgEl = bedroomImg;
      this.bgKompleksImgEl = kompleksImg;
      this.bgKompleksExtImgEl = kompleksExtImg;
      this.bgCityTiles = Array.from(cityBand.querySelectorAll('.bg-tile'));
      this.bgRoadTiles = Array.from(roadBand.querySelectorAll('.bg-tile'));
      if (!this.bgPreloaded) {
        this.bgPreloaded = true;
        ['assets/bg/bg-bedroom-spacious.jpg', 'assets/bg/bg-kompleks.jpg', 'assets/bg/bg-kompleks-exit.jpg', 'assets/bg/desert-sky.png', 'assets/bg/desert-scenery.png', 'assets/bg/desert-road.png'].forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      }
      return layer;
    },

    getActiveCameraZoom(safeW, safeH) {
      const baseZoom = Math.max(0.5, safeH / C.BASE_HEIGHT);
      if (this.inBedroom) {
        return Math.max(baseZoom, safeW / C.BEDROOM_WORLD_W);
      }
      if (this.inKompleks) {
        return Math.max(baseZoom, safeW / C.KOMPLEKS_WORLD_W);
      }
      return baseZoom;
    },

    applyLocation() {
      const layer = this.ensureScrollingBackground();
      if (!layer) return;
      layer.dataset.location = this.inBedroom
        ? 'bedroom'
        : this.inKompleks
          ? 'kompleks'
          : (PG.state && PG.state.location) || 'city';
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const targetZoom = this.getActiveCameraZoom(safeW, safeH);
      if (Math.abs((this.cameraZoom || 0) - targetZoom) > 0.001) {
        this.applyViewportSize(safeW, safeH);
        return;
      }
      this.updateScrollingBackground();
    },

    syncParallaxTiles(bandEl, tiles, offsetPx, tileW, safeW, tileClass) {
      const neededTiles = Math.ceil(safeW / tileW) + 2;
      while (tiles.length < neededTiles) {
        const tile = document.createElement('div');
        tile.className = `bg-tile ${tileClass}`;
        bandEl.appendChild(tile);
        tiles.push(tile);
      }

      const firstTileIdx = Math.floor(offsetPx / tileW);
      for (let i = 0; i < tiles.length; i += 1) {
        const tile = tiles[i];
        if (i >= neededTiles) {
          tile.style.display = 'none';
          continue;
        }
        const tileIdx = firstTileIdx + i;
        const x = tileIdx * tileW - offsetPx;
        const isFlipped = (((tileIdx % 2) + 2) % 2) === 1;
        tile.style.display = 'block';
        tile.style.width = `${tileW + 1}px`;
        tile.style.transform = isFlipped
          ? `translate3d(${x}px, 0, 0) scaleX(-1)`
          : `translate3d(${x}px, 0, 0)`;
      }
    },

    updateScrollingBackground(forcedLeftCss, forcedTopCss) {
      const layer = this.ensureScrollingBackground();
      if (!layer) return;

      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const tileW = Math.max(1, Math.round(safeH * (2000 / 1125)));
      const worldLeftCss = Number.isFinite(forcedLeftCss)
        ? forcedLeftCss
        : Math.round(this.cameraX * zoom - safeW * 0.5);

      if (this.inBedroom && this.bgBedroomImgEl) {
        // Kunci 1:1 dengan kamera Phaser pada semua rasio layar (anchor bawah agar lantai tidak terpotong)
        const roomW = Math.round(C.BEDROOM_WORLD_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        this.bgBedroomImgEl.style.width = `${roomW}px`;
        this.bgBedroomImgEl.style.height = `${roomH}px`;
        this.bgBedroomImgEl.style.transform = `translate3d(${left}px, ${top}px, 0) scaleX(-1)`;
        this.bedroomImgRect = { left, top, width: roomW, height: roomH, mismatch: false };
        if (PG.devWalkable && PG.devWalkable.syncOverlay) {
          PG.devWalkable.syncOverlay();
        }
        return;
      }

      if (this.inKompleks && this.bgKompleksImgEl) {
        const segW = Math.round(C.KOMPLEKS_SEG_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        this.bgKompleksImgEl.style.width = `${segW + 1}px`;
        this.bgKompleksImgEl.style.height = `${roomH}px`;
        this.bgKompleksImgEl.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        if (this.bgKompleksExtImgEl) {
          this.bgKompleksExtImgEl.style.width = `${segW}px`;
          this.bgKompleksExtImgEl.style.height = `${roomH}px`;
          this.bgKompleksExtImgEl.style.transform = `translate3d(${left + segW}px, ${top}px, 0)`;
        }
        return;
      }

      // 3-layer parallax: sky/moon diam (0x), kota sangat lambat (0.14x), jalan & lampu 1:1 (1.0x)
      const cityOffset = Math.round(worldLeftCss * 0.14);
      const roadOffset = worldLeftCss;
      const tileChanged = this.lastBgTileW !== tileW;

      if (tileChanged || this.lastBgCityOffset !== cityOffset) {
        this.lastBgCityOffset = cityOffset;
        this.syncParallaxTiles(this.bgCityBandEl, this.bgCityTiles, cityOffset, tileW, safeW, 'bg-tile--city');
      }
      if (tileChanged || this.lastBgRoadOffset !== roadOffset) {
        this.lastBgRoadOffset = roadOffset;
        this.syncParallaxTiles(this.bgRoadBandEl, this.bgRoadTiles, roadOffset, tileW, safeW, 'bg-tile--road');
      }
      this.lastBgTileW = tileW;
    },

    updateCamera(dt = 0, snap = false) {
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const viewWorldW = safeW / zoom;
      if (this.inBedroom) {
        const roomW = C.BEDROOM_WORLD_W;
        let roomTargetX;
        if (viewWorldW >= roomW) {
          roomTargetX = roomW * 0.5;
        } else {
          const rawX = this.player ? this.player.x : C.BEDROOM_START_X;
          roomTargetX = Phaser.Math.Clamp(rawX, viewWorldW * 0.5, roomW - viewWorldW * 0.5);
        }
        if (snap || dt <= 0 || !Number.isFinite(this.cameraX)) {
          this.cameraX = roomTargetX;
        } else {
          const blend = 1 - Math.exp(-8 * dt);
          this.cameraX += (roomTargetX - this.cameraX) * blend;
          if (Math.abs(roomTargetX - this.cameraX) < 0.1) this.cameraX = roomTargetX;
        }
        const camY = C.BASE_HEIGHT - (safeH * 0.5) / zoom;
        const snappedLeftCss = Math.round(this.cameraX * zoom - safeW * 0.5);
        const snappedTopCss = Math.round(camY * zoom - safeH * 0.5);
        const renderCamX = (snappedLeftCss + safeW * 0.5) / zoom;
        const renderCamY = (snappedTopCss + safeH * 0.5) / zoom;
        this.cameraY = camY;
        const cam = this.cameras.main;
        if (cam) cam.centerOn(renderCamX, renderCamY);
        if (this.lightningFlash) this.lightningFlash.setPosition(renderCamX, renderCamY);
        this.updateScrollingBackground(snappedLeftCss, snappedTopCss);
        return;
      }
      // Aturan kamera 30/70: karakter berada di 30% dari tepi belakang hadapan (70% jarak pandang ke depan)
      const LOOKAHEAD_RATIO = 0.2;
      const isMotoFocus =
        !this.inKompleks &&
        this.motorcycleSprite &&
        this.motorcycleSprite.visible &&
        (this.motorcyclePhase === 'camera-focus-ride' ||
          (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0));
      const dialogueLeash =
        !this.inKompleks && !isMotoFocus && this.getRiderDialogueLeash
          ? this.getRiderDialogueLeash()
          : null;
      const isDialogueFocus = Boolean(dialogueLeash);
      const isLockedFocus = isMotoFocus || isDialogueFocus;
      const startedMotoReturn = Boolean(
        !snap && dt > 0 && Number.isFinite(this.cameraX) && this.wasMotoFocus && !isLockedFocus,
      );
      if (snap || dt <= 0 || !Number.isFinite(this.cameraX) || isLockedFocus) {
        this.cameraReturnActive = false;
        this.cameraReturnOffset = 0;
        this.cameraReturnVel = 0;
      }
      this.wasMotoFocus = Boolean(isLockedFocus);
      if (snap) {
        this.teleportKillFocusTimer = 0;
        this.teleportKillFocusX = null;
      } else if (this.teleportKillFocusTimer > 0 && dt > 0 && !this.isTeleporting) {
        this.teleportKillFocusTimer = Math.max(0, this.teleportKillFocusTimer - dt);
        if (this.teleportKillFocusTimer === 0) {
          this.teleportKillFocusX = null;
        }
      }
      const hasActiveMonster = Boolean(
        !this.inKompleks &&
          !isLockedFocus &&
          this.player &&
          this.monsterSprite &&
          this.monsterSprite.visible &&
          this.monsterState !== 'death',
      );
      const hasActiveBegal = Boolean(
        !this.inKompleks &&
          !isLockedFocus &&
          !hasActiveMonster &&
          this.player &&
          this.hasActiveBegalEnemies &&
          this.hasActiveBegalEnemies(),
      );
      const hasTeleportKillHold = Boolean(
        !this.inKompleks &&
          !isLockedFocus &&
          !hasActiveMonster &&
          !hasActiveBegal &&
          this.player &&
          this.teleportKillFocusTimer > 0 &&
          Number.isFinite(this.teleportKillFocusX),
      );
      const hasActiveEnemy = hasActiveMonster || hasActiveBegal || hasTeleportKillHold;

      let targetX;
      if (isMotoFocus) {
        // Posisikan pengendara motor sekitar 30% dari tepi belakang hadapan (30/70)
        targetX = this.motorcycleSprite.x + this.motorcycleDir * (viewWorldW * LOOKAHEAD_RATIO);
        this.cameraWalkHoldTimer = 0;
        this.cameraOffsetVel = 0;
      } else if (isDialogueFocus) {
        // Fokuskan kamera ke karakter yang dialognya masih aktif agar player tidak meninggalkannya
        targetX = dialogueLeash.anchorX;
        this.cameraWalkHoldTimer = 0;
        this.cameraOffsetVel = 0;
      } else if (hasActiveEnemy) {
        // Mode duel: fokus ke titik tengah player & musuh agar keduanya tetap di dalam layar
        const focusEnemyX = hasActiveMonster
          ? this.monsterSprite.x
          : hasActiveBegal
            ? this.getBegalFocusX()
            : this.teleportKillFocusX;
        const midX = (this.player.x + focusEnemyX) * 0.5;
        const maxOffset = Math.max(0, viewWorldW * 0.5 - 38);
        targetX = Phaser.Math.Clamp(
          midX,
          this.player.x - maxOffset,
          this.player.x + maxOffset,
        );
        this.cameraWalkHoldTimer = 0;
        // Sinkronkan offset eksplorasi agar transisi keluar setelah musuh kalah tetap halus
        this.cameraOffsetRatio = viewWorldW > 0 ? (targetX - this.player.x) / viewWorldW : 0;
        this.cameraOffsetVel = 0;
      } else {
        // Balik sisi jarak pandang HANYA setelah player berbalik & benar-benar mulai berjalan (bukan sekadar menoleh/tap)
        if (snap || !Number.isFinite(this.cameraLookDir)) {
          this.cameraLookDir = this.facing === -1 ? -1 : 1;
          this.cameraWalkHoldTimer = 0;
        } else if (this.player && this.player.body && this.isMoveInputHeld) {
          const vx = this.player.body.velocity.x;
          const walkingOppositeLook =
            this.facing !== this.cameraLookDir &&
            Math.abs(vx) > 25 &&
            Math.sign(vx) === this.facing;
          if (walkingOppositeLook) {
            this.cameraWalkHoldTimer = (this.cameraWalkHoldTimer || 0) + dt;
            if (this.cameraWalkHoldTimer >= 0.18) {
              this.cameraLookDir = this.facing;
              this.cameraWalkHoldTimer = 0;
            }
          } else {
            this.cameraWalkHoldTimer = 0;
          }
        } else {
          this.cameraWalkHoldTimer = 0;
        }

        const targetRatio = this.cameraLookDir * LOOKAHEAD_RATIO;
        if (snap || dt <= 0 || !Number.isFinite(this.cameraOffsetRatio)) {
          this.cameraOffsetRatio = targetRatio;
          this.cameraOffsetVel = 0;
        } else {
          // Critically damped spring (ease-in & ease-out tanpa hentakan awal maupun overshoot)
          const smoothTime = 0.52;
          const omega = 2 / smoothTime;
          const x = omega * dt;
          const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
          const change = this.cameraOffsetRatio - targetRatio;
          const vel = Number.isFinite(this.cameraOffsetVel) ? this.cameraOffsetVel : 0;
          const temp = (vel + omega * change) * dt;
          this.cameraOffsetVel = (vel - omega * temp) * exp;
          this.cameraOffsetRatio = targetRatio + (change + temp) * exp;
          if (Math.abs(targetRatio - this.cameraOffsetRatio) < 0.0005 && Math.abs(this.cameraOffsetVel) < 0.002) {
            this.cameraOffsetRatio = targetRatio;
            this.cameraOffsetVel = 0;
          }
        }

        // Posisikan karakter di 30% dari sisi belakang hadapan (70% jarak pandang ke depan)
        targetX = this.player
          ? this.player.x + viewWorldW * this.cameraOffsetRatio
          : viewWorldW * 0.5;
      }

      let minCamX = -Infinity;
      let maxCamX = Infinity;
      if (this.inKompleks) {
        if (viewWorldW >= C.KOMPLEKS_WORLD_W) {
          minCamX = C.KOMPLEKS_WORLD_W * 0.5;
          maxCamX = minCamX;
        } else {
          minCamX = viewWorldW * 0.5;
          maxCamX = C.KOMPLEKS_WORLD_W - viewWorldW * 0.5;
        }
      } else if (
        PG.state &&
        PG.state.location === 'city' &&
        this.getCityKompleksReturnX
      ) {
        minCamX = this.getCityKompleksReturnX() - 36 + viewWorldW * 0.5;
      }
      targetX = Phaser.Math.Clamp(targetX, minCamX, maxCamX);

      if (startedMotoReturn) {
        this.cameraReturnActive = true;
        this.cameraReturnOffset = this.cameraX - targetX;
        this.cameraReturnVel = 0;
      }

      if (snap || dt <= 0 || !Number.isFinite(this.cameraX)) {
        this.cameraX = targetX;
      } else if (this.cameraReturnActive) {
        // Spring pada offset relatif (bukan cameraX - targetX) agar transisi kembali tidak tertinggal saat player berjalan/berlari
        const smoothTime = 0.55;
        const omega = 2 / smoothTime;
        const x = omega * dt;
        const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
        const change = Number.isFinite(this.cameraReturnOffset) ? this.cameraReturnOffset : 0;
        const vel = Number.isFinite(this.cameraReturnVel) ? this.cameraReturnVel : 0;
        const temp = (vel + omega * change) * dt;
        this.cameraReturnVel = (vel - omega * temp) * exp;
        this.cameraReturnOffset = (change + temp) * exp;
        if (Math.abs(this.cameraReturnOffset) < 0.75 && Math.abs(this.cameraReturnVel) < 8) {
          this.cameraReturnOffset = 0;
          this.cameraReturnActive = false;
          this.cameraReturnVel = 0;
        }
        this.cameraX = targetX + this.cameraReturnOffset;
      } else {
        const followSpeed = isLockedFocus ? 4.8 : hasActiveEnemy ? 5.5 : 10;
        const blend = 1 - Math.exp(-followSpeed * dt);
        this.cameraX += (targetX - this.cameraX) * blend;
        if (Math.abs(targetX - this.cameraX) < 0.1) {
          this.cameraX = targetX;
        }
      }

      const clampedCamX = Phaser.Math.Clamp(this.cameraX, minCamX, maxCamX);
      if (clampedCamX !== this.cameraX) {
        this.cameraX = clampedCamX;
        if (this.cameraReturnActive) {
          this.cameraReturnOffset = 0;
          this.cameraReturnVel = 0;
          this.cameraReturnActive = false;
        }
      }

      const cam = this.cameras.main;
      const camY = this.inKompleks ? C.BASE_HEIGHT - (safeH * 0.5) / zoom : C.BASE_HEIGHT / 2;
      const snappedLeftCss = Math.round(this.cameraX * zoom - safeW * 0.5);
      const snappedTopCss = Math.round(camY * zoom - safeH * 0.5);
      const renderCamX = (snappedLeftCss + safeW * 0.5) / zoom;
      const renderCamY = (snappedTopCss + safeH * 0.5) / zoom;
      if (cam) {
        this.cameraY = camY;
        cam.centerOn(renderCamX, renderCamY);
      }

      if (this.lightningFlash) {
        this.lightningFlash.setPosition(renderCamX, renderCamY);
      }

      this.updateScrollingBackground(snappedLeftCss, snappedTopCss);
    },

    applyViewportSize(width, height) {
      const safeW = Math.max(1, width);
      const safeH = Math.max(1, height);
      const zoom = this.getActiveCameraZoom(safeW, safeH);
      this.viewWidthPx = safeW;
      this.viewHeightPx = safeH;
      this.cameraZoom = zoom;
      this.worldWidth = Math.max(320, Math.ceil(safeW / zoom));

      const cam = this.cameras.main;
      cam.setZoom(zoom);
      // pixelArt:true memaksa roundPixels=true di Config sehingga Camera.preRender
      // mem-floor scrollX/scrollY dalam world pixel (lompat 3–4.5px saat zoom > 1).
      // Nonaktifkan di kamera karena renderCamX/Y sudah di-snap ke grid CSS pixel 1:1 dengan background DOM.
      cam.setRoundPixels(false);

      // Izinkan pergerakan horizontal terus-menerus tanpa dinding kotak
      this.physics.world.setBoundsCollision(false, false, false, false);

      if (this.lightningFlash) {
        this.lightningFlash.setSize(this.worldWidth + 4, C.BASE_HEIGHT);
      }

      this.lastBgTileW = 0;
      this.updateCamera(0, true);
      this.drawCityBackdrop();
    },

    buildTexturesAndAnimations() {
      PIX.createSpriteSheetFromMatrices(this, 'player', PIX.PLAYER_FRAMES, PIX.CHAR_PALETTE, 30, 34);
      PIX.createSpriteSheetFromMatrices(this, 'player-knife', PIX.KNIFE_FRAMES, PIX.CHAR_PALETTE, 30, 34);
      PIX.createSpriteSheetFromMatrices(this, 'bullet', PIX.BULLET_FRAMES, PIX.BULLET_PALETTE, 5, 3);
      PIX.createSpriteSheetFromMatrices(this, 'muzzle', PIX.MUZZLE_FRAMES, PIX.BULLET_PALETTE, 16, 12);
      PIX.createSpriteSheetFromMatrices(this, 'slash', PIX.SLASH_FRAMES, PIX.SLASH_PALETTE, 22, 24);
      PIX.createPixelTexture(this, 'pixel', 2, '#ffffff');
      if (!this.textures.exists('casing')) {
        const casingTex = this.textures.createCanvas('casing', 12, 6);
        const cctx = casingTex.getContext();
        cctx.clearRect(0, 0, 12, 6);
        // Gradien silinder kuningan metalik (highlight atas, bayangan bawah)
        const bodyGrad = cctx.createLinearGradient(0, 0.5, 0, 5.5);
        bodyGrad.addColorStop(0, '#92400e');
        bodyGrad.addColorStop(0.26, '#fef08a');
        bodyGrad.addColorStop(0.45, '#eab308');
        bodyGrad.addColorStop(0.78, '#b45309');
        bodyGrad.addColorStop(1, '#5c2408');
        // Rim belakang (dasar selongsong)
        cctx.fillStyle = bodyGrad;
        cctx.fillRect(0.6, 0.9, 1.3, 4.2);
        // Alur extractor tipis
        cctx.fillStyle = '#451a03';
        cctx.fillRect(1.9, 1.5, 0.8, 3.0);
        // Badan utama selongsong sedikit meruncing di ujung
        cctx.fillStyle = bodyGrad;
        cctx.beginPath();
        cctx.roundRect(2.6, 1.0, 8.6, 4.0, [0.8, 1.2, 1.2, 0.8]);
        cctx.fill();
        // Mulut selongsong gelap (rongga ujung depan)
        cctx.fillStyle = '#1c1917';
        cctx.beginPath();
        cctx.ellipse(11.1, 3.0, 0.7, 1.45, 0, 0, Math.PI * 2);
        cctx.fill();
        // Kilau tipis di punggung selongsong
        cctx.fillStyle = 'rgba(255, 251, 235, 0.75)';
        cctx.fillRect(3.2, 1.5, 6.2, 0.9);
        casingTex.refresh();
      }

      // Tekstur percikan bulat lembut untuk aura & petir transformasi (tanpa sudut kotak)
      if (!this.textures.exists('spark_soft')) {
        const sparkTex = this.textures.createCanvas('spark_soft', 8, 8);
        const sctx = sparkTex.getContext();
        const sgrad = sctx.createRadialGradient(4, 4, 0.2, 4, 4, 3.8);
        sgrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        sgrad.addColorStop(0.32, 'rgba(255, 240, 235, 0.85)');
        sgrad.addColorStop(0.68, 'rgba(255, 180, 170, 0.28)');
        sgrad.addColorStop(1, 'rgba(255, 120, 120, 0)');
        sctx.fillStyle = sgrad;
        sctx.fillRect(0, 0, 8, 8);
        sparkTex.refresh();
      }

      // Tekstur bayangan pijakan natural (soft radial + ambient occlusion + titik tumpuan kaki)
      const drawSoftEllipse = (ctx, cx, cy, rx, ry, innerColor, midColor, midStop = 0.55) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        grad.addColorStop(0, innerColor);
        grad.addColorStop(midStop, midColor);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      if (!this.textures.exists('player_ground_shadow')) {
        const pc = document.createElement('canvas');
        pc.width = 64;
        pc.height = 24;
        const pctx = pc.getContext('2d');
        drawSoftEllipse(pctx, 32, 12.5, 29, 9.5, 'rgba(4, 6, 16, 0.34)', 'rgba(6, 9, 20, 0.16)', 0.5);
        drawSoftEllipse(pctx, 32, 12, 21, 6.8, 'rgba(3, 5, 13, 0.48)', 'rgba(4, 6, 15, 0.22)', 0.58);
        drawSoftEllipse(pctx, 24.5, 11.5, 8.5, 3.6, 'rgba(2, 3, 9, 0.56)', 'rgba(2, 3, 9, 0.2)', 0.55);
        drawSoftEllipse(pctx, 39.5, 11.5, 8.5, 3.6, 'rgba(2, 3, 9, 0.56)', 'rgba(2, 3, 9, 0.2)', 0.55);
        this.textures.addCanvas('player_ground_shadow', pc);
      }

      if (!this.textures.exists('monster_ground_shadow')) {
        const mc = document.createElement('canvas');
        mc.width = 96;
        mc.height = 32;
        const mctx = mc.getContext('2d');
        drawSoftEllipse(mctx, 48, 16.5, 45, 13.5, 'rgba(3, 2, 10, 0.36)', 'rgba(6, 4, 18, 0.16)', 0.5);
        drawSoftEllipse(mctx, 48, 16, 33, 9.5, 'rgba(2, 1, 8, 0.54)', 'rgba(4, 2, 14, 0.26)', 0.56);
        drawSoftEllipse(mctx, 33.5, 15.5, 13, 5.2, 'rgba(1, 0, 6, 0.58)', 'rgba(2, 1, 10, 0.2)', 0.52);
        drawSoftEllipse(mctx, 60.5, 16, 13.5, 5.6, 'rgba(1, 0, 6, 0.56)', 'rgba(2, 1, 10, 0.2)', 0.52);
        drawSoftEllipse(mctx, 47, 17, 16, 5.8, 'rgba(1, 0, 6, 0.44)', 'rgba(2, 1, 10, 0.16)', 0.52);
        this.textures.addCanvas('monster_ground_shadow', mc);
      }

      const registerWeaponAnims = (prefix, textureKey, attackAnimName, attackFrames, attackRate, breatheFrame) => {
        if (!this.anims.exists(`${prefix}-idle`)) {
          this.anims.create({
            key: `${prefix}-idle`,
            frames: [
              { key: textureKey, frame: 0 },
              { key: textureKey, frame: 0 },
              { key: textureKey, frame: 0 },
              { key: textureKey, frame: breatheFrame },
              { key: textureKey, frame: breatheFrame },
              { key: textureKey, frame: breatheFrame },
              { key: textureKey, frame: 0 },
              { key: textureKey, frame: 1 },
              { key: textureKey, frame: 0 },
              { key: textureKey, frame: breatheFrame },
              { key: textureKey, frame: breatheFrame },
              { key: textureKey, frame: breatheFrame },
            ],
            frameRate: 3,
            repeat: -1,
          });
        }
        if (!this.anims.exists(`${prefix}-walk`)) {
          this.anims.create({
            key: `${prefix}-walk`,
            frames: this.anims.generateFrameNumbers(textureKey, { frames: [2, 3, 4, 5] }),
            frameRate: 10,
            repeat: -1,
          });
        }
        if (!this.anims.exists(`${prefix}-jump`)) {
          this.anims.create({
            key: `${prefix}-jump`,
            frames: [{ key: textureKey, frame: 6 }],
            frameRate: 1,
            repeat: 0,
          });
        }
        if (!this.anims.exists(`${prefix}-${attackAnimName}`)) {
          this.anims.create({
            key: `${prefix}-${attackAnimName}`,
            frames: this.anims.generateFrameNumbers(textureKey, { frames: attackFrames }),
            frameRate: attackRate,
            repeat: 0,
          });
        }
      };

      registerWeaponAnims('player', 'player', 'shoot', [7], 1, 8);
      registerWeaponAnims('player-knife', 'player-knife', 'slash', [7, 8, 9, 10], 22, 11);

      if (!this.anims.exists('slash-arc')) {
        this.anims.create({
          key: 'slash-arc',
          frames: this.anims.generateFrameNumbers('slash', { frames: [0, 1, 2] }),
          frameRate: 24,
          repeat: 0,
        });
      }
    },

    drawCityBackdrop() {
      if (this.bgGraphics) {
        this.bgGraphics.clear();
        this.bgGraphics.setDepth(0);
      }
      for (const star of this.stars) {
        star.rect.destroy();
      }
      this.stars = [];

      if (this.playerShadow) this.playerShadow.setDepth(3);
      if (this.player) this.player.setDepth(4);
    },

  };
})();
