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
          : this.inTrainingArena
            ? 'training'
            : this.inLorong
              ? 'lorong'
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

      let kompleksPosterImg = layer.querySelector('.bg-kompleks-poster-img');
      if (!kompleksPosterImg) {
        kompleksPosterImg = document.createElement('img');
        kompleksPosterImg.className = 'bg-kompleks-poster-img';
        kompleksPosterImg.src = 'assets/bg/poster-hilang.png';
        kompleksPosterImg.alt = '';
        kompleksPosterImg.draggable = false;
        layer.appendChild(kompleksPosterImg);
      }

      let kompleksLorongDark = layer.querySelector('.bg-kompleks-lorong-dark');
      if (!kompleksLorongDark) {
        kompleksLorongDark = document.createElement('div');
        kompleksLorongDark.className = 'bg-kompleks-lorong-dark';
        kompleksLorongDark.setAttribute('aria-hidden', 'true');
        layer.appendChild(kompleksLorongDark);
      }

      let lorongImg = layer.querySelector('.bg-lorong-img');
      if (!lorongImg) {
        lorongImg = document.createElement('img');
        lorongImg.className = 'bg-lorong-img';
        lorongImg.src = 'assets/bg/bg-lorong.jpg';
        lorongImg.alt = '';
        lorongImg.draggable = false;
        layer.appendChild(lorongImg);
      }

      let trainingImg = layer.querySelector('.bg-training-img');
      if (!trainingImg) {
        trainingImg = document.createElement('img');
        trainingImg.className = 'bg-training-img';
        trainingImg.src = 'assets/bg/bg-training-arena.jpg';
        trainingImg.alt = '';
        trainingImg.draggable = false;
        layer.appendChild(trainingImg);
      }

      this.bgLayerEl = layer;
      this.bgLayerEl.dataset.location = this.inBedroom
        ? 'bedroom'
        : this.inTrainingArena
          ? 'training'
          : this.inLorong
            ? 'lorong'
            : this.inKompleks
              ? 'kompleks'
              : (PG.state && PG.state.location) || 'city';
      this.bgCityBandEl = cityBand;
      this.bgRoadBandEl = roadBand;
      this.bgBedroomImgEl = bedroomImg;
      this.bgKompleksImgEl = kompleksImg;
      this.bgKompleksExtImgEl = kompleksExtImg;
      this.bgKompleksPosterImgEl = kompleksPosterImg;
      this.bgKompleksLorongDarkEl = kompleksLorongDark;
      this.bgLorongImgEl = lorongImg;
      this.bgTrainingImgEl = trainingImg;
      this.bgCityTiles = Array.from(cityBand.querySelectorAll('.bg-tile'));
      this.bgRoadTiles = Array.from(roadBand.querySelectorAll('.bg-tile'));
      if (!this.bgPreloaded) {
        this.bgPreloaded = true;
        window.setTimeout(() => {
          ['assets/bg/bg-bedroom-spacious.jpg', 'assets/bg/bg-kompleks.jpg', 'assets/bg/bg-kompleks-exit.jpg', 'assets/bg/bg-lorong.jpg', 'assets/bg/bg-training-arena.jpg', 'assets/bg/poster-hilang.png', 'assets/bg/desert-sky.png', 'assets/bg/desert-scenery.png', 'assets/bg/desert-road.png'].forEach((src) => {
            const img = new Image();
            img.src = src;
          });
        }, 2200);
      }
      return layer;
    },

    getActiveCameraZoom(safeW, safeH) {
      const baseZoom = Math.max(0.5, safeH / C.BASE_HEIGHT);
      if (this.inBedroom) {
        return Math.max(baseZoom, safeW / C.BEDROOM_WORLD_W);
      }
      if (this.inTrainingArena) {
        return Math.max(baseZoom, safeW / C.TRAINING_WORLD_W);
      }
      if (this.inLorong) {
        return Math.max(baseZoom, safeW / C.LORONG_WORLD_W);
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
        : this.inTrainingArena
          ? 'training'
          : this.inLorong
            ? 'lorong'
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

    syncParallaxTiles(bandEl, tiles, offsetPx, tileW, safeW, tileClass, allowFlip = true) {
      const neededTiles = Math.ceil(safeW / tileW) + 2;
      while (tiles.length < neededTiles) {
        const tile = document.createElement('div');
        tile.className = `bg-tile ${tileClass}`;
        bandEl.appendChild(tile);
        tiles.push(tile);
      }

      const firstTileIdx = Math.floor(offsetPx / tileW);
      const widthStr = `${tileW + 1}px`;
      for (let i = 0; i < tiles.length; i += 1) {
        const tile = tiles[i];
        if (i >= neededTiles) {
          if (tile._lastDisplay !== 'none') {
            tile._lastDisplay = 'none';
            tile.style.display = 'none';
          }
          continue;
        }
        const tileIdx = firstTileIdx + i;
        const x = tileIdx * tileW - offsetPx;
        const isFlipped = allowFlip && (((tileIdx % 2) + 2) % 2) === 1;
        if (tile._lastDisplay !== 'block') {
          tile._lastDisplay = 'block';
          tile.style.display = 'block';
        }
        if (tile._lastWidth !== widthStr) {
          tile._lastWidth = widthStr;
          tile.style.width = widthStr;
        }
        const transformStr = isFlipped
          ? `translate3d(${x}px, 0, 0) scaleX(-1)`
          : `translate3d(${x}px, 0, 0)`;
        if (tile._lastTransform !== transformStr) {
          tile._lastTransform = transformStr;
          tile.style.transform = transformStr;
        }
      }
    },

    updateScrollingBackground(forcedLeftCss, forcedTopCss, forcedZoom) {
      const layer = this.ensureScrollingBackground();
      if (!layer) return;

      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = Number.isFinite(forcedZoom)
        ? forcedZoom
        : this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const tileW = Math.max(1, Math.round(safeH * (2000 / 1125)));
      const worldLeftCss = Number.isFinite(forcedLeftCss)
        ? forcedLeftCss
        : Math.round(this.cameraX * zoom - safeW * 0.5);

      const applyRoomEl = (el, w, h, tx, ty, extra = '') => {
        const wStr = `${w}px`;
        const hStr = `${h}px`;
        const tStr = `translate3d(${tx}px, ${ty}px, 0)${extra}`;
        if (el._lastW !== wStr) {
          el._lastW = wStr;
          el.style.width = wStr;
        }
        if (el._lastH !== hStr) {
          el._lastH = hStr;
          el.style.height = hStr;
        }
        if (el._lastT !== tStr) {
          el._lastT = tStr;
          el.style.transform = tStr;
          return true;
        }
        return false;
      };

      if (this.inBedroom && this.bgBedroomImgEl) {
        // Kunci 1:1 dengan kamera Phaser pada semua rasio layar (anchor bawah agar lantai tidak terpotong)
        const roomW = Math.round(C.BEDROOM_WORLD_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        const prevRect = this.bedroomImgRect;
        const changed =
          applyRoomEl(this.bgBedroomImgEl, roomW, roomH, left, top, ' scaleX(-1)') ||
          !prevRect ||
          prevRect.left !== left ||
          prevRect.top !== top ||
          prevRect.width !== roomW ||
          prevRect.height !== roomH;
        if (changed) {
          this.bedroomImgRect = { left, top, width: roomW, height: roomH, mismatch: false };
          if (PG.devWalkable && PG.devWalkable.syncOverlay) {
            PG.devWalkable.syncOverlay();
          }
        }
        return;
      }

      if (this.inTrainingArena && this.bgTrainingImgEl) {
        const roomW = Math.round(C.TRAINING_WORLD_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        applyRoomEl(this.bgTrainingImgEl, roomW, roomH, left, top);
        return;
      }

      if (this.inLorong && this.bgLorongImgEl) {
        const roomW = Math.round(C.LORONG_WORLD_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        applyRoomEl(this.bgLorongImgEl, roomW, roomH, left, top);
        return;
      }

      if (this.inKompleks && this.bgKompleksImgEl) {
        const segW = Math.round(C.KOMPLEKS_SEG_W * zoom);
        const roomH = Math.round(C.BASE_HEIGHT * zoom);
        const left = -worldLeftCss || 0;
        const top = Number.isFinite(forcedTopCss) ? (-forcedTopCss || 0) : Math.round(safeH - roomH);
        applyRoomEl(this.bgKompleksImgEl, segW + 1, roomH, left, top);
        if (this.bgKompleksExtImgEl) {
          applyRoomEl(this.bgKompleksExtImgEl, segW, roomH, left + segW, top);
        }
        if (this.bgKompleksPosterImgEl) {
          const posterW = Math.round(((18 / 2000) * segW) * 10) / 10;
          const posterH = Math.round(((23.5 / 562) * roomH) * 10) / 10;
          const posterX = Math.round((left + segW + (1137.5 / 2000) * segW - posterW * 0.5) * 10) / 10;
          const posterY = Math.round((top + (389 / 562) * roomH - posterH * 0.5) * 10) / 10;
          applyRoomEl(this.bgKompleksPosterImgEl, posterW, posterH, posterX, posterY);
        }
        if (this.bgKompleksLorongDarkEl) {
          const lorongW = Math.round(((92 / 2000) * segW) * 10) / 10;
          const lorongH = Math.round(((128 / 562) * roomH) * 10) / 10;
          const lorongX = Math.round((left + segW + (659 / 2000) * segW) * 10) / 10;
          const lorongY = Math.round((top + (322 / 562) * roomH) * 10) / 10;
          applyRoomEl(this.bgKompleksLorongDarkEl, lorongW, lorongH, lorongX, lorongY);
        }
        return;
      }

      // 3-layer parallax: sky/moon diam (0x), kota sangat lambat (0.14x), jalan & lampu 1:1 (1.0x)
      const cityOffset = Math.round(worldLeftCss * 0.14);
      const roadOffset = worldLeftCss;
      const tileChanged = this.lastBgTileW !== tileW;

      const allowFlip = Boolean(PG.state && PG.state.location === 'desert');
      const flipChanged = this.lastBgAllowFlip !== allowFlip;
      this.lastBgAllowFlip = allowFlip;

      if (tileChanged || flipChanged || this.lastBgCityOffset !== cityOffset) {
        this.lastBgCityOffset = cityOffset;
        this.syncParallaxTiles(this.bgCityBandEl, this.bgCityTiles, cityOffset, tileW, safeW, 'bg-tile--city', allowFlip);
      }
      if (tileChanged || flipChanged || this.lastBgRoadOffset !== roadOffset) {
        this.lastBgRoadOffset = roadOffset;
        this.syncParallaxTiles(this.bgRoadBandEl, this.bgRoadTiles, roadOffset, tileW, safeW, 'bg-tile--road', allowFlip);
      }
      this.lastBgTileW = tileW;
    },

    updateCamera(dt = 0, snap = false) {
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const viewWorldW = safeW / zoom;
      if (this.inBedroom || this.inLorong || this.inTrainingArena) {
        const roomW = this.inBedroom
          ? C.BEDROOM_WORLD_W
          : this.inTrainingArena
            ? C.TRAINING_WORLD_W
            : C.LORONG_WORLD_W;
        const isLorongFocus = Boolean(this.inLorong && this.lorongFocusActive);
        const targetFocusZoom = isLorongFocus ? 1.48 : 1;
        if (this.inBedroom || snap || !Number.isFinite(this.lorongFocusZoom)) {
          this.lorongFocusZoom = targetFocusZoom;
        } else if (dt > 0) {
          const zBlend = 1 - Math.exp(-3.6 * dt);
          this.lorongFocusZoom += (targetFocusZoom - this.lorongFocusZoom) * zBlend;
          if (Math.abs(targetFocusZoom - this.lorongFocusZoom) < 0.002) {
            this.lorongFocusZoom = targetFocusZoom;
          }
        }
        const effZoom = zoom * (this.inLorong ? this.lorongFocusZoom : 1);
        const effViewW = safeW / effZoom;
        const effViewH = safeH / effZoom;
        let roomTargetX;
        let roomTargetY;
        if (isLorongFocus) {
          const mX = Number.isFinite(this.lorongMonsterX)
            ? this.lorongMonsterX
            : C.LORONG_MONSTER_START_X;
          const gX = Number.isFinite(this.kosGirlX)
            ? this.kosGirlX
            : C.LORONG_GIRL_TARGET_X;
          const gXFocus = Math.min(gX, mX + 118);
          roomTargetX =
            effViewW >= roomW
              ? roomW * 0.5
              : Phaser.Math.Clamp((mX + gXFocus) * 0.5, effViewW * 0.5, roomW - effViewW * 0.5);
          roomTargetY =
            effViewH >= C.BASE_HEIGHT
              ? C.BASE_HEIGHT - (safeH * 0.5) / effZoom
              : Phaser.Math.Clamp(
                  C.LORONG_MONSTER_Y - 26,
                  effViewH * 0.5,
                  C.BASE_HEIGHT - effViewH * 0.5,
                );
        } else {
          if (effViewW >= roomW) {
            roomTargetX = roomW * 0.5;
          } else {
            const fallbackX = this.inBedroom ? C.BEDROOM_START_X : C.LORONG_START_X;
            const rawX = this.player ? this.player.x : fallbackX;
            roomTargetX = Phaser.Math.Clamp(rawX, effViewW * 0.5, roomW - effViewW * 0.5);
          }
          roomTargetY = C.BASE_HEIGHT - (safeH * 0.5) / effZoom;
        }
        if (snap || dt <= 0 || !Number.isFinite(this.cameraX)) {
          this.cameraX = roomTargetX;
        } else {
          const blend = 1 - Math.exp(-(isLorongFocus ? 3.8 : 8) * dt);
          this.cameraX += (roomTargetX - this.cameraX) * blend;
          if (Math.abs(roomTargetX - this.cameraX) < 0.1) this.cameraX = roomTargetX;
        }
        if (snap || dt <= 0 || !Number.isFinite(this.cameraY)) {
          this.cameraY = roomTargetY;
        } else {
          const yBlend = 1 - Math.exp(-(isLorongFocus ? 3.8 : 8) * dt);
          this.cameraY += (roomTargetY - this.cameraY) * yBlend;
          if (Math.abs(roomTargetY - this.cameraY) < 0.1) this.cameraY = roomTargetY;
        }
        const camY = this.cameraY;
        const snappedLeftCss = Math.round(this.cameraX * effZoom - safeW * 0.5);
        const snappedTopCss = Math.round(camY * effZoom - safeH * 0.5);
        const renderCamX = (snappedLeftCss + safeW * 0.5) / effZoom;
        const renderCamY = (snappedTopCss + safeH * 0.5) / effZoom;
        const cam = this.cameras.main;
        if (cam) {
          if (Math.abs(cam.zoom - effZoom) > 0.0005) cam.setZoom(effZoom);
          cam.centerOn(renderCamX, renderCamY);
        }
        if (this.lightningFlash) this.lightningFlash.setPosition(renderCamX, renderCamY);
        this.updateScrollingBackground(snappedLeftCss, snappedTopCss, effZoom);
        return;
      }
      // Aturan kamera 30/70: karakter berada di 30% dari tepi belakang hadapan (70% jarak pandang ke depan)
      const LOOKAHEAD_RATIO = 0.2;
      const isMotoFocus =
        !this.inKompleks &&
        !this.inLorong &&
        this.motorcycleSprite &&
        this.motorcycleSprite.visible &&
        (this.motorcyclePhase === 'camera-focus-ride' ||
          (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0));
      const dialogueLeash =
        !this.inKompleks && !this.inLorong && !isMotoFocus && this.getRiderDialogueLeash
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

      // Tekstur bayangan pijakan natural (ImageData radial murni agar bebas kotak hitam WebGL/Canvas)
      const buildShadowTexture = (key, w, h, layers) => {
        if (this.textures.exists(key)) return;
        const tex = this.textures.createCanvas(key, w, h);
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, w, h);
        const img = ctx.createImageData(w, h);
        const data = img.data;
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            let accA = 0;
            let accR = 0;
            let accG = 0;
            let accB = 0;
            for (let i = 0; i < layers.length; i += 1) {
              const L = layers[i];
              const dx = (x + 0.5 - L.cx) / L.rx;
              const dy = (y + 0.5 - L.cy) / L.ry;
              const d = Math.hypot(dx, dy);
              if (d >= 1) continue;
              const t = 1 - d;
              const a = L.alpha * t * t;
              const outA = a + accA * (1 - a);
              if (outA > 0) {
                accR = (L.r * a + accR * accA * (1 - a)) / outA;
                accG = (L.g * a + accG * accA * (1 - a)) / outA;
                accB = (L.b * a + accB * accA * (1 - a)) / outA;
                accA = outA;
              }
            }
            const idx = (y * w + x) * 4;
            data[idx] = Math.round(accR);
            data[idx + 1] = Math.round(accG);
            data[idx + 2] = Math.round(accB);
            data[idx + 3] = Math.round(Math.min(1, accA) * 255);
          }
        }
        ctx.putImageData(img, 0, 0);
        tex.refresh();
      };

      buildShadowTexture('player_ground_shadow', 64, 24, [
        { cx: 32, cy: 12.5, rx: 29, ry: 9.5, r: 4, g: 6, b: 16, alpha: 0.34 },
        { cx: 32, cy: 12, rx: 21, ry: 6.8, r: 3, g: 5, b: 13, alpha: 0.48 },
        { cx: 24.5, cy: 11.5, rx: 8.5, ry: 3.6, r: 2, g: 3, b: 9, alpha: 0.56 },
        { cx: 39.5, cy: 11.5, rx: 8.5, ry: 3.6, r: 2, g: 3, b: 9, alpha: 0.56 },
      ]);

      buildShadowTexture('monster_ground_shadow', 96, 32, [
        { cx: 48, cy: 16.5, rx: 45, ry: 13.5, r: 3, g: 2, b: 10, alpha: 0.36 },
        { cx: 48, cy: 16, rx: 33, ry: 9.5, r: 2, g: 1, b: 8, alpha: 0.54 },
        { cx: 33.5, cy: 15.5, rx: 13, ry: 5.2, r: 1, g: 0, b: 6, alpha: 0.58 },
        { cx: 60.5, cy: 16, rx: 13.5, ry: 5.6, r: 1, g: 0, b: 6, alpha: 0.56 },
        { cx: 47, cy: 17, rx: 16, ry: 5.8, r: 1, g: 0, b: 6, alpha: 0.44 },
      ]);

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
