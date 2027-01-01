(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const S = PG.sprites;
  const DOM = PG.dom;
  const appState = PG.state;

  class PixelGunnerScene extends Phaser.Scene {
    constructor() {
      super({ key: 'PixelGunnerScene' });
      this.isPlaying = false;
      this.isPaused = false;
      this.worldWidth = 320;
      this.viewWidthPx = 320;
      this.viewHeightPx = C.BASE_HEIGHT;
      this.cameraZoom = 1;
      this.cameraX = 160;
      this.cameraLookDir = 1;
      this.cameraOffsetRatio = 0.2;
      this.cameraOffsetVel = 0;
      this.cameraWalkHoldTimer = 0;
      this.monsterActive = C.MONSTER_ENABLED;
      this.bgLayerEl = null;
      this.bgCityBandEl = null;
      this.bgRoadBandEl = null;
      this.bgCityTiles = [];
      this.bgRoadTiles = [];
      this.lastBgCityOffset = null;
      this.lastBgRoadOffset = null;
      this.lastBgTileW = 0;
      this.shootAnimTimer = 0;
      this.fireCooldown = 0;
      this.humanKnifeCombo = 0;
      this.humanKnifeComboResetTimer = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.prevJumpDown = false;
      appState.jumpLockUntil = 0;
      appState.dialogueInputLockUntil = 0;
      this.playerGroundY = C.GROUND_Y;
      this.playerJumpZ = 0;
      this.playerJumpVz = 0;
      this.humanJumpActive = false;
      this.humanJumpElapsed = 0;
      this.humanJumpDir = 0;
      this.humanJumpIsVertical = false;
      this.humanJumpTakeoffSpeed = 0;
      this.humanJumpLandingTimer = 0;
      this.humanJumpLandingElapsed = 0;
      this.playerVy = 0;
      this.facing = 1;
      this.pointerShootHeld = false;
      this.transformTimer = 0;
      this.transformDuration = 0.62;
      this.transformPreDuration = 0.85;
      this.detransformDuration = 1.25;
      this.transformPhase = 'lightning';
      this.transformPreProgress = 0;
      this.transformDetransformProgress = 0;
      this.transformSwapped = false;
      this.transformTargetForm = 'knight';
      this.isBlocking = false;
      this.blockImpactTimer = 0;
      this.isDashing = false;
      this.dashDir = 1;
      this.dashForm = 'human';
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.dashAutoRunTimer = 0;
      this.runLatchedDir = 0;
      this.isTeleporting = false;
      this.isTeleportAiming = false;
      this.teleportAimPointer = null;
      this.teleportAimX = 0;
      this.teleportAimY = C.GROUND_Y;
      this.teleportAimGfx = null;
      this.isPistolAiming = false;
      this.pistolAimPointer = null;
      this.pistolAimX = 0;
      this.pistolAimY = C.GROUND_Y - 24;
      this.pistolAimOverlay = null;
      this.pistolAimTarget = null;
      this.teleportTimer = 0;
      this.teleportDuration = 0.36;
      this.teleportCooldown = 0;
      this.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
      this.humanTeleportChargeTimer = 0;
      this.humanTeleportChargeWaiting = false;
      this.humanTeleportEmptyCooldown = 0;
      this.teleportArrived = false;
      this.teleportFromX = 0;
      this.teleportFromY = C.GROUND_Y;
      this.teleportToX = 0;
      this.teleportToY = C.GROUND_Y;
      this.lightningFlashAlpha = 0;
      this.shockwaveRadius = 0;
      this.stars = [];
      this.bgGraphics = null;
      this.lightningGfx = null;
      this.lightningFlash = null;
      this.punchRingGfx = null;
      this.punchRingTween = null;
      this.lastMonsterHpPct = -1;
      this.lastMonsterHpColor = -1;
      this.playerStartX = 160;
      this.motorcycleTriggered = false;
      this.motorcycleActive = false;
      this.motorcycleDir = 1;
      this.motorcycleY = C.GROUND_Y;
      this.motorcycleSprite = null;
      this.motorcycleShadow = null;
      this.motorcyclePhase = 'idle';
      this.motorcyclePhaseTimer = 0;
      this.motorcycleRideStartX = 0;
      this.motorcycleStopX = 0;
      this.motorcycleWheelPhase = 0;
      this.motorcycleWheelAngle = 0;
      this.motorcycleLastX = 0;
      this.motorcycleSettleTimer = 0;
      this.motorcycleConfrontTimer = 0;
      this.motorcycleUsingStopSheet = false;
      this.motorcycleUsingDepartSheet = false;
      this.motorcycleDepartTimer = 0;
      this.motorcycleDepartStartX = 0;
      this.motorcycleWheelOverlay = null;
      this.motorcycleExhaustEmitter = null;
      this.motorcycleExhaustTimer = 0;
      this.motorcycleExhaustSpeedRatio = 0;
      this.motorcycleExhaustPrevX = null;
      this.motorcycleExhaustPrevY = null;
      this.begalSprite = null;
      this.begalShadow = null;
      this.begalLaughEl = null;
      this.begalCutscenePlayed = false;
      this.begalCutscenePending = false;
      this.begalCutsceneDelayTimer = 0;
      this.begalAllDefeated = false;
      this.riderDialogueAvailable = false;
      this.riderDialogueDone = false;
      this.riderLeashNoticeTimer = 0;
      this.talkIndicatorEl = null;
      this.wasPlayerControlLocked = false;
      this.begalGolokSprite = null;
      this.begalGolokShadow = null;
      this.begalBatSprite = null;
      this.begalBatShadow = null;
      this.begalCombatActive = false;
      this.begalEnemies = [];
      this.dashDirY = 0;
      this.dashIsDodge = false;
      this.dashIFrameTimer = 0;
      this.perfectDodgeTriggeredThisDash = false;
      this.dashStartedInPerfectWindow = false;
      this.perfectDodgeSlowTimer = 0;
      this.hitstopTimer = 0;
      this.blockElapsed = 0;
      this.attackBufferTimer = 0;
      this.humanPunchCombo = 0;
      this.humanPunchResetTimer = 0;
      this.counterReadyTimer = 0;
      this.parryDamageBuffTimer = 0;
      this.begalGlobalAttackGap = 0;
      this.begalCombatTutorialActive = false;
      this.begalCombatTutorialStep = null;
      this.begalCombatTutorialTimer = 0;
      this.begalCombatTutorialStage = 0;
      this.begalCombatTutorialGapTimer = 0;
      this.begalCombatTutorialComboHits = 0;
      this.begalCombatTutorialHasEquipStep = false;
      this.begalCombatTutorialStabDir = 1;
      this.begalTutorialDonePopupEl = null;
      this.begalTutorialDonePopupOpen = false;
      this.begalTutorialDonePopupTimer = 0;
      this.begalTutorialTarget = null;
      this.combatShakeTimer = 0;
      this.combatShakeDuration = 0;
      this.combatShakeAmp = 0;
      this.burningTireSprite = null;
      this.tireSmokeEmitter = null;
      this.tireSmokeWispEmitter = null;
      this.tireEmberEmitter = null;
      this.tireGroundGlow = null;
      this.tireFlameGlow = null;
      this.pauseView = 'main';
      this.saveToastTimer = null;
      this.pendingWorldRestore = null;
      this.inBedroom = true;
      this.inKompleks = false;
      this.inLorong = false;
      this.inTrainingArena = false;
      this.isExitingTraining = false;
      this._trainingPrevState = null;
      this._trainingPrevWorld = null;
      this.trainingSummonEl = null;
      this.trainingGateEl = null;
      this._areaFadeSeq = 0;
      this.bedroomIntroPlayed = false;
      this.bedroomIntroTimer = 0;
      this.isExitingBedroom = false;
      this.isExitingKompleks = false;
      this.isExitingLorong = false;
      this.isExitingCity = false;
      this.humanMaskSprite = null;
      this.cityIntroPopupEl = null;
      this.cityIntroPopupOpen = false;
      this.cityMaskTutorialActive = false;
      this.cityMaskTutorialStep = null;
      this.cityMaskTutorialTimer = 0;
      this.bedroomDoorEl = null;
      this.bedroomGalonEl = null;
      this.bedroomGalonArrowGfx = null;
      this.bedroomGalonGlowGfx = null;
      this.isDrinking = false;
      this.drinkAnimTimer = 0;
      this.isMaskEquipAnim = false;
      this.maskEquipAnimTimer = 0;
      this.maskEquipAnimElapsed = 0;
      this.maskEquipAnimDuration = 0;
      this.maskEquipAnimMode = 'equip';
      this.isHumanThrowing = false;
      this.humanAirThrowActive = false;
      this.humanAirThrowFacing = 0;
      this.humanThrowTimer = 0;
      this.humanThrowElapsed = 0;
      this.humanThrowDuration = 0.338;
      this.pendingHumanTeleportThrow = null;
      this.isHumanPickingUp = false;
      this.humanPickupTimer = 0;
      this.humanPickupDuration = 8 / 18;
      this.pendingHumanPickup = null;
      this.humanPickupAlign = null;
      this.humanFallActive = false;
      this.humanFallPeakZ = 0;
      this.humanFallLandingTimer = 0;
      this.humanFallLandingElapsed = 0;
      this.humanFallLandingDuration = 0.42;
      this.humanJumpActive = false;
      this.humanJumpElapsed = 0;
      this.humanJumpDir = 0;
      this.humanJumpIsVertical = false;
      this.humanJumpTakeoffSpeed = 0;
      this.humanJumpLandingTimer = 0;
      this.humanJumpLandingElapsed = 0;
      this.humanJumpLandingDuration = 0.28;
      this.humanTeleportTutorialActive = false;
      this.humanTeleportTutorialStep = null;
      this.humanTeleportTutorialTimer = 0;
      this.humanTeleportTutorialEl = null;
      this.teleportLockedNoticeTimer = 0;
      this.bedroomRadioEl = null;
      this.bedroomRadioArrowGfx = null;
      this.bedroomRadioGlowGfx = null;
      this.bedroomRadioDone = false;
      this.bedroomRadioNewsIndex = 0;
      this.kompleksHomeEl = null;
      this.kompleksExitEl = null;
      this.kompleksLorongEl = null;
      this.lorongExitEl = null;
      this.kosGirlSprite = null;
      this.kosGirlShadow = null;
      this.kosGirlX = C.LORONG_GIRL_START_X;
      this.kosGirlY = C.LORONG_GIRL_Y;
      this.kosGirlWalkPos = 0;
      this.kosGirlWalkFrame = 0;
      this.kosGirlArrived = false;
      this.kosGirlState = 'walking';
      this.kosGirlEnterPhase = 'walk_to_door';
      this.kosGirlEnterTimer = 0;
      this.lorongDoorOpenAmount = 0;
      this.lorongDoorGfx = null;
      this.lorongDoorSpillGfx = null;
      this.lorongDoorSpillSprite = null;
      this.lorongDoorInteriorSprite = null;
      this.lorongDoorLeafSprite = null;
      this.lorongDoorSfxEl = null;
      this.lorongDoorSfxTimer = 0;
      this.lorongDoorSfxDelayTimer = 0;
      this.lorongDoorOpenSfxPlayed = false;
      this.kosGirlFallTimer = 0;
      this.kosGirlFallFrame = 0;
      this.kosGirlFallDir = 1;
      this.kosGirlFallJumpZ = 0;
      this.kosGirlFallShook = false;
      this.kosGirlBubbleEl = null;
      this.kosGirlBubbleText = '';
      this.kosGirlBubbleTimer = 0;
      this.kosGirlBubbleGapTimer = 1.2;
      this.kosGirlBubbleBag = [];
      this.kosGirlBubbleLastIdx = -1;
      this.lorongCutscenePlayed = false;
      this.lorongCutsceneDelayTimer = 0;
      this.lorongEventTriggered = false;
      this.lorongOutroPending = false;
      this.lorongOutroDelayTimer = 0;
      this.lorongOutroStarted = false;
      if (this.kosGirlTalkEl) this.kosGirlTalkEl.hidden = true;
      this.lorongFocusActive = false;
      this.lorongFocusZoom = 1;
      this.lorongMonsterSprite = null;
      this.lorongMonsterShadow = null;
      this.lorongMonsterAuraGfx = null;
      this.lorongMonsterEyeGfx = null;
      this.lorongMonsterRevealGfx = null;
      this.lorongMonsterX = C.LORONG_MONSTER_START_X;
      this.lorongMonsterY = C.LORONG_MONSTER_Y;
      this.lorongMonsterState = 'lurking';
      this.lorongMonsterStateTimer = 0;
      this.lorongMonsterAlpha = 0.28;
      this.lorongMonsterFacing = 1;
      this.lorongMonsterSmoke = [];
      this.lorongMonsterRevealDust = [];
      this.lorongMonsterRevealShards = [];
      this.lorongMonsterRevealProgress = 0;
      this.lorongMonsterRevealSpawnAcc = 0;
      this.lorongMonsterPeelDir = -1;
      this.lorongMonsterRevealed = false;
      this.lorongMonsterWalkPos = 0;
      this.lorongMonsterWalkFrame = 0;
      this.lorongMonsterAttackFrame = 0;
      this.lorongMonsterAttackTimer = 0;
      this.lorongMonsterAttackCooldown = 0;
      this.lorongMonsterAttackHitDealt = false;
      this.lorongMonsterMaxHp = C.LORONG_MONSTER_MAX_HP || 45;
      this.lorongMonsterHp = this.lorongMonsterMaxHp;
      this.lorongTeleportStrikeHits = 0;
      this.lorongMonsterFlashTimer = 0;
      this.lorongMonsterHurtTimer = 0;
      this.lorongMonsterHurtCooldown = 0;
      this.lorongMonsterDeathTimer = 0;
      this.lorongMonsterHpBg = null;
      this.lorongMonsterHpFill = null;
      this.lastLorongMonsterHpPct = -1;
      this.lastLorongMonsterHpColor = -1;
      this.lorongVignetteEl = null;
      this.kompleksPosterEl = null;
      this.kompleksPosterArrowGfx = null;
      this.kompleksPosterGlowGfx = null;
      this.kompleksPosterPopupEl = null;
      this.kompleksPosterPopupOpen = false;
      this.kompleksPosterDone = false;
      this.cityReturnEl = null;
      this.cityReturnNoticeTimer = 0;
      this.bedroomFadeEl = null;
      this.vendorSprite = null;
      this.vendorShadow = null;
      this.vendorTalkEl = null;
      this.vendorGreeted = false;
      this.vendorDialogueDone = false;
      this.vendorAnimPos = 0;
      this.vendorAnimFrame = 0;
      this.baksoCustomerSprite = null;
      this.baksoCustomerShadow = null;
      this.baksoCustomerAnimStep = 0;
      this.baksoCustomerAnimTimer = 0;
      this.baksoCustomerAnimFrame = 0;
      this.baksoCustomerIdlePause = 1.6;
      this.baksoSteamEmitter = null;
      this.udinBubbleEl = null;
      this.udinBubbleTimer = 0;
      this.udinBubbleCooldownTimer = 0;
      this.udinBubbleText = '';
      this.udinBubbleNearPlayer = false;
      this.udinBubbleBag = [];
      this.udinBubbleLastIndex = -1;
      this.udinCounterBag = [];
      this.udinCounterLastIndex = -1;
      this.wasUstadScoldingUdin = false;
      this.satpamSprite = null;
      this.satpamShadow = null;
      this.satpamTalkEl = null;
      this.satpamStanding = false;
      this.satpamDialogueDone = false;
      this.satpamAnimPos = 7;
      this.satpamAnimFrame = 7;
      this.satpamYawnTimer = 0;
      this.satpamYawning = false;
      this.satpamYawnPos = 0;
      this.satpamYawnFrame = 0;
      this.bengkelMechanicSprite = null;
      this.bengkelMechanicShadow = null;
      this.bengkelMechanicTalkEl = null;
      this.bengkelMechanicDialogueDone = false;
      this.bengkelMechanicAnimPos = 0;
      this.bengkelMechanicAnimFrame = 0;
      this.ustadSprite = null;
      this.ustadShadow = null;
      this.ustadTalkEl = null;
      this.ustadDialogueDone = false;
      this.ustadDir = -1;
      this.ustadDodgeSide = 0;
      this.ustadWalkPos = 0;
      this.ustadWalkFrame = 0;
      this.ustadPauseTimer = 0;
      this.ustadBubbleEl = null;
      this.ustadBubbleText = '';
      this.ustadBubbleTimer = 0;
      this.ustadBubbleNearNpcs = {};
      this.ustadBubbleLastIndex = {};
      this.ustadBubbleBags = {};
      this.ustadBubbleSource = '';
      this.ustadBubbleTargetNpc = '';
      this.ustadSoloTalkTimer = 3.0;
      this.ustadNextRandomStopTimer = 4.5 + Math.random() * 5.0;
    }

    create() {
      PG.activeScene = this;

      this.buildTexturesAndAnimations();

      // Lapisan latar belakang dinamis untuk layar penuh
      this.bgGraphics = this.add.graphics();

      // Bayangan di bawah kaki karakter (elips vektor berlapis, bebas artefak kotak)
      this.playerShadow = this.add.container(160, C.GROUND_Y - 0.8, [
        this.add.ellipse(0, 0.5, 58, 19, 0x040610, 0.26),
        this.add.ellipse(0, 0, 42, 13.6, 0x03050d, 0.38),
        this.add.ellipse(-7.5, -0.5, 17, 7.2, 0x020309, 0.4),
        this.add.ellipse(7.5, -0.5, 17, 7.2, 0x020309, 0.4),
      ]).setScale(34 / 48, 0.42).setAlpha(0.86);

      // Karakter utama 30x34 (bergerak bebas di area jalan C.ROAD_MIN_Y..ROAD_MAX_Y)
      this.player = this.physics.add.sprite(160, C.GROUND_Y, 'player', 0);
      this.player.setOrigin(0.5, 1);
      this.player.setCollideWorldBounds(false);
      this.player.body.setAllowGravity(false);
      this.player.body.moves = false;
      this.player.body.setSize(12, 27).setOffset(9, 7);
      this.player.play('player-idle');
      // Simpan sprite Pixel Gunner lama untuk easter egg — jangan tampil saat refresh/loading
      this.player.setVisible(Boolean(appState.easterEggPixelGunner));

      // Pose idle/siaga manusia (57x100 PNG transparan, menghadap kanan secara default)
      this.humanIdleSprite = null;
      const attachHumanIdleSprite = () => {
        if (this.humanIdleSprite || !this.textures.exists('human_idle')) return;
        this.humanIdleSprite = this.add.sprite(this.player.x, this.player.y, 'human_idle');
        this.humanIdleSprite.setOrigin(0.5, 1);
        this.humanIdleSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanIdleSprite.setDepth(4);
        this.humanIdleSprite.setFlipX(this.facing === -1);
        this.humanIdleSprite.setVisible(appState.form !== 'knight');
        this.player.setVisible(false);
      };
      if (this.textures.exists('human_idle')) {
        attachHumanIdleSprite();
      } else {
        this.textures.once('addtexture-human_idle', attachHumanIdleSprite);
        this.textures.addBase64('human_idle', S.HUMAN_IDLE_DATA_URI);
      }

      // Overlay masker wajah terpisah (22x11 PNG transparan, hadap default kiri)
      this.humanMaskSprite = null;
      const attachHumanMaskSprite = () => {
        if (this.humanMaskSprite || !this.textures.exists('human_mask')) return;
        this.humanMaskSprite = this.add.sprite(this.player.x, this.player.y, 'human_mask');
        this.humanMaskSprite.setOrigin(0.5, S.HUMAN_MASK_ORIGIN_Y ?? 0);
        this.humanMaskSprite.setScale(S.HUMAN_BASE_SCALE * (S.HUMAN_MASK_SCALE_MULT || 1));
        this.humanMaskSprite.setDepth(4.0002);
        this.humanMaskSprite.setVisible(false);
      };
      if (S.HUMAN_MASK_DATA_URI) {
        if (this.textures.exists('human_mask')) {
          attachHumanMaskSprite();
        } else {
          this.textures.once('addtexture-human_mask', attachHumanMaskSprite);
          this.textures.addBase64('human_mask', S.HUMAN_MASK_DATA_URI);
        }
      }

      // Animasi memakai / melepas masker wajah (8 frame 68x100, transparan asli, hadap default kiri)
      this.humanMaskEquipSprite = null;
      if (S.HUMAN_MASK_EQUIP_SHEET_DATA_URI) {
        const attachHumanMaskEquip = () => {
          if (this.humanMaskEquipSprite || !this.textures.exists('human_mask_equip')) return;
          const frameCount = S.HUMAN_MASK_EQUIP_FRAME_COUNT || 8;
          if (!this.anims.exists('human-mask-equip')) {
            // Timing ease-in -> angkat cepat -> kait telinga -> settle natural (total ~802ms)
            const equipDurs = [85, 115, 105, 72, 95, 135, 90, 105];
            const equipFrames = [];
            for (let i = 0; i < frameCount; i += 1) {
              equipFrames.push({
                key: 'human_mask_equip',
                frame: i,
                duration: equipDurs[i] || 95,
              });
            }
            this.anims.create({
              key: 'human-mask-equip',
              frames: equipFrames,
              repeat: 0,
            });
          }
          if (!this.anims.exists('human-mask-remove')) {
            // Timing reverse natural: lepas kait -> turun cepat -> simpan ke saku -> settle (~678ms)
            const removeDurs = [70, 85, 105, 75, 68, 85, 95, 95];
            const removeFrames = [];
            for (let step = 0; step < frameCount; step += 1) {
              removeFrames.push({
                key: 'human_mask_equip',
                frame: frameCount - 1 - step,
                duration: removeDurs[step] || 85,
              });
            }
            this.anims.create({
              key: 'human-mask-remove',
              frames: removeFrames,
              repeat: 0,
            });
          }
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_mask_equip', 0);
          spr.setOrigin(0.5, S.HUMAN_MASK_EQUIP_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          spr.on('animationcomplete', (anim) => {
            if (anim && (anim.key === 'human-mask-equip' || anim.key === 'human-mask-remove')) {
              this.isMaskEquipAnim = false;
              this.maskEquipAnimTimer = 0;
              this.maskEquipAnimElapsed = 0;
              this.maskEquipAnimDuration = 0;
            }
          });
          this.humanMaskEquipSprite = spr;
        };
        if (this.textures.exists('human_mask_equip')) {
          attachHumanMaskEquip();
        } else {
          const maskEquipImg = new Image();
          maskEquipImg.onload = () => {
            if (!this.textures.exists('human_mask_equip')) {
              this.textures.addSpriteSheet('human_mask_equip', maskEquipImg, {
                frameWidth: S.HUMAN_MASK_EQUIP_FRAME_W || 68,
                frameHeight: S.HUMAN_MASK_EQUIP_FRAME_H || 100,
              });
            }
            attachHumanMaskEquip();
          };
          maskEquipImg.src = S.HUMAN_MASK_EQUIP_SHEET_DATA_URI;
        }
      }

      // Sprite berjalan manusia memakai sprite sheet 'player_walk' (4 frame, hadap default kiri)
      this.humanSprite = null;
      const attachHumanSprite = () => {
        if (this.humanSprite || !this.textures.exists('player_walk')) return;
        this.humanSprite = this.add.sprite(this.player.x, this.player.y, 'player_walk', 1);
        this.humanSprite.setOrigin(0.5, 1);
        this.humanSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanSprite.setDepth(4);
        this.humanSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanSprite.setVisible(false);
        if (!this.humanIdleSprite) this.player.setVisible(false);
      };
      if (this.textures.exists('player_walk')) {
        attachHumanSprite();
      } else {
        const walkImg = new Image();
        walkImg.onload = () => {
          if (!this.textures.exists('player_walk')) {
            this.textures.addSpriteSheet('player_walk', walkImg, {
              frameWidth: S.WALK_FRAME_W,
              frameHeight: S.WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('walk')) {
            this.anims.create({
              key: 'walk',
              frames: this.anims.generateFrameNumbers('player_walk', { start: 0, end: 3 }),
              frameRate: 9,
              repeat: -1,
            });
          }
          attachHumanSprite();
        };
        walkImg.src = S.WALK_SHEET_DATA_URI;
      }

      // Sprite sheet lari manusia (8 frame: 0=idle, 1=mulai lari, 2-5=loop lari, 6-7=kembali idle)
      this.humanRunPhase = 'idle';
      this.humanRunSprite = null;
      const attachHumanRunSprite = () => {
        if (this.humanRunSprite || !this.textures.exists('human_run')) return;
        this.humanRunSprite = this.add.sprite(this.player.x, this.player.y, 'human_run', 0);
        this.humanRunSprite.setOrigin(0.5, 1);
        this.humanRunSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanRunSprite.setDepth(4);
        this.humanRunSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanRunSprite.setVisible(false);
        this.humanRunSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'human-start-run' && this.humanRunPhase === 'starting-run') {
            this.humanRunPhase = 'running';
            this.humanRunSprite.play('human-run', true);
          } else if (anim.key === 'human-stop-run' && this.humanRunPhase === 'stopping-run') {
            this.humanRunPhase = 'idle';
            this.humanRunSprite.setFrame(0);
          }
        });
      };
      if (this.textures.exists('human_run')) {
        attachHumanRunSprite();
      } else {
        const humanRunImg = new Image();
        humanRunImg.onload = () => {
          if (!this.textures.exists('human_run')) {
            this.textures.addSpriteSheet('human_run', humanRunImg, {
              frameWidth: S.HUMAN_RUN_FRAME_W,
              frameHeight: S.HUMAN_RUN_FRAME_H,
            });
          }
          if (!this.anims.exists('human-start-run')) {
            this.anims.create({
              key: 'human-start-run',
              frames: [{ key: 'human_run', frame: 1 }],
              frameRate: 14,
              repeat: 0,
            });
          }
          if (!this.anims.exists('human-run')) {
            this.anims.create({
              key: 'human-run',
              frames: this.anims.generateFrameNumbers('human_run', { start: 2, end: 5 }),
              frameRate: 11,
              repeat: -1,
            });
          }
          if (!this.anims.exists('human-stop-run')) {
            this.anims.create({
              key: 'human-stop-run',
              frames: this.anims.generateFrameNumbers('human_run', { start: 6, end: 7 }),
              frameRate: 13,
              repeat: 0,
            });
          }
          attachHumanRunSprite();
        };
        humanRunImg.src = S.HUMAN_RUN_SHEET_DATA_URI;
      }

      // Sprite sheet peralihan transformasi manusia -> Knight (10 frame aura merah/baris: diam, jalan, lari; hadap default kiri)
      this.humanTransformIdleSprite = null;
      this.humanTransformWalkSprite = null;
      this.humanTransformRunSprite = null;
      const loadTransformSheet = (texKey, propName, dataUri, fw, fh, originY) => {
        const attach = () => {
          if (this[propName] || !this.textures.exists(texKey)) return;
          const spr = this.add.sprite(this.player.x, this.player.y, texKey, 0);
          spr.setOrigin(0.5, originY);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          this[propName] = spr;
        };
        if (this.textures.exists(texKey)) {
          attach();
        } else {
          const img = new Image();
          img.onload = () => {
            if (!this.textures.exists(texKey)) {
              this.textures.addSpriteSheet(texKey, img, {
                frameWidth: fw,
                frameHeight: fh,
              });
            }
            attach();
          };
          img.src = dataUri;
        }
      };
      if (S.HUMAN_TRANSFORM_IDLE_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_idle',
          'humanTransformIdleSprite',
          S.HUMAN_TRANSFORM_IDLE_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_IDLE_FRAME_W,
          S.HUMAN_TRANSFORM_IDLE_FRAME_H,
          S.HUMAN_TRANSFORM_IDLE_ORIGIN_Y,
        );
      }
      if (S.HUMAN_TRANSFORM_WALK_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_walk',
          'humanTransformWalkSprite',
          S.HUMAN_TRANSFORM_WALK_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_WALK_FRAME_W,
          S.HUMAN_TRANSFORM_WALK_FRAME_H,
          S.HUMAN_TRANSFORM_WALK_ORIGIN_Y,
        );
      }
      if (S.HUMAN_TRANSFORM_RUN_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_run',
          'humanTransformRunSprite',
          S.HUMAN_TRANSFORM_RUN_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_RUN_FRAME_W,
          S.HUMAN_TRANSFORM_RUN_FRAME_H,
          S.HUMAN_TRANSFORM_RUN_ORIGIN_Y,
        );
      }

      // Sprite sheet peralihan Manusia bermasker -> Knight (10 frame aura merah/baris, hadap default kiri)
      this.humanTransformMaskIdleSprite = null;
      this.humanTransformMaskWalkSprite = null;
      this.humanTransformMaskRunSprite = null;
      if (S.HUMAN_TRANSFORM_MASK_IDLE_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_mask_idle',
          'humanTransformMaskIdleSprite',
          S.HUMAN_TRANSFORM_MASK_IDLE_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_IDLE_FRAME_W,
          S.HUMAN_TRANSFORM_IDLE_FRAME_H,
          S.HUMAN_TRANSFORM_IDLE_ORIGIN_Y,
        );
      }
      if (S.HUMAN_TRANSFORM_MASK_WALK_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_mask_walk',
          'humanTransformMaskWalkSprite',
          S.HUMAN_TRANSFORM_MASK_WALK_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_WALK_FRAME_W,
          S.HUMAN_TRANSFORM_WALK_FRAME_H,
          S.HUMAN_TRANSFORM_WALK_ORIGIN_Y,
        );
      }
      if (S.HUMAN_TRANSFORM_MASK_RUN_SHEET_DATA_URI) {
        loadTransformSheet(
          'human_transform_mask_run',
          'humanTransformMaskRunSprite',
          S.HUMAN_TRANSFORM_MASK_RUN_SHEET_DATA_URI,
          S.HUMAN_TRANSFORM_RUN_FRAME_W,
          S.HUMAN_TRANSFORM_RUN_FRAME_H,
          S.HUMAN_TRANSFORM_RUN_ORIGIN_Y,
        );
      }

      // Sprite sheet animasi minum air dari galon (11 frame 68x104, hadap default kiri)
      this.humanDrinkSprite = null;
      if (S.HUMAN_DRINK_SHEET_DATA_URI) {
        const attachHumanDrink = () => {
          if (this.humanDrinkSprite || !this.textures.exists('human_drink')) return;
          if (!this.anims.exists('human-drink')) {
            const frameCount = S.HUMAN_DRINK_FRAME_COUNT || 11;
            const frames = [];
            for (let i = 0; i < frameCount; i += 1) {
              // Tahan pose meneguk (frame indeks 4 = gambar #12) selama 1.5 detik sebelum tangan turun
              frames.push({
                key: 'human_drink',
                frame: i,
                duration: i === 4 ? 1500 : 125,
              });
            }
            this.anims.create({
              key: 'human-drink',
              frames,
              repeat: 0,
            });
          }
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_drink', 0);
          spr.setOrigin(0.5, S.HUMAN_DRINK_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          spr.on('animationcomplete', (anim) => {
            if (anim && anim.key === 'human-drink') {
              this.isDrinking = false;
              this.drinkAnimTimer = 0;
            }
          });
          this.humanDrinkSprite = spr;
        };
        if (this.textures.exists('human_drink')) {
          attachHumanDrink();
        } else {
          const drinkImg = new Image();
          drinkImg.onload = () => {
            if (!this.textures.exists('human_drink')) {
              this.textures.addSpriteSheet('human_drink', drinkImg, {
                frameWidth: S.HUMAN_DRINK_FRAME_W,
                frameHeight: S.HUMAN_DRINK_FRAME_H,
              });
            }
            attachHumanDrink();
          };
          drinkImg.src = S.HUMAN_DRINK_SHEET_DATA_URI;
        }
      }

      // Sprite sheet animasi melempar senjata teleport human (6 frame 84x100, hadap default kanan)
      this.humanThrowSprite = null;
      if (S.HUMAN_THROW_SHEET_DATA_URI) {
        const attachHumanThrow = () => {
          if (this.humanThrowSprite || !this.textures.exists('human_throw')) return;
          if (!this.anims.exists('human-throw')) {
            // Kurva timing halus: ancang-ancang -> cambuk cepat -> lepas -> follow-through
            const durations = [44, 52, 58, 42, 74, 68];
            const frameCount = S.HUMAN_THROW_FRAME_COUNT || 6;
            const frames = [];
            for (let i = 0; i < frameCount; i += 1) {
              frames.push({
                key: 'human_throw',
                frame: i,
                duration: durations[i] || 56,
              });
            }
            this.humanThrowDuration =
              frames.reduce((sum, f) => sum + f.duration, 0) / 1000;
            this.anims.create({
              key: 'human-throw',
              frames,
              repeat: 0,
            });
          }
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_throw', 0);
          spr.setOrigin(0.5, S.HUMAN_THROW_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === -1);
          spr.setVisible(false);
          spr.on('animationupdate', (anim, frame) => {
            if (!anim || anim.key !== 'human-throw' || !frame) return;
            const fi = Number(frame.textureFrame);
            if (fi === 2 && this.spawnTeleportSparks) {
              this.spawnTeleportSparks(
                this.player.x - this.facing * 10,
                this.player.y - 29,
                3,
              );
            } else if (fi >= 4 && this.releasePendingHumanTeleportWeapon) {
              this.releasePendingHumanTeleportWeapon();
            }
          });
          spr.on('animationcomplete', (anim) => {
            if (anim && anim.key === 'human-throw') {
              if (this.releasePendingHumanTeleportWeapon) {
                this.releasePendingHumanTeleportWeapon();
              }
              if (this.hideHumanThrowHeldDagger) {
                this.hideHumanThrowHeldDagger();
              }
              this.isHumanThrowing = false;
              this.humanThrowTimer = 0;
              this.humanThrowElapsed = 0;
            }
          });
          this.humanThrowSprite = spr;
          if (this.ensureHumanTeleportWeaponTexture) {
            this.ensureHumanTeleportWeaponTexture();
          }
        };
        if (this.textures.exists('human_throw')) {
          attachHumanThrow();
        } else {
          const throwImg = new Image();
          throwImg.onload = () => {
            if (!this.textures.exists('human_throw')) {
              this.textures.addSpriteSheet('human_throw', throwImg, {
                frameWidth: S.HUMAN_THROW_FRAME_W,
                frameHeight: S.HUMAN_THROW_FRAME_H,
              });
            }
            attachHumanThrow();
          };
          throwImg.src = S.HUMAN_THROW_SHEET_DATA_URI;
        }
      }

      // Sprite sheet lempar belati teleport di udara (3 arah × 5 frame, 126x103, hadap default kiri)
      this.humanAirThrowSprite = null;
      if (S.HUMAN_AIR_THROW_SHEET_DATA_URI) {
        const attachHumanAirThrow = () => {
          if (this.humanAirThrowSprite || !this.textures.exists('human_air_throw')) return;
          const durations = [48, 62, 54, 68, 72];
          this.humanAirThrowDuration = durations.reduce((s, d) => s + d, 0) / 1000;
          const rows = [
            ['human-air-throw-mid', 0],
            ['human-air-throw-down', 5],
            ['human-air-throw-up', 10],
          ];
          for (const [key, start] of rows) {
            if (this.anims.exists(key)) continue;
            const frames = [];
            for (let i = 0; i < 5; i += 1) {
              frames.push({ key: 'human_air_throw', frame: start + i, duration: durations[i] });
            }
            this.anims.create({ key, frames, repeat: 0 });
          }
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_air_throw', 0);
          spr.setOrigin(0.5, S.HUMAN_AIR_THROW_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          spr.on('animationupdate', (anim, frame) => {
            if (!anim || !anim.key || !anim.key.startsWith('human-air-throw-') || !frame) return;
            const fi = Number(frame.textureFrame) % 5;
            if (fi >= 3 && this.releasePendingHumanTeleportWeapon) {
              this.releasePendingHumanTeleportWeapon();
            }
          });
          spr.on('animationcomplete', (anim) => {
            if (anim && anim.key && anim.key.startsWith('human-air-throw-')) {
              if (this.releasePendingHumanTeleportWeapon) {
                this.releasePendingHumanTeleportWeapon();
              }
              this.humanAirThrowActive = false;
              this.isHumanThrowing = false;
              this.humanThrowTimer = 0;
              this.humanThrowElapsed = 0;
            }
          });
          this.humanAirThrowSprite = spr;
        };
        if (this.textures.exists('human_air_throw')) {
          attachHumanAirThrow();
        } else {
          const airThrowImg = new Image();
          airThrowImg.onload = () => {
            if (!this.textures.exists('human_air_throw')) {
              this.textures.addSpriteSheet('human_air_throw', airThrowImg, {
                frameWidth: S.HUMAN_AIR_THROW_FRAME_W || 126,
                frameHeight: S.HUMAN_AIR_THROW_FRAME_H || 103,
              });
            }
            attachHumanAirThrow();
          };
          airThrowImg.src = S.HUMAN_AIR_THROW_SHEET_DATA_URI;
        }
      }

      // Sprite sheet mengambil item di tanah (8 frame 76x100, transparan asli, hadap default kiri)
      this.humanPickupSprite = null;
      if (S.HUMAN_PICKUP_SHEET_DATA_URI) {
        const attachHumanPickup = () => {
          if (this.humanPickupSprite || !this.textures.exists('human_pickup')) return;
          if (!this.anims.exists('human-pickup')) {
            const frameCount = S.HUMAN_PICKUP_FRAME_COUNT || 8;
            const frameRate = 18;
            this.humanPickupDuration = frameCount / frameRate;
            this.anims.create({
              key: 'human-pickup',
              frames: this.anims.generateFrameNumbers('human_pickup', {
                start: 0,
                end: frameCount - 1,
              }),
              frameRate,
              repeat: 0,
            });
          }
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_pickup', 0);
          spr.setOrigin(0.5, S.HUMAN_PICKUP_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          spr.on('animationupdate', (anim, frame) => {
            if (!anim || anim.key !== 'human-pickup' || !frame) return;
            const fi = Number(frame.textureFrame);
            if (fi >= 4 && this.completeHumanPickup) {
              this.completeHumanPickup();
            }
          });
          spr.on('animationcomplete', (anim) => {
            if (anim && anim.key === 'human-pickup') {
              if (this.completeHumanPickup) this.completeHumanPickup();
              this.isHumanPickingUp = false;
              this.humanPickupTimer = 0;
            }
          });
          this.humanPickupSprite = spr;
        };
        if (this.textures.exists('human_pickup')) {
          attachHumanPickup();
        } else {
          const pickupImg = new Image();
          pickupImg.onload = () => {
            if (!this.textures.exists('human_pickup')) {
              this.textures.addSpriteSheet('human_pickup', pickupImg, {
                frameWidth: S.HUMAN_PICKUP_FRAME_W,
                frameHeight: S.HUMAN_PICKUP_FRAME_H,
              });
            }
            attachHumanPickup();
          };
          pickupImg.src = S.HUMAN_PICKUP_SHEET_DATA_URI;
        }
      }

      // Sprite sheet jatuh & mendarat human (8 frame 80x100, transparan asli, hadap default kiri)
      this.humanFallSprite = null;
      if (S.HUMAN_FALL_SHEET_DATA_URI) {
        const attachHumanFall = () => {
          if (this.humanFallSprite || !this.textures.exists('human_fall')) return;
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_fall', 0);
          spr.setOrigin(0.5, S.HUMAN_FALL_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          this.humanFallSprite = spr;
        };
        if (this.textures.exists('human_fall')) {
          attachHumanFall();
        } else {
          const fallImg = new Image();
          fallImg.onload = () => {
            if (!this.textures.exists('human_fall')) {
              this.textures.addSpriteSheet('human_fall', fallImg, {
                frameWidth: S.HUMAN_FALL_FRAME_W,
                frameHeight: S.HUMAN_FALL_FRAME_H,
              });
            }
            attachHumanFall();
          };
          fallImg.src = S.HUMAN_FALL_SHEET_DATA_URI;
        }
      }

      // Sprite sheet lompat human (8 frame 80x100, transparan asli, hadap default kiri, kaki terkunci y=98)
      this.humanJumpSprite = null;
      if (S.HUMAN_JUMP_SHEET_DATA_URI) {
        const attachHumanJump = () => {
          if (this.humanJumpSprite || !this.textures.exists('human_jump')) return;
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_jump', 0);
          spr.setOrigin(0.5, S.HUMAN_JUMP_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          this.humanJumpSprite = spr;
        };
        if (this.textures.exists('human_jump')) {
          attachHumanJump();
        } else {
          const jumpImg = new Image();
          jumpImg.onload = () => {
            if (!this.textures.exists('human_jump')) {
              this.textures.addSpriteSheet('human_jump', jumpImg, {
                frameWidth: S.HUMAN_JUMP_FRAME_W,
                frameHeight: S.HUMAN_JUMP_FRAME_H,
              });
            }
            attachHumanJump();
          };
          jumpImg.src = S.HUMAN_JUMP_SHEET_DATA_URI;
        }
      }

      // Sprite sheet lompat lurus ke atas human / Space only tanpa A/D (8 frame 80x112, transparan asli, hadap default kiri, kaki terkunci y=110)
      this.humanJumpUpSprite = null;
      if (S.HUMAN_JUMP_UP_SHEET_DATA_URI) {
        const attachHumanJumpUp = () => {
          if (this.humanJumpUpSprite || !this.textures.exists('human_jump_up')) return;
          const spr = this.add.sprite(this.player.x, this.player.y, 'human_jump_up', 0);
          spr.setOrigin(0.5, S.HUMAN_JUMP_UP_ORIGIN_Y || 1);
          spr.setScale(S.HUMAN_BASE_SCALE);
          spr.setDepth(4);
          spr.setFlipX(this.facing === 1);
          spr.setVisible(false);
          this.humanJumpUpSprite = spr;
        };
        if (this.textures.exists('human_jump_up')) {
          attachHumanJumpUp();
        } else {
          const jumpUpImg = new Image();
          jumpUpImg.onload = () => {
            if (!this.textures.exists('human_jump_up')) {
              this.textures.addSpriteSheet('human_jump_up', jumpUpImg, {
                frameWidth: S.HUMAN_JUMP_UP_FRAME_W,
                frameHeight: S.HUMAN_JUMP_UP_FRAME_H,
              });
            }
            attachHumanJumpUp();
          };
          jumpUpImg.src = S.HUMAN_JUMP_UP_SHEET_DATA_URI;
        }
      }

      // Sprite sheet peralihan transformasi Knight -> Manusia (20 frame/baris: diam, jalan, lari; hadap default kiri)
      this.knightDetransformIdleSprite = null;
      this.knightDetransformWalkSprite = null;
      this.knightDetransformRunSprite = null;
      if (S.KNIGHT_DETRANSFORM_IDLE_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_idle',
          'knightDetransformIdleSprite',
          S.KNIGHT_DETRANSFORM_IDLE_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_IDLE_FRAME_W,
          S.KNIGHT_DETRANSFORM_IDLE_FRAME_H,
          S.KNIGHT_DETRANSFORM_IDLE_ORIGIN_Y,
        );
      }
      if (S.KNIGHT_DETRANSFORM_WALK_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_walk',
          'knightDetransformWalkSprite',
          S.KNIGHT_DETRANSFORM_WALK_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_WALK_FRAME_W,
          S.KNIGHT_DETRANSFORM_WALK_FRAME_H,
          S.KNIGHT_DETRANSFORM_WALK_ORIGIN_Y,
        );
      }
      if (S.KNIGHT_DETRANSFORM_RUN_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_run',
          'knightDetransformRunSprite',
          S.KNIGHT_DETRANSFORM_RUN_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_RUN_FRAME_W,
          S.KNIGHT_DETRANSFORM_RUN_FRAME_H,
          S.KNIGHT_DETRANSFORM_RUN_ORIGIN_Y,
        );
      }

      // Sprite sheet peralihan Knight -> Manusia bermasker (20 frame/baris: diam, jalan, lari; hadap default kiri)
      this.knightDetransformMaskIdleSprite = null;
      this.knightDetransformMaskWalkSprite = null;
      this.knightDetransformMaskRunSprite = null;
      if (S.KNIGHT_DETRANSFORM_MASK_IDLE_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_mask_idle',
          'knightDetransformMaskIdleSprite',
          S.KNIGHT_DETRANSFORM_MASK_IDLE_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_IDLE_FRAME_W,
          S.KNIGHT_DETRANSFORM_IDLE_FRAME_H,
          S.KNIGHT_DETRANSFORM_IDLE_ORIGIN_Y,
        );
      }
      if (S.KNIGHT_DETRANSFORM_MASK_WALK_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_mask_walk',
          'knightDetransformMaskWalkSprite',
          S.KNIGHT_DETRANSFORM_MASK_WALK_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_WALK_FRAME_W,
          S.KNIGHT_DETRANSFORM_WALK_FRAME_H,
          S.KNIGHT_DETRANSFORM_WALK_ORIGIN_Y,
        );
      }
      if (S.KNIGHT_DETRANSFORM_MASK_RUN_SHEET_DATA_URI) {
        loadTransformSheet(
          'knight_detransform_mask_run',
          'knightDetransformMaskRunSprite',
          S.KNIGHT_DETRANSFORM_MASK_RUN_SHEET_DATA_URI,
          S.KNIGHT_DETRANSFORM_RUN_FRAME_W,
          S.KNIGHT_DETRANSFORM_RUN_FRAME_H,
          S.KNIGHT_DETRANSFORM_RUN_ORIGIN_Y,
        );
      }

      // Sprite sheet pistol manusia (8 frame: 0=idle, 1=tarik, 2=bidik, 3=tembak1, 4=recoil, 5=tembak2, 6=simpan, 7=idle)
      this.humanPistolPhase = 'idle';
      this.pendingWeapon = null;
      this.runStowedWeapon = null;
      this.runStowedKnightWeapon = null;
      this.runStowState = null;
      this.runStowUseRunSprite = false;
      this.runStowStopTimer = 0;
      this.pistolShotAlt = false;
      this.humanPistolSprite = null;
      const attachHumanPistolSprite = () => {
        if (this.humanPistolSprite || !this.textures.exists('human_pistol')) return;
        this.humanPistolSprite = this.add.sprite(this.player.x, this.player.y, 'human_pistol', 2);
        this.humanPistolSprite.setOrigin(0.5, 1);
        this.humanPistolSprite.setScale(S.HUMAN_PISTOL_SCALE);
        this.humanPistolSprite.setDepth(4);
        this.humanPistolSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanPistolSprite.setVisible(appState.form !== 'knight' && appState.weapon === 'pistol');
        this.humanPistolSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'pistol-draw' && this.humanPistolPhase === 'drawing') {
            this.humanPistolPhase = 'aiming';
            this.humanPistolSprite.setFrame(2);
          } else if (
            (anim.key === 'pistol-fire-a' || anim.key === 'pistol-fire-b') &&
            this.humanPistolPhase === 'shooting'
          ) {
            this.humanPistolPhase = 'aiming';
            this.humanPistolSprite.setFrame(2);
          } else if (anim.key === 'pistol-holster' && this.humanPistolPhase === 'holstering') {
            if (this.humanPistolSprite.anims) this.humanPistolSprite.anims.timeScale = 1;
            const target = this.pendingWeapon || 'unarmed';
            this.pendingWeapon = null;
            this.humanPistolPhase = 'idle';
            appState.weapon = target;
            this.humanPistolSprite.setFrame(0);
            if (target === 'unarmed' && this.runStowState === 'stowing' && (appState.keyRun || appState.touchRun)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (this.humanRunSprite && this.anims.exists('human-run')) {
                this.humanRunPhase = 'running';
              }
            }
            const drawKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-draw') : 'knife-draw';
            if (target === 'knife' && this.humanKnifeSprite && this.anims.exists(drawKey)) {
              this.humanKnifePhase = 'drawing';
              this.humanKnifeSprite.play(drawKey, true);
            }
            PG.hud.syncHud();
          }
        });
      };
      if (this.textures.exists('human_pistol')) {
        attachHumanPistolSprite();
      } else {
        const pistolImg = new Image();
        pistolImg.onload = () => {
          if (!this.textures.exists('human_pistol')) {
            this.textures.addSpriteSheet('human_pistol', pistolImg, {
              frameWidth: S.HUMAN_PISTOL_FRAME_W,
              frameHeight: S.HUMAN_PISTOL_FRAME_H,
            });
          }
          if (!this.anims.exists('pistol-draw')) {
            this.anims.create({
              key: 'pistol-draw',
              frames: this.anims.generateFrameNumbers('human_pistol', { start: 0, end: 2 }),
              frameRate: 12,
              repeat: 0,
            });
          }
          if (!this.anims.exists('pistol-fire-a')) {
            this.anims.create({
              key: 'pistol-fire-a',
              frames: [
                { key: 'human_pistol', frame: 3 },
                { key: 'human_pistol', frame: 4 },
                { key: 'human_pistol', frame: 2 },
              ],
              frameRate: 15,
              repeat: 0,
            });
          }
          if (!this.anims.exists('pistol-fire-b')) {
            this.anims.create({
              key: 'pistol-fire-b',
              frames: [
                { key: 'human_pistol', frame: 5 },
                { key: 'human_pistol', frame: 4 },
                { key: 'human_pistol', frame: 2 },
              ],
              frameRate: 15,
              repeat: 0,
            });
          }
          if (!this.anims.exists('pistol-holster')) {
            this.anims.create({
              key: 'pistol-holster',
              frames: this.anims.generateFrameNumbers('human_pistol', { start: 6, end: 7 }),
              frameRate: 12,
              repeat: 0,
            });
          }
          attachHumanPistolSprite();
        };
        pistolImg.src = S.HUMAN_PISTOL_SHEET_DATA_URI;
      }

      // Sprite sheet tembak sambil berjalan manusia (8 frame looping, hadap default kiri)
      this.humanPistolWalkSprite = null;
      const attachHumanPistolWalkSprite = () => {
        if (this.humanPistolWalkSprite || !this.textures.exists('human_pistol_walk')) return;
        this.humanPistolWalkSprite = this.add.sprite(this.player.x, this.player.y, 'human_pistol_walk', 0);
        this.humanPistolWalkSprite.setOrigin(0.5, 1);
        this.humanPistolWalkSprite.setScale(S.HUMAN_PISTOL_SCALE);
        this.humanPistolWalkSprite.setDepth(4);
        this.humanPistolWalkSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanPistolWalkSprite.setVisible(false);
      };
      if (this.textures.exists('human_pistol_walk')) {
        attachHumanPistolWalkSprite();
      } else {
        const pistolWalkImg = new Image();
        pistolWalkImg.onload = () => {
          if (!this.textures.exists('human_pistol_walk')) {
            this.textures.addSpriteSheet('human_pistol_walk', pistolWalkImg, {
              frameWidth: S.HUMAN_PISTOL_WALK_FRAME_W,
              frameHeight: S.HUMAN_PISTOL_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('pistol-walk-shoot')) {
            this.anims.create({
              key: 'pistol-walk-shoot',
              frames: this.anims.generateFrameNumbers('human_pistol_walk', { start: 0, end: 7 }),
              frameRate: 12,
              repeat: -1,
            });
          }
          attachHumanPistolWalkSprite();
        };
        pistolWalkImg.src = S.HUMAN_PISTOL_WALK_SHEET_DATA_URI;
      }

      // Sprite sheet menyimpan pistol sambil berlari (4 frame 78x100, hadap kiri default)
      this.humanPistolRunStowSprite = null;
      const attachHumanPistolRunStowSprite = () => {
        if (this.humanPistolRunStowSprite || !this.textures.exists('human_pistol_run_stow')) return;
        this.humanPistolRunStowSprite = this.add.sprite(this.player.x, this.player.y, 'human_pistol_run_stow', 0);
        this.humanPistolRunStowSprite.setOrigin(0.5, 1);
        this.humanPistolRunStowSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanPistolRunStowSprite.setDepth(4);
        this.humanPistolRunStowSprite.setFlipX(this.facing === 1);
        this.humanPistolRunStowSprite.setVisible(false);
        this.humanPistolRunStowSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'pistol-run-holster' && this.humanPistolPhase === 'holstering') {
            this.pendingWeapon = null;
            this.humanPistolPhase = 'idle';
            appState.weapon = 'unarmed';
            this.runStowUseRunSprite = false;
            this.humanPistolRunStowSprite.setFrame(3);
            if (this.runStowState === 'stowing' && (appState.keyRun || appState.touchRun)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (this.humanRunSprite && this.anims.exists('human-run')) {
                this.humanRunPhase = 'running';
              }
            }
            PG.hud.syncHud();
          }
        });
      };
      if (S.HUMAN_PISTOL_RUN_STOW_SHEET_DATA_URI) {
        if (this.textures.exists('human_pistol_run_stow')) {
          attachHumanPistolRunStowSprite();
        } else {
          const pistolRunStowImg = new Image();
          pistolRunStowImg.onload = () => {
            if (!this.textures.exists('human_pistol_run_stow')) {
              this.textures.addSpriteSheet('human_pistol_run_stow', pistolRunStowImg, {
                frameWidth: S.HUMAN_PISTOL_RUN_STOW_FRAME_W,
                frameHeight: S.HUMAN_PISTOL_RUN_STOW_FRAME_H,
              });
            }
            if (!this.anims.exists('pistol-run-holster')) {
              this.anims.create({
                key: 'pistol-run-holster',
                frames: this.anims.generateFrameNumbers('human_pistol_run_stow', { start: 0, end: 3 }),
                frameRate: 13,
                repeat: 0,
              });
            }
            attachHumanPistolRunStowSprite();
          };
          pistolRunStowImg.src = S.HUMAN_PISTOL_RUN_STOW_SHEET_DATA_URI;
        }
      }

      // Sprite sheet berjalan sambil memegang pistol manusia (4 frame 84x100, hadap default kiri)
      this.humanPistolCarrySprite = null;
      const attachHumanPistolCarrySprite = () => {
        if (this.humanPistolCarrySprite || !this.textures.exists('human_pistol_carry')) return;
        this.humanPistolCarrySprite = this.add.sprite(this.player.x, this.player.y, 'human_pistol_carry', 0);
        this.humanPistolCarrySprite.setOrigin(0.5, 1);
        this.humanPistolCarrySprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanPistolCarrySprite.setDepth(4);
        this.humanPistolCarrySprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanPistolCarrySprite.setVisible(false);
      };
      if (this.textures.exists('human_pistol_carry')) {
        attachHumanPistolCarrySprite();
      } else {
        const pistolCarryImg = new Image();
        pistolCarryImg.onload = () => {
          if (!this.textures.exists('human_pistol_carry')) {
            this.textures.addSpriteSheet('human_pistol_carry', pistolCarryImg, {
              frameWidth: S.HUMAN_PISTOL_CARRY_FRAME_W,
              frameHeight: S.HUMAN_PISTOL_CARRY_FRAME_H,
            });
          }
          if (!this.anims.exists('pistol-carry-walk')) {
            this.anims.create({
              key: 'pistol-carry-walk',
              frames: this.anims.generateFrameNumbers('human_pistol_carry', { start: 0, end: 3 }),
              frameRate: 8,
              repeat: -1,
            });
          }
          attachHumanPistolCarrySprite();
        };
        pistolCarryImg.src = S.HUMAN_PISTOL_CARRY_SHEET_DATA_URI;
      }

      // Sprite sheet pisau manusia (8 frame: 0=idle, 1=pegang, 2=tarik, 3=siaga, 4=ancang-ancang, 5=tebas, 6=follow-through, 7=simpan)
      this.humanKnifePhase = appState.weapon === 'knife' ? 'ready' : 'idle';
      this.humanKnifeSprite = null;
      const attachHumanKnifeSprite = () => {
        if (this.humanKnifeSprite || !this.textures.exists('human_knife')) return;
        this.humanKnifeSprite = this.add.sprite(this.player.x, this.player.y, 'human_knife', 3);
        this.humanKnifeSprite.setOrigin(0.5, 1);
        this.humanKnifeSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanKnifeSprite.setDepth(4);
        this.humanKnifeSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanKnifeSprite.setVisible(appState.form !== 'knight' && appState.weapon === 'knife');
        this.humanKnifeSprite.on('animationcomplete', (anim) => {
          if (
            (anim.key === 'knife-draw' || anim.key === 'knife-plain-draw') &&
            this.humanKnifePhase === 'drawing'
          ) {
            this.humanKnifePhase = 'ready';
            this.humanKnifeSprite.setFrame(3);
          } else if (
            (anim.key === 'knife-slash' ||
              anim.key === 'knife-plain-slash' ||
              anim.key === 'knife-combo-2' ||
              anim.key === 'knife-plain-combo-2' ||
              anim.key === 'knife-combo-3' ||
              anim.key === 'knife-plain-combo-3') &&
            this.humanKnifePhase === 'slashing'
          ) {
            this.humanKnifePhase = 'ready';
            if (this.resetHumanKnifeSpriteToReady) {
              this.resetHumanKnifeSpriteToReady();
            } else {
              this.humanKnifeSprite.setFrame(3);
            }
          } else if (
            (anim.key === 'knife-sheathe' || anim.key === 'knife-plain-sheathe') &&
            this.humanKnifePhase === 'sheathing'
          ) {
            if (this.humanKnifeSprite.anims) this.humanKnifeSprite.anims.timeScale = 1;
            const target = this.pendingWeapon || 'unarmed';
            this.pendingWeapon = null;
            this.humanKnifePhase = 'idle';
            appState.weapon = target;
            this.humanKnifeSprite.setFrame(0);
            if (target === 'unarmed' && this.runStowState === 'stowing' && (appState.keyRun || appState.touchRun)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (this.humanRunSprite && this.anims.exists('human-run')) {
                this.humanRunPhase = 'running';
              }
            }
            if (target === 'pistol' && this.humanPistolSprite && this.anims.exists('pistol-draw')) {
              this.humanPistolPhase = 'drawing';
              this.humanPistolSprite.play('pistol-draw', true);
            }
            PG.hud.syncHud();
          }
        });
      };
      if (this.textures.exists('human_knife')) {
        attachHumanKnifeSprite();
      } else {
        const knifeImg = new Image();
        knifeImg.onload = () => {
          if (!this.textures.exists('human_knife')) {
            this.textures.addSpriteSheet('human_knife', knifeImg, {
              frameWidth: S.HUMAN_KNIFE_FRAME_W,
              frameHeight: S.HUMAN_KNIFE_FRAME_H,
            });
          }
          if (!this.anims.exists('knife-draw')) {
            this.anims.create({
              key: 'knife-draw',
              frames: this.anims.generateFrameNumbers('human_knife', { start: 0, end: 3 }),
              frameRate: 12,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knife-slash')) {
            this.anims.create({
              key: 'knife-slash',
              frames: [
                { key: 'human_knife', frame: 4 },
                { key: 'human_knife', frame: 5 },
                { key: 'human_knife', frame: 6 },
                { key: 'human_knife', frame: 3 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knife-sheathe')) {
            this.anims.create({
              key: 'knife-sheathe',
              frames: [
                { key: 'human_knife', frame: 3 },
                { key: 'human_knife', frame: 2 },
                { key: 'human_knife', frame: 7 },
                { key: 'human_knife', frame: 0 },
              ],
              frameRate: 12,
              repeat: 0,
            });
          }
          attachHumanKnifeSprite();
        };
        knifeImg.src = S.HUMAN_KNIFE_SHEET_DATA_URI;
      }

      // Sprite sheet tebas pisau sambil berjalan manusia (5 frame looping, hadap default kiri)
      this.humanKnifeWalkSprite = null;
      const attachHumanKnifeWalkSprite = () => {
        if (this.humanKnifeWalkSprite || !this.textures.exists('human_knife_walk')) return;
        this.humanKnifeWalkSprite = this.add.sprite(this.player.x, this.player.y, 'human_knife_walk', 0);
        this.humanKnifeWalkSprite.setOrigin(0.5, 1);
        this.humanKnifeWalkSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanKnifeWalkSprite.setDepth(4);
        this.humanKnifeWalkSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanKnifeWalkSprite.setVisible(false);
      };
      if (this.textures.exists('human_knife_walk')) {
        attachHumanKnifeWalkSprite();
      } else {
        const knifeWalkImg = new Image();
        knifeWalkImg.onload = () => {
          if (!this.textures.exists('human_knife_walk')) {
            this.textures.addSpriteSheet('human_knife_walk', knifeWalkImg, {
              frameWidth: S.HUMAN_KNIFE_WALK_FRAME_W,
              frameHeight: S.HUMAN_KNIFE_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('knife-walk-slash')) {
            this.anims.create({
              key: 'knife-walk-slash',
              frames: this.anims.generateFrameNumbers('human_knife_walk', { start: 0, end: 4 }),
              frameRate: 14,
              repeat: -1,
            });
          }
          attachHumanKnifeWalkSprite();
        };
        knifeWalkImg.src = S.HUMAN_KNIFE_WALK_SHEET_DATA_URI;
      }

      // Sprite sheet lari membawa pisau manusia (8 frame 96x100, hadap default kiri)
      // Mendukung 4 varian: belati/pisau biasa x tanpa masker/pakai masker
      this.humanKnifeRunPhase = 'idle';
      this.humanKnifeRunSprite = null;
      const attachHumanKnifeRunSprite = () => {
        if (this.humanKnifeRunSprite || !this.textures.exists('human_knife_run')) return;
        this.humanKnifeRunSprite = this.add.sprite(this.player.x, this.player.y, 'human_knife_run', 0);
        this.humanKnifeRunSprite.setOrigin(0.5, 1);
        this.humanKnifeRunSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanKnifeRunSprite.setDepth(4);
        this.humanKnifeRunSprite.setFlipX(this.facing === 1);
        this.humanKnifeRunSprite.setVisible(false);
        this.humanKnifeRunSprite.on('animationcomplete', (anim) => {
          if (!anim || !anim.key) return;
          if (anim.key.endsWith('start-run') && this.humanKnifeRunPhase === 'starting-run') {
            this.humanKnifeRunPhase = 'running';
            const loopKey = this.getKnifeRunAnimKey ? this.getKnifeRunAnimKey('run') : 'knife-run';
            if (this.anims.exists(loopKey)) this.humanKnifeRunSprite.play(loopKey, true);
          } else if (anim.key.endsWith('stop-run') && this.humanKnifeRunPhase === 'stopping-run') {
            this.humanKnifeRunPhase = 'idle';
            this.humanKnifeRunSprite.setFrame(0);
          }
        });
        if (this.syncKnifeRunSkin) this.syncKnifeRunSkin();
      };
      const loadKnifeRunSheet = (texKey, animPrefix, dataUri) => {
        if (!dataUri) return;
        const ensureAnims = () => {
          if (!this.anims.exists(animPrefix + 'start-run')) {
            this.anims.create({
              key: animPrefix + 'start-run',
              frames: [{ key: texKey, frame: 1 }],
              frameRate: 14,
              repeat: 0,
            });
          }
          if (!this.anims.exists(animPrefix + 'run')) {
            this.anims.create({
              key: animPrefix + 'run',
              frames: this.anims.generateFrameNumbers(texKey, { start: 2, end: 5 }),
              frameRate: 11,
              repeat: -1,
            });
          }
          if (!this.anims.exists(animPrefix + 'stop-run')) {
            this.anims.create({
              key: animPrefix + 'stop-run',
              frames: this.anims.generateFrameNumbers(texKey, { start: 6, end: 7 }),
              frameRate: 13,
              repeat: 0,
            });
          }
          if (texKey === 'human_knife_run') attachHumanKnifeRunSprite();
          else if (this.syncKnifeRunSkin) this.syncKnifeRunSkin();
        };
        if (this.textures.exists(texKey)) {
          ensureAnims();
        } else {
          const img = new Image();
          img.onload = () => {
            if (!this.textures.exists(texKey)) {
              this.textures.addSpriteSheet(texKey, img, {
                frameWidth: S.HUMAN_KNIFE_RUN_FRAME_W,
                frameHeight: S.HUMAN_KNIFE_RUN_FRAME_H,
              });
            }
            ensureAnims();
          };
          img.src = dataUri;
        }
      };
      loadKnifeRunSheet('human_knife_run', 'knife-', S.HUMAN_KNIFE_RUN_SHEET_DATA_URI);
      loadKnifeRunSheet('human_knife_mask_run', 'knife-mask-', S.HUMAN_KNIFE_MASK_RUN_SHEET_DATA_URI);
      loadKnifeRunSheet('human_knife_plain_run', 'knife-plain-', S.HUMAN_PLAIN_KNIFE_RUN_SHEET_DATA_URI);
      loadKnifeRunSheet('human_knife_plain_mask_run', 'knife-plain-mask-', S.HUMAN_PLAIN_KNIFE_MASK_RUN_SHEET_DATA_URI);

      // Sprite sheet menyimpan belati/pisau sambil berlari (4 frame 84x100, hadap kiri default)
      this.humanKnifeRunStowSprite = null;
      const attachHumanKnifeRunStowSprite = () => {
        if (this.humanKnifeRunStowSprite || !this.textures.exists('human_knife_run_stow')) return;
        this.humanKnifeRunStowSprite = this.add.sprite(this.player.x, this.player.y, 'human_knife_run_stow', 0);
        this.humanKnifeRunStowSprite.setOrigin(0.5, 1);
        this.humanKnifeRunStowSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanKnifeRunStowSprite.setDepth(4);
        this.humanKnifeRunStowSprite.setFlipX(this.facing === 1);
        this.humanKnifeRunStowSprite.setVisible(false);
        this.humanKnifeRunStowSprite.on('animationcomplete', (anim) => {
          if (
            (anim.key === 'knife-run-sheathe' || anim.key === 'knife-plain-run-sheathe') &&
            this.humanKnifePhase === 'sheathing'
          ) {
            this.pendingWeapon = null;
            this.humanKnifePhase = 'idle';
            appState.weapon = 'unarmed';
            this.runStowUseRunSprite = false;
            this.humanKnifeRunStowSprite.setFrame(3);
            if (this.runStowState === 'stowing' && (appState.keyRun || appState.touchRun)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (this.humanRunSprite && this.anims.exists('human-run')) {
                this.humanRunPhase = 'running';
              }
            }
            PG.hud.syncHud();
          }
        });
      };
      if (S.HUMAN_KNIFE_RUN_STOW_SHEET_DATA_URI) {
        if (this.textures.exists('human_knife_run_stow')) {
          attachHumanKnifeRunStowSprite();
        } else {
          const knifeRunStowImg = new Image();
          knifeRunStowImg.onload = () => {
            if (!this.textures.exists('human_knife_run_stow')) {
              this.textures.addSpriteSheet('human_knife_run_stow', knifeRunStowImg, {
                frameWidth: S.HUMAN_KNIFE_RUN_STOW_FRAME_W,
                frameHeight: S.HUMAN_KNIFE_RUN_STOW_FRAME_H,
              });
            }
            if (!this.anims.exists('knife-run-sheathe')) {
              this.anims.create({
                key: 'knife-run-sheathe',
                frames: this.anims.generateFrameNumbers('human_knife_run_stow', { start: 0, end: 3 }),
                frameRate: 13,
                repeat: 0,
              });
            }
            attachHumanKnifeRunStowSprite();
          };
          knifeRunStowImg.src = S.HUMAN_KNIFE_RUN_STOW_SHEET_DATA_URI;
        }
      }
      if (S.HUMAN_PLAIN_KNIFE_RUN_STOW_SHEET_DATA_URI && !this.textures.exists('human_plain_knife_run_stow')) {
        const plainKnifeRunStowImg = new Image();
        plainKnifeRunStowImg.onload = () => {
          if (!this.textures.exists('human_plain_knife_run_stow')) {
            this.textures.addSpriteSheet('human_plain_knife_run_stow', plainKnifeRunStowImg, {
              frameWidth: S.HUMAN_KNIFE_RUN_STOW_FRAME_W,
              frameHeight: S.HUMAN_KNIFE_RUN_STOW_FRAME_H,
            });
          }
          if (!this.anims.exists('knife-plain-run-sheathe')) {
            this.anims.create({
              key: 'knife-plain-run-sheathe',
              frames: this.anims.generateFrameNumbers('human_plain_knife_run_stow', { start: 0, end: 3 }),
              frameRate: 13,
              repeat: 0,
            });
          }
        };
        plainKnifeRunStowImg.src = S.HUMAN_PLAIN_KNIFE_RUN_STOW_SHEET_DATA_URI;
      }

      // Sprite sheet berjalan sambil memegang pisau manusia (4 frame 72x100, hadap default kiri)
      this.humanKnifeCarrySprite = null;
      const attachHumanKnifeCarrySprite = () => {
        if (this.humanKnifeCarrySprite || !this.textures.exists('human_knife_carry')) return;
        this.humanKnifeCarrySprite = this.add.sprite(this.player.x, this.player.y, 'human_knife_carry', 0);
        this.humanKnifeCarrySprite.setOrigin(0.5, 1);
        this.humanKnifeCarrySprite.setScale(S.HUMAN_KNIFE_CARRY_SCALE);
        this.humanKnifeCarrySprite.setDepth(4);
        this.humanKnifeCarrySprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanKnifeCarrySprite.setVisible(false);
      };
      if (this.textures.exists('human_knife_carry')) {
        attachHumanKnifeCarrySprite();
      } else {
        const knifeCarryImg = new Image();
        knifeCarryImg.onload = () => {
          if (!this.textures.exists('human_knife_carry')) {
            this.textures.addSpriteSheet('human_knife_carry', knifeCarryImg, {
              frameWidth: S.HUMAN_KNIFE_CARRY_FRAME_W,
              frameHeight: S.HUMAN_KNIFE_CARRY_FRAME_H,
            });
          }
          if (!this.anims.exists('knife-carry-walk')) {
            this.anims.create({
              key: 'knife-carry-walk',
              frames: this.anims.generateFrameNumbers('human_knife_carry', { start: 0, end: 3 }),
              frameRate: 9,
              repeat: -1,
            });
          }
          attachHumanKnifeCarrySprite();
        };
        knifeCarryImg.src = S.HUMAN_KNIFE_CARRY_SHEET_DATA_URI;
      }

      // Sprite sheet pisau biasa (digunakan otomatis saat tidak ada monster)
      if (S.HUMAN_PLAIN_KNIFE_SHEET_DATA_URI) {
        if (this.textures.exists('human_knife_plain')) {
          if (this.syncKnifeSkin) this.syncKnifeSkin(true);
        } else {
          const knifePlainImg = new Image();
          knifePlainImg.onload = () => {
            if (!this.textures.exists('human_knife_plain')) {
              this.textures.addSpriteSheet('human_knife_plain', knifePlainImg, {
                frameWidth: S.HUMAN_KNIFE_FRAME_W,
                frameHeight: S.HUMAN_KNIFE_FRAME_H,
              });
            }
            if (!this.anims.exists('knife-plain-draw')) {
              this.anims.create({
                key: 'knife-plain-draw',
                frames: this.anims.generateFrameNumbers('human_knife_plain', { start: 0, end: 3 }),
                frameRate: 12,
                repeat: 0,
              });
            }
            if (!this.anims.exists('knife-plain-slash')) {
              this.anims.create({
                key: 'knife-plain-slash',
                frames: [
                  { key: 'human_knife_plain', frame: 4 },
                  { key: 'human_knife_plain', frame: 5 },
                  { key: 'human_knife_plain', frame: 6 },
                  { key: 'human_knife_plain', frame: 3 },
                ],
                frameRate: 18,
                repeat: 0,
              });
            }
            if (!this.anims.exists('knife-plain-sheathe')) {
              this.anims.create({
                key: 'knife-plain-sheathe',
                frames: [
                  { key: 'human_knife_plain', frame: 3 },
                  { key: 'human_knife_plain', frame: 2 },
                  { key: 'human_knife_plain', frame: 7 },
                  { key: 'human_knife_plain', frame: 0 },
                ],
                frameRate: 12,
                repeat: 0,
              });
            }
            if (this.syncKnifeSkin) this.syncKnifeSkin(true);
          };
          knifePlainImg.src = S.HUMAN_PLAIN_KNIFE_SHEET_DATA_URI;
        }
      }
      const loadKnifeComboSheet = (texKey, animKey, uri, fw, fh, frameDurations) => {
        if (!uri || this.textures.exists(texKey)) {
          if (uri && this.textures.exists(texKey) && !this.anims.exists(animKey)) {
            this.anims.create({
              key: animKey,
              frames: frameDurations.map((duration, frame) => ({ key: texKey, frame, duration })),
              repeat: 0,
            });
          }
          return;
        }
        const img = new Image();
        img.onload = () => {
          if (!this.textures.exists(texKey)) {
            this.textures.addSpriteSheet(texKey, img, {
              frameWidth: fw,
              frameHeight: fh,
            });
          }
          if (!this.anims.exists(animKey)) {
            this.anims.create({
              key: animKey,
              frames: frameDurations.map((duration, frame) => ({ key: texKey, frame, duration })),
              repeat: 0,
            });
          }
        };
        img.src = uri;
      };
      const c2Durations = [55, 85, 65, 50];
      const c3Durations = [75, 95, 75, 55];
      loadKnifeComboSheet('human_knife_combo2', 'knife-combo-2', S.HUMAN_KNIFE_COMBO2_SHEET_DATA_URI, S.HUMAN_KNIFE_COMBO2_FRAME_W || 136, S.HUMAN_KNIFE_COMBO2_FRAME_H || 144, c2Durations);
      loadKnifeComboSheet('human_knife_plain_combo2', 'knife-plain-combo-2', S.HUMAN_PLAIN_KNIFE_COMBO2_SHEET_DATA_URI, S.HUMAN_KNIFE_COMBO2_FRAME_W || 136, S.HUMAN_KNIFE_COMBO2_FRAME_H || 144, c2Durations);
      loadKnifeComboSheet('human_knife_combo3', 'knife-combo-3', S.HUMAN_KNIFE_COMBO3_SHEET_DATA_URI, S.HUMAN_KNIFE_COMBO3_FRAME_W || 172, S.HUMAN_KNIFE_COMBO3_FRAME_H || 106, c3Durations);
      loadKnifeComboSheet('human_knife_plain_combo3', 'knife-plain-combo-3', S.HUMAN_PLAIN_KNIFE_COMBO3_SHEET_DATA_URI, S.HUMAN_KNIFE_COMBO3_FRAME_W || 172, S.HUMAN_KNIFE_COMBO3_FRAME_H || 106, c3Durations);
      if (S.HUMAN_PLAIN_KNIFE_WALK_SHEET_DATA_URI) {
        if (this.textures.exists('human_knife_plain_walk')) {
          if (this.syncKnifeSkin) this.syncKnifeSkin(true);
        } else {
          const knifePlainWalkImg = new Image();
          knifePlainWalkImg.onload = () => {
            if (!this.textures.exists('human_knife_plain_walk')) {
              this.textures.addSpriteSheet('human_knife_plain_walk', knifePlainWalkImg, {
                frameWidth: S.HUMAN_KNIFE_WALK_FRAME_W,
                frameHeight: S.HUMAN_KNIFE_WALK_FRAME_H,
              });
            }
            if (!this.anims.exists('knife-plain-walk-slash')) {
              this.anims.create({
                key: 'knife-plain-walk-slash',
                frames: this.anims.generateFrameNumbers('human_knife_plain_walk', { start: 0, end: 4 }),
                frameRate: 14,
                repeat: -1,
              });
            }
            if (this.syncKnifeSkin) this.syncKnifeSkin(true);
          };
          knifePlainWalkImg.src = S.HUMAN_PLAIN_KNIFE_WALK_SHEET_DATA_URI;
        }
      }
      if (S.HUMAN_PLAIN_KNIFE_CARRY_SHEET_DATA_URI) {
        if (this.textures.exists('human_knife_plain_carry')) {
          if (this.syncKnifeSkin) this.syncKnifeSkin(true);
        } else {
          const knifePlainCarryImg = new Image();
          knifePlainCarryImg.onload = () => {
            if (!this.textures.exists('human_knife_plain_carry')) {
              this.textures.addSpriteSheet('human_knife_plain_carry', knifePlainCarryImg, {
                frameWidth: S.HUMAN_KNIFE_CARRY_FRAME_W,
                frameHeight: S.HUMAN_KNIFE_CARRY_FRAME_H,
              });
            }
            if (!this.anims.exists('knife-plain-carry-walk')) {
              this.anims.create({
                key: 'knife-plain-carry-walk',
                frames: this.anims.generateFrameNumbers('human_knife_plain_carry', { start: 0, end: 3 }),
                frameRate: 9,
                repeat: -1,
              });
            }
            if (this.syncKnifeSkin) this.syncKnifeSkin(true);
          };
          knifePlainCarryImg.src = S.HUMAN_PLAIN_KNIFE_CARRY_SHEET_DATA_URI;
        }
      }

      // Sprite sheet pukulan tangan kosong manusia (8 frame seragam hadap kiri)
      this.punchComboAlt = false;
      this.isPunching = false;
      this.humanPunchSprite = null;
      const attachHumanPunchSprite = () => {
        if (this.humanPunchSprite || !this.textures.exists('human_punch')) return;
        this.humanPunchSprite = this.add.sprite(this.player.x, this.player.y, 'human_punch', 0);
        this.humanPunchSprite.setOrigin(0.5, 1);
        this.humanPunchSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanPunchSprite.setDepth(4);
        this.humanPunchSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanPunchSprite.setVisible(false);
        this.humanPunchSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'punch-combo-a' || anim.key === 'punch-combo-b') {
            this.isPunching = false;
            this.humanPunchSprite.setFrame(0);
          }
        });
      };
      if (this.textures.exists('human_punch')) {
        attachHumanPunchSprite();
      } else {
        const punchImg = new Image();
        punchImg.onload = () => {
          if (!this.textures.exists('human_punch')) {
            this.textures.addSpriteSheet('human_punch', punchImg, {
              frameWidth: S.HUMAN_PUNCH_FRAME_W,
              frameHeight: S.HUMAN_PUNCH_FRAME_H,
            });
          }
          if (!this.anims.exists('punch-combo-a')) {
            this.anims.create({
              key: 'punch-combo-a',
              frames: [
                { key: 'human_punch', frame: 2 },
                { key: 'human_punch', frame: 3 },
                { key: 'human_punch', frame: 5 },
                { key: 'human_punch', frame: 6 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('punch-combo-b')) {
            this.anims.create({
              key: 'punch-combo-b',
              frames: [
                { key: 'human_punch', frame: 1 },
                { key: 'human_punch', frame: 4 },
                { key: 'human_punch', frame: 5 },
                { key: 'human_punch', frame: 6 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          attachHumanPunchSprite();
        };
        punchImg.src = S.HUMAN_PUNCH_SHEET_DATA_URI;
      }

      // Sprite sheet pukul sambil berjalan manusia (8 frame looping, hadap default kiri)
      this.humanPunchWalkSprite = null;
      const attachHumanPunchWalkSprite = () => {
        if (this.humanPunchWalkSprite || !this.textures.exists('human_punch_walk')) return;
        this.humanPunchWalkSprite = this.add.sprite(this.player.x, this.player.y, 'human_punch_walk', 0);
        this.humanPunchWalkSprite.setOrigin(0.5, 1);
        this.humanPunchWalkSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanPunchWalkSprite.setDepth(4);
        this.humanPunchWalkSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanPunchWalkSprite.setVisible(false);
      };
      if (this.textures.exists('human_punch_walk')) {
        attachHumanPunchWalkSprite();
      } else {
        const punchWalkImg = new Image();
        punchWalkImg.onload = () => {
          if (!this.textures.exists('human_punch_walk')) {
            this.textures.addSpriteSheet('human_punch_walk', punchWalkImg, {
              frameWidth: S.HUMAN_PUNCH_WALK_FRAME_W,
              frameHeight: S.HUMAN_PUNCH_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('punch-walk')) {
            this.anims.create({
              key: 'punch-walk',
              frames: this.anims.generateFrameNumbers('human_punch_walk', { start: 0, end: 7 }),
              frameRate: 12,
              repeat: -1,
            });
          }
          attachHumanPunchWalkSprite();
        };
        punchWalkImg.src = S.HUMAN_PUNCH_WALK_SHEET_DATA_URI;
      }

      this.humanBlockSprite = null;
      const attachHumanBlockSprite = () => {
        if (this.humanBlockSprite || !this.textures.exists('human_block')) return;
        this.humanBlockSprite = this.add.sprite(this.player.x, this.player.y, 'human_block', 0);
        this.humanBlockSprite.setOrigin(0.5, 1);
        this.humanBlockSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanBlockSprite.setDepth(4);
        this.humanBlockSprite.setFlipX(this.facing === -1); // Default menghadap kanan -> flip saat kiri
        this.humanBlockSprite.setVisible(false);
        this.humanBlockSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'human-block-start' || anim.key === 'human-block-impact') {
            this.humanBlockSprite.setFrame(this.isBlocking ? 1 : 0);
          }
        });
      };
      if (this.textures.exists('human_block')) {
        attachHumanBlockSprite();
      } else {
        const blockImg = new Image();
        blockImg.onload = () => {
          if (!this.textures.exists('human_block')) {
            this.textures.addSpriteSheet('human_block', blockImg, {
              frameWidth: S.HUMAN_BLOCK_FRAME_W,
              frameHeight: S.HUMAN_BLOCK_FRAME_H,
            });
          }
          if (!this.anims.exists('human-block-start')) {
            this.anims.create({
              key: 'human-block-start',
              frames: [
                { key: 'human_block', frame: 0 },
                { key: 'human_block', frame: 1 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('human-block-impact')) {
            this.anims.create({
              key: 'human-block-impact',
              frames: [
                { key: 'human_block', frame: 2 },
                { key: 'human_block', frame: 3 },
                { key: 'human_block', frame: 2 },
                { key: 'human_block', frame: 1 },
              ],
              frameRate: 16,
              repeat: 0,
            });
          }
          attachHumanBlockSprite();
        };
        blockImg.src = S.HUMAN_BLOCK_SHEET_DATA_URI;
      }

      // Varian guard/block manusia bermasker (masker di belakang kepalan tangan & lengan)
      this.humanBlockMaskSprite = null;
      if (S.HUMAN_BLOCK_MASK_SHEET_DATA_URI) {
        const attachHumanBlockMaskSprite = () => {
          if (this.humanBlockMaskSprite || !this.textures.exists('human_block_mask')) return;
          this.humanBlockMaskSprite = this.add.sprite(this.player.x, this.player.y, 'human_block_mask', 0);
          this.humanBlockMaskSprite.setOrigin(0.5, 1);
          this.humanBlockMaskSprite.setScale(S.HUMAN_BASE_SCALE);
          this.humanBlockMaskSprite.setDepth(4);
          this.humanBlockMaskSprite.setFlipX(this.facing === -1);
          this.humanBlockMaskSprite.setVisible(false);
          this.humanBlockMaskSprite.on('animationcomplete', (anim) => {
            if (anim.key === 'human-block-mask-start' || anim.key === 'human-block-mask-impact') {
              this.humanBlockMaskSprite.setFrame(this.isBlocking ? 1 : 0);
            }
          });
        };
        if (this.textures.exists('human_block_mask')) {
          attachHumanBlockMaskSprite();
        } else {
          const blockMaskImg = new Image();
          blockMaskImg.onload = () => {
            if (!this.textures.exists('human_block_mask')) {
              this.textures.addSpriteSheet('human_block_mask', blockMaskImg, {
                frameWidth: S.HUMAN_BLOCK_FRAME_W,
                frameHeight: S.HUMAN_BLOCK_FRAME_H,
              });
            }
            if (!this.anims.exists('human-block-mask-start')) {
              this.anims.create({
                key: 'human-block-mask-start',
                frames: [
                  { key: 'human_block_mask', frame: 0 },
                  { key: 'human_block_mask', frame: 1 },
                ],
                frameRate: 18,
                repeat: 0,
              });
            }
            if (!this.anims.exists('human-block-mask-impact')) {
              this.anims.create({
                key: 'human-block-mask-impact',
                frames: [
                  { key: 'human_block_mask', frame: 2 },
                  { key: 'human_block_mask', frame: 3 },
                  { key: 'human_block_mask', frame: 2 },
                  { key: 'human_block_mask', frame: 1 },
                ],
                frameRate: 16,
                repeat: 0,
              });
            }
            attachHumanBlockMaskSprite();
          };
          blockMaskImg.src = S.HUMAN_BLOCK_MASK_SHEET_DATA_URI;
        }
      }

      // Sprite sheet mati/tumbang wujud manusia (8 frame seragam hadap kiri)
      this.isPlayerDying = false;
      this.playerDeathTimer = 0;
      this.humanDeathSprite = null;
      const attachHumanDeathSprite = () => {
        if (this.humanDeathSprite || !this.textures.exists('human_death')) return;
        this.humanDeathSprite = this.add.sprite(this.player.x, this.player.y, 'human_death', 0);
        this.humanDeathSprite.setOrigin(0.5, 1);
        this.humanDeathSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanDeathSprite.setDepth(4);
        this.humanDeathSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.humanDeathSprite.setVisible(false);
        this.humanDeathSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'human-death' && this.isPlayerDying) {
            this.humanDeathSprite.setFrame(7);
            this.playerDeathTimer = Math.min(this.playerDeathTimer, 0.55);
          }
        });
      };
      if (this.textures.exists('human_death')) {
        attachHumanDeathSprite();
      } else {
        const deathImg = new Image();
        deathImg.onload = () => {
          if (!this.textures.exists('human_death')) {
            this.textures.addSpriteSheet('human_death', deathImg, {
              frameWidth: S.HUMAN_DEATH_FRAME_W,
              frameHeight: S.HUMAN_DEATH_FRAME_H,
            });
          }
          if (!this.anims.exists('human-death')) {
            this.anims.create({
              key: 'human-death',
              frames: this.anims.generateFrameNumbers('human_death', { start: 0, end: 7 }),
              frameRate: 9,
              repeat: 0,
            });
          }
          attachHumanDeathSprite();
        };
        deathImg.src = S.HUMAN_DEATH_SHEET_DATA_URI;
      }

      // Sprite sheet dash manusia (6 frame 96x100, hadap default kanan)
      this.humanDashSprite = null;
      const attachHumanDashSprite = () => {
        if (this.humanDashSprite || !this.textures.exists('human_dash')) return;
        this.humanDashSprite = this.add.sprite(this.player.x, this.player.y, 'human_dash', 0);
        this.humanDashSprite.setOrigin(0.5, 1);
        this.humanDashSprite.setScale(S.HUMAN_BASE_SCALE);
        this.humanDashSprite.setDepth(4);
        this.humanDashSprite.setFlipX(this.facing === -1); // Default menghadap kanan -> flip saat kiri
        this.humanDashSprite.setVisible(false);
        this.humanDashSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'human-dash' && this.isDashing) {
            this.finishDash();
          }
        });
      };
      if (this.textures.exists('human_dash')) {
        attachHumanDashSprite();
      } else {
        const dashImg = new Image();
        dashImg.onload = () => {
          if (!this.textures.exists('human_dash')) {
            this.textures.addSpriteSheet('human_dash', dashImg, {
              frameWidth: S.HUMAN_DASH_FRAME_W,
              frameHeight: S.HUMAN_DASH_FRAME_H,
            });
          }
          if (!this.anims.exists('human-dash')) {
            this.anims.create({
              key: 'human-dash',
              frames: this.anims.generateFrameNumbers('human_dash', { start: 0, end: 4 }),
              frameRate: 15,
              repeat: 0,
            });
          }
          attachHumanDashSprite();
        };
        dashImg.src = S.HUMAN_DASH_SHEET_DATA_URI;
      }

      // Sprite sheet dodge mundur manusia saat menghadapi musuh (8 frame 96x100, hadap default kiri)
      this.humanDodgeBackSprite = null;
      this.dashIsBackward = false;
      if (S.HUMAN_DODGE_BACK_SHEET_DATA_URI) {
        const attachHumanDodgeBackSprite = () => {
          if (this.humanDodgeBackSprite || !this.textures.exists('human_dodge_back')) return;
          this.humanDodgeBackSprite = this.add.sprite(this.player.x, this.player.y, 'human_dodge_back', 0);
          this.humanDodgeBackSprite.setOrigin(0.5, 1);
          this.humanDodgeBackSprite.setScale(S.HUMAN_BASE_SCALE);
          this.humanDodgeBackSprite.setDepth(4);
          this.humanDodgeBackSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
          this.humanDodgeBackSprite.setVisible(false);
          this.humanDodgeBackSprite.on('animationcomplete', (anim) => {
            if (anim.key === 'human-dodge-back' && this.isDashing) {
              this.finishDash();
            }
          });
        };
        if (this.textures.exists('human_dodge_back')) {
          attachHumanDodgeBackSprite();
        } else {
          const dodgeBackImg = new Image();
          dodgeBackImg.onload = () => {
            if (!this.textures.exists('human_dodge_back')) {
              this.textures.addSpriteSheet('human_dodge_back', dodgeBackImg, {
                frameWidth: S.HUMAN_DODGE_BACK_FRAME_W || 96,
                frameHeight: S.HUMAN_DODGE_BACK_FRAME_H || 100,
              });
            }
            if (!this.anims.exists('human-dodge-back')) {
              this.anims.create({
                key: 'human-dodge-back',
                frames: this.anims.generateFrameNumbers('human_dodge_back', {
                  start: 0,
                  end: 7,
                }),
                frameRate: 24,
                repeat: 0,
              });
            }
            attachHumanDodgeBackSprite();
          };
          dodgeBackImg.src = S.HUMAN_DODGE_BACK_SHEET_DATA_URI;
        }
      }

      // Sprite sheet dash-stab manusia saat dash ke arah musuh dekat (8 frame 148x100, hadap default kanan)
      this.humanDashStabSprite = null;
      this.dashIsStab = false;
      this.dashStabHitDone = false;
      this.dashStabTarget = null;
      if (S.HUMAN_DASH_STAB_SHEET_DATA_URI) {
        const attachHumanDashStabSprite = () => {
          if (this.humanDashStabSprite || !this.textures.exists('human_dash_stab')) return;
          this.humanDashStabSprite = this.add.sprite(this.player.x, this.player.y, 'human_dash_stab', 0);
          this.humanDashStabSprite.setOrigin(0.5, 1);
          this.humanDashStabSprite.setScale(S.HUMAN_BASE_SCALE);
          this.humanDashStabSprite.setDepth(4);
          this.humanDashStabSprite.setFlipX(this.facing === -1); // Default menghadap kanan -> flip saat kiri
          this.humanDashStabSprite.setVisible(false);
          this.humanDashStabSprite.on('animationupdate', (anim, frame) => {
            if (
              anim.key === 'human-dash-stab' &&
              this.isDashing &&
              this.dashIsStab &&
              !this.dashStabHitDone &&
              frame &&
              frame.index >= 3
            ) {
              this.performDashStabHit();
            }
          });
          this.humanDashStabSprite.on('animationcomplete', (anim) => {
            if (anim.key === 'human-dash-stab' && this.isDashing && this.dashIsStab) {
              this.finishDash();
            }
          });
        };
        if (this.textures.exists('human_dash_stab')) {
          attachHumanDashStabSprite();
        } else {
          const dashStabImg = new Image();
          dashStabImg.onload = () => {
            if (!this.textures.exists('human_dash_stab')) {
              this.textures.addSpriteSheet('human_dash_stab', dashStabImg, {
                frameWidth: S.HUMAN_DASH_STAB_FRAME_W || 148,
                frameHeight: S.HUMAN_DASH_STAB_FRAME_H || 100,
              });
            }
            if (!this.anims.exists('human-dash-stab')) {
              const frameDurations = [32, 46, 48, 54, 74, 62, 58, 56];
              this.anims.create({
                key: 'human-dash-stab',
                frames: frameDurations.map((duration, frame) => ({
                  key: 'human_dash_stab',
                  frame,
                  duration,
                })),
                repeat: 0,
              });
            }
            attachHumanDashStabSprite();
          };
          dashStabImg.src = S.HUMAN_DASH_STAB_SHEET_DATA_URI;
        }
      }

      this.knightWalkPhase = 'idle';
      this.knightSprite = null;
      const attachKnightSprite = () => {
        if (this.knightSprite || !this.textures.exists('knight')) return;
        this.knightSprite = this.add.sprite(this.player.x, this.player.y, 'knight', 0);
        this.knightSprite.setOrigin(0.5, 1);
        this.knightSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightSprite.setDepth(4);
        this.knightSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightSprite.setVisible(appState.form === 'knight');
        this.knightSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-start-walk' && this.knightWalkPhase === 'starting-walk') {
            this.knightWalkPhase = 'walking';
            this.knightSprite.play('knight-walk', true);
          } else if (anim.key === 'knight-stop-walk' && this.knightWalkPhase === 'stopping-walk') {
            this.knightWalkPhase = 'idle';
            this.knightSprite.setFrame(0);
          }
        });
      };
      if (this.textures.exists('knight')) {
        attachKnightSprite();
      } else {
        const knightImg = new Image();
        knightImg.onload = () => {
          if (!this.textures.exists('knight')) {
            this.textures.addSpriteSheet('knight', knightImg, {
              frameWidth: S.KNIGHT_FRAME_W,
              frameHeight: S.KNIGHT_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-start-walk')) {
            this.anims.create({
              key: 'knight-start-walk',
              frames: [{ key: 'knight', frame: 1 }],
              frameRate: 12,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-walk')) {
            this.anims.create({
              key: 'knight-walk',
              frames: this.anims.generateFrameNumbers('knight', { start: 2, end: 5 }),
              frameRate: 9,
              repeat: -1,
            });
          }
          if (!this.anims.exists('knight-stop-walk')) {
            this.anims.create({
              key: 'knight-stop-walk',
              frames: this.anims.generateFrameNumbers('knight', { start: 6, end: 7 }),
              frameRate: 12,
              repeat: 0,
            });
          }
          attachKnightSprite();
        };
        knightImg.src = S.KNIGHT_SHEET_DATA_URI;
      }

      // Sprite sheet lari Knight (8 frame: 0=idle, 1=mulai lari, 2-5=loop lari, 6-7=kembali idle)
      this.knightRunSprite = null;
      const attachKnightRunSprite = () => {
        if (this.knightRunSprite || !this.textures.exists('knight_run')) return;
        this.knightRunSprite = this.add.sprite(this.player.x, this.player.y, 'knight_run', 0);
        this.knightRunSprite.setOrigin(0.5, 1);
        this.knightRunSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightRunSprite.setDepth(4);
        this.knightRunSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightRunSprite.setVisible(false);
        this.knightRunSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-start-run' && this.knightWalkPhase === 'starting-run') {
            this.knightWalkPhase = 'running';
            this.knightRunSprite.play('knight-run', true);
          } else if (anim.key === 'knight-stop-run' && this.knightWalkPhase === 'stopping-run') {
            this.knightWalkPhase = 'idle';
            this.knightRunSprite.setFrame(0);
          }
        });
      };
      if (this.textures.exists('knight_run')) {
        attachKnightRunSprite();
      } else {
        const knightRunImg = new Image();
        knightRunImg.onload = () => {
          if (!this.textures.exists('knight_run')) {
            this.textures.addSpriteSheet('knight_run', knightRunImg, {
              frameWidth: S.KNIGHT_RUN_FRAME_W,
              frameHeight: S.KNIGHT_RUN_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-start-run')) {
            this.anims.create({
              key: 'knight-start-run',
              frames: [{ key: 'knight_run', frame: 1 }],
              frameRate: 14,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-run')) {
            this.anims.create({
              key: 'knight-run',
              frames: this.anims.generateFrameNumbers('knight_run', { start: 2, end: 5 }),
              frameRate: 11,
              repeat: -1,
            });
          }
          if (!this.anims.exists('knight-stop-run')) {
            this.anims.create({
              key: 'knight-stop-run',
              frames: this.anims.generateFrameNumbers('knight_run', { start: 6, end: 7 }),
              frameRate: 13,
              repeat: 0,
            });
          }
          attachKnightRunSprite();
        };
        knightRunImg.src = S.KNIGHT_RUN_SHEET_DATA_URI;
      }

      // Sprite sheet pukulan tangan kosong Knight (5 frame: 0=jab, 1=cross, 2=coil, 3=uppercut, 4=recovery)
      this.knightFightCombo = 0;
      this.knightFightResetTimer = 0;
      this.knightPunchBuffered = false;
      this.prevShootHeld = false;
      this.isKnightFighting = false;
      this.knightFightSprite = null;
      const attachKnightFightSprite = () => {
        if (this.knightFightSprite || !this.textures.exists('knight_fight')) return;
        this.knightFightSprite = this.add.sprite(this.player.x, this.player.y, 'knight_fight', 0);
        this.knightFightSprite.setOrigin(0.5, 1);
        this.knightFightSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightFightSprite.setDepth(4);
        this.knightFightSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightFightSprite.setVisible(false);
      };
      if (this.textures.exists('knight_fight')) {
        attachKnightFightSprite();
      } else {
        const knightFightImg = new Image();
        knightFightImg.onload = () => {
          if (!this.textures.exists('knight_fight')) {
            this.textures.addSpriteSheet('knight_fight', knightFightImg, {
              frameWidth: S.KNIGHT_FIGHT_FRAME_W,
              frameHeight: S.KNIGHT_FIGHT_FRAME_H,
            });
          }
          attachKnightFightSprite();
          if (this.attachKnightTeleportPunchSprite) this.attachKnightTeleportPunchSprite(knightFightImg);
        };
        knightFightImg.src = S.KNIGHT_FIGHT_SHEET_DATA_URI;
      }

      // Sprite sheet pukul sambil berjalan Knight (8 frame looping, hadap default kiri)
      this.knightPunchWalkSprite = null;
      const attachKnightPunchWalkSprite = () => {
        if (this.knightPunchWalkSprite || !this.textures.exists('knight_punch_walk')) return;
        this.knightPunchWalkSprite = this.add.sprite(this.player.x, this.player.y, 'knight_punch_walk', 0);
        this.knightPunchWalkSprite.setOrigin(0.5, 1);
        this.knightPunchWalkSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightPunchWalkSprite.setDepth(4);
        this.knightPunchWalkSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightPunchWalkSprite.setVisible(false);
      };
      if (this.textures.exists('knight_punch_walk')) {
        attachKnightPunchWalkSprite();
      } else {
        const knightPunchWalkImg = new Image();
        knightPunchWalkImg.onload = () => {
          if (!this.textures.exists('knight_punch_walk')) {
            this.textures.addSpriteSheet('knight_punch_walk', knightPunchWalkImg, {
              frameWidth: S.KNIGHT_PUNCH_WALK_FRAME_W,
              frameHeight: S.KNIGHT_PUNCH_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-punch-walk')) {
            this.anims.create({
              key: 'knight-punch-walk',
              frames: this.anims.generateFrameNumbers('knight_punch_walk', { start: 0, end: 7 }),
              frameRate: 13,
              repeat: -1,
            });
          }
          attachKnightPunchWalkSprite();
        };
        knightPunchWalkImg.src = S.KNIGHT_PUNCH_WALK_SHEET_DATA_URI;
      }

      // Sprite sheet pedang Knight (25 frame: 0-5=summon, 6-10=forward, 11-15=upward, 16-20=sideways, 21-24=sheathe)
      const buildSwordBladeGlow = (glowKey, img, fw, fh, frameCount) => {
        if (this.textures.exists(glowKey) || !img) return;
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = fw;
        srcCanvas.height = fh;
        const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = fw;
        maskCanvas.height = fh;
        const mctx = maskCanvas.getContext('2d');

        const auraCanvas = document.createElement('canvas');
        auraCanvas.width = fw * frameCount;
        auraCanvas.height = fh;
        const actx = auraCanvas.getContext('2d');

        for (let i = 0; i < frameCount; i += 1) {
          sctx.clearRect(0, 0, fw, fh);
          sctx.drawImage(img, i * fw, 0, fw, fh, 0, 0, fw, fh);
          const imgData = sctx.getImageData(0, 0, fw, fh);
          const d = imgData.data;
          let hasBlade = false;
          for (let p = 0; p < d.length; p += 4) {
            const r = d[p];
            const g = d[p + 1];
            const b = d[p + 2];
            const a = d[p + 3];
            const isBlade =
              a > 80 &&
              ((b - r >= 48 && b >= 145 && g >= 125) ||
                (r >= 165 && g >= 215 && b >= 230 && b - r >= 16));
            if (isBlade) {
              d[p] = 108;
              d[p + 1] = 230;
              d[p + 2] = 255;
              d[p + 3] = 255;
              hasBlade = true;
            } else {
              d[p + 3] = 0;
            }
          }
          if (!hasBlade) continue;
          mctx.putImageData(imgData, 0, 0);

          actx.save();
          actx.beginPath();
          actx.rect(i * fw, 0, fw, fh);
          actx.clip();
          actx.shadowColor = 'rgba(56, 214, 255, 0.9)';
          actx.shadowBlur = 4;
          actx.shadowOffsetX = 1000;
          actx.shadowOffsetY = 0;
          actx.drawImage(maskCanvas, i * fw - 1000, 0);
          actx.restore();
        }

        this.textures.addSpriteSheet(glowKey, auraCanvas, {
          frameWidth: fw,
          frameHeight: fh,
        });
      };

      this.knightSwordPhase = appState.knightWeapon === 'sword' ? 'ready' : 'idle';
      this.knightSwordCombo = 0;
      this.pendingKnightWeapon = null;
      this.knightSwordSprite = null;
      this.knightSwordGlow = null;
      const attachKnightSwordSprite = () => {
        if (this.knightSwordSprite || !this.textures.exists('knight_sword')) return;
        if (this.textures.exists('knight_sword_glow')) {
          this.knightSwordGlow = this.add.sprite(this.player.x, this.player.y, 'knight_sword_glow', 5);
          this.knightSwordGlow.setOrigin(0.5, 1);
          this.knightSwordGlow.setScale(S.KNIGHT_BASE_SCALE);
          this.knightSwordGlow.setBlendMode(Phaser.BlendModes.ADD);
          this.knightSwordGlow.setDepth(4.02);
          this.knightSwordGlow.setVisible(false);
        }
        this.knightSwordSprite = this.add.sprite(this.player.x, this.player.y, 'knight_sword', 5);
        this.knightSwordSprite.setOrigin(0.5, 1);
        this.knightSwordSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightSwordSprite.setDepth(4);
        this.knightSwordSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightSwordSprite.setVisible(appState.form === 'knight' && appState.knightWeapon === 'sword');
        this.knightSwordSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-sword-summon' && this.knightSwordPhase === 'summoning') {
            this.knightSwordPhase = 'ready';
            this.knightSwordSprite.setFrame(5);
          } else if (
            (anim.key === 'knight-sword-forward' ||
              anim.key === 'knight-sword-upward' ||
              anim.key === 'knight-sword-sideways') &&
            this.knightSwordPhase === 'slashing'
          ) {
            this.knightSwordPhase = 'ready';
            this.knightSwordSprite.setFrame(5);
          } else if (anim.key === 'knight-sword-sheathe' && this.knightSwordPhase === 'sheathing') {
            if (this.knightSwordSprite.anims) this.knightSwordSprite.anims.timeScale = 1;
            const target = this.pendingKnightWeapon || 'unarmed';
            this.pendingKnightWeapon = null;
            this.knightSwordPhase = 'idle';
            this.knightSwordCombo = 0;
            appState.knightWeapon = target;
            this.knightSwordSprite.setFrame(24);
            if (target === 'unarmed' && this.runStowState === 'stowing' && (appState.keyRun || appState.touchRun)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (this.knightRunSprite && this.anims.exists('knight-run')) {
                this.knightWalkPhase = 'running';
              }
            }
            PG.hud.syncHud();
          }
        });
      };
      if (this.textures.exists('knight_sword')) {
        attachKnightSwordSprite();
      } else {
        const knightSwordImg = new Image();
        knightSwordImg.onload = () => {
          if (!this.textures.exists('knight_sword')) {
            this.textures.addSpriteSheet('knight_sword', knightSwordImg, {
              frameWidth: S.KNIGHT_SWORD_FRAME_W,
              frameHeight: S.KNIGHT_SWORD_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-sword-summon')) {
            this.anims.create({
              key: 'knight-sword-summon',
              frames: [
                { key: 'knight_sword', frame: 0 },
                { key: 'knight_sword', frame: 2 },
                { key: 'knight_sword', frame: 3 },
                { key: 'knight_sword', frame: 4 },
                { key: 'knight_sword', frame: 5 },
              ],
              frameRate: 13,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-sword-forward')) {
            this.anims.create({
              key: 'knight-sword-forward',
              frames: [
                { key: 'knight_sword', frame: 6 },
                { key: 'knight_sword', frame: 7 },
                { key: 'knight_sword', frame: 8 },
                { key: 'knight_sword', frame: 9 },
                { key: 'knight_sword', frame: 10 },
                { key: 'knight_sword', frame: 5 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-sword-upward')) {
            this.anims.create({
              key: 'knight-sword-upward',
              frames: [
                { key: 'knight_sword', frame: 11 },
                { key: 'knight_sword', frame: 12 },
                { key: 'knight_sword', frame: 13 },
                { key: 'knight_sword', frame: 14 },
                { key: 'knight_sword', frame: 15 },
                { key: 'knight_sword', frame: 5 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-sword-sideways')) {
            this.anims.create({
              key: 'knight-sword-sideways',
              frames: [
                { key: 'knight_sword', frame: 18 },
                { key: 'knight_sword', frame: 17 },
                { key: 'knight_sword', frame: 10 },
                { key: 'knight_sword', frame: 5 },
              ],
              frameRate: 16,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-sword-sheathe')) {
            this.anims.create({
              key: 'knight-sword-sheathe',
              frames: [
                { key: 'knight_sword', frame: 5 },
                { key: 'knight_sword', frame: 21 },
                { key: 'knight_sword', frame: 22 },
                { key: 'knight_sword', frame: 23 },
                { key: 'knight_sword', frame: 24 },
              ],
              frameRate: 13,
              repeat: 0,
            });
          }
          buildSwordBladeGlow(
            'knight_sword_glow',
            knightSwordImg,
            S.KNIGHT_SWORD_FRAME_W,
            S.KNIGHT_SWORD_FRAME_H,
            25,
          );
          attachKnightSwordSprite();
          if (this.attachKnightTeleportSwordSprite) this.attachKnightTeleportSwordSprite(knightSwordImg);
        };
        knightSwordImg.src = S.KNIGHT_SWORD_SHEET_DATA_URI;
      }

      // Sprite sheet tebas pedang sambil berjalan Knight (6 frame looping, hadap default kiri)
      this.knightSwordWalkSprite = null;
      this.knightSwordWalkGlow = null;
      const attachKnightSwordWalkSprite = () => {
        if (this.knightSwordWalkSprite || !this.textures.exists('knight_sword_walk')) return;
        if (this.textures.exists('knight_sword_walk_glow')) {
          this.knightSwordWalkGlow = this.add.sprite(this.player.x, this.player.y, 'knight_sword_walk_glow', 0);
          this.knightSwordWalkGlow.setOrigin(0.5, 1);
          this.knightSwordWalkGlow.setScale(S.KNIGHT_BASE_SCALE);
          this.knightSwordWalkGlow.setBlendMode(Phaser.BlendModes.ADD);
          this.knightSwordWalkGlow.setDepth(4.02);
          this.knightSwordWalkGlow.setVisible(false);
        }
        this.knightSwordWalkSprite = this.add.sprite(this.player.x, this.player.y, 'knight_sword_walk', 0);
        this.knightSwordWalkSprite.setOrigin(0.5, 1);
        this.knightSwordWalkSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightSwordWalkSprite.setDepth(4);
        this.knightSwordWalkSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightSwordWalkSprite.setVisible(false);
      };
      if (this.textures.exists('knight_sword_walk')) {
        attachKnightSwordWalkSprite();
      } else {
        const knightSwordWalkImg = new Image();
        knightSwordWalkImg.onload = () => {
          if (!this.textures.exists('knight_sword_walk')) {
            this.textures.addSpriteSheet('knight_sword_walk', knightSwordWalkImg, {
              frameWidth: S.KNIGHT_SWORD_WALK_FRAME_W,
              frameHeight: S.KNIGHT_SWORD_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-sword-walk')) {
            this.anims.create({
              key: 'knight-sword-walk',
              frames: this.anims.generateFrameNumbers('knight_sword_walk', { start: 0, end: 5 }),
              frameRate: 14,
              repeat: -1,
            });
          }
          buildSwordBladeGlow(
            'knight_sword_walk_glow',
            knightSwordWalkImg,
            S.KNIGHT_SWORD_WALK_FRAME_W,
            S.KNIGHT_SWORD_WALK_FRAME_H,
            6,
          );
          attachKnightSwordWalkSprite();
        };
        knightSwordWalkImg.src = S.KNIGHT_SWORD_WALK_SHEET_DATA_URI;
      }

      // Sprite sheet berjalan sambil memegang pedang Knight (4 frame 104x102, hadap default kiri)
      this.knightSwordCarrySprite = null;
      this.knightSwordCarryGlow = null;
      const attachKnightSwordCarrySprite = () => {
        if (this.knightSwordCarrySprite || !this.textures.exists('knight_sword_carry')) return;
        if (this.textures.exists('knight_sword_carry_glow')) {
          this.knightSwordCarryGlow = this.add.sprite(this.player.x, this.player.y, 'knight_sword_carry_glow', 0);
          this.knightSwordCarryGlow.setOrigin(0.5, 1);
          this.knightSwordCarryGlow.setScale(S.KNIGHT_BASE_SCALE);
          this.knightSwordCarryGlow.setBlendMode(Phaser.BlendModes.ADD);
          this.knightSwordCarryGlow.setDepth(4.02);
          this.knightSwordCarryGlow.setVisible(false);
        }
        this.knightSwordCarrySprite = this.add.sprite(this.player.x, this.player.y, 'knight_sword_carry', 0);
        this.knightSwordCarrySprite.setOrigin(0.5, 1);
        this.knightSwordCarrySprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightSwordCarrySprite.setDepth(4);
        this.knightSwordCarrySprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightSwordCarrySprite.setVisible(false);
      };
      if (this.textures.exists('knight_sword_carry')) {
        attachKnightSwordCarrySprite();
      } else {
        const knightSwordCarryImg = new Image();
        knightSwordCarryImg.onload = () => {
          if (!this.textures.exists('knight_sword_carry')) {
            this.textures.addSpriteSheet('knight_sword_carry', knightSwordCarryImg, {
              frameWidth: S.KNIGHT_SWORD_CARRY_FRAME_W,
              frameHeight: S.KNIGHT_SWORD_CARRY_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-sword-carry-walk')) {
            this.anims.create({
              key: 'knight-sword-carry-walk',
              frames: this.anims.generateFrameNumbers('knight_sword_carry', { start: 0, end: 3 }),
              frameRate: 8,
              repeat: -1,
            });
          }
          buildSwordBladeGlow(
            'knight_sword_carry_glow',
            knightSwordCarryImg,
            S.KNIGHT_SWORD_CARRY_FRAME_W,
            S.KNIGHT_SWORD_CARRY_FRAME_H,
            4,
          );
          attachKnightSwordCarrySprite();
        };
        knightSwordCarryImg.src = S.KNIGHT_SWORD_CARRY_SHEET_DATA_URI;
      }

      this.knightBlockSprite = null;
      this.knightShieldGlow = null;
      if (!this.textures.exists('knight_shield_glow')) {
        const gc = document.createElement('canvas');
        gc.width = 48;
        gc.height = 64;
        const gctx = gc.getContext('2d');
        gctx.save();
        gctx.translate(24, 32);
        gctx.scale(0.85, 1.18);
        const grad = gctx.createRadialGradient(0, 0, 1, 0, 0, 26);
        grad.addColorStop(0, 'rgba(255, 224, 160, 0.72)');
        grad.addColorStop(0.28, 'rgba(255, 86, 48, 0.58)');
        grad.addColorStop(0.58, 'rgba(220, 32, 32, 0.28)');
        grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
        gctx.fillStyle = grad;
        gctx.beginPath();
        gctx.arc(0, 0, 26, 0, Math.PI * 2);
        gctx.fill();
        gctx.restore();
        this.textures.addCanvas('knight_shield_glow', gc);
      }
      this.knightShieldGlow = this.add.image(this.player.x, this.player.y - 17, 'knight_shield_glow');
      this.knightShieldGlow.setBlendMode(Phaser.BlendModes.ADD);
      this.knightShieldGlow.setDepth(4.06);
      this.knightShieldGlow.setVisible(false);

      // Efek mata merah optik anamorphic (ADD blend, resolusi tinggi agar halus & tidak kotak-kotak)
      if (!this.textures.exists('transform_eye_flare')) {
        const fc = document.createElement('canvas');
        fc.width = 160;
        fc.height = 120;
        const fctx = fc.getContext('2d');
        fctx.save();
        fctx.translate(80, 60);
        // 1) Atmospheric wide crimson bloom (washes softly over brow/eyelid/cheek)
        const gOuter = fctx.createRadialGradient(0, 0, 1, 0, 0, 50);
        gOuter.addColorStop(0, 'rgba(255, 18, 28, 0.78)');
        gOuter.addColorStop(0.22, 'rgba(255, 12, 22, 0.42)');
        gOuter.addColorStop(0.55, 'rgba(200, 0, 16, 0.14)');
        gOuter.addColorStop(1, 'rgba(140, 0, 10, 0)');
        fctx.fillStyle = gOuter;
        fctx.beginPath();
        fctx.arc(0, 0, 50, 0, Math.PI * 2);
        fctx.fill();
        // 2) Delicate diagonal optical star-burst rays
        const drawRay = (angleDeg, len, width, alpha) => {
          fctx.save();
          fctx.rotate((angleDeg * Math.PI) / 180);
          const rg = fctx.createLinearGradient(-len, 0, len, 0);
          rg.addColorStop(0, 'rgba(255, 0, 20, 0)');
          rg.addColorStop(0.32, `rgba(255, 24, 34, ${alpha * 0.45})`);
          rg.addColorStop(0.5, `rgba(255, 235, 230, ${alpha})`);
          rg.addColorStop(0.68, `rgba(255, 24, 34, ${alpha * 0.45})`);
          rg.addColorStop(1, 'rgba(255, 0, 20, 0)');
          fctx.fillStyle = rg;
          fctx.beginPath();
          fctx.ellipse(0, 0, len, width, 0, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        };
        drawRay(18, 16, 1.0, 0.42);
        drawRay(-18, 16, 1.0, 0.42);
        drawRay(68, 14, 0.9, 0.3);
        drawRay(-68, 14, 0.9, 0.3);
        // 3) Tight scorching crimson eye corona
        const gMid = fctx.createRadialGradient(0, 0, 0.5, 0, 0, 14);
        gMid.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gMid.addColorStop(0.26, 'rgba(255, 165, 155, 0.96)');
        gMid.addColorStop(0.55, 'rgba(255, 28, 32, 0.78)');
        gMid.addColorStop(1, 'rgba(255, 0, 16, 0)');
        fctx.fillStyle = gMid;
        fctx.beginPath();
        fctx.arc(0, 0, 14, 0, Math.PI * 2);
        fctx.fill();
        // 4) Blinding white-hot pinpoint core
        const gCore = fctx.createRadialGradient(0, 0, 0, 0, 0, 5.5);
        gCore.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gCore.addColorStop(0.5, 'rgba(255, 240, 238, 0.95)');
        gCore.addColorStop(1, 'rgba(255, 90, 90, 0)');
        fctx.fillStyle = gCore;
        fctx.beginPath();
        fctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
        this.textures.addCanvas('transform_eye_flare', fc);
      }
      this.transformEyeStreak = null;
      this.transformEyeFlareNear = this.add.image(this.player.x, this.player.y - 30, 'transform_eye_flare');
      this.transformEyeFlareNear.setBlendMode(Phaser.BlendModes.ADD);
      this.transformEyeFlareNear.setDepth(4.0003);
      this.transformEyeFlareNear.setVisible(false);
      this.transformEyeFlareFar = this.add.image(this.player.x, this.player.y - 30, 'transform_eye_flare');
      this.transformEyeFlareFar.setBlendMode(Phaser.BlendModes.ADD);
      this.transformEyeFlareFar.setDepth(4.0003);
      this.transformEyeFlareFar.setVisible(false);

      // Sprite sheet teleportasi merah Knight (8 frame 72x128, hadap default kiri) + glow siluet tipis
      this.teleportGlowOut = null;
      this.teleportGlowIn = null;
      this.teleportAimGfx = this.add.graphics();
      this.teleportAimGfx.setDepth(3.45);
      this.teleportGfx = this.add.graphics();
      this.teleportGfx.setDepth(3.5);
      this.teleportSparkEmitter = this.add.particles(0, 0, 'pixel', {
        speed: { min: 30, max: 110 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.2, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xfca5a5, 0xef4444, 0xdc2626],
        lifespan: { min: 130, max: 260 },
        gravityY: 50,
        emitting: false,
      });
      this.teleportSparkEmitter.setDepth(10);

      const buildTeleportSilhouetteGlow = (img) => {
        if (this.textures.exists('knight_teleport_glow')) return;
        const fw = S.KNIGHT_TELEPORT_FRAME_W;
        const fh = S.KNIGHT_TELEPORT_FRAME_H;
        const frames = 8;

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = fw;
        maskCanvas.height = fh;
        const mctx = maskCanvas.getContext('2d');

        const auraCanvas = document.createElement('canvas');
        auraCanvas.width = fw * frames;
        auraCanvas.height = fh;
        const actx = auraCanvas.getContext('2d');

        for (let i = 0; i < frames; i += 1) {
          mctx.globalCompositeOperation = 'source-over';
          mctx.clearRect(0, 0, fw, fh);
          mctx.drawImage(img, i * fw, 0, fw, fh, 0, 0, fw, fh);
          mctx.globalCompositeOperation = 'source-in';
          mctx.fillStyle = '#ff2a3c';
          mctx.fillRect(0, 0, fw, fh);

          actx.save();
          actx.beginPath();
          actx.rect(i * fw, 0, fw, fh);
          actx.clip();
          actx.shadowColor = 'rgba(255, 42, 60, 0.95)';
          actx.shadowBlur = 4;
          actx.shadowOffsetX = 1000;
          actx.shadowOffsetY = 0;
          actx.drawImage(maskCanvas, i * fw - 1000, 0);
          actx.restore();
        }

        this.textures.addSpriteSheet('knight_teleport_glow', auraCanvas, {
          frameWidth: fw,
          frameHeight: fh,
        });
        if (!this.anims.exists('knight-teleport-glow-out')) {
          this.anims.create({
            key: 'knight-teleport-glow-out',
            frames: this.anims.generateFrameNumbers('knight_teleport_glow', { start: 0, end: 3 }),
            frameRate: 18,
            repeat: 0,
          });
        }
        if (!this.anims.exists('knight-teleport-glow-in')) {
          this.anims.create({
            key: 'knight-teleport-glow-in',
            frames: this.anims.generateFrameNumbers('knight_teleport_glow', { start: 4, end: 7 }),
            frameRate: 18,
            repeat: 0,
          });
        }
      };

      this.knightTeleportOutSprite = null;
      this.knightTeleportInSprite = null;
      const attachKnightTeleportSprites = () => {
        if (this.knightTeleportOutSprite || !this.textures.exists('knight_teleport')) return;
        if (this.textures.exists('knight_teleport_glow')) {
          this.teleportGlowOut = this.add.sprite(this.player.x, this.player.y, 'knight_teleport_glow', 0);
          this.teleportGlowOut.setOrigin(0.5, S.KNIGHT_TELEPORT_ORIGIN_Y);
          this.teleportGlowOut.setScale(S.KNIGHT_BASE_SCALE);
          this.teleportGlowOut.setBlendMode(Phaser.BlendModes.ADD);
          this.teleportGlowOut.setDepth(4.01);
          this.teleportGlowOut.setVisible(false);

          this.teleportGlowIn = this.add.sprite(this.player.x, this.player.y, 'knight_teleport_glow', 4);
          this.teleportGlowIn.setOrigin(0.5, S.KNIGHT_TELEPORT_ORIGIN_Y);
          this.teleportGlowIn.setScale(S.KNIGHT_BASE_SCALE);
          this.teleportGlowIn.setBlendMode(Phaser.BlendModes.ADD);
          this.teleportGlowIn.setDepth(4.03);
          this.teleportGlowIn.setVisible(false);
        }

        this.knightTeleportOutSprite = this.add.sprite(this.player.x, this.player.y, 'knight_teleport', 0);
        this.knightTeleportOutSprite.setOrigin(0.5, S.KNIGHT_TELEPORT_ORIGIN_Y);
        this.knightTeleportOutSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightTeleportOutSprite.setDepth(4.02);
        this.knightTeleportOutSprite.setVisible(false);
        this.knightTeleportOutSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-teleport-out') {
            this.knightTeleportOutSprite.setVisible(false);
            if (this.teleportGlowOut) this.teleportGlowOut.setVisible(false);
          }
        });

        this.knightTeleportInSprite = this.add.sprite(this.player.x, this.player.y, 'knight_teleport', 4);
        this.knightTeleportInSprite.setOrigin(0.5, S.KNIGHT_TELEPORT_ORIGIN_Y);
        this.knightTeleportInSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightTeleportInSprite.setDepth(4.04);
        this.knightTeleportInSprite.setVisible(false);
      };
      if (this.textures.exists('knight_teleport')) {
        attachKnightTeleportSprites();
      } else {
        const knightTeleportImg = new Image();
        knightTeleportImg.onload = () => {
          if (!this.textures.exists('knight_teleport')) {
            this.textures.addSpriteSheet('knight_teleport', knightTeleportImg, {
              frameWidth: S.KNIGHT_TELEPORT_FRAME_W,
              frameHeight: S.KNIGHT_TELEPORT_FRAME_H,
            });
          }
          buildTeleportSilhouetteGlow(knightTeleportImg);
          if (!this.anims.exists('knight-teleport-out')) {
            this.anims.create({
              key: 'knight-teleport-out',
              frames: this.anims.generateFrameNumbers('knight_teleport', { start: 0, end: 3 }),
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-teleport-in')) {
            this.anims.create({
              key: 'knight-teleport-in',
              frames: this.anims.generateFrameNumbers('knight_teleport', { start: 4, end: 7 }),
              frameRate: 18,
              repeat: 0,
            });
          }
          attachKnightTeleportSprites();
        };
        knightTeleportImg.src = S.KNIGHT_TELEPORT_SHEET_DATA_URI;
      }

      // Sprite sheet serangan teleport menyala merah (dibangun dari pose knight_fight & knight_sword
      // bergaya siluet energi merah menyala seperti frame 1 teleport)
      const buildTeleportStrikeSheet = (textureKey, glowKey, animKey, img, fw, fh, frameIndices, opts = {}) => {
        if (!img || !frameIndices || frameIndices.length === 0) return;
        const count = frameIndices.length;
        const energyCurve = opts.energyCurve || [0.96, 0.92, 0.78, 0.48, 0.22];
        const isSword = Boolean(opts.isSword);

        if (!this.textures.exists(textureKey)) {
          const srcCanvas = document.createElement('canvas');
          srcCanvas.width = fw;
          srcCanvas.height = fh;
          const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });

          const bodyCanvas = document.createElement('canvas');
          bodyCanvas.width = fw;
          bodyCanvas.height = fh;
          const bctx = bodyCanvas.getContext('2d');

          const maskCanvas = document.createElement('canvas');
          maskCanvas.width = fw;
          maskCanvas.height = fh;
          const mctx = maskCanvas.getContext('2d');

          const sheetCanvas = document.createElement('canvas');
          sheetCanvas.width = fw * count;
          sheetCanvas.height = fh;
          const outCtx = sheetCanvas.getContext('2d');

          const glowCanvas = document.createElement('canvas');
          glowCanvas.width = fw * count;
          glowCanvas.height = fh;
          const gctx = glowCanvas.getContext('2d');

          for (let i = 0; i < count; i += 1) {
            const srcFrame = frameIndices[i];
            const energyMix = energyCurve[Math.min(i, energyCurve.length - 1)];

            sctx.clearRect(0, 0, fw, fh);
            sctx.drawImage(img, srcFrame * fw, 0, fw, fh, 0, 0, fw, fh);
            const srcData = sctx.getImageData(0, 0, fw, fh);
            const sd = srcData.data;

            const bodyImg = bctx.createImageData(fw, fh);
            const bd = bodyImg.data;
            const maskImg = mctx.createImageData(fw, fh);
            const md = maskImg.data;

            const lumAt = (x, y) => {
              if (x < 0 || x >= fw || y < 0 || y >= fh) return 0;
              const idx = (y * fw + x) * 4;
              if (sd[idx + 3] <= 40) return 0;
              return sd[idx] * 0.299 + sd[idx + 1] * 0.587 + sd[idx + 2] * 0.114;
            };
            const alphaAt = (x, y) => {
              if (x < 0 || x >= fw || y < 0 || y >= fh) return 0;
              return sd[(y * fw + x) * 4 + 3];
            };

            const wispPixels = [];

            for (let y = 0; y < fh; y += 1) {
              for (let x = 0; x < fw; x += 1) {
                const idx = (y * fw + x) * 4;
                const a = sd[idx + 3];
                if (a <= 40) continue;

                const r = sd[idx];
                const g = sd[idx + 1];
                const b = sd[idx + 2];

                const isOuterEdge =
                  alphaAt(x - 1, y) <= 40 ||
                  alphaAt(x + 1, y) <= 40 ||
                  alphaAt(x, y - 1) <= 40 ||
                  alphaAt(x, y + 1) <= 40;

                const lum = r * 0.299 + g * 0.587 + b * 0.114;
                const dxLum = Math.abs(lumAt(x + 1, y) - lumAt(x - 1, y));
                const dyLum = Math.abs(lumAt(x, y + 1) - lumAt(x, y - 1));
                const edgeStr = Math.min(1, (dxLum + dyLum) / 145);

                const isBlade =
                  isSword &&
                  a > 80 &&
                  ((b - r >= 48 && b >= 145 && g >= 125) ||
                    (r >= 165 && g >= 215 && b >= 230 && b - r >= 16));

                let er;
                let eg;
                let eb;
                let ea;

                if (isBlade) {
                  // Ubah tebasan biru menjadi energi merah menyala berinti putih-merah muda
                  const hot = Math.min(1, Math.max(0, (lum - 135) / 110));
                  er = 255;
                  eg = Math.round(74 + hot * 150);
                  eb = Math.round(92 + hot * 145);
                  ea = Math.min(255, Math.round(a * 1.15));
                  md[idx] = 255;
                  md[idx + 1] = 88;
                  md[idx + 2] = 104;
                  md[idx + 3] = 255;
                } else if (isOuterEdge) {
                  er = 255;
                  eg = i === 1 ? 112 : 76;
                  eb = i === 1 ? 124 : 90;
                  ea = 255;
                  md[idx] = 255;
                  md[idx + 1] = 44;
                  md[idx + 2] = 62;
                  md[idx + 3] = 255;
                  if (energyMix >= 0.45 && ((x * 13 + y * 7 + i * 19) % 23 === 0)) {
                    wispPixels.push([x, y]);
                  }
                } else if (edgeStr > 0.24) {
                  const glowT = Math.min(1, (edgeStr - 0.24) / 0.76);
                  er = 255;
                  eg = Math.round(38 + glowT * 96);
                  eb = Math.round(56 + glowT * 96);
                  ea = Math.round(180 + glowT * 75);
                  if (glowT > 0.45) {
                    md[idx] = 255;
                    md[idx + 1] = 42;
                    md[idx + 2] = 60;
                    md[idx + 3] = Math.round(glowT * 210);
                  }
                } else {
                  const shade = 0.45 + (lum / 255) * 0.55;
                  er = Math.round(188 * shade + 36);
                  eg = Math.round(28 * shade + 10);
                  eb = Math.round(44 * shade + 14);
                  ea = Math.round(115 + shade * 68);
                }

                // Padukan warna asli Knight dengan wujud energi merah sesuai kurva materialisasi
                const mix = isBlade ? Math.max(energyMix, 0.85) : energyMix;
                bd[idx] = Math.round(r * (1 - mix) + er * mix);
                bd[idx + 1] = Math.round(g * (1 - mix) + eg * mix);
                bd[idx + 2] = Math.round(b * (1 - mix) + eb * mix);
                bd[idx + 3] = Math.min(255, Math.round(a * (1 - mix) + ea * mix));
              }
            }

            bctx.putImageData(bodyImg, 0, 0);
            mctx.putImageData(maskImg, 0, 0);

            // Gambar halo merah lembut di belakang siluet lalu tubuh energi di atasnya
            outCtx.save();
            outCtx.beginPath();
            outCtx.rect(i * fw, 0, fw, fh);
            outCtx.clip();

            const haloAlpha = 0.35 + energyMix * 0.55;
            outCtx.shadowColor = `rgba(255, 36, 56, ${haloAlpha.toFixed(2)})`;
            outCtx.shadowBlur = i === 1 ? 6 : 4;
            outCtx.drawImage(maskCanvas, i * fw, 0);
            outCtx.shadowBlur = 0;
            outCtx.drawImage(bodyCanvas, i * fw, 0);

            // Untaian energi merah vertikal tipis seperti pada frame 1 & 6 teleport
            if (wispPixels.length > 0) {
              for (let w = 0; w < wispPixels.length; w += 1) {
                const [wx, wy] = wispPixels[w];
                const len = 3 + ((wx * 5 + wy * 3 + i) % 8);
                outCtx.fillStyle = `rgba(255, 58, 76, ${(0.45 * energyMix).toFixed(2)})`;
                outCtx.fillRect(i * fw + wx, Math.max(0, wy - len), 1, len);
                outCtx.fillStyle = `rgba(255, 195, 202, ${(0.6 * energyMix).toFixed(2)})`;
                outCtx.fillRect(i * fw + wx, Math.max(0, wy - Math.floor(len * 0.35)), 1, 1);
              }
            }
            outCtx.restore();

            // Lapisan glow aditif terpisah agar wujud menyala kontras di kota malam & gurun siang
            gctx.save();
            gctx.beginPath();
            gctx.rect(i * fw, 0, fw, fh);
            gctx.clip();
            gctx.shadowColor = 'rgba(255, 42, 60, 0.95)';
            gctx.shadowBlur = i === 1 ? 7 : 5;
            gctx.shadowOffsetX = 1000;
            gctx.shadowOffsetY = 0;
            gctx.drawImage(maskCanvas, i * fw - 1000, 0);
            gctx.restore();
          }

          this.textures.addSpriteSheet(textureKey, sheetCanvas, {
            frameWidth: fw,
            frameHeight: fh,
          });
          if (!this.textures.exists(glowKey)) {
            this.textures.addSpriteSheet(glowKey, glowCanvas, {
              frameWidth: fw,
              frameHeight: fh,
            });
          }
        }

        if (!this.anims.exists(animKey)) {
          this.anims.create({
            key: animKey,
            frames: this.anims.generateFrameNumbers(textureKey, { start: 0, end: count - 1 }),
            frameRate: 16,
            repeat: 0,
          });
        }
      };

      this.knightTeleportPunchSprite = null;
      this.knightTeleportPunchGlow = null;
      this.attachKnightTeleportPunchSprite = () => {
        if (this.knightTeleportPunchSprite) return;
        const initSprite = () => {
          if (this.knightTeleportPunchSprite || !this.textures.exists('knight_teleport_punch')) return;
          this.knightTeleportPunchSprite = this.add.sprite(this.player.x, this.player.y, 'knight_teleport_punch', 0);
          this.knightTeleportPunchSprite.setOrigin(0.5, 1);
          this.knightTeleportPunchSprite.setScale(S.KNIGHT_BASE_SCALE);
          this.knightTeleportPunchSprite.setDepth(4);
          this.knightTeleportPunchSprite.setVisible(false);
        };
        const ensureAnim = () => {
          if (!this.anims.exists('knight-teleport-punch')) {
            this.anims.create({
              key: 'knight-teleport-punch',
              frames: [
                { key: 'knight_teleport_punch', frame: 0, duration: 60 },
                { key: 'knight_teleport_punch', frame: 1, duration: 50 },
                { key: 'knight_teleport_punch', frame: 3, duration: 50 },
                { key: 'knight_teleport_punch', frame: 0, duration: 40 },
                { key: 'knight_teleport_punch', frame: 4, duration: 110 },
                { key: 'knight_teleport_punch', frame: 2, duration: 110 },
                { key: 'knight_teleport_punch', frame: 3, duration: 50 },
                { key: 'knight_teleport_punch', frame: 2, duration: 80 },
                { key: 'knight_teleport_punch', frame: 3, duration: 40 },
                { key: 'knight_teleport_punch', frame: 2, duration: 30 },
              ],
              repeat: 0,
            });
          }
        };
        if (this.textures.exists('knight_teleport_punch')) {
          ensureAnim();
          initSprite();
          return;
        }
        if (this._loadingKnightTeleportPunch || !S.KNIGHT_TELEPORT_PUNCH_SHEET_DATA_URI) return;
        this._loadingKnightTeleportPunch = true;
        const img = new Image();
        img.onload = () => {
          this._loadingKnightTeleportPunch = false;
          if (!this.textures.exists('knight_teleport_punch')) {
            this.textures.addSpriteSheet('knight_teleport_punch', img, {
              frameWidth: S.KNIGHT_TELEPORT_PUNCH_FRAME_W,
              frameHeight: S.KNIGHT_TELEPORT_PUNCH_FRAME_H,
            });
          }
          ensureAnim();
          initSprite();
        };
        img.onerror = () => {
          this._loadingKnightTeleportPunch = false;
        };
        img.src = S.KNIGHT_TELEPORT_PUNCH_SHEET_DATA_URI;
      };

      this.knightTeleportSwordSprite = null;
      this.knightTeleportSwordGlow = null;
      this.attachKnightTeleportSwordSprite = () => {
        if (this.knightTeleportSwordSprite) return;
        const initSprite = () => {
          if (this.knightTeleportSwordSprite || !this.textures.exists('knight_teleport_sword')) return;
          this.knightTeleportSwordSprite = this.add.sprite(this.player.x, this.player.y, 'knight_teleport_sword', 0);
          this.knightTeleportSwordSprite.setOrigin(0.5, 1);
          this.knightTeleportSwordSprite.setScale(S.KNIGHT_BASE_SCALE);
          this.knightTeleportSwordSprite.setDepth(4);
          this.knightTeleportSwordSprite.setVisible(false);
        };
        const ensureAnim = () => {
          if (!this.anims.exists('knight-teleport-sword')) {
            this.anims.create({
              key: 'knight-teleport-sword',
              frames: [
                { key: 'knight_teleport_sword', frame: 0, duration: 60 },
                { key: 'knight_teleport_sword', frame: 1, duration: 50 },
                { key: 'knight_teleport_sword', frame: 4, duration: 50 },
                { key: 'knight_teleport_sword', frame: 0, duration: 40 },
                { key: 'knight_teleport_sword', frame: 2, duration: 100 },
                { key: 'knight_teleport_sword', frame: 3, duration: 100 },
                { key: 'knight_teleport_sword', frame: 4, duration: 50 },
                { key: 'knight_teleport_sword', frame: 5, duration: 70 },
                { key: 'knight_teleport_sword', frame: 4, duration: 50 },
                { key: 'knight_teleport_sword', frame: 5, duration: 50 },
              ],
              repeat: 0,
            });
          }
        };
        if (this.textures.exists('knight_teleport_sword')) {
          ensureAnim();
          initSprite();
          return;
        }
        if (this._loadingKnightTeleportSword || !S.KNIGHT_TELEPORT_SWORD_SHEET_DATA_URI) return;
        this._loadingKnightTeleportSword = true;
        const img = new Image();
        img.onload = () => {
          this._loadingKnightTeleportSword = false;
          if (!this.textures.exists('knight_teleport_sword')) {
            this.textures.addSpriteSheet('knight_teleport_sword', img, {
              frameWidth: S.KNIGHT_TELEPORT_SWORD_FRAME_W,
              frameHeight: S.KNIGHT_TELEPORT_SWORD_FRAME_H,
            });
          }
          ensureAnim();
          initSprite();
        };
        img.onerror = () => {
          this._loadingKnightTeleportSword = false;
        };
        img.src = S.KNIGHT_TELEPORT_SWORD_SHEET_DATA_URI;
      };

      this.attachKnightTeleportPunchSprite();
      this.attachKnightTeleportSwordSprite();
      const attachKnightBlockSprite = () => {
        if (this.knightBlockSprite || !this.textures.exists('knight_block')) return;
        this.knightBlockSprite = this.add.sprite(this.player.x, this.player.y, 'knight_block', 0);
        this.knightBlockSprite.setOrigin(0.5, 1);
        this.knightBlockSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightBlockSprite.setDepth(4);
        this.knightBlockSprite.setFlipX(this.facing === 1); // Default menghadap kiri -> flip saat kanan
        this.knightBlockSprite.setVisible(false);
        this.knightBlockSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-block-start' || anim.key === 'knight-block-impact') {
            this.knightBlockSprite.setFrame(this.isBlocking ? 3 : 0);
          }
        });
      };
      if (this.textures.exists('knight_block')) {
        attachKnightBlockSprite();
      } else {
        const knightBlockImg = new Image();
        knightBlockImg.onload = () => {
          if (!this.textures.exists('knight_block')) {
            this.textures.addSpriteSheet('knight_block', knightBlockImg, {
              frameWidth: S.KNIGHT_BLOCK_FRAME_W,
              frameHeight: S.KNIGHT_BLOCK_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-block-start')) {
            this.anims.create({
              key: 'knight-block-start',
              frames: [
                { key: 'knight_block', frame: 0 },
                { key: 'knight_block', frame: 1 },
                { key: 'knight_block', frame: 3 },
              ],
              frameRate: 18,
              repeat: 0,
            });
          }
          if (!this.anims.exists('knight-block-impact')) {
            this.anims.create({
              key: 'knight-block-impact',
              frames: [{ key: 'knight_block', frame: 3 }],
              frameRate: 16,
              repeat: 0,
            });
          }
          attachKnightBlockSprite();
        };
        knightBlockImg.src = S.KNIGHT_BLOCK_SHEET_DATA_URI;
      }

      // Sprite sheet dash Knight (5 frame 96x100, hadap default kanan, frame balik badan dibuang)
      this.knightDashSprite = null;
      const attachKnightDashSprite = () => {
        if (this.knightDashSprite || !this.textures.exists('knight_dash')) return;
        this.knightDashSprite = this.add.sprite(this.player.x, this.player.y, 'knight_dash', 0);
        this.knightDashSprite.setOrigin(0.5, 1);
        this.knightDashSprite.setScale(S.KNIGHT_BASE_SCALE);
        this.knightDashSprite.setDepth(4);
        this.knightDashSprite.setFlipX(this.facing === -1); // Default menghadap kanan -> flip saat kiri
        this.knightDashSprite.setVisible(false);
        this.knightDashSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'knight-dash' && this.isDashing) {
            this.finishDash();
          }
        });
      };
      if (this.textures.exists('knight_dash')) {
        attachKnightDashSprite();
      } else {
        const knightDashImg = new Image();
        knightDashImg.onload = () => {
          if (!this.textures.exists('knight_dash')) {
            this.textures.addSpriteSheet('knight_dash', knightDashImg, {
              frameWidth: S.KNIGHT_DASH_FRAME_W,
              frameHeight: S.KNIGHT_DASH_FRAME_H,
            });
          }
          if (!this.anims.exists('knight-dash')) {
            this.anims.create({
              key: 'knight-dash',
              frames: this.anims.generateFrameNumbers('knight_dash', { start: 0, end: 4 }),
              frameRate: 15,
              repeat: 0,
            });
          }
          attachKnightDashSprite();
        };
        knightDashImg.src = S.KNIGHT_DASH_SHEET_DATA_URI;
      }

      // Monster musuh (26 frame: 0-4=idle, 5-10=walk, 11-16=attack, 17-19=hurt, 20-25=death; hadap default kanan)
      this.monsterState = 'idle';
      this.monsterHp = C.MONSTER_BASE_HP;
      this.monsterMaxHp = C.MONSTER_BASE_HP;
      this.monsterFacing = -1;
      this.monsterAttackCooldown = 0;
      this.monsterAttackDealt = false;
      this.monsterHurtCooldown = 0;
      this.monsterDeathTimer = 0;
      this.monsterRespawnTimer = 0;
      this.monsterFlashTimer = 0;
      this.playerInvulnTimer = 0;
      this.teleportInvulnTimer = 0;
      this._lastBlinkSprite = null;
      this.monsterShadow = this.add.image(0, C.GROUND_Y + 1, 'monster_ground_shadow').setScale(0.76, 0.62).setAlpha(0.85).setDepth(3).setVisible(false);
      this.monsterDarkAura = null;
      this.monsterHpBg = this.add.rectangle(0, 0, 32, 4, 0x090b12, 0.85).setDepth(10).setVisible(false);
      this.monsterHpFill = this.add.rectangle(0, 0, 30, 2, 0x4ade80, 1).setOrigin(0, 0.5).setDepth(11).setVisible(false);
      this.monsterSprite = null;
      const buildMonsterDarkAuraTexture = (img) => {
        if (this.textures.exists('monster_dark_aura') || !img) return;
        const fw = S.MONSTER_FRAME_W;
        const fh = S.MONSTER_FRAME_H;
        const frames = Math.max(1, Math.floor(img.width / fw));

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = fw;
        maskCanvas.height = fh;
        const mctx = maskCanvas.getContext('2d');

        const auraCanvas = document.createElement('canvas');
        auraCanvas.width = fw * frames;
        auraCanvas.height = fh;
        const actx = auraCanvas.getContext('2d');

        for (let i = 0; i < frames; i += 1) {
          mctx.globalCompositeOperation = 'source-over';
          mctx.clearRect(0, 0, fw, fh);
          mctx.drawImage(img, i * fw, 0, fw, fh, 0, 0, fw, fh);
          mctx.globalCompositeOperation = 'source-in';
          mctx.fillStyle = '#06030d';
          mctx.fillRect(0, 0, fw, fh);

          actx.save();
          actx.beginPath();
          actx.rect(i * fw, 0, fw, fh);
          actx.clip();
          actx.shadowColor = 'rgba(6, 2, 16, 0.85)';
          actx.shadowBlur = 5;
          actx.shadowOffsetX = 1000;
          actx.shadowOffsetY = 0;
          actx.drawImage(maskCanvas, i * fw - 1000, 0);
          actx.shadowColor = 'rgba(14, 5, 28, 0.45)';
          actx.shadowBlur = 10;
          actx.drawImage(maskCanvas, i * fw - 1000, 0);
          actx.restore();
        }

        this.textures.addSpriteSheet('monster_dark_aura', auraCanvas, {
          frameWidth: fw,
          frameHeight: fh,
        });
      };
      const attachMonsterSprite = () => {
        if (this.monsterSprite || !this.textures.exists('monster')) return;
        buildMonsterDarkAuraTexture(this.textures.get('monster').getSourceImage());
        if (this.textures.exists('monster_dark_aura')) {
          this.monsterDarkAura = this.add.sprite(this.worldWidth - 60, C.GROUND_Y, 'monster_dark_aura', 0);
          this.monsterDarkAura.setOrigin(0.5, 1);
          this.monsterDarkAura.setScale(S.MONSTER_BASE_SCALE);
          this.monsterDarkAura.setDepth(3.92);
          this.monsterDarkAura.setFlipX(true);
          this.monsterDarkAura.setAlpha(0.56);
          this.monsterDarkAura.setVisible(false);
        }
        this.monsterSprite = this.add.sprite(this.worldWidth - 60, C.GROUND_Y, 'monster', 0);
        this.monsterSprite.setOrigin(0.5, 1);
        this.monsterSprite.setScale(S.MONSTER_BASE_SCALE);
        this.monsterSprite.setDepth(4);
        this.monsterSprite.setFlipX(true); // Default menghadap kanan -> flip saat datang dari kanan
        this.monsterSprite.setVisible(false);
        this.monsterSprite.on('animationcomplete', (anim) => {
          if (anim.key === 'monster-attack' && this.monsterState === 'attack') {
            this.monsterState = 'walk';
            this.monsterAttackCooldown = 0.65;
            this.monsterAttackDealt = false;
          } else if (anim.key === 'monster-hurt' && this.monsterState === 'hurt') {
            this.monsterState = 'walk';
          } else if (anim.key === 'monster-death' && this.monsterState === 'death') {
            this.monsterDeathTimer = 0.65;
          }
        });
        if (this.isPlaying && !this.monsterSprite.visible) {
          this.spawnMonster();
        }
      };
      if (this.textures.exists('monster')) {
        attachMonsterSprite();
      } else {
        const monsterImg = new Image();
        monsterImg.onload = () => {
          if (!this.textures.exists('monster')) {
            this.textures.addSpriteSheet('monster', monsterImg, {
              frameWidth: S.MONSTER_FRAME_W,
              frameHeight: S.MONSTER_FRAME_H,
            });
          }
          if (!this.anims.exists('monster-idle')) {
            this.anims.create({
              key: 'monster-idle',
              frames: this.anims.generateFrameNumbers('monster', { start: 0, end: 4 }),
              frameRate: 8,
              repeat: -1,
            });
          }
          if (!this.anims.exists('monster-walk')) {
            this.anims.create({
              key: 'monster-walk',
              frames: this.anims.generateFrameNumbers('monster', { start: 5, end: 10 }),
              frameRate: 10,
              repeat: -1,
            });
          }
          if (!this.anims.exists('monster-attack')) {
            this.anims.create({
              key: 'monster-attack',
              frames: this.anims.generateFrameNumbers('monster', { start: 11, end: 16 }),
              frameRate: 12,
              repeat: 0,
            });
          }
          if (!this.anims.exists('monster-hurt')) {
            this.anims.create({
              key: 'monster-hurt',
              frames: this.anims.generateFrameNumbers('monster', { start: 17, end: 19 }),
              frameRate: 14,
              repeat: 0,
            });
          }
          if (!this.anims.exists('monster-death')) {
            this.anims.create({
              key: 'monster-death',
              frames: this.anims.generateFrameNumbers('monster', { start: 20, end: 25 }),
              frameRate: 8,
              repeat: 0,
            });
          }
          attachMonsterSprite();
        };
        monsterImg.src = S.MONSTER_SHEET_DATA_URI;
      }

      // Pengendara motor yang menyalip player setelah berjalan ~50m (6 frame, hadap default kanan)
      this.motorcycleShadow = this.add
        .image(0, C.GROUND_Y + 1, 'player_ground_shadow')
        .setScale(42 / 48, 0.54)
        .setAlpha(0.8)
        .setDepth(3)
        .setVisible(false);
      this.motorcycleWheelOverlay = this.add.graphics().setDepth(4.02).setVisible(false);
      if (!this.textures.exists('exhaust_smoke_puff')) {
        const ec = document.createElement('canvas');
        ec.width = 18;
        ec.height = 18;
        const ectx = ec.getContext('2d');
        // Bentuk awan asap tipis organik (4 lobus lembut tidak simetris) agar tidak tampak seperti titik bulat
        const lobes = [
          { x: 9.0, y: 9.0, r: 7.0, a: 0.52 },
          { x: 6.4, y: 8.1, r: 5.0, a: 0.42 },
          { x: 11.7, y: 9.6, r: 4.8, a: 0.38 },
          { x: 8.6, y: 11.5, r: 4.4, a: 0.34 },
        ];
        for (let i = 0; i < lobes.length; i += 1) {
          const l = lobes[i];
          const lg = ectx.createRadialGradient(l.x, l.y, 0.4, l.x, l.y, l.r);
          lg.addColorStop(0, `rgba(220, 226, 236, ${l.a})`);
          lg.addColorStop(0.55, `rgba(196, 204, 218, ${l.a * 0.48})`);
          lg.addColorStop(1, 'rgba(182, 190, 204, 0)');
          ectx.fillStyle = lg;
          ectx.fillRect(0, 0, 18, 18);
        }
        this.textures.addCanvas('exhaust_smoke_puff', ec);
      }
      this.motorcycleExhaustEmitter = this.add.particles(0, 0, 'exhaust_smoke_puff', {
        lifespan: {
          onEmit: () =>
            this.motorcycleExhaustSpeedRatio > 0.12
              ? Phaser.Math.FloatBetween(420, 680)
              : Phaser.Math.FloatBetween(620, 960),
        },
        speedX: {
          onEmit: () =>
            -this.motorcycleDir *
            (14 + 22 * this.motorcycleExhaustSpeedRatio + Phaser.Math.FloatBetween(-3, 7)),
        },
        speedY: {
          onEmit: () =>
            this.motorcycleExhaustSpeedRatio > 0.12
              ? Phaser.Math.FloatBetween(-8, -2)
              : Phaser.Math.FloatBetween(-16, -8),
        },
        accelerationY: -8,
        scale: { start: 0.15, end: 0.72, ease: 'Quad.easeOut' },
        alpha: { start: 0.24, end: 0, ease: 'Cubic.easeOut' },
        tint: [0xd8dfe8, 0xc4ccd9, 0xe2e7f0],
        rotate: { min: 0, max: 360 },
        emitting: false,
      });
      this.motorcycleExhaustEmitter.setDepth(4.0003);
      const attachMotorcycleSprite = () => {
        if (this.motorcycleSprite || !this.textures.exists('motorcycle_sheet')) return;
        this.motorcycleSprite = this.add.sprite(0, C.GROUND_Y, 'motorcycle_sheet', 0);
        this.motorcycleSprite.setOrigin(0.5, 1);
        this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
        this.motorcycleSprite.setDepth(4);
        this.motorcycleSprite.setVisible(false);
      };
      if (this.textures.exists('motorcycle_sheet')) {
        attachMotorcycleSprite();
      } else if (S.MOTORCYCLE_SHEET_DATA_URI) {
        const motoImg = new Image();
        motoImg.onload = () => {
          if (!this.textures.exists('motorcycle_sheet')) {
            this.textures.addSpriteSheet('motorcycle_sheet', motoImg, {
              frameWidth: S.MOTORCYCLE_FRAME_W,
              frameHeight: S.MOTORCYCLE_FRAME_H,
            });
          }
          if (!this.anims.exists('motorcycle-ride')) {
            this.anims.create({
              key: 'motorcycle-ride',
              frames: this.anims.generateFrameNumbers('motorcycle_sheet', { start: 0, end: 5 }),
              frameRate: 20,
              repeat: -1,
            });
          }
          attachMotorcycleSprite();
        };
        motoImg.src = S.MOTORCYCLE_SHEET_DATA_URI;
      }
      if (!this.textures.exists('motorcycle_stop_sheet') && S.MOTORCYCLE_STOP_SHEET_DATA_URI) {
        const motoStopImg = new Image();
        motoStopImg.onload = () => {
          if (!this.textures.exists('motorcycle_stop_sheet')) {
            this.textures.addSpriteSheet('motorcycle_stop_sheet', motoStopImg, {
              frameWidth: S.MOTORCYCLE_STOP_FRAME_W,
              frameHeight: S.MOTORCYCLE_STOP_FRAME_H,
            });
          }
        };
        motoStopImg.src = S.MOTORCYCLE_STOP_SHEET_DATA_URI;
      }
      if (!this.textures.exists('motorcycle_depart_sheet') && S.MOTORCYCLE_DEPART_SHEET_DATA_URI) {
        const motoDepartImg = new Image();
        motoDepartImg.onload = () => {
          if (!this.textures.exists('motorcycle_depart_sheet')) {
            this.textures.addSpriteSheet('motorcycle_depart_sheet', motoDepartImg, {
              frameWidth: S.MOTORCYCLE_DEPART_FRAME_W,
              frameHeight: S.MOTORCYCLE_DEPART_FRAME_H,
            });
          }
        };
        motoDepartImg.src = S.MOTORCYCLE_DEPART_SHEET_DATA_URI;
      }

      // Begal bersenjata celurit yang menghadang pengendara motor (6 frame, hadap default kiri, animasi bernafas)
      this.begalShadow = this.add
        .image(0, C.GROUND_Y + 1, 'player_ground_shadow')
        .setScale(24 / 48, 0.5)
        .setAlpha(0.8)
        .setDepth(3)
        .setVisible(false);
      const attachBegalSprite = () => {
        if (this.begalSprite || !this.textures.exists('begal_sheet')) return;
        this.begalSprite = this.add.sprite(0, C.GROUND_Y, 'begal_sheet', 0);
        this.begalSprite.setOrigin(0.5, 1);
        this.begalSprite.setScale(S.BEGAL_SCALE);
        this.begalSprite.setDepth(4);
        this.begalSprite.setVisible(false);
      };
      if (this.textures.exists('begal_sheet')) {
        attachBegalSprite();
      } else if (S.BEGAL_SHEET_DATA_URI) {
        const begalImg = new Image();
        begalImg.onload = () => {
          if (!this.textures.exists('begal_sheet')) {
            this.textures.addSpriteSheet('begal_sheet', begalImg, {
              frameWidth: S.BEGAL_FRAME_W,
              frameHeight: S.BEGAL_FRAME_H,
            });
          }
          if (!this.anims.exists('begal-idle')) {
            this.anims.create({
              key: 'begal-idle',
              frames: this.anims.generateFrameNumbers('begal_sheet', { start: 0, end: 5 }),
              frameRate: 7,
              repeat: -1,
            });
          }
          attachBegalSprite();
        };
        begalImg.src = S.BEGAL_SHEET_DATA_URI;
      }

      // Animasi jalan & serang khusus begal celurit (semua dinormalisasi hadap kiri, anchor kaki y=149)
      if (S.BEGAL_CELURIT_WALK_SHEET_DATA_URI && !this.textures.exists('begal_celurit_walk')) {
        const begalWalkImg = new Image();
        begalWalkImg.onload = () => {
          if (!this.textures.exists('begal_celurit_walk')) {
            this.textures.addSpriteSheet('begal_celurit_walk', begalWalkImg, {
              frameWidth: S.BEGAL_CELURIT_WALK_FRAME_W,
              frameHeight: S.BEGAL_CELURIT_WALK_FRAME_H,
            });
          }
          if (!this.anims.exists('begal-celurit-walk')) {
            this.anims.create({
              key: 'begal-celurit-walk',
              frames: this.anims.generateFrameNumbers('begal_celurit_walk', { start: 0, end: 5 }),
              frameRate: 10,
              repeat: -1,
            });
          }
        };
        begalWalkImg.src = S.BEGAL_CELURIT_WALK_SHEET_DATA_URI;
      }

      if (S.BEGAL_CELURIT_ATTACK_SHEET_DATA_URI && !this.textures.exists('begal_celurit_attack')) {
        const begalAtkImg = new Image();
        begalAtkImg.onload = () => {
          if (!this.textures.exists('begal_celurit_attack')) {
            this.textures.addSpriteSheet('begal_celurit_attack', begalAtkImg, {
              frameWidth: S.BEGAL_CELURIT_ATTACK_FRAME_W,
              frameHeight: S.BEGAL_CELURIT_ATTACK_FRAME_H,
            });
          }
          if (!this.anims.exists('begal-celurit-attack-windup')) {
            this.anims.create({
              key: 'begal-celurit-attack-windup',
              frames: this.anims.generateFrameNumbers('begal_celurit_attack', { start: 0, end: 2 }),
              frameRate: 20,
              repeat: 0,
            });
          }
          if (!this.anims.exists('begal-celurit-attack-strike')) {
            this.anims.create({
              key: 'begal-celurit-attack-strike',
              frames: this.anims.generateFrameNumbers('begal_celurit_attack', { start: 3, end: 5 }),
              frameRate: 25,
              repeat: 0,
            });
          }
          if (!this.anims.exists('begal-celurit-attack-recover')) {
            this.anims.create({
              key: 'begal-celurit-attack-recover',
              frames: this.anims.generateFrameNumbers('begal_celurit_attack', { start: 6, end: 7 }),
              frameRate: 14,
              repeat: 0,
            });
          }
        };
        begalAtkImg.src = S.BEGAL_CELURIT_ATTACK_SHEET_DATA_URI;
      }

      // 2 teman begal di sekitar ban terbakar (golok masker & pentung paku, hadap default kiri)
      const createBegalCompanion = (propPrefix, texKey, animKey, frameW, frameH, scale, dataUri) => {
        this[`${propPrefix}Shadow`] = this.add
          .image(0, C.GROUND_Y + 1, 'player_ground_shadow')
          .setScale(24 / 48, 0.5)
          .setAlpha(0.8)
          .setDepth(3)
          .setVisible(false);
        const attach = () => {
          if (this[`${propPrefix}Sprite`] || !this.textures.exists(texKey)) return;
          const sp = this.add.sprite(0, C.GROUND_Y, texKey, 0);
          sp.setOrigin(0.5, 1);
          sp.setScale(scale);
          sp.setDepth(4);
          sp.setVisible(false);
          this[`${propPrefix}Sprite`] = sp;
        };
        if (this.textures.exists(texKey)) {
          attach();
        } else if (dataUri) {
          const img = new Image();
          img.onload = () => {
            if (!this.textures.exists(texKey)) {
              this.textures.addSpriteSheet(texKey, img, {
                frameWidth: frameW,
                frameHeight: frameH,
              });
            }
            if (!this.anims.exists(animKey)) {
              const frames =
                animKey === 'begal-bat-idle'
                  ? [{ key: texKey, frame: 0 }, { key: texKey, frame: 1 }]
                  : this.anims.generateFrameNumbers(texKey, { start: 0, end: 5 });
              this.anims.create({
                key: animKey,
                frames,
                frameRate: animKey === 'begal-bat-idle' ? 3 : 7,
                repeat: -1,
              });
            }
            attach();
          };
          img.src = dataUri;
        }
      };
      createBegalCompanion(
        'begalGolok',
        'begal_golok_sheet',
        'begal-golok-idle',
        S.BEGAL_GOLOK_FRAME_W,
        S.BEGAL_GOLOK_FRAME_H,
        S.BEGAL_GOLOK_SCALE,
        S.BEGAL_GOLOK_SHEET_DATA_URI,
      );
      createBegalCompanion(
        'begalBat',
        'begal_bat_sheet',
        'begal-bat-idle',
        S.BEGAL_BAT_FRAME_W,
        S.BEGAL_BAT_FRAME_H,
        S.BEGAL_BAT_SCALE,
        S.BEGAL_BAT_SHEET_DATA_URI,
      );

      // Animasi jalan & serang khusus begal golok & bat (dinormalisasi hadap kiri)
      const loadBegalActionSheets = (prefix, walkKey, walkUri, walkW, walkH, walkEnd, atkKey, atkUri, atkW, atkH) => {
        if (walkUri && !this.textures.exists(walkKey)) {
          const wImg = new Image();
          wImg.onload = () => {
            if (!this.textures.exists(walkKey)) {
              this.textures.addSpriteSheet(walkKey, wImg, { frameWidth: walkW, frameHeight: walkH });
            }
            const walkAnim = `${prefix}-walk`;
            if (!this.anims.exists(walkAnim)) {
              this.anims.create({
                key: walkAnim,
                frames: this.anims.generateFrameNumbers(walkKey, { start: 0, end: walkEnd }),
                frameRate: 9,
                repeat: -1,
              });
            }
          };
          wImg.src = walkUri;
        }
        if (atkUri && !this.textures.exists(atkKey)) {
          const aImg = new Image();
          aImg.onload = () => {
            if (!this.textures.exists(atkKey)) {
              this.textures.addSpriteSheet(atkKey, aImg, { frameWidth: atkW, frameHeight: atkH });
            }
            const phases = [
              ['windup', 0, 2, 20],
              ['strike', 3, 5, 25],
              ['recover', 6, 7, 14],
            ];
            for (let i = 0; i < phases.length; i += 1) {
              const [phaseName, start, end, frameRate] = phases[i];
              const animKey = `${prefix}-attack-${phaseName}`;
              if (!this.anims.exists(animKey)) {
                this.anims.create({
                  key: animKey,
                  frames: this.anims.generateFrameNumbers(atkKey, { start, end }),
                  frameRate,
                  repeat: 0,
                });
              }
            }
          };
          aImg.src = atkUri;
        }
      };
      loadBegalActionSheets(
        'begal-golok',
        'begal_golok_walk',
        S.BEGAL_GOLOK_WALK_SHEET_DATA_URI,
        S.BEGAL_GOLOK_WALK_FRAME_W,
        S.BEGAL_GOLOK_WALK_FRAME_H,
        4,
        'begal_golok_attack',
        S.BEGAL_GOLOK_ATTACK_SHEET_DATA_URI,
        S.BEGAL_GOLOK_ATTACK_FRAME_W,
        S.BEGAL_GOLOK_ATTACK_FRAME_H,
      );
      loadBegalActionSheets(
        'begal-bat',
        'begal_bat_walk',
        S.BEGAL_BAT_WALK_SHEET_DATA_URI,
        S.BEGAL_BAT_WALK_FRAME_W,
        S.BEGAL_BAT_WALK_FRAME_H,
        4,
        'begal_bat_attack',
        S.BEGAL_BAT_ATTACK_SHEET_DATA_URI,
        S.BEGAL_BAT_ATTACK_FRAME_W,
        S.BEGAL_BAT_ATTACK_FRAME_H,
      );

      // Animasi kalah begal celurit, golok & bat (6 frame, hadap default kiri, berhenti di frame KO terakhir)
      const loadBegalDeathSheet = (animKey, texKey, dataUri, frameW, frameH) => {
        if (!dataUri || this.textures.exists(texKey)) return;
        const dImg = new Image();
        dImg.onload = () => {
          if (!this.textures.exists(texKey)) {
            this.textures.addSpriteSheet(texKey, dImg, { frameWidth: frameW, frameHeight: frameH });
          }
          if (!this.anims.exists(animKey)) {
            this.anims.create({
              key: animKey,
              frames: this.anims.generateFrameNumbers(texKey, { start: 0, end: 5 }),
              frameRate: 10,
              repeat: 0,
            });
          }
        };
        dImg.src = dataUri;
      };
      loadBegalDeathSheet(
        'begal-celurit-death',
        'begal_celurit_death',
        S.BEGAL_CELURIT_DEATH_SHEET_DATA_URI,
        S.BEGAL_CELURIT_DEATH_FRAME_W,
        S.BEGAL_CELURIT_DEATH_FRAME_H,
      );
      loadBegalDeathSheet(
        'begal-golok-death',
        'begal_golok_death',
        S.BEGAL_GOLOK_DEATH_SHEET_DATA_URI,
        S.BEGAL_GOLOK_DEATH_FRAME_W,
        S.BEGAL_GOLOK_DEATH_FRAME_H,
      );
      loadBegalDeathSheet(
        'begal-bat-death',
        'begal_bat_death',
        S.BEGAL_BAT_DEATH_SHEET_DATA_URI,
        S.BEGAL_BAT_DEATH_FRAME_W,
        S.BEGAL_BAT_DEATH_FRAME_H,
      );

      // Animasi knockback perfect parry & hurt flinch begal (ekstrak frame [0,1,4,5] dari sheet 8 frame 168x152)
      const loadBegalKnockbackSheet = (animKey, texKey, dataUri, frameW, frameH, hurtKey) => {
        const registerAnims = () => {
          if (!this.anims.exists(animKey)) {
            this.anims.create({
              key: animKey,
              frames: this.anims.generateFrameNumbers(texKey, { start: 0, end: 7 }),
              frameRate: 8,
              repeat: 0,
            });
          }
          if (hurtKey && !this.anims.exists(hurtKey)) {
            this.anims.create({
              key: hurtKey,
              frames: this.anims.generateFrameNumbers(texKey, { frames: [0, 1, 4, 5] }),
              frameRate: 14,
              repeat: 0,
            });
          }
        };
        if (this.textures.exists(texKey)) {
          registerAnims();
          return;
        }
        if (!dataUri) return;
        const kbImg = new Image();
        kbImg.onload = () => {
          if (!this.textures.exists(texKey)) {
            this.textures.addSpriteSheet(texKey, kbImg, { frameWidth: frameW, frameHeight: frameH });
          }
          registerAnims();
        };
        kbImg.src = dataUri;
      };
      loadBegalKnockbackSheet(
        'begal-celurit-knockback',
        'begal_celurit_knockback',
        S.BEGAL_CELURIT_KNOCKBACK_SHEET_DATA_URI,
        S.BEGAL_CELURIT_KNOCKBACK_FRAME_W,
        S.BEGAL_CELURIT_KNOCKBACK_FRAME_H,
        'begal-celurit-hurt',
      );
      loadBegalKnockbackSheet(
        'begal-golok-knockback',
        'begal_golok_knockback',
        S.BEGAL_GOLOK_KNOCKBACK_SHEET_DATA_URI,
        S.BEGAL_GOLOK_KNOCKBACK_FRAME_W,
        S.BEGAL_GOLOK_KNOCKBACK_FRAME_H,
        'begal-golok-hurt',
      );
      loadBegalKnockbackSheet(
        'begal-bat-knockback',
        'begal_bat_knockback',
        S.BEGAL_BAT_KNOCKBACK_SHEET_DATA_URI,
        S.BEGAL_BAT_KNOCKBACK_FRAME_W,
        S.BEGAL_BAT_KNOCKBACK_FRAME_H,
        'begal-bat-hurt',
      );

      // Ban terbakar penutup jalan di belakang begal (12 frame api murni) + asap naik natural, bara & glow api
      if (!this.textures.exists('tire_smoke_puff')) {
        const sc = document.createElement('canvas');
        sc.width = 28;
        sc.height = 28;
        const sctx = sc.getContext('2d');
        const grad = sctx.createRadialGradient(14, 14, 2, 14, 14, 13.5);
        grad.addColorStop(0, 'rgba(138, 134, 142, 0.98)');
        grad.addColorStop(0.5, 'rgba(104, 100, 108, 0.85)');
        grad.addColorStop(0.82, 'rgba(76, 72, 80, 0.46)');
        grad.addColorStop(1, 'rgba(68, 64, 72, 0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 28, 28);
        this.textures.addCanvas('tire_smoke_puff', sc);
      }
      if (!this.textures.exists('tire_fire_glow')) {
        const gc = document.createElement('canvas');
        gc.width = 96;
        gc.height = 96;
        const gctx = gc.getContext('2d');
        const ggrad = gctx.createRadialGradient(48, 48, 4, 48, 48, 46);
        ggrad.addColorStop(0, 'rgba(255, 195, 78, 0.85)');
        ggrad.addColorStop(0.32, 'rgba(255, 118, 24, 0.5)');
        ggrad.addColorStop(0.68, 'rgba(215, 52, 12, 0.18)');
        ggrad.addColorStop(1, 'rgba(180, 30, 0, 0)');
        gctx.fillStyle = ggrad;
        gctx.fillRect(0, 0, 96, 96);
        this.textures.addCanvas('tire_fire_glow', gc);
      }
      this.tireGroundGlow = this.add
        .image(0, C.GROUND_Y, 'tire_fire_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(1.0, 0.3)
        .setAlpha(0.44)
        .setDepth(3.15)
        .setVisible(false);
      this.tireFlameGlow = this.add
        .image(0, C.GROUND_Y - 18, 'tire_fire_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.66, 0.66)
        .setAlpha(0.36)
        .setDepth(4.15)
        .setVisible(false);
      this.tireSmokeWispEmitter = this.add.particles(0, 0, 'tire_smoke_puff', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-14, -6, 28, 10) },
        lifespan: { min: 2000, max: 2800 },
        speedY: { min: -40, max: -22 },
        accelerationY: -4,
        speedX: { min: -10, max: 14 },
        scale: { start: 0.78, end: 2.9 },
        alpha: { start: 0.56, end: 0, ease: 'Quad.easeOut' },
        tint: [0x9c98a2, 0xb0acb6, 0x807c86],
        rotate: { min: -40, max: 40 },
        frequency: 145,
        quantity: 1,
        emitting: false,
      });
      this.tireSmokeWispEmitter.setDepth(3.8);
      this.tireSmokeEmitter = this.add.particles(0, 0, 'tire_smoke_puff', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-10, -4, 20, 7) },
        lifespan: { min: 1500, max: 2200 },
        speedY: { min: -46, max: -24 },
        accelerationY: -7,
        speedX: { min: -6, max: 11 },
        scale: { start: 0.58, end: 2.5 },
        alpha: { start: 0.9, end: 0, ease: 'Quad.easeOut' },
        tint: [0x78727c, 0x625c66, 0x8d8690],
        rotate: { min: -30, max: 30 },
        frequency: 92,
        quantity: 1,
        emitting: false,
      });
      this.tireSmokeEmitter.setDepth(3.85);
      this.tireEmberEmitter = this.add.particles(0, 0, 'pixel', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-11, -6, 22, 8) },
        lifespan: { min: 480, max: 980 },
        speedY: { min: -60, max: -30 },
        speedX: { min: -14, max: 14 },
        scale: { start: 0.9, end: 0.2 },
        alpha: { start: 0.95, end: 0 },
        tint: [0xfff08a, 0xffaa2b, 0xff6b1a],
        blendMode: 'ADD',
        frequency: 130,
        quantity: 1,
        emitting: false,
      });
      this.tireEmberEmitter.setDepth(4.2);
      const attachBurningTireSprite = () => {
        if (this.burningTireSprite || !this.textures.exists('burning_tire_sheet')) return;
        this.burningTireSprite = this.add.sprite(0, C.GROUND_Y, 'burning_tire_sheet', 0);
        this.burningTireSprite.setOrigin(0.5, 1);
        this.burningTireSprite.setScale(S.BURNING_TIRE_SCALE);
        this.burningTireSprite.setDepth(4);
        this.burningTireSprite.setVisible(false);
      };
      if (this.textures.exists('burning_tire_sheet')) {
        attachBurningTireSprite();
      } else if (S.BURNING_TIRE_SHEET_DATA_URI) {
        const tireImg = new Image();
        tireImg.onload = () => {
          if (!this.textures.exists('burning_tire_sheet')) {
            this.textures.addSpriteSheet('burning_tire_sheet', tireImg, {
              frameWidth: S.BURNING_TIRE_FRAME_W,
              frameHeight: S.BURNING_TIRE_FRAME_H,
            });
          }
          if (!this.anims.exists('burning-tire-burn')) {
            this.anims.create({
              key: 'burning-tire-burn',
              frames: [0, 3, 6, 2, 8, 5, 11, 1, 9, 4, 7, 10].map((frame) => ({
                key: 'burning_tire_sheet',
                frame,
              })),
              frameRate: 11,
              repeat: -1,
            });
          }
          attachBurningTireSprite();
        };
        tireImg.src = S.BURNING_TIRE_SHEET_DATA_URI;
      }

      // Penjaga gerobak di samping Warung Kelontong pada area kompleks (10 frame, idle = frame 0)
      const vendorDepthOffset = (C.KOMPLEKS_VENDOR_Y - C.ROAD_MIN_Y) * 0.01;
      this.vendorShadow = this.add
        .image(C.KOMPLEKS_VENDOR_X, C.KOMPLEKS_VENDOR_Y + 0.5, 'player_ground_shadow')
        .setScale(26 / 48, 0.44)
        .setAlpha(0.78)
        .setDepth(3 + vendorDepthOffset)
        .setVisible(Boolean(this.inKompleks));
      const attachVendorSprite = () => {
        if (this.vendorSprite || !this.textures.exists('gerobak_vendor_sheet')) return;
        this.vendorSprite = this.add.sprite(
          C.KOMPLEKS_VENDOR_X,
          C.KOMPLEKS_VENDOR_Y,
          'gerobak_vendor_sheet',
          0,
        );
        this.vendorSprite.setOrigin(0.5, 1);
        this.vendorSprite.setScale(S.GEROBAK_VENDOR_SCALE);
        this.vendorSprite.setFlipX(true); // Default menghadap kanan -> flip menghadap kiri (ke arah player)
        this.vendorSprite.setDepth(4 + vendorDepthOffset);
        this.vendorSprite.setVisible(Boolean(this.inKompleks));
      };
      if (this.textures.exists('gerobak_vendor_sheet')) {
        attachVendorSprite();
      } else if (S.GEROBAK_VENDOR_SHEET_DATA_URI) {
        const vendorImg = new Image();
        vendorImg.onload = () => {
          if (!this.textures.exists('gerobak_vendor_sheet')) {
            this.textures.addSpriteSheet('gerobak_vendor_sheet', vendorImg, {
              frameWidth: S.GEROBAK_VENDOR_FRAME_W,
              frameHeight: S.GEROBAK_VENDOR_FRAME_H,
            });
          }
          if (!this.anims.exists('vendor-greet')) {
            this.anims.create({
              key: 'vendor-greet',
              frames: this.anims.generateFrameNumbers('gerobak_vendor_sheet', {
                start: 0,
                end: 9,
              }),
              frameRate: 16,
              repeat: 0,
            });
          }
          attachVendorSprite();
        };
        vendorImg.src = S.GEROBAK_VENDOR_SHEET_DATA_URI;
      }

      // Udin duduk makan bakso di bangku kayu panjang depan Warung Kelontong (14 frame, hadap default kanan)
      const baksoCustDepthOffset = (C.KOMPLEKS_BAKSO_CUSTOMER_Y - C.ROAD_MIN_Y) * 0.01;
      this.baksoCustomerShadow = this.add
        .image(C.KOMPLEKS_BAKSO_CUSTOMER_X, C.KOMPLEKS_BAKSO_CUSTOMER_Y + 0.2, 'player_ground_shadow')
        .setScale(24 / 48, 0.36)
        .setAlpha(0.65)
        .setDepth(3 + baksoCustDepthOffset)
        .setVisible(Boolean(this.inKompleks));
      const attachBaksoCustomerSprite = () => {
        if (this.baksoCustomerSprite || !this.textures.exists('bakso_customer_sheet')) return;
        this.baksoCustomerSprite = this.add.sprite(
          C.KOMPLEKS_BAKSO_CUSTOMER_X,
          C.KOMPLEKS_BAKSO_CUSTOMER_Y,
          'bakso_customer_sheet',
          0,
        );
        this.baksoCustomerSprite.setOrigin(0.5, 1);
        this.baksoCustomerSprite.setScale(S.BAKSO_CUSTOMER_SCALE);
        this.baksoCustomerSprite.setDepth(4 + baksoCustDepthOffset);
        this.baksoCustomerSprite.setVisible(Boolean(this.inKompleks));
      };
      if (this.textures.exists('bakso_customer_sheet')) {
        attachBaksoCustomerSprite();
      } else if (S.BAKSO_CUSTOMER_SHEET_DATA_URI) {
        const baksoCustImg = new Image();
        baksoCustImg.onload = () => {
          if (!this.textures.exists('bakso_customer_sheet')) {
            this.textures.addSpriteSheet('bakso_customer_sheet', baksoCustImg, {
              frameWidth: S.BAKSO_CUSTOMER_FRAME_W,
              frameHeight: S.BAKSO_CUSTOMER_FRAME_H,
            });
          }
          attachBaksoCustomerSprite();
        };
        baksoCustImg.src = S.BAKSO_CUSTOMER_SHEET_DATA_URI;
      }

      // Uap panas lembut mengepul dari mangkok bakso Udin
      if (!this.textures.exists('bakso_steam_puff')) {
        const sc = document.createElement('canvas');
        sc.width = 20;
        sc.height = 20;
        const sctx = sc.getContext('2d');
        const lobes = [
          [10, 10.5, 7.2, 0.72],
          [7.4, 8.6, 5.0, 0.48],
          [12.8, 7.8, 5.2, 0.46],
        ];
        for (const [lx, ly, lr, la] of lobes) {
          const grad = sctx.createRadialGradient(lx, ly, 0.5, lx, ly, lr);
          grad.addColorStop(0, `rgba(255, 253, 246, ${la})`);
          grad.addColorStop(0.52, `rgba(246, 241, 230, ${la * 0.6})`);
          grad.addColorStop(1, 'rgba(242, 236, 224, 0)');
          sctx.fillStyle = grad;
          sctx.fillRect(0, 0, 20, 20);
        }
        this.textures.addCanvas('bakso_steam_puff', sc);
      }
      const baksoBowlX = C.KOMPLEKS_BAKSO_CUSTOMER_X + 12 * S.BAKSO_CUSTOMER_SCALE;
      const baksoBowlY = C.KOMPLEKS_BAKSO_CUSTOMER_Y - 66 * S.BAKSO_CUSTOMER_SCALE;
      this.baksoSteamEmitter = this.add.particles(baksoBowlX, baksoBowlY, 'bakso_steam_puff', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-2.2, -0.6, 4.4, 1.2) },
        lifespan: { min: 2100, max: 2950 },
        speedY: { min: -5.4, max: -3.4 },
        accelerationY: -0.65,
        speedX: { min: -0.45, max: 1.2 },
        scale: { start: 0.14, end: 0.36, ease: 'Sine.easeOut' },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => (t < 0.22 ? (t / 0.22) * 0.52 : (1 - (t - 0.22) / 0.78) * 0.52),
        },
        tint: [0xfffdf6, 0xf7f1e4, 0xfff8eb],
        rotate: { min: -28, max: 28 },
        frequency: 340,
        quantity: 1,
        emitting: Boolean(this.inKompleks),
      });
      this.baksoSteamEmitter.setDepth(4 + baksoCustDepthOffset + 0.0003);

      // Satpam duduk di kursi depan Pos Ronda area kompleks (8 frame: 0 = berdiri, 7 = duduk)
      const satpamDepthOffset = (C.KOMPLEKS_SATPAM_Y - C.ROAD_MIN_Y) * 0.01;
      this.satpamShadow = this.add
        .image(C.KOMPLEKS_SATPAM_X, C.KOMPLEKS_SATPAM_Y + 0.5, 'player_ground_shadow')
        .setScale(24 / 48, 0.4)
        .setAlpha(0.76)
        .setDepth(3 + satpamDepthOffset)
        .setVisible(Boolean(this.inKompleks));
      const attachSatpamSprite = () => {
        if (this.satpamSprite || !this.textures.exists('satpam_sheet')) return;
        this.satpamSprite = this.add.sprite(
          C.KOMPLEKS_SATPAM_X,
          C.KOMPLEKS_SATPAM_Y,
          'satpam_sheet',
          7,
        );
        this.satpamSprite.setOrigin(0.5, 1);
        this.satpamSprite.setScale(S.SATPAM_SCALE);
        this.satpamSprite.setDepth(4 + satpamDepthOffset);
        this.satpamSprite.setVisible(Boolean(this.inKompleks));
      };
      if (this.textures.exists('satpam_sheet')) {
        attachSatpamSprite();
      } else if (S.SATPAM_SHEET_DATA_URI) {
        const satpamImg = new Image();
        satpamImg.onload = () => {
          if (!this.textures.exists('satpam_sheet')) {
            this.textures.addSpriteSheet('satpam_sheet', satpamImg, {
              frameWidth: S.SATPAM_FRAME_W,
              frameHeight: S.SATPAM_FRAME_H,
            });
          }
          attachSatpamSprite();
        };
        satpamImg.src = S.SATPAM_SHEET_DATA_URI;
      }
      if (!this.textures.exists('satpam_yawn_sheet') && S.SATPAM_YAWN_SHEET_DATA_URI) {
        const satpamYawnImg = new Image();
        satpamYawnImg.onload = () => {
          if (!this.textures.exists('satpam_yawn_sheet')) {
            this.textures.addSpriteSheet('satpam_yawn_sheet', satpamYawnImg, {
              frameWidth: S.SATPAM_FRAME_W,
              frameHeight: S.SATPAM_FRAME_H,
            });
          }
        };
        satpamYawnImg.src = S.SATPAM_YAWN_SHEET_DATA_URI;
      }

      // Pak Ustad berjalan santai pulang sholat Isya dari masjid area perumahan (8 frame, hadap default kiri)
      const ustadDepthOffset = (C.KOMPLEKS_USTAD_Y - C.ROAD_MIN_Y) * 0.01;
      this.ustadShadow = this.add
        .image(C.KOMPLEKS_USTAD_START_X, C.KOMPLEKS_USTAD_Y + 0.5, 'player_ground_shadow')
        .setScale(20 / 48, 0.36)
        .setAlpha(0.68)
        .setDepth(3 + ustadDepthOffset)
        .setVisible(Boolean(this.inKompleks));
      const attachUstadSprite = () => {
        if (this.ustadSprite || !this.textures.exists('ustad_sheet')) return;
        this.ustadSprite = this.add.sprite(
          C.KOMPLEKS_USTAD_START_X,
          C.KOMPLEKS_USTAD_Y,
          'ustad_sheet',
          0,
        );
        this.ustadSprite.setOrigin(0.5, 1);
        this.ustadSprite.setScale(S.USTAD_SCALE_X, S.USTAD_SCALE);
        this.ustadSprite.setFlipX(this.ustadDir === 1);
        this.ustadSprite.setDepth(4 + ustadDepthOffset);
        this.ustadSprite.setVisible(Boolean(this.inKompleks));
      };
      if (this.textures.exists('ustad_sheet')) {
        attachUstadSprite();
      } else if (S.USTAD_SHEET_DATA_URI) {
        const ustadImg = new Image();
        ustadImg.onload = () => {
          if (!this.textures.exists('ustad_sheet')) {
            this.textures.addSpriteSheet('ustad_sheet', ustadImg, {
              frameWidth: S.USTAD_FRAME_W,
              frameHeight: S.USTAD_FRAME_H,
            });
          }
          attachUstadSprite();
        };
        ustadImg.src = S.USTAD_SHEET_DATA_URI;
      }
      if (!this.textures.exists('ustad_idle') && S.USTAD_IDLE_DATA_URI) {
        const ustadIdleImg = new Image();
        ustadIdleImg.onload = () => {
          if (!this.textures.exists('ustad_idle')) {
            this.textures.addImage('ustad_idle', ustadIdleImg);
          }
        };
        ustadIdleImg.src = S.USTAD_IDLE_DATA_URI;
      }
      if (this.ensurePlayerSenseTextures) {
        this.ensurePlayerSenseTextures();
      }

      // Perempuan pulang malam berjalan dari kanan mendekati pintu masuk kos (8 frame, hadap default kiri)
      const kosGirlDepthOffset = (C.LORONG_GIRL_Y - C.ROAD_MIN_Y) * 0.01;
      this.kosGirlShadow = this.add
        .image(C.LORONG_GIRL_START_X, C.LORONG_GIRL_Y + 0.5, 'player_ground_shadow')
        .setScale(18 / 48, 0.34)
        .setAlpha(0.68)
        .setDepth(3 + kosGirlDepthOffset)
        .setVisible(Boolean(this.inLorong));
      const attachKosGirlSprite = () => {
        if (this.kosGirlSprite || !this.textures.exists('kos_girl_sheet')) return;
        this.kosGirlSprite = this.add.sprite(
          this.kosGirlX,
          this.kosGirlY,
          'kos_girl_sheet',
          0,
        );
        this.kosGirlSprite.setOrigin(0.5, 1);
        this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
        this.kosGirlSprite.setFlipX(false); // Default hadap kiri
        this.kosGirlSprite.setDepth(4 + kosGirlDepthOffset);
        this.kosGirlSprite.setVisible(
          Boolean(this.inLorong && (this.lorongEventTriggered || this.lorongCutscenePlayed)),
        );
      };
      if (this.textures.exists('kos_girl_sheet')) {
        attachKosGirlSprite();
      } else if (S.KOS_GIRL_SHEET_DATA_URI) {
        const kosGirlImg = new Image();
        kosGirlImg.onload = () => {
          if (!this.textures.exists('kos_girl_sheet')) {
            this.textures.addSpriteSheet('kos_girl_sheet', kosGirlImg, {
              frameWidth: S.KOS_GIRL_FRAME_W,
              frameHeight: S.KOS_GIRL_FRAME_H,
            });
          }
          attachKosGirlSprite();
        };
        kosGirlImg.src = S.KOS_GIRL_SHEET_DATA_URI;
      }
      if (!this.textures.exists('kos_girl_idle') && S.KOS_GIRL_IDLE_DATA_URI) {
        const kosGirlIdleImg = new Image();
        kosGirlIdleImg.onload = () => {
          if (!this.textures.exists('kos_girl_idle')) {
            this.textures.addImage('kos_girl_idle', kosGirlIdleImg);
          }
          if (this.kosGirlArrived && this.kosGirlSprite) {
            this.kosGirlSprite.setTexture('kos_girl_idle');
          }
        };
        kosGirlIdleImg.src = S.KOS_GIRL_IDLE_DATA_URI;
      }
      if (!this.textures.exists('kos_girl_fall') && S.KOS_GIRL_FALL_SHEET_DATA_URI) {
        const kosGirlFallImg = new Image();
        kosGirlFallImg.onload = () => {
          if (!this.textures.exists('kos_girl_fall')) {
            this.textures.addSpriteSheet('kos_girl_fall', kosGirlFallImg, {
              frameWidth: S.KOS_GIRL_FALL_FRAME_W,
              frameHeight: S.KOS_GIRL_FALL_FRAME_H,
            });
          }
          if ((this.kosGirlState === 'falling' || this.kosGirlState === 'fallen') && this.kosGirlSprite) {
            this.kosGirlSprite.setTexture('kos_girl_fall', this.kosGirlFallFrame || 0);
            this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
          }
        };
        kosGirlFallImg.src = S.KOS_GIRL_FALL_SHEET_DATA_URI;
      }
      if (!this.textures.exists('kos_girl_enter_sheet') && S.KOS_GIRL_ENTER_SHEET_DATA_URI) {
        const kosGirlEnterImg = new Image();
        kosGirlEnterImg.onload = () => {
          if (!this.textures.exists('kos_girl_enter_sheet')) {
            this.textures.addSpriteSheet('kos_girl_enter_sheet', kosGirlEnterImg, {
              frameWidth: S.KOS_GIRL_ENTER_FRAME_W,
              frameHeight: S.KOS_GIRL_ENTER_FRAME_H,
            });
          }
        };
        kosGirlEnterImg.src = S.KOS_GIRL_ENTER_SHEET_DATA_URI;
      }
      // Overlay pintu kos tengah (lampu paling terang) yang terbuka ke dalam dengan lukisan kamar kos asli
      this.lorongDoorGfx = this.add.graphics().setDepth(2.19).setVisible(false);
      this.lorongDoorSpillGfx = null;
      if (!this.textures.exists('lorong_door_light_spill')) {
        const sw = 192;
        const sh = 96;
        const spillCanvas = document.createElement('canvas');
        spillCanvas.width = sw;
        spillCanvas.height = sh;
        const sctx = spillCanvas.getContext('2d');
        const imgData = sctx.createImageData(sw, sh);
        const px = imgData.data;
        const cx = sw * 0.5;
        const topHalfW = sw * 0.165; // cocok dengan lebar kusen pintu
        const bottomHalfW = sw * 0.445; // melebar natural secara perspektif ke trotoar
        for (let y = 0; y < sh; y += 1) {
          const v = y / (sh - 1);
          const halfW = topHalfW + (bottomHalfW - topHalfW) * Math.pow(v, 0.92);
          const edgeSoft = 8 + v * 28;
          // Jarak jatuh cahaya halus inverse-square + peredaman tepi bawah agar tak memotong kotak
          const distFalloff = Math.pow(1 - v, 1.85);
          // Pantulan halus di bibir undakan beton depan pintu
          const stepRim = v > 0.04 && v < 0.22 ? Math.sin(((v - 0.04) / 0.18) * Math.PI) * 0.22 : 0;
          // Dithering halus anti-banding
          for (let x = 0; x < sw; x += 1) {
            const d = Math.abs(x - cx);
            const rawEdge = 1 - Math.max(0, Math.min(1, (d - (halfW - edgeSoft * 0.65)) / edgeSoft));
            const horiz = rawEdge * rawEdge * (3 - 2 * rawEdge);
            // Bias hangat natural di bagian atas dekat ambang, memudar lembut ke luar
            const centerBias = 0.82 + 0.18 * (1 - Math.min(1, d / (halfW + 1)));
            let alpha = (distFalloff * 0.52 + stepRim * distFalloff) * horiz * centerBias;
            // Pudar sangat halus di tepi paling atas (transisi bibir kusen)
            if (v < 0.03) alpha *= v / 0.03;
            const aByte = Math.max(0, Math.min(255, Math.round(alpha * 255)));
            const idx = (y * sw + x) * 4;
            px[idx] = Math.round(255 - v * 16);
            px[idx + 1] = Math.round(234 - v * 46);
            px[idx + 2] = Math.round(182 - v * 68);
            px[idx + 3] = aByte;
          }
        }
        sctx.putImageData(imgData, 0, 0);
        this.textures.addCanvas('lorong_door_light_spill', spillCanvas);
      }
      this.lorongDoorSpillSprite = this.add
        .image(C.LORONG_DOOR_CENTER_X, C.LORONG_DOOR_BOTTOM - 0.2, 'lorong_door_light_spill')
        .setOrigin(0.5, 0)
        .setDisplaySize(70, 32)
        .setDepth(2.22)
        .setBlendMode(Phaser.BlendModes.SCREEN)
        .setVisible(false);
      const attachLorongDoorInterior = () => {
        if (this.lorongDoorInteriorSprite || !this.textures.exists('lorong_door_interior')) return;
        const doorW = C.LORONG_DOOR_RIGHT - C.LORONG_DOOR_LEFT;
        const doorH = C.LORONG_DOOR_BOTTOM - C.LORONG_DOOR_TOP;
        this.lorongDoorInteriorSprite = this.add
          .image(C.LORONG_DOOR_LEFT, C.LORONG_DOOR_TOP, 'lorong_door_interior')
          .setOrigin(0, 0)
          .setDisplaySize(doorW, doorH)
          .setDepth(2.16)
          .setVisible(false);
      };
      if (this.textures.exists('lorong_door_interior')) {
        attachLorongDoorInterior();
      } else if (S.LORONG_DOOR_INTERIOR_DATA_URI) {
        const doorInteriorImg = new Image();
        doorInteriorImg.onload = () => {
          if (!this.textures.exists('lorong_door_interior')) {
            this.textures.addImage('lorong_door_interior', doorInteriorImg);
          }
          attachLorongDoorInterior();
        };
        doorInteriorImg.src = S.LORONG_DOOR_INTERIOR_DATA_URI;
      }
      const attachLorongDoorLeaf = () => {
        if (this.lorongDoorLeafSprite || !this.textures.exists('lorong_door_leaf')) return;
        const doorW = C.LORONG_DOOR_RIGHT - C.LORONG_DOOR_LEFT;
        const doorH = C.LORONG_DOOR_BOTTOM - C.LORONG_DOOR_TOP;
        this.lorongDoorLeafSprite = this.add
          .image(C.LORONG_DOOR_LEFT, C.LORONG_DOOR_TOP, 'lorong_door_leaf')
          .setOrigin(0, 0)
          .setDisplaySize(doorW, doorH)
          .setDepth(2.28)
          .setVisible(false);
      };
      if (this.textures.exists('lorong_door_leaf')) {
        attachLorongDoorLeaf();
      } else if (S.LORONG_DOOR_LEAF_DATA_URI) {
        const doorLeafImg = new Image();
        doorLeafImg.onload = () => {
          if (!this.textures.exists('lorong_door_leaf')) {
            this.textures.addImage('lorong_door_leaf', doorLeafImg);
          }
          attachLorongDoorLeaf();
        };
        doorLeafImg.src = S.LORONG_DOOR_LEAF_DATA_URI;
      }

      // Sosok monster pengintai di lorong kosan (hadap default kiri; flipX = true hadap kanan)
      const lorongMonsterDepthOffset = (C.LORONG_MONSTER_Y - C.ROAD_MIN_Y) * 0.01;
      this.lorongMonsterShadow = this.add
        .image(C.LORONG_MONSTER_START_X, C.LORONG_MONSTER_Y + 0.8, 'player_ground_shadow')
        .setScale(26 / 48, 0.38)
        .setAlpha(0.32)
        .setDepth(3 + lorongMonsterDepthOffset)
        .setVisible(Boolean(this.inLorong));
      this.lorongMonsterAuraGfx = this.add
        .graphics()
        .setDepth(4 + lorongMonsterDepthOffset - 0.0003)
        .setVisible(Boolean(this.inLorong));
      this.lorongMonsterEyeGfx = this.add
        .graphics()
        .setDepth(4 + lorongMonsterDepthOffset + 0.0003)
        .setVisible(Boolean(this.inLorong));
      this.lorongMonsterRevealGfx = this.add
        .graphics()
        .setDepth(4 + lorongMonsterDepthOffset + 0.0004)
        .setVisible(Boolean(this.inLorong));
      this.lorongMonsterHpBg = this.add
        .rectangle(0, 0, 32, 4, 0x090b12, 0.85)
        .setDepth(10)
        .setVisible(false);
      this.lorongMonsterHpFill = this.add
        .rectangle(0, 0, 30, 2, 0x4ade80, 1)
        .setOrigin(0, 0.5)
        .setDepth(11)
        .setVisible(false);
      const attachLorongMonsterSprite = () => {
        if (this.lorongMonsterSprite || !this.textures.exists('lorong_monster')) return;
        this.lorongMonsterSprite = this.add.sprite(
          this.lorongMonsterX,
          this.lorongMonsterY,
          'lorong_monster',
        );
        this.lorongMonsterSprite.setOrigin(0.5, S.LORONG_MONSTER_ORIGIN_Y);
        this.lorongMonsterSprite.setScale(S.LORONG_MONSTER_SCALE);
        this.lorongMonsterSprite.setFlipX(this.lorongMonsterFacing > 0);
        this.lorongMonsterSprite.setAlpha(this.lorongMonsterAlpha);
        this.lorongMonsterSprite.setDepth(4 + lorongMonsterDepthOffset);
        this.lorongMonsterSprite.setVisible(Boolean(this.inLorong));
      };
      if (this.textures.exists('lorong_monster')) {
        attachLorongMonsterSprite();
      } else if (S.LORONG_MONSTER_DATA_URI) {
        const lorongMonsterImg = new Image();
        lorongMonsterImg.onload = () => {
          if (!this.textures.exists('lorong_monster')) {
            this.textures.addImage('lorong_monster', lorongMonsterImg);
          }
          attachLorongMonsterSprite();
        };
        lorongMonsterImg.src = S.LORONG_MONSTER_DATA_URI;
      }
      if (!this.textures.exists('lorong_monster_walk') && S.LORONG_MONSTER_WALK_SHEET_DATA_URI) {
        const lorongWalkImg = new Image();
        lorongWalkImg.onload = () => {
          if (!this.textures.exists('lorong_monster_walk')) {
            this.textures.addSpriteSheet('lorong_monster_walk', lorongWalkImg, {
              frameWidth: S.LORONG_MONSTER_WALK_FRAME_W,
              frameHeight: S.LORONG_MONSTER_WALK_FRAME_H,
            });
          }
        };
        lorongWalkImg.src = S.LORONG_MONSTER_WALK_SHEET_DATA_URI;
      }
      if (!this.textures.exists('lorong_monster_attack') && S.LORONG_MONSTER_ATTACK_SHEET_DATA_URI) {
        const lorongAttackImg = new Image();
        lorongAttackImg.onload = () => {
          if (!this.textures.exists('lorong_monster_attack')) {
            this.textures.addSpriteSheet('lorong_monster_attack', lorongAttackImg, {
              frameWidth: S.LORONG_MONSTER_ATTACK_FRAME_W,
              frameHeight: S.LORONG_MONSTER_ATTACK_FRAME_H,
            });
          }
        };
        lorongAttackImg.src = S.LORONG_MONSTER_ATTACK_SHEET_DATA_URI;
      }
      if (!this.textures.exists('lorong_monster_death') && S.LORONG_MONSTER_DEATH_SHEET_DATA_URI) {
        const lorongDeathImg = new Image();
        lorongDeathImg.onload = () => {
          if (!this.textures.exists('lorong_monster_death')) {
            this.textures.addSpriteSheet('lorong_monster_death', lorongDeathImg, {
              frameWidth: S.LORONG_MONSTER_DEATH_FRAME_W,
              frameHeight: S.LORONG_MONSTER_DEATH_FRAME_H,
            });
          }
        };
        lorongDeathImg.src = S.LORONG_MONSTER_DEATH_SHEET_DATA_URI;
      }

      // Preload tekstur belati teleport Human agar langsung muncul tanpa jeda saat dilempar
      if (this.ensureHumanTeleportWeaponTexture) {
        this.ensureHumanTeleportWeaponTexture();
      }

      // Montir memperbaiki motor di depan bengkel area kompleks (24 frame looping)
      const bengkelDepthOffset = (C.KOMPLEKS_BENGKEL_Y - C.ROAD_MIN_Y) * 0.01;
      this.bengkelMechanicShadow = this.add
        .image(C.KOMPLEKS_BENGKEL_X, C.KOMPLEKS_BENGKEL_Y + 0.5, 'player_ground_shadow')
        .setScale(56 / 48, 0.36)
        .setAlpha(0.55)
        .setDepth(3 + bengkelDepthOffset)
        .setVisible(Boolean(this.inKompleks));
      const attachBengkelMechanicSprite = () => {
        if (this.bengkelMechanicSprite || !this.textures.exists('bengkel_mechanic_sheet')) return;
        this.bengkelMechanicSprite = this.add.sprite(
          C.KOMPLEKS_BENGKEL_X,
          C.KOMPLEKS_BENGKEL_Y,
          'bengkel_mechanic_sheet',
          0,
        );
        this.bengkelMechanicSprite.setOrigin(0.5, 1);
        this.bengkelMechanicSprite.setScale(S.BENGKEL_MECHANIC_SCALE);
        this.bengkelMechanicSprite.setDepth(4 + bengkelDepthOffset);
        this.bengkelMechanicSprite.setVisible(Boolean(this.inKompleks));
      };
      if (this.textures.exists('bengkel_mechanic_sheet')) {
        attachBengkelMechanicSprite();
      } else if (S.BENGKEL_MECHANIC_SHEET_DATA_URI) {
        const bengkelImg = new Image();
        bengkelImg.onload = () => {
          if (!this.textures.exists('bengkel_mechanic_sheet')) {
            this.textures.addSpriteSheet('bengkel_mechanic_sheet', bengkelImg, {
              frameWidth: S.BENGKEL_MECHANIC_FRAME_W,
              frameHeight: S.BENGKEL_MECHANIC_FRAME_H,
            });
          }
          attachBengkelMechanicSprite();
        };
        bengkelImg.src = S.BENGKEL_MECHANIC_SHEET_DATA_URI;
      }

      // Grup peluru & selongsong peluru
      this.bullets = this.physics.add.group({ allowGravity: false });
      this.casings = this.physics.add.group({ allowGravity: true });

      // Efek partikel api laras pistol (kiri/kanan), asap mesiu, & jejak api peluru
      const makeFireEmitter = (minAngle, maxAngle) =>
        this.add.particles(0, 0, 'pixel', {
          speed: { min: 75, max: 185 },
          angle: { min: minAngle, max: maxAngle },
          gravityY: 60,
          lifespan: { min: 90, max: 190 },
          scale: { start: 1.3, end: 0.3 },
          alpha: { start: 1, end: 0 },
          tint: [0xffffff, 0xfff4a3, 0xff9f1c, 0xfb5607],
          emitting: false,
        });

      this.fireEmitterRight = makeFireEmitter(-24, 24);
      this.fireEmitterLeft = makeFireEmitter(156, 204);

      this.smokeEmitter = this.add.particles(0, 0, 'pixel', {
        speed: { min: 14, max: 42 },
        angle: { min: -115, max: -65 },
        gravityY: -35,
        lifespan: { min: 220, max: 380 },
        scale: { start: 1, end: 1.8 },
        alpha: { start: 0.45, end: 0 },
        tint: [0x94a3b8, 0x64748b],
        emitting: false,
      });

      this.trailEmitter = this.add.particles(0, 0, 'pixel', {
        speed: { min: 10, max: 34 },
        angle: { min: 0, max: 360 },
        gravityY: -20,
        lifespan: { min: 70, max: 130 },
        scale: { start: 0.9, end: 0.2 },
        alpha: { start: 0.85, end: 0 },
        tint: [0xfff4a3, 0xff9f1c, 0xfb5607],
        emitting: false,
      });

      const makeSlashSparkEmitter = (minAngle, maxAngle) =>
        this.add.particles(0, 0, 'pixel', {
          speed: { min: 85, max: 195 },
          angle: { min: minAngle, max: maxAngle },
          gravityY: 110,
          lifespan: { min: 85, max: 165 },
          scale: { start: 1.15, end: 0.2 },
          alpha: { start: 1, end: 0 },
          tint: [0xffffff, 0xe2e8f0, 0x93c5fd, 0x38bdf8],
          emitting: false,
        });

      this.slashSparkRight = makeSlashSparkEmitter(-15, 42);
      this.slashSparkLeft = makeSlashSparkEmitter(138, 195);

      // Percikan hantaman pukulan lembut & ringkas (tanpa piksel kotak)
      const makePunchSparkEmitter = (minAngle, maxAngle) =>
        this.add.particles(0, 0, 'spark_soft', {
          speed: { min: 60, max: 185 },
          angle: { min: minAngle, max: maxAngle },
          gravityY: 38,
          lifespan: { min: 85, max: 180 },
          scale: { start: 0.28, end: 0.04 },
          alpha: { start: 0.85, end: 0 },
          tint: [0xffffff, 0xfff7ed, 0xfde68a, 0xfb923c],
          blendMode: 'ADD',
          emitting: false,
        });

      this.punchSparkRight = makePunchSparkEmitter(-32, 32);
      this.punchSparkLeft = makePunchSparkEmitter(148, 212);

      // Efek partikel & lapisan visual petir transformasi Knight (lembut & natural)
      this.lightningSparkEmitter = this.add.particles(0, 0, 'spark_soft', {
        speed: { min: 38, max: 145 },
        angle: { min: 0, max: 360 },
        gravityY: 110,
        lifespan: { min: 120, max: 280 },
        scale: { start: 0.48, end: 0.08 },
        alpha: { start: 0.95, end: 0 },
        tint: [0xffffff, 0xfecaca, 0xef4444, 0xfbbf24],
        blendMode: 'ADD',
        emitting: false,
      });
      this.lightningSparkEmitter.setDepth(10);

      this.transformEmberEmitter = this.add.particles(0, 0, 'spark_soft', {
        speed: { min: 14, max: 42 },
        angle: { min: -115, max: -65 },
        gravityY: -32,
        lifespan: { min: 260, max: 520 },
        scale: { start: 0.34, end: 0.05 },
        alpha: { start: 0.85, end: 0 },
        tint: [0xffffff, 0xfecaca, 0xf87171, 0xef4444],
        blendMode: 'ADD',
        emitting: false,
      });
      this.transformEmberEmitter.setDepth(10);

      this.lightningFlash = this.add.rectangle(160, C.BASE_HEIGHT / 2, 320, C.BASE_HEIGHT, 0xfee2e2, 0);
      this.lightningFlash.setDepth(8);
      this.lightningGfx = this.add.graphics();
      this.lightningGfx.setDepth(9);

      // Input keyboard Phaser sebagai cadangan tambahan
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys({
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        jumpK: Phaser.Input.Keyboard.KeyCodes.K,
        space: Phaser.Input.Keyboard.KeyCodes.SPACE,
        shootJ: Phaser.Input.Keyboard.KeyCodes.J,
        shootF: Phaser.Input.Keyboard.KeyCodes.F,
        shootZ: Phaser.Input.Keyboard.KeyCodes.Z,
        blockAlt: Phaser.Input.Keyboard.KeyCodes.ALT,
      });

      // Nonaktifkan context menu browser agar klik kanan bisa dipakai untuk teleport Knight
      if (this.input.mouse) {
        this.input.mouse.disableContextMenu();
      }

      // Klik/sentuh pada kanvas: tahan klik kanan untuk membidik teleport Knight (lepas untuk teleport) atau crosshair pistol (human), klik kiri untuk menyerang
      this.input.on('pointerdown', (pointer) => {
        if (!this.isPlaying || this.isPaused || this.isPlayerControlLocked()) return;
        PG.audio.ensureAudio();
        const isRightClick = pointer.button === 2 || (pointer.event && pointer.event.button === 2);
        if (isRightClick) {
          if (this.isHumanTutorialFreezeActive() && !this.isTutorialActionAllowed('rmb-down')) {
            return;
          }
          if (appState.form === 'knight') {
            this.startKnightTeleportAim(pointer);
          } else if (appState.weapon === 'pistol') {
            this.startPistolAim(pointer);
          } else if (this.humanTeleportWeaponActive) {
            this.triggerHumanTeleportToWeapon();
          } else if (!this.canUseTeleport()) {
            if (!this.isDrinking && (this.teleportLockedNoticeTimer || 0) <= 0) {
              this.teleportLockedNoticeTimer = 1.6;
              if (this.showNotice) {
                const isUnlocked = Boolean(appState.humanTeleportUnlocked || (appState.devMode && appState.devUnlimitedResources) || this.inTrainingArena);
                this.showNotice(
                  isUnlocked
                    ? 'Pilih Belati Teleport (tekan 2)'
                    : 'Skill Belati Teleport belum terbuka',
                );
              }
            }
          } else if (this.startKnightTeleportAim(pointer)) {
            this.onHumanTeleportTutorialEvent('aiming');
          }
          return;
        }
        if (this.isHumanTutorialFreezeActive() && !this.isTutorialActionAllowed('lmb-down')) {
          return;
        }
        if (this.isTeleportAiming) return;
        this.pointerShootHeld = true;
        this.tryAttack();
      });

      this.input.on('pointermove', (pointer) => {
        if (this.isTeleportAiming) {
          if (this.teleportAimPointer && pointer.id !== this.teleportAimPointer.id) return;
          this.updateKnightTeleportAim(this.time.now / 1000, pointer);
          return;
        }
        if (this.isPistolAiming) {
          if (this.pistolAimPointer && pointer.id !== this.pistolAimPointer.id) return;
          this.updatePistolAim(this.time.now / 1000, pointer);
        }
      });

      const releasePointer = (pointer) => {
        const isRightRelease =
          pointer &&
          (pointer.button === 2 || (pointer.event && pointer.event.button === 2) || !pointer.rightButtonDown());
        if (this.isTeleportAiming && isRightRelease) {
          const targetX = this.teleportAimX;
          const targetY = this.teleportAimY;
          this.cancelKnightTeleportAim();
          if (this.isPlaying && !this.isPaused && !this.isPlayerControlLocked()) {
            if (appState.form === 'knight') {
              this.startKnightTeleport(targetX, targetY);
            } else if (!this.throwHumanTeleportWeapon(targetX, targetY)) {
              this.onHumanTeleportTutorialEvent('aim-cancelled');
            }
          }
          return;
        }
        if (this.isPistolAiming && isRightRelease) {
          this.cancelPistolAim();
          return;
        }
        this.pointerShootHeld = false;
      };
      const cancelPointer = () => {
        this.pointerShootHeld = false;
        this.cancelKnightTeleportAim();
        this.cancelPistolAim();
      };
      this.input.on('pointerup', releasePointer);
      this.input.on('pointerupoutside', cancelPointer);
      this.input.on('gameout', cancelPointer);

      // Sesuaikan kamera & latar dengan ukuran layar penuh
      this.applyViewportSize(this.scale.width, this.scale.height);
      this.scale.on('resize', this.handleResize, this);

      // Selalu buka di Main Menu terlebih dahulu agar pemain bisa memilih NEW GAME atau LOAD GAME
      this.inBedroom = true;
      this.inKompleks = false;
      this.inLorong = false;
      this.syncLocationButtonLabel();
      if (this.applyLocation) this.applyLocation();
      this.player.setPosition(C.BEDROOM_START_X, C.BEDROOM_START_Y);
      this.playerGroundY = C.BEDROOM_START_Y;
      this.facing = 1;
      this.updateCamera(0, true);
      this.syncActiveFormSprite(0, true, 0);
      if (this.playerShadow) {
        this.playerShadow.setPosition(C.BEDROOM_START_X, C.BEDROOM_START_Y - 0.8);
        this.playerShadow.setScale(34 / 48, 0.42);
      }
      this.syncPauseSaveButton();
      const autoLoaded = Boolean(appState.devMode && this.loadSavedGame(true));
      document.documentElement.classList.remove('is-dev-autoload');
      if (autoLoaded) {
        return;
      }
      if (this.setMenuView) this.setMenuView('main');
      PG.hud.syncHud();
    }

    getDashStabTargetPos(target) {
      if (!target) return null;
      if (target.type === 'monster') {
        if (!this.hasActivePrimaryMonster || !this.hasActivePrimaryMonster()) return null;
        return { x: this.monsterSprite.x, y: this.monsterSprite.y };
      }
      if (target.type === 'extra-monster') {
        const m = target.ref;
        if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') return null;
        return { x: m.sprite.x, y: m.sprite.y };
      }
      if (target.type === 'lorong-monster') {
        if (!this.isLorongMonsterTargetable || !this.isLorongMonsterTargetable()) return null;
        return { x: this.lorongMonsterX, y: this.lorongMonsterY };
      }
      if (target.type === 'extra-lorong-monster') {
        const m = target.ref;
        if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) return null;
        return { x: m.x, y: m.y };
      }
      if (target.type === 'begal') {
        const e = target.ref;
        if (!this.begalCombatActive || !e || !e.sprite || !e.sprite.visible || e.state === 'death') return null;
        return { x: e.sprite.x, y: e.sprite.y };
      }
      return null;
    }

    findDashStabTarget(dashDir) {
      if (!this.player || !dashDir) return null;
      const px = this.player.x;
      const py = this.playerGroundY;
      const maxDx = C.DASH_STAB_TRIGGER_MAX_DX || 52;
      const maxDy = C.DASH_STAB_TRIGGER_MAX_DY || 14;
      let best = null;
      let bestDist = Infinity;
      const consider = (type, ref, x, y) => {
        const rawDx = x - px;
        const alongDx = rawDx * dashDir;
        const absDx = Math.abs(rawDx);
        const absDy = Math.abs(y - py);
        if (alongDx < -4 || absDx > maxDx || absDy > maxDy) return;
        const d = Math.hypot(absDx, absDy * 1.4);
        if (d < bestDist) {
          bestDist = d;
          best = { type, ref, x, y };
        }
      };
      if (this.hasActivePrimaryMonster && this.hasActivePrimaryMonster()) {
        consider('monster', null, this.monsterSprite.x, this.monsterSprite.y);
      }
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death') {
            consider('extra-monster', m, m.sprite.x, m.sprite.y);
          }
        }
      }
      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        consider('lorong-monster', null, this.lorongMonsterX, this.lorongMonsterY);
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death' && (m.hp || 0) > 0) {
            consider('extra-lorong-monster', m, m.x, m.y);
          }
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e && e.sprite && e.sprite.visible && e.state !== 'death' && e.state !== 'dodge') {
            consider('begal', e, e.sprite.x, e.sprite.y);
          }
        }
      }
      return best;
    }

    performDashStabHit() {
      if (this.dashStabHitDone || !this.player) return;
      this.dashStabHitDone = true;
      const facing = this.dashDir || this.facing || 1;
      this.facing = facing;
      const sparkX = this.player.x + facing * 24;
      const sparkY = (this.playerGroundY || this.player.y) - 16;
      const sparkEmitter = facing === 1 ? this.slashSparkRight : this.slashSparkLeft;
      if (sparkEmitter) {
        sparkEmitter.setDepth(7);
        sparkEmitter.explode(5, sparkX, sparkY);
      }
      const isCounter = (this.counterReadyTimer || 0) > 0;
      const baseDmg = C.DASH_STAB_DAMAGE || 9;
      const finalDmg = isCounter ? Math.max(baseDmg + 3, Math.round(baseDmg * 1.5)) : baseDmg;
      if (this.spawnCombatFlare) {
        this.spawnCombatFlare(sparkX, sparkY, isCounter ? 0xfacc15 : 0xe2e8f0, isCounter ? 1.45 : 1.05);
      }
      this.checkMeleeHitMonster(C.DASH_STAB_REACH || 58, finalDmg, false, false, {
        isCounter,
        isFinisher: true,
        isDashStab: true,
        extraKnockback: isCounter ? 9 : 6,
      });
      this.hitstopTimer = Math.max(this.hitstopTimer || 0, isCounter ? 0.055 : 0.04);
      if (this.triggerCombatShake) {
        this.triggerCombatShake(isCounter ? 0.0055 : 0.0038, 80);
      }
      if (PG.audio && PG.audio.playSfx) {
        PG.audio.playSfx('slash');
      }
    }

    finishDash() {
      this.isDashing = false;
      this.dashTimer = 0;
      this.dashDirY = 0;
      this.perfectDodgeTriggeredThisDash = false;
      const wasDashStab = Boolean(this.dashIsStab);
      const wasDashBackward = Boolean(this.dashIsBackward);
      this.dashIsDodge = false;
      this.dashIsBackward = false;
      this.dashIsStab = false;
      this.dashStabHitDone = false;
      this.dashStabTarget = null;
      if (this.humanDashSprite) this.humanDashSprite.setAlpha(1);
      if (this.humanDodgeBackSprite) {
        this.humanDodgeBackSprite.setAlpha(1);
        this.humanDodgeBackSprite.anims.stop();
        this.humanDodgeBackSprite.setFrame(0);
      }
      if (this.humanDashStabSprite) {
        this.humanDashStabSprite.setAlpha(1);
        this.humanDashStabSprite.anims.stop();
        this.humanDashStabSprite.setFrame(0);
      }
      if (this.knightDashSprite) this.knightDashSprite.setAlpha(1);
      const dirHeld =
        this.dashDir < 0
          ? Boolean(appState.keyLeft || this.cursors.left.isDown || this.keys.left.isDown || appState.touchLeft)
          : Boolean(appState.keyRight || this.cursors.right.isDown || this.keys.right.isDown || appState.touchRight);
      const shiftHeldNow = Boolean(appState.keyRun || appState.touchRun);
      const isHoldingWeapon =
        appState.form === 'knight'
          ? appState.knightWeapon !== 'unarmed'
          : appState.weapon === 'pistol';
      if (!wasDashStab && !wasDashBackward && dirHeld && !shiftHeldNow && !isHoldingWeapon) {
        this.dashAutoRunTimer = C.DASH_AUTO_RUN_DURATION;
        this.runLatchedDir = this.dashDir;
      } else {
        this.dashAutoRunTimer = 0;
        if (wasDashBackward) this.runLatchedDir = 0;
      }
      if (this.humanDashSprite) {
        this.humanDashSprite.anims.stop();
        this.humanDashSprite.setFrame(0);
      }
      if (this.humanDodgeBackSprite) {
        this.humanDodgeBackSprite.anims.stop();
        this.humanDodgeBackSprite.setFrame(0);
      }
      if (this.humanDashStabSprite) {
        this.humanDashStabSprite.anims.stop();
        this.humanDashStabSprite.setFrame(0);
      }
      if (this.knightDashSprite) {
        this.knightDashSprite.anims.stop();
        this.knightDashSprite.setFrame(0);
      }
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (this.cancelHumanPickup) this.cancelHumanPickup();
    }

    isPlayerOffscreenForMoto() {
      if (!this.motorcycleActive || !this.player) return false;
      const inMotoFocus =
        this.motorcyclePhase === 'camera-focus-ride' ||
        (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0);
      if (!inMotoFocus) return false;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const viewHalfW = safeW / zoom / 2;
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : this.player.x;
      const margin = 12;
      return this.player.x < camX - viewHalfW - margin || this.player.x > camX + viewHalfW + margin;
    }

    isPlayerControlLocked() {
      return Boolean(
        (PG.cutscene && PG.cutscene.isActive()) ||
          (PG.dialogue && PG.dialogue.isActive()) ||
          Date.now() < (appState.dialogueInputLockUntil || 0) ||
          this.kompleksPosterPopupOpen ||
          this.humanTeleportInfoPopupOpen ||
          this.teleportUnlockPopupOpen ||
          this.cityIntroPopupOpen ||
          this.begalTutorialDonePopupOpen ||
          this.begalCutscenePending ||
          this.isExitingBedroom ||
          this.isExitingLorong ||
          this.isExitingTraining ||
          this.isDrinking ||
          this.isMaskEquipAnim ||
          (this.inBedroom && !this.bedroomIntroPlayed && this.bedroomIntroTimer > 0) ||
          this.isPlayerOffscreenForMoto(),
      );
    }

    stopPlayerMotionAndActions() {
      if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();
      if (this.input && this.input.keyboard && this.input.keyboard.resetKeys) {
        this.input.keyboard.resetKeys();
      }
      this.pointerShootHeld = false;
      this.isBlocking = false;
      this.blockImpactTimer = 0;
      this.isDashing = false;
      this.dashTimer = 0;
      this.dashAutoRunTimer = 0;
      this.runLatchedDir = 0;
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      this.prevJumpDown = false;
      if (this.player) {
        this.player.setVelocity(0, 0);
      }
      this.playerVy = 0;
      if (this.humanBlockSprite) {
        this.humanBlockSprite.anims.stop();
        this.humanBlockSprite.setFrame(0);
      }
      if (this.humanBlockMaskSprite) {
        this.humanBlockMaskSprite.anims.stop();
        this.humanBlockMaskSprite.setFrame(0);
      }
      if (this.knightBlockSprite) {
        this.knightBlockSprite.anims.stop();
        this.knightBlockSprite.setFrame(0);
      }
      this.dashIsDodge = false;
      this.dashIsBackward = false;
      this.dashIsStab = false;
      this.dashStabHitDone = false;
      this.dashStabTarget = null;
      if (this.humanDashSprite) {
        this.humanDashSprite.anims.stop();
        this.humanDashSprite.setFrame(0);
      }
      if (this.humanDodgeBackSprite) {
        this.humanDodgeBackSprite.anims.stop();
        this.humanDodgeBackSprite.setFrame(0);
      }
      if (this.humanDashStabSprite) {
        this.humanDashStabSprite.anims.stop();
        this.humanDashStabSprite.setFrame(0);
      }
      if (this.knightDashSprite) {
        this.knightDashSprite.anims.stop();
        this.knightDashSprite.setFrame(0);
      }
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (this.cancelHumanPickup) this.cancelHumanPickup();
    }

    startDash(dir, dirY = 0, isDodge = false) {
      const tutDodgeAllowed =
        Boolean(isDodge) &&
        this.isHumanTutorialFreezeActive &&
        this.isHumanTutorialFreezeActive() &&
        this.isTutorialActionAllowed &&
        this.isTutorialActionAllowed('dodge');
      const tutStabAllowed =
        !isDodge &&
        this.isHumanTutorialFreezeActive &&
        this.isHumanTutorialFreezeActive() &&
        this.isTutorialActionAllowed &&
        this.isTutorialActionAllowed(dir < 0 ? 'stab-left' : dir > 0 ? 'stab-right' : 'stab');
      if (
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.isTeleporting ||
        (!tutDodgeAllowed && !tutStabAllowed && this.isPlayerControlLocked()) ||
        this.transformTimer > 0 ||
        this.isDashing ||
        this.dashCooldown > 0 ||
        this.playerJumpZ > 0.5
      ) {
        return false;
      }
      if (this.isBlocking) {
        this.isBlocking = false;
        this.blockImpactTimer = 0;
        this.blockElapsed = 0;
        if (this.humanBlockSprite) {
          this.humanBlockSprite.anims.stop();
          this.humanBlockSprite.setFrame(0);
        }
        if (this.humanBlockMaskSprite) {
          this.humanBlockMaskSprite.anims.stop();
          this.humanBlockMaskSprite.setFrame(0);
        }
        if (this.knightBlockSprite) {
          this.knightBlockSprite.anims.stop();
          this.knightBlockSprite.setFrame(0);
        }
      }
      const isKnight = appState.form === 'knight';
      if (isKnight) {
        if (this.knightSwordPhase === 'summoning' || this.knightSwordPhase === 'sheathing') {
          return false;
        }
        if (!this.knightDashSprite || !this.anims.exists('knight-dash')) return false;
      } else {
        if (
          this.humanPistolPhase === 'drawing' ||
          this.humanPistolPhase === 'holstering' ||
          this.humanKnifePhase === 'drawing' ||
          this.humanKnifePhase === 'sheathing'
        ) {
          return false;
        }
        if (!this.humanDashSprite || !this.anims.exists('human-dash')) return false;
      }

      this.isDashing = true;
      this.dashIsDodge = Boolean(isDodge);
      this.dashForm = isKnight ? 'knight' : 'human';
      this.dashDir = dir < 0 ? -1 : dir > 0 ? 1 : 0;
      this.dashDirY = dirY < 0 ? -1 : dirY > 0 ? 1 : 0;
      if (this.dashDir === 0 && this.dashDirY === 0) {
        this.dashDir = this.facing || 1;
      }
      this.perfectDodgeTriggeredThisDash = false;
      if (this.dashIsDodge) {
        // Hanya tombol Q (isDodge = true) yang memicu dodge & perfect dodge (tanpa kebal setelah dodge)
        this.dashIFrameTimer = 0;
        const yellowThreat = this.getPerfectDodgeThreatAttacker
          ? this.getPerfectDodgeThreatAttacker()
          : null;
        this.dashStartedInPerfectWindow = Boolean(
          yellowThreat ||
            this.playerSenseType === 'yellow' ||
            (this.isAnyAttackInPerfectDodgeWindow && this.isAnyAttackInPerfectDodgeWindow()),
        );
        if (this.dashStartedInPerfectWindow && yellowThreat && this.triggerPerfectDodge) {
          this.isDashing = false;
          this.dashIsDodge = false;
          this.dashTimer = 0;
          this.dashIsBackward = false;
          this.dashCooldown = (C.DASH_COOLDOWN || 0.32) * 0.55;
          this.dashAutoRunTimer = 0;
          this.shootAnimTimer = 0;
          if (this.humanDashSprite) {
            this.humanDashSprite.anims.stop();
            this.humanDashSprite.setFrame(0);
            this.humanDashSprite.setAlpha(1);
          }
          if (this.humanDodgeBackSprite) {
            this.humanDodgeBackSprite.anims.stop();
            this.humanDodgeBackSprite.setFrame(0);
            this.humanDodgeBackSprite.setAlpha(1);
          }
          if (this.humanDashStabSprite) {
            this.humanDashStabSprite.anims.stop();
            this.humanDashStabSprite.setFrame(0);
            this.humanDashStabSprite.setAlpha(1);
          }
          this.dashIsStab = false;
          this.dashStabHitDone = false;
          this.dashStabTarget = null;
          if (this.knightDashSprite) {
            this.knightDashSprite.anims.stop();
            this.knightDashSprite.setFrame(0);
            this.knightDashSprite.setAlpha(1);
          }
          if (this.cancelHumanThrow) this.cancelHumanThrow();
          if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('dodge');
          this.triggerPerfectDodge(yellowThreat);
          return true;
        }
      } else {
        this.dashStartedInPerfectWindow = false;
      }
      const nearestEnemyForDash = this.getNearestCombatEnemy ? this.getNearestCombatEnemy() : null;
      if (nearestEnemyForDash && this.player) {
        this.facing = nearestEnemyForDash.x >= this.player.x ? 1 : -1;
      } else if (this.dashDir !== 0) {
        this.facing = this.dashDir;
      }
      const dashStabTarget =
        !this.dashIsDodge &&
        !isKnight &&
        appState.weapon === 'knife' &&
        !this.isPistolAiming &&
        this.dashDir !== 0 &&
        this.humanDashStabSprite &&
        this.anims.exists('human-dash-stab')
          ? this.findDashStabTarget(this.dashDir)
          : null;
      this.dashIsStab = Boolean(dashStabTarget);
      this.dashStabHitDone = false;
      this.dashStabTarget = dashStabTarget;
      if (this.dashIsStab) {
        this.facing = this.dashDir;
        this.dashIsBackward = false;
      } else {
        this.dashIsBackward = Boolean(
          !isKnight &&
            nearestEnemyForDash &&
            this.dashDir !== 0 &&
            this.dashDir === -this.facing &&
            this.humanDodgeBackSprite &&
            this.anims.exists('human-dodge-back'),
        );
        if (!this.dashIsDodge && !this.dashIsBackward && this.dashDir !== 0) {
          this.facing = this.dashDir;
        }
      }
      const isHoldingWeapon = isKnight
        ? appState.knightWeapon !== 'unarmed'
        : appState.weapon === 'pistol';
      if (!this.dashIsStab && !this.dashIsBackward && !isHoldingWeapon && (appState.keyRun || appState.touchRun)) {
        this.runLatchedDir = this.dashDir;
      }
      this.dashTimer = this.dashIsStab ? C.DASH_STAB_DURATION || 0.44 : C.DASH_DURATION;
      this.dashCooldown = this.dashIsStab ? Math.max(C.DASH_COOLDOWN || 0.32, 0.46) : C.DASH_COOLDOWN;
      this.dashAutoRunTimer = 0;
      this.shootAnimTimer = 0;
      if (this.dashIsDodge && this.dismissActiveThreatSense) this.dismissActiveThreatSense(false);
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('dodge');
      if (this.dashIsDodge && this.onBegalCombatTutorialEvent) {
        this.onBegalCombatTutorialEvent('dodged');
      }
      if (this.dashIsStab && this.onBegalCombatTutorialEvent) {
        this.onBegalCombatTutorialEvent('stabbed');
      }

      if (isKnight) {
        this.isKnightFighting = false;
        this.knightPunchBuffered = false;
        if (this.knightSwordPhase === 'slashing') this.knightSwordPhase = 'ready';
        this.knightWalkPhase = 'idle';
        if (this.knightRunSprite) {
          this.knightRunSprite.anims.stop();
          this.knightRunSprite.setFrame(0);
        }
        if (this.knightSprite) {
          this.knightSprite.anims.stop();
          this.knightSprite.setFrame(0);
        }
        this.knightDashSprite.setFlipX(this.facing === -1);
        this.knightDashSprite.play('knight-dash', false);
      } else {
        this.isPunching = false;
        if (this.humanKnifePhase === 'slashing') this.humanKnifePhase = 'ready';
        if (this.humanPistolPhase === 'shooting') this.humanPistolPhase = 'aiming';
        this.humanRunPhase = 'idle';
        this.humanKnifeRunPhase = 'idle';
        if (this.humanRunSprite) {
          this.humanRunSprite.anims.stop();
          this.humanRunSprite.setFrame(0);
        }
        if (this.humanKnifeRunSprite) {
          this.humanKnifeRunSprite.anims.stop();
          this.humanKnifeRunSprite.setFrame(0);
        }
        if (this.humanSprite) {
          this.humanSprite.anims.stop();
          this.humanSprite.setFrame(1);
        }
        if (this.dashIsStab && this.humanDashStabSprite && this.anims.exists('human-dash-stab')) {
          this.humanDashStabSprite.setAlpha(1);
          this.humanDashStabSprite.setFlipX(this.facing === -1);
          this.humanDashStabSprite.play('human-dash-stab', false);
        } else if (this.dashIsBackward && this.humanDodgeBackSprite && this.anims.exists('human-dodge-back')) {
          this.humanDodgeBackSprite.setFlipX(this.facing === 1);
          this.humanDodgeBackSprite.play('human-dodge-back', false);
        } else {
          this.humanDashSprite.setFlipX(this.facing === -1);
          this.humanDashSprite.play('human-dash', false);
        }
      }
      return true;
    }

    cancelNewGameTransition() {
      if (this._newGameLeadTimer) {
        clearTimeout(this._newGameLeadTimer);
        this._newGameLeadTimer = null;
      }
      if (this._newGameHideOverlayTimer) {
        clearTimeout(this._newGameHideOverlayTimer);
        this._newGameHideOverlayTimer = null;
      }
      this.isStartingNewGame = false;
      if (DOM.overlayScreen) DOM.overlayScreen.classList.remove('is-starting');
    }

    startNewGame(options = {}) {
      const skipIntro = Boolean(options && options.skipIntro);
      if (skipIntro) {
        this.cancelNewGameTransition();
        return this._runStartNewGame({ skipIntro: true });
      }
      if (this.isStartingNewGame) return;

      const isFromMainMenu = Boolean(
        DOM.overlayScreen &&
          !DOM.overlayScreen.hidden &&
          DOM.overlayScreen.classList.contains('is-main-menu')
      );

      if (isFromMainMenu && PG.cutscene && PG.cutscene.playKosanCutscene) {
        this.isStartingNewGame = true;
        DOM.overlayScreen.classList.add('is-starting');
        if (PG.audio && PG.audio.ensureAudio) PG.audio.ensureAudio();
        if (PG.audio && PG.audio.playIntroBgm) PG.audio.playIntroBgm();
        this._newGameLeadTimer = window.setTimeout(() => {
          this._newGameLeadTimer = null;
          this._runStartNewGame({
            skipIntro: false,
            skipBgm: true,
            smoothFade: true,
            keepOverlayDuringFade: true,
          });
        }, 650);
        return;
      }

      this.cancelNewGameTransition();
      this._runStartNewGame({
        skipIntro: false,
        smoothFade: Boolean(DOM.overlayScreen && !DOM.overlayScreen.hidden),
        keepOverlayDuringFade: Boolean(DOM.overlayScreen && !DOM.overlayScreen.hidden),
      });
    }

    _runStartNewGame(options = {}) {
      const skipIntro = Boolean(options && options.skipIntro);
      const skipBgm = Boolean(options && options.skipBgm);
      const smoothFade = Boolean(options && options.smoothFade);
      const keepOverlayDuringFade = Boolean(options && options.keepOverlayDuringFade);
      this.bullets.clear(true, true);
      this.casings.clear(true, true);

      appState.shotsCount = 0;
      appState.ammo = C.PISTOL_MAX_AMMO;
      appState.pistolUnlocked = false;
      appState.form = 'normal';
      appState.knightHp = C.KNIGHT_MAX_HP;
      appState.hp = C.PLAYER_MAX_HP;
      appState.kills = 0;
      appState.actionLabel = 'SIAGA';
      this.playerInvulnTimer = 0;
      this.teleportInvulnTimer = 0;
      this._lastBlinkSprite = null;
      this.shootAnimTimer = 0;
      this.fireCooldown = 0;
      this.humanKnifeCombo = 0;
      this.humanKnifeComboResetTimer = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.prevJumpDown = false;
      appState.jumpLockUntil = 0;
      appState.dialogueInputLockUntil = 0;
      this.playerGroundY = C.GROUND_Y;
      this.playerJumpZ = 0;
      this.playerJumpVz = 0;
      this.humanJumpActive = false;
      this.humanJumpElapsed = 0;
      this.humanJumpDir = 0;
      this.humanJumpIsVertical = false;
      this.humanJumpTakeoffSpeed = 0;
      this.humanJumpLandingTimer = 0;
      this.humanJumpLandingElapsed = 0;
      this.playerVy = 0;
      this.facing = 1;
      this.pointerShootHeld = false;

      if (this.inTrainingArena && this.exitTrainingArena) {
        this.exitTrainingArena(true);
      }
      this.inBedroom = true;
      this.inKompleks = false;
      this.inLorong = false;
      this.inTrainingArena = false;
      this.bedroomIntroPlayed = false;
      this.bedroomIntroTimer = skipIntro ? 0 : 0.35;
      this.isExitingBedroom = false;
      this.isExitingKompleks = false;
      this.isExitingLorong = false;
      this.isExitingCity = false;
      if (this.bedroomFadeEl) this.bedroomFadeEl.classList.remove('is-active');
      if (this.bedroomDoorEl) this.bedroomDoorEl.hidden = true;
      if (this.bedroomGalonEl) this.bedroomGalonEl.hidden = true;
      if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
      if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
      this.isDrinking = false;
      this.drinkAnimTimer = 0;
      this.isMaskEquipAnim = false;
      this.maskEquipAnimTimer = 0;
      this.maskEquipAnimElapsed = 0;
      this.maskEquipAnimDuration = 0;
      this.maskEquipAnimMode = 'equip';
      this.isHumanThrowing = false;
      this.humanAirThrowActive = false;
      this.humanAirThrowFacing = 0;
      this.humanThrowTimer = 0;
      this.humanThrowElapsed = 0;
      this.humanThrowDuration = 0.338;
      this.pendingHumanTeleportThrow = null;
      this.isHumanPickingUp = false;
      this.humanPickupTimer = 0;
      this.humanPickupDuration = 8 / 18;
      this.pendingHumanPickup = null;
      this.humanPickupAlign = null;
      this.humanFallActive = false;
      this.humanFallPeakZ = 0;
      this.humanFallLandingTimer = 0;
      this.humanFallLandingElapsed = 0;
      if (this.humanDrinkSprite) {
        this.humanDrinkSprite.anims.stop();
        this.humanDrinkSprite.setFrame(0);
      }
      if (this.bedroomRadioEl) this.bedroomRadioEl.hidden = true;
      if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
      if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
      this.bedroomRadioDone = false;
      this.bedroomRadioNewsIndex = 0;
      if (this.kompleksHomeEl) this.kompleksHomeEl.hidden = true;
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      if (this.lorongExitEl) this.lorongExitEl.hidden = true;
      this.hideKompleksPosterUi();
      this.kompleksPosterDone = false;
      if (this.cityReturnEl) this.cityReturnEl.hidden = true;
      this.vendorDialogueDone = false;
      this.satpamDialogueDone = false;
      this.ustadDialogueDone = false;
      this.syncVendorVisibility();
      this.syncBaksoCustomerVisibility();
      this.syncSatpamVisibility();
      this.syncBengkelMechanicVisibility();
      this.syncUstadVisibility();
      this.syncKosGirlVisibility(true);
      appState.weapon = 'unarmed';
      appState.knightWeapon = 'unarmed';
      appState.humanTeleportUnlocked = false;
      appState.humanTeleportTutorialDone = false;
      appState.humanMeleeTutorialDone = false;
      appState.wearingMask = false;
      appState.cityIntroPopupDone = false;
      appState.cityMaskTutorialDone = false;
      appState.begalCombatTutorialDone = false;
      this.begalCombatTutorialStage = 0;
      this.begalCombatTutorialGapTimer = 0;
      this.begalCombatTutorialComboHits = 0;
      this.begalCombatTutorialHasEquipStep = false;
      this.begalCombatTutorialStabDir = 1;
      this.hitstopTimer = 0;
      this.perfectDodgeSlowTimer = 0;
      this.attackBufferTimer = 0;
      this.dashIFrameTimer = 0;
      this.counterReadyTimer = 0;
      this.parryDamageBuffTimer = 0;
      this.blockElapsed = 0;
      this.humanPunchCombo = 0;
      this.humanPunchResetTimer = 0;
      if (this.clearCombatShake) this.clearCombatShake();
      appState.lorongOutroDone = false;
      appState.teleportUnlockPopupDone = false;
      if (this.closeTeleportUnlockPopup) this.closeTeleportUnlockPopup();
      if (this.closeCityIntroPopup) this.closeCityIntroPopup(true);
      if (this.closeBegalTutorialDonePopup) this.closeBegalTutorialDonePopup();
      this.begalTutorialDonePopupTimer = 0;
      this.stopHumanTeleportTutorial();
      if (this.stopCityMaskTutorial) this.stopCityMaskTutorial();
      if (this.stopBegalCombatTutorial) this.stopBegalCombatTutorial();
      this.playerGroundY = C.BEDROOM_START_Y;
      this.player.setPosition(C.BEDROOM_START_X, this.playerGroundY);
      this.player.setVelocity(0, 0);
      this.playerStartX = this.player.x;
      this.motorcycleTriggered = false;
      this.motorcycleActive = false;
      this.motorcyclePhase = 'idle';
      this.motorcyclePhaseTimer = 0;
      this.motorcycleRideStartX = 0;
      this.motorcycleStopX = 0;
      this.motorcycleWheelPhase = 0;
      this.motorcycleWheelAngle = 0;
      this.motorcycleLastX = 0;
      this.motorcycleSettleTimer = 0;
      this.motorcycleConfrontTimer = 0;
      this.motorcycleUsingStopSheet = false;
      this.motorcycleUsingDepartSheet = false;
      this.motorcycleDepartTimer = 0;
      this.motorcycleDepartStartX = 0;
      this.motorcycleExhaustTimer = 0;
      this.motorcycleExhaustSpeedRatio = 0;
      this.motorcycleExhaustPrevX = null;
      this.motorcycleExhaustPrevY = null;
      if (this.motorcycleSprite) {
        this.motorcycleSprite.anims.stop();
        this.motorcycleSprite.anims.timeScale = 1;
        if (this.textures.exists('motorcycle_sheet')) {
          this.motorcycleSprite.setTexture('motorcycle_sheet', 0);
        }
        this.motorcycleSprite.setOrigin(0.5, 1);
        this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
        this.motorcycleSprite.setRotation(0);
        this.motorcycleSprite.setVisible(false);
      }
      if (this.motorcycleWheelOverlay) {
        this.motorcycleWheelOverlay.clear();
        this.motorcycleWheelOverlay.setVisible(false);
      }
      if (this.motorcycleExhaustEmitter) {
        this.motorcycleExhaustEmitter.killAll();
      }
      if (this.motorcycleShadow) {
        this.motorcycleShadow.setVisible(false);
      }
      if (this.begalSprite) {
        this.begalSprite.anims.stop();
        this.begalSprite.setScale(S.BEGAL_SCALE);
        this.begalSprite.setVisible(false);
      }
      if (this.begalShadow) {
        this.begalShadow.setVisible(false);
      }
      if (this.begalLaughEl) {
        this.begalLaughEl.hidden = true;
      }
      if (this.hideEmergencyWarning) {
        this.hideEmergencyWarning();
      }
      this.begalCutscenePlayed = false;
      this.begalCutscenePending = false;
      this.begalCutsceneDelayTimer = 0;
      this.begalAllDefeated = false;
      this.riderDialogueAvailable = false;
      this.riderDialogueDone = false;
      this.riderLeashNoticeTimer = 0;
      if (this.talkIndicatorEl) {
        this.talkIndicatorEl.hidden = true;
      }
      if (PG.dialogue) PG.dialogue.reset();
      this.wasPlayerControlLocked = false;
      this.resetBegalEnemies();
      if (this.resetExtraMonsters) this.resetExtraMonsters();
      this.summonOrderIndex = 0;
      if (PG.cutscene) PG.cutscene.reset({ keepBgm: skipBgm });
      if (this.begalGolokSprite) {
        this.begalGolokSprite.anims.stop();
        this.begalGolokSprite.setScale(S.BEGAL_GOLOK_SCALE);
        this.begalGolokSprite.setVisible(false);
      }
      if (this.begalGolokShadow) {
        this.begalGolokShadow.setVisible(false);
      }
      if (this.begalBatSprite) {
        this.begalBatSprite.anims.stop();
        this.begalBatSprite.setScale(S.BEGAL_BAT_SCALE);
        this.begalBatSprite.setVisible(false);
      }
      if (this.begalBatShadow) {
        this.begalBatShadow.setVisible(false);
      }
      if (this.burningTireSprite) {
        this.burningTireSprite.anims.stop();
        this.burningTireSprite.setVisible(false);
      }
      if (this.tireSmokeEmitter) {
        this.tireSmokeEmitter.stop();
      }
      if (this.tireSmokeWispEmitter) {
        this.tireSmokeWispEmitter.stop();
      }
      if (this.tireEmberEmitter) {
        this.tireEmberEmitter.stop();
      }
      if (this.tireGroundGlow) {
        this.tireGroundGlow.setVisible(false);
      }
      if (this.tireFlameGlow) {
        this.tireFlameGlow.setVisible(false);
      }
      const cityObjs = [
        this.monsterSprite,
        this.monsterShadow,
        this.monsterDarkAura,
        this.monsterHpBg,
        this.monsterHpFill,
        this.begalSprite,
        this.begalShadow,
        this.begalGolokSprite,
        this.begalGolokShadow,
        this.begalBatSprite,
        this.begalBatShadow,
        this.burningTireSprite,
        this.tireGroundGlow,
        this.tireFlameGlow,
        this.motorcycleSprite,
        this.motorcycleShadow,
        this.motorcycleWheelOverlay,
      ];
      for (let i = 0; i < cityObjs.length; i += 1) {
        if (cityObjs[i]) cityObjs[i]._hiddenByArea = false;
      }
      this.monsterActive = C.MONSTER_ENABLED;
      this.updateCamera(0, true);
      this.player.setFlipX(false);
      this.player.clearTint();
      if (this.humanIdleSprite) this.humanIdleSprite.clearTint();
      if (this.humanSprite) this.humanSprite.clearTint();
      if (this.humanRunSprite) {
        this.humanRunSprite.clearTint();
        this.humanRunSprite.anims.stop();
        this.humanRunSprite.setFrame(0);
      }
      if (this.humanPistolSprite) {
        this.humanPistolSprite.clearTint();
        this.humanPistolSprite.anims.stop();
        this.humanPistolSprite.setFrame(2);
      }
      if (this.humanPistolWalkSprite) {
        this.humanPistolWalkSprite.clearTint();
        this.humanPistolWalkSprite.anims.stop();
        this.humanPistolWalkSprite.setFrame(0);
      }
      if (this.humanPistolCarrySprite) {
        this.humanPistolCarrySprite.clearTint();
        this.humanPistolCarrySprite.anims.stop();
        this.humanPistolCarrySprite.setFrame(0);
      }
      if (this.humanKnifeRunSprite) {
        this.humanKnifeRunSprite.clearTint();
        this.humanKnifeRunSprite.anims.stop();
        this.humanKnifeRunSprite.setFrame(0);
      }
      this.humanKnifeRunPhase = 'idle';
      if (this.humanKnifeCarrySprite) {
        this.humanKnifeCarrySprite.clearTint();
        this.humanKnifeCarrySprite.anims.stop();
        this.humanKnifeCarrySprite.setFrame(0);
      }
      if (this.humanPunchSprite) {
        this.humanPunchSprite.clearTint();
        this.humanPunchSprite.anims.stop();
        this.humanPunchSprite.setFrame(0);
      }
      if (this.humanPunchWalkSprite) {
        this.humanPunchWalkSprite.clearTint();
        this.humanPunchWalkSprite.anims.stop();
        this.humanPunchWalkSprite.setFrame(0);
      }
      if (this.humanBlockSprite) {
        this.humanBlockSprite.clearTint();
        this.humanBlockSprite.anims.stop();
        this.humanBlockSprite.setFrame(0);
      }
      if (this.humanBlockMaskSprite) {
        this.humanBlockMaskSprite.clearTint();
        this.humanBlockMaskSprite.anims.stop();
        this.humanBlockMaskSprite.setFrame(0);
      }
      if (this.humanDeathSprite) {
        this.humanDeathSprite.clearTint();
        this.humanDeathSprite.setAlpha(1);
        this.humanDeathSprite.anims.stop();
        this.humanDeathSprite.setFrame(0);
        this.humanDeathSprite.setVisible(false);
      }
      this.isPlayerDying = false;
      this.playerDeathTimer = 0;
      this.isBlocking = false;
      this.blockImpactTimer = 0;
      this.isDashing = false;
      this.dashDir = 1;
      this.dashForm = 'human';
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.dashAutoRunTimer = 0;
      this.runLatchedDir = 0;
      this.dashIsDodge = false;
      this.dashIsBackward = false;
      this.dashIsStab = false;
      this.dashStabHitDone = false;
      this.dashStabTarget = null;
      if (this.humanDashSprite) {
        this.humanDashSprite.clearTint();
        this.humanDashSprite.anims.stop();
        this.humanDashSprite.setFrame(0);
        this.humanDashSprite.setVisible(false);
      }
      if (this.humanDodgeBackSprite) {
        this.humanDodgeBackSprite.clearTint();
        this.humanDodgeBackSprite.anims.stop();
        this.humanDodgeBackSprite.setFrame(0);
        this.humanDodgeBackSprite.setVisible(false);
      }
      if (this.humanDashStabSprite) {
        this.humanDashStabSprite.clearTint();
        this.humanDashStabSprite.anims.stop();
        this.humanDashStabSprite.setFrame(0);
        this.humanDashStabSprite.setVisible(false);
      }
      if (this.humanKnifeSprite) {
        this.humanKnifeSprite.clearTint();
        this.humanKnifeSprite.anims.stop();
        this.humanKnifeSprite.setFrame(3);
      }
      if (this.humanKnifeWalkSprite) {
        this.humanKnifeWalkSprite.clearTint();
        this.humanKnifeWalkSprite.anims.stop();
        this.humanKnifeWalkSprite.setFrame(0);
      }
      this.isPunching = false;
      this.humanRunPhase = 'idle';
      this.humanPistolPhase = appState.weapon === 'pistol' ? 'aiming' : 'idle';
      this.humanKnifePhase = appState.weapon === 'knife' ? 'ready' : 'idle';
      this.pendingWeapon = null;
      this.runStowedWeapon = null;
      this.runStowedKnightWeapon = null;
      this.runStowState = null;
      this.runStowUseRunSprite = false;
      this.runStowStopTimer = 0;
      if (this.humanPistolRunStowSprite) {
        this.humanPistolRunStowSprite.clearTint();
        this.humanPistolRunStowSprite.anims.stop();
        this.humanPistolRunStowSprite.setFrame(0);
        this.humanPistolRunStowSprite.setVisible(false);
      }
      if (this.humanKnifeRunStowSprite) {
        this.humanKnifeRunStowSprite.clearTint();
        this.humanKnifeRunStowSprite.anims.stop();
        this.humanKnifeRunStowSprite.setFrame(0);
        this.humanKnifeRunStowSprite.setVisible(false);
      }
      if (this.knightSprite) {
        this.knightSprite.clearTint();
        this.knightSprite.anims.stop();
        this.knightSprite.setFrame(0);
      }
      if (this.knightRunSprite) {
        this.knightRunSprite.clearTint();
        this.knightRunSprite.anims.stop();
        this.knightRunSprite.setFrame(0);
      }
      if (this.knightFightSprite) {
        this.knightFightSprite.clearTint();
        this.knightFightSprite.anims.stop();
        this.knightFightSprite.setFrame(0);
      }
      if (this.knightSwordSprite) {
        this.knightSwordSprite.clearTint();
        this.knightSwordSprite.anims.stop();
        this.knightSwordSprite.setFrame(5);
      }
      if (this.knightBlockSprite) {
        this.knightBlockSprite.clearTint();
        this.knightBlockSprite.anims.stop();
        this.knightBlockSprite.setFrame(0);
      }
      if (this.knightDashSprite) {
        this.knightDashSprite.clearTint();
        this.knightDashSprite.anims.stop();
        this.knightDashSprite.setFrame(0);
        this.knightDashSprite.setVisible(false);
      }
      if (this.knightShieldGlow) {
        this.knightShieldGlow.setVisible(false);
      }
      if (this.transformEyeStreak) this.transformEyeStreak.setVisible(false);
      if (this.transformEyeFlareNear) this.transformEyeFlareNear.setVisible(false);
      if (this.transformEyeFlareFar) this.transformEyeFlareFar.setVisible(false);
      if (this.knightSwordGlow) {
        this.knightSwordGlow.setVisible(false);
      }
      if (this.knightSwordWalkGlow) {
        this.knightSwordWalkGlow.setVisible(false);
      }
      if (this.knightSwordCarrySprite) {
        this.knightSwordCarrySprite.clearTint();
        this.knightSwordCarrySprite.anims.stop();
        this.knightSwordCarrySprite.setFrame(0);
      }
      if (this.knightSwordCarryGlow) {
        this.knightSwordCarryGlow.setVisible(false);
      }
      appState.knightWeapon = 'unarmed';
      this.knightSwordPhase = 'idle';
      this.knightSwordCombo = 0;
      this.pendingKnightWeapon = null;
      this.isKnightFighting = false;
      this.knightFightCombo = 0;
      this.knightFightResetTimer = 0;
      this.knightPunchBuffered = false;
      this.prevShootHeld = false;
      this.knightWalkPhase = 'idle';
      this.transformTimer = 0;
      this.transformPhase = 'lightning';
      this.transformMode = 'lightning';
      this.transformTargetForm = 'knight';
      this.transformPreProgress = 0;
      this.transformDetransformProgress = 0;
      this.transformSwapped = false;
      this.teleportCooldown = 0;
      this.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
      this.humanTeleportChargeTimer = 0;
      this.humanTeleportChargeWaiting = false;
      this.humanTeleportEmptyCooldown = 0;
      this.teleportArrived = false;
      this.resetKnightTeleport();
      if (this.cancelHumanThrow) this.cancelHumanThrow();
      if (this.clearHumanTeleportWeapon) this.clearHumanTeleportWeapon();
      if (this.lightningGfx) this.lightningGfx.clear();
      if (this.lightningFlash) this.lightningFlash.setAlpha(0);
      this.player.play(`${this.getAnimPrefix()}-idle`, true);
      this.syncActiveFormSprite(0, true, 0);

      this.isPlaying = true;
      this.isPaused = false;
      this.physics.world.resume();
      this.anims.resumeAll();
      this.tweens.resumeAll();
      this.syncLocationButtonLabel();
      if (this.applyLocation) this.applyLocation();
      let startedCutscene = false;
      if (!skipIntro && this.inBedroom && PG.cutscene && PG.cutscene.playKosanCutscene) {
        const finishIntro = () => {
          this.stopPlayerMotionAndActions();
          if (this.showNotice) this.showNotice('Jalan ke pintu kanan untuk keluar [E]');
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        };
        this.bedroomIntroPlayed = true;
        this.bedroomIntroTimer = 0;
        this.stopPlayerMotionAndActions();
        startedCutscene = Boolean(
          PG.cutscene.playKosanCutscene(finishIntro, {
            skipBgm,
            smoothFade,
            openDelayMs: smoothFade ? 1450 : undefined,
          })
        );
      }
      if (startedCutscene && keepOverlayDuringFade && smoothFade) {
        this._newGameHideOverlayTimer = window.setTimeout(() => {
          this._newGameHideOverlayTimer = null;
          this.isStartingNewGame = false;
          if (DOM.overlayScreen) {
            DOM.overlayScreen.hidden = true;
            DOM.overlayScreen.classList.remove('is-starting');
          }
        }, 1150);
      } else {
        this.isStartingNewGame = false;
        if (DOM.overlayScreen) {
          DOM.overlayScreen.classList.remove('is-starting');
          DOM.overlayScreen.hidden = true;
        }
      }
      DOM.overlayScreen.classList.remove('is-gameover');
      DOM.overlayScreen.classList.add('is-main-menu');
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
      if (DOM.overlayBadgeEl) {
        DOM.overlayBadgeEl.textContent = '';
        DOM.overlayBadgeEl.hidden = true;
      }
      if (DOM.overlayTitleEl) DOM.overlayTitleEl.textContent = 'SATRIO PININGIT';
      if (DOM.overlaySubtitleEl) {
        DOM.overlaySubtitleEl.textContent =
          'Di balik sunyinya malam, ada sesuatu yang mengintai.';
      }
      if (DOM.startBtnLabel) DOM.startBtnLabel.textContent = 'NEW GAME';
      else if (DOM.startBtn) DOM.startBtn.textContent = 'NEW GAME';
      if (DOM.overlayLoadLabel) DOM.overlayLoadLabel.textContent = 'LOAD GAME';
      if (DOM.overlayLoadBtn) DOM.overlayLoadBtn.hidden = false;
      if (DOM.menuMainView) DOM.menuMainView.hidden = false;
      if (DOM.menuLoadView) DOM.menuLoadView.hidden = true;
      if (DOM.menuDeleteConfirm) DOM.menuDeleteConfirm.hidden = true;
      this.lastMonsterHpPct = -1;
      this.lastMonsterHpColor = -1;
      if (!this.inBedroom && !this.inKompleks && !this.inLorong) {
        this.spawnMonster();
      }
      PG.hud.syncHud();

      const stageEl = document.getElementById('game-stage');
      if (stageEl) stageEl.focus({ preventScroll: true });
    }

    readSavedGames() {
      try {
        if (!window.localStorage) return [];
        const listKey = C.SAVES_LIST_KEY;
        let list = [];
        if (listKey) {
          const rawList = window.localStorage.getItem(listKey);
          if (rawList) {
            const parsedList = JSON.parse(rawList);
            if (Array.isArray(parsedList)) {
              list = parsedList.filter(
                (item) => item && typeof item === 'object' && item.v === 1,
              );
            }
          }
        }
        if (list.length === 0) {
          const raw = window.localStorage.getItem(C.SAVE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && parsed.v === 1) {
              if (!parsed.id) parsed.id = `save_${parsed.savedAt || 0}_legacy`;
              list = [parsed];
            }
          }
        }
        list.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
        return list;
      } catch (_err) {
        return [];
      }
    }

    hasSavedGame() {
      return this.readSavedGames().length > 0;
    }

    readSavedGame(saveId = null) {
      const saves = this.readSavedGames();
      if (saves.length === 0) return null;
      if (saveId) {
        const found = saves.find((item) => item.id === saveId);
        if (found) return found;
      }
      return saves[0];
    }

    formatSaveLocation(save) {
      const w = (save && save.world) || {};
      const app = (save && save.app) || {};
      if (w.inTrainingArena) return 'Arena Latihan';
      if (w.inBedroom) return 'Rumah';
      if (w.inLorong) return 'Kos Kosan';
      if (w.inKompleks) return 'Perumahan Jogja';
      if (app.location === 'desert') return 'Gurun Senja';
      return 'Jalan Raya';
    }

    formatSaveTime(ts) {
      if (!Number.isFinite(ts) || ts <= 0) return 'Waktu tidak tercatat';
      try {
        return new Date(ts).toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch (_err) {
        return 'Tersimpan';
      }
    }

    syncMainMenuUi() {
      const saves = this.readSavedGames();
      const available = saves.length > 0;
      let save = null;
      if (available) {
        save = saves.find((item) => item.id === this.selectedSaveId) || saves[0];
        this.selectedSaveId = save.id;
      } else {
        this.selectedSaveId = null;
      }
      if (DOM.saveSlotList) {
        DOM.saveSlotList.innerHTML = '';
        const showList = saves.length > 1;
        DOM.saveSlotList.hidden = !showList;
        if (showList) {
          saves.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'save-slot-item' + (save && item.id === save.id ? ' is-selected' : '');
            btn.setAttribute('role', 'option');
            btn.setAttribute('aria-selected', String(Boolean(save && item.id === save.id)));
            const mainSpan = document.createElement('span');
            mainSpan.className = 'save-slot-item__main';
            mainSpan.textContent = `${idx + 1}. ${this.formatSaveLocation(item)}`;
            const metaSpan = document.createElement('span');
            metaSpan.className = 'save-slot-item__meta';
            metaSpan.textContent = this.formatSaveTime(item.savedAt);
            btn.appendChild(mainSpan);
            btn.appendChild(metaSpan);
            btn.addEventListener('click', () => {
              this.selectedSaveId = item.id;
              this.syncMainMenuUi();
            });
            DOM.saveSlotList.appendChild(btn);
          });
        }
      }
      if (DOM.menuLoadBadge) {
        DOM.menuLoadBadge.textContent = available ? 'TERSEDIA' : 'KOSONG';
        DOM.menuLoadBadge.classList.toggle('is-ready', available);
        DOM.menuLoadBadge.classList.toggle('is-empty', !available);
        DOM.menuLoadBadge.hidden =
          DOM.overlayScreen && DOM.overlayScreen.classList.contains('is-gameover');
      }
      if (DOM.saveSlotCard) DOM.saveSlotCard.hidden = !available;
      if (DOM.saveSlotEmpty) DOM.saveSlotEmpty.hidden = available;
      if (DOM.menuLoadConfirmBtn) {
        DOM.menuLoadConfirmBtn.disabled = !available;
        DOM.menuLoadConfirmBtn.setAttribute('aria-disabled', String(!available));
      }
      if (DOM.menuDeleteSaveBtn) {
        DOM.menuDeleteSaveBtn.hidden = !available;
      }
      if (!available && DOM.menuDeleteConfirm) {
        DOM.menuDeleteConfirm.hidden = true;
      }
      if (DOM.saveSlotTime) {
        DOM.saveSlotTime.textContent = available ? this.formatSaveTime(save.savedAt) : '—';
      }
      if (available) {
        const app = save.app || {};
        const isKnight = app.form === 'knight';
        if (DOM.saveSlotPortrait) {
          DOM.saveSlotPortrait.src = isKnight
            ? 'assets/ui/portrait-mc-knight.png'
            : 'assets/ui/portrait-mc-human.png';
        }
        if (DOM.saveSlotLocation) {
          DOM.saveSlotLocation.textContent = this.formatSaveLocation(save);
        }
        if (DOM.saveSlotForm) {
          DOM.saveSlotForm.textContent = isKnight ? 'KNIGHT' : 'MANUSIA';
        }
        if (DOM.saveSlotHp) {
          DOM.saveSlotHp.textContent = String(
            Number.isFinite(app.hp) ? Math.max(0, Math.round(app.hp)) : C.PLAYER_MAX_HP,
          );
        }
        if (DOM.saveSlotKnightHp) {
          DOM.saveSlotKnightHp.textContent = String(
            Number.isFinite(app.knightHp)
              ? Math.max(0, Math.round(app.knightHp))
              : C.KNIGHT_MAX_HP,
          );
        }
        if (DOM.saveSlotKills) {
          DOM.saveSlotKills.textContent = String(
            Number.isFinite(app.kills) ? Math.max(0, Math.floor(app.kills)) : 0,
          );
        }
      }
    }

    setMenuView(view = 'main') {
      const isLoad = view === 'load';
      if (DOM.menuDeleteConfirm) DOM.menuDeleteConfirm.hidden = true;
      if (DOM.menuMainView) DOM.menuMainView.hidden = isLoad;
      if (DOM.menuLoadView) DOM.menuLoadView.hidden = !isLoad;
      this.syncMainMenuUi();
      if (isLoad) {
        const focusTarget =
          DOM.menuLoadConfirmBtn && !DOM.menuLoadConfirmBtn.disabled
            ? DOM.menuLoadConfirmBtn
            : DOM.menuLoadBackBtn;
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      } else if (DOM.startBtn) {
        DOM.startBtn.focus({ preventScroll: true });
      }
    }

    deleteSavedGame(saveId = null) {
      try {
        if (window.localStorage) {
          const targetId = saveId || this.selectedSaveId;
          const remaining = this.readSavedGames().filter(
            (item) => (targetId ? item.id !== targetId : false),
          );
          if (C.SAVES_LIST_KEY) {
            if (remaining.length > 0) {
              window.localStorage.setItem(C.SAVES_LIST_KEY, JSON.stringify(remaining));
            } else {
              window.localStorage.removeItem(C.SAVES_LIST_KEY);
            }
          }
          if (remaining.length > 0) {
            window.localStorage.setItem(C.SAVE_KEY, JSON.stringify(remaining[0]));
            this.selectedSaveId = remaining[0].id;
          } else {
            window.localStorage.removeItem(C.SAVE_KEY);
            this.selectedSaveId = null;
          }
        }
      } catch (_err) {
        this.showSaveToast('Gagal menghapus save');
        return false;
      }
      if (DOM.menuDeleteConfirm) DOM.menuDeleteConfirm.hidden = true;
      this.syncPauseSaveButton();
      this.showSaveToast('Data simpan dihapus');
      return true;
    }

    syncPauseSaveButton() {
      const available = this.hasSavedGame();
      const title = available
        ? 'Muat progress terakhir yang disimpan'
        : 'Belum ada progress yang disimpan (Tekan Ctrl+S saat bermain)';
      [DOM.pauseLoadBtn, DOM.overlayLoadBtn].forEach((btn) => {
        if (!btn) return;
        btn.disabled = !available;
        btn.setAttribute('aria-disabled', String(!available));
        btn.title = title;
      });
      this.syncMainMenuUi();
    }

    setPauseView(view = 'main') {
      const next = view === 'tutorial' || view === 'dev' ? view : 'main';
      this.pauseView = next;
      const isTutorial = next === 'tutorial';
      const isDev = next === 'dev';
      if (DOM.pauseMainView) DOM.pauseMainView.hidden = next !== 'main';
      if (DOM.pauseTutorialView) DOM.pauseTutorialView.hidden = !isTutorial;
      if (DOM.pauseDevView) DOM.pauseDevView.hidden = !isDev;
      if (DOM.pauseSubtitleEl) {
        DOM.pauseSubtitleEl.textContent = isTutorial
          ? 'Panduan penggunaan tombol & kontrol'
          : isDev
            ? 'Pengaturan & opsi pengujian developer'
            : this.inTrainingArena
              ? 'Mode Arena Latihan'
              : 'Mode Cerita Utama';
      }
      if (isTutorial && DOM.pauseTutorialBackBtn) {
        DOM.pauseTutorialBackBtn.focus({ preventScroll: true });
      } else if (isDev && DOM.pauseDevBackBtn) {
        DOM.pauseDevBackBtn.focus({ preventScroll: true });
      } else if (next === 'main') {
        if (this.inTrainingArena && DOM.pauseTrainingBtn) {
          DOM.pauseTrainingBtn.focus({ preventScroll: true });
        } else if (DOM.pauseResumeBtn && !DOM.pauseResumeBtn.hidden) {
          DOM.pauseResumeBtn.focus({ preventScroll: true });
        }
      }
    }

    showSaveToast(message = 'Progress tersimpan') {
      const el = DOM.saveToastEl;
      if (!el) return;
      el.textContent = message;
      el.hidden = false;
      el.classList.remove('is-visible');
      // Force reflow so rapid Ctrl+S presses replay the slide animation
      void el.offsetWidth;
      el.classList.add('is-visible');
      if (this.saveToastTimer) {
        window.clearTimeout(this.saveToastTimer);
        this.saveToastTimer = null;
      }
      this.saveToastTimer = window.setTimeout(() => {
        el.classList.remove('is-visible');
        el.hidden = true;
        this.saveToastTimer = null;
      }, 2600);
    }

    saveGame() {
      if (!this.isPlaying || this.isPlayerDying) return false;
      if (PG.cutscene && PG.cutscene.isActive()) return false;
      const snapshotSprite = (sprite) =>
        sprite
          ? {
              visible: Boolean(sprite.visible || sprite._hiddenByArea),
              x: sprite.x,
              y: sprite.y,
              flipX: Boolean(sprite.flipX),
            }
          : null;
      const begalEnemies = Array.isArray(this.begalEnemies)
        ? this.begalEnemies.map((e) => ({
            id: e.id,
            x: e.sprite ? e.sprite.x : 0,
            y: e.sprite ? e.sprite.y : C.GROUND_Y,
            hp: e.hp,
            maxHp: e.maxHp,
            state: e.state,
            facing: e.facing,
            visible: Boolean(e.sprite && (e.sprite.visible || e.sprite._hiddenByArea)),
            isSummoned: Boolean(e.isSummoned),
            uid: e.uid || null,
          }))
        : [];
      const payload = {
        v: 1,
        savedAt: Date.now(),
        app: {
          form: appState.form,
          weapon: appState.weapon,
          knightWeapon: appState.knightWeapon,
          hp: appState.hp,
          knightHp: appState.knightHp,
          kills: appState.kills,
          shotsCount: appState.shotsCount,
          ammo: appState.ammo,
          pistolUnlocked: Boolean(appState.pistolUnlocked),
          humanTeleportUnlocked: Boolean(appState.humanTeleportUnlocked),
          humanTeleportTutorialDone: Boolean(appState.humanTeleportTutorialDone),
          humanMeleeTutorialDone: Boolean(appState.humanMeleeTutorialDone),
          wearingMask: Boolean(appState.wearingMask),
          cityIntroPopupDone: Boolean(appState.cityIntroPopupDone),
          cityMaskTutorialDone: Boolean(appState.cityMaskTutorialDone),
          begalCombatTutorialDone: Boolean(appState.begalCombatTutorialDone),
          lorongOutroDone: Boolean(appState.lorongOutroDone),
          teleportUnlockPopupDone: Boolean(appState.teleportUnlockPopupDone),
          selectedSummonEnemy: appState.selectedSummonEnemy || '',
          masterControl: Boolean(appState.masterControl),
          location: appState.location,
        },
        player: {
          x: this.player ? this.player.x : this.worldWidth / 2,
          groundY: this.playerGroundY,
          jumpZ: this.playerJumpZ,
          jumpVz: this.playerJumpVz,
          vy: this.playerVy,
          facing: this.facing,
          startX: this.playerStartX,
          cameraX: this.cameraX,
          cameraLookDir: this.cameraLookDir,
          cameraOffsetRatio: this.cameraOffsetRatio,
          humanPistolPhase: this.humanPistolPhase,
          humanKnifePhase: this.humanKnifePhase,
          knightSwordPhase: this.knightSwordPhase,
        },
        world: {
          inTrainingArena: Boolean(this.inTrainingArena),
          inBedroom: Boolean(this.inBedroom),
          inKompleks: Boolean(this.inKompleks),
          inLorong: Boolean(this.inLorong),
          extraMonsters: Array.isArray(this.extraMonsters)
            ? this.extraMonsters
                .filter((m) => m && m.sprite && m.sprite.visible && m.state !== 'death')
                .map((m) => ({ x: m.sprite.x, y: m.sprite.y, hp: m.hp, maxHp: m.maxHp, facing: m.facing }))
            : [],
          extraLorongMonsters: Array.isArray(this.extraLorongMonsters)
            ? this.extraLorongMonsters
                .filter((m) => m && m.sprite && m.sprite.visible && m.state !== 'death')
                .map((m) => ({ x: m.x, y: m.y, hp: m.hp, maxHp: m.maxHp, facing: m.facing }))
            : [],
          bedroomIntroPlayed: Boolean(this.bedroomIntroPlayed),
          vendorDialogueDone: Boolean(this.vendorDialogueDone),
          satpamDialogueDone: Boolean(this.satpamDialogueDone),
          ustadDialogueDone: Boolean(this.ustadDialogueDone),
          lorongEventTriggered: Boolean(this.lorongEventTriggered),
          lorongCutscenePlayed: Boolean(this.lorongCutscenePlayed),
          lorongOutroPending: Boolean(this.lorongOutroPending),
          lorongOutroStarted: Boolean(this.lorongOutroStarted),
          lorongMonster: {
            state: this.lorongMonsterState || 'lurking',
            hp: Number.isFinite(this.lorongMonsterHp) ? this.lorongMonsterHp : (this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 135),
            maxHp: this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 135,
            x: Number.isFinite(this.lorongMonsterX) ? this.lorongMonsterX : C.LORONG_MONSTER_X,
            y: Number.isFinite(this.lorongMonsterY) ? this.lorongMonsterY : C.LORONG_MONSTER_Y,
            facing: this.lorongMonsterFacing === -1 ? -1 : 1,
            revealed: Boolean(this.lorongMonsterRevealed),
            alpha: Number.isFinite(this.lorongMonsterAlpha) ? this.lorongMonsterAlpha : 1,
            revealProgress: Number.isFinite(this.lorongMonsterRevealProgress) ? this.lorongMonsterRevealProgress : 0,
          },
          kosGirl: {
            state: this.kosGirlState || 'walking',
            x: Number.isFinite(this.kosGirlX) ? this.kosGirlX : C.LORONG_GIRL_START_X,
            y: Number.isFinite(this.kosGirlY) ? this.kosGirlY : C.LORONG_GIRL_Y,
            arrived: Boolean(this.kosGirlArrived),
            fallFrame: Number.isFinite(this.kosGirlFallFrame) ? this.kosGirlFallFrame : 0,
            fallDir: this.kosGirlFallDir === -1 ? -1 : 1,
            flipX: this.kosGirlSprite ? Boolean(this.kosGirlSprite.flipX) : false,
          },
          monsterActive: Boolean(this.monsterActive),
          monster:
            this.monsterActive &&
            this.monsterSprite &&
            (this.monsterSprite.visible || this.monsterSprite._hiddenByArea)
              ? {
                  x: this.monsterSprite.x,
                  y: this.monsterSprite.y,
                  hp: this.monsterHp,
                  maxHp: this.monsterMaxHp,
                  state: this.monsterState,
                }
              : null,
          motorcycle: {
            triggered: Boolean(this.motorcycleTriggered),
            active: Boolean(this.motorcycleActive),
            dir: this.motorcycleDir,
            y: this.motorcycleY,
            phase: this.motorcyclePhase,
            phaseTimer: this.motorcyclePhaseTimer,
            rideStartX: this.motorcycleRideStartX,
            stopX: this.motorcycleStopX,
            usingStopSheet: Boolean(this.motorcycleUsingStopSheet),
            usingDepartSheet: Boolean(this.motorcycleUsingDepartSheet),
            sprite: snapshotSprite(this.motorcycleSprite),
          },
          begalCutscenePlayed: Boolean(this.begalCutscenePlayed),
          begalCutscenePending: Boolean(this.begalCutscenePending),
          begalCutsceneDelayTimer: this.begalCutsceneDelayTimer || 0,
          begalAllDefeated: Boolean(this.begalAllDefeated),
          riderDialogueAvailable: Boolean(this.riderDialogueAvailable),
          riderDialogueDone: Boolean(this.riderDialogueDone),
          begalCombatActive: Boolean(this.begalCombatActive),
          burningTire: snapshotSprite(this.burningTireSprite),
          begalMembers: {
            celurit: snapshotSprite(this.begalSprite),
            golok: snapshotSprite(this.begalGolokSprite),
            bat: snapshotSprite(this.begalBatSprite),
          },
          begalEnemies,
        },
      };
      payload.id = `save_${payload.savedAt || Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        const existing = this.readSavedGames().filter((item) => item.id !== payload.id);
        const nextList = [payload, ...existing].slice(0, C.MAX_SAVE_SLOTS || 8);
        window.localStorage.setItem(C.SAVE_KEY, JSON.stringify(payload));
        if (C.SAVES_LIST_KEY) {
          window.localStorage.setItem(C.SAVES_LIST_KEY, JSON.stringify(nextList));
        }
        this.selectedSaveId = payload.id;
      } catch (_err) {
        this.showSaveToast('Gagal menyimpan');
        return false;
      }
      this.syncPauseSaveButton();
      this.showSaveToast('Progress tersimpan');
      return true;
    }

    applyPendingWorldRestore() {
      const pending = this.pendingWorldRestore;
      if (!pending) return;

      if (pending.motorcycle && this.motorcycleSprite) {
        const moto = pending.motorcycle;
        if (moto.phase === 'departed') {
          this.motorcycleActive = false;
          this.motorcycleUsingDepartSheet = false;
          this.motorcycleSprite.setVisible(false);
          if (this.motorcycleExhaustEmitter) this.motorcycleExhaustEmitter.killAll();
          if (this.motorcycleShadow) this.motorcycleShadow.setVisible(false);
        } else if (moto.sprite && moto.sprite.visible) {
          const restoredY = Number.isFinite(this.motorcycleY) ? this.motorcycleY : moto.sprite.y;
          const depthOffset = (restoredY - C.ROAD_MIN_Y) * 0.01;
          this.motorcycleSprite.setPosition(moto.sprite.x, restoredY);
          this.motorcycleSprite.setFlipX(Boolean(moto.sprite.flipX));
          this.motorcycleSprite.setDepth(4 + depthOffset);
          this.motorcycleSprite.setVisible(true);
          if (moto.usingDepartSheet && this.textures.exists('motorcycle_depart_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_depart_sheet', 5);
            this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_DEPART_ORIGIN_Y);
            this.motorcycleUsingStopSheet = false;
            this.motorcycleUsingDepartSheet = true;
            this.motorcycleDepartStartX = moto.sprite.x;
            this.motorcycleLastX = moto.sprite.x;
            this.motorcycleDepartTimer = 0.88;
          } else if (moto.usingStopSheet && this.textures.exists('motorcycle_stop_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_stop_sheet', 5);
            this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_STOP_ORIGIN_Y);
            this.motorcycleUsingStopSheet = true;
            this.motorcycleUsingDepartSheet = false;
          } else if (this.textures.exists('motorcycle_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_sheet', 0);
            this.motorcycleSprite.setOrigin(0.5, 1);
            this.motorcycleUsingStopSheet = false;
            this.motorcycleUsingDepartSheet = false;
          }
          if (this.motorcycleShadow) {
            this.motorcycleShadow.setPosition(Math.round(moto.sprite.x), Math.round(restoredY) + 1);
            this.motorcycleShadow.setDepth(3 + depthOffset);
            this.motorcycleShadow.setVisible(true);
          }
        }
        pending.motorcycle = null;
      }

      if (pending.burningTire && this.burningTireSprite) {
        if (pending.burningTire.visible) {
          this.spawnBurningTireAt(
            pending.burningTire.x,
            pending.burningTire.y,
            pending.burningTire.flipX ? -1 : 1,
          );
        }
        pending.burningTire = null;
      }

      if (pending.begalMembers) {
        const members = pending.begalMembers;
        const deadSavedIds = new Set(
          Array.isArray(pending.begalEnemies)
            ? pending.begalEnemies
                .filter((e) => !e.isSummoned && (e.state === 'death' || e.hp <= 0))
                .map((e) => e.id)
            : [],
        );
        if (members.celurit && this.begalSprite) {
          if (members.celurit.visible && !deadSavedIds.has('celurit')) {
            this.spawnBegalAt(
              members.celurit.x,
              members.celurit.y,
              members.celurit.flipX ? 1 : -1,
            );
          } else {
            this.begalSprite.setVisible(false);
            if (this.begalShadow) this.begalShadow.setVisible(false);
          }
          members.celurit = null;
        }
        if (members.golok && this.begalGolokSprite) {
          if (members.golok.visible && !deadSavedIds.has('golok')) {
            const clampedY = Phaser.Math.Clamp(members.golok.y, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
            this.begalGolokSprite.setPosition(members.golok.x, clampedY);
            this.begalGolokSprite.setFlipX(Boolean(members.golok.flipX));
            this.begalGolokSprite.setScale(S.BEGAL_GOLOK_SCALE);
            this.begalGolokSprite.setVisible(true);
            if (this.anims.exists('begal-golok-idle')) {
              this.begalGolokSprite.play('begal-golok-idle', true);
            }
            const depthOffset = (clampedY - C.ROAD_MIN_Y) * 0.01;
            this.begalGolokSprite.setDepth(4 + depthOffset);
            if (this.begalGolokShadow) {
              this.begalGolokShadow.setPosition(Math.round(members.golok.x), Math.round(clampedY) + 1);
              this.begalGolokShadow.setDepth(3 + depthOffset);
              this.begalGolokShadow.setVisible(true);
            }
          } else {
            this.begalGolokSprite.setVisible(false);
            if (this.begalGolokShadow) this.begalGolokShadow.setVisible(false);
          }
          members.golok = null;
        }
        if (members.bat && this.begalBatSprite) {
          if (members.bat.visible && !deadSavedIds.has('bat')) {
            const clampedY = Phaser.Math.Clamp(members.bat.y, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
            this.begalBatSprite.setPosition(members.bat.x, clampedY);
            this.begalBatSprite.setFlipX(Boolean(members.bat.flipX));
            this.begalBatSprite.setScale(S.BEGAL_BAT_SCALE);
            this.begalBatSprite.setVisible(true);
            if (this.anims.exists('begal-bat-idle')) {
              this.begalBatSprite.play('begal-bat-idle', true);
            }
            const depthOffset = (clampedY - C.ROAD_MIN_Y) * 0.01;
            this.begalBatSprite.setDepth(4 + depthOffset);
            if (this.begalBatShadow) {
              this.begalBatShadow.setPosition(Math.round(members.bat.x), Math.round(clampedY) + 1);
              this.begalBatShadow.setDepth(3 + depthOffset);
              this.begalBatShadow.setVisible(true);
            }
          } else {
            this.begalBatSprite.setVisible(false);
            if (this.begalBatShadow) this.begalBatShadow.setVisible(false);
          }
          members.bat = null;
        }
        if (!members.celurit && !members.golok && !members.bat) {
          pending.begalMembers = null;
        }
      }

      if (!pending.begalMembers && Array.isArray(pending.begalEnemies) && pending.begalEnemies.length > 0) {
        const deathTexMap = {
          celurit: 'begal_celurit_death',
          golok: 'begal_golok_death',
          bat: 'begal_bat_death',
        };
        const scaleMap = {
          celurit: S.BEGAL_SCALE,
          golok: S.BEGAL_GOLOK_SCALE,
          bat: S.BEGAL_BAT_SCALE,
        };
        const storySpriteMap = {
          celurit: { sprite: this.begalSprite, shadow: this.begalShadow, frameH: S.BEGAL_FRAME_H },
          golok: { sprite: this.begalGolokSprite, shadow: this.begalGolokShadow, frameH: S.BEGAL_GOLOK_FRAME_H },
          bat: { sprite: this.begalBatSprite, shadow: this.begalBatShadow, frameH: S.BEGAL_BAT_FRAME_H },
        };

        // Wait until required death textures & story sprites finish decoding after page reload
        const notReady = pending.begalEnemies.some((saved) => {
          const isDead = saved.state === 'death' || saved.hp <= 0;
          if (!saved.isSummoned && !storySpriteMap[saved.id]?.sprite) return true;
          if (isDead && deathTexMap[saved.id] && !this.textures.exists(deathTexMap[saved.id])) return true;
          return false;
        });

        if (!notReady || performance.now() > pending.expireAt) {
          const storySaved = pending.begalEnemies.filter((e) => !e.isSummoned);
          const summonedSaved = pending.begalEnemies.filter((e) => e.isSummoned);
          const savedById = new Map(storySaved.map((e) => [e.id, e]));

          // Ensure story sprites are visible temporarily so activateBegalEnemies() picks them up
          for (let i = 0; i < storySaved.length; i += 1) {
            const s = storySaved[i];
            const entry = storySpriteMap[s.id];
            if (entry && entry.sprite) entry.sprite.setVisible(true);
          }

          if (storySaved.length > 0) {
            this.activateBegalEnemies();
          } else {
            this.resetBegalEnemies();
          }

          let hasAliveRestored = false;
          for (let i = 0; i < this.begalEnemies.length; i += 1) {
            const enemy = this.begalEnemies[i];
            const saved = savedById.get(enemy.id);
            if (!saved) {
              enemy.hp = 0;
              enemy.state = 'death';
              enemy.deathDone = true;
              if (enemy.sprite) enemy.sprite.setVisible(false);
              if (enemy.shadow) enemy.shadow.setVisible(false);
              if (enemy.hpBg) enemy.hpBg.setVisible(false);
              if (enemy.hpFill) enemy.hpFill.setVisible(false);
              continue;
            }
            const clampedY = Phaser.Math.Clamp(saved.y, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
            const facing = saved.facing === -1 ? -1 : 1;
            const depthOffset = (clampedY - C.ROAD_MIN_Y) * 0.01;
            enemy.facing = facing;
            if (enemy.sprite) {
              enemy.sprite.setPosition(saved.x, clampedY);
              enemy.sprite.setFlipX(facing === 1);
              enemy.sprite.setDepth(4 + depthOffset);
            }
            if (saved.state === 'death' || saved.hp <= 0) {
              enemy.hp = 0;
              enemy.state = 'death';
              enemy.attackPhase = 'none';
              enemy.deathDone = true;
              enemy.deathTimer = 0;
              if (enemy.hpBg) enemy.hpBg.setVisible(false);
              if (enemy.hpFill) enemy.hpFill.setVisible(false);
              const deathTex = deathTexMap[enemy.id];
              if (enemy.sprite) {
                enemy.sprite.clearTint();
                enemy.sprite.setRotation(0);
                enemy.sprite.setAlpha(1);
                enemy.sprite.setScale(enemy.baseScale);
                enemy.sprite.setVisible(true);
                if (deathTex && this.textures.exists(deathTex)) {
                  enemy.sprite.anims.stop();
                  enemy.sprite.setTexture(deathTex, 5);
                }
              }
              if (this.applyBegalKoShadow) {
                this.applyBegalKoShadow(enemy, 1);
              }
            } else {
              hasAliveRestored = true;
              enemy.hp = Math.min(enemy.maxHp, Math.max(1, saved.hp));
            }
          }

          // Restore defeated summoned begals so their corpses also stay where they fell
          for (let i = 0; i < summonedSaved.length; i += 1) {
            const saved = summonedSaved[i];
            if (saved.state !== 'death' && saved.hp > 0) continue;
            const deathTex = deathTexMap[saved.id];
            if (!deathTex || !this.textures.exists(deathTex)) continue;
            const clampedY = Phaser.Math.Clamp(saved.y, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
            const facing = saved.facing === -1 ? -1 : 1;
            const depthOffset = (clampedY - C.ROAD_MIN_Y) * 0.01;
            const baseScale = scaleMap[saved.id] || S.BEGAL_SCALE;
            const sp = this.add.sprite(saved.x, clampedY, deathTex, 5);
            sp.setOrigin(0.5, 1);
            sp.setScale(baseScale);
            sp.setFlipX(facing === 1);
            sp.setDepth(4 + depthOffset);
            const sh = this.textures.exists('player_ground_shadow')
              ? this.add.image(Math.round(saved.x), Math.round(clampedY), 'player_ground_shadow').setDepth(3 + depthOffset)
              : null;
            const corpse = {
              id: saved.id,
              uid: saved.uid || `restored-${i}`,
              isSummoned: true,
              sprite: sp,
              shadow: sh,
              weaponShadow: null,
              baseScale,
              frameH: storySpriteMap[saved.id]?.frameH || S.BEGAL_FRAME_H,
              hp: 0,
              maxHp: saved.maxHp || 15,
              state: 'death',
              attackPhase: 'none',
              facing,
              deathTimer: 0,
              deathDone: true,
              flashTimer: 0,
            };
            this.begalEnemies.push(corpse);
            if (this.applyBegalKoShadow) {
              this.applyBegalKoShadow(corpse, 1);
            }
          }

          this.begalCombatActive = Boolean(pending.begalCombatActive) && hasAliveRestored;
          pending.begalCombatActive = false;
          pending.begalEnemies = null;
        }
      }

      if (pending.monster && this.monsterSprite) {
        const m = pending.monster;
        if (m.state !== 'death' && m.state !== 'respawn' && m.hp > 0) {
          this.monsterActive = true;
          this.spawnMonster(true);
          this.monsterMaxHp = Number.isFinite(m.maxHp) ? m.maxHp : this.monsterMaxHp;
          this.monsterHp = Math.min(this.monsterMaxHp, Math.max(1, m.hp));
          this.monsterState = 'walk';
          this.monsterSprite.setPosition(m.x, Phaser.Math.Clamp(m.y, C.ROAD_MIN_Y, C.ROAD_MAX_Y));
        }
        pending.monster = null;
      }

      if (this.inBedroom || this.inKompleks || this.inLorong) {
        this.setCityEntitiesVisible(false);
      }

      const done =
        !pending.motorcycle &&
        !pending.burningTire &&
        !pending.begalMembers &&
        !pending.begalEnemies &&
        !pending.monster;
      if (done || performance.now() > pending.expireAt) {
        this.pendingWorldRestore = null;
      }
    }

    loadSavedGame(isAutoReload = false, saveId = null) {
      const save = this.readSavedGame(saveId);
      if (!save) {
        this.syncPauseSaveButton();
        return false;
      }

      // Reset bersih dulu agar tidak ada peluru, tween, atau flag sementara yang tersisa
      this.startNewGame({ skipIntro: true });

      const app = save.app || {};
      appState.form = app.form === 'knight' ? 'knight' : 'normal';
      appState.weapon = ['unarmed', 'knife', 'pistol'].includes(app.weapon) ? app.weapon : 'unarmed';
      appState.knightWeapon = app.knightWeapon === 'sword' ? 'sword' : 'unarmed';
      const maxHp = appState.form === 'knight' ? C.KNIGHT_MAX_HP : C.PLAYER_MAX_HP;
      appState.hp = Number.isFinite(app.hp) ? Phaser.Math.Clamp(app.hp, 1, maxHp) : maxHp;
      appState.knightHp = Number.isFinite(app.knightHp)
        ? Phaser.Math.Clamp(app.knightHp, 0, C.KNIGHT_MAX_HP)
        : C.KNIGHT_MAX_HP;
      appState.kills = Number.isFinite(app.kills) ? Math.max(0, Math.floor(app.kills)) : 0;
      appState.shotsCount = Number.isFinite(app.shotsCount) ? Math.max(0, Math.floor(app.shotsCount)) : 0;
      appState.ammo = Number.isFinite(app.ammo)
        ? Phaser.Math.Clamp(Math.floor(app.ammo), 0, C.PISTOL_MAX_AMMO)
        : C.PISTOL_MAX_AMMO;
      appState.pistolUnlocked = Boolean(app.pistolUnlocked);
      appState.humanTeleportUnlocked = Boolean(app.humanTeleportUnlocked);
      appState.humanTeleportTutorialDone = Boolean(app.humanTeleportTutorialDone);
      appState.humanMeleeTutorialDone = Boolean(app.humanMeleeTutorialDone);
      appState.wearingMask = Boolean(app.wearingMask);
      appState.cityIntroPopupDone = Boolean(app.cityIntroPopupDone);
      appState.cityMaskTutorialDone = Boolean(app.cityMaskTutorialDone);
      appState.begalCombatTutorialDone = Boolean(app.begalCombatTutorialDone);
      appState.lorongOutroDone = Boolean(app.lorongOutroDone);
      appState.teleportUnlockPopupDone = Boolean(app.teleportUnlockPopupDone);
      if (typeof app.selectedSummonEnemy === 'string' && app.selectedSummonEnemy) {
        this.setSelectedSummonEnemy(app.selectedSummonEnemy);
      } else {
        this.syncSelectedSummonHighlight();
      }
      appState.masterControl = Boolean(appState.devMode && appState.devMasterTransform);
      appState.location = app.location === 'desert' ? 'desert' : 'city';

      if (PG.hud && PG.hud.syncDevModeButtons) {
        PG.hud.syncDevModeButtons();
      }

      if (DOM.locationToggleBtn) {
        const locations = C.LOCATIONS || [];
        const locObj = locations.find((loc) => loc.id === appState.location);
        if (locObj) {
          DOM.locationToggleBtn.textContent = `LOKASI: ${locObj.shortLabel}`;
          DOM.locationToggleBtn.setAttribute('aria-label', `Lokasi saat ini: ${locObj.label}. Klik untuk mengganti.`);
        }
      }
      if (this.applyLocation) this.applyLocation();

      const p = save.player || {};
      this.playerGroundY = Number.isFinite(p.groundY)
        ? Phaser.Math.Clamp(p.groundY, C.ROAD_MIN_Y, C.ROAD_MAX_Y)
        : C.GROUND_Y;
      this.playerJumpZ = Number.isFinite(p.jumpZ) ? Math.max(0, p.jumpZ) : 0;
      this.playerJumpVz = Number.isFinite(p.jumpVz) ? p.jumpVz : 0;
      this.playerVy = Number.isFinite(p.vy) ? p.vy : 0;
      this.facing = p.facing === -1 ? -1 : 1;
      const px = Number.isFinite(p.x) ? p.x : this.worldWidth / 2;
      this.player.setPosition(px, this.playerGroundY - this.playerJumpZ);
      this.player.setFlipX(this.facing === -1);
      this.playerStartX = Number.isFinite(p.startX) ? p.startX : px;
      this.cameraX = Number.isFinite(p.cameraX) ? p.cameraX : px;
      this.cameraLookDir = p.cameraLookDir === -1 ? -1 : 1;
      this.cameraOffsetRatio = Number.isFinite(p.cameraOffsetRatio) ? p.cameraOffsetRatio : 0.2;
      this.humanPistolPhase = p.humanPistolPhase || (appState.weapon === 'pistol' ? 'aiming' : 'idle');
      this.humanKnifePhase = p.humanKnifePhase || (appState.weapon === 'knife' ? 'ready' : 'idle');
      this.knightSwordPhase = p.knightSwordPhase || (appState.knightWeapon === 'sword' ? 'ready' : 'idle');

      const w = save.world || {};
      this.inTrainingArena = Boolean(w.inTrainingArena);
      this.inBedroom = !this.inTrainingArena && Boolean(w.inBedroom);
      this.inLorong = !this.inTrainingArena && !this.inBedroom && Boolean(w.inLorong);
      this.inKompleks = !this.inTrainingArena && !this.inBedroom && !this.inLorong && Boolean(w.inKompleks);
      if (this.resetExtraLorongMonsters) this.resetExtraLorongMonsters();
      if (!this.inTrainingArena) {
        this._trainingPrevState = null;
      } else {
        appState.pistolUnlocked = true;
        appState.humanTeleportUnlocked = true;
      }
      this.bedroomIntroPlayed = w.inBedroom ? Boolean(w.bedroomIntroPlayed) : true;
      this.vendorDialogueDone = Boolean(w.vendorDialogueDone);
      this.satpamDialogueDone = Boolean(w.satpamDialogueDone);
      this.ustadDialogueDone = Boolean(w.ustadDialogueDone);
      this.bedroomIntroTimer = 0;
      this.isExitingBedroom = false;
      this.isExitingKompleks = false;
      this.isExitingLorong = false;
      this.isExitingCity = false;
      if (this.bedroomFadeEl) this.bedroomFadeEl.classList.remove('is-active');
      if (this.bedroomDoorEl) this.bedroomDoorEl.hidden = true;
      if (this.bedroomGalonEl) this.bedroomGalonEl.hidden = true;
      if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
      if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
      this.isDrinking = false;
      this.drinkAnimTimer = 0;
      this.isMaskEquipAnim = false;
      this.maskEquipAnimTimer = 0;
      this.maskEquipAnimElapsed = 0;
      this.maskEquipAnimDuration = 0;
      this.maskEquipAnimMode = 'equip';
      this.isHumanThrowing = false;
      this.humanAirThrowActive = false;
      this.humanAirThrowFacing = 0;
      this.humanThrowTimer = 0;
      this.humanThrowElapsed = 0;
      this.humanThrowDuration = 0.338;
      this.pendingHumanTeleportThrow = null;
      this.isHumanPickingUp = false;
      this.humanPickupTimer = 0;
      this.humanPickupDuration = 8 / 18;
      this.pendingHumanPickup = null;
      this.humanPickupAlign = null;
      this.humanFallActive = false;
      this.humanFallPeakZ = 0;
      this.humanFallLandingTimer = 0;
      this.humanFallLandingElapsed = 0;
      if (this.bedroomRadioEl) this.bedroomRadioEl.hidden = true;
      if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
      if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
      if (this.kompleksHomeEl) this.kompleksHomeEl.hidden = true;
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      if (this.lorongExitEl) this.lorongExitEl.hidden = true;
      this.hideKompleksPosterUi();
      if (this.cityReturnEl) this.cityReturnEl.hidden = true;
      this.syncVendorVisibility();
      this.syncBaksoCustomerVisibility();
      this.syncSatpamVisibility();
      this.syncBengkelMechanicVisibility();
      this.syncUstadVisibility();
      this.lorongEventTriggered = Boolean(w.lorongEventTriggered);
      this.lorongCutscenePlayed = Boolean(w.lorongCutscenePlayed);
      this.lorongOutroStarted = Boolean(w.lorongOutroStarted || appState.lorongOutroDone);
      this.lorongOutroPending = Boolean(w.lorongOutroPending && !appState.lorongOutroDone);
      this.lorongOutroDelayTimer = 0;
      this.lorongFocusActive = false;
      this.lorongFocusZoom = 1;
      this.lorongCutsceneDelayTimer = 0;
      if (this.kosGirlTalkEl) this.kosGirlTalkEl.hidden = true;
      if (w.lorongMonster) {
        const lm = w.lorongMonster;
        this.lorongMonsterState = lm.state || 'lurking';
        this.lorongMonsterStateTimer = 0;
        this.lorongMonsterMaxHp = Number.isFinite(lm.maxHp) ? lm.maxHp : (C.LORONG_MONSTER_MAX_HP || 135);
        this.lorongMonsterHp = Number.isFinite(lm.hp) ? Phaser.Math.Clamp(lm.hp, 0, this.lorongMonsterMaxHp) : this.lorongMonsterMaxHp;
        if (Number.isFinite(lm.x)) this.lorongMonsterX = lm.x;
        if (Number.isFinite(lm.y)) this.lorongMonsterY = lm.y;
        this.lorongMonsterFacing = lm.facing === -1 ? -1 : 1;
        this.lorongMonsterRevealed = Boolean(lm.revealed);
        this.lorongMonsterAlpha = Number.isFinite(lm.alpha) ? lm.alpha : 1;
        this.lorongMonsterRevealProgress = Number.isFinite(lm.revealProgress) ? lm.revealProgress : (this.lorongMonsterRevealed ? 1 : 0);
        if (this.lorongMonsterState === 'death' || this.lorongMonsterHp <= 0) {
          this.lorongMonsterState = 'death';
          this.lorongMonsterDeathTimer = 99;
          this.lorongMonsterDeathDustAcc = 0;
          if (this.lorongMonsterSprite) this.lorongMonsterSprite.setVisible(false);
          if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(false);
          if (this.lorongMonsterAuraGfx) this.lorongMonsterAuraGfx.clear();
          if (this.lorongMonsterEyeGfx) this.lorongMonsterEyeGfx.clear();
          if (this.lorongMonsterRevealGfx) this.lorongMonsterRevealGfx.clear();
          if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
          if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
          if (!this.inTrainingArena && !appState.lorongOutroDone) {
            this.lorongOutroPending = true;
            this.lorongOutroStarted = false;
          }
        }
      } else if (appState.lorongOutroDone || appState.humanTeleportTutorialDone) {
        // Kompatibilitas save lama: jangan ulang cutscene jika tutorial teleport sudah selesai
        this.lorongCutscenePlayed = true;
        this.lorongEventTriggered = true;
      }
      if (w.kosGirl) {
        const kg = w.kosGirl;
        this.kosGirlState = kg.state || (appState.lorongOutroDone ? 'entered' : 'walking');
        if (this.kosGirlState === 'standing' || this.kosGirlState === 'escort' || this.kosGirlState === 'enter_door') {
          this.kosGirlState = 'entered';
        }
        if (Number.isFinite(kg.x)) this.kosGirlX = kg.x;
        if (Number.isFinite(kg.y)) this.kosGirlY = kg.y;
        this.kosGirlArrived = Boolean(kg.arrived);
        this.kosGirlFallFrame = Number.isFinite(kg.fallFrame) ? kg.fallFrame : 0;
        this.kosGirlFallDir = kg.fallDir === -1 ? -1 : 1;
        const restoredFlipX =
          this.kosGirlState === 'fallen' && (this.lorongCutscenePlayed || this.lorongOutroPending)
            ? true
            : typeof kg.flipX === 'boolean'
              ? kg.flipX
              : this.player ? this.player.x > this.kosGirlX : false;
        this.kosGirlEscortVx = 0;
        this.kosGirlEscortVy = 0;
        this.kosGirlEscortMoving = false;
        this.kosGirlEnterPhase = 'walk_to_door';
        this.kosGirlEnterTimer = 0;
        this.lorongDoorOpenAmount = 0;
        if (this.kosGirlSprite) {
          this.kosGirlSprite.setFlipX(restoredFlipX);
          this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
          this.kosGirlSprite.setAlpha(this.kosGirlState === 'entered' ? 0 : 1);
          this.kosGirlSprite.clearTint();
          if (this.kosGirlState === 'fallen' && this.textures.exists('kos_girl_fall')) {
            this.kosGirlSprite.setTexture('kos_girl_fall', 14);
            this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
          } else if (this.kosGirlState === 'escort' && this.textures.exists('kos_girl_idle')) {
            this.kosGirlSprite.setTexture('kos_girl_idle');
            this.kosGirlSprite.setOrigin(0.5, 1);
          }
        }
      }
      this.syncKosGirlVisibility(false);
      this.syncLocationButtonLabel();
      if (this.applyLocation) this.applyLocation();
      const moto = w.motorcycle || {};
      this.motorcycleTriggered = Boolean(moto.triggered);
      this.motorcycleActive = Boolean(moto.active);
      this.motorcycleDir = moto.dir === -1 ? -1 : 1;
      const motoMinY = C.ROAD_MIN_Y + 13;
      const motoMaxY = C.ROAD_MAX_Y - 13;
      this.motorcycleY = Number.isFinite(moto.y)
        ? Phaser.Math.Clamp(moto.y, motoMinY, motoMaxY)
        : C.GROUND_Y;
      this.motorcyclePhase = moto.phase || 'idle';
      this.motorcyclePhaseTimer = Number.isFinite(moto.phaseTimer) ? moto.phaseTimer : 0;
      this.motorcycleRideStartX = Number.isFinite(moto.rideStartX) ? moto.rideStartX : 0;
      this.motorcycleStopX = Number.isFinite(moto.stopX) ? moto.stopX : 0;
      this.motorcycleUsingStopSheet = Boolean(moto.usingStopSheet);
      this.motorcycleUsingDepartSheet = Boolean(moto.usingDepartSheet);

      this.begalCutscenePlayed = Boolean(w.begalCutscenePlayed);
      this.begalCutscenePending = Boolean(w.begalCutscenePending);
      this.begalCutsceneDelayTimer = Number.isFinite(w.begalCutsceneDelayTimer)
        ? w.begalCutsceneDelayTimer
        : 0;
      this.begalAllDefeated = Boolean(w.begalAllDefeated);
      this.riderDialogueDone = Boolean(w.riderDialogueDone);
      this.riderDialogueAvailable = Boolean(w.riderDialogueAvailable) && !this.riderDialogueDone;
      this.monsterActive = Boolean(w.monsterActive);

      this.pendingWorldRestore = {
        motorcycle: moto,
        burningTire: w.burningTire || null,
        begalMembers: w.begalMembers || null,
        begalCombatActive: Boolean(w.begalCombatActive),
        begalEnemies:
          Array.isArray(w.begalEnemies) && w.begalEnemies.length > 0 ? w.begalEnemies : null,
        monster: w.monster || null,
        expireAt: performance.now() + 4000,
      };
      this.applyPendingWorldRestore();
      if (this.inTrainingArena) {
        if (this.stopHumanTeleportTutorial) this.stopHumanTeleportTutorial();
        if (this.stopHumanMeleeTutorial) this.stopHumanMeleeTutorial();
        if (this.stopCityMaskTutorial) this.stopCityMaskTutorial();
        if (this.stopBegalCombatTutorial) this.stopBegalCombatTutorial();
        if (this.syncHumanTutorialDim) this.syncHumanTutorialDim();
        if (this.setCityEntitiesVisible) this.setCityEntitiesVisible(false);
        if (this.syncKosGirlVisibility) this.syncKosGirlVisibility(false);
        if (
          this.lorongMonsterSprite &&
          this.lorongMonsterState !== 'death' &&
          (this.lorongMonsterHp || 0) > 0
        ) {
          this.lorongMonsterSprite.clearTint();
          this.lorongMonsterSprite.setAngle(0);
          this.lorongMonsterSprite.setAlpha(1);
          this.lorongMonsterSprite.setPosition(this.lorongMonsterX, this.lorongMonsterY);
          this.lorongMonsterSprite.setFlipX(this.lorongMonsterFacing > 0);
          this.lorongMonsterSprite.setVisible(true);
          if (this.lorongMonsterShadow) {
            this.lorongMonsterShadow.setAlpha(0.78);
            this.lorongMonsterShadow.setVisible(true);
          }
        }
        if (Array.isArray(w.extraMonsters) && this.spawnExtraMonster) {
          for (let i = 0; i < w.extraMonsters.length; i += 1) {
            const em = w.extraMonsters[i];
            if (this.spawnExtraMonster(i) && this.extraMonsters && this.extraMonsters.length > 0) {
              const spawned = this.extraMonsters[this.extraMonsters.length - 1];
              if (Number.isFinite(em.x) && Number.isFinite(em.y)) {
                spawned.sprite.setPosition(em.x, em.y);
                if (spawned.shadow) spawned.shadow.setPosition(em.x, em.y + 1);
                if (spawned.darkAura) spawned.darkAura.setPosition(em.x, em.y);
              }
              if (Number.isFinite(em.maxHp)) spawned.maxHp = em.maxHp;
              if (Number.isFinite(em.hp)) spawned.hp = Phaser.Math.Clamp(em.hp, 1, spawned.maxHp);
              if (em.facing === -1 || em.facing === 1) {
                spawned.facing = em.facing;
                spawned.sprite.setFlipX(em.facing === -1);
                if (spawned.darkAura) spawned.darkAura.setFlipX(em.facing === -1);
              }
            }
          }
        }
        if (Array.isArray(w.extraLorongMonsters) && this.spawnExtraLorongMonster) {
          for (let i = 0; i < w.extraLorongMonsters.length; i += 1) {
            const lm = w.extraLorongMonsters[i];
            if (this.spawnExtraLorongMonster(i) && this.extraLorongMonsters && this.extraLorongMonsters.length > 0) {
              const spawned = this.extraLorongMonsters[this.extraLorongMonsters.length - 1];
              if (Number.isFinite(lm.x)) spawned.x = lm.x;
              if (Number.isFinite(lm.y)) spawned.y = lm.y;
              spawned.sprite.setPosition(spawned.x, spawned.y);
              if (spawned.shadow) spawned.shadow.setPosition(spawned.x, spawned.y + 0.5);
              if (Number.isFinite(lm.maxHp)) spawned.maxHp = lm.maxHp;
              if (Number.isFinite(lm.hp)) spawned.hp = Phaser.Math.Clamp(lm.hp, 1, spawned.maxHp);
              if (lm.facing === -1 || lm.facing === 1) {
                spawned.facing = lm.facing;
                spawned.sprite.setFlipX(lm.facing > 0);
              }
            }
          }
        }
        if (this.applyLocation) this.applyLocation();
        if (this.applyViewportSize) {
          const stageEl = document.getElementById('game-stage');
          const sw = stageEl ? stageEl.clientWidth : this.scale.width;
          const sh = stageEl ? stageEl.clientHeight : this.scale.height;
          this.applyViewportSize(sw, sh);
        }
      }
      if (this.syncTrainingSummonPanel) this.syncTrainingSummonPanel();

      this.updateCamera(0, true);
      this.syncActiveFormSprite(0, this.playerJumpZ === 0, 0);
      PG.hud.resetHudCache();
      PG.hud.syncHud();
      this.syncPauseSaveButton();

      if (!isAutoReload) {
        this.showNotice('Progress dimuat!');
      }
      return true;
    }

    syncLocationButtonLabel() {
      if (!DOM.locationToggleBtn) return;
      if (this.inTrainingArena) {
        DOM.locationToggleBtn.textContent = 'LOKASI: ARENA LATIHAN';
        DOM.locationToggleBtn.setAttribute('aria-label', 'Lokasi saat ini: Arena Latihan.');
        return;
      }
      if (this.inBedroom) {
        DOM.locationToggleBtn.textContent = 'LOKASI: RUMAH';
        DOM.locationToggleBtn.setAttribute('aria-label', 'Lokasi saat ini: Rumah (Malam). Klik untuk keluar.');
        return;
      }
      if (this.inLorong) {
        DOM.locationToggleBtn.textContent = 'LOKASI: KOS KOSAN';
        DOM.locationToggleBtn.setAttribute('aria-label', 'Lokasi saat ini: Kos Kosan.');
        return;
      }
      if (this.inKompleks) {
        DOM.locationToggleBtn.textContent = 'LOKASI: PERUMAHAN';
        DOM.locationToggleBtn.setAttribute('aria-label', 'Lokasi saat ini: Perumahan.');
        return;
      }
      const locations = C.LOCATIONS || [];
      const locObj = locations.find((loc) => loc.id === appState.location);
      if (locObj) {
        DOM.locationToggleBtn.textContent = `LOKASI: ${locObj.shortLabel}`;
        DOM.locationToggleBtn.setAttribute('aria-label', `Lokasi saat ini: ${locObj.label}. Klik untuk mengganti.`);
      }
    }

    ensureBedroomDoorEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bedroomDoorEl && this.bedroomDoorEl.parentNode === stageEl) {
        return this.bedroomDoorEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt bedroom-door-prompt';
      btn.innerHTML = '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">KELUAR</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearBedroomDoor()) return;
        event.preventDefault();
        event.stopPropagation();
        this.exitBedroomToKompleks();
      });
      stageEl.appendChild(btn);
      this.bedroomDoorEl = btn;
      return btn;
    }

    ensureBedroomFadeEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bedroomFadeEl && this.bedroomFadeEl.parentNode === stageEl) {
        return this.bedroomFadeEl;
      }
      const fade = document.createElement('div');
      fade.className = 'bedroom-fade';
      fade.setAttribute('aria-hidden', 'true');
      stageEl.appendChild(fade);
      this.bedroomFadeEl = fade;
      return fade;
    }

    isNearBedroomDoor() {
      if (!this.inBedroom || !this.player) return false;
      if (this.playerGroundY > C.BEDROOM_DOOR_MAX_Y) return false;
      return (
        this.player.x >= C.BEDROOM_DOOR_TRIGGER_X ||
        (this.playerGroundY > C.BEDROOM_GALON_MAX_Y &&
          this.player.x >= C.BEDROOM_DOOR_TRIGGER_X - 8)
      );
    }

    drawBedroomArrowGfx(gfx, isNear) {
      if (!gfx || gfx._isNear === isNear) return;
      gfx._isNear = isNear;
      gfx.clear();
      const grid = [
        'OOOOOOOOOOO',
        'OWWWWWWWWGO',
        '.OWWWWWWGO.',
        '..OWWWWGO..',
        '...OWWGO...',
        '....OGO....',
        '.....O.....',
      ];
      const colors = isNear
        ? { O: 0x111318, W: 0xfacc15, G: 0xeab308 }
        : { O: 0x111318, W: 0xffffff, G: 0xe2e6ee };
      const p = 0.44;
      const w = grid[0].length * p;
      const h = grid.length * p;
      for (let r = 0; r < grid.length; r += 1) {
        for (let c = 0; c < grid[r].length; c += 1) {
          const ch = grid[r][c];
          if (colors[ch] === undefined) continue;
          gfx.fillStyle(colors[ch], 1);
          gfx.fillRect(c * p - w * 0.5, r * p - h, p, p);
        }
      }
    }

    ensureBedroomGalonArrowGfx() {
      if (!this.bedroomGalonGlowGfx) {
        const glow = this.add.graphics();
        glow.setDepth(2.49);
        glow.fillStyle(0xeab308, 0.24);
        glow.fillEllipse(0, -1.6, 8.6, 6.2);
        glow.fillStyle(0xfacc15, 0.38);
        glow.fillEllipse(0, -1.6, 6.2, 4.4);
        glow.setVisible(false);
        this.bedroomGalonGlowGfx = glow;
      }
      if (!this.bedroomGalonArrowGfx) {
        const gfx = this.add.graphics();
        gfx.setDepth(2.5);
        this.drawBedroomArrowGfx(gfx, false);
        gfx.setVisible(false);
        this.bedroomGalonArrowGfx = gfx;
      }
      return this.bedroomGalonArrowGfx;
    }

    ensureBedroomGalonEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bedroomGalonEl && this.bedroomGalonEl.parentNode === stageEl) {
        return this.bedroomGalonEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'radio-arrow-indicator bedroom-galon-indicator';
      btn.setAttribute('aria-label', 'Periksa galon');
      btn.hidden = true;
      const handleGalonInteract = (event) => {
        if (!this.canInteractBedroomGalon() || !this.isNearBedroomGalon()) return;
        event.preventDefault();
        event.stopPropagation();
        this.startBedroomGalonDrink();
      };
      btn.addEventListener('pointerdown', handleGalonInteract);
      btn.addEventListener('click', handleGalonInteract);
      stageEl.appendChild(btn);
      this.bedroomGalonEl = btn;
      return btn;
    }

    canInteractBedroomGalon() {
      return Boolean(
        this.inBedroom &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingBedroom &&
          !this.isDrinking &&
          this.bedroomIntroPlayed &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
    }

    tryInteractBedroomGalon() {
      if (!this.canInteractBedroomGalon() || !this.isNearBedroomGalon()) return false;
      return this.startBedroomGalonDrink();
    }

    startBedroomGalonDrink() {
      if (!this.canInteractBedroomGalon()) return false;
      if (appState.form === 'knight') {
        if (this.showNotice) {
          this.showNotice('Kembali ke wujud manusia dulu untuk minum [CapsLock]');
        }
        return true;
      }
      this.facing = C.BEDROOM_GALON_X >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      this.isDrinking = true;
      this.drinkAnimTimer = ((S.HUMAN_DRINK_FRAME_COUNT || 11) - 1) * 0.125 + 1.5 + 0.25;
      this.wasPlayerControlLocked = true;
      if (this.bedroomGalonEl) this.bedroomGalonEl.hidden = true;
      if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
      if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
      if (this.humanDrinkSprite && this.anims.exists('human-drink')) {
        this.humanDrinkSprite.setVisible(true);
        this.humanDrinkSprite.setFrame(0);
        this.humanDrinkSprite.play('human-drink', true);
      }
      return true;
    }

    isNearBedroomGalon() {
      if (!this.inBedroom || !this.player) return false;
      const x = this.player.x;
      const y = this.playerGroundY;
      if (x < C.BEDROOM_GALON_X - C.BEDROOM_GALON_MAX_DX || x >= C.BEDROOM_DOOR_TRIGGER_X) {
        return false;
      }
      // Di sisi kiri/depan galon (jauh dari pintu), beri toleransi Y lebih longgar
      const maxY = x < C.BEDROOM_DOOR_TRIGGER_X - 8 ? C.BEDROOM_GALON_MAX_Y + 6 : C.BEDROOM_GALON_MAX_Y;
      return y <= maxY;
    }

    syncBedroomGalonPrompt() {
      if (!this.canInteractBedroomGalon()) {
        if (this.bedroomGalonEl && !this.bedroomGalonEl.hidden) {
          this.bedroomGalonEl.hidden = true;
        }
        if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
        if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
        return;
      }
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.BEDROOM_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.BEDROOM_GALON_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.BEDROOM_GALON_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        if (this.bedroomGalonEl) this.bedroomGalonEl.hidden = true;
        if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
        if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
        return;
      }
      const isNear = this.isNearBedroomGalon();
      const arrowGfx = this.ensureBedroomGalonArrowGfx();
      const timeSec = (this.time ? this.time.now : performance.now()) * 0.001;
      const bobOffset = (Math.sin((timeSec * Math.PI * 2) / 1.6) - 1) * 0.6;
      const arrowY = C.BEDROOM_GALON_PROMPT_Y + bobOffset;
      if (arrowGfx) {
        this.drawBedroomArrowGfx(arrowGfx, isNear);
        arrowGfx.setPosition(C.BEDROOM_GALON_X, arrowY);
        arrowGfx.setAlpha(1);
        arrowGfx.setVisible(true);
      }
      if (this.bedroomGalonGlowGfx) {
        this.bedroomGalonGlowGfx.setPosition(C.BEDROOM_GALON_X, arrowY);
        this.bedroomGalonGlowGfx.setAlpha(1);
        this.bedroomGalonGlowGfx.setVisible(isNear);
      }
      const el = this.ensureBedroomGalonEl();
      if (!el) return;
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    syncBedroomDoorPrompt() {
      const canShow = Boolean(
        this.inBedroom &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingBedroom &&
          this.bedroomIntroPlayed &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.bedroomDoorEl && !this.bedroomDoorEl.hidden) {
          this.bedroomDoorEl.hidden = true;
        }
        return;
      }
      const el = this.ensureBedroomDoorEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.BEDROOM_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.BEDROOM_DOOR_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.BEDROOM_DOOR_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isNearBedroomDoor();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    tryExitBedroom() {
      if (!this.inBedroom || this.isExitingBedroom || !this.bedroomIntroPlayed) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isNearBedroomDoor()) return false;
      this.exitBedroomToKompleks();
      return true;
    }

    ensureBedroomRadioArrowGfx() {
      if (!this.bedroomRadioGlowGfx) {
        const glow = this.add.graphics();
        glow.setDepth(2.49);
        glow.fillStyle(0xeab308, 0.24);
        glow.fillEllipse(0, -1.6, 8.6, 6.2);
        glow.fillStyle(0xfacc15, 0.38);
        glow.fillEllipse(0, -1.6, 6.2, 4.4);
        glow.setVisible(false);
        this.bedroomRadioGlowGfx = glow;
      }
      if (!this.bedroomRadioArrowGfx) {
        const gfx = this.add.graphics();
        gfx.setDepth(2.5);
        this.drawBedroomArrowGfx(gfx, false);
        gfx.setVisible(false);
        this.bedroomRadioArrowGfx = gfx;
      }
      return this.bedroomRadioArrowGfx;
    }

    ensureBedroomRadioEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bedroomRadioEl && this.bedroomRadioEl.parentNode === stageEl) {
        return this.bedroomRadioEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'radio-arrow-indicator';
      btn.setAttribute('aria-label', 'Dengarkan radio');
      btn.hidden = true;
      const handleRadioInteract = (event) => {
        if (!this.canInteractBedroomRadio() || !this.isNearBedroomRadio()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openBedroomRadioDialogue();
      };
      btn.addEventListener('pointerdown', handleRadioInteract);
      btn.addEventListener('click', handleRadioInteract);
      stageEl.appendChild(btn);
      this.bedroomRadioEl = btn;
      return btn;
    }

    canInteractBedroomRadio() {
      return Boolean(
        this.inBedroom &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingBedroom &&
          this.bedroomIntroPlayed &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
    }

    isNearBedroomRadio() {
      if (!this.inBedroom || !this.player) return false;
      const dx = Math.abs(this.player.x - C.BEDROOM_RADIO_X);
      return dx <= C.BEDROOM_RADIO_MAX_DX && this.playerGroundY <= C.BEDROOM_RADIO_MAX_Y;
    }

    tryInteractBedroomRadio() {
      if (!this.canInteractBedroomRadio() || !this.isNearBedroomRadio()) return false;
      return this.openBedroomRadioDialogue();
    }

    openBedroomRadioDialogue() {
      const variants =
        PG.dialogue && Array.isArray(PG.dialogue.BEDROOM_RADIO_NEWS_VARIANTS)
          ? PG.dialogue.BEDROOM_RADIO_NEWS_VARIANTS
          : [];
      const fallbackLines = PG.dialogue && PG.dialogue.BEDROOM_RADIO_LINES;
      if (!this.canInteractBedroomRadio() || (!variants.length && !fallbackLines)) {
        return false;
      }
      const lines = variants.length
        ? variants[this.bedroomRadioNewsIndex % variants.length]
        : fallbackLines;
      if (variants.length) {
        this.bedroomRadioNewsIndex = (this.bedroomRadioNewsIndex + 1) % variants.length;
      }
      this.facing = C.BEDROOM_RADIO_X >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      if (this.bedroomRadioEl) this.bedroomRadioEl.hidden = true;
      if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
      if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
      if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('radio', { loop: true });
      return PG.dialogue.open(lines, {
        onComplete: () => {
          if (PG.audio && PG.audio.stopRadioSfx) PG.audio.stopRadioSfx();
          this.bedroomRadioDone = true;
          this.syncBedroomRadioIndicator();
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    syncBedroomRadioIndicator() {
      if (!this.canInteractBedroomRadio()) {
        if (this.bedroomRadioEl && !this.bedroomRadioEl.hidden) {
          this.bedroomRadioEl.hidden = true;
        }
        if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
        if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
        return;
      }
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.BEDROOM_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.BEDROOM_RADIO_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.BEDROOM_RADIO_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        if (this.bedroomRadioEl) this.bedroomRadioEl.hidden = true;
        if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
        if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
        return;
      }
      const isNear = this.isNearBedroomRadio();
      const arrowGfx = this.ensureBedroomRadioArrowGfx();
      const timeSec = (this.time ? this.time.now : performance.now()) * 0.001;
      const bobOffset = (Math.sin((timeSec * Math.PI * 2) / 1.6) - 1) * 0.6;
      const arrowY = C.BEDROOM_RADIO_PROMPT_Y + bobOffset;
      const doneAlpha = this.bedroomRadioDone ? (isNear ? 0.65 : 0.45) : 1;
      if (arrowGfx) {
        this.drawBedroomArrowGfx(arrowGfx, isNear);
        arrowGfx.setPosition(C.BEDROOM_RADIO_X, arrowY);
        arrowGfx.setAlpha(doneAlpha);
        arrowGfx.setVisible(true);
      }
      if (this.bedroomRadioGlowGfx) {
        this.bedroomRadioGlowGfx.setPosition(C.BEDROOM_RADIO_X, arrowY);
        this.bedroomRadioGlowGfx.setAlpha(doneAlpha);
        this.bedroomRadioGlowGfx.setVisible(isNear);
      }
      const el = this.ensureBedroomRadioEl();
      if (!el) return;
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-near', isNear);
      el.classList.toggle('is-done', Boolean(this.bedroomRadioDone));
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    ensureKompleksPosterArrowGfx() {
      if (!this.kompleksPosterGlowGfx) {
        const glow = this.add.graphics();
        glow.setDepth(2.49);
        glow.fillStyle(0xeab308, 0.24);
        glow.fillEllipse(0, -1.6, 8.6, 6.2);
        glow.fillStyle(0xfacc15, 0.38);
        glow.fillEllipse(0, -1.6, 6.2, 4.4);
        glow.setVisible(false);
        this.kompleksPosterGlowGfx = glow;
      }
      if (!this.kompleksPosterArrowGfx) {
        const gfx = this.add.graphics();
        gfx.setDepth(2.5);
        this.drawBedroomArrowGfx(gfx, false);
        gfx.setVisible(false);
        this.kompleksPosterArrowGfx = gfx;
      }
      return this.kompleksPosterArrowGfx;
    }

    ensureKompleksPosterEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kompleksPosterEl && this.kompleksPosterEl.parentNode === stageEl) {
        return this.kompleksPosterEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'radio-arrow-indicator';
      btn.setAttribute('aria-label', 'Periksa poster orang hilang');
      btn.hidden = true;
      const handlePosterInteract = (event) => {
        if (!this.canInteractKompleksPoster() || !this.isNearKompleksPoster()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openKompleksPosterPopup();
      };
      btn.addEventListener('pointerdown', handlePosterInteract);
      btn.addEventListener('click', handlePosterInteract);
      stageEl.appendChild(btn);
      this.kompleksPosterEl = btn;
      return btn;
    }

    ensureKompleksPosterPopupEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kompleksPosterPopupEl && this.kompleksPosterPopupEl.parentNode === stageEl) {
        return this.kompleksPosterPopupEl;
      }
      const overlay = document.createElement('div');
      overlay.className = 'poster-popup';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Poster orang hilang');
      overlay.hidden = true;
      overlay.innerHTML =
        '<div class="poster-popup__card">' +
        '<img class="poster-popup__img" src="assets/bg/poster-hilang.png" alt="Poster Orang Hilang" draggable="false">' +
        '<div class="poster-popup__caption">' +
        '<div class="poster-popup__title">DIMAS PRASETYO (21 TH) — MAHASISWA</div>' +
        '<p class="poster-popup__body">Terakhir terlihat 14 hari lalu di dekat persimpangan jalan, usai pulang kerja paruh waktu pukul 22.15 WIB. Hanya motor dan tas kuliahnya yang ditemukan tergeletak di tepi selokan — tanpa bercak darah, tanpa suara, tanpa saksi.</p>' +
        '<p class="poster-popup__plea">Ibunya masih membuka pintu teras setiap malam. Kalau melihatnya, tolong kabari keluarga...</p>' +
        '</div>' +
        '<button type="button" class="poster-popup__close">' +
        '<span class="poster-popup__key">E / ESC</span>' +
        '<span>TUTUP</span>' +
        '</button>' +
        '</div>';
      overlay.addEventListener('pointerdown', (event) => {
        if (event.target === overlay || event.target.closest('.poster-popup__close')) {
          event.preventDefault();
          event.stopPropagation();
          this.closeKompleksPosterPopup();
        }
      });
      stageEl.appendChild(overlay);
      this.kompleksPosterPopupEl = overlay;
      return overlay;
    }

    isKompleksPosterPopupOpen() {
      return Boolean(this.kompleksPosterPopupOpen);
    }

    hideKompleksPosterUi() {
      this.kompleksPosterPopupOpen = false;
      if (this.kompleksPosterPopupEl) this.kompleksPosterPopupEl.hidden = true;
      if (this.kompleksPosterEl) this.kompleksPosterEl.hidden = true;
      if (this.kompleksPosterArrowGfx) this.kompleksPosterArrowGfx.setVisible(false);
      if (this.kompleksPosterGlowGfx) this.kompleksPosterGlowGfx.setVisible(false);
    }

    canInteractKompleksPoster() {
      return Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingKompleks &&
          !this.kompleksPosterPopupOpen &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
    }

    isNearKompleksPoster() {
      if (!this.inKompleks || !this.player) return false;
      const dx = Math.abs(this.player.x - C.KOMPLEKS_POSTER_X);
      return dx <= C.KOMPLEKS_POSTER_MAX_DX && this.playerGroundY <= C.KOMPLEKS_POSTER_MAX_Y;
    }

    tryInteractKompleksPoster() {
      if (!this.canInteractKompleksPoster() || !this.isNearKompleksPoster()) return false;
      return this.openKompleksPosterPopup();
    }

    openKompleksPosterPopup() {
      if (!this.canInteractKompleksPoster()) return false;
      const overlay = this.ensureKompleksPosterPopupEl();
      if (!overlay) return false;
      this.facing = C.KOMPLEKS_POSTER_X >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      this.kompleksPosterPopupOpen = true;
      if (this.kompleksPosterEl) this.kompleksPosterEl.hidden = true;
      if (this.kompleksPosterArrowGfx) this.kompleksPosterArrowGfx.setVisible(false);
      if (this.kompleksPosterGlowGfx) this.kompleksPosterGlowGfx.setVisible(false);
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      overlay.hidden = false;
      return true;
    }

    closeKompleksPosterPopup() {
      if (!this.kompleksPosterPopupOpen) return false;
      this.kompleksPosterPopupOpen = false;
      if (this.kompleksPosterPopupEl) this.kompleksPosterPopupEl.hidden = true;
      const isFirstRead = !this.kompleksPosterDone;
      this.kompleksPosterDone = true;
      const lines = PG.dialogue && PG.dialogue.POSTER_HILANG_LINES;
      if (isFirstRead && Array.isArray(lines) && lines.length && PG.dialogue && PG.dialogue.open) {
        PG.dialogue.open(lines, {
          isKnight: appState.form === 'knight',
          onComplete: () => {
            this.syncKompleksPosterIndicator();
            const stageEl = document.getElementById('game-stage');
            if (stageEl) stageEl.focus({ preventScroll: true });
          },
        });
        return true;
      }
      this.syncKompleksPosterIndicator();
      const stageEl = document.getElementById('game-stage');
      if (stageEl) stageEl.focus({ preventScroll: true });
      return true;
    }

    syncKompleksPosterIndicator() {
      if (!this.canInteractKompleksPoster()) {
        if (this.kompleksPosterEl && !this.kompleksPosterEl.hidden) {
          this.kompleksPosterEl.hidden = true;
        }
        if (this.kompleksPosterArrowGfx) this.kompleksPosterArrowGfx.setVisible(false);
        if (this.kompleksPosterGlowGfx) this.kompleksPosterGlowGfx.setVisible(false);
        return;
      }
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.KOMPLEKS_POSTER_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.KOMPLEKS_POSTER_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        if (this.kompleksPosterEl) this.kompleksPosterEl.hidden = true;
        if (this.kompleksPosterArrowGfx) this.kompleksPosterArrowGfx.setVisible(false);
        if (this.kompleksPosterGlowGfx) this.kompleksPosterGlowGfx.setVisible(false);
        return;
      }
      const isNear = this.isNearKompleksPoster();
      const arrowGfx = this.ensureKompleksPosterArrowGfx();
      const timeSec = (this.time ? this.time.now : performance.now()) * 0.001;
      const bobOffset = (Math.sin((timeSec * Math.PI * 2) / 1.6) - 1) * 0.6;
      const arrowY = C.KOMPLEKS_POSTER_PROMPT_Y + bobOffset;
      const doneAlpha = this.kompleksPosterDone ? (isNear ? 0.65 : 0.45) : 1;
      if (arrowGfx) {
        this.drawBedroomArrowGfx(arrowGfx, isNear);
        arrowGfx.setPosition(C.KOMPLEKS_POSTER_X, arrowY);
        arrowGfx.setAlpha(doneAlpha);
        arrowGfx.setVisible(true);
      }
      if (this.kompleksPosterGlowGfx) {
        this.kompleksPosterGlowGfx.setPosition(C.KOMPLEKS_POSTER_X, arrowY);
        this.kompleksPosterGlowGfx.setAlpha(doneAlpha);
        this.kompleksPosterGlowGfx.setVisible(isNear);
      }
      const el = this.ensureKompleksPosterEl();
      if (!el) return;
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-near', isNear);
      el.classList.toggle('is-done', Boolean(this.kompleksPosterDone));
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    ensureKompleksLorongEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kompleksLorongEl && this.kompleksLorongEl.parentNode === stageEl) {
        return this.kompleksLorongEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt kompleks-lorong-prompt';
      btn.innerHTML =
        '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">KOS KOSAN</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearKompleksLorong()) return;
        event.preventDefault();
        event.stopPropagation();
        this.enterLorongKosan();
      });
      stageEl.appendChild(btn);
      this.kompleksLorongEl = btn;
      return btn;
    }

    isNearKompleksLorong() {
      if (!this.inKompleks || !this.player) return false;
      const dx = Math.abs(this.player.x - C.KOMPLEKS_LORONG_X);
      return dx <= C.KOMPLEKS_LORONG_TRIGGER_DX && this.playerGroundY <= C.KOMPLEKS_LORONG_MAX_Y;
    }

    syncKompleksLorongPrompt() {
      const canShow = Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingKompleks &&
          !this.kompleksPosterPopupOpen &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.kompleksLorongEl && !this.kompleksLorongEl.hidden) {
          this.kompleksLorongEl.hidden = true;
        }
        return;
      }
      const el = this.ensureKompleksLorongEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.KOMPLEKS_LORONG_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.KOMPLEKS_LORONG_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isNearKompleksLorong();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    tryEnterLorongKosan() {
      if (!this.inKompleks || this.isExitingKompleks || this.kompleksPosterPopupOpen) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isNearKompleksLorong()) return false;
      this.enterLorongKosan();
      return true;
    }

    enterLorongKosan() {
      if (!this.inKompleks || this.isExitingKompleks || this.isExitingLorong) return;
      this.isExitingKompleks = true;
      if (this.kompleksHomeEl) this.kompleksHomeEl.hidden = true;
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      this.hideKompleksPosterUi();
      this.stopPlayerMotionAndActions();
      const fade = this.ensureBedroomFadeEl();
      if (fade) {
        fade.classList.remove('is-cinematic-out');
        fade.classList.add('is-cinematic', 'is-active');
      }
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inKompleks = false;
        this.inLorong = true;
        this.isExitingKompleks = false;
        this.isExitingLorong = false;
        this.playerGroundY = C.LORONG_START_Y;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = 1;
        this.player.setPosition(C.LORONG_START_X, this.playerGroundY);
        this.player.setVelocity(0, 0);
        this.playerStartX = this.player.x;
        this.setCityEntitiesVisible(false);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        const lorongCompleted = Boolean(appState.lorongOutroDone);
        const lorongInProgress = Boolean(
          !lorongCompleted &&
            (this.lorongCutscenePlayed || this.lorongMonsterState === 'death' || this.lorongMonsterHp <= 0),
        );
        if (lorongCompleted) {
          this.lorongEventTriggered = true;
          this.lorongCutscenePlayed = true;
          this.lorongCutsceneDelayTimer = 0;
          this.lorongOutroPending = false;
          this.lorongOutroDelayTimer = 0;
          this.lorongOutroStarted = true;
          this.lorongFocusActive = false;
          this.lorongFocusZoom = 1;
          this.kosGirlState = 'entered';
          this.lorongMonsterState = 'death';
          this.lorongMonsterHp = 0;
          this.lorongMonsterDeathTimer = 99;
          this.stopHumanTeleportTutorial();
          this.syncKosGirlVisibility(false);
          if (this.drawLorongDoor) this.drawLorongDoor(0, 0);
        } else if (lorongInProgress) {
          this.lorongFocusActive = false;
          this.lorongFocusZoom = 1;
          this.lorongCutsceneDelayTimer = 0;
          this.syncKosGirlVisibility(false);
        } else {
          this.syncKosGirlVisibility(true);
          // Langsung mulai adegan cewek berjalan & cutscene dengan fade cinematic
          this.lorongEventTriggered = true;
          this.lorongFocusActive = true;
          this.kosGirlBubbleGapTimer = 0.9;
          if (this.kosGirlSprite) this.kosGirlSprite.setVisible(true);
          if (this.kosGirlShadow) this.kosGirlShadow.setVisible(true);
        }
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        PG.hud.syncHud();
        if (fade) {
          fade.classList.add('is-cinematic-out');
          void fade.offsetWidth;
          fade.classList.remove('is-active');
          window.setTimeout(() => {
            fade.classList.remove('is-cinematic', 'is-cinematic-out');
          }, 1500);
        }
        if (this.showNotice) this.showNotice('Kos Kosan — Malam Hari');
      }, 1900);
    }

    resetKosGirlWalk() {
      this.kosGirlX = C.LORONG_GIRL_START_X;
      this.kosGirlY = C.LORONG_GIRL_Y;
      this.kosGirlWalkPos = 0;
      this.kosGirlWalkFrame = 0;
      this.kosGirlArrived = false;
      this.kosGirlState = 'walking';
      this.kosGirlEnterPhase = 'walk_to_door';
      this.kosGirlEnterTimer = 0;
      this.lorongDoorOpenAmount = 0;
      this.lorongDoorOpenSfxPlayed = false;
      if (this.hideLorongDoorLockSfx) this.hideLorongDoorLockSfx();
      if (this.drawLorongDoor) this.drawLorongDoor(0, 0);
      this.kosGirlFallTimer = 0;
      this.kosGirlFallFrame = 0;
      this.kosGirlFallDir = 1;
      this.kosGirlFallJumpZ = 0;
      this.kosGirlFallShook = false;
      this.kosGirlBubbleGapTimer = 1.2;
      this.hideKosGirlBubble();
      this.lorongCutscenePlayed = false;
      this.lorongCutsceneDelayTimer = 0;
      this.lorongEventTriggered = false;
      this.lorongOutroPending = false;
      this.lorongOutroDelayTimer = 0;
      this.lorongOutroStarted = false;
      if (this.kosGirlTalkEl) this.kosGirlTalkEl.hidden = true;
      this.lorongFocusActive = false;
      this.lorongFocusZoom = 1;
      const depthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
      if (this.kosGirlSprite) {
        this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
        if (this.textures.exists('kos_girl_sheet')) {
          this.kosGirlSprite.setTexture('kos_girl_sheet', 0);
        } else {
          this.kosGirlSprite.setFrame(0);
        }
        this.kosGirlSprite.setOrigin(0.5, 1);
        this.kosGirlSprite.setFlipX(false);
        this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
        this.kosGirlSprite.setAngle(0);
        this.kosGirlSprite.setAlpha(1);
        this.kosGirlSprite.clearTint();
        this.kosGirlSprite.setDepth(4 + depthOffset);
      }
      if (this.kosGirlShadow) {
        this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
        this.kosGirlShadow.setScale(18 / 48, 0.34);
        this.kosGirlShadow.setAlpha(0.68);
        this.kosGirlShadow.setDepth(3 + depthOffset);
      }
    }

    syncKosGirlVisibility(resetWalk = false) {
      const show = Boolean(this.inLorong);
      if (resetWalk) {
        this.resetKosGirlWalk();
        this.resetLorongMonster();
      }
      const showGirl = Boolean(
        show &&
          this.kosGirlState !== 'entered' &&
          (this.lorongEventTriggered || this.lorongCutscenePlayed),
      );
      if (!show && this.drawLorongDoor) {
        this.drawLorongDoor(0, 0);
      }
      if (!show && this.hideLorongDoorLockSfx) {
        this.hideLorongDoorLockSfx();
      }
      if (this.kosGirlSprite) this.kosGirlSprite.setVisible(showGirl);
      if (this.kosGirlShadow) this.kosGirlShadow.setVisible(showGirl);
      const showLorongMonster = show && this.lorongMonsterState !== 'death';
      if (this.lorongMonsterSprite) this.lorongMonsterSprite.setVisible(showLorongMonster);
      if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(showLorongMonster);
      if (this.lorongMonsterAuraGfx) {
        this.lorongMonsterAuraGfx.setVisible(showLorongMonster);
        if (!showLorongMonster) this.lorongMonsterAuraGfx.clear();
      }
      if (this.lorongMonsterEyeGfx) {
        this.lorongMonsterEyeGfx.setVisible(showLorongMonster);
        if (!showLorongMonster) this.lorongMonsterEyeGfx.clear();
      }
      if (this.lorongMonsterRevealGfx) {
        this.lorongMonsterRevealGfx.setVisible(showLorongMonster);
        if (!showLorongMonster) this.lorongMonsterRevealGfx.clear();
      }
      if (!showLorongMonster) {
        if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
        if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
      }
      if (!show) {
        this.syncLorongVignette(0);
        this.hideKosGirlBubble();
      }
    }

    ensureLorongVignetteEl() {
      if (this.lorongVignetteEl && this.lorongVignetteEl.isConnected) {
        return this.lorongVignetteEl;
      }
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      const el = document.createElement('div');
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText =
        'position:absolute;inset:0;pointer-events:none;z-index:5;opacity:0;' +
        'transition:opacity 180ms ease;' +
        'background:radial-gradient(ellipse at 54% 62%,rgba(0,0,0,0) 24%,rgba(16,4,6,0.52) 72%,rgba(10,0,4,0.82) 100%);';
      stageEl.appendChild(el);
      this.lorongVignetteEl = el;
      return el;
    }

    syncLorongVignette(intensity = 0) {
      const el = this.lorongVignetteEl || (intensity > 0.01 ? this.ensureLorongVignetteEl() : null);
      if (!el) return;
      const clamped = Phaser.Math.Clamp(intensity, 0, 1);
      const next = clamped > 0.01 ? clamped.toFixed(2) : '0';
      if (this._lastLorongVignetteOpacity !== next) {
        this._lastLorongVignetteOpacity = next;
        el.style.opacity = next;
      }
    }

    resetLorongMonster() {
      this.lorongMonsterX = C.LORONG_MONSTER_START_X;
      this.lorongMonsterY = C.LORONG_MONSTER_Y;
      this.lorongMonsterState = 'lurking';
      this.lorongMonsterStateTimer = 0;
      this.lorongMonsterAlpha = 0.28;
      this.lorongMonsterFacing = 1;
      this.lorongMonsterSmoke = [];
      this.lorongMonsterRevealDust = [];
      this.lorongMonsterRevealShards = [];
      this.lorongMonsterRevealProgress = 0;
      this.lorongMonsterRevealSpawnAcc = 0;
      this.lorongMonsterPeelDir = -1;
      this.lorongMonsterRevealed = false;
      this.lorongMonsterWalkPos = 0;
      this.lorongMonsterWalkFrame = 0;
      this.lorongMonsterAttackFrame = 0;
      this.lorongMonsterAttackTimer = 0;
      this.lorongMonsterAttackCooldown = 0;
      this.lorongMonsterAttackHitDealt = false;
      this.lorongMonsterMaxHp = C.LORONG_MONSTER_MAX_HP || 45;
      this.lorongMonsterHp = this.lorongMonsterMaxHp;
      this.lorongTeleportStrikeHits = 0;
      this.lorongMonsterFlashTimer = 0;
      this.lorongMonsterHurtTimer = 0;
      this.lorongMonsterHurtCooldown = 0;
      this.lorongMonsterDeathTimer = 0;
      this.lastLorongMonsterHpPct = -1;
      this.lastLorongMonsterHpColor = -1;
      if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
      if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
      for (let i = 0; i < 10; i += 1) {
        this.lorongMonsterSmoke.push({
          ox: (Math.random() - 0.5) * 28,
          oy: -4 - Math.random() * 44,
          vy: 5 + Math.random() * 9,
          vx: (Math.random() - 0.5) * 4,
          r: 2.2 + Math.random() * 3.4,
          life: Math.random(),
        });
      }
      const depthOffset = (this.lorongMonsterY - C.ROAD_MIN_Y) * 0.01;
      if (this.lorongMonsterSprite) {
        this.lorongMonsterSprite.clearTint();
        if (this.textures.exists('lorong_monster') && this.lorongMonsterSprite.texture.key !== 'lorong_monster') {
          this.lorongMonsterSprite.setTexture('lorong_monster');
        }
        this.lorongMonsterSprite.setPosition(this.lorongMonsterX, this.lorongMonsterY);
        this.lorongMonsterSprite.setOrigin(0.5, S.LORONG_MONSTER_ORIGIN_Y);
        this.lorongMonsterSprite.setScale(S.LORONG_MONSTER_SCALE);
        this.lorongMonsterSprite.setFlipX(true);
        this.lorongMonsterSprite.setAngle(0);
        this.lorongMonsterSprite.setAlpha(this.lorongMonsterAlpha);
        this.lorongMonsterSprite.setDepth(4 + depthOffset);
      }
      if (this.lorongMonsterShadow) {
        this.lorongMonsterShadow.setPosition(this.lorongMonsterX, this.lorongMonsterY + 0.8);
        this.lorongMonsterShadow.setScale(26 / 48, 0.38);
        this.lorongMonsterShadow.setAlpha(0.24);
        this.lorongMonsterShadow.setDepth(3 + depthOffset);
      }
      if (this.lorongMonsterAuraGfx) {
        this.lorongMonsterAuraGfx.clear();
        this.lorongMonsterAuraGfx.setDepth(4 + depthOffset - 0.0003);
      }
      if (this.lorongMonsterEyeGfx) {
        this.lorongMonsterEyeGfx.clear();
        this.lorongMonsterEyeGfx.setDepth(4 + depthOffset + 0.0003);
      }
      if (this.lorongMonsterRevealGfx) {
        this.lorongMonsterRevealGfx.clear();
        this.lorongMonsterRevealGfx.setDepth(4 + depthOffset + 0.0004);
      }
      this.syncLorongVignette(0);
    }

    spawnLorongMantraDust(cx, cy, count, peelDir = -1, speedMult = 1, bandOx = null, bandOy = null) {
      if (!this.lorongMonsterRevealDust) this.lorongMonsterRevealDust = [];
      // Kapasitas dibatasi agar selalu ringan & halus
      if (this.lorongMonsterRevealDust.length > 260) {
        this.lorongMonsterRevealDust.splice(0, this.lorongMonsterRevealDust.length - 220);
      }
      // Palet debu/abu mantra dukun halus (arang gelap, abu asap, tulang pudar, emas kemenyan tipis, bara merah redup)
      const colors = [
        0x19131c,
        0x2e222b,
        0x4c3d46,
        0x756468,
        0xa89584,
        0xcfbfaa,
        0xdfc088,
        0xa83834,
      ];
      for (let i = 0; i < count; i += 1) {
        const isRear = Math.random() < 0.4;
        const spreadX = bandOx !== null ? bandOx + (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 30;
        const spreadY = bandOy !== null ? bandOy + (Math.random() - 0.5) * 14 : -4 - Math.random() * 50;
        // Distribusi ukuran natural: mayoritas debu mikro, sedikit butir abu sedang, jarang serpihan lembut
        const sizeRoll = Math.random();
        let radius;
        let kind;
        if (sizeRoll < 0.52) {
          radius = 0.24 + Math.random() * 0.26;
          kind = 'mote';
        } else if (sizeRoll < 0.84) {
          radius = 0.48 + Math.random() * 0.38;
          kind = 'ash';
        } else if (sizeRoll < 0.94) {
          radius = 0.85 + Math.random() * 0.55;
          kind = 'wisp';
        } else {
          radius = 0.26 + Math.random() * 0.2;
          kind = 'ember';
        }
        const maxLife =
          kind === 'wisp'
            ? 0.58 + Math.random() * 0.65
            : kind === 'ember'
              ? 0.48 + Math.random() * 0.55
              : 0.78 + Math.random() * 1.12;
        const speedBias = kind === 'wisp' ? 0.72 : kind === 'mote' ? 0.88 + Math.random() * 0.35 : 1;
        const driftBias = peelDir * (10 + Math.random() * 26) * speedBias;
        const baseColor =
          kind === 'ember'
            ? Math.random() < 0.6 ? 0xefc984 : 0xd95848
            : colors[Math.floor(Math.random() * (colors.length - 1))];
        this.lorongMonsterRevealDust.push({
          x: cx + spreadX,
          y: cy + spreadY,
          vx: (driftBias + (Math.random() - 0.5) * 14) * speedMult,
          vy: (-7 - Math.random() * 22) * speedMult * speedBias,
          radius,
          kind,
          color: baseColor,
          alphaMult:
            kind === 'wisp'
              ? 0.24 + Math.random() * 0.16
              : kind === 'mote'
                ? 0.55 + Math.random() * 0.3
                : kind === 'ember'
                  ? 0.72 + Math.random() * 0.25
                  : 0.45 + Math.random() * 0.32,
          life: maxLife,
          maxLife,
          swayPhase: Math.random() * Math.PI * 2,
          swayPhase2: Math.random() * Math.PI * 2,
          swayAmp: 5 + Math.random() * 13,
          swayFreq: 2.6 + Math.random() * 3.6,
          stretch: kind === 'ash' ? 1.15 + Math.random() * 0.55 : kind === 'wisp' ? 1.7 + Math.random() * 0.7 : 1,
          rear: isRear,
        });
      }
      // Serpihan halus runcing menyerupai abu kertas/kemenyan yang terkelupas tipis
      if (this.lorongMonsterRevealShards && count >= 6 && this.lorongMonsterRevealShards.length < 44) {
        const shardCount = Math.min(7, Math.max(2, Math.floor(count * 0.14)));
        for (let i = 0; i < shardCount; i += 1) {
          const ox = bandOx !== null ? bandOx + (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 26;
          const oy = bandOy !== null ? bandOy + (Math.random() - 0.5) * 11 : -8 - Math.random() * 44;
          const maxLife = 0.54 + Math.random() * 0.64;
          this.lorongMonsterRevealShards.push({
            x: cx + ox,
            y: cy + oy,
            vx: (peelDir * (14 + Math.random() * 28) + (Math.random() - 0.5) * 12) * speedMult,
            vy: (-10 - Math.random() * 21) * speedMult,
            w: 1.5 + Math.random() * 2.1,
            h: 0.5 + Math.random() * 0.72,
            angle: Math.random() * Math.PI * 2,
            spin: peelDir * (2.2 + Math.random() * 4.8),
            swayPhase: Math.random() * Math.PI * 2,
            color: i % 3 === 0 ? 0xcfbfaa : i % 3 === 1 ? 0x624b52 : 0xdfc088,
            life: maxLife,
            maxLife,
          });
        }
      }
    }

    updateLorongMonster(dt = 0) {
      if ((!this.inLorong && !this.inTrainingArena) || !this.lorongMonsterSprite || !this.lorongMonsterSprite.visible) return;
      if (dt <= 0 && this.isHumanTutorialFreezeActive && this.isHumanTutorialFreezeActive()) return;
      const timeSec = this.time ? this.time.now * 0.001 : 0;
      const girlAlive = Boolean(this.kosGirlSprite && this.kosGirlSprite.visible);
      const girlX = girlAlive ? this.kosGirlX : C.LORONG_GIRL_TARGET_X;
      const revealDur = 1.65;
      const walkFrames = S.LORONG_MONSTER_WALK_FRAME_COUNT || 8;
      const attackFrames = S.LORONG_MONSTER_ATTACK_FRAME_COUNT || 8;
      const hasPlayer = Boolean(this.player && !this.isPlayerDying);
      const playerGroundY = hasPlayer ? this.player.y : this.lorongMonsterY;
      const playerDx = hasPlayer ? this.player.x - this.lorongMonsterX : Infinity;
      const playerDy = hasPlayer ? playerGroundY - this.lorongMonsterY : Infinity;
      const absPlayerDx = Math.abs(playerDx);
      const absPlayerDy = Math.abs(playerDy);
      const lmMinX = (this.inTrainingArena ? C.TRAINING_MIN_X : C.LORONG_MIN_X) + 18;
      const lmMaxX = (this.inTrainingArena ? C.TRAINING_MAX_X : C.LORONG_MAX_X) - 20;
      const lmMinY = this.inTrainingArena ? C.TRAINING_MIN_Y : C.LORONG_MIN_Y;
      const lmMaxY = this.inTrainingArena ? C.TRAINING_MAX_Y : C.LORONG_MAX_Y;
      const moveWithCollision = (nextX, nextY, preferredXDir = 0) => {
        const clampedX = Phaser.Math.Clamp(nextX, lmMinX, lmMaxX);
        const clampedY = Phaser.Math.Clamp(nextY, lmMinY, lmMaxY);
        if (this.resolveCharacterCollision) {
          const resolved = this.resolveCharacterCollision(
            clampedX,
            clampedY,
            10.5,
            4.5,
            'lorong-monster',
            preferredXDir,
          );
          this.lorongMonsterX = Phaser.Math.Clamp(resolved.x, lmMinX, lmMaxX);
          this.lorongMonsterY = Phaser.Math.Clamp(resolved.y, lmMinY, lmMaxY);
        } else {
          this.lorongMonsterX = clampedX;
          this.lorongMonsterY = clampedY;
        }
      };

      if (dt > 0 && this.lorongMonsterAttackCooldown > 0) {
        this.lorongMonsterAttackCooldown = Math.max(0, this.lorongMonsterAttackCooldown - dt);
      }
      if (dt > 0 && this.lorongMonsterHurtCooldown > 0) {
        this.lorongMonsterHurtCooldown = Math.max(0, this.lorongMonsterHurtCooldown - dt);
      }
      if (dt > 0 && this.lorongMonsterFlashTimer > 0) {
        this.lorongMonsterFlashTimer = Math.max(0, this.lorongMonsterFlashTimer - dt);
        if (this.lorongMonsterFlashTimer <= 0 && this.lorongMonsterSprite) {
          this.lorongMonsterSprite.clearTint();
        }
      }
      if (this._lorongMonsterFlashProxy && this._lorongMonsterFlashProxy.yellowFlashOverlay && this._lorongMonsterFlashProxy.yellowFlashOverlay.visible) {
        this._lorongMonsterFlashProxy.flashTimer = this.lorongMonsterFlashTimer || 0;
        if (this.syncEnemyYellowFlash) this.syncEnemyYellowFlash(this._lorongMonsterFlashProxy);
      }

      if (this.lorongMonsterState === 'death') {
        this.lorongMonsterDeathTimer = (this.lorongMonsterDeathTimer || 0) + dt;
        const hasDeathSheet = this.textures.exists('lorong_monster_death');
        if (this.lorongMonsterAuraGfx) this.lorongMonsterAuraGfx.clear();
        if (this.lorongMonsterEyeGfx) this.lorongMonsterEyeGfx.clear();
        if (this.lorongMonsterRevealGfx) this.lorongMonsterRevealGfx.clear();
        if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
        if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
        if ((this.lorongMonsterFlashTimer || 0) <= 0 && this.lorongMonsterSprite) {
          this.lorongMonsterSprite.clearTint();
        }
        const depthOffset = (this.lorongMonsterY - C.ROAD_MIN_Y) * 0.01;
        this.lorongMonsterSprite.setDepth(4 + depthOffset);
        if (this.lorongMonsterShadow) {
          this.lorongMonsterShadow.setDepth(3 + depthOffset);
          this.lorongMonsterShadow.setPosition(this.lorongMonsterX, this.lorongMonsterY + 0.5);
        }
        if (hasDeathSheet) {
          // 0..3 jatuh rebah (~0.68d), 4..7 retak & melebur jadi debu (~1.22d)
          const deathDur = 1.9;
          const totalFrames = S.LORONG_MONSTER_DEATH_FRAME_COUNT || 8;
          const t = Phaser.Math.Clamp(this.lorongMonsterDeathTimer / deathDur, 0, 1);
          const frameTimings = [0, 0.09, 0.19, 0.29, 0.42, 0.58, 0.75, 0.89, 1.01];
          let frameIdx = 0;
          for (let i = 0; i < totalFrames; i += 1) {
            if (t >= frameTimings[i]) frameIdx = i;
          }
          if (this.lorongMonsterSprite.texture.key !== 'lorong_monster_death') {
            this.lorongMonsterSprite.setTexture('lorong_monster_death', frameIdx);
          } else {
            this.lorongMonsterSprite.setFrame(frameIdx);
          }
          this.lorongMonsterSprite.setOrigin(0.5, S.LORONG_MONSTER_DEATH_ORIGIN_Y);
          this.lorongMonsterSprite.setScale(S.LORONG_MONSTER_SCALE);
          this.lorongMonsterSprite.setFlipX(this.lorongMonsterFacing === 1);
          this.lorongMonsterSprite.setAngle(0);
          this.lorongMonsterSprite.setPosition(this.lorongMonsterX, this.lorongMonsterY);
          const endFade = t >= 0.86 ? 1 - Phaser.Math.Clamp((t - 0.86) / 0.14, 0, 1) : 1;
          this.lorongMonsterSprite.setAlpha(endFade);
          if (this.lorongMonsterShadow) {
            const shadowFade = t >= 0.45 ? 1 - Phaser.Math.Clamp((t - 0.45) / 0.48, 0, 1) : 1;
            this.lorongMonsterShadow.setAlpha(shadowFade * 0.78);
          }
          // Taburkan debu abu halus saat monster mulai retak & terurai (frame 4..7)
          if (dt > 0 && frameIdx >= 4 && t < 0.94 && this.spawnLorongMantraDust) {
            this.lorongMonsterDeathDustAcc = (this.lorongMonsterDeathDustAcc || 0) + dt;
            while (this.lorongMonsterDeathDustAcc >= 0.075) {
              this.lorongMonsterDeathDustAcc -= 0.075;
              this.spawnLorongMantraDust(
                this.lorongMonsterX + (Math.random() - 0.5) * 18,
                this.lorongMonsterY - 4,
                3,
                Math.random() < 0.5 ? -1 : 1,
                0.55,
              );
            }
          }
          if (t >= 1) {
            this.lorongMonsterSprite.setVisible(false);
            if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(false);
            this.lorongMonsterDeathDustAcc = 0;
            if (!this.inTrainingArena && !appState.lorongOutroDone && !this.lorongOutroStarted && !this.lorongOutroPending) {
              this.lorongOutroPending = true;
              this.lorongOutroDelayTimer = 0.7;
            }
          }
        } else {
          const t = Phaser.Math.Clamp(this.lorongMonsterDeathTimer / 0.65, 0, 1);
          const fade = 1 - t;
          this.lorongMonsterSprite.setAlpha(fade);
          this.lorongMonsterSprite.setAngle(this.lorongMonsterFacing * -t * 14);
          if (this.lorongMonsterShadow) this.lorongMonsterShadow.setAlpha(fade * 0.78);
          if (t >= 1) {
            this.lorongMonsterSprite.setVisible(false);
            if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(false);
            if (!this.inTrainingArena && !appState.lorongOutroDone && !this.lorongOutroStarted && !this.lorongOutroPending) {
              this.lorongOutroPending = true;
              this.lorongOutroDelayTimer = 0.7;
            }
          }
        }
        return;
      }

      if (this.lorongMonsterState === 'lurking') {
        this.lorongMonsterFacing = 1;
        this.lorongMonsterAlpha = 0.26 + Math.sin(timeSec * 2.1) * 0.05;
        this.lorongMonsterRevealProgress = 0;
        if (
          girlAlive &&
          (this.kosGirlState === 'fallen' ||
            (this.kosGirlState === 'falling' && this.kosGirlFallFrame >= 8))
        ) {
          this.lorongMonsterState = 'impact';
          this.lorongMonsterStateTimer = 0;
          this.lorongMonsterAlpha = 0.34;
          this.lorongMonsterFacing = girlX >= this.lorongMonsterX ? 1 : -1;
          this.lorongMonsterPeelDir = girlX >= this.lorongMonsterX ? -1 : 1;
          this.lorongMonsterRevealProgress = 0.02;
          this.lorongMonsterRevealSpawnAcc = 0;
          this.lorongMonsterRevealed = true;
          this.spawnLorongMantraDust(
            this.lorongMonsterX,
            this.lorongMonsterY,
            30,
            this.lorongMonsterPeelDir,
            0.75,
          );
          if (PG.audio && PG.audio.playSfx) {
            PG.audio.playSfx('mantra-peel');
          }
        } else if (
          girlAlive &&
          this.kosGirlState !== 'falling' &&
          this.kosGirlState !== 'fallen' &&
          Math.abs(girlX - this.lorongMonsterX) <= C.LORONG_MONSTER_COLLIDE_DX &&
          Math.abs(this.kosGirlY - this.lorongMonsterY) <= 14
        ) {
          if (this.startKosGirlFall) {
            this.startKosGirlFall(this.lorongMonsterX);
          }
        }
      } else if (this.lorongMonsterState === 'impact') {
        this.lorongMonsterStateTimer += dt;
        const p = Phaser.Math.Clamp(this.lorongMonsterStateTimer / revealDur, 0, 1);
        this.lorongMonsterRevealProgress = p;
        // Kurva reveal sinematik: mantra terkelupas perlahan saat cewek masih linglung
        const eased = 1 - Math.pow(1 - Math.min(1, p / 0.88), 2.0);
        this.lorongMonsterAlpha = 0.32 + eased * 0.68;

        // Munculkan debu mantra tipis merata dari siluet monster tanpa efek sapuan
        if (dt > 0 && p < 0.82) {
          this.lorongMonsterRevealSpawnAcc += dt;
          while (this.lorongMonsterRevealSpawnAcc >= 0.06) {
            this.lorongMonsterRevealSpawnAcc -= 0.06;
            this.spawnLorongMantraDust(
              this.lorongMonsterX,
              this.lorongMonsterY,
              5,
              this.lorongMonsterPeelDir,
              0.7,
            );
          }
        }

        if (this.lorongMonsterStateTimer >= revealDur) {
          this.lorongMonsterState = 'looming';
          this.lorongMonsterStateTimer = 0;
          this.lorongMonsterRevealProgress = 1;
          this.lorongMonsterAlpha = 1;
          this.lorongMonsterWalkPos = 0;
          this.lorongMonsterWalkFrame = 0;
          this.lorongMonsterSprite.clearTint();
        }
      } else if (this.lorongMonsterState === 'stalking') {
        this.lorongMonsterStateTimer += dt;
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealProgress = 1;
        const targetX = Math.max(
          C.LORONG_MIN_X + 20,
          Math.min(girlX - C.LORONG_MONSTER_STALK_GAP_X, C.LORONG_MAX_X - 24),
        );
        if (this.lorongMonsterX < targetX - 0.5) {
          this.lorongMonsterFacing = 1;
          if (dt > 0) {
            moveWithCollision(
              Math.min(targetX, this.lorongMonsterX + C.LORONG_MONSTER_STALK_SPEED * dt),
              this.lorongMonsterY,
              1,
            );
            this.lorongMonsterWalkPos =
              (this.lorongMonsterWalkPos + dt * (C.LORONG_MONSTER_WALK_FPS * 0.86)) % walkFrames;
            this.lorongMonsterWalkFrame = Math.floor(this.lorongMonsterWalkPos);
          }
        } else {
          this.lorongMonsterState = 'looming';
          this.lorongMonsterStateTimer = 0;
          this.lorongMonsterWalkFrame = 0;
        }
      } else if (this.lorongMonsterState === 'looming') {
        this.lorongMonsterStateTimer += dt;
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealProgress = 1;
        if (this.lorongFocusActive) {
          this.lorongMonsterFacing = girlX >= this.lorongMonsterX ? 1 : -1;
        } else if (hasPlayer) {
          this.lorongMonsterFacing = playerDx >= 0 ? 1 : -1;
          this.lorongMonsterState = 'chasing';
          this.lorongMonsterStateTimer = 0;
          this.lorongMonsterWalkPos = 0;
          this.lorongMonsterWalkFrame = 0;
        }
      } else if (this.lorongMonsterState === 'chasing') {
        this.lorongMonsterStateTimer += dt;
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealProgress = 1;
        if (!hasPlayer || this.lorongFocusActive) {
          this.lorongMonsterState = 'looming';
          this.lorongMonsterStateTimer = 0;
        } else {
          if (Math.abs(playerDx) > 2) {
            this.lorongMonsterFacing = playerDx >= 0 ? 1 : -1;
          }
          if (
            absPlayerDx <= C.LORONG_MONSTER_ATTACK_RANGE_X &&
            absPlayerDy <= C.LORONG_MONSTER_ATTACK_RANGE_Y &&
            this.lorongMonsterAttackCooldown <= 0
          ) {
            this.lorongMonsterState = 'attacking';
            this.lorongMonsterStateTimer = 0;
            this.lorongMonsterAttackTimer = 0;
            this.lorongMonsterAttackFrame = 0;
            this.lorongMonsterAttackHitDealt = false;
            this.lorongMonsterSenseDismissed = false;
          } else if (dt > 0) {
            // Bergerak mendekati player secara organik (2.5D X + Y) sambil memutar siklus jalan 8 frame
            const stopDistX = Math.max(20, C.LORONG_MONSTER_ATTACK_RANGE_X - 6);
            const desiredDx = Math.abs(playerDx) > stopDistX ? playerDx - this.lorongMonsterFacing * stopDistX : 0;
            const desiredDy = playerDy;
            const dist = Math.hypot(desiredDx, desiredDy);
            const stepSpeed = C.LORONG_MONSTER_CHASE_SPEED;
            if (dist > 0.6) {
              const vx = (desiredDx / dist) * stepSpeed;
              const vy = (desiredDy / dist) * (stepSpeed * 0.62);
              const prevX = this.lorongMonsterX;
              const prevY = this.lorongMonsterY;
              moveWithCollision(
                prevX + vx * dt,
                prevY + vy * dt,
                desiredDx >= 0 ? 1 : -1,
              );
              const moved = Math.hypot(this.lorongMonsterX - prevX, this.lorongMonsterY - prevY);
              const speedRatio = Phaser.Math.Clamp(moved / Math.max(0.001, stepSpeed * dt), 0.35, 1.25);
              this.lorongMonsterWalkPos =
                (this.lorongMonsterWalkPos + dt * C.LORONG_MONSTER_WALK_FPS * speedRatio) % walkFrames;
              this.lorongMonsterWalkFrame = Math.floor(this.lorongMonsterWalkPos);
            } else {
              this.lorongMonsterWalkFrame = 0;
            }
          }
        }
      } else if (this.lorongMonsterState === 'attacking') {
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealProgress = 1;
        const attackDur = attackFrames / C.LORONG_MONSTER_ATTACK_FPS;
        if (dt > 0) {
          this.lorongMonsterAttackTimer += dt;
          const rawIdx = Math.floor(this.lorongMonsterAttackTimer * C.LORONG_MONSTER_ATTACK_FPS);
          const fIdx = Math.min(attackFrames - 1, Math.max(0, rawIdx));
          this.lorongMonsterAttackFrame = fIdx;

          // Menerjang maju saat fase ayunan cakar (frame 2..5)
          if (hasPlayer && fIdx >= 2 && fIdx <= 5) {
            const lungeMult = fIdx === 3 || fIdx === 4 ? 1.0 : 0.62;
            const prevX = this.lorongMonsterX;
            const prevY = this.lorongMonsterY;
            const yAlign = Phaser.Math.Clamp(playerDy * 1.4, -14, 14);
            moveWithCollision(
              prevX + this.lorongMonsterFacing * C.LORONG_MONSTER_ATTACK_LUNGE_SPEED * lungeMult * dt,
              prevY + yAlign * dt,
              this.lorongMonsterFacing,
            );
          }

          // Puncak tebasan cakar (frame 3..4) — cek serangan terhadap player
          if (!this.lorongMonsterAttackHitDealt && (fIdx === 3 || fIdx === 4)) {
            this.lorongMonsterAttackHitDealt = true;
            const playerInFront =
              hasPlayer && (this.player.x - this.lorongMonsterX) * (this.lorongMonsterFacing || 1) >= -4;
            if (
              playerInFront &&
              !this.lorongFocusActive &&
              absPlayerDx <= C.LORONG_MONSTER_ATTACK_RANGE_X + 10 &&
              absPlayerDy <= C.LORONG_MONSTER_ATTACK_RANGE_Y + 4 &&
              this.damagePlayer
            ) {
              const proxyAttacker = {
                sprite: {
                  visible: true,
                  x: this.lorongMonsterX,
                  y: this.lorongMonsterY,
                },
                facing: this.lorongMonsterFacing,
              };
              this.damagePlayer(C.LORONG_MONSTER_ATTACK_DAMAGE, proxyAttacker);
              const pushDelta = proxyAttacker.sprite.x - this.lorongMonsterX;
              if (Math.abs(pushDelta) > 0.01) {
                moveWithCollision(
                  this.lorongMonsterX + pushDelta,
                  this.lorongMonsterY,
                  pushDelta >= 0 ? 1 : -1,
                );
              }
            }
          }

          if (this.lorongMonsterAttackTimer >= attackDur) {
            this.lorongMonsterAttackCooldown = C.LORONG_MONSTER_ATTACK_COOLDOWN;
            this.lorongMonsterAttackTimer = 0;
            this.lorongMonsterAttackFrame = 0;
            this.lorongMonsterAttackHitDealt = false;
            this.lorongMonsterState = hasPlayer && !this.lorongFocusActive ? 'chasing' : 'looming';
            this.lorongMonsterStateTimer = 0;
          }
        }
      } else if (this.lorongMonsterState === 'hurt') {
        this.lorongMonsterHurtTimer = Math.max(0, (this.lorongMonsterHurtTimer || 0) - dt);
        if (this.lorongMonsterHurtTimer <= 0) {
          this.lorongMonsterState = hasPlayer && !this.lorongFocusActive ? 'chasing' : 'looming';
          this.lorongMonsterStateTimer = 0;
        }
      }

      const depthOffset = (this.lorongMonsterY - C.ROAD_MIN_Y) * 0.01;
      const isAlertPlayer =
        !this.lorongFocusActive &&
        (this.lorongMonsterState === 'looming' ||
          this.lorongMonsterState === 'chasing' ||
          this.lorongMonsterState === 'attacking') &&
        hasPlayer &&
        absPlayerDx <= C.LORONG_MONSTER_AGGRO_DX;
      const isWalking =
        (this.lorongMonsterState === 'stalking' || this.lorongMonsterState === 'chasing') &&
        this.textures.exists('lorong_monster_walk');
      const isAttacking =
        this.lorongMonsterState === 'attacking' && this.textures.exists('lorong_monster_attack');

      let activeTexW = S.LORONG_MONSTER_W;
      let activeTexH = S.LORONG_MONSTER_H;
      let activeOriginY = S.LORONG_MONSTER_ORIGIN_Y;
      let activeEyes = [
        S.LORONG_MONSTER_LEFT_EYE_X,
        S.LORONG_MONSTER_LEFT_EYE_Y,
        S.LORONG_MONSTER_RIGHT_EYE_X,
        S.LORONG_MONSTER_RIGHT_EYE_Y,
      ];

      if (isAttacking) {
        const af = Phaser.Math.Clamp(this.lorongMonsterAttackFrame || 0, 0, attackFrames - 1);
        if (this.lorongMonsterSprite.texture.key !== 'lorong_monster_attack') {
          this.lorongMonsterSprite.setTexture('lorong_monster_attack', af);
        } else {
          this.lorongMonsterSprite.setFrame(af);
        }
        activeTexW = S.LORONG_MONSTER_ATTACK_FRAME_W;
        activeTexH = S.LORONG_MONSTER_ATTACK_FRAME_H;
        activeOriginY = S.LORONG_MONSTER_ATTACK_ORIGIN_Y;
        if (S.LORONG_MONSTER_ATTACK_EYES && S.LORONG_MONSTER_ATTACK_EYES[af]) {
          activeEyes = S.LORONG_MONSTER_ATTACK_EYES[af];
        }
      } else if (isWalking) {
        const wf = Phaser.Math.Clamp(this.lorongMonsterWalkFrame || 0, 0, walkFrames - 1);
        if (this.lorongMonsterSprite.texture.key !== 'lorong_monster_walk') {
          this.lorongMonsterSprite.setTexture('lorong_monster_walk', wf);
        } else {
          this.lorongMonsterSprite.setFrame(wf);
        }
        activeTexW = S.LORONG_MONSTER_WALK_FRAME_W;
        activeTexH = S.LORONG_MONSTER_WALK_FRAME_H;
        activeOriginY = S.LORONG_MONSTER_WALK_ORIGIN_Y;
        if (S.LORONG_MONSTER_WALK_EYES && S.LORONG_MONSTER_WALK_EYES[wf]) {
          activeEyes = S.LORONG_MONSTER_WALK_EYES[wf];
        }
      } else if (this.textures.exists('lorong_monster')) {
        if (this.lorongMonsterSprite.texture.key !== 'lorong_monster') {
          this.lorongMonsterSprite.setTexture('lorong_monster');
        }
      }
      this.lorongMonsterSprite.setOrigin(0.5, activeOriginY);

      const isRevealStill =
        this.lorongMonsterState === 'impact' ||
        (this.lorongMonsterState === 'looming' && !isAlertPlayer);
      const rawBreath = isRevealStill
        ? 0
        : Math.sin(
            timeSec * (this.lorongMonsterState === 'looming' || isAlertPlayer ? 4.4 : 2.9) + 4.1,
          ) *
            0.5 +
          0.5;
      const breath = Math.pow(rawBreath, 1.5);
      let sx = S.LORONG_MONSTER_SCALE * (1 - breath * (isWalking ? 0.004 : 0.008));
      let sy = S.LORONG_MONSTER_SCALE * (1 + breath * (isWalking ? 0.012 : 0.032));
      let drawX = this.lorongMonsterX;
      let drawY = this.lorongMonsterY;
      let rotDeg = 0;

      const keepHitFlash = (this.lorongMonsterFlashTimer || 0) > 0;
      if (this.lorongMonsterState === 'impact') {
        // Diam kaku menatap gadis yang terjatuh sementara mantra perlahan terkelupas
        if (!keepHitFlash) this.lorongMonsterSprite.clearTint();
      } else if (isWalking) {
        if (!keepHitFlash) this.lorongMonsterSprite.clearTint();
        const stridePhase = (this.lorongMonsterWalkPos / walkFrames) * Math.PI * 2;
        rotDeg = this.lorongMonsterFacing * (1.2 + Math.sin(stridePhase) * 0.9);
      } else if (isAttacking) {
        if (!keepHitFlash) this.lorongMonsterSprite.clearTint();
        const af = this.lorongMonsterAttackFrame || 0;
        rotDeg =
          this.lorongMonsterFacing *
          (af <= 1 ? -1.4 : af <= 4 ? 3.2 : 1.0);
        if (af === 3 || af === 4) {
          sx *= 1.035;
          sy *= 0.985;
        }
      } else if (this.lorongMonsterState === 'looming') {
        if (!keepHitFlash) this.lorongMonsterSprite.clearTint();
        if (isAlertPlayer) {
          rotDeg = this.lorongMonsterFacing * (2.2 + Math.sin(timeSec * 2.2) * 0.9);
        }
      } else if (!keepHitFlash) {
        this.lorongMonsterSprite.clearTint();
      }

      const flipX = this.lorongMonsterFacing > 0;
      this.lorongMonsterSprite.setDepth(4 + depthOffset);
      this.lorongMonsterSprite.setFlipX(flipX);
      this.lorongMonsterSprite.setScale(sx, sy);
      this.lorongMonsterSprite.setAngle(rotDeg);
      this.lorongMonsterSprite.setAlpha(this.lorongMonsterAlpha);
      this.lorongMonsterSprite.setPosition(drawX, drawY);

      if (this.lorongMonsterHpBg && this.lorongMonsterHpFill) {
        const showHp =
          !this.lorongFocusActive &&
          this.lorongMonsterState !== 'lurking' &&
          this.lorongMonsterState !== 'impact' &&
          this.lorongMonsterState !== 'death' &&
          (this.lorongMonsterHp || 0) > 0;
        this.lorongMonsterHpBg.setVisible(showHp);
        this.lorongMonsterHpFill.setVisible(showHp);
        if (showHp) {
          const maxHp = Math.max(1, this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 45);
          const pct = Math.max(0, Math.min(1, (this.lorongMonsterHp ?? maxHp) / maxHp));
          const barY = drawY - 58;
          this.lorongMonsterHpBg.setPosition(drawX, barY);
          this.lorongMonsterHpFill.setPosition(drawX - 15, barY);
          if (this.lastLorongMonsterHpPct !== pct) {
            this.lastLorongMonsterHpPct = pct;
            this.lorongMonsterHpFill.setScale(pct, 1);
          }
          const fillColor = pct > 0.55 ? 0x4ade80 : pct > 0.28 ? 0xfacc15 : 0xf87171;
          if (this.lastLorongMonsterHpColor !== fillColor) {
            this.lastLorongMonsterHpColor = fillColor;
            this.lorongMonsterHpFill.setFillStyle(fillColor, 1);
          }
        }
      }

      if (this.lorongMonsterShadow) {
        const shadowAlpha =
          this.lorongMonsterState === 'lurking'
            ? 0.22
            : this.lorongMonsterState === 'impact'
              ? 0.22 + this.lorongMonsterRevealProgress * 0.56
              : 0.78;
        this.lorongMonsterShadow.setPosition(this.lorongMonsterX, this.lorongMonsterY + 0.8);
        this.lorongMonsterShadow.setScale((this.lorongMonsterState === 'looming' ? 30 : 26) / 48, 0.4);
        this.lorongMonsterShadow.setAlpha(shadowAlpha);
        this.lorongMonsterShadow.setDepth(3 + depthOffset);
      }

      // Perbarui fisika partikel debu & serpihan mantra dukun (turbulensi halus, tetap melayang saat stalking/looming)
      const dustList = this.lorongMonsterRevealDust || [];
      if (dt > 0) {
        for (let i = dustList.length - 1; i >= 0; i -= 1) {
          const p = dustList[i];
          p.life -= dt;
          if (p.life <= 0) {
            dustList.splice(i, 1);
            continue;
          }
          p.swayPhase += dt * p.swayFreq;
          p.swayPhase2 += dt * (p.swayFreq * 0.62);
          const swirlX = Math.sin(p.swayPhase) * p.swayAmp + Math.cos(p.swayPhase2) * (p.swayAmp * 0.45);
          const swirlY = Math.sin(p.swayPhase2 + 1.1) * 4.2;
          p.x += (p.vx + swirlX) * dt;
          p.y += (p.vy + swirlY) * dt;
          p.vx *= Math.pow(0.93, dt * 60);
          p.vy -= (p.kind === 'wisp' ? 2.1 : 3.4) * dt; // Debu mantra ringan perlahan terangkat
        }
      }
      const shardList = this.lorongMonsterRevealShards || [];
      if (dt > 0) {
        for (let i = shardList.length - 1; i >= 0; i -= 1) {
          const s = shardList[i];
          s.life -= dt;
          if (s.life <= 0) {
            shardList.splice(i, 1);
            continue;
          }
          s.swayPhase += dt * 4.8;
          s.x += (s.vx + Math.sin(s.swayPhase) * 9) * dt;
          s.y += (s.vy + Math.cos(s.swayPhase * 0.8) * 3.5) * dt;
          s.vx *= Math.pow(0.92, dt * 60);
          s.vy -= 2.2 * dt;
          s.angle += s.spin * dt;
        }
      }

      // Aura asap gelap + debu mantra lapisan belakang (depth -0.0003 dari sprite)
      if (this.lorongMonsterAuraGfx) {
        const ag = this.lorongMonsterAuraGfx;
        ag.clear();
        ag.setDepth(4 + depthOffset - 0.0003);
        const auraPower =
          this.lorongMonsterState === 'lurking'
            ? 0.22
            : this.lorongMonsterState === 'impact'
              ? 0.32 + this.lorongMonsterRevealProgress * 0.65
              : isAlertPlayer
                ? 0.82
                : 0.58;
        // Kabut gelap berlapis di permukaan lantai (gradasi halus dari luar ke inti)
        ag.fillStyle(0x16070f, 0.14 * auraPower);
        ag.fillEllipse(this.lorongMonsterX, this.lorongMonsterY - 1, 46, 12);
        ag.fillStyle(0x0b0509, 0.28 * auraPower);
        ag.fillEllipse(this.lorongMonsterX, this.lorongMonsterY - 2, 32, 8);
        ag.fillStyle(0x050204, 0.34 * auraPower);
        ag.fillEllipse(this.lorongMonsterX, this.lorongMonsterY - 1.5, 20, 5);

        // Sulur asap gelap organik naik & meliuk dari tubuh monster (tanpa bentuk bulat polos)
        const tendrilCount = 7;
        for (let k = 0; k < tendrilCount; k += 1) {
          const frac = k / (tendrilCount - 1);
          const baseOffsetX = (frac - 0.5) * 24;
          const baseY = drawY - 4 - (k % 3) * 8;
          const height = (28 + (k % 3) * 11) * (0.85 + auraPower * 0.28);
          const phase = k * 1.37 + timeSec * (1.7 + (k % 3) * 0.35);
          const drift = Math.sin(phase) * (4.5 + frac * 1.5);
          const tipDrift = Math.sin(phase + 1.45) * 8.5;
          const midX = drawX + baseOffsetX + drift;
          const midY = baseY - height * 0.52;
          const tipX = drawX + baseOffsetX + tipDrift;
          const tipY = baseY - height;
          const segs = 6;
          for (let s = 0; s < segs; s += 1) {
            const t0 = s / segs;
            const t1 = (s + 1) / segs;
            const qx = (t) => (1 - t) * (1 - t) * (drawX + baseOffsetX) + 2 * (1 - t) * t * midX + t * t * tipX;
            const qy = (t) => (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * midY + t * t * tipY;
            const x0 = qx(t0);
            const y0 = qy(t0);
            const x1 = qx(t1);
            const y1 = qy(t1);
            const taper = Math.sin((1 - t0 * 0.85) * Math.PI * 0.5) * (1 - t0 * 0.72);
            const segAlpha = (1 - t0 * 0.78) * auraPower;
            // Lapisan kabut luar gelap-merah tipis
            ag.lineStyle(5.8 * taper, k % 2 === 0 ? 0x260914 : 0x130d19, 0.14 * segAlpha);
            ag.beginPath();
            ag.moveTo(x0, y0);
            ag.lineTo(x1, y1);
            ag.strokePath();
            // Lapisan asap tengah pekat
            ag.lineStyle(2.8 * taper, 0x0b060d, 0.28 * segAlpha);
            ag.beginPath();
            ag.moveTo(x0, y0);
            ag.lineTo(x1, y1);
            ag.strokePath();
            // Ujung asap ungu-abu tipis halus
            if (s >= 2) {
              ag.lineStyle(1.1 * taper, 0x4b1d32, 0.16 * segAlpha);
              ag.beginPath();
              ag.moveTo(x0 + 0.5, y0);
              ag.lineTo(x1 - 0.5, y1);
              ag.strokePath();
            }
          }
        }

        // Kepulan asap pipih bertumpuk & melayang mengikuti angin (menggantikan bulatan fillCircle)
        for (let i = 0; i < this.lorongMonsterSmoke.length; i += 1) {
          const p = this.lorongMonsterSmoke[i];
          if (dt > 0) {
            p.life += dt * (this.lorongMonsterState === 'looming' ? 0.88 : 0.6);
            p.oy -= p.vy * dt * (0.85 + p.life * 0.35);
            p.ox += (p.vx + Math.sin(timeSec * 1.9 + i * 1.2) * 5.2) * dt;
            if (p.life >= 1) {
              p.life = 0;
              p.ox = (Math.random() - 0.5) * 24;
              p.oy = -2 - Math.random() * 14;
              p.r = 2.0 + Math.random() * 3.0;
            }
          }
          const fade = Math.sin(p.life * Math.PI);
          const wx = drawX + p.ox;
          const wy = drawY + p.oy;
          const stretch = 1.65 + p.life * 1.15;
          const wBase = p.r * stretch;
          const hBase = p.r * (0.72 + p.life * 0.22);
          const swayX = Math.sin(timeSec * 2.4 + i) * 2.2;
          const colOuter = i % 3 === 0 ? 0x2b0a17 : 0x150f19;
          const colCore = i % 3 === 0 ? 0x14040a : 0x09070c;
          // Lapisan luar melebar lembut
          ag.fillStyle(colOuter, fade * 0.16 * auraPower);
          ag.fillEllipse(wx + swayX * 0.5, wy, wBase * 1.55, hBase * 1.35);
          // Ekor asap tipis tertarik naik miring
          ag.fillStyle(colOuter, fade * 0.22 * auraPower);
          ag.fillEllipse(wx + swayX, wy - hBase * 0.9, wBase * 0.95, hBase * 1.85);
          // Inti kepulan asap gelap
          ag.fillStyle(colCore, fade * 0.28 * auraPower);
          ag.fillEllipse(wx - swayX * 0.35, wy + hBase * 0.15, wBase * 1.05, hBase * 0.85);

          // Serpihan abu / bara tipis berbentuk belah ketupat (diamond wisp)
          if (i % 4 === 0 && fade > 0.35) {
            const dx = wx + swayX * 1.1;
            const dy = wy - hBase * 1.2;
            const ds = 1.1 + p.life * 0.5;
            ag.fillStyle(0x6b2038, fade * 0.32 * auraPower);
            ag.beginPath();
            ag.moveTo(dx, dy - ds * 1.6);
            ag.lineTo(dx + ds * 0.7, dy);
            ag.lineTo(dx, dy + ds * 1.6);
            ag.lineTo(dx - ds * 0.7, dy);
            ag.closePath();
            ag.fillPath();
          }
        }

        // Kabut gelap tipis diam di belakang tubuh monster saat wujudnya perlahan muncul
        if (this.lorongMonsterState === 'impact') {
          const p = this.lorongMonsterRevealProgress;
          const puffAlpha = Math.sin(Math.min(1, p / 0.92) * Math.PI) * 0.14;
          ag.fillStyle(0x2d1f26, puffAlpha * 0.85);
          ag.fillEllipse(drawX, drawY - 26, 26 + p * 10, 38 + p * 8);
          ag.fillStyle(0x523f46, puffAlpha * 0.45);
          ag.fillEllipse(drawX, drawY - 14, 24 + p * 8, 16 + p * 4);
        }

        const drawMantraDust = (gfx, p, layerScale) => {
          const norm = Math.max(0, Math.min(1, p.life / p.maxLife));
          const age = 1 - norm;
          const fadeIn = Math.min(1, age / 0.1);
          const fadeOut = norm * norm;
          const alpha = fadeIn * fadeOut * p.alphaMult * layerScale;
          if (alpha <= 0.015) return;
          if (p.kind === 'ember') {
            gfx.fillStyle(p.color, alpha * 0.34);
            gfx.fillCircle(p.x, p.y, p.radius * 2.4);
            gfx.fillStyle(0xfff1cf, alpha * 0.92);
            gfx.fillCircle(p.x, p.y, p.radius * 0.92);
          } else if (p.kind === 'wisp') {
            gfx.fillStyle(p.color, alpha * 0.55);
            gfx.fillEllipse(p.x, p.y, p.radius * p.stretch * 2, p.radius * 1.35);
            gfx.fillStyle(p.color, alpha);
            gfx.fillCircle(p.x, p.y, p.radius * 0.68);
          } else if (p.kind === 'ash') {
            const grow = 0.85 + age * 0.3;
            const dLen = Math.min(1.6, Math.hypot(p.vx, p.vy) * 0.032) * p.stretch;
            gfx.fillStyle(p.color, alpha * 0.86);
            gfx.fillEllipse(p.x, p.y, (p.radius * 2 + dLen) * grow, p.radius * 1.5 * grow);
          } else {
            gfx.fillStyle(p.color, alpha);
            gfx.fillCircle(p.x, p.y, p.radius * (0.9 + age * 0.25));
          }
        };

        for (let i = 0; i < dustList.length; i += 1) {
          const p = dustList[i];
          if (!p.rear) continue;
          drawMantraDust(ag, p, 0.78);
        }
      }

      // Kilau mata kuning-merah menatap mangsa / MC (depth +0.0003 dari sprite)
      if (this.lorongMonsterEyeGfx) {
        const eg = this.lorongMonsterEyeGfx;
        eg.clear();
        eg.setDepth(4 + depthOffset + 0.0003);
        const eyePulse = isRevealStill
          ? 0.92 + Math.sin(timeSec * 1.4) * 0.08
          : 0.55 + (Math.sin(timeSec * (isAlertPlayer ? 11 : 4.6)) * 0.5 + 0.5) * 0.45;
        let eyeAlpha;
        if (this.lorongMonsterState === 'lurking') {
          eyeAlpha = 0.16 * eyePulse;
        } else if (this.lorongMonsterState === 'impact') {
          const eyeReveal = Phaser.Math.Clamp((this.lorongMonsterRevealProgress - 0.18) / 0.42, 0, 1);
          eyeAlpha = (0.18 + eyeReveal * 0.82) * eyePulse;
        } else {
          eyeAlpha = 0.78 * eyePulse;
        }
        const eyeColor = isAlertPlayer || this.lorongMonsterState === 'impact' ? 0xff3b30 : 0xffbe3b;
        const rad = Phaser.Math.DegToRad(rotDeg);
        const cosR = Math.cos(rad);
        const sinR = Math.sin(rad);
        const originPx = activeTexW * 0.5;
        const originPy = activeTexH * activeOriginY;
        const eyes = [
          [activeEyes[0], activeEyes[1]],
          [activeEyes[2], activeEyes[3]],
        ];
        const eyeFlare =
          this.lorongMonsterState === 'impact' &&
          this.lorongMonsterRevealProgress > 0.28 &&
          this.lorongMonsterRevealProgress < 0.72
            ? Math.sin(((this.lorongMonsterRevealProgress - 0.28) / 0.44) * Math.PI)
            : 0;
        for (let i = 0; i < eyes.length; i += 1) {
          const lx = (eyes[i][0] - originPx) * sx * (flipX ? -1 : 1);
          const ly = (eyes[i][1] - originPy) * sy;
          const ex = drawX + lx * cosR - ly * sinR;
          const ey = drawY + lx * sinR + ly * cosR;
          eg.fillStyle(eyeColor, eyeAlpha * 0.36);
          eg.fillCircle(ex, ey, isAlertPlayer ? 4.4 : 3.2 + eyeFlare * 2.4);
          eg.fillStyle(0xfff3b0, eyeAlpha * 0.9);
          eg.fillCircle(ex, ey, 1.15 + eyeFlare * 0.45);
        }
      }

      // Lapisan depan efek reveal sederhana: hanya debu mikro & serpihan halus tanpa sweep/tirai (depth +0.0004)
      if (this.lorongMonsterRevealGfx) {
        const rg = this.lorongMonsterRevealGfx;
        rg.clear();
        rg.setDepth(4 + depthOffset + 0.0004);

        // Serpihan halus runcing menyerupai abu kertas/kemenyan yang melayang & berputar
        for (let i = 0; i < shardList.length; i += 1) {
          const s = shardList[i];
          const norm = Math.max(0, Math.min(1, s.life / s.maxLife));
          const alpha = norm * norm * 0.78;
          if (alpha <= 0.02) continue;
          const cosA = Math.cos(s.angle);
          const sinA = Math.sin(s.angle);
          const hw = s.w * 0.5;
          const hh = s.h * 0.5;
          rg.fillStyle(s.color, alpha);
          rg.beginPath();
          rg.moveTo(s.x - hw * cosA, s.y - hw * sinA);
          rg.lineTo(s.x + hh * sinA, s.y - hh * cosA);
          rg.lineTo(s.x + hw * cosA, s.y + hw * sinA);
          rg.lineTo(s.x - hh * sinA, s.y + hh * cosA);
          rg.closePath();
          rg.fillPath();
        }

        // Partikel debu/abu mikro lapisan depan yang halus & natural
        for (let i = 0; i < dustList.length; i += 1) {
          const p = dustList[i];
          if (p.rear) continue;
          const norm = Math.max(0, Math.min(1, p.life / p.maxLife));
          const age = 1 - norm;
          const fadeIn = Math.min(1, age / 0.1);
          const fadeOut = norm * norm;
          const alpha = fadeIn * fadeOut * p.alphaMult;
          if (alpha <= 0.015) continue;
          if (p.kind === 'ember') {
            rg.fillStyle(p.color, alpha * 0.38);
            rg.fillCircle(p.x, p.y, p.radius * 2.5);
            rg.fillStyle(0xfff1cf, alpha * 0.95);
            rg.fillCircle(p.x, p.y, p.radius * 0.95);
          } else if (p.kind === 'wisp') {
            rg.fillStyle(p.color, alpha * 0.58);
            rg.fillEllipse(p.x, p.y, p.radius * p.stretch * 2, p.radius * 1.35);
            rg.fillStyle(p.color, alpha);
            rg.fillCircle(p.x, p.y, p.radius * 0.68);
          } else if (p.kind === 'ash') {
            const grow = 0.85 + age * 0.3;
            const dLen = Math.min(1.6, Math.hypot(p.vx, p.vy) * 0.032) * p.stretch;
            rg.fillStyle(p.color, alpha * 0.88);
            rg.fillEllipse(p.x, p.y, (p.radius * 2 + dLen) * grow, p.radius * 1.5 * grow);
          } else {
            rg.fillStyle(p.color, alpha);
            rg.fillCircle(p.x, p.y, p.radius * (0.9 + age * 0.25));
          }
        }
      }

      // Vignette ketegangan tipis saat mantra terkelupas -> stalking -> looming
      if (this.lorongMonsterState === 'lurking') {
        this.syncLorongVignette(0);
      } else if (this.lorongMonsterState === 'impact') {
        const t = this.lorongMonsterRevealProgress;
        const peak = Math.sin(Math.min(1, t / 0.45) * Math.PI * 0.5);
        this.syncLorongVignette(0.32 + peak * 0.52 - Math.max(0, t - 0.5) * 0.6);
      } else if (this.lorongMonsterState === 'stalking') {
        this.syncLorongVignette(0.5 + Math.sin(timeSec * 3.8) * 0.06);
      } else if (this.lorongMonsterState === 'looming') {
        this.syncLorongVignette((isAlertPlayer ? 0.68 : 0.58) + Math.sin(timeSec * 4.4) * 0.08);
      }
    }

    startKosGirlFall(threatX = null) {
      if (!this.kosGirlSprite || this.kosGirlState === 'falling' || this.kosGirlState === 'fallen') {
        return;
      }
      this.kosGirlState = 'falling';
      this.kosGirlFallTimer = 0;
      this.kosGirlFallFrame = 0;
      this.kosGirlFallJumpZ = 0;
      this.kosGirlFallShook = false;
      this.hideKosGirlBubble();
      const refX = Number.isFinite(threatX) ? threatX : this.player ? this.player.x : this.kosGirlX - 1;
      const threatOnLeft = refX <= this.kosGirlX;
      this.kosGirlFallDir = threatOnLeft ? 1 : -1;
      this.kosGirlSprite.setFlipX(!threatOnLeft);
      if (this.textures.exists('kos_girl_fall')) {
        this.kosGirlSprite.setTexture('kos_girl_fall', 0);
        this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
      }
    }

    startLorongCutsceneNow() {
      if (this.lorongCutscenePlayed) return false;
      this.lorongCutscenePlayed = true;
      this.lorongCutsceneDelayTimer = 0;
      this.hideKosGirlBubble();
      this.stopPlayerMotionAndActions();
      const applyLorongRescuePose = () => {
        this.stopPlayerMotionAndActions();
        this.lorongFocusActive = false;
        this.lorongFocusZoom = 1;
        this.hideKosGirlBubble();
        // Posisi akhir sesuai Panel 6: cewek aman duduk di belakang MC, MC berdiri menghadang monster
        this.kosGirlArrived = true;
        this.kosGirlState = 'fallen';
        this.kosGirlFallJumpZ = 0;
        this.kosGirlFallFrame = 14;
        this.kosGirlX = 122;
        this.kosGirlY = C.LORONG_GIRL_Y;
        if (this.kosGirlSprite) {
          if (this.textures.exists('kos_girl_fall')) {
            this.kosGirlSprite.setTexture('kos_girl_fall', 14);
            this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
          }
          this.kosGirlSprite.setFlipX(true);
          this.kosGirlSprite.setAngle(0);
          this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
          this.kosGirlSprite.setVisible(true);
        }
        if (this.kosGirlShadow) this.kosGirlShadow.setVisible(true);
        this.lorongMonsterX = 292;
        this.lorongMonsterY = C.LORONG_MONSTER_Y;
        this.lorongMonsterState = 'looming';
        this.lorongMonsterStateTimer = 0;
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealProgress = 1;
        this.lorongMonsterFacing = -1;
        this.lorongMonsterWalkFrame = 0;
        this.lorongMonsterWalkPos = 0;
        this.lorongMonsterAttackTimer = 0;
        if (this.lorongMonsterSprite) {
          if (this.textures.exists('lorong_monster')) {
            this.lorongMonsterSprite.setTexture('lorong_monster');
          }
          this.lorongMonsterSprite.clearTint();
          this.lorongMonsterSprite.setAlpha(1);
          this.lorongMonsterSprite.setVisible(true);
        }
        if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(true);
        if (this.player) {
          const targetPx = 178;
          const targetPy = 206;
          const dx = targetPx - this.player.x;
          const newY = targetPy - (this.playerJumpZ || 0);
          const dy = newY - this.player.y;
          this.player.x = targetPx;
          this.playerGroundY = targetPy;
          this.player.y = newY;
          if (this.player.body) {
            this.player.body.x += dx;
            this.player.body.prev.x += dx;
            this.player.body.y += dy;
            this.player.body.prev.y += dy;
          }
          this.facing = 1;
        }
        // Buka skill & wujud Belati Teleport saat adegan penyelamatan cewek di kosan
        appState.humanTeleportUnlocked = true;
        if (!appState.humanTeleportTutorialDone) {
          this.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
          this.humanTeleportChargeTimer = 0;
          this.humanTeleportEmptyCooldown = 0;
        }
        if (appState.form !== 'knight') {
          appState.weapon = appState.humanTeleportTutorialDone ? 'knife' : 'unarmed';
          if (appState.weapon === 'pistol') appState.weapon = 'unarmed';
          this.humanKnifePhase = 'ready';
          if (this.humanPistolSprite) this.humanPistolPhase = 'idle';
          this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, 0);
        }
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        this.updateCamera(0, true);
        this.updateKosGirl(0);
        this.updateLorongMonster(0);
        if (!appState.humanTeleportTutorialDone) {
          this.lorongPreTutorialFreeze = true;
          this.syncHumanTutorialDim();
        }
      };
      if (PG.cutscene && PG.cutscene.playLorongCutscene) {
        PG.cutscene.playLorongCutscene(
          () => {
            if (!this.lorongPreTutorialFreeze && !appState.humanTeleportTutorialDone) {
              applyLorongRescuePose();
            }
            this.lorongPreTutorialFreeze = false;
            if (!appState.humanTeleportTutorialDone) {
              this.startHumanTeleportTutorial();
            } else {
              applyLorongRescuePose();
              if (this.showNotice) {
                this.showNotice('Belati Teleport siap digunakan');
              }
            }
            const stageEl = document.getElementById('game-stage');
            if (stageEl) stageEl.focus({ preventScroll: true });
          },
          {
            exitMs: 680,
            onExitStart: applyLorongRescuePose,
          },
        );
        return true;
      }
      applyLorongRescuePose();
      this.lorongPreTutorialFreeze = false;
      if (!appState.humanTeleportTutorialDone) {
        this.startHumanTeleportTutorial();
      }
      return true;
    }

    skipMotorcycleFocusAdegan() {
      if (!this.motorcycleActive) return false;
      if (this.begalCutscenePending) {
        this.begalCutsceneDelayTimer = 0;
        return true;
      }
      if (
        this.motorcyclePhase === 'camera-focus-ride' ||
        (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0)
      ) {
        if (this.motorcycleSprite) {
          this.motorcycleSprite.setPosition(this.motorcycleStopX, this.motorcycleY);
          this.motorcycleSprite.setRotation(0);
          if (this.textures.exists('motorcycle_stop_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_stop_sheet', 5);
            this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_STOP_ORIGIN_Y);
            this.motorcycleUsingStopSheet = true;
          }
        }
        if (this.motorcycleWheelOverlay) {
          this.motorcycleWheelOverlay.clear();
          this.motorcycleWheelOverlay.setVisible(false);
        }
        if (this.motorcycleShadow) {
          this.motorcycleShadow.setPosition(
            Math.round(this.motorcycleStopX),
            Math.round(this.motorcycleY) + 1,
          );
        }
        this.motorcyclePhaseTimer = 0;
        this.motorcycleSettleTimer = 0;
        this.motorcycleConfrontTimer = 0;
        this.motorcyclePhase = 'confrontation';
        this.cameraReturnActive = false;
        if (this.player && this.isPlayerOffscreenForMoto()) {
          const begalX = this.begalSprite
            ? this.begalSprite.x
            : this.motorcycleStopX + this.motorcycleDir * C.MOTORCYCLE_BEGAL_STANDOFF_PX;
          const relocateDistPx = C.PLAYER_RELOCATE_BEGAL_DISTANCE_METERS * C.PIXELS_PER_METER;
          const signedDist = (begalX - this.player.x) * this.motorcycleDir;
          if (signedDist > relocateDistPx) {
            const targetX = begalX - this.motorcycleDir * relocateDistPx;
            if (this.player.body) {
              this.player.body.reset(targetX, this.player.y);
            } else {
              this.player.setX(targetX);
            }
          }
        }
        this.updateCamera(0, true);
        this.showNotice('Berhadapan dengan begal!');
        return true;
      }
      return false;
    }

    getSkippableAdegan() {
      if (!this.isPlaying || this.isPaused || this.isPlayerDying) return null;
      if (
        this.inLorong &&
        this.lorongFocusActive &&
        !this.lorongCutscenePlayed &&
        !(PG.cutscene && PG.cutscene.isActive())
      ) {
        return {
          canNext: false,
          onSkip: () => this.startLorongCutsceneNow(),
        };
      }
      if (
        this.motorcycleActive &&
        (this.motorcyclePhase === 'camera-focus-ride' ||
          (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0) ||
          this.begalCutscenePending) &&
        !(PG.cutscene && PG.cutscene.isActive())
      ) {
        return {
          canNext: false,
          onSkip: () => this.skipMotorcycleFocusAdegan(),
        };
      }
      return null;
    }

    updateKosGirl(dt = 0) {
      if (
        !this.inLorong ||
        !this.kosGirlSprite ||
        (!this.kosGirlSprite.visible && this.kosGirlState !== 'enter_door')
      ) {
        this.hideKosGirlBubble();
        return;
      }
      if (dt <= 0 && this.isHumanTutorialFreezeActive && this.isHumanTutorialFreezeActive()) return;
      const depthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
      const timeSec = this.time ? this.time.now * 0.001 : 0;

      // Fallback kaget oleh player hanya jika sprite monster lorong tidak tersedia
      if (
        !this.lorongMonsterSprite &&
        this.kosGirlState !== 'falling' &&
        this.kosGirlState !== 'fallen' &&
        this.kosGirlState !== 'standing' &&
        this.kosGirlState !== 'enter_door' &&
        this.kosGirlState !== 'entered' &&
        this.kosGirlState !== 'escort' &&
        this.player &&
        !this.isPlayerDying &&
        this.textures.exists('kos_girl_fall')
      ) {
        const dx = Math.abs(this.player.x - this.kosGirlX);
        const dy = Math.abs(this.playerGroundY - this.kosGirlY);
        if (dx <= C.LORONG_GIRL_SCARE_DX && dy <= C.LORONG_GIRL_SCARE_DY) {
          this.startKosGirlFall();
        }
      }

      // Transisi bangkit berdiri secara halus setelah dialog penutup Adegan 5
      if (this.kosGirlState === 'standing') {
        this.kosGirlStandTimer = (this.kosGirlStandTimer || 0) + dt;
        const t = this.kosGirlStandTimer;
        const standDepthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
        let sx = S.KOS_GIRL_SCALE;
        let sy = S.KOS_GIRL_SCALE;
        let rotDeg = 0;

        if (t < 0.66 && this.textures.exists('kos_girl_fall')) {
          // 14 -> 12 -> 10 -> 9 (tenangkan napas lalu menumpu untuk bangun)
          let frameIdx = 14;
          if (t < 0.14) frameIdx = 14;
          else if (t < 0.28) frameIdx = 13;
          else if (t < 0.40) frameIdx = 12;
          else if (t < 0.50) frameIdx = 11;
          else if (t < 0.59) frameIdx = 10;
          else frameIdx = 9;
          if (
            this.kosGirlSprite.texture.key !== 'kos_girl_fall' ||
            String(this.kosGirlSprite.frame.name) !== String(frameIdx)
          ) {
            this.kosGirlSprite.setTexture('kos_girl_fall', frameIdx);
            this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
          }
          if (t >= 0.48) {
            // Antisipasi menumpu sebelum bangkit
            const prep = Math.sin(Phaser.Math.Clamp((t - 0.48) / 0.18, 0, 1) * Math.PI);
            sx = S.KOS_GIRL_SCALE * (1 + prep * 0.032);
            sy = S.KOS_GIRL_SCALE * (1 - prep * 0.045);
            rotDeg = (this.kosGirlFallDir || 1) * prep * 1.4;
          }
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale(28 / 48, 0.4);
            this.kosGirlShadow.setAlpha(0.76);
            this.kosGirlShadow.setDepth(3 + standDepthOffset);
          }
        } else {
          // Fase naik halus ke pose berdiri penuh (kos_girl_idle)
          const riseT = Phaser.Math.Clamp((t - 0.66) / 0.26, 0, 1);
          const easeOut = 1 - Math.pow(1 - riseT, 3);
          const settle = Math.sin(riseT * Math.PI) * 0.028 * (1 - riseT * 0.4);
          if (this.textures.exists('kos_girl_idle') && this.kosGirlSprite.texture.key !== 'kos_girl_idle') {
            this.kosGirlSprite.setTexture('kos_girl_idle');
            this.kosGirlSprite.setOrigin(0.5, 1);
            const lookDir = this.player ? (this.player.x >= this.kosGirlX ? 1 : -1) : 1;
            this.kosGirlSprite.setFlipX(lookDir > 0);
          }
          sx = S.KOS_GIRL_SCALE * Phaser.Math.Linear(1.07, 1.0, easeOut);
          sy = S.KOS_GIRL_SCALE * (Phaser.Math.Linear(0.74, 1.0, easeOut) + settle);
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale(Phaser.Math.Linear(26 / 48, 18 / 48, easeOut), Phaser.Math.Linear(0.39, 0.34, easeOut));
            this.kosGirlShadow.setAlpha(Phaser.Math.Linear(0.74, 0.68, easeOut));
            this.kosGirlShadow.setDepth(3 + standDepthOffset);
          }
        }

        this.kosGirlSprite.setScale(sx, sy);
        this.kosGirlSprite.setAngle(rotDeg);
        this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
        this.kosGirlSprite.setDepth(4 + standDepthOffset);
        this.hideKosGirlBubble();

        if (t >= 0.92) {
          this.kosGirlState = 'enter_door';
          this.kosGirlEnterPhase =
            Math.abs(C.LORONG_DOOR_CENTER_X - this.kosGirlX) > 0.8 ? 'walk_align_x' : 'turn_to_door';
          this.kosGirlEnterTimer = 0;
          this.lorongDoorOpenAmount = 0;
          this.kosGirlStandTimer = 0;
          this.kosGirlWalkPos = 0;
          this.kosGirlWalkFrame = 0;
          this.kosGirlEscortVx = 0;
          this.kosGirlEscortVy = 0;
          this.kosGirlEscortMoving = false;
        }
        return;
      }

      // Sudah aman masuk ke kamar kos tengah (pintu berlampu paling terang)
      if (this.kosGirlState === 'entered') {
        if (this.kosGirlSprite) this.kosGirlSprite.setVisible(false);
        if (this.kosGirlShadow) this.kosGirlShadow.setVisible(false);
        if (this.drawLorongDoor) this.drawLorongDoor(0, 0);
        this.hideKosGirlBubble();
        return;
      }

      // Adegan perempuan kos berjalan menjauh menuju pintu tengah, membuka pintu, masuk, lalu menutup pintu
      if (this.kosGirlState === 'enter_door') {
        this.hideKosGirlBubble();
        const doorX = C.LORONG_DOOR_CENTER_X;
        const doorStopY = C.LORONG_DOOR_STOP_Y;
        const hasEnterSheet = this.textures.exists('kos_girl_enter_sheet');

        // Tahap 1: Jalan mendatar ke kanan (atau kiri jika di sebelah kanan pintu) sejajar pintu tanpa serong & tanpa langsung balik badan
        if (this.kosGirlEnterPhase === 'walk_align_x') {
          const dx = doorX - this.kosGirlX;
          const absDx = Math.abs(dx);
          const dirX = dx >= 0 ? 1 : -1;
          if (dt > 0 && absDx > 0.6) {
            const walkSpeed = 18.0;
            const step = Math.min(absDx, walkSpeed * dt);
            this.kosGirlX += dirX * step;
            const pxPerFrame = 3.2;
            this.kosGirlWalkPos = ((this.kosGirlWalkPos || 0) + step / pxPerFrame) % S.KOS_GIRL_FRAME_COUNT;
            this.kosGirlWalkFrame = Math.floor(this.kosGirlWalkPos);
          }
          if (this.textures.exists('kos_girl_sheet')) {
            const wf = (this.kosGirlWalkFrame || 0) % S.KOS_GIRL_FRAME_COUNT;
            if (
              this.kosGirlSprite.texture.key !== 'kos_girl_sheet' ||
              String(this.kosGirlSprite.frame.name) !== String(wf)
            ) {
              this.kosGirlSprite.setTexture('kos_girl_sheet', wf);
            }
          }
          this.kosGirlSprite.setOrigin(0.5, 1);
          this.kosGirlSprite.setFlipX(dirX > 0);
          this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
          this.kosGirlSprite.setAngle(0);
          this.kosGirlSprite.setAlpha(1);
          this.kosGirlSprite.clearTint();
          this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
          const alignDepthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
          this.kosGirlSprite.setDepth(4 + alignDepthOffset);
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setVisible(true);
            this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale(18 / 48, 0.34);
            this.kosGirlShadow.setAlpha(0.68);
            this.kosGirlShadow.setDepth(3 + alignDepthOffset);
          }
          if (this.drawLorongDoor) this.drawLorongDoor(0, 0);

          if (Math.abs(doorX - this.kosGirlX) <= 0.8) {
            this.kosGirlX = doorX;
            this.kosGirlWalkPos = 0;
            this.kosGirlWalkFrame = 0;
            this.kosGirlEnterPhase = 'turn_to_door';
            this.kosGirlEnterTimer = 0;
          }
          return;
        }

        // Tahap 2: Jeda berbalik badan halus menghadap pintu sebelum melangkah lurus ke atas
        if (this.kosGirlEnterPhase === 'turn_to_door') {
          this.kosGirlEnterTimer = (this.kosGirlEnterTimer || 0) + dt;
          if (this.kosGirlEnterTimer < 0.08 && this.textures.exists('kos_girl_idle')) {
            if (this.kosGirlSprite.texture.key !== 'kos_girl_idle') {
              this.kosGirlSprite.setTexture('kos_girl_idle');
            }
            this.kosGirlSprite.setFlipX(false);
          } else if (hasEnterSheet) {
            if (
              this.kosGirlSprite.texture.key !== 'kos_girl_enter_sheet' ||
              String(this.kosGirlSprite.frame.name) !== '0'
            ) {
              this.kosGirlSprite.setTexture('kos_girl_enter_sheet', 0);
            }
            this.kosGirlSprite.setFlipX(false);
          }
          this.kosGirlSprite.setOrigin(0.5, 1);
          this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
          this.kosGirlSprite.setAngle(0);
          this.kosGirlSprite.setAlpha(1);
          this.kosGirlSprite.clearTint();
          this.kosGirlSprite.setPosition(doorX, this.kosGirlY);
          const turnDepthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
          this.kosGirlSprite.setDepth(4 + turnDepthOffset);
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setVisible(true);
            this.kosGirlShadow.setPosition(doorX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale(18 / 48, 0.34);
            this.kosGirlShadow.setAlpha(0.68);
            this.kosGirlShadow.setDepth(3 + turnDepthOffset);
          }
          if (this.drawLorongDoor) this.drawLorongDoor(0, 0);

          if (this.kosGirlEnterTimer >= 0.22) {
            this.kosGirlEnterPhase = 'walk_to_door';
            this.kosGirlEnterTimer = 0;
            this.kosGirlWalkPos = 0;
            this.kosGirlWalkFrame = 0;
          }
          return;
        }

        // Tahap 3: Jalan lurus vertikal menuju ambang pintu kos tengah
        if (this.kosGirlEnterPhase === 'walk_to_door') {
          this.kosGirlX = doorX;
          const dy = doorStopY - this.kosGirlY;
          const absDy = Math.abs(dy);
          if (dt > 0 && absDy > 0.6) {
            const walkSpeed = 14.5;
            const step = Math.min(absDy, walkSpeed * dt);
            this.kosGirlY += Math.sign(dy) * step;
            this.kosGirlWalkPos = ((this.kosGirlWalkPos || 0) + dt * 4.4) % 4;
            this.kosGirlWalkFrame = Math.floor(this.kosGirlWalkPos);
          }
          if (hasEnterSheet) {
            if (
              this.kosGirlSprite.texture.key !== 'kos_girl_enter_sheet' ||
              String(this.kosGirlSprite.frame.name) !== String(this.kosGirlWalkFrame % 4)
            ) {
              this.kosGirlSprite.setTexture('kos_girl_enter_sheet', this.kosGirlWalkFrame % 4);
            }
          }
          this.kosGirlSprite.setOrigin(0.5, 1);
          this.kosGirlSprite.setFlipX(false);
          // Skala perspektif halus saat melangkah naik menuju ambang pintu kos
          const depthT = Phaser.Math.Clamp((C.LORONG_GIRL_Y - this.kosGirlY) / Math.max(1, C.LORONG_GIRL_Y - doorStopY), 0, 1);
          const sc = S.KOS_GIRL_SCALE * Phaser.Math.Linear(1.0, 0.90, depthT);
          this.kosGirlSprite.setScale(sc);
          this.kosGirlSprite.setAngle(0);
          this.kosGirlSprite.setAlpha(1);
          this.kosGirlSprite.clearTint();
          this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
          const enterDepthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
          this.kosGirlSprite.setDepth(4 + enterDepthOffset);
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setVisible(true);
            this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale((18 / 48) * Phaser.Math.Linear(1.0, 0.88, depthT), 0.34);
            this.kosGirlShadow.setAlpha(0.68);
            this.kosGirlShadow.setDepth(3 + enterDepthOffset);
          }
          if (this.drawLorongDoor) this.drawLorongDoor(0, 0);

          if (Math.abs(doorStopY - this.kosGirlY) <= 0.8) {
            this.kosGirlX = doorX;
            this.kosGirlY = doorStopY;
            this.kosGirlEnterPhase = 'reach_handle';
            this.kosGirlEnterTimer = 0;
          }
          return;
        }

        if (this.kosGirlEnterPhase === 'reach_handle') {
          this.kosGirlEnterTimer = (this.kosGirlEnterTimer || 0) + dt;
          const t = this.kosGirlEnterTimer;
          const frameIdx = t < 0.22 ? 4 : 5;
          if (hasEnterSheet) {
            if (
              this.kosGirlSprite.texture.key !== 'kos_girl_enter_sheet' ||
              String(this.kosGirlSprite.frame.name) !== String(frameIdx)
            ) {
              this.kosGirlSprite.setTexture('kos_girl_enter_sheet', frameIdx);
            }
          }
          this.kosGirlSprite.setOrigin(0.5, 1);
          this.kosGirlSprite.setFlipX(false);
          this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE * 0.90);
          this.kosGirlSprite.setAngle(0);
          this.kosGirlSprite.setAlpha(1);
          this.kosGirlSprite.clearTint();
          this.kosGirlSprite.setPosition(doorX, doorStopY);
          const enterDepthOffset = (doorStopY - C.ROAD_MIN_Y) * 0.01;
          this.kosGirlSprite.setDepth(4 + enterDepthOffset);
          if (this.kosGirlShadow) {
            this.kosGirlShadow.setVisible(true);
            this.kosGirlShadow.setPosition(doorX, doorStopY + 0.5);
            this.kosGirlShadow.setScale((18 / 48) * 0.88, 0.34);
            this.kosGirlShadow.setAlpha(0.68);
            this.kosGirlShadow.setDepth(3 + enterDepthOffset);
          }
          // Celah pintu mulai membuka pelan di penghujung jangkauan gagang
          const crack = t > 0.44 ? Phaser.Math.Clamp((t - 0.44) / 0.14, 0, 1) * 0.12 : 0;
          this.lorongDoorOpenAmount = crack;
          if (this.drawLorongDoor) this.drawLorongDoor(crack, timeSec);
          if (t >= 0.58) {
            this.kosGirlEnterPhase = 'open_and_enter';
            this.kosGirlEnterTimer = 0;
          }
          return;
        }

        if (this.kosGirlEnterPhase === 'open_and_enter') {
          this.kosGirlEnterTimer = (this.kosGirlEnterTimer || 0) + dt;
          const t = this.kosGirlEnterTimer;
          if (!this.lorongDoorOpenSfxPlayed && t >= 0.02) {
            this.lorongDoorOpenSfxPlayed = true;
            if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('door');
          }
          // Buka pintu (0..0.46), perempuan masuk (0.16..1.04), jeda terbuka 1 detik (1.04..2.04), tutup (2.04..2.52)
          let openAmount = 1;
          if (t < 0.46) {
            const p = Phaser.Math.Clamp(t / 0.46, 0, 1);
            openAmount = 0.12 + 0.88 * (1 - Math.pow(1 - p, 3));
          } else if (t > 2.04) {
            const p = Phaser.Math.Clamp((t - 2.04) / 0.48, 0, 1);
            openAmount = 1 - (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
          }
          this.lorongDoorOpenAmount = openAmount;
          if (this.drawLorongDoor) this.drawLorongDoor(openAmount, timeSec);

          // Perempuan mendorong pintu (frame 6) lalu melangkah masuk ke dalam kamar kos (frame 7)
          if (t < 1.06) {
            const frameIdx = t < 0.52 ? 6 : 7;
            if (hasEnterSheet) {
              if (
                this.kosGirlSprite.texture.key !== 'kos_girl_enter_sheet' ||
                String(this.kosGirlSprite.frame.name) !== String(frameIdx)
              ) {
                this.kosGirlSprite.setTexture('kos_girl_enter_sheet', frameIdx);
              }
            }
            const stepT = Phaser.Math.Clamp((t - 0.16) / 0.86, 0, 1);
            const easeStep = stepT * stepT * (3 - 2 * stepT);
            const curY = Phaser.Math.Linear(doorStopY, C.LORONG_DOOR_BOTTOM - 0.4, easeStep);
            const curSc = S.KOS_GIRL_SCALE * Phaser.Math.Linear(0.90, 0.80, easeStep);
            const fadeT = Phaser.Math.Clamp((t - 0.58) / 0.42, 0, 1);
            const curAlpha = 1 - fadeT * fadeT;
            this.kosGirlX = doorX;
            this.kosGirlY = curY;
            this.kosGirlSprite.setOrigin(0.5, 1);
            this.kosGirlSprite.setFlipX(false);
            this.kosGirlSprite.setScale(curSc);
            this.kosGirlSprite.setAngle(0);
            this.kosGirlSprite.setAlpha(curAlpha);
            this.kosGirlSprite.setPosition(doorX, curY);
            const enterDepthOffset = (curY - C.ROAD_MIN_Y) * 0.01;
            this.kosGirlSprite.setDepth(4 + enterDepthOffset);
            if (t > 0.22) {
              this.kosGirlSprite.setTint(0xfff1d6);
            } else {
              this.kosGirlSprite.clearTint();
            }
            if (this.kosGirlShadow) {
              this.kosGirlShadow.setVisible(curAlpha > 0.05);
              this.kosGirlShadow.setPosition(doorX, curY + 0.5);
              this.kosGirlShadow.setScale((18 / 48) * Phaser.Math.Linear(0.88, 0.72, easeStep), 0.34);
              this.kosGirlShadow.setAlpha(0.68 * curAlpha);
              this.kosGirlShadow.setDepth(3 + enterDepthOffset);
            }
          } else {
            this.kosGirlSprite.setVisible(false);
            if (this.kosGirlShadow) this.kosGirlShadow.setVisible(false);
          }

          if (t >= 2.52) {
            this.kosGirlState = 'entered';
            this.kosGirlEnterTimer = 0;
            this.lorongDoorOpenAmount = 0;
            this.kosGirlSprite.setVisible(false);
            this.kosGirlSprite.setAlpha(1);
            this.kosGirlSprite.clearTint();
            if (this.kosGirlShadow) this.kosGirlShadow.setVisible(false);
            if (this.drawLorongDoor) this.drawLorongDoor(0, 0);
            this.lorongDoorSfxDelayTimer = 1.0;
          }
          return;
        }
      }

      // Setelah bangkit (Penutup Adegan 5): berjalan natural tersinkronisasi langkah mengikuti player keluar lorong
      if (this.kosGirlState === 'escort') {
        const hasPlayer = Boolean(this.player && !this.isPlayerDying);
        const px = hasPlayer ? this.player.x : this.kosGirlX;
        const py = hasPlayer ? this.playerGroundY : this.kosGirlY;
        const dx = px - this.kosGirlX;
        const dy = py - this.kosGirlY;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        // Histeresis jarak agar tidak jitter start/stop
        const shouldFollow = this.kosGirlEscortMoving
          ? absDx > 26 || absDy > 5
          : absDx > 36 || absDy > 8;
        this.kosGirlEscortMoving = Boolean(hasPlayer && shouldFollow);

        // Biarkan tetap berjalan lambat sesuai ritme asli kos-girl (tanpa dipercepat)
        const strideWeights = [1.05, 0.58, 0.92, 1.12, 1.05, 0.54, 0.9, 1.1];
        const curWf = (this.kosGirlWalkFrame || 0) % 8;
        const strideWeight = strideWeights[curWf] || 1.0;
        const maxSpeed = C.LORONG_GIRL_SPEED || 11.5;

        let targetVx = 0;
        let targetVy = 0;
        if (this.kosGirlEscortMoving) {
          const dirX = dx >= 0 ? 1 : -1;
          const distYScale = Phaser.Math.Clamp((absDy - 2) / 14, 0, 1);
          if (absDx > 24) {
            targetVx = dirX * maxSpeed * strideWeight;
          }
          if (absDy > 3) {
            targetVy = Math.sign(dy) * maxSpeed * 0.65 * distYScale;
          }
        }

        const accel = 70;
        const decel = 90;
        let vx = this.kosGirlEscortVx || 0;
        let vy = this.kosGirlEscortVy || 0;
        if (dt > 0) {
          const rateX = Math.abs(targetVx) > Math.abs(vx) ? accel : decel;
          const rateY = Math.abs(targetVy) > Math.abs(vy) ? accel : decel;
          vx = Math.abs(targetVx - vx) <= rateX * dt ? targetVx : vx + Math.sign(targetVx - vx) * rateX * dt;
          vy = Math.abs(targetVy - vy) <= rateY * dt ? targetVy : vy + Math.sign(targetVy - vy) * rateY * dt;
          const prevX = this.kosGirlX;
          const prevY = this.kosGirlY;
          this.kosGirlX = Phaser.Math.Clamp(prevX + vx * dt, C.LORONG_MIN_X + 12, C.LORONG_MAX_X - 12);
          this.kosGirlY = Phaser.Math.Clamp(prevY + vy * dt, C.LORONG_MIN_Y, C.LORONG_MAX_Y);
          const moved = Math.hypot(this.kosGirlX - prevX, this.kosGirlY - prevY);
          this.kosGirlEscortVx = vx;
          this.kosGirlEscortVy = vy;

          const movingNow = moved > 0.01 && Math.hypot(vx, vy) > 1.5;
          if (movingNow) {
            if (this.textures.exists('kos_girl_sheet') && this.kosGirlSprite.texture.key !== 'kos_girl_sheet') {
              this.kosGirlSprite.setTexture('kos_girl_sheet', curWf);
            }
            this.kosGirlSprite.setOrigin(0.5, 1);
            if (Math.abs(vx) > 1.5) {
              this.kosGirlSprite.setFlipX(vx > 0);
            }
            // Sinkronisasi frame 1:1 dengan kecepatan lambat asli (11.5 px/s / 3.8 fps ≈ 3.0 px/frame)
            const pxPerFrame = 3.0;
            this.kosGirlWalkPos = ((this.kosGirlWalkPos || 0) + moved / pxPerFrame) % S.KOS_GIRL_FRAME_COUNT;
            const nextFrame = Math.floor(this.kosGirlWalkPos);
            if (nextFrame !== this.kosGirlWalkFrame) {
              this.kosGirlWalkFrame = nextFrame;
              this.kosGirlSprite.setFrame(nextFrame);
            }
            this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
            this.kosGirlSprite.setAngle(0);
          } else {
            this.kosGirlWalkPos = 0;
            this.kosGirlWalkFrame = 0;
            if (this.textures.exists('kos_girl_idle') && this.kosGirlSprite.texture.key !== 'kos_girl_idle') {
              this.kosGirlSprite.setTexture('kos_girl_idle');
            }
            this.kosGirlSprite.setOrigin(0.5, 1);
            if (hasPlayer && Math.abs(dx) > 6) {
              this.kosGirlSprite.setFlipX(dx > 0);
            }
            const raw = Math.sin(timeSec * 3.1 + 2.1) * 0.5 + 0.5;
            const breath = Math.pow(raw, 1.6);
            this.kosGirlSprite.setScale(
              S.KOS_GIRL_SCALE * (1 - breath * 0.006),
              S.KOS_GIRL_SCALE * (1 + breath * 0.022),
            );
            this.kosGirlSprite.setAngle(0);
          }
        }

        const escortDepthOffset = (this.kosGirlY - C.ROAD_MIN_Y) * 0.01;
        this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
        this.kosGirlSprite.setDepth(4 + escortDepthOffset);
        if (this.kosGirlShadow) {
          this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
          this.kosGirlShadow.setScale(18 / 48, 0.34);
          this.kosGirlShadow.setAlpha(0.68);
          this.kosGirlShadow.setDepth(3 + escortDepthOffset);
        }
        this.hideKosGirlBubble();
        return;
      }

      if (this.kosGirlState === 'falling' || this.kosGirlState === 'fallen') {
        // 15 frame: F0, B0, F1, B1, F2, B2, F3, B3, F4, B4, F5, B5, F6, B6, F7
        // Frame sela (indeks ganjil) lewat cepat agar transisi gerak mulus tanpa jeda patah
        const fallDurations = [
          0.11, 0.06, // F0 -> B0 (tersentak awal)
          0.12, 0.06, // F1 -> B1 (lompat kaget -> goyah)
          0.11, 0.06, // F2 -> B2 (kehilangan keseimbangan -> condong belakang)
          0.13, 0.07, // F3 -> B3 (melayang jatuh -> meluncur ke lantai)
          0.22, 0.09, // F4 -> B4 (menghantam lantai -> bangkit duduk)
          0.66, 0.12, // F5 -> B5 (pusing -> berkedip mulai sadar)
          0.58, 0.13, // F6 -> B6 (bingung -> mulai pucat ketakutan)
        ];
        const totalFallDur = 2.52;
        const lastFallFrame = 14;
        if (this.kosGirlState === 'falling') {
          this.kosGirlFallTimer += dt;
          let acc = 0;
          let frameIdx = lastFallFrame;
          let localT = 0;
          for (let i = 0; i < fallDurations.length; i += 1) {
            if (this.kosGirlFallTimer < acc + fallDurations[i]) {
              frameIdx = i;
              localT = (this.kosGirlFallTimer - acc) / fallDurations[i];
              break;
            }
            acc += fallDurations[i];
          }
          if (frameIdx !== this.kosGirlFallFrame) {
            this.kosGirlFallFrame = frameIdx;
            if (this.textures.exists('kos_girl_fall')) {
              this.kosGirlSprite.setTexture('kos_girl_fall', frameIdx);
              this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
            }
          } else if (
            this.textures.exists('kos_girl_fall') &&
            this.kosGirlSprite.texture.key !== 'kos_girl_fall'
          ) {
            this.kosGirlSprite.setTexture('kos_girl_fall', frameIdx);
            this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
          }

          let sx = S.KOS_GIRL_SCALE;
          let sy = S.KOS_GIRL_SCALE;
          let rotDeg = 0;
          let jumpZ = 0;
          let moveSpeed = 0;

          if (frameIdx === 0) {
            // F0: tersentak berhenti melihat player
            sx = S.KOS_GIRL_SCALE * (1 + 0.012 * (1 - localT));
            sy = S.KOS_GIRL_SCALE * (1 - 0.012 * (1 - localT));
          } else if (frameIdx === 1) {
            // B0: mulai terlonjak kaget
            jumpZ = localT * 1.4;
            sx = S.KOS_GIRL_SCALE * (1 - localT * 0.015);
            sy = S.KOS_GIRL_SCALE * (1 + localT * 0.022);
            moveSpeed = 9 * localT;
          } else if (frameIdx === 2) {
            // F1: lompat kaget kecil!
            const pop = Math.sin(localT * Math.PI);
            jumpZ = 1.4 + pop * 1.6;
            sx = S.KOS_GIRL_SCALE * (0.985 - pop * 0.016);
            sy = S.KOS_GIRL_SCALE * (1.022 + pop * 0.02);
            moveSpeed = 9 + localT * 7;
          } else if (frameIdx === 3) {
            // B1: goyah kehilangan keseimbangan
            jumpZ = 1.4 + localT * 0.35;
            moveSpeed = 16 + localT * 10;
          } else if (frameIdx === 4) {
            // F2: kehilangan keseimbangan ke belakang
            jumpZ = 1.75 + localT * 0.45;
            moveSpeed = 26 + localT * 3;
          } else if (frameIdx === 5) {
            // B2: terhuyung miring ke belakang
            jumpZ = 2.2 + localT * 1.1;
            moveSpeed = 29 + localT * 3;
          } else if (frameIdx === 6) {
            // F3: puncak melayang jatuh ke belakang mengikuti gravitasi
            jumpZ = 3.3 - localT * localT * 1.7;
            moveSpeed = 32 - localT * 6;
          } else if (frameIdx === 7) {
            // B3: meluncur deras turun mendekati lantai
            jumpZ = 1.6 * (1 - localT);
            moveSpeed = 26 - localT * 14;
          } else if (frameIdx === 8) {
            // F4: menghantam lantai beton! Squash elastis halus tanpa guncangan kamera
            const bounce = Math.exp(-localT * 6.5);
            sx = S.KOS_GIRL_SCALE * (1 + bounce * 0.08);
            sy = S.KOS_GIRL_SCALE * (1 - bounce * 0.085);
            moveSpeed = 9 * (1 - localT);
            this.kosGirlFallShook = true;
          } else if (frameIdx === 9) {
            // B4: memantul kecil & bangkit duduk
            const settle = Math.sin(localT * Math.PI);
            sx = S.KOS_GIRL_SCALE * (1 + settle * 0.014);
            sy = S.KOS_GIRL_SCALE * (1 - settle * 0.016);
          } else if (frameIdx === 10) {
            // F5: pusing duduk di tanah sambil memegangi kepala
            rotDeg = Math.sin(localT * Math.PI * 3) * 0.65 * this.kosGirlFallDir;
          } else if (frameIdx === 11) {
            // B5: transisi berkedip mulai sadar
            const raw = Math.sin(timeSec * 2.6 + 1.1) * 0.5 + 0.5;
            const breath = Math.pow(raw, 1.5);
            sx = S.KOS_GIRL_SCALE * (1 - breath * 0.004);
            sy = S.KOS_GIRL_SCALE * (1 + breath * 0.012);
          } else if (frameIdx === 12) {
            // F6: bingung melihat ke arah player
            const raw = Math.sin(timeSec * 2.6 + 1.1) * 0.5 + 0.5;
            const breath = Math.pow(raw, 1.5);
            sx = S.KOS_GIRL_SCALE * (1 - breath * 0.005);
            sy = S.KOS_GIRL_SCALE * (1 + breath * 0.015);
          } else if (frameIdx === 13) {
            // B6: tersadar & mulai terkejut napas cepat
            const raw = Math.sin(timeSec * 4.2 + 0.9) * 0.5 + 0.5;
            const pant = Math.pow(raw, 1.45);
            sx = S.KOS_GIRL_SCALE * (1 - pant * 0.006);
            sy = S.KOS_GIRL_SCALE * (1 + pant * 0.017);
          } else {
            this.kosGirlState = 'fallen';
          }

          if (dt > 0 && moveSpeed > 0) {
            this.kosGirlX = Phaser.Math.Clamp(
              this.kosGirlX + this.kosGirlFallDir * moveSpeed * dt,
              C.LORONG_MIN_X + 12,
              C.LORONG_MAX_X - 12,
            );
          }
          this.kosGirlFallJumpZ = jumpZ;
          this.kosGirlSprite.setScale(sx, sy);
          this.kosGirlSprite.setAngle(rotDeg);
          this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY - jumpZ);
          this.kosGirlSprite.setDepth(4 + depthOffset);

          if (this.kosGirlShadow) {
            const groundT = frameIdx >= 8 ? 1 : frameIdx === 7 ? localT : 0;
            const airScaleX = Math.max(0.32, 18 / 48 - jumpZ * 0.018);
            const airScaleY = Math.max(0.24, 0.34 - jumpZ * 0.012);
            const shScaleX = Phaser.Math.Linear(airScaleX, 28 / 48, groundT);
            const shScaleY = Phaser.Math.Linear(airScaleY, 0.4, groundT);
            const shAlpha = Phaser.Math.Linear(0.62, 0.76, groundT);
            this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
            this.kosGirlShadow.setScale(shScaleX, shScaleY);
            this.kosGirlShadow.setAlpha(shAlpha);
            this.kosGirlShadow.setDepth(3 + depthOffset);
          }

          if (this.kosGirlFallTimer >= totalFallDur) {
            this.kosGirlState = 'fallen';
            this.kosGirlFallFrame = lastFallFrame;
            this.kosGirlFallJumpZ = 0;
          }
          return;
        }

        // State akhir 'fallen' (frame 14): gemetar ketakutan & napas pendek gugup
        if (
          this.textures.exists('kos_girl_fall') &&
          (this.kosGirlSprite.texture.key !== 'kos_girl_fall' ||
            String(this.kosGirlSprite.frame.name) !== String(lastFallFrame))
        ) {
          this.kosGirlSprite.setTexture('kos_girl_fall', lastFallFrame);
          this.kosGirlSprite.setOrigin(0.5, S.KOS_GIRL_FALL_ORIGIN_Y);
        }
        const burst = Math.sin(timeSec * 3.8) > -0.25 ? 1 : 0.25;
        const shiverX = Math.sin(timeSec * 44) * 0.52 * burst;
        const raw = Math.sin(timeSec * 5.2 + 0.8) * 0.5 + 0.5;
        const pant = Math.pow(raw, 1.4);
        this.kosGirlSprite.setScale(
          S.KOS_GIRL_SCALE * (1 - pant * 0.008),
          S.KOS_GIRL_SCALE * (1 + pant * 0.02),
        );
        if (this.lorongCutscenePlayed || this.lorongOutroPending) {
          const lookRight = this.player ? this.player.x >= this.kosGirlX - 4 : true;
          this.kosGirlSprite.setFlipX(lookRight);
        }
        this.kosGirlSprite.setAngle(0);
        this.kosGirlSprite.setPosition(this.kosGirlX + shiverX, this.kosGirlY);
        this.kosGirlSprite.setDepth(4 + depthOffset);
        if (this.kosGirlShadow) {
          this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
          this.kosGirlShadow.setScale(28 / 48, 0.4);
          this.kosGirlShadow.setAlpha(0.76);
          this.kosGirlShadow.setDepth(3 + depthOffset);
        }
        // Picu cutscene penyelamatan setelah cewek terjatuh, mantra terkelupas, & monster mulai terlihat penuh
        const monsterRevealed =
          !this.lorongMonsterSprite ||
          this.lorongMonsterState === 'stalking' ||
          this.lorongMonsterState === 'looming' ||
          this.lorongMonsterState === 'chasing' ||
          this.lorongMonsterState === 'attacking';
        if (
          dt > 0 &&
          monsterRevealed &&
          !this.lorongCutscenePlayed &&
          PG.cutscene &&
          PG.cutscene.playLorongCutscene &&
          !PG.cutscene.isActive() &&
          (!PG.dialogue || !PG.dialogue.isActive())
        ) {
          this.lorongCutsceneDelayTimer += dt;
          if (this.lorongCutsceneDelayTimer >= 0.65) {
            this.startLorongCutsceneNow();
          }
        }
        return;
      }

      if (!this.kosGirlArrived) {
        if (dt > 0) {
          // Irama langkah berat & lelah: berhenti sejenak saat tumpuan (frame 1 & 5), menyeret di passing
          const stepSpeedWeights = [1.05, 0.58, 0.92, 1.12, 1.05, 0.54, 0.9, 1.1];
          const weight = stepSpeedWeights[this.kosGirlWalkFrame % stepSpeedWeights.length] || 1;
          this.kosGirlX -= C.LORONG_GIRL_SPEED * weight * dt;
          this.kosGirlWalkPos += dt * 3.8;
          const nextFrame = Math.floor(this.kosGirlWalkPos) % S.KOS_GIRL_FRAME_COUNT;
          if (nextFrame !== this.kosGirlWalkFrame) {
            this.kosGirlWalkFrame = nextFrame;
            this.kosGirlSprite.setFrame(nextFrame);
          }
        }
        if (this.kosGirlX <= C.LORONG_GIRL_TARGET_X) {
          this.kosGirlX = C.LORONG_GIRL_TARGET_X;
          this.kosGirlArrived = true;
          this.kosGirlState = 'idle';
          this.kosGirlWalkFrame = 0;
          if (this.textures.exists('kos_girl_idle')) {
            this.kosGirlSprite.setTexture('kos_girl_idle');
          } else {
            this.kosGirlSprite.setFrame(0);
          }
        } else {
          this.kosGirlSprite.setScale(S.KOS_GIRL_SCALE);
        }
      }
      if (this.kosGirlArrived) {
        if (
          this.textures.exists('kos_girl_idle') &&
          this.kosGirlSprite.texture.key !== 'kos_girl_idle'
        ) {
          this.kosGirlSprite.setTexture('kos_girl_idle');
        }
        const raw = Math.sin(timeSec * 2.3 + 1.9) * 0.5 + 0.5;
        const breath = Math.pow(raw, 1.6);
        this.kosGirlSprite.setScale(
          S.KOS_GIRL_SCALE * (1 - breath * 0.007),
          S.KOS_GIRL_SCALE * (1 + breath * 0.024),
        );
      }
      this.kosGirlSprite.setAngle(0);
      this.kosGirlSprite.setPosition(this.kosGirlX, this.kosGirlY);
      this.kosGirlSprite.setDepth(4 + depthOffset);
      if (this.kosGirlShadow) {
        this.kosGirlShadow.setPosition(this.kosGirlX, this.kosGirlY + 0.5);
        this.kosGirlShadow.setScale(18 / 48, 0.34);
        this.kosGirlShadow.setAlpha(0.68);
        this.kosGirlShadow.setDepth(3 + depthOffset);
      }
      this.syncKosGirlBubble(dt);
    }

    ensureKosGirlBubbleEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kosGirlBubbleEl && this.kosGirlBubbleEl.parentNode === stageEl) {
        return this.kosGirlBubbleEl;
      }
      const el = document.createElement('div');
      el.className = 'npc-grumble-bubble';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<span class="npc-grumble-bubble__text"></span>' +
        '<svg class="npc-grumble-bubble__tail" viewBox="0 0 18 12" aria-hidden="true">' +
        '<path d="M1 0 Q7 3 9 11 Q11 4 17 0" fill="#f5ebd4" stroke="#241918" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M2.5 0 H15.5" stroke="#f5ebd4" stroke-width="3.5"/>' +
        '</svg>';
      el.hidden = true;
      stageEl.appendChild(el);
      this.kosGirlBubbleEl = el;
      return el;
    }

    hideKosGirlBubble() {
      this.kosGirlBubbleTimer = 0;
      this.kosGirlBubbleText = '';
      if (this.kosGirlBubbleEl) {
        this.kosGirlBubbleEl.hidden = true;
        this.kosGirlBubbleEl.classList.remove('is-fading');
      }
    }

    pickKosGirlGrumbleLine() {
      const lines = [
        'Lembur lagi... pulang jam segini badan rasanya udah remuk semua.',
        'Gaji segini mah cuma numpang lewat doang di rekening...',
        'Mana ada kabar efisiensi juga di kantor, jadi nggak tenang tidur.',
        'Kerjaan numpuk, revisi nggak habis-habis, gaji tetep segitu aja.',
        'Takut banget besok masuk kantor malah kena pengurangan orang...',
        'Bayar kos, makan, transport... habis semua sebelum tanggal gajian.',
        'Capek banget hari ini, tapi besok tetep harus pura-pura kuat.',
        'Atasan nyuruh efisiensi terus, yang kerja malah makin dicekik.',
        'Pinggang pegal, mata perih... tapi gaji cuma cukup buat napas.',
        'Kalau beneran kena efisiensi, bayar kos bulan depan gimana ya...',
      ];
      if (!Array.isArray(this.kosGirlBubbleBag) || this.kosGirlBubbleBag.length === 0) {
        const bag = [];
        for (let i = 0; i < lines.length; i += 1) bag.push(i);
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = bag[i];
          bag[i] = bag[j];
          bag[j] = tmp;
        }
        if (bag.length > 1 && bag[bag.length - 1] === this.kosGirlBubbleLastIdx) {
          const tmp = bag[bag.length - 1];
          bag[bag.length - 1] = bag[0];
          bag[0] = tmp;
        }
        this.kosGirlBubbleBag = bag;
      }
      const nextIdx = this.kosGirlBubbleBag.pop();
      this.kosGirlBubbleLastIdx = nextIdx;
      return lines[nextIdx];
    }

    showKosGirlBubble(text, duration = 3.6) {
      this.kosGirlBubbleText = text;
      this.kosGirlBubbleTimer = duration;
      const el = this.ensureKosGirlBubbleEl();
      if (el) {
        const textEl = el.querySelector('.npc-grumble-bubble__text');
        if (textEl) textEl.textContent = text;
        el.classList.remove('is-fading');
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      }
    }

    syncKosGirlBubble(dt = 0) {
      const canShow = Boolean(
        this.inLorong &&
          this.kosGirlSprite &&
          this.kosGirlSprite.visible &&
          this.kosGirlState !== 'falling' &&
          this.kosGirlState !== 'fallen' &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingLorong &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.kosGirlBubbleEl && !this.kosGirlBubbleEl.hidden) {
          this.kosGirlBubbleEl.hidden = true;
          this.kosGirlBubbleEl.classList.remove('is-fading');
        }
        return;
      }
      const headTopY = this.kosGirlY - S.KOS_GIRL_FRAME_H * S.KOS_GIRL_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const baseZoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const zoom =
        baseZoom * (this.inLorong && Number.isFinite(this.lorongFocusZoom) ? this.lorongFocusZoom : 1);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.LORONG_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (this.kosGirlX - camX) * zoom + safeW * 0.5;
      const screenY = (headTopY - camY) * zoom + safeH * 0.5 - 10;
      const isInFrame = screenX >= 18 && screenX <= safeW - 18;
      if (this.kosGirlBubbleTimer > 0 && this.kosGirlBubbleText) {
        if (dt > 0) {
          this.kosGirlBubbleTimer = Math.max(0, this.kosGirlBubbleTimer - dt);
          if (this.kosGirlBubbleTimer <= 0) {
            this.hideKosGirlBubble();
            this.kosGirlBubbleGapTimer = 1.6 + Math.random() * 0.9;
            return;
          }
        }
      } else {
        if (this.kosGirlBubbleEl && !this.kosGirlBubbleEl.hidden) {
          this.kosGirlBubbleEl.hidden = true;
          this.kosGirlBubbleEl.classList.remove('is-fading');
        }
        if (dt > 0 && isInFrame) {
          this.kosGirlBubbleGapTimer = Math.max(0, (this.kosGirlBubbleGapTimer || 0) - dt);
          if (this.kosGirlBubbleGapTimer <= 0) {
            this.showKosGirlBubble(this.pickKosGirlGrumbleLine(), 3.4);
          } else {
            return;
          }
        } else {
          return;
        }
      }
      const el = this.ensureKosGirlBubbleEl();
      if (!el) return;
      if (screenX < -140 || screenX > safeW + 140) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-fading', this.kosGirlBubbleTimer <= 0.35);
      if (el.hidden) {
        el.hidden = false;
      }
    }

    ensureLorongExitEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.lorongExitEl && this.lorongExitEl.parentNode === stageEl) {
        return this.lorongExitEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt lorong-exit-prompt';
      btn.innerHTML =
        '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">KELUAR</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isAtLorongExitEdge()) return;
        event.preventDefault();
        event.stopPropagation();
        this.exitLorongToKompleks();
      });
      stageEl.appendChild(btn);
      this.lorongExitEl = btn;
      return btn;
    }

    isAtLorongExitEdge() {
      if (!this.inLorong || !this.player) return false;
      return this.player.x <= C.LORONG_EXIT_TRIGGER_X;
    }

    syncLorongExitPrompt() {
      const canShow = Boolean(
        this.inLorong &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingLorong &&
          !this.lorongFocusActive &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.lorongExitEl && !this.lorongExitEl.hidden) {
          this.lorongExitEl.hidden = true;
        }
        return;
      }
      const el = this.ensureLorongExitEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.LORONG_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.LORONG_EXIT_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.LORONG_EXIT_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isAtLorongExitEdge();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    tryExitLorong() {
      if (!this.inLorong || this.isExitingLorong) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isAtLorongExitEdge()) return false;
      this.exitLorongToKompleks();
      return true;
    }

    drawLorongDoor(openAmount = 0, timeSec = 0) {
      const gfx = this.lorongDoorGfx;
      const spillSprite = this.lorongDoorSpillSprite;
      const interior = this.lorongDoorInteriorSprite;
      const leaf = this.lorongDoorLeafSprite;
      const amt = Phaser.Math.Clamp(Number(openAmount) || 0, 0, 1);
      if (amt <= 0.004 || !this.inLorong) {
        if (gfx) {
          gfx.clear();
          gfx.setVisible(false);
        }
        if (spillSprite) spillSprite.setVisible(false);
        if (interior) interior.setVisible(false);
        if (leaf) leaf.setVisible(false);
        return;
      }
      const left = C.LORONG_DOOR_LEFT;
      const right = C.LORONG_DOOR_RIGHT;
      const top = C.LORONG_DOOR_TOP;
      const bottom = C.LORONG_DOOR_BOTTOM;
      const w = right - left;
      const h = bottom - top;
      const flicker = 0.97 + Math.sin(timeSec * 6.4) * 0.018 + Math.sin(timeSec * 15.1) * 0.012;

      // Isi lukisan kamar kos asli di balik kusen pintu
      if (interior) {
        interior.setVisible(true);
        interior.setPosition(left, top);
        interior.setDisplaySize(w, h);
        const lit = Math.round(Phaser.Math.Linear(155, 255, Phaser.Math.Clamp(amt * 1.35, 0, 1)) * flicker);
        const clampLit = Math.min(255, lit);
        interior.setTint(Phaser.Display.Color.GetColor(clampLit, Math.round(clampLit * 0.98), Math.round(clampLit * 0.93)));
      }

      // Bayangan cekung kusen tipis di tepi atas, kiri, dan kanan agar ruangan terasa masuk ke dalam
      if (gfx) {
        gfx.setVisible(true);
        gfx.clear();
        if (!interior) {
          gfx.fillStyle(0x2a2420, 1);
          gfx.fillRect(left, top, w, h);
        }
        // Vignette bayangan kusen atas (depth shadow lintel)
        for (let i = 0; i < 4; i += 1) {
          const a = (0.34 - i * 0.08) * Math.min(1, amt * 1.8);
          gfx.fillStyle(0x0c0a09, a);
          gfx.fillRect(left, top + i * 1.4, w, 1.5);
        }
        // Vignette bayangan kusen kiri & kanan (depth shadow jamb)
        for (let i = 0; i < 3; i += 1) {
          const a = (0.30 - i * 0.09) * Math.min(1, amt * 1.8);
          gfx.fillStyle(0x0c0a09, a);
          gfx.fillRect(left + i * 1.1, top, 1.2, h);
          gfx.fillRect(right - (i + 1) * 1.1, top, 1.2, h);
        }
      }

      // Daun pintu kayu asli berengsel di kiri, berayun masuk ke dalam kamar
      const swingScaleX = Math.max(0.11, 1 - amt * 0.89);
      const leafW = w * swingScaleX;
      if (leaf) {
        leaf.setVisible(true);
        leaf.setPosition(left, top);
        leaf.setDisplaySize(leafW, h);
        const shade = Math.round(Phaser.Math.Linear(255, 112, amt));
        leaf.setTint(Phaser.Display.Color.GetColor(shade, Math.round(shade * 0.93), Math.round(shade * 0.84)));
      }

      // Pancaran cahaya trapesium lembut bertepi feather natural di undakan & trotoar
      if (spillSprite) {
        const gapLeft = left + leafW * 0.65;
        const gapW = Math.max(2, right - gapLeft);
        const gapCx = gapLeft + gapW * 0.5;
        spillSprite.setVisible(true);
        spillSprite.setPosition(gapCx, bottom - 0.1);
        spillSprite.setDisplaySize(gapW * 2.95, 29 * (0.45 + amt * 0.55));
        spillSprite.setAlpha(Math.min(1, Math.pow(amt, 0.78) * 0.68 * flicker));
      }
    }

    ensureLorongDoorSfxEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.lorongDoorSfxEl && this.lorongDoorSfxEl.parentNode === stageEl) {
        return this.lorongDoorSfxEl;
      }
      const el = document.createElement('div');
      el.className = 'door-sfx-popup';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = 'CEKREK!';
      el.hidden = true;
      stageEl.appendChild(el);
      this.lorongDoorSfxEl = el;
      return el;
    }

    hideLorongDoorLockSfx() {
      this.lorongDoorSfxTimer = 0;
      this.lorongDoorSfxDelayTimer = 0;
      if (this.lorongDoorSfxEl) {
        this.lorongDoorSfxEl.hidden = true;
      }
    }

    showLorongDoorLockSfx() {
      this.lorongDoorSfxDelayTimer = 0;
      const el = this.ensureLorongDoorSfxEl();
      if (!el) return;
      el.textContent = 'CEKREK!';
      el.hidden = false;
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
      this.lorongDoorSfxTimer = 1.45;
      this.syncLorongDoorLockSfx(0);
      if (PG.audio && PG.audio.playSfx) {
        PG.audio.playSfx('door-lock');
      }
    }

    syncLorongDoorLockSfx(dt = 0) {
      if (this.lorongDoorSfxDelayTimer > 0) {
        if (!this.inLorong || this.isExitingLorong) {
          this.hideLorongDoorLockSfx();
          return;
        }
        this.lorongDoorSfxDelayTimer = Math.max(0, this.lorongDoorSfxDelayTimer - dt);
        if (this.lorongDoorSfxDelayTimer <= 0) {
          this.showLorongDoorLockSfx();
        }
        return;
      }
      if (this.lorongDoorSfxTimer > 0) {
        this.lorongDoorSfxTimer = Math.max(0, this.lorongDoorSfxTimer - dt);
        if (this.lorongDoorSfxTimer <= 0 || !this.inLorong || this.isExitingLorong) {
          this.hideLorongDoorLockSfx();
          return;
        }
      }
      const el = this.lorongDoorSfxEl;
      if (!el || el.hidden || !this.cameras || !this.cameras.main) return;
      const cam = this.cameras.main;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = cam.zoom || this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const worldX = C.LORONG_DOOR_RIGHT + 2.5;
      const worldY = C.LORONG_DOOR_TOP + (C.LORONG_DOOR_BOTTOM - C.LORONG_DOOR_TOP) * 0.56;
      const screenX = (worldX - cam.worldView.x) * zoom;
      const screenY = (worldY - cam.worldView.y) * zoom;
      if (screenX < -60 || screenX > safeW + 60 || screenY < -40 || screenY > safeH + 40) {
        el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      el.style.left = `${screenX.toFixed(1)}px`;
      el.style.top = `${screenY.toFixed(1)}px`;
    }

    ensureKosGirlTalkEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kosGirlTalkEl && this.kosGirlTalkEl.parentNode === stageEl) {
        return this.kosGirlTalkEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan perempuan anak kos');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      const handleInteract = (event) => {
        if (!this.canTalkToKosGirl() || !this.isNearKosGirl()) return;
        event.preventDefault();
        event.stopPropagation();
        this.startLorongOutroDialogue();
      };
      btn.addEventListener('pointerdown', handleInteract);
      btn.addEventListener('click', handleInteract);
      stageEl.appendChild(btn);
      this.kosGirlTalkEl = btn;
      return btn;
    }

    canTalkToKosGirl() {
      return Boolean(
        this.inLorong &&
          this.lorongOutroPending &&
          !appState.lorongOutroDone &&
          !this.lorongOutroStarted &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingLorong &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.kosGirlSprite &&
          this.kosGirlSprite.visible &&
          this.kosGirlState === 'fallen',
      );
    }

    isNearKosGirl() {
      if (!this.player || !this.kosGirlSprite || !this.inLorong) return false;
      const maxDist = C.LORONG_GIRL_TALK_DISTANCE || C.PIXELS_PER_METER || 24;
      const dist = Math.hypot(this.player.x - this.kosGirlX, this.playerGroundY - this.kosGirlY);
      return dist <= maxDist;
    }

    tryOpenKosGirlDialogue() {
      if (!this.canTalkToKosGirl() || !this.isNearKosGirl()) return false;
      return this.startLorongOutroDialogue();
    }

    syncKosGirlTalkIndicator() {
      if (!this.canTalkToKosGirl()) {
        if (this.kosGirlTalkEl && !this.kosGirlTalkEl.hidden) {
          this.kosGirlTalkEl.hidden = true;
        }
        return;
      }
      const el = this.ensureKosGirlTalkEl();
      if (!el) return;
      const headY = this.kosGirlY - 26;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const baseZoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const effZoom =
        baseZoom * (this.inLorong && Number.isFinite(this.lorongFocusZoom) ? this.lorongFocusZoom : 1);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : safeW * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (this.kosGirlX - camX) * effZoom + safeW * 0.5;
      const screenY = (headY - camY) * effZoom + safeH * 0.5 - 6;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      const near = this.isNearKosGirl();
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-near', near);
      el.setAttribute('aria-disabled', near ? 'false' : 'true');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    startLorongOutroDialogue() {
      if (
        !this.inLorong ||
        appState.lorongOutroDone ||
        this.lorongOutroStarted ||
        !PG.dialogue ||
        !PG.dialogue.KOS_GIRL_DIALOGUE_LINES
      ) {
        return false;
      }
      this.lorongOutroPending = false;
      this.lorongOutroStarted = true;
      if (this.kosGirlTalkEl) this.kosGirlTalkEl.hidden = true;
      this.stopPlayerMotionAndActions();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      if (this.stopHumanTeleportTutorial) this.stopHumanTeleportTutorial();
      if (this.stopHumanMeleeTutorial) this.stopHumanMeleeTutorial();
      this.hideKosGirlBubble();
      if (this.kosGirlSprite && this.player) {
        this.facing = this.kosGirlX < this.player.x ? -1 : 1;
      }
      if (appState.form !== 'knight' && appState.weapon === 'knife' && !this.humanTeleportWeaponActive) {
        appState.weapon = 'unarmed';
        this.humanKnifePhase = 'idle';
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
      }
      PG.dialogue.open(PG.dialogue.KOS_GIRL_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          appState.lorongOutroDone = true;
          this.kosGirlState = 'standing';
          this.kosGirlStandTimer = 0;
          this.kosGirlWalkPos = 0;
          this.kosGirlWalkFrame = 0;
          this.kosGirlEscortVx = 0;
          this.kosGirlEscortVy = 0;
          this.kosGirlEscortMoving = false;
          if (this.showNotice) {
            this.showNotice('Keluar ke Perumahan [E]');
          }
          const stageEl = document.getElementById('game-stage');
          if (stageEl && stageEl.focus) {
            stageEl.focus({ preventScroll: true });
          }
        },
      });
      return true;
    }

    exitLorongToKompleks() {
      if (!this.inLorong || this.isExitingLorong) return;
      this.isExitingLorong = true;
      this.lorongOutroPending = false;
      this.lorongOutroDelayTimer = 0;
      if (this.kosGirlTalkEl) this.kosGirlTalkEl.hidden = true;
      if (this.lorongExitEl) this.lorongExitEl.hidden = true;
      this.hideKosGirlBubble();
      this.stopPlayerMotionAndActions();
      const fade = this.ensureBedroomFadeEl();
      if (fade) fade.classList.add('is-active');
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inLorong = false;
        this.inKompleks = true;
        this.isExitingLorong = false;
        this.isExitingKompleks = false;
        this.playerGroundY = 212;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = 1;
        this.player.setPosition(C.KOMPLEKS_LORONG_X, this.playerGroundY);
        this.player.setVelocity(0, 0);
        this.playerStartX = this.player.x;
        this.setCityEntitiesVisible(false);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        this.syncKosGirlVisibility(false);
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        PG.hud.syncHud();
        if (fade) fade.classList.remove('is-active');
        if (this.showNotice) this.showNotice('Perumahan — Malam Hari');
        if (appState.humanTeleportUnlocked && !appState.teleportUnlockPopupDone) {
          this.openTeleportUnlockPopup();
        }
      }, 400);
    }

    ensureHumanTeleportTutorialEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.humanTeleportTutorialEl && this.humanTeleportTutorialEl.parentNode === stageEl) {
        return this.humanTeleportTutorialEl;
      }
      const el = document.createElement('div');
      el.className = 'teleport-tutorial';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.hidden = true;
      el.innerHTML = [
        '<svg class="teleport-tutorial__mouse" viewBox="0 0 24 30" aria-hidden="true">',
        '  <rect x="2" y="2" width="20" height="26" rx="10" fill="#111827" stroke="#e2e8f0" stroke-width="2"/>',
        '  <line x1="12" y1="2" x2="12" y2="14" stroke="#e2e8f0" stroke-width="1.5"/>',
        '  <line x1="2" y1="14" x2="22" y2="14" stroke="#e2e8f0" stroke-width="1.5"/>',
        '  <path class="teleport-tutorial__lmb" d="M11.25 3 H11 C6.4 3 3 6.3 3 10.8 V13.25 H11.25 Z"/>',
        '  <path class="teleport-tutorial__rmb" d="M12.75 3 H13 C17.6 3 21 6.3 21 10.8 V13.25 H12.75 Z"/>',
        '</svg>',
        '<img class="teleport-tutorial__mask-icon" src="assets/ui/human-mask.png" alt="" draggable="false" aria-hidden="true">',
        '<div class="teleport-tutorial__body">',
        '  <div class="teleport-tutorial__step"><span class="teleport-tutorial__key"></span><span class="teleport-tutorial__tag"></span></div>',
        '  <div class="teleport-tutorial__desc"></div>',
        '  <div class="teleport-tutorial__tip"></div>',
        '</div>',
      ].join('');
      stageEl.appendChild(el);
      this.humanTeleportTutorialEl = el;
      return el;
    }

    renderHumanTeleportTutorial(step, overrideDesc = '') {
      const el = this.ensureHumanTeleportTutorialEl();
      if (!el) return;
      const keyEl = el.querySelector('.teleport-tutorial__key');
      const tagEl = el.querySelector('.teleport-tutorial__tag');
      const descEl = el.querySelector('.teleport-tutorial__desc');
      const tipEl = el.querySelector('.teleport-tutorial__tip');
      if (tipEl) tipEl.textContent = '';
      el.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask', 'is-key-only');
      if (step === 'equip') {
        el.classList.add('is-equip');
        if (keyEl) keyEl.textContent = 'TEKAN 2';
        if (tagEl) tagEl.textContent = '1/6 SENJATA';
        if (descEl) descEl.textContent = overrideDesc || 'Ganti tangan kosong ke Belati Teleport';
      } else if (step === 'aim') {
        if (keyEl) keyEl.textContent = 'TAHAN KLIK KANAN';
        if (tagEl) tagEl.textContent = '2/6 BIDIK';
        if (descEl) descEl.textContent = overrideDesc || 'Tahan klik kanan & arahkan ke monster';
      } else if (step === 'throw') {
        if (keyEl) keyEl.textContent = 'LEPAS KLIK KANAN';
        if (tagEl) tagEl.textContent = '2/6 LEMPAR';
        if (descEl) descEl.textContent = overrideDesc || 'Lepas klik kanan untuk melempar belati!';
      } else if (step === 'boost') {
        el.classList.add('is-boost');
        if (keyEl) keyEl.textContent = 'TAHAN SHIFT';
        if (tagEl) tagEl.textContent = '3/6 PERCEPAT';
        if (descEl) descEl.textContent = overrideDesc || 'Tahan Shift untuk mempercepat belati!';
      } else if (step === 'execute') {
        el.classList.add('is-urgent');
        if (keyEl) keyEl.textContent = 'KLIK KANAN';
        if (tagEl) tagEl.textContent = '4/6 EKSEKUSI';
        if (descEl) descEl.textContent = overrideDesc || 'Klik kanan lagi sekarang untuk teleport!';
      } else if (step === 'practice') {
        const count = Math.min(3, this.humanTeleportPracticeCount || 0);
        if (keyEl) keyEl.textContent = `TELEPORT ${count}/3`;
        if (tagEl) tagEl.textContent = '5/6 LATIHAN';
        if (descEl) descEl.textContent = overrideDesc || 'Lakukan teleport belati 3 kali lagi!';
      } else if (step === 'strike-aim') {
        if (keyEl) keyEl.textContent = 'TAHAN KLIK KANAN';
        if (tagEl) tagEl.textContent = '6/6 BIDIK MUSUH';
        if (descEl) descEl.textContent = overrideDesc || 'Arahkan belati melewati monster!';
      } else if (step === 'strike-throw') {
        if (keyEl) keyEl.textContent = 'LEPAS KLIK KANAN';
        if (tagEl) tagEl.textContent = '6/6 LEMPAR';
        if (descEl) descEl.textContent = overrideDesc || 'Lepas klik kanan untuk melempar melewati monster!';
      } else if (step === 'strike-execute') {
        el.classList.add('is-urgent');
        if (keyEl) keyEl.textContent = 'KLIK KANAN';
        if (tagEl) tagEl.textContent = '6/6 SERANG';
        if (descEl) descEl.textContent = overrideDesc || 'Klik kanan untuk tebasan teleport!';
      } else if (step === 'done') {
        el.classList.add('is-done');
        if (keyEl) keyEl.textContent = 'BERHASIL!';
        if (tagEl) tagEl.textContent = 'TUTORIAL SELESAI';
        if (descEl) descEl.textContent = overrideDesc || 'Tebasan Belati Teleport berhasil!';
      }
      el.hidden = false;
    }

    ensureHumanTutorialDimEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.humanTutorialDimEl && this.humanTutorialDimEl.parentNode === stageEl) {
        return this.humanTutorialDimEl;
      }
      const dim = document.createElement('div');
      dim.className = 'teleport-tutorial-dim';
      dim.setAttribute('aria-hidden', 'true');
      dim.hidden = true;
      stageEl.appendChild(dim);
      this.humanTutorialDimEl = dim;
      return dim;
    }

    isHumanTutorialFreezeActive() {
      if (
        this.inTrainingArena ||
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        (PG.cutscene && PG.cutscene.isActive()) ||
        (PG.dialogue && PG.dialogue.isActive())
      ) {
        return false;
      }
      const lorongFreeze = Boolean(
        this.inLorong &&
          this.humanTeleportTutorialActive &&
          !appState.humanTeleportTutorialDone &&
          this.humanTeleportTutorialStep &&
          this.humanTeleportTutorialStep !== 'done' &&
          this.humanTeleportTutorialStep !== 'practice',
      );
      const maskFreeze = Boolean(
        !this.inBedroom &&
          !this.inKompleks &&
          !this.inLorong &&
          appState.location === 'city' &&
          !this.isExitingCity &&
          this.cityMaskTutorialActive &&
          !appState.cityMaskTutorialDone &&
          this.cityMaskTutorialStep === 'mask-equip',
      );
      const begalFreeze = Boolean(
        !this.inBedroom &&
          !this.inKompleks &&
          !this.inLorong &&
          appState.location === 'city' &&
          !this.isExitingCity &&
          this.begalCombatActive &&
          this.begalCombatTutorialActive &&
          !appState.begalCombatTutorialDone &&
          (this.begalCombatTutorialStep === 'equip' ||
            this.begalCombatTutorialStep === 'dodge' ||
            this.begalCombatTutorialStep === 'stab' ||
            this.begalCombatTutorialStep === 'perfect-dodge' ||
            (this.begalCombatTutorialStep === 'attack' && (this.begalCombatTutorialComboHits || 0) === 0) ||
            this.begalCombatTutorialStep === 'perfect-parry'),
      );
      return lorongFreeze || maskFreeze || begalFreeze;
    }

    isTutorialBasicTeleportPhase() {
      if (!this.inLorong || !this.humanTeleportTutorialActive || appState.humanTeleportTutorialDone) {
        return false;
      }
      const step = this.humanTeleportTutorialStep;
      return (
        step === 'equip' ||
        step === 'aim' ||
        step === 'throw' ||
        step === 'boost' ||
        step === 'execute' ||
        step === 'practice'
      );
    }

    isTutorialActionAllowed(action) {
      if (!this.isHumanTutorialFreezeActive()) return true;
      if (this.cityMaskTutorialActive && this.cityMaskTutorialStep === 'mask-equip') {
        return action === 'mask';
      }
      if (this.begalCombatTutorialActive && !appState.begalCombatTutorialDone) {
        if (this.begalCombatTutorialStep === 'equip') return action === 'weapon-knife';
        if (
          this.begalCombatTutorialStep === 'dodge' ||
          this.begalCombatTutorialStep === 'perfect-dodge'
        ) {
          return action === 'dodge';
        }
        if (
          this.begalCombatTutorialStep === 'attack' ||
          this.begalCombatTutorialStep === 'perfect-parry'
        ) {
          return action === 'lmb-down' || action === 'attack';
        }
        if (this.begalCombatTutorialStep === 'stab') {
          if (action === 'stab') return true;
          if (action === 'stab-left') return (this.begalCombatTutorialStabDir || 1) < 0;
          if (action === 'stab-right') return (this.begalCombatTutorialStabDir || 1) > 0;
          return false;
        }
      }
      const step = this.humanTeleportTutorialStep;
      if (step === 'equip') return action === 'weapon-knife';
      if (step === 'aim' || step === 'strike-aim') return action === 'rmb-down';
      if (step === 'throw' || step === 'strike-throw') {
        return action === 'rmb-up' || action === 'pointer-move';
      }
      if (step === 'boost') return action === 'shift';
      if (step === 'execute' || step === 'strike-execute') return action === 'rmb-down';
      return true;
    }

    syncHumanTutorialDim(dt = 0) {
      const active = this.isHumanTutorialFreezeActive() || Boolean(this.lorongPreTutorialFreeze);
      if (!active) {
        const dimEl = this.humanTutorialDimEl;
        if (!dimEl || dimEl.hidden) return;
        dimEl.classList.remove('is-active');
        if (!Number.isFinite(this._humanTutorialDimHideTimer) || this._humanTutorialDimHideTimer <= 0) {
          this._humanTutorialDimHideTimer = 0.28;
        }
        if (dt > 0) {
          this._humanTutorialDimHideTimer -= dt;
          if (this._humanTutorialDimHideTimer <= 0) {
            this._humanTutorialDimHideTimer = 0;
            dimEl.hidden = true;
            dimEl.style.maskImage = '';
            dimEl.style.webkitMaskImage = '';
            this._lastHumanTutorialDimMask = '';
          }
        }
        return;
      }
      this._humanTutorialDimHideTimer = 0;
      const dim = this.ensureHumanTutorialDimEl();
      if (!dim || !this.player) return;
      const wasHidden = dim.hidden;
      dim.hidden = false;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const baseZoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const effZoom =
        baseZoom * (this.inLorong && Number.isFinite(this.lorongFocusZoom) ? this.lorongFocusZoom : 1);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : safeW / 2;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT / 2;
      const project = (wx, wy) => ({
        x: (wx - camX) * effZoom + safeW * 0.5,
        y: (wy - camY) * effZoom + safeH * 0.5,
      });
      const facingDir = this.facing >= 0 ? 1 : -1;
      const headP = project(this.player.x + facingDir * 0.5, this.playerGroundY - 29.5);
      const torsoP = project(this.player.x + facingDir * 1.0, this.playerGroundY - 18.5);
      const legsP = project(this.player.x, this.playerGroundY - 6.8);
      const makeEllipseMask = (pt, rxWorld, ryWorld) => {
        const rx = Math.round(rxWorld * effZoom);
        const ry = Math.round(ryWorld * effZoom);
        return `radial-gradient(ellipse ${rx}px ${ry}px at ${Math.round(pt.x)}px ${Math.round(pt.y)}px, transparent 0%, transparent 66%, rgba(0,0,0,0.42) 84%, #000 100%)`;
      };
      const masks = [
        makeEllipseMask(headP, 13.5, 14),
        makeEllipseMask(torsoP, 15.5, 10.5),
        makeEllipseMask(legsP, 15.5, 9.5),
      ];
      if (
        this.isTeleportAiming &&
        Number.isFinite(this.teleportAimX) &&
        Number.isFinite(this.teleportAimY)
      ) {
        const aimOrigin =
          appState.form !== 'knight' && this.getHumanTeleportOriginPos
            ? this.getHumanTeleportOriginPos()
            : { x: this.player.x, y: this.playerGroundY };
        const startP = project(aimOrigin.x, aimOrigin.y);
        const endP = project(this.teleportAimX, this.teleportAimY);
        const lineDx = endP.x - startP.x;
        const lineDy = endP.y - startP.y;
        const lineDist = Math.hypot(lineDx, lineDy);
        if (lineDist > 2) {
          const nx = -lineDy / lineDist;
          const ny = lineDx / lineDist;
          const hw = 6.5 * effZoom;
          const midX = (startP.x + endP.x) * 0.5;
          const midY = (startP.y + endP.y) * 0.5;
          const svgW = Math.max(1, Math.round(safeW * 0.5));
          const svgH = Math.max(1, Math.round(safeH * 0.5));
          const fmt = (n) => Math.round(n);
          const p1 = `${fmt(startP.x - nx * hw)},${fmt(startP.y - ny * hw)}`;
          const p2 = `${fmt(endP.x - nx * hw)},${fmt(endP.y - ny * hw)}`;
          const p3 = `${fmt(endP.x + nx * hw)},${fmt(endP.y + ny * hw)}`;
          const p4 = `${fmt(startP.x + nx * hw)},${fmt(startP.y + ny * hw)}`;
          const aimSvg = [
            `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${safeW} ${safeH}">`,
            `<defs><linearGradient id="ag" gradientUnits="userSpaceOnUse" x1="${fmt(midX - nx * hw)}" y1="${fmt(midY - ny * hw)}" x2="${fmt(midX + nx * hw)}" y2="${fmt(midY + ny * hw)}">`,
            `<stop offset="0%" stop-color="#fff"/><stop offset="22%" stop-color="#999"/><stop offset="36%" stop-color="#000"/><stop offset="64%" stop-color="#000"/><stop offset="78%" stop-color="#999"/><stop offset="100%" stop-color="#fff"/>`,
            `</linearGradient><mask id="am"><rect width="${safeW}" height="${safeH}" fill="#fff"/><polygon points="${p1} ${p2} ${p3} ${p4}" fill="url(#ag)"/></mask></defs>`,
            `<rect width="${safeW}" height="${safeH}" fill="#000" mask="url(#am)"/></svg>`,
          ].join('');
          masks.push(`url("data:image/svg+xml,${encodeURIComponent(aimSvg)}")`);
        }
        const tr = Math.round(13 * effZoom);
        masks.push(
          `radial-gradient(circle ${tr}px at ${Math.round(endP.x)}px ${Math.round(endP.y)}px, transparent 0%, transparent 48%, rgba(0,0,0,0.45) 76%, #000 100%)`,
        );
      }
      if (
        this.begalCombatTutorialActive &&
        this.begalTutorialTarget &&
        this.begalTutorialTarget.sprite &&
        this.begalTutorialTarget.sprite.visible
      ) {
        const te = this.begalTutorialTarget;
        const tp = project(te.sprite.x, te.sprite.y - (te.frameH * te.baseScale) * 0.52);
        masks.push(makeEllipseMask(tp, 22, 26));
      }
      if (this.humanTeleportWeaponActive && this.humanTeleportWeapon) {
        const w = this.humanTeleportWeapon;
        const wy = w.phase === 'dropped' ? w.groundY - 2 : w.groundY - (w.heightOffset || 0);
        const dp = project(w.x, wy);
        const dr = Math.round(26 * effZoom);
        masks.push(
          `radial-gradient(circle ${dr}px at ${Math.round(dp.x)}px ${Math.round(dp.y)}px, transparent 0%, transparent 42%, rgba(0,0,0,0.48) 74%, #000 100%)`,
        );
      }
      if (
        (this.humanTeleportTutorialStep === 'strike-aim' ||
          this.humanTeleportTutorialStep === 'strike-throw' ||
          this.humanTeleportTutorialStep === 'strike-execute') &&
        this.lorongMonsterSprite &&
        this.lorongMonsterSprite.visible
      ) {
        const mp = project(this.lorongMonsterX, this.lorongMonsterY - 26);
        const mrx = Math.round(30 * effZoom);
        const mry = Math.round(38 * effZoom);
        masks.push(
          `radial-gradient(ellipse ${mrx}px ${mry}px at ${Math.round(mp.x)}px ${Math.round(mp.y)}px, transparent 0%, transparent 48%, rgba(0,0,0,0.46) 76%, #000 100%)`,
        );
      }
      const maskVal = masks.join(', ');
      if (this._lastHumanTutorialDimMask !== maskVal) {
        this._lastHumanTutorialDimMask = maskVal;
        dim.style.maskImage = maskVal;
        dim.style.webkitMaskImage = maskVal;
        dim.style.maskComposite = masks.length > 1 ? 'intersect' : 'add';
        dim.style.webkitMaskComposite = masks.length > 1 ? 'destination-in' : 'source-over';
      }
      if (wasHidden) void dim.offsetWidth;
      dim.classList.add('is-active');
    }

    startHumanTeleportTutorial() {
      if (this.inTrainingArena || appState.humanTeleportTutorialDone) return;
      this.humanTeleportTutorialActive = true;
      const startStep = appState.form !== 'knight' && appState.weapon !== 'knife' ? 'equip' : 'aim';
      this.humanTeleportTutorialStep = startStep;
      this.humanTeleportTutorialTimer = 0;
      this.humanTeleportTutorialMissedMsg = false;
      this.humanTeleportPracticeCount = 0;
      this.humanTeleportPracticePendingAttack = false;
      this.stopPlayerMotionAndActions();
      this.isBlocking = false;
      this.isDashing = false;
      this.dashTimer = 0;
      if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();
      this.renderHumanTeleportTutorial(startStep);
      this.syncHumanTutorialDim();
    }

    stopHumanTeleportTutorial() {
      this.humanTeleportTutorialActive = false;
      this.humanTeleportTutorialStep = null;
      this.humanTeleportTutorialTimer = 0;
      this.humanTeleportTutorialMissedMsg = false;
      this.humanTeleportPracticeCount = 0;
      this.humanTeleportPracticePendingAttack = false;
      this.lorongPreTutorialFreeze = false;
      this.tutorialTimeScale = 1;
      if (this.anims) this.anims.globalTimeScale = 1;
      this._humanTutorialDimHideTimer = 0;
      if (this.humanTutorialDimEl) {
        this.humanTutorialDimEl.classList.remove('is-active');
        this.humanTutorialDimEl.hidden = true;
        this.humanTutorialDimEl.style.maskImage = '';
        this.humanTutorialDimEl.style.webkitMaskImage = '';
        this._lastHumanTutorialDimMask = '';
      }
      if (this.humanTeleportTutorialEl) {
        this.humanTeleportTutorialEl.hidden = true;
        this.humanTeleportTutorialEl.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask');
      }
      if (this.humanMeleeTutorialActive && this.stopHumanMeleeTutorial) {
        this.stopHumanMeleeTutorial();
      }
    }

    onHumanTeleportDepleted() {
      // Kos Kosan berfokus penuh pada tutorial teleport belati (tanpa paksa pindah ke tutorial melee)
      if (this.inLorong && !this.inTrainingArena) return;
      if (
        !this.inLorong ||
        appState.lorongOutroDone ||
        this.lorongMonsterState === 'death' ||
        appState.humanMeleeTutorialDone ||
        this.humanMeleeTutorialActive ||
        this.humanTeleportInfoPopupOpen ||
        this.pendingHumanTeleportInfoPopup
      ) {
        return;
      }
      if (this.humanTeleportTutorialActive) {
        this.humanTeleportTutorialActive = false;
        this.humanTeleportTutorialStep = null;
        this.humanTeleportTutorialTimer = 0;
        this.lorongPreTutorialFreeze = false;
        if (this.humanTutorialDimEl) {
          this.humanTutorialDimEl.classList.remove('is-active');
          this.humanTutorialDimEl.hidden = true;
        }
      }
      if (this.humanTeleportTutorialEl) {
        this.humanTeleportTutorialEl.hidden = true;
      }
      // Tunggu animasi teleport terakhir mendarat agar pop-up muncul rapi saat game freeze
      if (this.isTeleporting) {
        this.pendingHumanTeleportInfoPopup = true;
      } else {
        this.openHumanTeleportInfoPopup();
      }
    }

    ensureHumanTeleportInfoPopupEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.humanTeleportInfoPopupEl && this.humanTeleportInfoPopupEl.parentNode === stageEl) {
        return this.humanTeleportInfoPopupEl;
      }
      const wrap = document.createElement('div');
      wrap.className = 'teleport-info-popup';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-labelledby', 'teleport-info-title');
      wrap.hidden = true;
      wrap.innerHTML = [
        '<div class="teleport-info-popup__card">',
        '  <div class="teleport-info-popup__header">',
        '    <span class="teleport-info-popup__badge">INFO MEKANISME</span>',
        '    <span class="teleport-info-popup__counter">1 / 4</span>',
        '  </div>',
        '  <div class="teleport-info-popup__slides">',
        '    <div class="teleport-info-popup__slide is-active" data-slide="0">',
        '      <div class="teleport-info-popup__icon is-gold" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">',
        '          <path d="M19 5L9 15"/>',
        '          <path d="M15 5h4v4"/>',
        '          <path d="M5 19l4-4"/>',
        '          <path d="M6 12l6 6"/>',
        '          <path d="M11 4l1 2-2 1"/>',
        '        </svg>',
        '      </div>',
        '      <h2 id="teleport-info-title" class="teleport-info-popup__title is-gold">Teleport (7/7)</h2>',
        '      <p class="teleport-info-popup__desc">Klik kanan tahan untuk mengarahkan dan lepas untuk melempar belati, klik kanan 1 kali lagi untuk teleport ke posisi belati.<br>Kamu bisa teleport sebanyak <b>7 kali</b> secara berturut-turut sebelum energi habis dan harus menunggu cooldown.</p>',
        '    </div>',
        '    <div class="teleport-info-popup__slide" data-slide="1" hidden>',
        '      <div class="teleport-info-popup__icon is-red" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">',
        '          <circle cx="12" cy="12" r="9" stroke="#ff6b81"/>',
        '          <path d="M12 12V6" stroke="#fff1f2"/>',
        '          <path d="M12 12l4 3" stroke="#7dd3fc"/>',
        '          <path d="M12 3a9 9 0 0 1 9 9" stroke="#38bdf8" stroke-width="2.5"/>',
        '        </svg>',
        '      </div>',
        '      <h2 class="teleport-info-popup__title is-red">Cooldown Jam (10d &amp; 2d)</h2>',
        '      <p class="teleport-info-popup__desc">Jika seluruh energi habis maka kamu perlu menunggu <b>10 detik</b> (<span class="txt-red">merah</span>) untuk cooldown stok energi pertama.<br>Setiap penambahan energi memakan waktu <b>2 detik</b> (<span class="txt-blue">biru</span>) dan harus dilakukan dalam <b>kondisi diam</b>.</p>',
        '    </div>',
        '    <div class="teleport-info-popup__slide" data-slide="2" hidden>',
        '      <div class="teleport-info-popup__icon is-cyan" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">',
        '          <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>',
        '          <path d="M8 8l8 8" stroke="#ff6b81"/>',
        '          <path d="M16 8l-8 8" stroke="#ff6b81"/>',
        '        </svg>',
        '      </div>',
        '      <h2 class="teleport-info-popup__title is-cyan">Serangan (F/Klik Kiri)</h2>',
        '      <p class="teleport-info-popup__desc">Pukulan/senjata manusia biasa tidak memberikan damage pada monster.<br>Ganti ke <b>Belati</b> (<code>2</code> / <code>TAB</code>), lalu serang dengan <b><code>F</code> / Klik Kiri</b>.</p>',
        '    </div>',
        '    <div class="teleport-info-popup__slide" data-slide="3" hidden>',
        '      <div class="teleport-info-popup__icon is-green" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">',
        '          <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>',
        '          <path d="M8 12.5l3 3 5-6"/>',
        '        </svg>',
        '      </div>',
        '      <h2 class="teleport-info-popup__title is-green">Guard Stance (Alt)</h2>',
        '      <p class="teleport-info-popup__desc">Tahan <b><code>Alt</code></b> saat monster menyerang untuk bertahan &amp; meminimalisir terkena damage.<br>Saat dalam posisi bertahan ini energi belati akan terisi kembali.</p>',
        '    </div>',
        '  </div>',
        '  <div class="teleport-info-popup__nav">',
        '    <button type="button" class="teleport-info-popup__icon-btn is-prev" aria-label="Sebelumnya">',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M15 5l-7 7 7 7"/></svg>',
        '    </button>',
        '    <div class="teleport-info-popup__dots" aria-hidden="true">',
        '      <span class="teleport-info-popup__dot is-active"></span>',
        '      <span class="teleport-info-popup__dot"></span>',
        '      <span class="teleport-info-popup__dot"></span>',
        '      <span class="teleport-info-popup__dot"></span>',
        '    </div>',
        '    <button type="button" class="teleport-info-popup__icon-btn is-next" aria-label="Berikutnya">',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M9 5l7 7-7 7"/></svg>',
        '    </button>',
        '    <button type="button" class="teleport-info-popup__icon-btn is-done" aria-label="Mengerti" hidden>',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M5 13l4 4L19 7"/></svg>',
        '    </button>',
        '  </div>',
        '</div>',
      ].join('');
      const prevBtn = wrap.querySelector('.is-prev');
      const nextBtn = wrap.querySelector('.is-next');
      const doneBtn = wrap.querySelector('.is-done');
      if (prevBtn) {
        prevBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.stepHumanTeleportInfoPopup(-1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.stepHumanTeleportInfoPopup(1);
        });
      }
      if (doneBtn) {
        doneBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.closeHumanTeleportInfoPopup();
        });
      }
      stageEl.appendChild(wrap);
      this.humanTeleportInfoPopupEl = wrap;
      return wrap;
    }

    renderHumanTeleportInfoSlide(index) {
      const el = this.humanTeleportInfoPopupEl;
      if (!el) return;
      const total = 4;
      const clamped = Math.max(0, Math.min(total - 1, index));
      this.humanTeleportInfoSlide = clamped;
      const slides = el.querySelectorAll('.teleport-info-popup__slide');
      slides.forEach((s, i) => {
        const active = i === clamped;
        s.hidden = !active;
        s.classList.toggle('is-active', active);
      });
      const dots = el.querySelectorAll('.teleport-info-popup__dot');
      dots.forEach((d, i) => d.classList.toggle('is-active', i === clamped));
      const counter = el.querySelector('.teleport-info-popup__counter');
      if (counter) counter.textContent = `${clamped + 1} / ${total}`;
      const prevBtn = el.querySelector('.is-prev');
      const nextBtn = el.querySelector('.is-next');
      const doneBtn = el.querySelector('.is-done');
      if (prevBtn) prevBtn.disabled = clamped === 0;
      const isLast = clamped === total - 1;
      if (nextBtn) nextBtn.hidden = isLast;
      if (doneBtn) doneBtn.hidden = !isLast;
      const activeBtn = isLast ? doneBtn : nextBtn;
      if (activeBtn && activeBtn.focus) activeBtn.focus({ preventScroll: true });
    }

    stepHumanTeleportInfoPopup(delta) {
      if (!this.humanTeleportInfoPopupOpen) return;
      const cur = this.humanTeleportInfoSlide || 0;
      if (delta > 0 && cur >= 3) {
        this.closeHumanTeleportInfoPopup();
        return;
      }
      this.renderHumanTeleportInfoSlide(cur + delta);
    }

    isHumanTeleportInfoPopupOpen() {
      return Boolean(this.humanTeleportInfoPopupOpen);
    }

    openHumanTeleportInfoPopup() {
      if (appState.humanMeleeTutorialDone || appState.lorongOutroDone || this.lorongMonsterState === 'death' || !this.inLorong) return;
      const el = this.ensureHumanTeleportInfoPopupEl();
      if (!el) {
        this.startHumanMeleeTutorial();
        return;
      }
      this.pendingHumanTeleportInfoPopup = false;
      this.humanTeleportInfoPopupOpen = true;
      this.stopPlayerMotionAndActions();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      if (this.humanTeleportTutorialEl) {
        this.humanTeleportTutorialEl.hidden = true;
      }
      el.hidden = false;
      this.renderHumanTeleportInfoSlide(0);
    }

    closeHumanTeleportInfoPopup() {
      if (!this.humanTeleportInfoPopupOpen) return;
      this.humanTeleportInfoPopupOpen = false;
      if (this.humanTeleportInfoPopupEl) {
        this.humanTeleportInfoPopupEl.hidden = true;
      }
      const stageEl = document.getElementById('game-stage');
      if (stageEl && stageEl.focus) {
        stageEl.focus({ preventScroll: true });
      }
      if (this.inLorong && !appState.humanMeleeTutorialDone && !this.humanMeleeTutorialActive) {
        this.startHumanMeleeTutorial();
      }
    }

    ensureTeleportUnlockPopupEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.teleportUnlockPopupEl && this.teleportUnlockPopupEl.parentNode === stageEl) {
        return this.teleportUnlockPopupEl;
      }
      const wrap = document.createElement('div');
      wrap.className = 'teleport-info-popup';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-labelledby', 'teleport-unlock-title');
      wrap.hidden = true;
      wrap.innerHTML = [
        '<div class="teleport-info-popup__card">',
        '  <div class="teleport-info-popup__header">',
        '    <span class="teleport-info-popup__badge">SKILL TERBUKA</span>',
        '    <span class="teleport-info-popup__counter">INFO</span>',
        '  </div>',
        '  <div class="teleport-info-popup__slides">',
        '    <div class="teleport-info-popup__slide is-active">',
        '      <div class="teleport-info-popup__icon is-gold" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">',
        '          <path d="M19 5L9 15"/>',
        '          <path d="M15 5h4v4"/>',
        '          <path d="M5 19l4-4"/>',
        '          <path d="M6 12l6 6"/>',
        '          <path d="M11 4l1 2-2 1"/>',
        '        </svg>',
        '      </div>',
        '      <h2 id="teleport-unlock-title" class="teleport-info-popup__title is-gold">Skill Teleport Berhasil Dibuka</h2>',
        '      <p class="teleport-info-popup__desc">Skill <b>Belati Teleport</b> kini berhasil dibuka.<br>Skill ini <b>tidak bisa digunakan sembarangan di depan manusia biasa</b> — hanya bisa digunakan untuk bertarung melawan <b>monster</b>.</p>',
        '    </div>',
        '  </div>',
        '  <div class="teleport-info-popup__nav">',
        '    <span></span>',
        '    <button type="button" class="teleport-info-popup__icon-btn is-done" aria-label="Mengerti">',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M5 13l4 4L19 7"/></svg>',
        '    </button>',
        '  </div>',
        '</div>',
      ].join('');
      const doneBtn = wrap.querySelector('.is-done');
      if (doneBtn) {
        doneBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.closeTeleportUnlockPopup();
        });
      }
      stageEl.appendChild(wrap);
      this.teleportUnlockPopupEl = wrap;
      return wrap;
    }

    isTeleportUnlockPopupOpen() {
      return Boolean(this.teleportUnlockPopupOpen);
    }

    openTeleportUnlockPopup() {
      if (appState.teleportUnlockPopupDone) return;
      const el = this.ensureTeleportUnlockPopupEl();
      if (!el) return;
      appState.teleportUnlockPopupDone = true;
      this.teleportUnlockPopupOpen = true;
      this.stopPlayerMotionAndActions();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      el.hidden = false;
      const doneBtn = el.querySelector('.is-done');
      if (doneBtn && doneBtn.focus) doneBtn.focus({ preventScroll: true });
    }

    closeTeleportUnlockPopup() {
      this.teleportUnlockPopupOpen = false;
      if (this.teleportUnlockPopupEl) {
        this.teleportUnlockPopupEl.hidden = true;
      }
      const stageEl = document.getElementById('game-stage');
      if (stageEl && stageEl.focus) {
        stageEl.focus({ preventScroll: true });
      }
    }

    ensureCityIntroPopupEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.cityIntroPopupEl && this.cityIntroPopupEl.parentNode === stageEl) {
        return this.cityIntroPopupEl;
      }
      const wrap = document.createElement('div');
      wrap.className = 'teleport-info-popup';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-labelledby', 'city-intro-title');
      wrap.hidden = true;
      wrap.innerHTML = [
        '<div class="teleport-info-popup__card">',
        '  <div class="teleport-info-popup__header">',
        '    <span class="teleport-info-popup__badge">PERINGATAN AREA</span>',
        '    <span class="teleport-info-popup__counter">INFO</span>',
        '  </div>',
        '  <div class="teleport-info-popup__slides">',
        '    <div class="teleport-info-popup__slide is-active">',
        '      <div class="teleport-info-popup__icon is-red" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">',
        '          <path d="M12 3L2 20h20L12 3z"/>',
        '          <path d="M12 9v5"/>',
        '          <path d="M12 17h.01"/>',
        '        </svg>',
        '      </div>',
        '      <h2 id="city-intro-title" class="teleport-info-popup__title is-red">Jalan Raya Malam</h2>',
        '      <p class="teleport-info-popup__desc">Kamu memasuki wilayah kekuasaan <b>begal</b>.<br>Di luar sini, <b>monster</b> berkeliaran lebih banyak dan lebih ganas.<br>Kenakan <b>masker</b> sebelum melangkah jauh agar wajahmu tidak dikenali.</p>',
        '    </div>',
        '  </div>',
        '  <div class="teleport-info-popup__nav">',
        '    <span></span>',
        '    <button type="button" class="teleport-info-popup__icon-btn is-done" aria-label="Mengerti">',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M5 13l4 4L19 7"/></svg>',
        '    </button>',
        '  </div>',
        '</div>',
      ].join('');
      const doneBtn = wrap.querySelector('.is-done');
      if (doneBtn) {
        doneBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.closeCityIntroPopup();
        });
      }
      stageEl.appendChild(wrap);
      this.cityIntroPopupEl = wrap;
      return wrap;
    }

    ensureBegalTutorialDonePopupEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.begalTutorialDonePopupEl && this.begalTutorialDonePopupEl.parentNode === stageEl) {
        return this.begalTutorialDonePopupEl;
      }
      const wrap = document.createElement('div');
      wrap.className = 'teleport-info-popup';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-labelledby', 'begal-tut-done-title');
      wrap.hidden = true;
      wrap.innerHTML = [
        '<div class="teleport-info-popup__card">',
        '  <div class="teleport-info-popup__header">',
        '    <span class="teleport-info-popup__badge">TUTORIAL SELESAI</span>',
        '    <span class="teleport-info-popup__counter">SIAP</span>',
        '  </div>',
        '  <div class="teleport-info-popup__slides">',
        '    <div class="teleport-info-popup__slide is-active">',
        '      <div class="teleport-info-popup__icon is-green" aria-hidden="true">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter">',
        '          <path d="M5 13l4 4L19 7"/>',
        '        </svg>',
        '      </div>',
        '      <h2 id="begal-tut-done-title" class="teleport-info-popup__title is-green">Tutorial Bertarung Selesai</h2>',
        '      <p class="teleport-info-popup__desc">Habisi para <b>begal</b> dan selamatkan <b>pengendara motor</b>!</p>',
        '    </div>',
        '  </div>',
        '  <div class="teleport-info-popup__nav">',
        '    <span></span>',
        '    <button type="button" class="teleport-info-popup__icon-btn is-done" aria-label="Mulai Bertarung">',
        '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M5 13l4 4L19 7"/></svg>',
        '    </button>',
        '  </div>',
        '</div>',
      ].join('');
      const doneBtn = wrap.querySelector('.is-done');
      if (doneBtn) {
        doneBtn.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.closeBegalTutorialDonePopup();
        });
      }
      stageEl.appendChild(wrap);
      this.begalTutorialDonePopupEl = wrap;
      return wrap;
    }

    isBegalTutorialDonePopupOpen() {
      return Boolean(this.begalTutorialDonePopupOpen);
    }

    openBegalTutorialDonePopup() {
      const el = this.ensureBegalTutorialDonePopupEl();
      if (!el) return false;
      this.begalTutorialDonePopupOpen = true;
      this.begalTutorialDonePopupTimer = 0;
      this.stopPlayerMotionAndActions();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      el.hidden = false;
      const doneBtn = el.querySelector('.is-done');
      if (doneBtn && doneBtn.focus) doneBtn.focus({ preventScroll: true });
      return true;
    }

    closeBegalTutorialDonePopup() {
      const wasOpen = Boolean(this.begalTutorialDonePopupOpen);
      this.begalTutorialDonePopupOpen = false;
      if (this.begalTutorialDonePopupEl) {
        this.begalTutorialDonePopupEl.hidden = true;
      }
      if (!wasOpen) return;
      const stageEl = document.getElementById('game-stage');
      if (stageEl && stageEl.focus) {
        stageEl.focus({ preventScroll: true });
      }
    }

    isCityIntroPopupOpen() {
      return Boolean(this.cityIntroPopupOpen);
    }

    openCityIntroPopup() {
      if (appState.cityIntroPopupDone) return false;
      const el = this.ensureCityIntroPopupEl();
      if (!el) return false;
      appState.cityIntroPopupDone = true;
      this.cityIntroPopupOpen = true;
      this.stopPlayerMotionAndActions();
      if (this.cancelKnightTeleportAim) this.cancelKnightTeleportAim();
      el.hidden = false;
      const doneBtn = el.querySelector('.is-done');
      if (doneBtn && doneBtn.focus) doneBtn.focus({ preventScroll: true });
      return true;
    }

    closeCityIntroPopup(skipFollowup = false) {
      const wasOpen = Boolean(this.cityIntroPopupOpen);
      this.cityIntroPopupOpen = false;
      if (this.cityIntroPopupEl) {
        this.cityIntroPopupEl.hidden = true;
      }
      if (!wasOpen) return;
      const stageEl = document.getElementById('game-stage');
      if (stageEl && stageEl.focus) {
        stageEl.focus({ preventScroll: true });
      }
      if (
        !skipFollowup &&
        this.isPlaying &&
        !this.isPaused &&
        !this.isPlayerDying &&
        !this.inBedroom &&
        !this.inKompleks &&
        !this.inLorong &&
        appState.location === 'city' &&
        !this.isExitingCity &&
        !appState.cityMaskTutorialDone &&
        !appState.wearingMask
      ) {
        this.startCityMaskTutorial();
      }
    }

    startHumanMeleeTutorial() {
      if (this.inTrainingArena || appState.humanMeleeTutorialDone) return;
      this.humanMeleeTutorialActive = true;
      const startStep = appState.form !== 'knight' && appState.weapon !== 'knife'
        ? 'melee-switch'
        : 'melee-attack';
      this.humanMeleeTutorialStep = startStep;
      this.humanMeleeTutorialTimer = 0;
      this.renderHumanMeleeTutorial(startStep);
    }

    stopHumanMeleeTutorial() {
      this.humanMeleeTutorialActive = false;
      this.humanMeleeTutorialStep = null;
      this.humanMeleeTutorialTimer = 0;
      this.pendingHumanTeleportInfoPopup = false;
      this.humanTeleportInfoPopupOpen = false;
      if (this.humanTeleportInfoPopupEl) {
        this.humanTeleportInfoPopupEl.hidden = true;
      }
      if (!this.humanTeleportTutorialActive && !this.cityMaskTutorialActive && this.humanTeleportTutorialEl) {
        this.humanTeleportTutorialEl.hidden = true;
        this.humanTeleportTutorialEl.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask');
      }
    }

    renderHumanMeleeTutorial(step, overrideDesc = '') {
      const el = this.ensureHumanTeleportTutorialEl();
      if (!el) return;
      const keyEl = el.querySelector('.teleport-tutorial__key');
      const tagEl = el.querySelector('.teleport-tutorial__tag');
      const descEl = el.querySelector('.teleport-tutorial__desc');
      const tipEl = el.querySelector('.teleport-tutorial__tip');
      if (tipEl) tipEl.textContent = '';
      el.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask', 'is-key-only');
      if (step === 'melee-switch') {
        el.classList.add('is-equip');
        if (keyEl) keyEl.textContent = '1 / 2 / TAB';
        if (tagEl) tagEl.textContent = '1/3 GANTI SENJATA';
        if (descEl) {
          descEl.textContent =
            overrideDesc || 'Teleport habis! Pilih Belati [2] untuk menyerang';
        }
      } else if (step === 'melee-attack') {
        el.classList.add('is-attack');
        if (keyEl) keyEl.textContent = 'F / KLIK KIRI';
        if (tagEl) tagEl.textContent = '2/3 SERANG BELATI';
        if (descEl) {
          descEl.textContent =
            overrideDesc || 'Serang monster dengan Belati! (Ganti senjata: 1/2/TAB)';
        }
      } else if (step === 'melee-done') {
        el.classList.add('is-done');
        if (keyEl) keyEl.textContent = 'BERHASIL!';
        if (tagEl) tagEl.textContent = '3/3 SELESAI';
        if (descEl) {
          descEl.textContent =
            overrideDesc || 'Pukulan biasa tak mempan — pakai Belati saat Teleport habis!';
        }
      }
      el.hidden = false;
    }

    onLorongPunchBlocked() {
      if (!this.humanMeleeTutorialActive || this.humanMeleeTutorialStep === 'melee-done') {
        return;
      }
      this.humanMeleeTutorialStep = 'melee-switch';
      this.renderHumanMeleeTutorial(
        'melee-switch',
        'Pukulan manusia tak mempan! Tekan 2 / TAB ke Belati',
      );
    }

    onLorongDaggerHit() {
      if (!this.humanMeleeTutorialActive || this.humanMeleeTutorialStep === 'melee-done') {
        return;
      }
      appState.humanMeleeTutorialDone = true;
      this.humanMeleeTutorialStep = 'melee-done';
      this.humanMeleeTutorialTimer = 3.0;
      this.renderHumanMeleeTutorial('melee-done');
    }

    updateHumanMeleeTutorial(dt) {
      if (!this.humanMeleeTutorialActive) return;
      const el = this.humanTeleportTutorialEl;
      if (this.humanMeleeTutorialStep === 'melee-done') {
        this.humanMeleeTutorialTimer -= dt;
        if (el && this.humanMeleeTutorialTimer <= 0.35) {
          el.classList.add('is-fading');
        }
        if (this.humanMeleeTutorialTimer <= 0) {
          this.stopHumanMeleeTutorial();
        }
        return;
      }
      const locked =
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.isExitingLorong ||
        !this.inLorong ||
        (this.isPlayerControlLocked && this.isPlayerControlLocked());
      if (locked) {
        if (el) el.hidden = true;
        return;
      }
      if (
        this.humanMeleeTutorialStep === 'melee-switch' &&
        (appState.weapon === 'knife' || appState.form === 'knight')
      ) {
        this.humanMeleeTutorialStep = 'melee-attack';
        this.renderHumanMeleeTutorial('melee-attack');
        return;
      }
      if (
        this.humanMeleeTutorialStep === 'melee-attack' &&
        appState.form !== 'knight' &&
        appState.weapon === 'unarmed'
      ) {
        this.humanMeleeTutorialStep = 'melee-switch';
        this.renderHumanMeleeTutorial('melee-switch');
        return;
      }
      if (el && el.hidden) {
        this.renderHumanMeleeTutorial(this.humanMeleeTutorialStep);
      }
    }

    toggleHumanMask() {
      if (!this.isPlaying || this.isPaused || this.isPlayerDying) return false;
      if (this.isPlayerControlLocked && this.isPlayerControlLocked()) return false;
      if (appState.form === 'knight') {
        if (this.showNotice) this.showNotice('Tidak perlu masker dalam wujud Knight');
        return false;
      }
      if (this.isMaskEquipAnim) return false;
      appState.wearingMask = !appState.wearingMask;
      this.stopPlayerMotionAndActions();
      if (this.humanMaskEquipSprite && this.anims.exists(appState.wearingMask ? 'human-mask-equip' : 'human-mask-remove')) {
        const isEquip = Boolean(appState.wearingMask);
        const animDur = isEquip ? 0.802 : 0.678;
        this.isMaskEquipAnim = true;
        this.maskEquipAnimMode = isEquip ? 'equip' : 'remove';
        this.maskEquipAnimElapsed = 0;
        this.maskEquipAnimDuration = animDur;
        this.maskEquipAnimTimer = animDur + 0.08;
        this.wasPlayerControlLocked = true;
        this.humanMaskEquipSprite.setVisible(true);
        this.humanMaskEquipSprite.setFrame(isEquip ? 0 : (S.HUMAN_MASK_EQUIP_FRAME_COUNT || 8) - 1);
        this.humanMaskEquipSprite.play(isEquip ? 'human-mask-equip' : 'human-mask-remove', false);
      }
      if (PG.audio) {
        if (PG.audio.playNoiseBurst) PG.audio.playNoiseBurst(0.055, 0.045, 1750);
        if (PG.audio.playTone) {
          PG.audio.playTone(
            appState.wearingMask ? 520 : 340,
            0.045,
            'triangle',
            0.03,
            appState.wearingMask ? 760 : 210,
          );
        }
      }
      if (this.showNotice) {
        this.showNotice(
          appState.wearingMask
            ? 'Masker dipakai — wajah tertutup'
            : 'Masker dilepas',
        );
      }
      if (
        appState.wearingMask &&
        this.cityMaskTutorialActive &&
        this.cityMaskTutorialStep === 'mask-equip'
      ) {
        appState.cityMaskTutorialDone = true;
        this.cityMaskTutorialStep = 'mask-done';
        this.cityMaskTutorialTimer = 2.8;
        this.renderCityMaskTutorial('mask-done');
        this.syncHumanTutorialDim();
      }
      if (this.syncActiveFormSprite) this.syncActiveFormSprite(0, true, 0);
      return true;
    }

    startCityMaskTutorial() {
      if (this.inTrainingArena || appState.cityMaskTutorialDone || appState.wearingMask) return;
      if (this.humanTeleportTutorialActive || this.humanMeleeTutorialActive) return;
      this.cityMaskTutorialActive = true;
      this.cityMaskTutorialStep = 'mask-equip';
      this.cityMaskTutorialTimer = 0;
      if (this.stopPlayerMotionAndActions) this.stopPlayerMotionAndActions();
      this.renderCityMaskTutorial('mask-equip');
      this.syncHumanTutorialDim();
    }

    stopCityMaskTutorial() {
      this.cityMaskTutorialActive = false;
      this.cityMaskTutorialStep = null;
      this.cityMaskTutorialTimer = 0;
      if (!this.humanTeleportTutorialActive && !this.humanMeleeTutorialActive && !this.begalCombatTutorialActive && this.humanTeleportTutorialEl) {
        this.humanTeleportTutorialEl.hidden = true;
        this.humanTeleportTutorialEl.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask');
      }
      this.syncHumanTutorialDim();
    }

    renderCityMaskTutorial(step) {
      const el = this.ensureHumanTeleportTutorialEl();
      if (!el) return;
      const keyEl = el.querySelector('.teleport-tutorial__key');
      const tagEl = el.querySelector('.teleport-tutorial__tag');
      const descEl = el.querySelector('.teleport-tutorial__desc');
      const tipEl = el.querySelector('.teleport-tutorial__tip');
      if (tipEl) tipEl.textContent = '';
      el.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask', 'is-key-only');
      el.classList.add('is-mask');
      if (step === 'mask-equip') {
        el.classList.add('is-equip');
        if (keyEl) keyEl.textContent = 'TEKAN G';
        if (tagEl) tagEl.textContent = 'MASKER WAJAH';
        if (descEl) {
          descEl.textContent = 'Gunakan masker agar wajah tidak dikenali begal';
        }
      } else if (step === 'mask-done') {
        el.classList.add('is-done');
        if (keyEl) keyEl.textContent = 'BERHASIL!';
        if (tagEl) tagEl.textContent = 'MASKER DIPAKAI';
        if (descEl) {
          descEl.textContent = 'Wajah tertutup! Tekan G kapan saja untuk lepas/pakai';
        }
      }
      el.hidden = false;
    }

    updateCityMaskTutorial(dt) {
      if (!this.cityMaskTutorialActive) return;
      const el = this.humanTeleportTutorialEl;
      if (this.humanTeleportTutorialActive || this.humanMeleeTutorialActive) return;
      if (this.cityMaskTutorialStep === 'mask-done') {
        this.cityMaskTutorialTimer -= dt;
        if (el && this.cityMaskTutorialTimer <= 0.35) {
          el.classList.add('is-fading');
        }
        if (this.cityMaskTutorialTimer <= 0) {
          this.stopCityMaskTutorial();
        }
        return;
      }
      const inCity =
        !this.inBedroom &&
        !this.inKompleks &&
        !this.inLorong &&
        !this.inTrainingArena &&
        appState.location === 'city';
      const locked =
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.isExitingCity ||
        !inCity ||
        (this.isPlayerControlLocked && this.isPlayerControlLocked());
      if (locked) {
        if (el) el.hidden = true;
        return;
      }
      if (appState.wearingMask) {
        appState.cityMaskTutorialDone = true;
        this.cityMaskTutorialStep = 'mask-done';
        this.cityMaskTutorialTimer = 2.8;
        this.renderCityMaskTutorial('mask-done');
        this.syncHumanTutorialDim();
        return;
      }
      if (el && el.hidden) {
        this.renderCityMaskTutorial(this.cityMaskTutorialStep || 'mask-equip');
      }
    }

    clearCombatShake() {
      this.combatShakeTimer = 0;
      this.combatShakeDuration = 0;
      this.combatShakeAmp = 0;
      if (this.bgLayerEl) this.bgLayerEl.style.transform = '';
      if (this.game && this.game.canvas) this.game.canvas.style.transform = '';
    }

    triggerCombatShake(intensity = 0.003, duration = 70) {
      if (intensity < 0.0035 || this.isPaused) return;
      const amp = Math.min(2.2, Math.max(1, intensity * 340));
      const durSec = Math.max(0.05, Math.min(0.14, duration / 1000));
      this.combatShakeAmp = Math.max(this.combatShakeAmp || 0, amp);
      this.combatShakeDuration = Math.max(this.combatShakeDuration || 0, durSec);
      this.combatShakeTimer = Math.max(this.combatShakeTimer || 0, durSec);
    }

    updateCombatShake(dt) {
      if (!this.combatShakeTimer || this.combatShakeTimer <= 0 || dt <= 0) {
        if ((this.bgLayerEl && this.bgLayerEl.style.transform) || (this.game && this.game.canvas && this.game.canvas.style.transform)) {
          this.clearCombatShake();
        }
        return;
      }
      this.combatShakeTimer = Math.max(0, this.combatShakeTimer - dt);
      if (this.combatShakeTimer <= 0 || this.combatShakeDuration <= 0) {
        this.clearCombatShake();
        return;
      }
      const p = this.combatShakeTimer / this.combatShakeDuration;
      const mag = this.combatShakeAmp * p;
      const ox = Math.round((Math.random() * 2 - 1) * mag);
      const oy = Math.round((Math.random() * 2 - 1) * mag * 0.7);
      const tr = ox === 0 && oy === 0 ? '' : `translate3d(${ox}px, ${oy}px, 0)`;
      if (this.bgLayerEl) this.bgLayerEl.style.transform = tr;
      if (this.game && this.game.canvas) this.game.canvas.style.transform = tr;
    }

    restoreOneHumanTeleportCharge() {
      const maxCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
      if (!Number.isFinite(this.humanTeleportCharges)) return;
      if (this.humanTeleportCharges < maxCharges) {
        this.humanTeleportCharges = Math.min(maxCharges, this.humanTeleportCharges + 1);
        this.humanTeleportEmptyCooldown = 0;
        if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
      }
    }

    isPlayerBusyForBegalTutorial() {
      return Boolean(
        !this.isPlaying ||
          this.isPaused ||
          this.isPlayerDying ||
          this.isTeleporting ||
          this.transformTimer > 0 ||
          this.isDashing ||
          this.isHumanThrowing ||
          this.isHumanPickingUp ||
          this.isDrinking ||
          this.isMaskEquipAnim ||
          this.playerJumpZ > 0.5 ||
          this.humanPistolPhase === 'drawing' ||
          this.humanPistolPhase === 'holstering' ||
          this.humanKnifePhase === 'drawing' ||
          this.humanKnifePhase === 'sheathing' ||
          this.knightSwordPhase === 'summoning' ||
          this.knightSwordPhase === 'sheathing' ||
          (this.isPlayerControlLocked && this.isPlayerControlLocked()),
      );
    }

    isPlayerStandingByWithKnife() {
      return Boolean(
        appState.form !== 'knight' &&
          appState.weapon === 'knife' &&
          this.humanKnifePhase !== 'drawing' &&
          this.humanKnifePhase !== 'sheathing' &&
          !this.runStowedWeapon &&
          !(this.humanTeleportWeaponActive && this.humanTeleportWeaponDisarmed),
      );
    }

    needsKnifeEquipForBegalTutorial() {
      if (appState.form === 'knight') return false;
      if (this.humanTeleportWeaponActive && this.humanTeleportWeaponDisarmed) return false;
      return !this.isPlayerStandingByWithKnife();
    }

    findBegalTutorialStabTarget() {
      if (!this.player || !this.findDashStabTarget) return null;
      const rightTarget = this.findDashStabTarget(1);
      const leftTarget = this.findDashStabTarget(-1);
      if (rightTarget && leftTarget) {
        const rd = Math.abs(rightTarget.x - this.player.x);
        const ld = Math.abs(leftTarget.x - this.player.x);
        return rd <= ld
          ? { target: rightTarget, dir: 1 }
          : { target: leftTarget, dir: -1 };
      }
      if (rightTarget) return { target: rightTarget, dir: 1 };
      if (leftTarget) return { target: leftTarget, dir: -1 };
      return null;
    }

    stopBegalCombatTutorial() {
      this.begalCombatTutorialActive = false;
      this.begalCombatTutorialStep = null;
      this.begalCombatTutorialTimer = 0;
      this.begalCombatTutorialComboHits = 0;
      this.begalTutorialTarget = null;
      if (this.clearCombatShake) this.clearCombatShake();
      if (
        !this.humanTeleportTutorialActive &&
        !this.humanMeleeTutorialActive &&
        !this.cityMaskTutorialActive &&
        this.humanTeleportTutorialEl
      ) {
        this.humanTeleportTutorialEl.hidden = true;
        this.humanTeleportTutorialEl.classList.remove(
          'is-equip',
          'is-boost',
          'is-attack',
          'is-urgent',
          'is-done',
          'is-fading',
          'is-mask',
          'is-key-only',
        );
        const tipEl = this.humanTeleportTutorialEl.querySelector('.teleport-tutorial__tip');
        if (tipEl) tipEl.textContent = '';
      }
      this.syncHumanTutorialDim();
    }

    renderBegalCombatTutorial(step) {
      const el = this.ensureHumanTeleportTutorialEl();
      if (!el) return;
      const keyEl = el.querySelector('.teleport-tutorial__key');
      const tagEl = el.querySelector('.teleport-tutorial__tag');
      const descEl = el.querySelector('.teleport-tutorial__desc');
      const tipEl = el.querySelector('.teleport-tutorial__tip');
      const hasEquip = Boolean(this.begalCombatTutorialHasEquipStep);
      const total = hasEquip ? 6 : 5;
      const num = (idx) => `${idx}/${total}`;
      el.classList.remove('is-equip', 'is-boost', 'is-attack', 'is-urgent', 'is-done', 'is-fading', 'is-mask', 'is-key-only');
      if (tipEl) tipEl.textContent = '';
      if (step === 'dodge') {
        el.classList.add('is-equip', 'is-key-only');
        if (keyEl) keyEl.textContent = 'TEKAN Q';
        if (tagEl) tagEl.textContent = `${num(1)} HINDAR`;
        if (descEl) {
          descEl.textContent = 'Tekan Q untuk menghindar otomatis dari serangan.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Mode latihan: nyawa musuh belum berkurang sampai tutorial selesai';
        }
      } else if (step === 'equip') {
        el.classList.add('is-equip', 'is-key-only');
        if (keyEl) keyEl.textContent = 'TEKAN 2';
        if (tagEl) tagEl.textContent = `${num(2)} PISAU`;
        if (descEl) {
          descEl.textContent = 'Ganti ke pisau terlebih dulu untuk bersiap.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Siapkan pisau sebelum melakukan tusuk maju &amp; parry';
        }
      } else if (step === 'stab') {
        const stabKey = (this.begalCombatTutorialStabDir || 1) < 0 ? '2× A' : '2× D';
        el.classList.add('is-attack', 'is-key-only');
        if (keyEl) keyEl.textContent = `TEKAN ${stabKey}`;
        if (tagEl) tagEl.textContent = `${num(hasEquip ? 3 : 2)} TUSUK`;
        if (descEl) {
          descEl.textContent = 'Ketuk cepat 2× ke arah musuh dengan pisau untuk tusuk maju.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Tusuk maju menerjang musuh dengan dorongan kuat';
        }
      } else if (step === 'perfect-dodge') {
        el.classList.add('is-equip', 'is-key-only');
        if (keyEl) keyEl.textContent = 'TEKAN Q';
        if (tagEl) tagEl.textContent = `${num(hasEquip ? 4 : 3)} PERFECT DODGE`;
        if (descEl) {
          descEl.textContent = 'Kilat kuning muncul! Tekan Q tepat saat ini untuk Perfect Dodge.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Kilat <span class="tut-c-yellow">kuning</span>: +2 HP &amp; pindah ke belakang musuh';
        }
      } else if (step === 'attack') {
        const hits = Math.min(3, this.begalCombatTutorialComboHits || 0);
        el.classList.add('is-attack');
        if (keyEl) keyEl.textContent = `KLIK KIRI / F (${hits}/3)`;
        if (tagEl) tagEl.textContent = `${num(hasEquip ? 5 : 4)} ATTACK`;
        if (descEl) {
          descEl.textContent = 'Serang musuh 3× beruntun untuk combo penuh.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Klik / tekan F per ketukan · hit ke-3 mendorong musuh';
        }
      } else if (step === 'perfect-parry') {
        el.classList.add('is-attack');
        if (keyEl) keyEl.textContent = 'KLIK KIRI / F';
        if (tagEl) tagEl.textContent = `${num(hasEquip ? 6 : 5)} PERFECT PARRY`;
        if (descEl) {
          descEl.textContent = 'Kilat kuning muncul! Serang balik sekarang untuk Perfect Parry.';
        }
        if (tipEl) {
          tipEl.innerHTML = 'Kilat <span class="tut-c-yellow">kuning</span>: musuh STUN &amp; DMG 1.5× selama 2 detik';
        }
      }
      el.hidden = false;
    }

    onBegalCombatTutorialEvent(evt, meta = null) {
      if (this.inTrainingArena || appState.begalCombatTutorialDone) return;
      const inCity =
        !this.inBedroom &&
        !this.inKompleks &&
        !this.inLorong &&
        !this.inTrainingArena &&
        appState.location === 'city' &&
        !this.isExitingCity;
      if (!inCity || !this.begalCombatActive) return;
      if (
        this.cityMaskTutorialActive ||
        this.humanTeleportTutorialActive ||
        this.humanMeleeTutorialActive
      ) {
        return;
      }

      if (evt === 'begal-windup' && !this.begalCombatTutorialActive) {
        const stage = this.begalCombatTutorialStage || 0;
        if (this.begalCombatTutorialGapTimer > 0) return;
        if (this.isPlayerBusyForBegalTutorial()) return;
        const target = meta || null;
        if (stage === 0) {
          this.begalCombatTutorialHasEquipStep = this.needsKnifeEquipForBegalTutorial();
          this.begalCombatTutorialActive = true;
          this.begalCombatTutorialStep = 'dodge';
          this.begalCombatTutorialStage = 1;
          this.begalTutorialTarget = target;
          this.stopPlayerMotionAndActions();
          this.dashCooldown = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          if (this.updatePlayerThreatSense) {
            this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
          }
          this.renderBegalCombatTutorial('dodge');
          this.syncHumanTutorialDim();
        }
        return;
      }

      if (evt === 'begal-perfect-window' && !this.begalCombatTutorialActive) {
        const stage = this.begalCombatTutorialStage || 0;
        if (this.begalCombatTutorialGapTimer > 0) return;
        if (this.isPlayerBusyForBegalTutorial()) return;
        const target = meta || null;
        if (!target || target.isUnblockable) return;
        if (stage === 3) {
          this.begalCombatTutorialActive = true;
          this.begalCombatTutorialStep = 'perfect-dodge';
          this.begalTutorialTarget = target;
          this.stopPlayerMotionAndActions();
          this.dashCooldown = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          if (this.updatePlayerThreatSense) {
            this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
          }
          this.renderBegalCombatTutorial('perfect-dodge');
          this.syncHumanTutorialDim();
        } else if (stage === 5) {
          if (this.needsKnifeEquipForBegalTutorial()) {
            this.begalCombatTutorialHasEquipStep = true;
            this.begalCombatTutorialActive = true;
            this.begalCombatTutorialStep = 'equip';
            this.begalTutorialTarget = target;
            this.stopPlayerMotionAndActions();
            if (this.clearCombatShake) this.clearCombatShake();
            this.renderBegalCombatTutorial('equip');
            this.syncHumanTutorialDim();
            return;
          }
          this.begalCombatTutorialActive = true;
          this.begalCombatTutorialStep = 'perfect-parry';
          this.begalTutorialTarget = target;
          this.stopPlayerMotionAndActions();
          this.fireCooldown = 0;
          this.attackBufferTimer = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          if (this.updatePlayerThreatSense) {
            this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
          }
          this.renderBegalCombatTutorial('perfect-parry');
          this.syncHumanTutorialDim();
        }
        return;
      }

      if (evt === 'dodged' && this.begalCombatTutorialActive && this.begalCombatTutorialStep === 'dodge') {
        const target = this.begalTutorialTarget;
        if (target && target.state === 'attack' && target.attackPhase === 'windup') {
          target.attackTimer = Math.min(target.attackTimer, 0.14);
        }
        this.begalCombatTutorialStage = 2;
        this.begalCombatTutorialGapTimer = 0.85;
        this.stopBegalCombatTutorial();
        return;
      }

      if (evt === 'stabbed' && this.begalCombatTutorialActive && this.begalCombatTutorialStep === 'stab') {
        this.begalCombatTutorialStage = 3;
        this.begalCombatTutorialGapTimer = 0.85;
        this.stopBegalCombatTutorial();
        return;
      }

      if (
        evt === 'perfect-dodge' &&
        this.begalCombatTutorialActive &&
        this.begalCombatTutorialStep === 'perfect-dodge'
      ) {
        this.begalCombatTutorialStage = 4;
        this.begalCombatTutorialGapTimer = 0.85;
        this.stopBegalCombatTutorial();
        return;
      }

      if (
        evt === 'attacked' &&
        this.begalCombatTutorialActive &&
        this.begalCombatTutorialStep === 'attack'
      ) {
        this.begalCombatTutorialComboHits = (this.begalCombatTutorialComboHits || 0) + 1;
        if (this.begalCombatTutorialComboHits < 3) {
          this.renderBegalCombatTutorial('attack');
          this.syncHumanTutorialDim();
          return;
        }
        this.begalCombatTutorialStage = 5;
        this.begalCombatTutorialGapTimer = 0.85;
        this.stopBegalCombatTutorial();
        return;
      }

      if (
        evt === 'perfect-parried' &&
        this.begalCombatTutorialActive &&
        this.begalCombatTutorialStep === 'perfect-parry'
      ) {
        appState.begalCombatTutorialDone = true;
        this.begalCombatTutorialStage = 6;
        this.begalTutorialDonePopupTimer = 0.7;
        this.stopBegalCombatTutorial();
      }
    }

    updateBegalCombatTutorial(dt) {
      if (this.begalCombatTutorialGapTimer > 0) {
        this.begalCombatTutorialGapTimer = Math.max(0, this.begalCombatTutorialGapTimer - dt);
      }
      const inCity =
        !this.inBedroom &&
        !this.inKompleks &&
        !this.inLorong &&
        !this.inTrainingArena &&
        appState.location === 'city' &&
        !this.isExitingCity;
      if ((this.begalTutorialDonePopupTimer || 0) > 0) {
        this.begalTutorialDonePopupTimer = Math.max(0, this.begalTutorialDonePopupTimer - dt);
        if (
          this.begalTutorialDonePopupTimer <= 0 &&
          inCity &&
          this.begalCombatActive &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive())
        ) {
          this.openBegalTutorialDonePopup();
        }
        return;
      }
      if (!inCity || !this.begalCombatActive) {
        if (this.begalCombatTutorialActive && this.begalCombatTutorialStep !== 'done') {
          this.stopBegalCombatTutorial();
        }
      }
      if (
        this.begalCombatTutorialActive &&
        this.begalCombatTutorialStep === 'equip' &&
        (appState.form === 'knight' || this.isPlayerStandingByWithKnife())
      ) {
        const curStage = this.begalCombatTutorialStage || 0;
        if (curStage === 2) {
          const stabCandidate = this.findBegalTutorialStabTarget();
          if (
            stabCandidate &&
            appState.form !== 'knight' &&
            this.humanDashStabSprite &&
            this.anims.exists('human-dash-stab')
          ) {
            this.begalCombatTutorialStabDir = stabCandidate.dir;
            this.begalCombatTutorialStep = 'stab';
            this.begalTutorialTarget = stabCandidate.target.ref || null;
            this.dashCooldown = 0;
            this.fireCooldown = 0;
            this.attackBufferTimer = 0;
            if (this.clearCombatShake) this.clearCombatShake();
            this.renderBegalCombatTutorial('stab');
            this.syncHumanTutorialDim();
          } else {
            this.stopBegalCombatTutorial();
          }
        } else if (curStage === 4) {
          this.begalCombatTutorialStep = 'attack';
          this.begalCombatTutorialComboHits = 0;
          this.fireCooldown = 0;
          this.attackBufferTimer = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          this.renderBegalCombatTutorial('attack');
          this.syncHumanTutorialDim();
        } else if (curStage === 5) {
          this.begalCombatTutorialStep = 'perfect-parry';
          this.fireCooldown = 0;
          this.attackBufferTimer = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          if (this.updatePlayerThreatSense) {
            this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
          }
          this.renderBegalCombatTutorial('perfect-parry');
          this.syncHumanTutorialDim();
        } else {
          this.stopBegalCombatTutorial();
        }
      }
      if (
        !appState.begalCombatTutorialDone &&
        inCity &&
        this.begalCombatActive &&
        !this.begalCombatTutorialActive &&
        !this.cityMaskTutorialActive &&
        !this.humanTeleportTutorialActive &&
        !this.humanMeleeTutorialActive &&
        (this.begalCombatTutorialStage || 0) === 2 &&
        this.begalCombatTutorialGapTimer <= 0 &&
        !this.isPlayerBusyForBegalTutorial()
      ) {
        const aliveTarget = (this.begalEnemies || []).find(
          (e) => e && e.sprite && e.sprite.visible && e.state !== 'death',
        );
        if (aliveTarget && this.needsKnifeEquipForBegalTutorial()) {
          this.begalCombatTutorialHasEquipStep = true;
          this.begalCombatTutorialActive = true;
          this.begalCombatTutorialStep = 'equip';
          this.begalTutorialTarget = aliveTarget;
          this.stopPlayerMotionAndActions();
          this.dashCooldown = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          this.renderBegalCombatTutorial('equip');
          this.syncHumanTutorialDim();
        } else if (
          aliveTarget &&
          appState.form !== 'knight' &&
          appState.weapon === 'knife' &&
          this.humanDashStabSprite &&
          this.anims.exists('human-dash-stab')
        ) {
          const stabCandidate = this.findBegalTutorialStabTarget();
          if (stabCandidate) {
            this.begalCombatTutorialActive = true;
            this.begalCombatTutorialStep = 'stab';
            this.begalCombatTutorialStabDir = stabCandidate.dir;
            this.begalTutorialTarget = stabCandidate.target.ref || null;
            this.stopPlayerMotionAndActions();
            appState.keyBlock = false;
            this.isBlocking = false;
            this.blockImpactTimer = 0;
            this.dashCooldown = 0;
            this.fireCooldown = 0;
            this.attackBufferTimer = 0;
            if (this.clearCombatShake) this.clearCombatShake();
            this.renderBegalCombatTutorial('stab');
            this.syncHumanTutorialDim();
          }
        }
      }
      if (
        !appState.begalCombatTutorialDone &&
        inCity &&
        this.begalCombatActive &&
        !this.begalCombatTutorialActive &&
        !this.cityMaskTutorialActive &&
        !this.humanTeleportTutorialActive &&
        !this.humanMeleeTutorialActive &&
        (this.begalCombatTutorialStage || 0) === 4 &&
        this.begalCombatTutorialGapTimer <= 0 &&
        !this.isPlayerBusyForBegalTutorial()
      ) {
        const aliveTarget = (this.begalEnemies || []).find(
          (e) => e && e.sprite && e.sprite.visible && e.state !== 'death',
        );
        if (aliveTarget) {
          this.begalCombatTutorialActive = true;
          this.begalCombatTutorialStep = 'attack';
          this.begalCombatTutorialComboHits = 0;
          this.begalTutorialTarget = aliveTarget;
          this.stopPlayerMotionAndActions();
          appState.keyBlock = false;
          this.isBlocking = false;
          this.blockImpactTimer = 0;
          this.fireCooldown = 0;
          this.attackBufferTimer = 0;
          if (this.clearCombatShake) this.clearCombatShake();
          this.renderBegalCombatTutorial('attack');
          this.syncHumanTutorialDim();
        }
      }
      if (!this.begalCombatTutorialActive) return;
      const el = this.humanTeleportTutorialEl;
      const locked =
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        !inCity ||
        !this.begalCombatActive ||
        (PG.cutscene && PG.cutscene.isActive()) ||
        (PG.dialogue && PG.dialogue.isActive());
      if (locked) {
        if (el) el.hidden = true;
        return;
      }
      if (el && el.hidden) {
        this.renderBegalCombatTutorial(this.begalCombatTutorialStep);
      }
    }

    onHumanTeleportTutorialEvent(evt, meta = null) {
      if (!this.humanTeleportTutorialActive) return;
      if (this.humanTeleportTutorialStep === 'done') return;
      const step = this.humanTeleportTutorialStep;
      if (evt === 'aiming' && appState.form !== 'knight') {
        if (step === 'equip' || step === 'practice') return;
        if (step === 'strike-aim' || step === 'strike-throw' || step === 'strike-execute') {
          this.humanTeleportTutorialStep = 'strike-throw';
          this.humanTeleportTutorialMissedMsg = false;
          this.renderHumanTeleportTutorial('strike-throw');
          return;
        }
        this.humanTeleportTutorialStep = 'throw';
        this.humanTeleportTutorialMissedMsg = false;
        this.renderHumanTeleportTutorial('throw');
      } else if (evt === 'aim-cancelled') {
        if (step === 'throw' && !this.humanTeleportWeaponActive && !this.pendingHumanTeleportThrow) {
          this.humanTeleportTutorialStep = 'aim';
          this.renderHumanTeleportTutorial('aim');
        } else if (
          step === 'strike-throw' &&
          !this.humanTeleportWeaponActive &&
          !this.pendingHumanTeleportThrow
        ) {
          this.humanTeleportTutorialStep = 'strike-aim';
          this.renderHumanTeleportTutorial('strike-aim');
        }
      } else if (evt === 'thrown') {
        if (step === 'practice') return;
        if (step === 'strike-aim' || step === 'strike-throw') {
          this.humanTeleportTutorialStep = 'strike-execute';
          this.humanTeleportTutorialMissedMsg = false;
          this.renderHumanTeleportTutorial('strike-execute');
          return;
        }
        this.humanTeleportTutorialStep = 'boost';
        this.humanTeleportTutorialMissedMsg = false;
        this.renderHumanTeleportTutorial('boost');
      } else if (evt === 'missed') {
        if (this.isTeleporting || step === 'practice') return;
        if (step === 'strike-execute' || step === 'strike-throw' || step === 'strike-aim') {
          this.humanTeleportTutorialStep = 'strike-aim';
          this.humanTeleportTutorialMissedMsg = true;
          this.renderHumanTeleportTutorial('strike-aim', 'Terlewat! Arahkan melewati monster');
          return;
        }
        this.humanTeleportTutorialStep = 'aim';
        this.humanTeleportTutorialMissedMsg = true;
        this.renderHumanTeleportTutorial('aim', 'Terlewat! Tahan klik kanan untuk lempar ulang');
      } else if (evt === 'executed') {
        if (step === 'strike-execute') {
          if (meta && meta.didStrike) {
            appState.humanTeleportTutorialDone = true;
            this.humanTeleportTutorialStep = 'done';
            this.humanTeleportTutorialTimer = 2.6;
            this.humanTeleportTutorialMissedMsg = false;
            this.renderHumanTeleportTutorial('done');
          } else {
            this.humanTeleportTutorialStep = 'strike-aim';
            this.humanTeleportTutorialMissedMsg = true;
            this.renderHumanTeleportTutorial('strike-aim', 'Arahkan melewati monster untuk menyerang!');
          }
          return;
        }
        if (step === 'practice') {
          this.humanTeleportPracticeCount = (this.humanTeleportPracticeCount || 0) + 1;
          if (this.humanTeleportPracticeCount >= 3) {
            this.humanTeleportPracticePendingAttack = true;
          }
          this.renderHumanTeleportTutorial('practice');
        } else {
          this.humanTeleportPracticeCount = 0;
          this.humanTeleportPracticePendingAttack = false;
          this.humanTeleportTutorialStep = 'practice';
          this.humanTeleportTutorialMissedMsg = false;
          this.renderHumanTeleportTutorial('practice');
        }
      }
    }

    updateHumanTeleportTutorial(dt) {
      if (!this.humanTeleportTutorialActive) {
        if (this.humanTeleportTutorialEl && !this.humanTeleportTutorialEl.hidden) {
          this.humanTeleportTutorialEl.hidden = true;
        }
        return;
      }
      const el = this.humanTeleportTutorialEl;
      if (this.humanTeleportTutorialStep === 'done') {
        if (this.humanTutorialDimEl) {
          this.humanTutorialDimEl.classList.remove('is-active');
        }
        this.humanTeleportTutorialTimer -= dt;
        if (el && this.humanTeleportTutorialTimer <= 0.35) {
          el.classList.add('is-fading');
        }
        if (this.humanTeleportTutorialTimer <= 0) {
          this.stopHumanTeleportTutorial();
        }
        return;
      }
      const locked =
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.isExitingLorong ||
        (this.isPlayerControlLocked && this.isPlayerControlLocked());
      if (locked) {
        if (el) el.hidden = true;
        return;
      }
      if (!this.inLorong && !appState.humanTeleportTutorialDone) {
        if (el) el.hidden = true;
        return;
      }
      // Step 5: latihan bebas teleport 3 kali (tanpa freeze/grayscale), lalu freeze lagi ke tebasan teleport
      if (this.humanTeleportTutorialStep === 'practice') {
        if (this.humanTeleportPracticePendingAttack && !this.isTeleporting) {
          this.humanTeleportPracticePendingAttack = false;
          if (appState.form !== 'knight' && appState.weapon !== 'knife') {
            appState.weapon = 'knife';
            this.humanKnifePhase = 'ready';
            if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
          }
          this.humanTeleportTutorialStep = 'strike-aim';
          this.stopPlayerMotionAndActions();
          this.isBlocking = false;
          this.isDashing = false;
          this.dashTimer = 0;
          if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();
          this.renderHumanTeleportTutorial('strike-aim');
          this.syncHumanTutorialDim();
          return;
        }
        if (el && el.hidden) this.renderHumanTeleportTutorial('practice');
        return;
      }
      // Step 6: pastikan kembali ke strike-aim jika melepas klik kanan tanpa melempar
      if (
        this.humanTeleportTutorialStep === 'strike-throw' &&
        !this.isTeleportAiming &&
        !this.pendingHumanTeleportThrow &&
        !this.humanTeleportWeaponActive
      ) {
        this.humanTeleportTutorialStep = 'strike-aim';
        this.renderHumanTeleportTutorial('strike-aim');
        return;
      }
      // Step 1: tangan kosong -> Belati Teleport (tekan 2)
      if (
        appState.form !== 'knight' &&
        appState.weapon !== 'knife' &&
        (this.humanTeleportTutorialStep === 'equip' ||
          this.humanTeleportTutorialStep === 'aim' ||
          this.humanTeleportTutorialStep === 'throw')
      ) {
        if (this.humanTeleportTutorialStep !== 'equip') {
          this.humanTeleportTutorialStep = 'equip';
          this.renderHumanTeleportTutorial('equip');
        }
        if (el && el.hidden) this.renderHumanTeleportTutorial('equip');
        return;
      }
      if (this.humanTeleportTutorialStep === 'equip' && (appState.weapon === 'knife' || appState.form === 'knight')) {
        this.humanTeleportTutorialStep = 'aim';
        this.renderHumanTeleportTutorial('aim');
        return;
      }
      // Step 3: tahan Shift untuk mempercepat belati saat masih melayang
      if (this.humanTeleportTutorialStep === 'boost') {
        if (!this.humanTeleportWeaponActive && !this.pendingHumanTeleportThrow && !this.isTeleporting) {
          this.humanTeleportTutorialStep = 'aim';
          this.renderHumanTeleportTutorial('aim');
          return;
        }
        const boostHeld = Boolean(appState.keyRun || appState.touchRun);
        const daggerLanded = Boolean(this.humanTeleportWeapon && this.humanTeleportWeapon.phase !== 'flying');
        if (boostHeld || daggerLanded) {
          if (boostHeld && this.humanTeleportWeapon) {
            this.humanTeleportWeapon.boostBlend = 1;
          }
          this.humanTeleportTutorialStep = 'execute';
          this.renderHumanTeleportTutorial('execute');
          return;
        }
        if (el && el.hidden) this.renderHumanTeleportTutorial('boost');
        return;
      }
      // Sinkronkan jika player melepas klik kanan tanpa melempar
      if (
        this.humanTeleportTutorialStep === 'throw' &&
        !this.isTeleportAiming &&
        !this.pendingHumanTeleportThrow &&
        !this.humanTeleportWeaponActive
      ) {
        this.humanTeleportTutorialStep = 'aim';
        this.renderHumanTeleportTutorial('aim');
        return;
      }
      if (el && el.hidden) {
        this.renderHumanTeleportTutorial(
          this.humanTeleportTutorialStep,
          this.humanTeleportTutorialMissedMsg ? 'Terlewat! Tahan klik kanan untuk lempar ulang' : '',
        );
      }
    }

    ensureKompleksExitEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kompleksExitEl && this.kompleksExitEl.parentNode === stageEl) {
        return this.kompleksExitEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt kompleks-exit-prompt';
      btn.innerHTML = '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">JALAN RAYA</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearKompleksExit()) return;
        event.preventDefault();
        event.stopPropagation();
        this.exitKompleksToCity();
      });
      stageEl.appendChild(btn);
      this.kompleksExitEl = btn;
      return btn;
    }

    isNearKompleksExit() {
      if (!this.inKompleks || !this.player || !appState.lorongOutroDone) return false;
      return Math.abs(this.player.x - C.KOMPLEKS_EXIT_X) <= C.KOMPLEKS_EXIT_TRIGGER_DX;
    }

    syncKompleksExitPrompt() {
      const canShow = Boolean(
        this.inKompleks &&
          appState.lorongOutroDone &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingKompleks &&
          !this.kompleksPosterPopupOpen &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.kompleksExitEl && !this.kompleksExitEl.hidden) {
          this.kompleksExitEl.hidden = true;
        }
        return;
      }
      const el = this.ensureKompleksExitEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.KOMPLEKS_EXIT_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.KOMPLEKS_EXIT_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isNearKompleksExit();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    tryExitKompleks() {
      if (!this.inKompleks || this.isExitingKompleks) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isNearKompleksExit()) return false;
      this.exitKompleksToCity();
      return true;
    }

    ensureKompleksHomeEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.kompleksHomeEl && this.kompleksHomeEl.parentNode === stageEl) {
        return this.kompleksHomeEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt kompleks-home-prompt';
      btn.innerHTML = '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">RUMAH</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isAtKompleksHomeEdge()) return;
        event.preventDefault();
        event.stopPropagation();
        this.enterBedroomFromKompleks();
      });
      stageEl.appendChild(btn);
      this.kompleksHomeEl = btn;
      return btn;
    }

    isAtKompleksHomeEdge() {
      if (!this.inKompleks || !this.player) return false;
      return this.player.x <= C.KOMPLEKS_HOME_TRIGGER_X;
    }

    syncKompleksHomePrompt() {
      const canShow = Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingKompleks &&
          !this.kompleksPosterPopupOpen &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.kompleksHomeEl && !this.kompleksHomeEl.hidden) {
          this.kompleksHomeEl.hidden = true;
        }
        return;
      }
      const el = this.ensureKompleksHomeEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.KOMPLEKS_HOME_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.KOMPLEKS_HOME_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isAtKompleksHomeEdge();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    tryEnterHomeFromKompleks() {
      if (!this.inKompleks || this.isExitingKompleks) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isAtKompleksHomeEdge()) return false;
      this.enterBedroomFromKompleks();
      return true;
    }

    enterBedroomFromKompleks() {
      if (!this.inKompleks || this.isExitingKompleks) return;
      this.isExitingKompleks = true;
      if (this.kompleksHomeEl) this.kompleksHomeEl.hidden = true;
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      this.hideKompleksPosterUi();
      this.stopPlayerMotionAndActions();
      if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('door');
      const fade = this.ensureBedroomFadeEl();
      if (fade) fade.classList.add('is-active');
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inKompleks = false;
        this.inBedroom = true;
        this.isExitingKompleks = false;
        this.isExitingBedroom = false;
        this.bedroomIntroPlayed = true;
        this.bedroomIntroTimer = 0;
        this.isDrinking = false;
        this.drinkAnimTimer = 0;
        if (this.humanDrinkSprite) {
          this.humanDrinkSprite.anims.stop();
          this.humanDrinkSprite.setFrame(0);
        }
        this.playerGroundY = C.BEDROOM_START_Y;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = -1;
        this.player.setPosition(C.BEDROOM_DOOR_TRIGGER_X, this.playerGroundY);
        this.player.setVelocity(0, 0);
        this.playerStartX = this.player.x;
        this.setCityEntitiesVisible(false);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        PG.hud.syncHud();
        if (fade) fade.classList.remove('is-active');
        if (this.showNotice) this.showNotice('Rumah — Malam Hari');
      }, 400);
    }

    setCityEntitiesVisible(visible) {
      const toggleObj = (obj) => {
        if (!obj) return;
        if (!visible) {
          if (obj.visible) {
            obj._hiddenByArea = true;
            obj.setVisible(false);
          }
        } else if (obj._hiddenByArea) {
          obj._hiddenByArea = false;
          obj.setVisible(true);
        }
      };

      toggleObj(this.monsterSprite);
      toggleObj(this.monsterShadow);
      toggleObj(this.monsterDarkAura);
      toggleObj(this.monsterHpBg);
      toggleObj(this.monsterHpFill);

      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m) continue;
          toggleObj(m.sprite);
          toggleObj(m.shadow);
          toggleObj(m.darkAura);
          toggleObj(m.hpBg);
          toggleObj(m.hpFill);
        }
      }

      if (this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e) continue;
          toggleObj(e.sprite);
          toggleObj(e.shadow);
          toggleObj(e.weaponShadow);
          toggleObj(e.hpBg);
          toggleObj(e.hpFill);
        }
      }

      toggleObj(this.begalSprite);
      toggleObj(this.begalShadow);
      toggleObj(this.begalGolokSprite);
      toggleObj(this.begalGolokShadow);
      toggleObj(this.begalBatSprite);
      toggleObj(this.begalBatShadow);

      toggleObj(this.burningTireSprite);
      toggleObj(this.tireGroundGlow);
      toggleObj(this.tireFlameGlow);

      toggleObj(this.motorcycleSprite);
      toggleObj(this.motorcycleShadow);
      toggleObj(this.motorcycleWheelOverlay);

      if (!visible) {
        if (this.motorcycleExhaustEmitter) this.motorcycleExhaustEmitter.killAll();
        if (this.tireSmokeEmitter) this.tireSmokeEmitter.stop();
        if (this.tireSmokeWispEmitter) this.tireSmokeWispEmitter.stop();
        if (this.tireEmberEmitter) this.tireEmberEmitter.stop();
        if (this.talkIndicatorEl) this.talkIndicatorEl.hidden = true;
        if (this.begalLaughEl) this.begalLaughEl.hidden = true;
      } else if (this.burningTireSprite && this.burningTireSprite.visible) {
        if (this.tireSmokeEmitter) this.tireSmokeEmitter.start();
        if (this.tireSmokeWispEmitter) this.tireSmokeWispEmitter.start();
        if (this.tireEmberEmitter) this.tireEmberEmitter.start();
      }
    }

    syncVendorVisibility() {
      const show = Boolean(this.inKompleks);
      if (this.vendorSprite) {
        this.vendorSprite.setVisible(show);
        if (!show) {
          this.vendorSprite.anims.stop();
          this.vendorSprite.setFrame(0);
        }
      }
      if (this.vendorShadow) this.vendorShadow.setVisible(show);
      if (!show) {
        this.vendorGreeted = false;
        this.vendorAnimPos = 0;
        this.vendorAnimFrame = 0;
        if (this.vendorTalkEl) this.vendorTalkEl.hidden = true;
      }
    }

    syncBaksoCustomerVisibility() {
      const show = Boolean(this.inKompleks);
      if (this.baksoCustomerSprite) {
        this.baksoCustomerSprite.setVisible(show);
        if (!show) {
          this.baksoCustomerSprite.setFrame(0);
          this.baksoCustomerSprite.setScale(S.BAKSO_CUSTOMER_SCALE);
        }
      }
      if (this.baksoCustomerShadow) this.baksoCustomerShadow.setVisible(show);
      if (this.baksoSteamEmitter) {
        this.baksoSteamEmitter.setVisible(show);
        if (show) {
          this.baksoSteamEmitter.start();
        } else {
          this.baksoSteamEmitter.stop();
          this.baksoSteamEmitter.killAll();
        }
      }
      if (!show) {
        this.baksoCustomerAnimStep = 0;
        this.baksoCustomerAnimTimer = 0;
        this.baksoCustomerAnimFrame = 0;
        this.baksoCustomerIdlePause = 1.6 + Math.random() * 1.1;
        this.hideUdinBubble(true);
      }
    }

    ensureUdinBubbleEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.udinBubbleEl && this.udinBubbleEl.parentNode === stageEl) {
        return this.udinBubbleEl;
      }
      const el = document.createElement('div');
      el.className = 'npc-grumble-bubble';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<span class="npc-grumble-bubble__text"></span>' +
        '<svg class="npc-grumble-bubble__tail" viewBox="0 0 18 12" aria-hidden="true">' +
        '<path d="M1 0 Q7 3 9 11 Q11 4 17 0" fill="#f5ebd4" stroke="#241918" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M2.5 0 H15.5" stroke="#f5ebd4" stroke-width="3.5"/>' +
        '</svg>';
      el.hidden = true;
      stageEl.appendChild(el);
      this.udinBubbleEl = el;
      return el;
    }

    hideUdinBubble(resetProximity = false) {
      this.udinBubbleTimer = 0;
      this.udinBubbleText = '';
      if (this.udinBubbleEl) {
        this.udinBubbleEl.hidden = true;
        this.udinBubbleEl.classList.remove('is-fading');
      }
      if (resetProximity) {
        this.udinBubbleNearPlayer = false;
        this.udinBubbleCooldownTimer = 0;
        this.wasUstadScoldingUdin = false;
      }
    }

    showUdinBubble(text, duration = 4.2) {
      this.udinBubbleText = text;
      this.udinBubbleTimer = duration;
      const el = this.ensureUdinBubbleEl();
      if (el) {
        const textEl = el.querySelector('.npc-grumble-bubble__text');
        if (textEl) textEl.textContent = text;
        el.classList.remove('is-fading');
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      }
    }

    pickUdinChatLine() {
      const lines = [
        'Mampir, Mas! Baksonya masih panas, nanti kuahnya keburu adem.',
        'Cobain bakso sini, Mas. Uratnya mantep, nggak pelit bawang.',
        'Duduk dulu, Mas, pesen semangkuk. Nanti sambelnya tak operin.',
        'Kalau belum makan, pesen aja dulu, Mas. Biar kuat mikirin hidup.',
        'Abang baksonya baik, Mas. Porsi segini masih murah meriah.',
        'Minyak mentah aja bisa dikorupsi ratusan triliun... kita beli bensin tetep ngantre.',
        'Makan bergizi gratis anggarannya gede, eh malah banyak yang keracunan sama dikorupsi.',
        'Katanya ekonomi tumbuh lima persen, tapi di warung aja pembeli makin sepi.',
        'Dana daerah dipangkas, giliran lapangan kerja seret disuruh maklum. Aneh.',
        'Pejabat korupsi, penegak hukumnya ikut kena kasus. Mau percaya siapa coba?',
        'Ustad itu ceramah terus soal surga, padahal pikirannya istri tiga melulu.',
        'Giliran bahas nafsu, label agamanya paling kenceng. Heran deh.',
        'Hati-hati sama Pak Ustad, Mas. Dalilnya hafal, matanya nggak pernah libur.',
        'Ngomongnya prihatin warga, tapi tiap lewat yang dicari calon istri baru.',
        'Aneh ya, jualan pahala tapi kelakuan masih kebelet nikah lagi terus.',
      ];
      if (!Array.isArray(this.udinBubbleBag) || this.udinBubbleBag.length === 0) {
        const bag = [];
        for (let i = 0; i < lines.length; i += 1) bag.push(i);
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = bag[i];
          bag[i] = bag[j];
          bag[j] = tmp;
        }
        if (bag.length > 1 && bag[bag.length - 1] === this.udinBubbleLastIndex) {
          const tmp = bag[0];
          bag[0] = bag[bag.length - 1];
          bag[bag.length - 1] = tmp;
        }
        this.udinBubbleBag = bag;
      }
      const nextIdx = this.udinBubbleBag.pop();
      this.udinBubbleLastIndex = nextIdx;
      return lines[nextIdx];
    }

    pickUdinCounterLine() {
      const lines = [
        'Santai aja, Tad. Pahala nggak diukur dari seberapa kenceng ngomel.',
        'Saya makan bakso pakai duit sendiri, Tad. Yang penting bukan makan hak orang.',
        'Urusi dulu niat nikah tiga itu, Tad. Jangan saya terus yang diceramahin.',
        'Dosa saya urusan saya sama Tuhan, Tad. Sampean nggak perlu merangkap panitia.',
        'Kritis dikit dibilang kurang iman... giliran dikritik balik malah bawa-bawa dalil.',
      ];
      if (!Array.isArray(this.udinCounterBag) || this.udinCounterBag.length === 0) {
        const bag = [];
        for (let i = 0; i < lines.length; i += 1) bag.push(i);
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = bag[i];
          bag[i] = bag[j];
          bag[j] = tmp;
        }
        if (bag.length > 1 && bag[bag.length - 1] === this.udinCounterLastIndex) {
          const tmp = bag[0];
          bag[0] = bag[bag.length - 1];
          bag[bag.length - 1] = tmp;
        }
        this.udinCounterBag = bag;
      }
      const nextIdx = this.udinCounterBag.pop();
      this.udinCounterLastIndex = nextIdx;
      return lines[nextIdx];
    }

    isUstadScoldingUdin() {
      return Boolean(
        this.ustadBubbleTimer > 0 &&
        this.ustadBubbleSource === 'npc' &&
        this.ustadBubbleTargetNpc === 'udin',
      );
    }

    checkUdinPlayerPassBy(dt = 0) {
      if (!this.baksoCustomerSprite || !this.inKompleks || !this.baksoCustomerSprite.visible) {
        this.udinBubbleNearPlayer = false;
        this.udinBubbleCooldownTimer = 0;
        return;
      }
      if (!this.player) return;
      const dx = Math.abs(this.player.x - this.baksoCustomerSprite.x);
      const enterDx = 42;
      const exitDx = 76;
      if (!this.udinBubbleNearPlayer && dx <= enterDx) {
        this.udinBubbleNearPlayer = true;
        if (this.udinBubbleTimer <= 0) {
          this.udinBubbleCooldownTimer = 0;
          this.showUdinBubble(this.pickUdinChatLine(), 6.0);
        }
      } else if (this.udinBubbleNearPlayer && dx >= exitDx) {
        this.udinBubbleNearPlayer = false;
        this.udinBubbleCooldownTimer = 0;
        if (this.udinBubbleTimer > 3.0) {
          this.udinBubbleTimer = 3.0;
        }
      } else if (this.udinBubbleNearPlayer && this.udinBubbleTimer <= 0 && dt > 0) {
        this.udinBubbleCooldownTimer = Math.max(0, (this.udinBubbleCooldownTimer || 0) - dt);
        if (this.udinBubbleCooldownTimer <= 0) {
          this.showUdinBubble(this.pickUdinChatLine(), 6.0);
        }
      }
    }

    syncUdinBubble(dt = 0) {
      if (
        !this.baksoCustomerSprite ||
        !this.inKompleks ||
        !this.baksoCustomerSprite.visible ||
        !this.isPlaying ||
        this.isPaused ||
        this.isExitingKompleks ||
        (PG.cutscene && PG.cutscene.isActive()) ||
        (PG.dialogue && PG.dialogue.isActive())
      ) {
        if (this.udinBubbleEl && !this.udinBubbleEl.hidden) {
          this.udinBubbleEl.hidden = true;
        }
        return;
      }
      if (this.isUstadScoldingUdin()) {
        this.wasUstadScoldingUdin = true;
        if (this.udinBubbleTimer > 0 || (this.udinBubbleEl && !this.udinBubbleEl.hidden)) {
          this.hideUdinBubble(false);
        }
        if (this.player) {
          const dx = Math.abs(this.player.x - this.baksoCustomerSprite.x);
          if (!this.udinBubbleNearPlayer && dx <= 42) {
            this.udinBubbleNearPlayer = true;
          } else if (this.udinBubbleNearPlayer && dx >= 76) {
            this.udinBubbleNearPlayer = false;
            this.udinBubbleCooldownTimer = 0;
          }
        }
        return;
      }
      if (this.wasUstadScoldingUdin) {
        this.wasUstadScoldingUdin = false;
        this.udinBubbleCooldownTimer = 0;
        this.showUdinBubble(this.pickUdinCounterLine(), 6.0);
      } else if (dt > 0) {
        this.checkUdinPlayerPassBy(dt);
      }
      if (this.udinBubbleTimer <= 0 || !this.udinBubbleText) {
        if (this.udinBubbleEl && !this.udinBubbleEl.hidden) {
          this.udinBubbleEl.hidden = true;
          this.udinBubbleEl.classList.remove('is-fading');
        }
        return;
      }
      if (dt > 0) {
        this.udinBubbleTimer = Math.max(0, this.udinBubbleTimer - dt);
        if (this.udinBubbleTimer <= 0) {
          this.hideUdinBubble(false);
          if (this.udinBubbleNearPlayer) {
            this.udinBubbleCooldownTimer = 3.0;
          }
          return;
        }
      }
      const el = this.ensureUdinBubbleEl();
      if (!el) return;
      const udinTopY = this.baksoCustomerSprite.y - S.BAKSO_CUSTOMER_FRAME_H * S.BAKSO_CUSTOMER_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const screenX = (this.baksoCustomerSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (udinTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 10;
      if (screenX < -140 || screenX > safeW + 140) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-fading', this.udinBubbleTimer <= 0.35);
      if (el.hidden) {
        el.hidden = false;
      }
    }

    syncBaksoCustomerAnim(dt = 0) {
      if (!this.baksoCustomerSprite || !this.inKompleks || !this.baksoCustomerSprite.visible) return;
      // Alur makan bakso Udin 14-frame smooth (jeda santai -> nyendok -> angkat bertahap -> suap -> turun -> kunyah -> senyum)
      const seq = [
        { frame: 0, dur: this.baksoCustomerIdlePause || 2.1 },
        { frame: 1, dur: 0.16 },
        { frame: 2, dur: 0.08 },
        { frame: 3, dur: 0.08 },
        { frame: 4, dur: 0.09 },
        { frame: 5, dur: 0.08 },
        { frame: 6, dur: 0.08 },
        { frame: 7, dur: 0.22 },
        { frame: 8, dur: 0.08 },
        { frame: 9, dur: 0.08 },
        { frame: 10, dur: 0.22 },
        { frame: 11, dur: 0.24 },
        { frame: 10, dur: 0.22 },
        { frame: 11, dur: 0.25 },
        { frame: 12, dur: 0.34 },
        { frame: 13, dur: 0.36 },
      ];
      if (dt > 0) {
        this.baksoCustomerAnimTimer = (this.baksoCustomerAnimTimer || 0) + dt;
        const curStep = seq[this.baksoCustomerAnimStep] || seq[0];
        if (this.baksoCustomerAnimTimer >= curStep.dur) {
          this.baksoCustomerAnimTimer -= curStep.dur;
          this.baksoCustomerAnimStep = (this.baksoCustomerAnimStep + 1) % seq.length;
          if (this.baksoCustomerAnimStep === 0) {
            this.baksoCustomerIdlePause = 1.8 + Math.random() * 1.4;
          }
        }
        const nextFrame = (seq[this.baksoCustomerAnimStep] || seq[0]).frame;
        if (nextFrame !== this.baksoCustomerAnimFrame) {
          this.baksoCustomerAnimFrame = nextFrame;
          this.baksoCustomerSprite.setFrame(nextFrame);
        }
      }
      const timeSec = this.time ? this.time.now * 0.001 : 0;
      const raw = Math.sin(timeSec * 2.8 + 1.9) * 0.5 + 0.5;
      const breath = Math.pow(raw, 1.6);
      this.baksoCustomerSprite.setScale(
        S.BAKSO_CUSTOMER_SCALE * (1 - breath * 0.005),
        S.BAKSO_CUSTOMER_SCALE * (1 + breath * 0.015),
      );
    }

    syncSatpamVisibility() {
      const show = Boolean(this.inKompleks);
      if (this.satpamSprite) {
        this.satpamSprite.setVisible(show);
        if (!show) {
          this.satpamSprite.setTexture('satpam_sheet', 7);
        }
      }
      if (this.satpamShadow) this.satpamShadow.setVisible(show);
      if (!show) {
        this.satpamStanding = false;
        this.satpamAnimPos = 7;
        this.satpamAnimFrame = 7;
        this.satpamYawnTimer = 0;
        this.satpamYawning = false;
        this.satpamYawnPos = 0;
        this.satpamYawnFrame = 0;
        if (this.satpamTalkEl) this.satpamTalkEl.hidden = true;
      }
    }

    syncUstadVisibility() {
      const show = Boolean(this.inKompleks);
      if (this.ustadSprite) {
        this.ustadSprite.setVisible(show);
        if (!show) {
          this.ustadSprite.setPosition(C.KOMPLEKS_USTAD_START_X, C.KOMPLEKS_USTAD_Y);
          this.ustadDir = -1;
          this.ustadDodgeSide = 0;
          this.ustadWalkPos = 0;
          this.ustadWalkFrame = 0;
          this.ustadPauseTimer = 0;
          this.ustadNextRandomStopTimer = 4.5 + Math.random() * 5.0;
          this.ustadSprite.setFlipX(false);
          this.ustadSprite.setScale(S.USTAD_SCALE_X, S.USTAD_SCALE);
          if (this.ustadSprite.texture.key !== 'ustad_sheet') {
            this.ustadSprite.setTexture('ustad_sheet', 0);
          } else {
            this.ustadSprite.setFrame(0);
          }
          const depthOffset = (C.KOMPLEKS_USTAD_Y - C.ROAD_MIN_Y) * 0.01;
          this.ustadSprite.setDepth(4 + depthOffset);
        }
      }
      if (this.ustadShadow) {
        this.ustadShadow.setVisible(show);
        if (!show) {
          this.ustadShadow.setPosition(C.KOMPLEKS_USTAD_START_X, C.KOMPLEKS_USTAD_Y + 0.5);
          const depthOffset = (C.KOMPLEKS_USTAD_Y - C.ROAD_MIN_Y) * 0.01;
          this.ustadShadow.setDepth(3 + depthOffset);
        }
      }
      if (!show && this.ustadTalkEl) {
        this.ustadTalkEl.hidden = true;
      }
      if (!show) {
        this.hideUstadBubble(true);
      }
    }

    ensureUstadTalkEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.ustadTalkEl && this.ustadTalkEl.parentNode === stageEl) {
        return this.ustadTalkEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan Pak Ustad');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      const handleUstadInteract = (event) => {
        if (!this.canTalkToUstad() || !this.isNearUstad()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openUstadDialogue();
      };
      btn.addEventListener('pointerdown', handleUstadInteract);
      btn.addEventListener('click', handleUstadInteract);
      stageEl.appendChild(btn);
      this.ustadTalkEl = btn;
      return btn;
    }

    canTalkToUstad() {
      return Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingKompleks &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.ustadSprite &&
          this.ustadSprite.visible &&
          !(this.ustadBubbleTimer > 0 && this.ustadBubbleText),
      );
    }

    isNearUstad() {
      if (!this.player || !this.ustadSprite || !this.inKompleks) return false;
      const dx = Math.abs(this.player.x - this.ustadSprite.x);
      const dy = Math.abs(this.playerGroundY - this.ustadSprite.y);
      return dx <= C.KOMPLEKS_USTAD_TALK_MAX_DX && dy <= C.KOMPLEKS_USTAD_TALK_MAX_DY;
    }

    tryOpenUstadDialogue() {
      if (!this.canTalkToUstad() || !this.isNearUstad()) return false;
      return this.openUstadDialogue();
    }

    openUstadDialogue() {
      if (!this.canTalkToUstad() || !PG.dialogue || !PG.dialogue.USTAD_DIALOGUE_LINES) return false;
      this.facing = this.ustadSprite.x >= this.player.x ? 1 : -1;
      this.ustadSprite.setFlipX(this.player.x > this.ustadSprite.x);
      this.setUstadIdlePose();
      this.stopPlayerMotionAndActions();
      if (this.ustadTalkEl) {
        this.ustadTalkEl.hidden = true;
      }
      this.hideUstadBubble(false);
      return PG.dialogue.open(PG.dialogue.USTAD_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          this.ustadDialogueDone = true;
          this.ustadPauseTimer = Math.max(this.ustadPauseTimer || 0, 0.8);
          this.syncUstadTalkIndicator();
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    syncUstadTalkIndicator() {
      if (!this.ustadSprite || !this.inKompleks || !this.ustadSprite.visible) {
        if (this.ustadTalkEl && !this.ustadTalkEl.hidden) {
          this.ustadTalkEl.hidden = true;
        }
        return;
      }
      if (!this.canTalkToUstad() || !this.isNearUstad()) {
        if (this.ustadTalkEl && !this.ustadTalkEl.hidden) {
          this.ustadTalkEl.hidden = true;
        }
        return;
      }
      const el = this.ensureUstadTalkEl();
      if (!el) return;
      const ustadTopY = this.ustadSprite.y - S.USTAD_FRAME_H * S.USTAD_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const screenX = (this.ustadSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (ustadTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 6;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.add('is-near');
      el.classList.toggle('is-done', Boolean(this.ustadDialogueDone));
      el.setAttribute('aria-disabled', 'false');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    ensureUstadBubbleEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.ustadBubbleEl && this.ustadBubbleEl.parentNode === stageEl) {
        return this.ustadBubbleEl;
      }
      const el = document.createElement('div');
      el.className = 'npc-grumble-bubble';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<span class="npc-grumble-bubble__text"></span>' +
        '<svg class="npc-grumble-bubble__tail" viewBox="0 0 18 12" aria-hidden="true">' +
        '<path d="M1 0 Q7 3 9 11 Q11 4 17 0" fill="#f5ebd4" stroke="#241918" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M2.5 0 H15.5" stroke="#f5ebd4" stroke-width="3.5"/>' +
        '</svg>';
      el.hidden = true;
      stageEl.appendChild(el);
      this.ustadBubbleEl = el;
      return el;
    }

    hideUstadBubble(resetProximity = false) {
      this.ustadBubbleTimer = 0;
      this.ustadBubbleText = '';
      this.ustadBubbleSource = '';
      this.ustadBubbleTargetNpc = '';
      if (this.ustadBubbleEl) {
        this.ustadBubbleEl.hidden = true;
        this.ustadBubbleEl.classList.remove('is-fading');
      }
      if (resetProximity) {
        this.ustadBubbleNearNpcs = {};
        this.ustadSoloTalkTimer = 3.0;
      }
    }

    showUstadBubble(text, duration, source = 'npc', targetNpc = '') {
      this.ustadBubbleText = text;
      this.ustadBubbleTimer = duration;
      this.ustadBubbleSource = source;
      this.ustadBubbleTargetNpc = targetNpc;
      if (this.ustadTalkEl && !this.ustadTalkEl.hidden) {
        this.ustadTalkEl.hidden = true;
      }
      const el = this.ensureUstadBubbleEl();
      if (el) {
        const textEl = el.querySelector('.npc-grumble-bubble__text');
        if (textEl) textEl.textContent = text;
        el.classList.remove('is-fading');
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      }
    }

    pickUstadGrumbleLine(npcId) {
      const linesByNpc = {
        bakso: [
          'Malam-malam masih jualan... pantes rezekinya seret, jarang ikut pengajian!',
          'Astaghfirullah, kuah bau begini ngundang jin kelaparan. Besok tutup aja!',
          'Kerja malam melulu, subuhnya pasti bablas itu!',
          'Nanti kalau pancinya bunyi sendiri, baru nangis minta didoain saya!',
          'Begal merajalela tuh gara-gara orang malas dzikir, masih aja mangkal...',
          'Jam sembilan ke atas tuh waktunya di rumah, bukan ngejar dunia terus!',
          'Gerobaknya udah saya taburin garam kemarin, masih aja bandel.',
          'Sok-sokan bilang nyari nafkah... padahal imannya yang kurang tebal.',
          'Lampu terang amat, nyedot makhluk halus dari gang sebelah itu nanti.',
          'Zaman sekarang kebanyakan alasan, disuruh tawakal malah jualan terus.',
        ],
        montir: [
          'Brisik amat sih, Mas! Orang lagi wirid malah ketok-ketok besi!',
          'Zaman dulu jam segini udah di surau, sekarang pada budak dunia semua...',
          'Motor rusak terus tuh bukan karena bautnya, tapi nggak pernah didoain!',
          'Dibilangin lembur malam itu pamali, masih aja ngeyel. Keras kepala!',
          'Astaghfirullah, suara kuncinya kayak panci setan... bisa pelan nggak?!',
          'Harga naik kok ngeluh, kurang sedekah kali. Dikit-dikit nyalahin keadaan.',
          'Awas lho, besi bekas gini disukai jin. Nanti bautnya jalan sendiri!',
          'Ngapain benerin motor mulu, kapan benerin akhlaknya?!',
          'Orang sekarang apa-apa pakai logika, kena musibah baru nyari saya.',
          'Bau oli bikin pening, pantes perumahan ini hawanya makin nggak berkah...',
        ],
        satpam: [
          'Jaga pos kok ngantuk melulu, nanti kemasukan jin penunggu gerbang lho!',
          'Kopi diseruput terus, dzikirnya kapan? Pantes suasana makin rawan!',
          'Satpam zaman sekarang cuma modal senter, imannya tipis!',
          'Kalau ada begal ya bacain doa, bukan melek setengah sadar begitu.',
          'Sudah saya bilang pasang ayat kursi gede di pos, nggak pernah didengerin!',
          'Kerjaannya duduk melulu... generasi sekarang emang manja semua.',
        ],
        udin: [
          'Malam-malam nongkrong makan bakso mulu, Din. Kapan belajar agama benernya?',
          'Heh Udin, mulutmu tuh jangan kebanyakan nyinyir. Dosa itu nggak kenal ampun!',
          'Duduk santai ngomentarin orang terus, padahal pahalamu sendiri belum tentu cukup!',
          'Udin! Kalau nggak paham dalil, mending mingkem. Jangan sok paling kritis!',
          'Pantes rezekimu segitu-segitu aja, Din... suka suudzon sama orang berilmu!',
        ],
        solo: [
          'Untung kampung ini ada saya, kalau nggak... hancur.',
          'Istri satu mah kurang berkah, idealnya tiga.',
          'Saya ini tipe pemimpin, bukan warga biasa.',
          'Aura saya kok makin teduh aja malam ini...',
          'Nanti kalau istri tiga, jadwal giliran saya rapikan.',
          'Orang sini dosanya banyak, saya yang nanggung doanya.',
          'Susah ya jadi orang paling paham agama di komplek.',
          'Kandidat istri kedua enaknya yang penurut...',
          'Kalau saya nggak keliling, pasti banyak yang kesurupan.',
          'Cermin di rumah aja minder lihat kewibawaan saya.',
          'Poligami itu ujian... dan saya siap diuji tiga kali.',
          'Warga sini kurang bersyukur punya sosok kayak saya.',
          'Calon istri ketiga nggak usah pinter debat, penting patuh.',
          'Hadeh, berat banget jadi manusia setengah wali...',
          'Doa saya paling tembus langit, yang lain mah antre.',
          'Cuma saya yang waras di perumahan ini.',
          'Pas nanti punya istri tiga, rumah sebelah pasti iri.',
          'Nggak sombong sih, cuma memang derajat saya beda.',
        ],
      };
      const pool = linesByNpc[npcId] || [
        'Astaghfirullah, malam begini masih rame aja...',
      ];
      if (!this.ustadBubbleBags) this.ustadBubbleBags = {};
      if (!this.ustadBubbleLastIndex) this.ustadBubbleLastIndex = {};
      let bag = this.ustadBubbleBags[npcId];
      if (!Array.isArray(bag) || bag.length === 0) {
        bag = [];
        for (let i = 0; i < pool.length; i += 1) bag.push(i);
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = bag[i];
          bag[i] = bag[j];
          bag[j] = tmp;
        }
        const lastIdx = this.ustadBubbleLastIndex[npcId];
        if (bag.length > 1 && bag[bag.length - 1] === lastIdx) {
          const tmp = bag[0];
          bag[0] = bag[bag.length - 1];
          bag[bag.length - 1] = tmp;
        }
        this.ustadBubbleBags[npcId] = bag;
      }
      const nextIdx = bag.pop();
      this.ustadBubbleLastIndex[npcId] = nextIdx;
      return pool[nextIdx];
    }

    checkUstadNpcPassBy() {
      if (!this.ustadSprite || !this.inKompleks || !this.ustadSprite.visible) return;
      if (!this.ustadBubbleNearNpcs) this.ustadBubbleNearNpcs = {};
      const npcs = [
        { id: 'bakso', sprite: this.vendorSprite },
        { id: 'udin', sprite: this.baksoCustomerSprite },
        { id: 'montir', sprite: this.bengkelMechanicSprite },
        { id: 'satpam', sprite: this.satpamSprite },
      ];
      const enterDx = 38;
      const exitDx = 64;
      const ustadX = this.ustadSprite.x;
      for (let i = 0; i < npcs.length; i += 1) {
        const npc = npcs[i];
        if (!npc.sprite || !npc.sprite.visible) {
          delete this.ustadBubbleNearNpcs[npc.id];
          continue;
        }
        const dx = Math.abs(ustadX - npc.sprite.x);
        const wasNear = Boolean(this.ustadBubbleNearNpcs[npc.id]);
        if (!wasNear && dx <= enterDx) {
          this.ustadBubbleNearNpcs[npc.id] = true;
          this.ustadPauseTimer = Math.max(this.ustadPauseTimer || 0, 3.6);
          this.ustadNextRandomStopTimer = 4.5 + Math.random() * 5.5;
          this.ustadSoloTalkTimer = 3.0;
          this.ustadSprite.setFlipX(npc.sprite.x >= ustadX);
          this.setUstadIdlePose();
          this.showUstadBubble(this.pickUstadGrumbleLine(npc.id), 6.0, 'npc', npc.id);
          break;
        } else if (wasNear && dx >= exitDx) {
          delete this.ustadBubbleNearNpcs[npc.id];
        }
      }
    }

    syncUstadBubble(dt = 0) {
      if (
        !this.ustadSprite ||
        !this.inKompleks ||
        !this.ustadSprite.visible ||
        !this.isPlaying ||
        this.isPaused ||
        this.isExitingKompleks ||
        (PG.cutscene && PG.cutscene.isActive()) ||
        (PG.dialogue && PG.dialogue.isActive())
      ) {
        if (this.ustadBubbleEl && !this.ustadBubbleEl.hidden) {
          this.ustadBubbleEl.hidden = true;
        }
        return;
      }
      if (this.ustadBubbleTimer <= 0 || !this.ustadBubbleText) {
        if (this.ustadBubbleEl && !this.ustadBubbleEl.hidden) {
          this.ustadBubbleEl.hidden = true;
          this.ustadBubbleEl.classList.remove('is-fading');
        }
        return;
      }
      if (dt > 0) {
        this.ustadBubbleTimer = Math.max(0, this.ustadBubbleTimer - dt);
        if (this.ustadBubbleTimer <= 0) {
          this.hideUstadBubble(false);
          return;
        }
      }
      const el = this.ensureUstadBubbleEl();
      if (!el) return;
      const ustadTopY = this.ustadSprite.y - S.USTAD_FRAME_H * S.USTAD_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const talkExtraY = this.ustadTalkEl && !this.ustadTalkEl.hidden ? 34 : 0;
      const screenX = (this.ustadSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (ustadTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 10 - talkExtraY;
      if (screenX < -140 || screenX > safeW + 140) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.toggle('is-fading', this.ustadBubbleTimer <= 0.35);
      if (el.hidden) {
        el.hidden = false;
      }
    }

    updateUstadWalk(dt = 0) {
      if (!this.ustadSprite || !this.inKompleks || !this.ustadSprite.visible) {
        if (this.ustadTalkEl && !this.ustadTalkEl.hidden) this.ustadTalkEl.hidden = true;
        this.hideUstadBubble(false);
        return;
      }
      this.syncUstadTalkIndicator();
      if (PG.dialogue && PG.dialogue.isActive()) {
        this.setUstadIdlePose();
        this.syncUstadBubble(0);
        return;
      }
      const safeDt = Math.min(Math.max(dt || 0, 0), 0.1);
      if (safeDt <= 0) {
        this.syncUstadBubble(0);
        return;
      }

      if (this.ustadPauseTimer > 0) {
        this.ustadPauseTimer = Math.max(0, this.ustadPauseTimer - safeDt);
        this.setUstadIdlePose();
        if (this.ustadBubbleTimer <= 0) {
          this.ustadSoloTalkTimer = (Number.isFinite(this.ustadSoloTalkTimer)
            ? this.ustadSoloTalkTimer
            : 3.0) - safeDt;
          if (this.ustadSoloTalkTimer <= 0) {
            this.ustadSoloTalkTimer = 3.0;
            this.showUstadBubble(this.pickUstadGrumbleLine('solo'), 2.8, 'solo');
          }
        }
        this.syncUstadBubble(safeDt);
        return;
      }

      const curX = this.ustadSprite.x;
      const curY = this.ustadSprite.y;

      // Tetap berjalan; bila jalur ditutupi player, menghindar lewat sisi jalan lain
      const minLaneY = C.KOMPLEKS_MIN_Y + 3;
      const maxLaneY = C.KOMPLEKS_MAX_Y - 3;
      const homeY = C.KOMPLEKS_USTAD_Y;
      const clearDy = 13;
      let targetY = homeY;
      let sidesteppingClose = false;

      if (this.player) {
        const dxAhead = (this.player.x - curX) * this.ustadDir;
        const playerY = this.playerGroundY;
        const playerBlocksHome = Math.abs(playerY - homeY) < clearDy;
        const playerInWindow = dxAhead > -18 && dxAhead < 48;
        if (playerInWindow && playerBlocksHome) {
          const laneUp = Math.max(minLaneY, playerY - clearDy);
          const laneDown = Math.min(maxLaneY, playerY + clearDy);
          const upClear = playerY - laneUp;
          const downClear = laneDown - playerY;
          const upOk = upClear >= 10.5;
          const downOk = downClear >= 10.5;

          let side = this.ustadDodgeSide;
          if (side === -1 && !upOk && downOk) side = 1;
          else if (side === 1 && !downOk && upOk) side = -1;
          else if (side === 0) {
            if (upOk && !downOk) side = -1;
            else if (downOk && !upOk) side = 1;
            else side = playerY - minLaneY > maxLaneY - playerY ? -1 : 1;
          }
          this.ustadDodgeSide = side;
          targetY = side === -1 ? laneUp : laneDown;

          if (dxAhead > 0 && dxAhead < 22 && Math.abs(playerY - curY) < 10.5) {
            sidesteppingClose = true;
          }
        } else {
          this.ustadDodgeSide = 0;
        }
      } else {
        this.ustadDodgeSide = 0;
      }

      const xSpeed = C.KOMPLEKS_USTAD_SPEED * (sidesteppingClose ? 0.55 : 1);
      const ySpeed = C.KOMPLEKS_USTAD_SPEED * (sidesteppingClose ? 1.35 : 0.95);
      const rawNextX = curX + this.ustadDir * xSpeed * safeDt;
      const dyToTarget = targetY - curY;
      const maxStepY = ySpeed * safeDt;
      const rawNextY =
        Math.abs(dyToTarget) <= maxStepY
          ? targetY
          : curY + Math.sign(dyToTarget) * maxStepY;

      let nextX = rawNextX;
      let nextY = rawNextY;
      if (this.resolveCharacterCollision) {
        const resolved = this.resolveCharacterCollision(
          rawNextX,
          rawNextY,
          8,
          4.5,
          'pak-ustad',
          this.ustadDir,
        );
        nextX = resolved.x;
        nextY = Phaser.Math.Clamp(resolved.y, C.KOMPLEKS_MIN_Y, C.KOMPLEKS_MAX_Y);
      }

      if (nextX <= C.KOMPLEKS_USTAD_MIN_X) {
        this.ustadSprite.setPosition(C.KOMPLEKS_USTAD_MIN_X, nextY);
        this.ustadDir = 1;
        this.ustadDodgeSide = 0;
        this.ustadSprite.setFlipX(true);
        this.ustadPauseTimer = 2.5;
        this.setUstadIdlePose();
        const depthOffsetTurn = (nextY - C.ROAD_MIN_Y) * 0.01;
        this.ustadSprite.setDepth(4 + depthOffsetTurn);
        if (this.ustadShadow) {
          this.ustadShadow.setPosition(this.ustadSprite.x, nextY + 0.5);
          this.ustadShadow.setDepth(3 + depthOffsetTurn);
        }
        this.syncUstadBubble(safeDt);
        return;
      } else if (nextX >= C.KOMPLEKS_USTAD_MAX_X) {
        this.ustadSprite.setPosition(C.KOMPLEKS_USTAD_MAX_X, nextY);
        this.ustadDir = -1;
        this.ustadDodgeSide = 0;
        this.ustadSprite.setFlipX(false);
        this.ustadPauseTimer = 3.0;
        this.setUstadIdlePose();
        const depthOffsetTurn = (nextY - C.ROAD_MIN_Y) * 0.01;
        this.ustadSprite.setDepth(4 + depthOffsetTurn);
        if (this.ustadShadow) {
          this.ustadShadow.setPosition(this.ustadSprite.x, nextY + 0.5);
          this.ustadShadow.setDepth(3 + depthOffsetTurn);
        }
        this.syncUstadBubble(safeDt);
        return;
      } else {
        this.ustadSprite.setPosition(nextX, nextY);
      }

      this.checkUstadNpcPassBy();
      if (this.ustadPauseTimer > 0) {
        const depthOffsetPause = (nextY - C.ROAD_MIN_Y) * 0.01;
        this.ustadSprite.setDepth(4 + depthOffsetPause);
        if (this.ustadShadow) {
          this.ustadShadow.setPosition(this.ustadSprite.x, nextY + 0.5);
          this.ustadShadow.setDepth(3 + depthOffsetPause);
        }
        this.syncUstadBubble(safeDt);
        return;
      }
      this.ustadSprite.setFlipX(this.ustadDir === 1);
      this.ustadNextRandomStopTimer = (Number.isFinite(this.ustadNextRandomStopTimer)
        ? this.ustadNextRandomStopTimer
        : 4.5 + Math.random() * 5.0) - safeDt;
      if (this.ustadNextRandomStopTimer <= 0) {
        this.ustadPauseTimer = 4.0 + Math.random() * 4.0;
        this.ustadNextRandomStopTimer = 4.5 + Math.random() * 5.5;
        this.setUstadIdlePose();
        this.syncUstadBubble(safeDt);
        return;
      }
      if (this.ustadBubbleTimer <= 0) {
        this.ustadSoloTalkTimer = (Number.isFinite(this.ustadSoloTalkTimer)
          ? this.ustadSoloTalkTimer
          : 3.0) - safeDt;
        if (this.ustadSoloTalkTimer <= 0) {
          this.ustadSoloTalkTimer = 3.0;
          this.showUstadBubble(this.pickUstadGrumbleLine('solo'), 2.8, 'solo');
        }
      }
      this.syncUstadBubble(safeDt);

      const depthOffset = (nextY - C.ROAD_MIN_Y) * 0.01;
      this.ustadSprite.setDepth(4 + depthOffset);
      if (this.ustadShadow) {
        this.ustadShadow.setPosition(this.ustadSprite.x, nextY + 0.5);
        this.ustadShadow.setDepth(3 + depthOffset);
      }

      const frameCount = S.USTAD_FRAME_COUNT || 8;
      this.ustadSprite.setScale(S.USTAD_SCALE_X, S.USTAD_SCALE);
      this.ustadWalkPos = (this.ustadWalkPos + safeDt * 7.5) % frameCount;
      const nextFrame = Math.floor(this.ustadWalkPos) % frameCount;
      if (this.ustadSprite.texture.key !== 'ustad_sheet') {
        this.ustadSprite.setTexture('ustad_sheet', nextFrame);
        this.ustadWalkFrame = nextFrame;
      } else if (nextFrame !== this.ustadWalkFrame) {
        this.ustadWalkFrame = nextFrame;
        this.ustadSprite.setFrame(nextFrame);
      }
    }

    setUstadIdlePose() {
      if (!this.ustadSprite) return;
      if (this.textures.exists('ustad_idle')) {
        if (this.ustadSprite.texture.key !== 'ustad_idle') {
          this.ustadSprite.setTexture('ustad_idle');
        }
      } else if (this.ustadWalkFrame !== 2) {
        this.ustadWalkFrame = 2;
        this.ustadSprite.setFrame(2);
      }
      // Adaptasi efek bernafas tukang bakso (--breath)
      const timeSec = this.time ? this.time.now * 0.001 : 0;
      const raw = Math.sin(timeSec * 3.3 + 1.5) * 0.5 + 0.5;
      const breath = Math.pow(raw, 1.6);
      this.ustadSprite.setScale(
        S.USTAD_SCALE_X * (1 - breath * 0.006),
        S.USTAD_SCALE * (1 + breath * 0.022),
      );
    }

    ensureSatpamTalkEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.satpamTalkEl && this.satpamTalkEl.parentNode === stageEl) {
        return this.satpamTalkEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan satpam Pos Ronda');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      const handleSatpamInteract = (event) => {
        if (!this.canTalkToSatpam() || !this.isSatpamInStandRange()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openSatpamDialogue();
      };
      btn.addEventListener('pointerdown', handleSatpamInteract);
      btn.addEventListener('click', handleSatpamInteract);
      stageEl.appendChild(btn);
      this.satpamTalkEl = btn;
      return btn;
    }

    canTalkToSatpam() {
      return Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingKompleks &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.satpamSprite &&
          this.satpamSprite.visible,
      );
    }

    tryOpenSatpamDialogue() {
      if (!this.canTalkToSatpam() || !this.isSatpamInStandRange()) return false;
      return this.openSatpamDialogue();
    }

    openSatpamDialogue() {
      if (!this.canTalkToSatpam() || !PG.dialogue || !PG.dialogue.SATPAM_DIALOGUE_LINES) return false;
      this.facing = this.satpamSprite.x >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      if (this.satpamTalkEl) {
        this.satpamTalkEl.hidden = true;
      }
      return PG.dialogue.open(PG.dialogue.SATPAM_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          this.satpamDialogueDone = true;
          this.syncSatpamProximity(0);
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    isSatpamInStandRange() {
      if (!this.player || !this.satpamSprite || !this.inKompleks) return false;
      const enterDx = C.KOMPLEKS_SATPAM_STAND_MAX_DX;
      const enterDy = C.KOMPLEKS_SATPAM_STAND_MAX_DY;
      const dx = Math.abs(this.player.x - this.satpamSprite.x);
      const dy = Math.abs(this.playerGroundY - this.satpamSprite.y);
      return (
        dx <= (this.satpamStanding ? enterDx + 6 : enterDx) &&
        dy <= (this.satpamStanding ? enterDy + 4 : enterDy)
      );
    }

    syncSatpamProximity(dt = 0) {
      if (!this.satpamSprite || !this.inKompleks || !this.satpamSprite.visible) return;
      const isNear = this.isSatpamInStandRange();
      this.satpamStanding = isNear;
      const safeDt = !this.isPaused && Number.isFinite(dt) ? Math.max(0, dt) : 0;
      const target = isNear ? 0 : 7;
      if (isNear && this.satpamYawning) {
        this.satpamYawning = false;
        this.satpamYawnPos = 0;
        this.satpamYawnFrame = 0;
        this.satpamYawnTimer = 0;
        this.satpamAnimPos = 7;
        this.satpamAnimFrame = 7;
        if (this.satpamSprite.texture.key !== 'satpam_sheet') {
          this.satpamSprite.setTexture('satpam_sheet', 7);
        }
      }
      if (this.satpamAnimPos !== target && safeDt > 0) {
        this.satpamYawnTimer = 0;
        const step = safeDt * 16;
        this.satpamAnimPos = isNear
          ? Math.max(0, this.satpamAnimPos - step)
          : Math.min(7, this.satpamAnimPos + step);
      }
      const nextFrame = Math.round(this.satpamAnimPos);
      if (nextFrame !== this.satpamAnimFrame) {
        this.satpamAnimFrame = nextFrame;
        if (this.satpamSprite.texture.key !== 'satpam_sheet') {
          this.satpamSprite.setTexture('satpam_sheet', nextFrame);
        } else {
          this.satpamSprite.setFrame(nextFrame);
        }
      }
      // Animasi menguap setiap 6 detik sekali ketika satpam duduk penuh
      if (
        !isNear &&
        this.satpamAnimPos === 7 &&
        this.satpamAnimFrame === 7 &&
        safeDt > 0 &&
        this.textures.exists('satpam_yawn_sheet')
      ) {
        if (!this.satpamYawning) {
          this.satpamYawnTimer += safeDt;
          if (this.satpamYawnTimer >= 6) {
            this.satpamYawnTimer = 0;
            this.satpamYawning = true;
            this.satpamYawnPos = 0;
            this.satpamYawnFrame = 0;
            this.satpamSprite.setTexture('satpam_yawn_sheet', 0);
          }
        } else {
          // Durasi per frame (detik): tahan sedikit lebih lama di frame 3-4 (mulut terbuka & tangan di atas)
          const yawnFrameDurations = [1 / 6, 1 / 6, 1 / 6, 0.36, 0.42, 1 / 6, 1 / 6, 1 / 6];
          this.satpamYawnPos += safeDt;
          let acc = 0;
          let nextYawnFrame = -1;
          for (let i = 0; i < yawnFrameDurations.length; i += 1) {
            acc += yawnFrameDurations[i];
            if (this.satpamYawnPos < acc) {
              nextYawnFrame = i;
              break;
            }
          }
          if (nextYawnFrame === -1) {
            this.satpamYawning = false;
            this.satpamYawnPos = 0;
            this.satpamYawnFrame = 0;
            this.satpamYawnTimer = 0;
            this.satpamSprite.setTexture('satpam_sheet', 7);
          } else if (nextYawnFrame !== this.satpamYawnFrame) {
            this.satpamYawnFrame = nextYawnFrame;
            this.satpamSprite.setFrame(nextYawnFrame);
          }
        }
      } else if (isNear) {
        this.satpamYawnTimer = 0;
      }
      const timeSec = this.time ? this.time.now * 0.001 : 0;
      const raw = Math.sin(timeSec * 3.0 + 2.4) * 0.5 + 0.5;
      const breath = Math.pow(raw, 1.6);
      this.satpamSprite.setScale(
        S.SATPAM_SCALE * (1 - breath * 0.006),
        S.SATPAM_SCALE * (1 + breath * 0.022),
      );
      const canShowTalk = this.canTalkToSatpam() && isNear;
      if (!canShowTalk) {
        if (this.satpamTalkEl && !this.satpamTalkEl.hidden) {
          this.satpamTalkEl.hidden = true;
        }
        return;
      }
      const el = this.ensureSatpamTalkEl();
      if (!el) return;
      const satpamTopY = this.satpamSprite.y - S.SATPAM_FRAME_H * S.SATPAM_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const screenX = (this.satpamSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (satpamTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 8;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.add('is-near');
      el.classList.toggle('is-done', Boolean(this.satpamDialogueDone));
      el.setAttribute('aria-disabled', 'false');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    syncBengkelMechanicVisibility() {
      const show = Boolean(this.inKompleks);
      if (this.bengkelMechanicSprite) {
        this.bengkelMechanicSprite.setVisible(show);
        if (!show) {
          this.bengkelMechanicSprite.setFrame(0);
        }
      }
      if (this.bengkelMechanicShadow) this.bengkelMechanicShadow.setVisible(show);
      if (!show) {
        this.bengkelMechanicAnimPos = 0;
        this.bengkelMechanicAnimFrame = 0;
        if (this.bengkelMechanicTalkEl) this.bengkelMechanicTalkEl.hidden = true;
      }
    }

    ensureMontirTalkEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.bengkelMechanicTalkEl && this.bengkelMechanicTalkEl.parentNode === stageEl) {
        return this.bengkelMechanicTalkEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan montir bengkel');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      const handleMontirInteract = (event) => {
        if (!this.canTalkToMontir() || !this.isNearMontir()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openMontirDialogue();
      };
      btn.addEventListener('pointerdown', handleMontirInteract);
      btn.addEventListener('click', handleMontirInteract);
      stageEl.appendChild(btn);
      this.bengkelMechanicTalkEl = btn;
      return btn;
    }

    canTalkToMontir() {
      return Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingKompleks &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.bengkelMechanicSprite &&
          this.bengkelMechanicSprite.visible,
      );
    }

    isNearMontir() {
      if (!this.player || !this.bengkelMechanicSprite || !this.inKompleks) return false;
      const dx = Math.abs(this.player.x - this.bengkelMechanicSprite.x);
      const dy = Math.abs(this.playerGroundY - this.bengkelMechanicSprite.y);
      return dx <= C.KOMPLEKS_BENGKEL_TALK_MAX_DX && dy <= C.KOMPLEKS_BENGKEL_TALK_MAX_DY;
    }

    tryOpenMontirDialogue() {
      if (!this.canTalkToMontir() || !this.isNearMontir()) return false;
      return this.openMontirDialogue();
    }

    openMontirDialogue() {
      if (!this.canTalkToMontir() || !PG.dialogue || !PG.dialogue.MONTIR_DIALOGUE_LINES) return false;
      this.facing = this.bengkelMechanicSprite.x + 12 >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      if (this.bengkelMechanicTalkEl) {
        this.bengkelMechanicTalkEl.hidden = true;
      }
      return PG.dialogue.open(PG.dialogue.MONTIR_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          this.bengkelMechanicDialogueDone = true;
          this.syncBengkelMechanicTalkIndicator();
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    syncBengkelMechanicTalkIndicator() {
      if (!this.bengkelMechanicSprite || !this.inKompleks || !this.bengkelMechanicSprite.visible) {
        if (this.bengkelMechanicTalkEl && !this.bengkelMechanicTalkEl.hidden) {
          this.bengkelMechanicTalkEl.hidden = true;
        }
        return;
      }
      const canShow = this.canTalkToMontir() && this.isNearMontir();
      if (!canShow) {
        if (this.bengkelMechanicTalkEl && !this.bengkelMechanicTalkEl.hidden) {
          this.bengkelMechanicTalkEl.hidden = true;
        }
        return;
      }
      const el = this.ensureMontirTalkEl();
      if (!el) return;
      const headOffsetX = 38 * S.BENGKEL_MECHANIC_SCALE;
      const montirTopY = this.bengkelMechanicSprite.y - S.BENGKEL_MECHANIC_FRAME_H * S.BENGKEL_MECHANIC_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const screenX = (this.bengkelMechanicSprite.x + headOffsetX - camX) * zoom + safeW * 0.5;
      const screenY = (montirTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 6;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.add('is-near');
      el.classList.toggle('is-done', Boolean(this.bengkelMechanicDialogueDone));
      el.setAttribute('aria-disabled', 'false');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    syncBengkelMechanicAnim(dt = 0) {
      if (!this.bengkelMechanicSprite || !this.inKompleks || !this.bengkelMechanicSprite.visible) {
        return;
      }
      this.syncBengkelMechanicTalkIndicator();
      const safeDt = !this.isPaused && Number.isFinite(dt) ? Math.max(0, dt) : 0;
      if (safeDt <= 0) return;
      // Koreografi multi-beat [frame, durasiDetik] memakai 24 frame yang selaras
      // (transisi halus + ease-in/ease-out, tanpa teleportasi pose/tangan)
      const seq = [
        // Beat 1: mengamati baut & pegangan santai (napas/mikro-gerak)
        [0, 0.28], [4, 0.19], [15, 0.24], [4, 0.19], [0, 0.26],
        // Beat 2: condong ke depan, angkat kunci pas bertahap, putar posisi, lalu turunkan kembali
        [16, 0.10], [20, 0.09], [2, 0.10], [17, 0.09], [5, 0.09], [18, 0.09], [6, 0.20],
        [18, 0.09], [5, 0.09], [17, 0.09], [2, 0.10], [20, 0.09], [16, 0.10], [0, 0.24],
        // Beat 3: condong lebih dalam & mengencangkan baut yang seret (ping-pong halus + tahan di puncak)
        [16, 0.09], [2, 0.09], [19, 0.08], [3, 0.09], [7, 0.09], [8, 0.09], [9, 0.09], [10, 0.22],
        [9, 0.09], [11, 0.11], [9, 0.09], [8, 0.09], [7, 0.09], [3, 0.09], [19, 0.08], [2, 0.09], [16, 0.09], [0, 0.26],
        // Beat 4: jeda lelah, angkat tangan kanan bertahap usap keringat di dahi, lalu turunkan kembali
        [4, 0.18], [15, 0.20],
        [21, 0.12], [13, 0.15], [22, 0.13], [14, 0.30], [22, 0.12], [23, 0.13],
        [15, 0.22], [4, 0.18], [0, 0.28],
      ];
      let totalDuration = 0;
      for (let i = 0; i < seq.length; i += 1) {
        totalDuration += seq[i][1];
      }
      this.bengkelMechanicAnimPos = (this.bengkelMechanicAnimPos + safeDt) % totalDuration;
      let acc = 0;
      let nextFrame = seq[0][0];
      for (let i = 0; i < seq.length; i += 1) {
        acc += seq[i][1];
        if (this.bengkelMechanicAnimPos < acc) {
          nextFrame = seq[i][0];
          break;
        }
      }
      if (nextFrame !== this.bengkelMechanicAnimFrame) {
        this.bengkelMechanicAnimFrame = nextFrame;
        this.bengkelMechanicSprite.setFrame(nextFrame);
      }
    }

    ensureVendorTalkEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.vendorTalkEl && this.vendorTalkEl.parentNode === stageEl) {
        return this.vendorTalkEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan penjaga gerobak');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      const handleVendorInteract = (event) => {
        if (!this.canTalkToVendor() || !this.isVendorInTalkRange()) return;
        event.preventDefault();
        event.stopPropagation();
        this.openVendorDialogue();
      };
      btn.addEventListener('pointerdown', handleVendorInteract);
      btn.addEventListener('click', handleVendorInteract);
      stageEl.appendChild(btn);
      this.vendorTalkEl = btn;
      return btn;
    }

    canTalkToVendor() {
      return Boolean(
        this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingKompleks &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.vendorSprite &&
          this.vendorSprite.visible,
      );
    }

    isNearVendor(maxDx = C.KOMPLEKS_VENDOR_TALK_MAX_DX, maxDy = C.KOMPLEKS_VENDOR_TALK_MAX_DY) {
      if (!this.player || !this.vendorSprite || !this.inKompleks) return false;
      const dx = Math.abs(this.player.x - this.vendorSprite.x);
      const dy = Math.abs(this.playerGroundY - this.vendorSprite.y);
      return dx <= maxDx && dy <= maxDy;
    }

    isVendorInTalkRange() {
      const enterDx = C.KOMPLEKS_VENDOR_TALK_MAX_DX;
      const enterDy = C.KOMPLEKS_VENDOR_TALK_MAX_DY;
      return this.isNearVendor(
        this.vendorGreeted ? enterDx + 4 : enterDx,
        this.vendorGreeted ? enterDy + 3 : enterDy,
      );
    }

    tryOpenVendorDialogue() {
      if (!this.canTalkToVendor() || !this.isVendorInTalkRange()) return false;
      return this.openVendorDialogue();
    }

    openVendorDialogue() {
      if (!this.canTalkToVendor() || !PG.dialogue || !PG.dialogue.BAKSO_DIALOGUE_LINES) return false;
      this.facing = this.vendorSprite.x >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      if (this.vendorTalkEl) {
        this.vendorTalkEl.hidden = true;
      }
      return PG.dialogue.open(PG.dialogue.BAKSO_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          this.vendorDialogueDone = true;
          this.syncVendorTalkIndicator(0);
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    syncVendorTalkIndicator(dt = 0) {
      const canShow = this.canTalkToVendor();
      const isNear = canShow && this.isVendorInTalkRange();
      this.vendorGreeted = isNear;
      if (this.vendorSprite) {
        if (this.vendorSprite.anims && this.vendorSprite.anims.isPlaying) {
          this.vendorSprite.anims.stop();
        }
        const safeDt = Math.max(0, Number.isFinite(dt) ? dt : 0);
        const target = isNear ? 9 : 0;
        if (this.vendorAnimPos !== target && safeDt > 0) {
          const step = safeDt * 16;
          this.vendorAnimPos = isNear
            ? Math.min(9, this.vendorAnimPos + step)
            : Math.max(0, this.vendorAnimPos - step);
        }
        const nextFrame = Math.round(this.vendorAnimPos);
        if (nextFrame !== this.vendorAnimFrame) {
          this.vendorAnimFrame = nextFrame;
          this.vendorSprite.setFrame(nextFrame);
        }
        if (this.vendorSprite.visible) {
          const timeSec = this.time ? this.time.now * 0.001 : 0;
          const raw = Math.sin(timeSec * 3.3 + 0.7) * 0.5 + 0.5;
          const breath = Math.pow(raw, 1.6);
          this.vendorSprite.setScale(
            S.GEROBAK_VENDOR_SCALE * (1 - breath * 0.006),
            S.GEROBAK_VENDOR_SCALE * (1 + breath * 0.022),
          );
        }
      }
      if (!isNear) {
        if (this.vendorTalkEl && !this.vendorTalkEl.hidden) {
          this.vendorTalkEl.hidden = true;
        }
        return;
      }
      const el = this.ensureVendorTalkEl();
      if (!el || !this.vendorSprite) return;
      const vendorTopY = this.vendorSprite.y - S.GEROBAK_VENDOR_FRAME_H * S.GEROBAK_VENDOR_SCALE;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.KOMPLEKS_WORLD_W * 0.5;
      const screenX = (this.vendorSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (vendorTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 8;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      el.classList.add('is-near');
      el.classList.toggle('is-done', Boolean(this.vendorDialogueDone));
      el.setAttribute('aria-disabled', 'false');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    exitBedroomToKompleks() {
      if (!this.inBedroom || this.isExitingBedroom) return;
      this.isExitingBedroom = true;
      this.isDrinking = false;
      this.drinkAnimTimer = 0;
      this.isMaskEquipAnim = false;
      this.maskEquipAnimTimer = 0;
      this.maskEquipAnimElapsed = 0;
      this.maskEquipAnimDuration = 0;
      this.maskEquipAnimMode = 'equip';
      this.isHumanThrowing = false;
      this.humanAirThrowActive = false;
      this.humanAirThrowFacing = 0;
      this.humanThrowTimer = 0;
      this.humanThrowElapsed = 0;
      this.humanThrowDuration = 0.338;
      this.pendingHumanTeleportThrow = null;
      this.isHumanPickingUp = false;
      this.humanPickupTimer = 0;
      this.humanPickupDuration = 8 / 18;
      this.pendingHumanPickup = null;
      this.humanPickupAlign = null;
      this.humanFallActive = false;
      this.humanFallPeakZ = 0;
      this.humanFallLandingTimer = 0;
      this.humanFallLandingElapsed = 0;
      if (this.humanDrinkSprite) {
        this.humanDrinkSprite.anims.stop();
        this.humanDrinkSprite.setFrame(0);
      }
      if (this.bedroomDoorEl) this.bedroomDoorEl.hidden = true;
      if (this.bedroomGalonEl) this.bedroomGalonEl.hidden = true;
      if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
      if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);
      if (this.bedroomRadioEl) this.bedroomRadioEl.hidden = true;
      if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
      if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
      this.stopPlayerMotionAndActions();
      if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('door');
      const fade = this.ensureBedroomFadeEl();
      if (fade) fade.classList.add('is-active');
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inBedroom = false;
        this.inKompleks = true;
        this.isExitingBedroom = false;
        this.bedroomIntroPlayed = true;
        this.bedroomIntroTimer = 0;
        this.playerGroundY = C.KOMPLEKS_START_Y;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = 1;
        this.player.setPosition(C.KOMPLEKS_START_X, this.playerGroundY);
        this.player.setVelocity(0, 0);
        this.playerStartX = this.player.x;
        this.setCityEntitiesVisible(false);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        PG.hud.syncHud();
        if (fade) fade.classList.remove('is-active');
        if (this.showNotice) this.showNotice('Perumahan — Malam Hari');
      }, 400);
    }

    exitKompleksToCity() {
      if (!this.inKompleks || this.isExitingKompleks) return;
      this.isExitingKompleks = true;
      if (this.kompleksHomeEl) this.kompleksHomeEl.hidden = true;
      if (this.kompleksExitEl) this.kompleksExitEl.hidden = true;
      if (this.kompleksLorongEl) this.kompleksLorongEl.hidden = true;
      this.hideKompleksPosterUi();
      this.stopPlayerMotionAndActions();
      const fade = this.ensureBedroomFadeEl();
      if (fade) fade.classList.add('is-active');
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inKompleks = false;
        this.isExitingKompleks = false;
        this.isExitingCity = false;
        if (this.cityReturnEl) this.cityReturnEl.hidden = true;
        appState.location = 'city';
        this.playerGroundY = C.GROUND_Y;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = 1;
        const startCityX = this.worldWidth * 0.5;
        if (this.player.body && this.player.body.reset) {
          this.player.body.reset(startCityX, this.playerGroundY);
        } else {
          this.player.setPosition(startCityX, this.playerGroundY);
        }
        this.player.setVelocity(0, 0);
        this.playerStartX = this.player.x;
        const encounterCommitted = Boolean(
          this.begalCutscenePlayed ||
            this.begalCutscenePending ||
            this.begalCombatActive ||
            this.begalAllDefeated ||
            this.riderDialogueDone ||
            this.riderDialogueAvailable ||
            this.motorcyclePhase === 'departing' ||
            this.motorcyclePhase === 'departed',
        );
        if (!encounterCommitted) {
          this.resetUncommittedMotorcycleEncounter();
        } else {
          this.motorcycleTriggered = true;
        }
        this.setCityEntitiesVisible(true);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        if (this.monsterActive && (!this.monsterSprite || !this.monsterSprite.visible)) {
          this.spawnMonster();
        }
        PG.hud.syncHud();
        if (fade) fade.classList.remove('is-active');
        if (this.showNotice) this.showNotice('Jalan Raya — Malam Hari');
        if (!appState.cityIntroPopupDone) {
          this.openCityIntroPopup();
        } else if (!appState.cityMaskTutorialDone && !appState.wearingMask) {
          this.startCityMaskTutorial();
        }
      }, 400);
    }

    getCityKompleksReturnX() {
      const originX = Number.isFinite(this.playerStartX)
        ? this.playerStartX
        : this.worldWidth * 0.5;
      return originX - 46;
    }

    ensureCityReturnEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.cityReturnEl && this.cityReturnEl.parentNode === stageEl) {
        return this.cityReturnEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt city-kompleks-prompt';
      btn.innerHTML = '<span class="interact-prompt__key">E</span><span class="interact-prompt__label">PERUMAHAN</span><span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearCityReturn()) return;
        event.preventDefault();
        event.stopPropagation();
        this.returnCityToKompleks();
      });
      stageEl.appendChild(btn);
      this.cityReturnEl = btn;
      return btn;
    }

    resetUncommittedMotorcycleEncounter() {
      this.motorcycleTriggered = false;
      this.motorcycleActive = false;
      this.motorcyclePhase = 'idle';
      this.motorcyclePhaseTimer = 0;
      this.motorcycleRideStartX = 0;
      this.motorcycleStopX = 0;
      this.motorcycleWheelPhase = 0;
      this.motorcycleWheelAngle = 0;
      this.motorcycleLastX = 0;
      this.motorcycleSettleTimer = 0;
      this.motorcycleConfrontTimer = 0;
      this.motorcycleUsingStopSheet = false;
      this.motorcycleUsingDepartSheet = false;
      this.motorcycleDepartTimer = 0;
      this.motorcycleDepartStartX = 0;
      this.motorcycleExhaustTimer = 0;
      this.motorcycleExhaustSpeedRatio = 0;
      this.motorcycleExhaustPrevX = null;
      this.motorcycleExhaustPrevY = null;
      if (this.motorcycleSprite) {
        this.motorcycleSprite.anims.stop();
        this.motorcycleSprite.anims.timeScale = 1;
        if (this.textures.exists('motorcycle_sheet')) {
          this.motorcycleSprite.setTexture('motorcycle_sheet', 0);
        }
        this.motorcycleSprite.setOrigin(0.5, 1);
        this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
        this.motorcycleSprite.setRotation(0);
        this.motorcycleSprite.setVisible(false);
      }
      if (this.motorcycleWheelOverlay) {
        this.motorcycleWheelOverlay.clear();
        this.motorcycleWheelOverlay.setVisible(false);
      }
      if (this.motorcycleExhaustEmitter) this.motorcycleExhaustEmitter.killAll();
      if (this.motorcycleShadow) this.motorcycleShadow.setVisible(false);
      if (this.begalSprite) {
        this.begalSprite.anims.stop();
        this.begalSprite.setScale(S.BEGAL_SCALE);
        this.begalSprite.setVisible(false);
      }
      if (this.begalShadow) this.begalShadow.setVisible(false);
      if (this.begalGolokSprite) {
        this.begalGolokSprite.anims.stop();
        this.begalGolokSprite.setScale(S.BEGAL_GOLOK_SCALE);
        this.begalGolokSprite.setVisible(false);
      }
      if (this.begalGolokShadow) this.begalGolokShadow.setVisible(false);
      if (this.begalBatSprite) {
        this.begalBatSprite.anims.stop();
        this.begalBatSprite.setScale(S.BEGAL_BAT_SCALE);
        this.begalBatSprite.setVisible(false);
      }
      if (this.begalBatShadow) this.begalBatShadow.setVisible(false);
      if (this.burningTireSprite) {
        this.burningTireSprite.anims.stop();
        this.burningTireSprite.setVisible(false);
      }
      if (this.tireSmokeEmitter) this.tireSmokeEmitter.stop();
      if (this.tireSmokeWispEmitter) this.tireSmokeWispEmitter.stop();
      if (this.tireEmberEmitter) this.tireEmberEmitter.stop();
      if (this.tireGroundGlow) this.tireGroundGlow.setVisible(false);
      if (this.tireFlameGlow) this.tireFlameGlow.setVisible(false);
      if (this.begalLaughEl) this.begalLaughEl.hidden = true;
      if (this.talkIndicatorEl) this.talkIndicatorEl.hidden = true;
      const staleObjs = [
        this.motorcycleSprite,
        this.motorcycleShadow,
        this.motorcycleWheelOverlay,
        this.begalSprite,
        this.begalShadow,
        this.begalGolokSprite,
        this.begalGolokShadow,
        this.begalBatSprite,
        this.begalBatShadow,
        this.burningTireSprite,
        this.tireGroundGlow,
        this.tireFlameGlow,
      ];
      for (let i = 0; i < staleObjs.length; i += 1) {
        if (staleObjs[i]) staleObjs[i]._hiddenByArea = false;
      }
    }

    canReturnCityToKompleks() {
      const motoFocusLocked =
        this.motorcycleActive &&
        (this.motorcyclePhase === 'overtaking' ||
          this.motorcyclePhase === 'after-overtake' ||
          this.motorcyclePhase === 'camera-focus-ride' ||
          (this.motorcyclePhase === 'confrontation' && this.motorcycleConfrontTimer > 0));
      return Boolean(
        !this.inBedroom &&
          !this.inKompleks &&
          !this.inLorong &&
          !this.inTrainingArena &&
          appState.location === 'city' &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          !this.isExitingCity &&
          !motoFocusLocked &&
          !this.begalCutscenePending &&
          !this.begalCombatActive &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          !(this.getRiderDialogueLeash && this.getRiderDialogueLeash()),
      );
    }

    isNearCityReturn() {
      if (!this.canReturnCityToKompleks() || !this.player) return false;
      const returnX = this.getCityKompleksReturnX();
      return Math.abs(this.player.x - returnX) <= 28;
    }

    syncCityReturnPrompt() {
      if (!this.canReturnCityToKompleks()) {
        if (this.cityReturnEl && !this.cityReturnEl.hidden) {
          this.cityReturnEl.hidden = true;
        }
        return;
      }
      const el = this.ensureCityReturnEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const returnX = this.getCityKompleksReturnX();
      const screenX = (returnX - camX) * zoom + safeW * 0.5;
      const screenY = (C.KOMPLEKS_EXIT_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      const sx = Math.round(screenX);
      const sy = Math.round(screenY);
      if (el._lastX !== sx) {
        el._lastX = sx;
        el.style.left = `${sx}px`;
      }
      if (el._lastY !== sy) {
        el._lastY = sy;
        el.style.top = `${sy}px`;
      }
      const isNear = this.isNearCityReturn();
      if (el._lastNear !== isNear) {
        el._lastNear = isNear;
        el.classList.toggle('is-near', isNear);
        el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      }
      if (el.hidden) el.hidden = false;
    }

    tryReturnCityToKompleks() {
      if (!this.isNearCityReturn()) return false;
      this.returnCityToKompleks();
      return true;
    }

    returnCityToKompleks() {
      if (!this.canReturnCityToKompleks()) return;
      this.isExitingCity = true;
      if (this.cityReturnEl) this.cityReturnEl.hidden = true;
      if (this.closeCityIntroPopup) this.closeCityIntroPopup(true);
      if (this.closeBegalTutorialDonePopup) this.closeBegalTutorialDonePopup();
      this.begalTutorialDonePopupTimer = 0;
      if (this.stopCityMaskTutorial) this.stopCityMaskTutorial();
      if (this.stopBegalCombatTutorial) this.stopBegalCombatTutorial();
      this.stopPlayerMotionAndActions();
      const fade = this.ensureBedroomFadeEl();
      if (fade) fade.classList.add('is-active');
      window.setTimeout(() => {
        if (!this.sys || !this.sys.isActive()) return;
        this.inKompleks = true;
        this.isExitingCity = false;
        this.isExitingKompleks = false;
        this.setCityEntitiesVisible(false);
        this.playerGroundY = C.KOMPLEKS_START_Y;
        this.playerJumpZ = 0;
        this.playerJumpVz = 0;
        this.facing = -1;
        this.player.setPosition(C.KOMPLEKS_EXIT_X, this.playerGroundY);
        this.player.setVelocity(0, 0);
        this.syncVendorVisibility();
        this.syncBaksoCustomerVisibility();
        this.syncSatpamVisibility();
        this.syncBengkelMechanicVisibility();
        this.syncUstadVisibility();
        this.syncLocationButtonLabel();
        if (this.applyLocation) this.applyLocation();
        this.updateCamera(0, true);
        this.syncActiveFormSprite(0, true, 0);
        PG.hud.syncHud();
        if (fade) fade.classList.remove('is-active');
        if (this.showNotice) this.showNotice('Perumahan — Malam Hari');
      }, 400);
    }

    pauseGame() {
      if (!this.isPlaying || this.isPaused || this.isPlayerDying) return;
      if (PG.cutscene && PG.cutscene.isActive()) return;
      this.isPaused = true;
      if (this.ustadTalkEl) this.ustadTalkEl.hidden = true;
      if (this.ustadBubbleEl) this.ustadBubbleEl.hidden = true;
      if (this.udinBubbleEl) this.udinBubbleEl.hidden = true;
      if (this.trainingSummonEl) this.trainingSummonEl.hidden = true;
      PG.input.clearAllInputs();
      this.pointerShootHeld = false;
      this.physics.world.pause();
      this.anims.pauseAll();
      this.tweens.pauseAll();
      this.syncPauseSaveButton();
      if (PG.hud && PG.hud.syncDevModeButtons) PG.hud.syncDevModeButtons();
      const inArena = Boolean(this.inTrainingArena);
      if (DOM.pauseResumeBtn) DOM.pauseResumeBtn.hidden = inArena;
      if (DOM.pauseTrainingBtn) {
        DOM.pauseTrainingBtn.hidden = false;
        const labelEl = DOM.pauseTrainingBtn.querySelector('span:last-child');
        if (labelEl) {
          labelEl.textContent = inArena ? 'KEMBALI KE CERITA UTAMA' : 'ARENA LATIHAN';
        }
        DOM.pauseTrainingBtn.classList.toggle('menu-btn--primary', inArena);
        DOM.pauseTrainingBtn.classList.toggle('menu-btn--secondary', !inArena);
      }
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = false;
      this.setPauseView('main');
    }

    resumeGame() {
      if (!this.isPaused) return;
      if (PG.devWalkable && PG.devWalkable.isOpen && PG.devWalkable.isOpen()) {
        PG.devWalkable.closeEditor(true);
      }
      this.isPaused = false;
      this.pauseView = 'main';
      this.physics.world.resume();
      this.anims.resumeAll();
      this.tweens.resumeAll();
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
      if (this.syncTrainingSummonPanel) this.syncTrainingSummonPanel();
      const stageEl = document.getElementById('game-stage');
      if (stageEl) stageEl.focus({ preventScroll: true });
    }

    ensureTrainingSummonPanel() {
      const el = document.getElementById('training-summon-panel');
      if (!el) return null;
      this.trainingSummonEl = el;
      if (!el.dataset.bound) {
        el.dataset.bound = '1';
        ['pointerdown', 'mousedown', 'click', 'contextmenu'].forEach((evtName) => {
          el.addEventListener(evtName, (event) => {
            event.stopPropagation();
          });
        });
        el.querySelectorAll('[data-summon]').forEach((btn) => {
          btn.addEventListener('click', (event) => {
            event.stopPropagation();
            btn.blur();
            PG.audio.ensureAudio();
            const kind = btn.getAttribute('data-summon');
            this.setSelectedSummonEnemy(kind);
            this.summonTrainingEnemy(kind);
            const stageEl = document.getElementById('game-stage');
            if (stageEl && stageEl.focus) stageEl.focus({ preventScroll: true });
          });
        });
        el.querySelectorAll('[data-training-action]').forEach((btn) => {
          btn.addEventListener('click', (event) => {
            event.stopPropagation();
            btn.blur();
            PG.audio.ensureAudio();
            const action = btn.getAttribute('data-training-action');
            if (action === 'clear') {
              this.clearTrainingEnemies();
              this.showNotice('Semua musuh dihapus.');
            } else if (action === 'heal') {
              appState.hp = C.PLAYER_MAX_HP;
              appState.knightHp = C.KNIGHT_MAX_HP;
              appState.ammo = C.PISTOL_MAX_AMMO;
              this.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
              this.humanTeleportEmptyCooldown = 0;
              this.humanTeleportChargeTimer = 0;
              this.humanTeleportChargeWaiting = false;
              PG.hud.syncHud();
              this.showNotice('HP, Knight & Skill dipulihkan!');
            }
            const stageEl = document.getElementById('game-stage');
            if (stageEl && stageEl.focus) stageEl.focus({ preventScroll: true });
          });
        });
      }
      return el;
    }

    setSelectedSummonEnemy(kind) {
      const valid = ['monster', 'lorong-monster', 'bat', 'celurit', 'golok'];
      const next = valid.includes(kind) ? kind : '';
      appState.selectedSummonEnemy = next;
      try {
        if (window.localStorage && C.SELECTED_SUMMON_KEY) {
          window.localStorage.setItem(C.SELECTED_SUMMON_KEY, next);
        }
      } catch (_err) {
        // Abaikan jika localStorage tidak tersedia
      }
      this.syncSelectedSummonHighlight();
    }

    syncSelectedSummonHighlight() {
      const el = this.trainingSummonEl || document.getElementById('training-summon-panel');
      if (!el) return;
      const selected = appState.selectedSummonEnemy || '';
      el.querySelectorAll('[data-summon]').forEach((btn) => {
        const isSelected = Boolean(selected && btn.getAttribute('data-summon') === selected);
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });
    }

    syncTrainingSummonPanel() {
      const el = this.ensureTrainingSummonPanel();
      if (!el) return;
      const shouldShow = Boolean(
        this.inTrainingArena &&
          this.isPlaying &&
          !this.isPaused &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      el.hidden = !shouldShow;
      this.syncSelectedSummonHighlight();
    }

    clearTrainingEnemies() {
      this.monsterActive = false;
      this.monsterState = 'death';
      this.monsterHp = 0;
      this.monsterRespawnTimer = 0;
      if (this.monsterSprite) this.monsterSprite.setVisible(false);
      if (this.monsterDarkAura) this.monsterDarkAura.setVisible(false);
      if (this.monsterShadow) this.monsterShadow.setVisible(false);
      if (this.monsterHpBg) this.monsterHpBg.setVisible(false);
      if (this.monsterHpFill) this.monsterHpFill.setVisible(false);
      if (this.resetExtraMonsters) this.resetExtraMonsters();
      if (this.resetExtraLorongMonsters) this.resetExtraLorongMonsters();
      if (this.resetBegalEnemies) this.resetBegalEnemies();
      this.begalCombatActive = false;
      this.lorongMonsterState = 'death';
      this.lorongMonsterHp = 0;
      if (this.lorongMonsterSprite) this.lorongMonsterSprite.setVisible(false);
      if (this.lorongMonsterShadow) this.lorongMonsterShadow.setVisible(false);
      if (this.lorongMonsterAuraGfx) this.lorongMonsterAuraGfx.clear();
      if (this.lorongMonsterEyeGfx) this.lorongMonsterEyeGfx.clear();
      if (this.lorongMonsterRevealGfx) this.lorongMonsterRevealGfx.clear();
      if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
      if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
    }

    summonTrainingEnemy(kind) {
      if (!this.inTrainingArena || !this.isPlaying || this.isPaused) return false;
      let activeCount = this.hasActivePrimaryMonster && this.hasActivePrimaryMonster() ? 1 : 0;
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m.sprite && m.sprite.visible && m.state !== 'death') activeCount += 1;
        }
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death') activeCount += 1;
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e.sprite && e.sprite.visible && e.state !== 'death') activeCount += 1;
        }
      }

      if (kind === 'monster') {
        if (!this.hasActivePrimaryMonster || !this.hasActivePrimaryMonster()) {
          this.monsterActive = true;
          this.spawnMonster(true);
          if (this.monsterSprite && this.monsterSprite.visible) {
            const spawnX = Phaser.Math.Clamp(
              this.monsterSprite.x,
              C.TRAINING_MIN_X + 18,
              C.TRAINING_MAX_X - 18,
            );
            const spawnY = Phaser.Math.Clamp(
              this.monsterSprite.y,
              C.TRAINING_MIN_Y,
              C.TRAINING_MAX_Y,
            );
            this.monsterSprite.setPosition(spawnX, spawnY);
            if (this.monsterShadow) this.monsterShadow.setPosition(spawnX, spawnY + 1);
            if (this.monsterDarkAura) this.monsterDarkAura.setPosition(spawnX, spawnY);
          }
        } else if (this.spawnExtraMonster) {
          this.spawnExtraMonster(activeCount);
        }
        this.showNotice('Monster muncul!');
        return true;
      }

      if (kind === 'lorong-monster') {
        if (!this.lorongMonsterSprite || !this.textures.exists('lorong_monster_walk')) {
          this.showNotice('Sprite Monster Lorong belum siap!');
          return false;
        }
        const primaryActive = Boolean(
          this.lorongMonsterSprite.visible &&
            this.lorongMonsterState !== 'death' &&
            (this.lorongMonsterHp || 0) > 0,
        );
        if (primaryActive) {
          if (this.spawnExtraLorongMonster && this.spawnExtraLorongMonster(activeCount + 1)) {
            this.showNotice('Monster Lorong muncul!');
            return true;
          }
          return false;
        }
        const maxHp = C.LORONG_MONSTER_MAX_HP || 135;
        const spawnRight = (this.player ? this.player.x : C.TRAINING_WORLD_W * 0.5) < C.TRAINING_WORLD_W * 0.52;
        const rawX = spawnRight ? C.TRAINING_MAX_X - 52 : C.TRAINING_MIN_X + 52;
        const rawY = Phaser.Math.Clamp(
          this.playerGroundY + (Math.random() - 0.5) * 14,
          C.TRAINING_MIN_Y,
          C.TRAINING_MAX_Y,
        );
        const resolved = this.resolveCharacterCollision
          ? this.resolveCharacterCollision(rawX, rawY, 10.5, 4.5, 'lorong-monster', spawnRight ? 1 : -1)
          : { x: rawX, y: rawY };
        this.lorongMonsterX = Phaser.Math.Clamp(resolved.x, C.TRAINING_MIN_X + 18, C.TRAINING_MAX_X - 20);
        this.lorongMonsterY = Phaser.Math.Clamp(resolved.y, C.TRAINING_MIN_Y, C.TRAINING_MAX_Y);
        this.lorongMonsterMaxHp = maxHp;
        this.lorongMonsterHp = maxHp;
        this.lorongMonsterState = 'chasing';
        this.lorongMonsterStateTimer = 0;
        this.lorongMonsterAlpha = 1;
        this.lorongMonsterRevealed = true;
        this.lorongMonsterRevealProgress = 1;
        this.lorongMonsterWalkPos = 0;
        this.lorongMonsterWalkFrame = 0;
        this.lorongMonsterAttackFrame = 0;
        this.lorongMonsterAttackTimer = 0;
        this.lorongMonsterAttackCooldown = 0.6;
        this.lorongMonsterAttackHitDealt = false;
        this.lorongMonsterFlashTimer = 0;
        this.lorongMonsterHurtTimer = 0;
        this.lorongMonsterHurtCooldown = 0;
        this.lorongMonsterDeathTimer = 0;
        this.lorongMonsterFacing = (this.player ? this.player.x : C.TRAINING_WORLD_W * 0.5) >= this.lorongMonsterX ? 1 : -1;
        this.lorongMonsterSprite.clearTint();
        this.lorongMonsterSprite.setAngle(0);
        this.lorongMonsterSprite.setAlpha(1);
        this.lorongMonsterSprite.setPosition(this.lorongMonsterX, this.lorongMonsterY);
        this.lorongMonsterSprite.setFlipX(this.lorongMonsterFacing === -1);
        this.lorongMonsterSprite.setVisible(true);
        if (this.lorongMonsterShadow) {
          this.lorongMonsterShadow.setAlpha(0.78);
          this.lorongMonsterShadow.setVisible(true);
        }
        if (this.lorongMonsterAuraGfx) this.lorongMonsterAuraGfx.clear();
        if (this.lorongMonsterEyeGfx) this.lorongMonsterEyeGfx.clear();
        if (this.lorongMonsterRevealGfx) this.lorongMonsterRevealGfx.clear();
        this.lastLorongMonsterHpPct = -1;
        this.lastLorongMonsterHpColor = -1;
        this.showNotice('Monster Lorong muncul!');
        return true;
      }

      if (kind === 'bat' || kind === 'celurit' || kind === 'golok') {
        const begalDefs = this.getBegalTypeDefs();
        if (!begalDefs[kind] || !this.textures.exists(begalDefs[kind].texKey)) {
          this.showNotice('Sprite begal belum siap!');
          return false;
        }
        const spawned = this.spawnSummonedBegal(kind, activeCount);
        if (spawned) {
          const last = this.begalEnemies && this.begalEnemies[this.begalEnemies.length - 1];
          if (last && last.sprite) {
            last.sprite.x = Phaser.Math.Clamp(last.sprite.x, C.TRAINING_MIN_X + 16, C.TRAINING_MAX_X - 16);
            last.sprite.y = Phaser.Math.Clamp(last.sprite.y, C.TRAINING_MIN_Y, C.TRAINING_MAX_Y);
            if (last.shadow) last.shadow.setPosition(last.sprite.x, last.sprite.y + 1);
          }
          const labels = {
            bat: 'Begal Pentungan',
            celurit: 'Begal Celurit',
            golok: 'Begal Golok',
          };
          this.showNotice(`${labels[kind]} muncul!`);
        }
        return Boolean(spawned);
      }
      return false;
    }

    waitForAreaAssetsReady(imgEl) {
      const waitImg = (el) => {
        if (!el) return Promise.resolve();
        const waitLoad =
          el.complete && el.naturalWidth > 0
            ? Promise.resolve()
            : new Promise((resolve) => {
                const done = () => {
                  el.removeEventListener('load', done);
                  el.removeEventListener('error', done);
                  resolve();
                };
                el.addEventListener('load', done, { once: true });
                el.addEventListener('error', done, { once: true });
              });
        return waitLoad.then(() =>
          typeof el.decode === 'function' ? el.decode().catch(() => {}) : Promise.resolve(),
        );
      };
      const waitFonts =
        document.fonts && document.fonts.ready
          ? document.fonts.ready.catch(() => {})
          : Promise.resolve();
      const timeout = new Promise((resolve) => window.setTimeout(resolve, 1600));
      return Promise.race([Promise.all([waitImg(imgEl), waitFonts]), timeout]).then(
        () =>
          new Promise((resolve) => {
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                window.setTimeout(resolve, 90);
              });
            });
          }),
      );
    }

    runAreaBlackTransition({ getTargetImg, onSwap, onRevealed }) {
      const seq = (this._areaFadeSeq = (this._areaFadeSeq || 0) + 1);
      const fade = this.ensureBedroomFadeEl();
      if (fade) {
        fade.classList.remove('is-cinematic', 'is-cinematic-out', 'is-arena-fade-out');
        fade.classList.add('is-arena-fade');
        void fade.offsetWidth;
        fade.classList.add('is-active');
      }
      window.setTimeout(() => {
        if (seq !== this._areaFadeSeq || !this.sys || !this.sys.isActive()) return;
        if (typeof onSwap === 'function') onSwap();
        const targetImg = typeof getTargetImg === 'function' ? getTargetImg() : null;
        this.waitForAreaAssetsReady(targetImg).then(() => {
          if (seq !== this._areaFadeSeq || !this.sys || !this.sys.isActive()) return;
          if (typeof onRevealed === 'function') onRevealed();
          if (fade) {
            fade.classList.add('is-arena-fade-out');
            void fade.offsetWidth;
            fade.classList.remove('is-active');
            window.setTimeout(() => {
              if (seq !== this._areaFadeSeq) return;
              fade.classList.remove('is-arena-fade', 'is-arena-fade-out');
            }, 840);
          }
        });
      }, 410);
    }

    enterTrainingArena() {
      if (this.isExitingTraining) return;
      const fromActiveStory = Boolean(
        this.isPlaying &&
          !this.inTrainingArena &&
          !(DOM.overlayScreen && !DOM.overlayScreen.hidden),
      );
      if (fromActiveStory && !this._trainingPrevWorld) {
        this._trainingPrevWorld = {
          inBedroom: Boolean(this.inBedroom),
          inKompleks: Boolean(this.inKompleks),
          inLorong: Boolean(this.inLorong),
          location: appState.location || 'city',
          x: this.player ? this.player.x : C.BEDROOM_START_X,
          y: Number.isFinite(this.playerGroundY) ? this.playerGroundY : C.BEDROOM_START_Y,
          facing: this.facing || 1,
          cameraX: Number.isFinite(this.cameraX) ? this.cameraX : null,
        };
      }
      this.isExitingTraining = true;
      this.pointerShootHeld = false;
      this.stopPlayerMotionAndActions();
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      this.runAreaBlackTransition({
        getTargetImg: () => this.bgTrainingImgEl,
        onSwap: () => {
          if (!this._trainingPrevState) {
            this._trainingPrevState = {
              pistolUnlocked: Boolean(appState.pistolUnlocked),
              humanTeleportUnlocked: Boolean(appState.humanTeleportUnlocked),
              ammo: appState.ammo,
              hp: appState.hp,
              knightHp: appState.knightHp,
              form: appState.form,
              weapon: appState.weapon,
              knightWeapon: appState.knightWeapon,
              kills: appState.kills,
              humanTeleportCharges: this.humanTeleportCharges,
            };
          }
          if (PG.devWalkable && PG.devWalkable.isOpen && PG.devWalkable.isOpen()) {
            PG.devWalkable.closeEditor(true);
          }
          if (PG.dialogue && PG.dialogue.close) PG.dialogue.close();
          this.bullets.clear(true, true);
          this.casings.clear(true, true);
          this.inBedroom = false;
          this.inKompleks = false;
          this.inLorong = false;
          this.inTrainingArena = true;
          this.isExitingBedroom = false;
          this.isExitingKompleks = false;
          this.isExitingLorong = false;
          this.isExitingCity = false;
          this.isPaused = false;
          this.pauseView = 'main';
          this.isStartingNewGame = false;
          this.isPlayerDying = false;
          this.isPlaying = true;
          this.pointerShootHeld = false;
          this.stopPlayerMotionAndActions();
          this.clearTrainingEnemies();
          if (this.stopHumanTeleportTutorial) this.stopHumanTeleportTutorial();
          if (this.stopHumanMeleeTutorial) this.stopHumanMeleeTutorial();
          if (this.stopCityMaskTutorial) this.stopCityMaskTutorial();
          if (this.stopBegalCombatTutorial) this.stopBegalCombatTutorial();
          if (this.syncHumanTutorialDim) this.syncHumanTutorialDim();
          if (this.hideKosGirlBubble) this.hideKosGirlBubble();
          if (this.hideKompleksPosterUi) this.hideKompleksPosterUi();
          if (this.setCityEntitiesVisible) this.setCityEntitiesVisible(false);
          if (this.syncVendorVisibility) this.syncVendorVisibility();
          if (this.syncBaksoCustomerVisibility) this.syncBaksoCustomerVisibility();
          if (this.syncSatpamVisibility) this.syncSatpamVisibility();
          if (this.syncBengkelMechanicVisibility) this.syncBengkelMechanicVisibility();
          if (this.syncUstadVisibility) this.syncUstadVisibility();
          if (this.syncKosGirlVisibility) this.syncKosGirlVisibility(false);
          if (this.bedroomRadioArrowGfx) this.bedroomRadioArrowGfx.setVisible(false);
          if (this.bedroomRadioGlowGfx) this.bedroomRadioGlowGfx.setVisible(false);
          [
            this.ustadTalkEl,
            this.ustadBubbleEl,
            this.udinBubbleEl,
            this.lorongExitEl,
            this.bedroomDoorEl,
            this.bedroomGalonEl,
            this.bedroomRadioEl,
            this.kompleksHomeEl,
            this.kompleksLorongEl,
            this.kompleksExitEl,
            this.vendorTalkEl,
            this.satpamTalkEl,
            this.bengkelMechanicTalkEl,
            this.cityReturnEl,
          ].forEach((el) => {
            if (el) el.hidden = true;
          });
          if (this.bedroomGalonArrowGfx) this.bedroomGalonArrowGfx.setVisible(false);
          if (this.bedroomGalonGlowGfx) this.bedroomGalonGlowGfx.setVisible(false);

          // Buka semua senjata & skill selama di Arena Latihan
          appState.pistolUnlocked = true;
          appState.humanTeleportUnlocked = true;
          appState.ammo = C.PISTOL_MAX_AMMO;
          appState.hp = C.PLAYER_MAX_HP;
          appState.knightHp = C.KNIGHT_MAX_HP;
          appState.form = 'normal';
          appState.weapon = 'unarmed';
          appState.actionLabel = 'LATIHAN';
          this.humanTeleportCharges = C.HUMAN_TELEPORT_MAX_CHARGES || 7;
          this.humanTeleportEmptyCooldown = 0;
          this.humanTeleportChargeTimer = 0;
          this.humanTeleportChargeWaiting = false;
          this.teleportCooldown = 0;

          const startX = Math.round(C.TRAINING_WORLD_W * 0.34);
          const startY = Math.round((C.TRAINING_MIN_Y + C.TRAINING_MAX_Y) * 0.5);
          this.playerGroundY = startY;
          this.playerJumpZ = 0;
          this.playerJumpVz = 0;
          this.facing = 1;
          if (this.player) {
            this.player.setPosition(startX, startY);
            this.player.setVelocity(0, 0);
          }
          this.cameraX = C.TRAINING_WORLD_W * 0.5;
          if (DOM.overlayScreen) {
            DOM.overlayScreen.classList.remove('is-main-menu', 'is-gameover', 'is-starting');
            DOM.overlayScreen.hidden = true;
          }
          if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
          if (this.applyLocation) this.applyLocation();
          if (this.applyViewportSize) {
            const stageEl = document.getElementById('game-stage');
            const w = stageEl ? stageEl.clientWidth : this.scale.width;
            const h = stageEl ? stageEl.clientHeight : this.scale.height;
            this.applyViewportSize(w, h);
          }
          if (this.updateCamera) this.updateCamera(0, true);
          this.syncActiveFormSprite(0, true, 0);
          this.physics.world.resume();
          this.anims.resumeAll();
          this.tweens.resumeAll();
          this.syncTrainingSummonPanel();
          if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        },
        onRevealed: () => {
          this.isExitingTraining = false;
          this.syncTrainingGatePrompt();
          this.showNotice('Arena Latihan — Semua senjata & skill terbuka!');
          const stageEl = document.getElementById('game-stage');
          if (stageEl && stageEl.focus) stageEl.focus({ preventScroll: true });
        },
      });
    }

    exitTrainingArena(silent = false) {
      if (!this.inTrainingArena && !this._trainingPrevState) return;
      this.clearTrainingEnemies();
      this.inTrainingArena = false;
      if (this._trainingPrevState) {
        const prev = this._trainingPrevState;
        appState.pistolUnlocked = prev.pistolUnlocked;
        appState.humanTeleportUnlocked = prev.humanTeleportUnlocked;
        appState.ammo = prev.ammo;
        appState.hp = prev.hp;
        appState.knightHp = prev.knightHp;
        appState.form = prev.form;
        appState.weapon = prev.weapon;
        appState.knightWeapon = prev.knightWeapon;
        appState.kills = prev.kills;
        if (Number.isFinite(prev.humanTeleportCharges)) {
          this.humanTeleportCharges = prev.humanTeleportCharges;
        }
        this._trainingPrevState = null;
      }
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      this.syncTrainingSummonPanel();
      if (!silent && PG.hud && PG.hud.syncHud) PG.hud.syncHud();
    }

    ensureTrainingGateEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.trainingGateEl && this.trainingGateEl.parentNode === stageEl) {
        return this.trainingGateEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'interact-prompt training-gate-prompt';
      btn.innerHTML =
        '<span class="interact-prompt__key">E</span>' +
        '<span class="interact-prompt__label">KAMAR</span>' +
        '<span class="interact-prompt__arrow" aria-hidden="true">▸</span>';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearTrainingGate()) return;
        event.preventDefault();
        event.stopPropagation();
        this.enterBedroomFromTraining();
      });
      stageEl.appendChild(btn);
      this.trainingGateEl = btn;
      return btn;
    }

    isNearTrainingGate() {
      if (!this.inTrainingArena || !this.player) return false;
      const groundY = Number.isFinite(this.playerGroundY) ? this.playerGroundY : this.player.y;
      return (
        Math.abs(this.player.x - C.TRAINING_GATE_X) <= C.TRAINING_GATE_TRIGGER_DX &&
        groundY <= C.TRAINING_GATE_MAX_Y
      );
    }

    syncTrainingGatePrompt() {
      const canShow = Boolean(
        this.inTrainingArena &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isExitingTraining &&
          !this.isPlayerDying &&
          !(PG.dialogue && PG.dialogue.isActive()),
      );
      if (!canShow) {
        if (this.trainingGateEl && !this.trainingGateEl.hidden) {
          this.trainingGateEl.hidden = true;
        }
        return;
      }
      const el = this.ensureTrainingGateEl();
      if (!el) return;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : C.TRAINING_WORLD_W * 0.5;
      const camY = Number.isFinite(this.cameraY) ? this.cameraY : C.BASE_HEIGHT * 0.5;
      const screenX = (C.TRAINING_GATE_X - camX) * zoom + safeW * 0.5;
      const screenY = (C.TRAINING_GATE_PROMPT_Y - camY) * zoom + safeH * 0.5;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isNearTrainingGate();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      el.hidden = false;
    }

    returnToMainStoryFromTraining() {
      if (!this.inTrainingArena || this.isExitingTraining) return;
      this.isPaused = false;
      this.pauseView = 'main';
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
      if (this.physics && this.physics.world) this.physics.world.resume();
      if (this.anims) this.anims.resumeAll();
      if (this.tweens) this.tweens.resumeAll();

      const prevWorld = this._trainingPrevWorld;
      this._trainingPrevWorld = null;
      if (!prevWorld) {
        if (this.hasSavedGame && this.hasSavedGame() && this.loadSavedGame) {
          this.exitTrainingArena(true);
          this.loadSavedGame();
        } else {
          this.enterBedroomFromTraining();
        }
        return;
      }

      this.isExitingTraining = true;
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      if (this.trainingSummonEl) this.trainingSummonEl.hidden = true;
      this.stopPlayerMotionAndActions();
      this.runAreaBlackTransition({
        getTargetImg: () =>
          prevWorld.inBedroom
            ? this.bgBedroomImgEl
            : prevWorld.inLorong
              ? this.bgLorongImgEl
              : prevWorld.inKompleks
                ? this.bgKompleksImgEl
                : null,
        onSwap: () => {
          this.exitTrainingArena(true);
          this.inTrainingArena = false;
          this.inBedroom = Boolean(prevWorld.inBedroom);
          this.inKompleks = Boolean(prevWorld.inKompleks);
          this.inLorong = Boolean(prevWorld.inLorong);
          appState.location = prevWorld.location || 'city';
          this.isExitingBedroom = false;
          this.isExitingKompleks = false;
          this.isExitingLorong = false;
          this.isExitingCity = false;
          this.isPlaying = true;
          this.isPaused = false;
          this.playerGroundY = Number.isFinite(prevWorld.y) ? prevWorld.y : C.BEDROOM_START_Y;
          this.playerJumpZ = 0;
          this.playerJumpVz = 0;
          this.facing = prevWorld.facing || 1;
          if (this.player) {
            this.player.setPosition(
              Number.isFinite(prevWorld.x) ? prevWorld.x : C.BEDROOM_START_X,
              this.playerGroundY,
            );
            this.player.setVelocity(0, 0);
          }
          if (Number.isFinite(prevWorld.cameraX)) this.cameraX = prevWorld.cameraX;
          const isOutdoorStreet = !this.inBedroom && !this.inKompleks && !this.inLorong;
          if (this.setCityEntitiesVisible) this.setCityEntitiesVisible(isOutdoorStreet);
          if (this.syncVendorVisibility) this.syncVendorVisibility();
          if (this.syncBaksoCustomerVisibility) this.syncBaksoCustomerVisibility();
          if (this.syncSatpamVisibility) this.syncSatpamVisibility();
          if (this.syncBengkelMechanicVisibility) this.syncBengkelMechanicVisibility();
          if (this.syncUstadVisibility) this.syncUstadVisibility();
          if (this.syncKosGirlVisibility) {
            this.syncKosGirlVisibility(Boolean(this.inLorong && !appState.lorongOutroDone));
          }
          if (this.syncLocationButtonLabel) this.syncLocationButtonLabel();
          if (this.applyLocation) this.applyLocation();
          if (this.applyViewportSize) {
            const stageEl = document.getElementById('game-stage');
            const w = stageEl ? stageEl.clientWidth : this.scale.width;
            const h = stageEl ? stageEl.clientHeight : this.scale.height;
            this.applyViewportSize(w, h);
          }
          if (this.updateCamera) this.updateCamera(0, true);
          if (this.syncActiveFormSprite) this.syncActiveFormSprite(0, true, 0);
          if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
        },
        onRevealed: () => {
          this.isExitingTraining = false;
          const notice = prevWorld.inBedroom
            ? 'Rumah — Malam Hari'
            : prevWorld.inKompleks
              ? 'Perumahan — Malam Hari'
              : prevWorld.inLorong
                ? 'Kos Kosan — Malam Hari'
                : prevWorld.location === 'desert'
                  ? 'Gurun Siang'
                  : 'Jalan Raya — Malam Hari';
          if (this.showNotice) this.showNotice(notice);
          const stageEl = document.getElementById('game-stage');
          if (stageEl && stageEl.focus) stageEl.focus({ preventScroll: true });
        },
      });
    }

    tryEnterBedroomFromTraining() {
      if (!this.inTrainingArena || this.isExitingTraining || this.isPlayerDying) return false;
      if (PG.dialogue && PG.dialogue.isActive()) return false;
      if (!this.isNearTrainingGate()) return false;
      this.enterBedroomFromTraining();
      return true;
    }

    enterBedroomFromTraining() {
      if (!this.inTrainingArena || this.isExitingTraining) return;
      this.isExitingTraining = true;
      if (this.trainingGateEl) this.trainingGateEl.hidden = true;
      if (this.trainingSummonEl) this.trainingSummonEl.hidden = true;
      this.stopPlayerMotionAndActions();
      if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('door');
      this.runAreaBlackTransition({
        getTargetImg: () => this.bgBedroomImgEl,
        onSwap: () => {
          this.exitTrainingArena(true);
          this.inTrainingArena = false;
          this.inKompleks = false;
          this.inLorong = false;
          this.inBedroom = true;
          this.isExitingBedroom = false;
          this.bedroomIntroPlayed = true;
          this.bedroomIntroTimer = 0;
          this.isPlaying = true;
          this.isPaused = false;
          this.isDrinking = false;
          this.drinkAnimTimer = 0;
          if (this.humanDrinkSprite) {
            this.humanDrinkSprite.anims.stop();
            this.humanDrinkSprite.setFrame(0);
          }
          this.playerGroundY = C.BEDROOM_START_Y;
          this.playerJumpZ = 0;
          this.playerJumpVz = 0;
          this.facing = -1;
          this.player.setPosition(C.BEDROOM_DOOR_TRIGGER_X, this.playerGroundY);
          this.player.setVelocity(0, 0);
          this.playerStartX = this.player.x;
          this.setCityEntitiesVisible(false);
          this.syncVendorVisibility();
          this.syncBaksoCustomerVisibility();
          this.syncSatpamVisibility();
          this.syncBengkelMechanicVisibility();
          this.syncUstadVisibility();
          this.syncLocationButtonLabel();
          if (this.applyLocation) this.applyLocation();
          if (this.applyViewportSize) {
            const stageEl = document.getElementById('game-stage');
            const w = stageEl ? stageEl.clientWidth : this.scale.width;
            const h = stageEl ? stageEl.clientHeight : this.scale.height;
            this.applyViewportSize(w, h);
          }
          this.updateCamera(0, true);
          this.syncActiveFormSprite(0, true, 0);
          PG.hud.syncHud();
        },
        onRevealed: () => {
          this.isExitingTraining = false;
          if (this.showNotice) this.showNotice('Rumah — Malam Hari');
          const stageEl = document.getElementById('game-stage');
          if (stageEl && stageEl.focus) stageEl.focus({ preventScroll: true });
        },
      });
    }

    returnToMainMenu() {
      this._areaFadeSeq = (this._areaFadeSeq || 0) + 1;
      this.isExitingTraining = false;
      this._trainingPrevWorld = null;
      if (this.bedroomFadeEl) {
        this.bedroomFadeEl.classList.remove('is-active', 'is-cinematic', 'is-cinematic-out', 'is-arena-fade', 'is-arena-fade-out');
      }
      if (this.inTrainingArena) {
        this.exitTrainingArena(true);
      }
      if (PG.devWalkable && PG.devWalkable.isOpen && PG.devWalkable.isOpen()) {
        PG.devWalkable.closeEditor(true);
      }
      if (PG.dialogue && PG.dialogue.close) {
        PG.dialogue.close();
      }
      this.isPaused = false;
      this.pauseView = 'main';
      this.isPlaying = false;
      this.isStartingNewGame = false;
      this.isPlayerDying = false;
      this.pointerShootHeld = false;
      this.stopPlayerMotionAndActions();
      this.physics.world.resume();
      this.anims.resumeAll();
      this.tweens.resumeAll();
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
      if (this.hideKosGirlBubble) this.hideKosGirlBubble();
      [
        this.ustadTalkEl,
        this.ustadBubbleEl,
        this.udinBubbleEl,
        this.lorongExitEl,
        this.bedroomDoorEl,
        this.bedroomGalonEl,
        this.bedroomRadioEl,
        this.kompleksHomeEl,
        this.kompleksLorongEl,
        this.kompleksExitEl,
        this.vendorTalkEl,
        this.satpamTalkEl,
        this.bengkelMechanicTalkEl,
        this.trainingSummonEl,
        this.trainingGateEl,
      ].forEach((el) => {
        if (el) el.hidden = true;
      });
      if (DOM.overlayScreen) {
        DOM.overlayScreen.classList.remove('is-gameover', 'is-starting');
        DOM.overlayScreen.classList.add('is-main-menu');
        DOM.overlayScreen.hidden = false;
      }
      if (DOM.overlayBadgeEl) {
        DOM.overlayBadgeEl.textContent = '';
        DOM.overlayBadgeEl.hidden = true;
      }
      if (DOM.overlayTitleEl) DOM.overlayTitleEl.textContent = 'SATRIO PININGIT';
      if (DOM.overlaySubtitleEl) {
        DOM.overlaySubtitleEl.textContent =
          'Di balik sunyinya malam, ada sesuatu yang mengintai.';
      }
      if (DOM.startBtnLabel) DOM.startBtnLabel.textContent = 'NEW GAME';
      else if (DOM.startBtn) DOM.startBtn.textContent = 'NEW GAME';
      if (DOM.overlayLoadLabel) DOM.overlayLoadLabel.textContent = 'LOAD GAME';
      if (DOM.overlayLoadBtn) DOM.overlayLoadBtn.hidden = false;
      this.syncPauseSaveButton();
      this.setMenuView('main');
      PG.hud.syncHud();
    }

    togglePause() {
      if (!this.isPlaying || this.isPlayerDying) return;
      if (PG.cutscene && PG.cutscene.isActive()) return;
      if (PG.dialogue && PG.dialogue.isActive()) return;
      if (this.isPaused) {
        this.resumeGame();
      } else {
        this.pauseGame();
      }
    }

    spawnMotorcycle(dir) {
      if (!this.motorcycleSprite) return;
      const viewLeft = this.cameraX - this.worldWidth / 2;
      const viewRight = this.cameraX + this.worldWidth / 2;
      const midRoadY = (C.ROAD_MIN_Y + C.ROAD_MAX_Y) * 0.5;
      const laneOffset = this.playerGroundY >= midRoadY ? -11 : 11;
      this.motorcycleDir = dir === -1 ? -1 : 1;
      this.motorcycleY = Phaser.Math.Clamp(
        this.playerGroundY + laneOffset,
        C.ROAD_MIN_Y + 13,
        C.ROAD_MAX_Y - 13,
      );
      const startX = this.motorcycleDir === 1 ? viewLeft - 48 : viewRight + 48;
      this.motorcycleWheelPhase = 0;
      this.motorcycleWheelAngle = 0;
      this.motorcycleLastX = startX;
      this.motorcycleSettleTimer = 0;
      this.motorcycleConfrontTimer = 0;
      this.motorcycleUsingStopSheet = false;
      this.motorcycleExhaustTimer = 0;
      this.motorcycleExhaustSpeedRatio = 0;
      this.motorcycleExhaustPrevX = null;
      this.motorcycleExhaustPrevY = null;
      if (this.motorcycleExhaustEmitter) {
        this.motorcycleExhaustEmitter.killAll();
      }
      if (this.begalLaughEl) {
        this.begalLaughEl.hidden = true;
      }
      if (this.hideEmergencyWarning) {
        this.hideEmergencyWarning();
      }
      this.motorcycleSprite.anims.stop();
      this.motorcycleSprite.anims.timeScale = 1;
      if (this.textures.exists('motorcycle_sheet')) {
        this.motorcycleSprite.setTexture('motorcycle_sheet', 0);
      }
      this.motorcycleSprite.setOrigin(0.5, 1);
      this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
      this.motorcycleSprite.setRotation(0);
      this.motorcycleSprite.setPosition(startX, this.motorcycleY);
      this.motorcycleSprite.setFlipX(this.motorcycleDir === -1);
      this.motorcycleSprite.setVisible(true);
      if (this.motorcycleWheelOverlay) {
        this.motorcycleWheelOverlay.clear();
        this.motorcycleWheelOverlay.setVisible(false);
      }
      const depthOffset = (this.motorcycleY - C.ROAD_MIN_Y) * 0.01;
      this.motorcycleSprite.setDepth(4 + depthOffset);
      if (this.motorcycleShadow) {
        this.motorcycleShadow.setPosition(Math.round(startX), Math.round(this.motorcycleY) + 1);
        this.motorcycleShadow.setDepth(3 + depthOffset);
        this.motorcycleShadow.setVisible(true);
      }
      this.motorcycleActive = true;
      this.motorcyclePhase = 'overtaking';
      this.motorcyclePhaseTimer = 0;
      this.showNotice('Motor menyalip! (25m)');
    }

    ensureBegalLaughEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.begalLaughEl && this.begalLaughEl.parentNode === stageEl) {
        return this.begalLaughEl;
      }
      const el = document.createElement('div');
      el.className = 'begal-laugh';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<span class="begal-laugh__word begal-laugh__word--1">Haha</span>' +
        '<span class="begal-laugh__word begal-laugh__word--2">Haha</span>';
      el.hidden = true;
      stageEl.appendChild(el);
      this.begalLaughEl = el;
      return el;
    }

    syncBegalLaughText() {
      const show =
        !(PG.cutscene && PG.cutscene.isActive()) &&
        !this.begalCombatActive &&
        !this.begalAllDefeated &&
        this.motorcyclePhase === 'confrontation' &&
        this.begalSprite &&
        this.begalSprite.visible;
      if (!show) {
        if (this.begalLaughEl && !this.begalLaughEl.hidden) {
          this.begalLaughEl.hidden = true;
        }
        return;
      }
      const el = this.ensureBegalLaughEl();
      if (!el) return;
      const gang = [this.begalSprite, this.begalGolokSprite, this.begalBatSprite].filter(
        (sp) => sp && sp.visible,
      );
      let sumX = 0;
      let topY = this.begalSprite.y - S.BEGAL_FRAME_H * S.BEGAL_SCALE;
      for (let i = 0; i < gang.length; i += 1) {
        const sp = gang[i];
        sumX += sp.x;
        const h =
          sp === this.begalGolokSprite
            ? S.BEGAL_GOLOK_FRAME_H * S.BEGAL_GOLOK_SCALE
            : sp === this.begalBatSprite
              ? S.BEGAL_BAT_FRAME_H * S.BEGAL_BAT_SCALE
              : S.BEGAL_FRAME_H * S.BEGAL_SCALE;
        if (sp.y - h < topY) topY = sp.y - h;
      }
      const worldX = gang.length > 0 ? sumX / gang.length : this.begalSprite.x;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : (safeW * 0.5) / zoom;
      const screenX = (worldX - camX) * zoom + safeW * 0.5;
      const screenY = (topY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 10;
      if (screenX < -220 || screenX > safeW + 220) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      if (el.hidden) {
        el.hidden = false;
      }
    }

    onAllBegalDefeated() {
      if (this.begalAllDefeated) return;
      this.begalAllDefeated = true;
      if (this.begalLaughEl && !this.begalLaughEl.hidden) {
        this.begalLaughEl.hidden = true;
      }
      if (this.hideEmergencyWarning) {
        this.hideEmergencyWarning();
      }
      if (!this.riderDialogueDone && this.motorcycleActive && this.motorcycleSprite && this.motorcycleSprite.visible) {
        this.riderDialogueAvailable = true;
        this.showNotice('Semua begal dikalahkan! Bicara dengan pengendara.');
      }
    }

    ensureTalkIndicatorEl() {
      const stageEl = document.getElementById('game-stage');
      if (!stageEl) return null;
      if (this.talkIndicatorEl && this.talkIndicatorEl.parentNode === stageEl) {
        return this.talkIndicatorEl;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'talk-indicator';
      btn.setAttribute('aria-label', 'Bicara dengan pengendara motor');
      btn.innerHTML =
        '<img class="talk-indicator__img" src="assets/ui/talk-indicator.png" alt="" draggable="false">';
      btn.hidden = true;
      btn.addEventListener('pointerdown', (event) => {
        if (!this.isNearRider()) return;
        event.preventDefault();
        event.stopPropagation();
        this.tryOpenRiderDialogue();
      });
      stageEl.appendChild(btn);
      this.talkIndicatorEl = btn;
      return btn;
    }

    getRiderDialogueLeash() {
      if (
        !this.riderDialogueAvailable ||
        this.riderDialogueDone ||
        this.begalCombatActive ||
        !this.motorcycleActive ||
        this.motorcyclePhase !== 'confrontation' ||
        !this.motorcycleSprite ||
        !this.motorcycleSprite.visible
      ) {
        return null;
      }
      const maxPx = C.RIDER_DIALOGUE_MAX_DISTANCE_METERS * C.PIXELS_PER_METER;
      const halfView = (this.worldWidth || 320) * 0.5;
      const effectiveMaxPx = Math.min(maxPx, Math.max(24, halfView - 14));
      const anchorX = this.motorcycleSprite.x;
      return {
        minX: anchorX - effectiveMaxPx,
        maxX: anchorX + effectiveMaxPx,
        anchorX,
        maxPx: effectiveMaxPx,
      };
    }

    canTalkToRider() {
      return Boolean(
        !this.inBedroom &&
          !this.inKompleks &&
          this.isPlaying &&
          !this.isPaused &&
          !this.isPlayerDying &&
          this.riderDialogueAvailable &&
          !this.riderDialogueDone &&
          !this.begalCombatActive &&
          !(PG.cutscene && PG.cutscene.isActive()) &&
          !(PG.dialogue && PG.dialogue.isActive()) &&
          this.motorcycleActive &&
          this.motorcyclePhase === 'confrontation' &&
          this.motorcycleSprite &&
          this.motorcycleSprite.visible,
      );
    }

    isNearRider(maxDx = 32, maxDy = 14) {
      if (!this.player || !this.motorcycleSprite) return false;
      const dx = Math.abs(this.player.x - this.motorcycleSprite.x);
      const dy = Math.abs(this.playerGroundY - this.motorcycleSprite.y);
      return dx <= maxDx && dy <= maxDy;
    }

    tryOpenRiderDialogue() {
      if (!this.canTalkToRider() || !this.isNearRider()) return false;
      return this.openRiderDialogue();
    }

    openRiderDialogue() {
      if (!this.canTalkToRider() || !PG.dialogue) return false;
      this.facing = this.motorcycleSprite.x >= this.player.x ? 1 : -1;
      this.stopPlayerMotionAndActions();
      if (this.talkIndicatorEl) {
        this.talkIndicatorEl.hidden = true;
      }
      return PG.dialogue.open(PG.dialogue.RIDER_DIALOGUE_LINES, {
        isKnight: appState.form === 'knight',
        onComplete: () => {
          this.riderDialogueDone = true;
          this.riderDialogueAvailable = false;
          if (this.talkIndicatorEl) {
            this.talkIndicatorEl.hidden = true;
          }
          this.startMotorcycleDeparture();
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.focus({ preventScroll: true });
        },
      });
    }

    startMotorcycleDeparture() {
      if (!this.motorcycleSprite || !this.motorcycleActive) return;
      this.motorcyclePhase = 'departing';
      this.motorcycleDepartTimer = 0;
      this.motorcycleDepartStartX = this.motorcycleSprite.x;
      this.motorcycleLastX = this.motorcycleSprite.x;
      this.motorcycleWheelPhase = 0;
      this.motorcycleWheelAngle = 0;
      this.motorcycleSettleTimer = 0;
      this.motorcycleConfrontTimer = 0;
      this.motorcycleExhaustTimer = 0;
      this.motorcycleExhaustSpeedRatio = 0;
      this.motorcycleExhaustPrevX = null;
      this.motorcycleExhaustPrevY = null;
      this.motorcycleSprite.anims.stop();
      this.motorcycleSprite.setRotation(0);
      this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
      this.motorcycleSprite.setFlipX(this.motorcycleDir === -1);
      if (this.textures.exists('motorcycle_depart_sheet')) {
        this.motorcycleSprite.setTexture('motorcycle_depart_sheet', 0);
        this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_DEPART_ORIGIN_Y);
        this.motorcycleUsingStopSheet = false;
        this.motorcycleUsingDepartSheet = true;
      }
      if (this.motorcycleWheelOverlay) {
        this.motorcycleWheelOverlay.clear();
        this.motorcycleWheelOverlay.setVisible(false);
      }
    }

    syncTalkIndicator() {
      if (!this.canTalkToRider()) {
        if (this.talkIndicatorEl && !this.talkIndicatorEl.hidden) {
          this.talkIndicatorEl.hidden = true;
        }
        return;
      }
      const el = this.ensureTalkIndicatorEl();
      if (!el || !this.motorcycleSprite) return;
      const riderTopY =
        this.motorcycleSprite.y -
        S.MOTORCYCLE_STOP_FRAME_H * S.MOTORCYCLE_SCALE * S.MOTORCYCLE_STOP_ORIGIN_Y;
      const safeW = Math.max(1, this.viewWidthPx || this.scale.width || 320);
      const safeH = Math.max(1, this.viewHeightPx || this.scale.height || C.BASE_HEIGHT);
      const zoom = this.cameraZoom || Math.max(0.5, safeH / C.BASE_HEIGHT);
      const camX = Number.isFinite(this.cameraX) ? this.cameraX : (safeW * 0.5) / zoom;
      const screenX = (this.motorcycleSprite.x - camX) * zoom + safeW * 0.5;
      const screenY = (riderTopY - C.BASE_HEIGHT * 0.5) * zoom + safeH * 0.5 - 8;
      if (screenX < -120 || screenX > safeW + 120) {
        el.hidden = true;
        return;
      }
      el.style.left = `${Math.round(screenX)}px`;
      el.style.top = `${Math.round(screenY)}px`;
      const isNear = this.isNearRider();
      el.classList.toggle('is-near', isNear);
      el.setAttribute('aria-disabled', isNear ? 'false' : 'true');
      if (el.hidden) {
        el.hidden = false;
      }
    }

    spawnBegalAt(x, y, facingDir) {
      if (!this.begalSprite) return;
      this.begalSprite.setPosition(x, y);
      // Sprite sheet default menghadap kiri -> flip saat harus menghadap kanan
      this.begalSprite.setFlipX(facingDir === 1);
      this.begalSprite.setScale(S.BEGAL_SCALE);
      this.begalSprite.setVisible(true);
      if (this.anims.exists('begal-idle')) {
        this.begalSprite.play('begal-idle', true);
      }
      const depthOffset = (y - C.ROAD_MIN_Y) * 0.01;
      this.begalSprite.setDepth(4 + depthOffset);
      if (this.begalShadow) {
        this.begalShadow.setPosition(Math.round(x), Math.round(y) + 1);
        this.begalShadow.setDepth(3 + depthOffset);
        this.begalShadow.setVisible(true);
      }
    }

    spawnBegalGangAroundTire(tireX, tireY, dir, leaderY) {
      const facingDir = dir === 1 ? -1 : 1;
      const leaderIsLower = leaderY >= tireY;
      // Susun posisi natural berdiagonal di sekitar ban terbakar agar tidak menumpuk
      const golokX = tireX - dir * 14;
      const golokY = leaderIsLower ? C.ROAD_MIN_Y + 3 : C.ROAD_MAX_Y - 3;
      const batX = tireX + dir * 38;
      const batY = leaderIsLower ? C.ROAD_MAX_Y - 3 : C.ROAD_MIN_Y + 6;

      const placeMember = (sprite, shadow, x, y, animKey, scale, startFrame) => {
        if (!sprite) return;
        const clampedY = Phaser.Math.Clamp(y, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
        sprite.setPosition(x, clampedY);
        // Sprite sheet default menghadap kiri -> flip saat harus menghadap kanan
        sprite.setFlipX(facingDir === 1);
        sprite.setScale(scale);
        sprite.setVisible(true);
        if (this.anims.exists(animKey)) {
          sprite.play({ key: animKey, startFrame, repeat: -1 });
        }
        const depthOffset = (clampedY - C.ROAD_MIN_Y) * 0.01;
        sprite.setDepth(4 + depthOffset);
        if (shadow) {
          shadow.setPosition(Math.round(x), Math.round(clampedY) + 1);
          shadow.setDepth(3 + depthOffset);
          shadow.setVisible(true);
        }
      };

      placeMember(
        this.begalGolokSprite,
        this.begalGolokShadow,
        golokX,
        golokY,
        'begal-golok-idle',
        S.BEGAL_GOLOK_SCALE,
        2,
      );
      placeMember(
        this.begalBatSprite,
        this.begalBatShadow,
        batX,
        batY,
        'begal-bat-idle',
        S.BEGAL_BAT_SCALE,
        0,
      );
    }

    spawnBurningTireAt(x, y, dir = 1) {
      if (!this.burningTireSprite) return;
      const roadMidY = Math.round((C.ROAD_MIN_Y + C.ROAD_MAX_Y) * 0.5);
      const tireY = Phaser.Math.Clamp(Number.isFinite(y) ? y : roadMidY, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
      this.burningTireSprite.setPosition(x, tireY);
      this.burningTireSprite.setFlipX(dir === -1);
      this.burningTireSprite.setVisible(true);
      if (this.anims.exists('burning-tire-burn')) {
        this.burningTireSprite.play('burning-tire-burn', true);
      }
      const depthOffset = (tireY - C.ROAD_MIN_Y) * 0.01;
      this.burningTireSprite.setDepth(4 + depthOffset);
      if (this.tireGroundGlow) {
        this.tireGroundGlow.setPosition(x, tireY - 4);
        this.tireGroundGlow.setDepth(3.15 + depthOffset);
        this.tireGroundGlow.setVisible(true);
      }
      if (this.tireFlameGlow) {
        this.tireFlameGlow.setPosition(x, tireY - 19);
        this.tireFlameGlow.setDepth(4.0003 + depthOffset);
        this.tireFlameGlow.setVisible(true);
      }
      if (this.tireSmokeWispEmitter) {
        this.tireSmokeWispEmitter.setPosition(x, tireY - 28);
        this.tireSmokeWispEmitter.setDepth(3.9996 + depthOffset);
        this.tireSmokeWispEmitter.start();
      }
      if (this.tireSmokeEmitter) {
        this.tireSmokeEmitter.setPosition(x, tireY - 22);
        this.tireSmokeEmitter.setDepth(3.9997 + depthOffset);
        this.tireSmokeEmitter.start();
      }
      if (this.tireEmberEmitter) {
        this.tireEmberEmitter.setPosition(x, tireY - 16);
        this.tireEmberEmitter.setDepth(4.0004 + depthOffset);
        this.tireEmberEmitter.start();
      }
    }

    updateMotorcycle(dt, timeSec = 0) {
      if (!this.motorcycleSprite || this.inBedroom || this.inKompleks || this.inLorong) return;
      if (!this.motorcycleTriggered) {
        const distPx = this.player.x - this.playerStartX;
        const triggerPx = C.MOTORCYCLE_TRIGGER_METERS * C.PIXELS_PER_METER;
        if (Math.abs(distPx) >= triggerPx) {
          this.motorcycleTriggered = true;
          this.spawnMotorcycle(distPx >= 0 ? 1 : -1);
        }
        return;
      }
      if (!this.motorcycleActive) return;

      const depthOffset = (this.motorcycleY - C.ROAD_MIN_Y) * 0.01;
      const WHEEL_PX_PER_FRAME = C.MOTORCYCLE_SPEED / 20;
      const WHEEL_RAD_PER_PX = (Math.PI / 3) / WHEEL_PX_PER_FRAME;
      const BRAKE_DURATION = 1.66;
      const BRAKE_START =
        C.MOTORCYCLE_FOCUS_RIDE_DURATION > 0
          ? Math.max(0.2, 1 - BRAKE_DURATION / C.MOTORCYCLE_FOCUS_RIDE_DURATION)
          : 0.36;
      const drawWheelSpinOverlay = (spriteX, spriteY, tilt, angle, speedRatio, depth) => {
        const gfx = this.motorcycleWheelOverlay;
        if (!gfx) return;
        const alpha = Math.min(1, Math.pow(Math.max(0, speedRatio), 0.72));
        if (alpha <= 0.02) {
          gfx.clear();
          gfx.setVisible(false);
          return;
        }
        gfx.clear();
        gfx.setVisible(true);
        gfx.setDepth(depth);
        const s = S.MOTORCYCLE_SCALE;
        const dir = this.motorcycleDir;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        const blurFactor = Math.min(1, speedRatio * 1.15);
        const hubs = [
          { ox: dir * -40.5 * s, oy: -25.0 * s, isRear: true },
          { ox: dir * 45.5 * s, oy: -24.5 * s, isRear: false },
        ];
        const spokeR = 10.6 * s;
        const dotR = 11.4 * s;
        for (let h = 0; h < hubs.length; h++) {
          const hub = hubs[h];
          const cx = spriteX + hub.ox * cosT - hub.oy * sinT;
          const cy = spriteY + hub.ox * sinT + hub.oy * cosT;
          // 3 busur kilau jari-jari yang makin samar & menyatu saat cepat, makin jelas & pelan saat mengerem
          const arcSpan = 0.28 + 0.55 * blurFactor;
          gfx.lineStyle(0.75, 0xdfe4ee, alpha * (0.28 + 0.24 * blurFactor));
          for (let k = 0; k < 3; k++) {
            const a0 = angle + k * ((Math.PI * 2) / 3);
            const a1 = a0 + arcSpan;
            const steps = 4;
            let drawing = false;
            for (let i = 0; i <= steps; i++) {
              const a = a0 + (a1 - a0) * (i / steps);
              const lpx = dir * Math.cos(a) * spokeR;
              const lpy = Math.sin(a) * spokeR;
              const wx = cx + lpx * cosT - lpy * sinT;
              const wy = cy + lpx * sinT + lpy * cosT;
              const localX = (hub.isRear ? 27.5 : 113.5) + Math.cos(a) * (spokeR / s);
              const localY = (hub.isRear ? 139.0 : 139.5) + Math.sin(a) * (spokeR / s);
              const occluded = hub.isRear && localX > 15 && localY > 139 && localY < 149;
              if (occluded) {
                if (drawing) {
                  gfx.strokePath();
                  drawing = false;
                }
              } else {
                if (!drawing) {
                  gfx.beginPath();
                  gfx.moveTo(wx, wy);
                  drawing = true;
                } else {
                  gfx.lineTo(wx, wy);
                }
              }
            }
            if (drawing) gfx.strokePath();
          }
          // Titik reflektor kuning pada velg (selaras dengan motorcycle_sheet)
          const da = angle;
          const dxDot = dir * Math.cos(da) * dotR;
          const dyDot = Math.sin(da) * dotR;
          const wxDot = cx + dxDot * cosT - dyDot * sinT;
          const wyDot = cy + dxDot * sinT + dyDot * cosT;
          const dotLocalX = (hub.isRear ? 27.5 : 113.5) + Math.cos(da) * (dotR / s);
          const dotLocalY = (hub.isRear ? 139.0 : 139.5) + Math.sin(da) * (dotR / s);
          const dotOccluded = hub.isRear && dotLocalX > 15 && dotLocalY > 139 && dotLocalY < 149;
          if (!dotOccluded) {
            gfx.fillStyle(0xffd23f, alpha * 0.92);
            gfx.fillCircle(wxDot, wyDot, 0.58);
          }
        }
      };

      const emitExhaustSmoke = (spriteX, spriteY, tilt, speedRatio, depth) => {
        if (!this.motorcycleExhaustEmitter) return;
        const clampedRatio = Math.max(0, Math.min(1, speedRatio));
        this.motorcycleExhaustSpeedRatio = clampedRatio;
        const s = S.MOTORCYCLE_SCALE;
        const dir = this.motorcycleDir;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        // Titik ujung kenalpot terukur per sheet (anchor di x=68, y=164)
        let localX = -53.0;
        let localY = -20.5;
        if (this.motorcycleUsingDepartSheet) {
          localX = -53.5;
          localY = -21.0;
        } else if (this.motorcycleUsingStopSheet) {
          localX = -53.0;
          localY = -21.0;
        }
        const ox = dir * localX * s;
        const oy = localY * s;
        const wx = spriteX + ox * cosT - oy * sinT;
        const wy = spriteY + ox * sinT + oy * cosT;
        this.motorcycleExhaustEmitter.setDepth(depth);

        if (clampedRatio > 0.08) {
          // Saat melaju: interpolasi jarak agar aliran asap menyatu halus (bukan titik-titik putus)
          if (this.motorcycleExhaustPrevX === null || this.motorcycleExhaustPrevY === null) {
            this.motorcycleExhaustEmitter.emitParticleAt(
              wx,
              wy + Phaser.Math.FloatBetween(-0.4, 0.4),
              1,
            );
            this.motorcycleExhaustPrevX = wx;
            this.motorcycleExhaustPrevY = wy;
            this.motorcycleExhaustTimer = 0.055;
          } else {
            const dx = wx - this.motorcycleExhaustPrevX;
            const dy = wy - this.motorcycleExhaustPrevY;
            const dist = Math.hypot(dx, dy);
            const spacing = 2.8;
            if (dist >= spacing) {
              const count = Math.min(3, Math.floor(dist / spacing));
              for (let i = 1; i <= count; i += 1) {
                const frac = i / count;
                this.motorcycleExhaustEmitter.emitParticleAt(
                  this.motorcycleExhaustPrevX + dx * frac,
                  this.motorcycleExhaustPrevY + dy * frac + Phaser.Math.FloatBetween(-0.4, 0.4),
                  1,
                );
              }
              this.motorcycleExhaustPrevX = wx;
              this.motorcycleExhaustPrevY = wy;
              this.motorcycleExhaustTimer = 0.06;
            } else {
              this.motorcycleExhaustTimer -= dt;
              if (this.motorcycleExhaustTimer <= 0) {
                this.motorcycleExhaustTimer = 0.055 + (1 - clampedRatio) * 0.065;
                this.motorcycleExhaustEmitter.emitParticleAt(
                  wx,
                  wy + Phaser.Math.FloatBetween(-0.4, 0.4),
                  1,
                );
                this.motorcycleExhaustPrevX = wx;
                this.motorcycleExhaustPrevY = wy;
              }
            }
          }
        } else {
          // Saat berhenti (langsam/idle): kepulan tipis berirama lembut dari mulut kenalpot
          this.motorcycleExhaustPrevX = null;
          this.motorcycleExhaustPrevY = null;
          this.motorcycleExhaustTimer -= dt;
          if (this.motorcycleExhaustTimer <= 0) {
            this.motorcycleExhaustTimer = Phaser.Math.FloatBetween(0.12, 0.2);
            this.motorcycleExhaustEmitter.emitParticleAt(
              wx,
              wy + Phaser.Math.FloatBetween(-0.35, 0.35),
              1,
            );
            if (Math.random() < 0.3) {
              this.motorcycleExhaustEmitter.emitParticleAt(
                wx - dir * Phaser.Math.FloatBetween(0.4, 1.0),
                wy + Phaser.Math.FloatBetween(-0.6, 0.4),
                1,
              );
            }
          }
        }
      };

      const updateExhaustTurbulence = () => {
        if (!this.motorcycleExhaustEmitter) return;
        const dragX = Math.pow(0.06, dt);
        this.motorcycleExhaustEmitter.forEachAlive((p) => {
          p.velocityX *= dragX;
          p.velocityX += Math.sin(timeSec * 4.8 + p.rotation * 3.1) * 12 * dt;
          p.velocityY += Math.cos(timeSec * 4.2 + p.rotation * 2.3) * 5 * dt;
        });
      };

      if (this.motorcyclePhase === 'overtaking' || this.motorcyclePhase === 'after-overtake') {
        const nextX = this.motorcycleSprite.x + this.motorcycleDir * C.MOTORCYCLE_SPEED * dt;
        const dxAbs = Math.abs(nextX - this.motorcycleLastX);
        this.motorcycleLastX = nextX;
        this.motorcycleWheelPhase += dxAbs / WHEEL_PX_PER_FRAME;
        this.motorcycleWheelAngle = (this.motorcycleWheelPhase % 6) * (Math.PI / 3);
        this.motorcycleSprite.setFrame(Math.floor(this.motorcycleWheelPhase) % 6);
        this.motorcycleSprite.setRotation(0);
        this.motorcycleSprite.setPosition(nextX, this.motorcycleY);
        this.motorcycleSprite.setDepth(4 + depthOffset);
        emitExhaustSmoke(nextX, this.motorcycleY, 0, 1, 4.0003 + depthOffset);
        if (this.motorcycleWheelOverlay && this.motorcycleWheelOverlay.visible) {
          this.motorcycleWheelOverlay.clear();
          this.motorcycleWheelOverlay.setVisible(false);
        }
        if (this.motorcycleShadow) {
          this.motorcycleShadow.setPosition(Math.round(nextX), Math.round(this.motorcycleY) + 1);
          this.motorcycleShadow.setDepth(3 + depthOffset);
        }

        if (this.motorcyclePhase === 'overtaking') {
          const passedPlayer =
            this.motorcycleDir === 1 ? nextX >= this.player.x : nextX <= this.player.x;
          if (passedPlayer) {
            this.motorcyclePhase = 'after-overtake';
            this.motorcyclePhaseTimer = C.MOTORCYCLE_AFTER_OVERTAKE_DELAY;
          }
        } else {
          this.motorcyclePhaseTimer = Math.max(0, this.motorcyclePhaseTimer - dt);
          if (this.motorcyclePhaseTimer <= 0) {
            this.motorcyclePhase = 'camera-focus-ride';
            this.motorcyclePhaseTimer = C.MOTORCYCLE_FOCUS_RIDE_DURATION;
            this.motorcycleRideStartX = nextX;
            const normMax = BRAKE_START + 0.5 * (1 - BRAKE_START);
            const rideDist = C.MOTORCYCLE_SPEED * C.MOTORCYCLE_FOCUS_RIDE_DURATION * normMax;
            this.motorcycleStopX = this.motorcycleRideStartX + this.motorcycleDir * rideDist;
            const begalX = this.motorcycleStopX + this.motorcycleDir * C.MOTORCYCLE_BEGAL_STANDOFF_PX;
            this.spawnBegalAt(begalX, this.motorcycleY, this.motorcycleDir === 1 ? -1 : 1);
            const tireX = begalX + this.motorcycleDir * C.BURNING_TIRE_OFFSET_PX;
            const tireY = Math.round((C.ROAD_MIN_Y + C.ROAD_MAX_Y) * 0.5);
            this.spawnBurningTireAt(tireX, tireY, this.motorcycleDir);
            this.spawnBegalGangAroundTire(tireX, tireY, this.motorcycleDir, this.motorcycleY);
          }
        }
      } else if (this.motorcyclePhase === 'camera-focus-ride') {
        this.motorcyclePhaseTimer = Math.max(0, this.motorcyclePhaseTimer - dt);
        const dur = C.MOTORCYCLE_FOCUS_RIDE_DURATION;
        const p = dur > 0 ? Math.min(1, 1 - this.motorcyclePhaseTimer / dur) : 1;
        const brakeLen = 1 - BRAKE_START;
        const normMax = BRAKE_START + 0.5 * brakeLen;
        let distNorm;
        let speedRatio;
        let u = 0;
        if (p <= BRAKE_START) {
          distNorm = p / normMax;
          speedRatio = 1;
        } else {
          u = Math.min(1, (p - BRAKE_START) / brakeLen);
          // Kurva pengereman cosine ease-out: halus saat mulai ngerem & halus sampai berhenti total
          const brakeIntegral = 0.5 * u + Math.sin(Math.PI * u) / (2 * Math.PI);
          distNorm = (BRAKE_START + brakeLen * brakeIntegral) / normMax;
          speedRatio = 0.5 * (1 + Math.cos(Math.PI * u));
        }
        const nextX =
          this.motorcycleRideStartX + (this.motorcycleStopX - this.motorcycleRideStartX) * distNorm;
        const dxAbs = Math.abs(nextX - this.motorcycleLastX);
        this.motorcycleLastX = nextX;

        let tilt = 0;
        if (p <= BRAKE_START) {
          this.motorcycleWheelPhase += dxAbs / WHEEL_PX_PER_FRAME;
          this.motorcycleWheelAngle = (this.motorcycleWheelPhase % 6) * (Math.PI / 3);
          if (this.motorcycleUsingStopSheet && this.textures.exists('motorcycle_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_sheet', Math.floor(this.motorcycleWheelPhase) % 6);
            this.motorcycleSprite.setOrigin(0.5, 1);
            this.motorcycleUsingStopSheet = false;
          } else {
            this.motorcycleSprite.setFrame(Math.floor(this.motorcycleWheelPhase) % 6);
          }
          if (this.motorcycleWheelOverlay && this.motorcycleWheelOverlay.visible) {
            this.motorcycleWheelOverlay.clear();
            this.motorcycleWheelOverlay.setVisible(false);
          }
        } else {
          if (!this.motorcycleUsingStopSheet && this.textures.exists('motorcycle_stop_sheet')) {
            this.motorcycleSprite.anims.stop();
            this.motorcycleSprite.setTexture('motorcycle_stop_sheet', 0);
            this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_STOP_ORIGIN_Y);
            this.motorcycleUsingStopSheet = true;
          }
          // Transisi frame pengendara: kaget (0) -> cemas (1) -> lepas kaki (2) -> ayun kaki (3) -> hampir napak (4)
          let stopFrame = 0;
          if (u >= 0.94) stopFrame = 4;
          else if (u >= 0.78) stopFrame = 3;
          else if (u >= 0.58) stopFrame = 2;
          else if (u >= 0.25) stopFrame = 1;
          if (this.motorcycleUsingStopSheet) {
            this.motorcycleSprite.setFrame(stopFrame);
          }
          // Sedikit menukik ke depan saat ngerem lalu kembali tegak saat berhenti
          tilt = this.motorcycleDir * 0.032 * Math.sin(Math.PI * u);
          this.motorcycleWheelAngle += dxAbs * WHEEL_RAD_PER_PX;
          drawWheelSpinOverlay(
            nextX,
            this.motorcycleY,
            tilt,
            this.motorcycleWheelAngle,
            speedRatio,
            4.0002 + depthOffset,
          );
        }

        this.motorcycleSprite.setRotation(tilt);
        this.motorcycleSprite.setPosition(nextX, this.motorcycleY);
        this.motorcycleSprite.setDepth(4 + depthOffset);
        emitExhaustSmoke(nextX, this.motorcycleY, tilt, speedRatio, 4.0003 + depthOffset);
        if (this.motorcycleShadow) {
          this.motorcycleShadow.setPosition(Math.round(nextX), Math.round(this.motorcycleY) + 1);
          this.motorcycleShadow.setDepth(3 + depthOffset);
        }

        if (this.motorcyclePhaseTimer <= 0) {
          this.motorcycleSprite.setPosition(this.motorcycleStopX, this.motorcycleY);
          this.motorcycleSprite.setRotation(0);
          if (this.textures.exists('motorcycle_stop_sheet')) {
            this.motorcycleSprite.setTexture('motorcycle_stop_sheet', 4);
            this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_STOP_ORIGIN_Y);
            this.motorcycleUsingStopSheet = true;
          }
          if (this.motorcycleWheelOverlay) {
            this.motorcycleWheelOverlay.clear();
            this.motorcycleWheelOverlay.setVisible(false);
          }
          if (this.motorcycleShadow) {
            this.motorcycleShadow.setPosition(
              Math.round(this.motorcycleStopX),
              Math.round(this.motorcycleY) + 1,
            );
          }
          this.motorcycleSettleTimer = 0.28;
          this.motorcycleConfrontTimer = C.MOTORCYCLE_CONFRONT_FOCUS_DURATION;
          this.motorcyclePhase = 'confrontation';
          // Saat motor sudah berhenti di depan begal dan player di luar kamera,
          // pindahkan player ke jarak 30 m dari lokasi begal agar jalan tidak terlalu jauh.
          if (this.player && this.isPlayerOffscreenForMoto()) {
            const begalX = this.begalSprite
              ? this.begalSprite.x
              : this.motorcycleStopX + this.motorcycleDir * C.MOTORCYCLE_BEGAL_STANDOFF_PX;
            const relocateDistPx = C.PLAYER_RELOCATE_BEGAL_DISTANCE_METERS * C.PIXELS_PER_METER;
            const signedDist = (begalX - this.player.x) * this.motorcycleDir;
            if (signedDist > relocateDistPx) {
              const targetX = begalX - this.motorcycleDir * relocateDistPx;
              if (this.player.body) {
                // Gunakan body.reset agar position, prev, dan prevFrame ikut sinkron
                // (jika prevFrame tidak direset, postUpdate Phaser akan menggeser player dua kali).
                this.player.body.reset(targetX, this.player.y);
              } else {
                this.player.setX(targetX);
              }
            }
          }
          this.showNotice('Berhadapan dengan begal!');
        }
      } else if (this.motorcyclePhase === 'confrontation') {
        if (this.motorcycleConfrontTimer > 0) {
          this.motorcycleConfrontTimer = Math.max(0, this.motorcycleConfrontTimer - dt);
        }
        // Saat player sampai di lokasi pembegalan: hentikan semua gerakan dulu, lalu putar scene cinematic
        if (this.begalCutscenePending) {
          this.stopPlayerMotionAndActions();
          this.begalCutsceneDelayTimer = Math.max(0, this.begalCutsceneDelayTimer - dt);
          if (this.begalCutsceneDelayTimer <= 0) {
            this.begalCutscenePending = false;
            this.begalCutscenePlayed = true;
            if (PG.cutscene) {
              PG.cutscene.playBegalCutscene(() => {
                this.cameraReturnActive = false;
                this.stopPlayerMotionAndActions();
                this.activateBegalEnemies();
                const stageEl = document.getElementById('game-stage');
                if (stageEl) stageEl.focus({ preventScroll: true });
              });
            }
          }
        } else if (
          !this.begalCutscenePlayed &&
          this.motorcycleConfrontTimer <= 0 &&
          PG.cutscene &&
          !PG.cutscene.isActive()
        ) {
          const begalX = this.begalSprite
            ? this.begalSprite.x
            : this.motorcycleStopX + this.motorcycleDir * C.MOTORCYCLE_BEGAL_STANDOFF_PX;
          const distToScene = Math.min(
            Math.abs(this.player.x - this.motorcycleStopX),
            Math.abs(this.player.x - begalX),
          );
          if (distToScene <= C.BEGAL_CUTSCENE_TRIGGER_PX) {
            this.begalCutscenePending = true;
            this.begalCutsceneDelayTimer = C.BEGAL_CUTSCENE_STOP_DELAY;
            this.facing = begalX >= this.player.x ? 1 : -1;
            this.stopPlayerMotionAndActions();
          }
        }
        let dip = 0;
        let idleFrame = 5;
        if (this.motorcycleSettleTimer > 0) {
          this.motorcycleSettleTimer = Math.max(0, this.motorcycleSettleTimer - dt);
          const t = 1 - this.motorcycleSettleTimer / 0.28;
          idleFrame = t >= 0.28 ? 5 : 4;
          // Ayunan suspensi halus saat kaki menyentuh aspal & menahan beban motor
          dip = Math.sin(Math.PI * Math.min(1, t)) * 0.65;
        } else {
          // Gemetar halus & natural pada badan + kaki (frame 6/7 = kiri, 8/9 = kanan; motor & telapak sepatu diam total)
          const amp = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(timeSec * 2.3 + 0.4));
          const wave = Math.sin(timeSec * 29.0) * 0.65 + Math.sin(timeSec * 43.7 + 1.1) * 0.35;
          const val = amp * wave;
          if (val <= -0.62) idleFrame = 7;
          else if (val <= -0.2) idleFrame = 6;
          else if (val >= 0.62) idleFrame = 9;
          else if (val >= 0.2) idleFrame = 8;
          else idleFrame = 5;
        }
        if (this.motorcycleUsingStopSheet) {
          this.motorcycleSprite.setFrame(idleFrame);
        }
        this.motorcycleSprite.setPosition(this.motorcycleStopX, this.motorcycleY + dip);
        this.motorcycleSprite.setRotation(0);
        this.motorcycleSprite.setScale(S.MOTORCYCLE_SCALE);
        this.motorcycleSprite.setDepth(4 + depthOffset);
        emitExhaustSmoke(this.motorcycleStopX, this.motorcycleY + dip, 0, 0, 4.0003 + depthOffset);
        if (this.motorcycleShadow) {
          this.motorcycleShadow.setPosition(
            Math.round(this.motorcycleStopX),
            Math.round(this.motorcycleY) + 1,
          );
          this.motorcycleShadow.setDepth(3 + depthOffset);
        }
      } else if (this.motorcyclePhase === 'departing') {
        this.motorcycleDepartTimer += dt;
        const t = this.motorcycleDepartTimer;
        const ACCEL_DELAY = 0.16;
        const ACCEL_DURATION = 1.65;
        let departFrame = 0;
        if (t >= 0.88) departFrame = 5;
        else if (t >= 0.7) departFrame = 4;
        else if (t >= 0.52) departFrame = 3;
        else if (t >= 0.34) departFrame = 2;
        else if (t >= 0.18) departFrame = 1;

        if (!this.motorcycleUsingDepartSheet && this.textures.exists('motorcycle_depart_sheet')) {
          this.motorcycleSprite.anims.stop();
          this.motorcycleSprite.setTexture('motorcycle_depart_sheet', departFrame);
          this.motorcycleSprite.setOrigin(0.5, S.MOTORCYCLE_DEPART_ORIGIN_Y);
          this.motorcycleUsingStopSheet = false;
          this.motorcycleUsingDepartSheet = true;
        } else if (this.motorcycleUsingDepartSheet) {
          this.motorcycleSprite.setFrame(departFrame);
        }

        const u = t <= ACCEL_DELAY ? 0 : Math.min(1, (t - ACCEL_DELAY) / ACCEL_DURATION);
        // Kurva akselerasi cosine ease-in: halus saat mulai melaju hingga kecepatan penuh
        const speedRatio = 0.5 * (1 - Math.cos(Math.PI * u));
        const speed = C.MOTORCYCLE_SPEED * speedRatio;
        const nextX = this.motorcycleSprite.x + this.motorcycleDir * speed * dt;
        const dxAbs = Math.abs(nextX - this.motorcycleLastX);
        this.motorcycleLastX = nextX;

        // Sedikit terangkat ke belakang saat berakselerasi lalu kembali mendatar saat stabil
        const tilt = -this.motorcycleDir * 0.022 * Math.sin(Math.PI * Math.min(1, u));
        this.motorcycleWheelAngle += dxAbs * WHEEL_RAD_PER_PX;
        drawWheelSpinOverlay(
          nextX,
          this.motorcycleY,
          tilt,
          this.motorcycleWheelAngle,
          speedRatio,
          4.0002 + depthOffset,
        );

        this.motorcycleSprite.setRotation(tilt);
        this.motorcycleSprite.setPosition(nextX, this.motorcycleY);
        this.motorcycleSprite.setDepth(4 + depthOffset);
        emitExhaustSmoke(nextX, this.motorcycleY, tilt, speedRatio, 4.0003 + depthOffset);
        if (this.motorcycleShadow) {
          this.motorcycleShadow.setPosition(Math.round(nextX), Math.round(this.motorcycleY) + 1);
          this.motorcycleShadow.setDepth(3 + depthOffset);
        }

        const zoom =
          this.cameraZoom || Math.max(0.5, (this.viewHeightPx || C.BASE_HEIGHT) / C.BASE_HEIGHT);
        const viewWorldW = Math.max(1, this.viewWidthPx || this.scale.width || 320) / zoom;
        const offscreenDist = viewWorldW * 0.75 + 140;
        if (
          Math.abs(nextX - this.cameraX) > offscreenDist ||
          Math.abs(nextX - this.motorcycleDepartStartX) > 960
        ) {
          this.motorcycleActive = false;
          this.motorcyclePhase = 'departed';
          this.motorcycleUsingDepartSheet = false;
          this.motorcycleSprite.setRotation(0);
          this.motorcycleSprite.setVisible(false);
          if (this.motorcycleWheelOverlay) {
            this.motorcycleWheelOverlay.clear();
            this.motorcycleWheelOverlay.setVisible(false);
          }
          if (this.motorcycleExhaustEmitter) {
            this.motorcycleExhaustEmitter.killAll();
          }
          if (this.motorcycleShadow) {
            this.motorcycleShadow.setVisible(false);
          }
        }
      }

      updateExhaustTurbulence();

      // Efek bernafas halus untuk ketiga begal (fase berbeda agar tidak serentak seperti robot)
      const syncBegalBreath = (sprite, baseScale, speed, phase) => {
        if (!sprite || !sprite.visible) return;
        const breath = Math.sin(timeSec * speed + phase) * 0.5 + 0.5;
        sprite.setScale(baseScale * (1 - breath * 0.012), baseScale * (1 + breath * 0.028));
      };
      if (!this.begalCombatActive && !this.begalAllDefeated) {
        syncBegalBreath(this.begalSprite, S.BEGAL_SCALE, 3.4, 0);
        syncBegalBreath(this.begalGolokSprite, S.BEGAL_GOLOK_SCALE, 3.1, 1.9);
        syncBegalBreath(this.begalBatSprite, S.BEGAL_BAT_SCALE, 2.8, 3.7);
      }
      this.syncBegalLaughText();
      this.syncTalkIndicator();

      // Flicker dinamis cahaya api ban terbakar (multi-frekuensi agar tidak seperti bernafas)
      if (this.burningTireSprite && this.burningTireSprite.visible) {
        const flicker =
          Math.sin(timeSec * 9.3) * 0.45 +
          Math.sin(timeSec * 17.7 + 1.4) * 0.35 +
          Math.sin(timeSec * 29.1 + 3.2) * 0.2;
        if (this.tireGroundGlow) {
          this.tireGroundGlow.setAlpha(0.42 + flicker * 0.11);
          this.tireGroundGlow.setScale(1.02 + flicker * 0.09, 0.3 + flicker * 0.03);
        }
        if (this.tireFlameGlow) {
          this.tireFlameGlow.setAlpha(0.36 + flicker * 0.12);
          this.tireFlameGlow.setScale(0.66 + flicker * 0.08);
        }
      }
    }

    update(time, delta) {
      if (this.isPaused) {
        if (this.clearCombatShake) this.clearCombatShake();
        if (this._prevAirDaggerAimSlowMo) {
          this._prevAirDaggerAimSlowMo = false;
          const stageEl = document.getElementById('game-stage');
          if (stageEl) stageEl.classList.remove('is-air-slowmo');
        }
        return;
      }
      const rawDt = Math.min(delta / 1000, 0.05);
      const dt = rawDt;
      const tutFreeze = this.isHumanTutorialFreezeActive();
      this.updateCombatShake(tutFreeze ? 0 : rawDt);
      const isDaggerInFlight = Boolean(
        this.humanTeleportWeaponActive &&
          this.humanTeleportWeapon &&
          this.humanTeleportWeapon.phase !== 'dropped',
      );
      const isAirDaggerAimSlowMo =
        !tutFreeze &&
        Boolean(
          this.isTeleportAiming ||
            this.isHumanThrowing ||
            this.pendingHumanTeleportThrow ||
            isDaggerInFlight,
        ) &&
        appState.form !== 'knight' &&
        !this.isTeleporting &&
        (this.playerJumpZ || 0) > 0.5 &&
        ((this.playerJumpVz || 0) <= 0 || Boolean(this.humanFallActive));
      if (isAirDaggerAimSlowMo && (this.isHumanThrowing || this.pendingHumanTeleportThrow || isDaggerInFlight)) {
        this.humanTeleportHangTimer = 0;
        if ((this.playerJumpVz || 0) > -28) this.playerJumpVz = -28;
      }
      if (isAirDaggerAimSlowMo !== Boolean(this._prevAirDaggerAimSlowMo)) {
        if (isAirDaggerAimSlowMo) {
          this.playerJumpVz = Math.max(this.playerJumpVz || 0, -55);
        }
        const stageEl = document.getElementById('game-stage');
        if (stageEl) stageEl.classList.toggle('is-air-slowmo', isAirDaggerAimSlowMo);
      }
      this._prevAirDaggerAimSlowMo = isAirDaggerAimSlowMo;
      const airSlowScale = isAirDaggerAimSlowMo ? 0.14 : 1;
      const playerFallDt = dt * airSlowScale;
      let worldDt = tutFreeze || this.begalTutorialDonePopupOpen ? 0 : dt;
      if (!tutFreeze && this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
        worldDt = dt * 0.22;
      } else if (!tutFreeze && this.perfectDodgeSlowTimer > 0) {
        this.perfectDodgeSlowTimer = Math.max(0, this.perfectDodgeSlowTimer - rawDt);
        worldDt = dt * 0.42;
      }
      if (isAirDaggerAimSlowMo) {
        worldDt = Math.min(worldDt, dt * airSlowScale);
      }
      this.tutorialTimeScale = 1;
      if (this.anims && this.anims.globalTimeScale !== airSlowScale) {
        this.anims.globalTimeScale = airSlowScale;
      }
      const timeSec = time / 1000;

      // Bintang tetap berkedip pelan di menu maupun saat main
      for (const star of this.stars) {
        const isLit = Math.sin(timeSec * 2.2 + star.phase) > 0.3;
        if (star.lit !== isLit) {
          star.lit = isLit;
          star.rect.setFillStyle(isLit ? 0xeef2ff : 0x7b8bbd);
        }
      }

      // Animasi petir transformasi saat menu/kalah tetap berjalan di sini; saat bermain dijalankan setelah gerak
      if (this.transformTimer > 0 && (!this.isPlaying || this.isPlayerDying)) {
        this.updateTransformEffect(dt);
        if (!this.isPlaying) return;
      }

      if (!this.isPlaying) return;

      if (this.pendingWorldRestore) {
        this.applyPendingWorldRestore();
      }

      if (this.inBedroom && !this.bedroomIntroPlayed && this.bedroomIntroTimer > 0) {
        this.bedroomIntroTimer = Math.max(0, this.bedroomIntroTimer - dt);
        if (this.bedroomIntroTimer === 0) {
          this.bedroomIntroPlayed = true;
          const finishIntro = () => {
            this.stopPlayerMotionAndActions();
            if (this.showNotice) this.showNotice('Jalan ke pintu kanan untuk keluar [E]');
            const stageEl = document.getElementById('game-stage');
            if (stageEl) stageEl.focus({ preventScroll: true });
          };
          if (PG.cutscene && PG.cutscene.playKosanCutscene) {
            this.stopPlayerMotionAndActions();
            PG.cutscene.playKosanCutscene(finishIntro);
          } else if (PG.dialogue && PG.dialogue.BEDROOM_INTRO_LINES) {
            if (PG.audio && PG.audio.playSfx) PG.audio.playSfx('radio', { loop: true });
            PG.dialogue.open(PG.dialogue.BEDROOM_INTRO_LINES, {
              onComplete: () => {
                if (PG.audio && PG.audio.stopRadioSfx) PG.audio.stopRadioSfx();
                finishIntro();
              },
            });
          }
        }
      }

      if (this.isDrinking) {
        this.drinkAnimTimer = Math.max(0, this.drinkAnimTimer - dt);
        if (this.drinkAnimTimer <= 0) {
          this.isDrinking = false;
          if (this.humanDrinkSprite) {
            this.humanDrinkSprite.anims.stop();
            this.humanDrinkSprite.setFrame(0);
          }
        }
      }

      if (this.isMaskEquipAnim) {
        this.maskEquipAnimElapsed = (this.maskEquipAnimElapsed || 0) + rawDt;
        this.maskEquipAnimTimer = Math.max(0, this.maskEquipAnimTimer - rawDt);
        if (this.maskEquipAnimTimer <= 0) {
          this.isMaskEquipAnim = false;
          this.maskEquipAnimElapsed = 0;
          this.maskEquipAnimDuration = 0;
          if (this.humanMaskEquipSprite) {
            this.humanMaskEquipSprite.anims.stop();
            this.humanMaskEquipSprite.setFrame(appState.wearingMask ? (S.HUMAN_MASK_EQUIP_FRAME_COUNT || 8) - 1 : 0);
          }
        }
      }

      const controlLocked = this.isPlayerControlLocked();
      if (controlLocked && !this.wasPlayerControlLocked) {
        this.stopPlayerMotionAndActions();
      } else if (controlLocked && Date.now() < (appState.dialogueInputLockUntil || 0)) {
        if (this.input && this.input.keyboard && this.input.keyboard.resetKeys) {
          this.input.keyboard.resetKeys();
        }
      } else if (!controlLocked && this.wasPlayerControlLocked) {
        if (PG.input && PG.input.clearAllInputs) PG.input.clearAllInputs();
      }
      this.wasPlayerControlLocked = controlLocked;

      if (PG.cutscene && PG.cutscene.isActive()) {
        this.player.setVelocity(0, 0);
        this.playerVy = 0;
        this.pointerShootHeld = false;
        if (this.begalLaughEl && !this.begalLaughEl.hidden) {
          this.begalLaughEl.hidden = true;
        }
        return;
      }

      // Saat masuk lorong & berjalan ~5m ke kanan: hentikan gerakan player dan fokus kamera ke cewek & monster
      if (
        this.inLorong &&
        !controlLocked &&
        !this.isPlayerDying &&
        !this.lorongEventTriggered &&
        !this.lorongCutscenePlayed &&
        this.player &&
        this.player.x >= C.LORONG_EVENT_TRIGGER_X
      ) {
        this.lorongEventTriggered = true;
        this.lorongFocusActive = true;
        this.facing = 1;
        this.stopPlayerMotionAndActions();
        this.kosGirlBubbleGapTimer = 0.2;
        if (this.kosGirlSprite) this.kosGirlSprite.setVisible(true);
        if (this.kosGirlShadow) this.kosGirlShadow.setVisible(true);
      }

      if (this.inLorong && this.lorongFocusActive && !controlLocked) {
        this.player.setVelocity(0, 0);
        this.playerVy = 0;
        this.facing = 1;
        if (this.playerJumpZ > 0 || this.playerJumpVz > 0) {
          this.playerJumpVz -= C.GRAVITY_Y * dt;
          this.playerJumpZ += this.playerJumpVz * dt;
          if (this.playerJumpZ <= 0) {
            this.playerJumpZ = 0;
            this.playerJumpVz = 0;
          }
        }
        this.player.y = this.playerGroundY - this.playerJumpZ;
        const onGround = this.playerJumpZ <= 0.5;
        this.syncActiveFormSprite(timeSec, onGround, 0, false);
        const playerDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
        const activeSprite = this.getActiveDisplaySprite();
        if (activeSprite) {
          activeSprite.setDepth(4 + playerDepthOffset);
          activeSprite.setAlpha(1);
        }
        const shadowScale = Math.max(0.45, 1 - this.playerJumpZ / 95);
        this.playerShadow.setPosition(this.player.x, this.playerGroundY - 0.8);
        this.playerShadow.setDepth(3 + playerDepthOffset);
        this.playerShadow.setScale((34 * shadowScale) / 48, 0.42 * shadowScale);
        this.playerShadow.setAlpha(0.86 * shadowScale);
        this.playerShadow.setVisible(!(this.inLorong && this.lorongFocusActive));
        this.updateCamera(dt);
        this.syncLorongExitPrompt();
        this.updateKosGirl(dt);
        this.updateLorongMonster(dt);
        if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
        return;
      }

      if (controlLocked) {
        this.player.setVelocity(0, 0);
        this.playerVy = 0;
        if (this.playerJumpZ > 0 || this.playerJumpVz > 0) {
          this.playerJumpVz -= C.GRAVITY_Y * dt;
          this.playerJumpZ += this.playerJumpVz * dt;
          if (this.playerJumpZ <= 0) {
            this.playerJumpZ = 0;
            this.playerJumpVz = 0;
          }
        }
        this.player.y = this.playerGroundY - this.playerJumpZ;
        const onGround = this.playerJumpZ <= 0.5;
        this.syncActiveFormSprite(timeSec, onGround, 0, false);
        const playerDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
        const activeSprite = this.getActiveDisplaySprite();
        if (activeSprite) {
          activeSprite.setDepth(4 + playerDepthOffset);
          activeSprite.setAlpha(1);
        }
        const shadowScale = Math.max(0.45, 1 - this.playerJumpZ / 95);
        this.playerShadow.setPosition(this.player.x, this.playerGroundY - 0.8);
        this.playerShadow.setDepth(3 + playerDepthOffset);
        this.playerShadow.setScale((34 * shadowScale) / 48, 0.42 * shadowScale);
        this.playerShadow.setAlpha(0.86 * shadowScale);
        this.playerShadow.setVisible(!(this.inLorong && this.lorongFocusActive));
        this.updateCamera(dt);
        if (this.inBedroom || this.inKompleks || this.inLorong) {
          if (this.teleportInvulnTimer > 0) {
            this.teleportInvulnTimer = Math.max(0, this.teleportInvulnTimer - dt);
          }
          if (this.inBedroom) {
            this.syncBedroomDoorPrompt();
            this.syncBedroomGalonPrompt();
            this.syncBedroomRadioIndicator();
          } else if (this.inLorong) {
            this.syncLorongExitPrompt();
            this.updateKosGirl(0);
            this.updateLorongMonster(0);
            this.updateMonster(0);
            this.updateBegalEnemies(0, timeSec);
          } else {
            this.syncKompleksHomePrompt();
            this.syncKompleksLorongPrompt();
            this.syncKompleksPosterIndicator();
            this.syncKompleksExitPrompt();
            this.syncVendorTalkIndicator(0);
            this.syncBaksoCustomerAnim(0);
            this.syncUdinBubble(0);
            this.syncSatpamProximity(0);
            this.syncBengkelMechanicTalkIndicator();
            this.syncUstadTalkIndicator();
            this.syncUstadBubble(0);
          }
        } else {
          this.updateMonster(0);
          this.updateBegalEnemies(0, timeSec);
          if (!this.inTrainingArena && !this.cityIntroPopupOpen && !this.isExitingKompleks && !this.isExitingCity) {
            this.updateMotorcycle(dt, timeSec);
          }
          this.syncCityReturnPrompt();
        }
        if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
        return;
      }

      if (this.isPlayerDying) {
        this.player.setVelocity(0, 0);
        this.playerVy = 0;
        if (this.playerJumpZ > 0 || this.playerJumpVz > 0) {
          this.playerJumpVz -= C.GRAVITY_Y * dt;
          this.playerJumpZ += this.playerJumpVz * dt;
          if (this.playerJumpZ <= 0) {
            this.playerJumpZ = 0;
            this.playerJumpVz = 0;
          }
        }
        this.player.y = this.playerGroundY - this.playerJumpZ;
        const onGround = this.playerJumpZ <= 0.5;
        this.syncActiveFormSprite(timeSec, onGround, 0, false);
        const playerDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
        const activeSprite = this.getActiveDisplaySprite();
        if (activeSprite) {
          activeSprite.setDepth(4 + playerDepthOffset);
          activeSprite.setAlpha(1);
        }
        const shadowScale = Math.max(0.45, 1 - this.playerJumpZ / 95);
        this.playerShadow.setPosition(this.player.x, this.playerGroundY - 0.8);
        this.playerShadow.setDepth(3 + playerDepthOffset);
        this.playerShadow.setScale((34 * shadowScale) / 48, 0.42 * shadowScale);
        this.playerShadow.setAlpha(0.86 * shadowScale);

        if (this.playerDeathTimer > 0) {
          this.playerDeathTimer = Math.max(0, this.playerDeathTimer - dt);
          if (this.playerDeathTimer === 0) {
            this.finishGameOver();
          }
        }
        return;
      }

      this.fireCooldown = Math.max(0, this.fireCooldown - dt);
      this.attackBufferTimer = Math.max(0, (this.attackBufferTimer || 0) - dt);
      this.dashIFrameTimer = Math.max(0, (this.dashIFrameTimer || 0) - dt);
      this.counterReadyTimer = Math.max(0, (this.counterReadyTimer || 0) - dt);
      this.parryDamageBuffTimer = Math.max(0, (this.parryDamageBuffTimer || 0) - dt);
      if (this.shootAnimTimer <= 0 && this.humanPunchResetTimer > 0) {
        this.humanPunchResetTimer = Math.max(0, this.humanPunchResetTimer - dt);
        if (this.humanPunchResetTimer === 0) this.humanPunchCombo = 0;
      }
      if (this.shootAnimTimer <= 0 && this.humanKnifeComboResetTimer > 0) {
        this.humanKnifeComboResetTimer = Math.max(0, this.humanKnifeComboResetTimer - dt);
        if (this.humanKnifeComboResetTimer === 0) this.humanKnifeCombo = 0;
      }
      this.teleportCooldown = Math.max(0, this.teleportCooldown - dt);
      if (this.updateHumanTeleportCharges) {
        this.updateHumanTeleportCharges(dt);
      }
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.isHumanThrowing) {
        const throwDur = this.humanThrowDuration || 0.338;
        this.humanThrowElapsed = Math.min(throwDur, (this.humanThrowElapsed || 0) + dt);
        this.humanThrowTimer = Math.max(0, this.humanThrowTimer - dt);
        if (this.humanThrowTimer <= 0) {
          if (this.releasePendingHumanTeleportWeapon) {
            this.releasePendingHumanTeleportWeapon();
          }
          this.isHumanThrowing = false;
          this.humanAirThrowActive = false;
          this.humanThrowElapsed = 0;
          if (this.humanThrowSprite) {
            this.humanThrowSprite.anims.stop();
            this.humanThrowSprite.setFrame(0);
          }
          if (this.humanAirThrowSprite) {
            this.humanAirThrowSprite.anims.stop();
            this.humanAirThrowSprite.setFrame(0);
          }
        }
      }
      if (this.isHumanPickingUp) {
        if (this.humanPickupAlign && this.player) {
          const a = this.humanPickupAlign;
          a.elapsed = Math.min(a.duration, a.elapsed + dt);
          const p = a.duration > 0 ? a.elapsed / a.duration : 1;
          const e = p * p * (3 - 2 * p);
          const nextX = a.startX + (a.targetX - a.startX) * e;
          const nextY = a.startY + (a.targetY - a.startY) * e;
          const dx = nextX - this.player.x;
          this.player.x = nextX;
          if (this.player.body) {
            this.player.body.x += dx;
            this.player.body.prev.x += dx;
          }
          this.playerGroundY = nextY;
          this.player.y = nextY - this.playerJumpZ;
          if (p >= 1) this.humanPickupAlign = null;
        }
        this.humanPickupTimer = Math.max(0, this.humanPickupTimer - dt);
        if (this.humanPickupTimer <= 0) {
          if (this.completeHumanPickup) this.completeHumanPickup();
          this.isHumanPickingUp = false;
          this.humanPickupAlign = null;
          if (this.humanPickupSprite) {
            this.humanPickupSprite.anims.stop();
            this.humanPickupSprite.setFrame(0);
          }
        }
      }
      if (this.shootAnimTimer > 0) {
        this.shootAnimTimer = Math.max(0, this.shootAnimTimer - dt);
        if (this.shootAnimTimer === 0 && this.isKnightFighting) {
          this.isKnightFighting = false;
        }
      } else if (this.knightFightResetTimer > 0) {
        this.knightFightResetTimer = Math.max(0, this.knightFightResetTimer - dt);
        if (this.knightFightResetTimer === 0) {
          this.knightFightCombo = 0;
        }
      }

      // Kunci input gerak/serang singkat saat animasi teleportasi merah Knight berlangsung
      if (this.isTeleporting) {
        this.player.setVelocity(0, 0);
        this.playerVy = 0;
        this.updateKnightTeleport(dt);
        this.updateCamera(dt);
        if (this.inBedroom || this.inKompleks || this.inLorong || this.inTrainingArena) {
          if (this.inTrainingArena) {
            this.updateLorongMonster(worldDt);
            if (this.updateExtraLorongMonsters) this.updateExtraLorongMonsters(worldDt);
            this.updateMonster(worldDt);
            this.updateBegalEnemies(worldDt, timeSec);
            this.syncTrainingSummonPanel();
            this.syncTrainingGatePrompt();
          } else if (this.inBedroom) {
            this.syncBedroomDoorPrompt();
            this.syncBedroomGalonPrompt();
            this.syncBedroomRadioIndicator();
          } else if (this.inLorong) {
            this.syncLorongExitPrompt();
            this.updateKosGirl(worldDt);
            this.updateLorongMonster(worldDt);
            this.updateMonster(worldDt);
            this.updateBegalEnemies(worldDt, timeSec);
            this.syncHumanTutorialDim(rawDt);
          } else {
            this.syncKompleksHomePrompt();
            this.syncKompleksLorongPrompt();
            this.syncKompleksPosterIndicator();
            this.syncKompleksExitPrompt();
            this.syncVendorTalkIndicator(dt);
            this.syncBaksoCustomerAnim(dt);
            this.syncUdinBubble(dt);
            this.syncSatpamProximity(dt);
            this.syncBengkelMechanicAnim(dt);
            this.updateUstadWalk(dt);
          }
        } else {
          this.updateMonster(worldDt);
          this.updateBegalEnemies(worldDt, timeSec);
          this.updateMotorcycle(worldDt, timeSec);
          this.syncCityReturnPrompt();
        }
        if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
        return;
      }
      if (this.teleportTrailActive) {
        this.updateKnightTeleportTrail(dt);
      }

      // Pemulihan HP Knight saat dalam wujud manusia (3 HP/detik)
      if (appState.form !== 'knight' && appState.knightHp < C.KNIGHT_MAX_HP) {
        const prevKnightHp = appState.knightHp;
        appState.knightHp = Math.min(
          C.KNIGHT_MAX_HP,
          appState.knightHp + C.KNIGHT_REGEN_PER_SEC * dt,
        );
        if (prevKnightHp < C.KNIGHT_MIN_TRANSFORM_HP && appState.knightHp >= C.KNIGHT_MIN_TRANSFORM_HP) {
          this.showNotice(`Knight siap! (HP ${C.KNIGHT_MIN_TRANSFORM_HP})`);
        }
        if (Math.floor(prevKnightHp) !== Math.floor(appState.knightHp)) {
          PG.hud.syncHud();
        }
      }

      // Gerakan 8 arah / serong WASD & Panah di sepanjang jalur jalan
      this.blockImpactTimer = Math.max(0, this.blockImpactTimer - dt);
      const blockHeld = !tutFreeze && Boolean(appState.keyBlock);
      const canBlock =
        !this.isDashing &&
        this.transformTimer <= 0 &&
        this.playerJumpZ <= 0.5 &&
        this.humanPistolPhase !== 'drawing' &&
        this.humanPistolPhase !== 'holstering' &&
        this.humanKnifePhase !== 'drawing' &&
        this.humanKnifePhase !== 'sheathing' &&
        this.knightSwordPhase !== 'summoning' &&
        this.knightSwordPhase !== 'sheathing';
      const wasBlocking = this.isBlocking;
      this.isBlocking = (blockHeld && canBlock) || this.blockImpactTimer > 0;
      if (this.isBlocking) {
        this.blockElapsed = wasBlocking ? (this.blockElapsed || 0) + dt : 0;
      } else {
        this.blockElapsed = 0;
      }
      if (this.isBlocking && !wasBlocking) {
        if (appState.form === 'knight' && this.knightBlockSprite) {
          if (this.anims.exists('knight-block-start')) {
            this.knightBlockSprite.play('knight-block-start', true);
          } else {
            this.knightBlockSprite.setFrame(3);
          }
        } else if (appState.form !== 'knight' && (this.humanBlockSprite || this.humanBlockMaskSprite)) {
          if (this.humanBlockSprite) {
            if (this.anims.exists('human-block-start')) {
              this.humanBlockSprite.play('human-block-start', true);
            } else {
              this.humanBlockSprite.setFrame(1);
            }
          }
          if (this.humanBlockMaskSprite) {
            if (this.anims.exists('human-block-mask-start')) {
              this.humanBlockMaskSprite.play('human-block-mask-start', true);
            } else {
              this.humanBlockMaskSprite.setFrame(1);
            }
          }
        }
      } else if (!this.isBlocking && wasBlocking) {
        if (this.humanBlockSprite) {
          this.humanBlockSprite.anims.stop();
          this.humanBlockSprite.setFrame(0);
        }
        if (this.humanBlockMaskSprite) {
          this.humanBlockMaskSprite.anims.stop();
          this.humanBlockMaskSprite.setFrame(0);
        }
        if (this.knightBlockSprite) {
          this.knightBlockSprite.anims.stop();
          this.knightBlockSprite.setFrame(0);
        }
      }

      let moveX = 0;
      let moveY = 0;
      const leftHeld =
        !tutFreeze &&
        (appState.keyLeft || this.cursors.left.isDown || this.keys.left.isDown || appState.touchLeft);
      const rightHeld =
        !tutFreeze &&
        (appState.keyRight || this.cursors.right.isDown || this.keys.right.isDown || appState.touchRight);
      const upHeld =
        !tutFreeze && (appState.keyUp || this.cursors.up.isDown || this.keys.up.isDown);
      const downHeld =
        !tutFreeze && (appState.keyDown || this.cursors.down.isDown || this.keys.down.isDown);

      const rawMoveX = !this.isBlocking ? (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0) : 0;
      const rawMoveY = !this.isBlocking ? (downHeld ? 1 : 0) - (upHeld ? 1 : 0) : 0;
      const rawMoveHeld = rawMoveX !== 0 || rawMoveY !== 0;
      const rawRunHeld = !tutFreeze && !this.isBlocking && Boolean(appState.keyRun || appState.touchRun);
      const isTransitioningWeapon =
        this.humanPistolPhase === 'drawing' ||
        this.humanPistolPhase === 'holstering' ||
        this.humanKnifePhase === 'drawing' ||
        this.humanKnifePhase === 'sheathing' ||
        this.knightSwordPhase === 'summoning' ||
        this.knightSwordPhase === 'sheathing';
      const isHoldingWeapon =
        appState.form === 'knight'
          ? appState.knightWeapon !== 'unarmed'
          : appState.weapon === 'pistol' || appState.weapon === 'knife';
      const shootHeld =
        !this.isBlocking &&
        this.transformTimer <= 0 &&
        ((!tutFreeze &&
          (appState.keyShoot ||
            this.keys.shootJ.isDown ||
            this.keys.shootF.isDown ||
            this.keys.shootZ.isDown ||
            appState.touchShoot)) ||
          (this.pointerShootHeld && this.isTutorialActionAllowed('lmb-down')));
      const isPistolMode = appState.form !== 'knight' && appState.weapon === 'pistol';
      const isTapOnlyAttack =
        isPistolMode ||
        (appState.form !== 'knight' && (appState.weapon === 'knife' || appState.weapon === 'unarmed')) ||
        (appState.form === 'knight' && appState.knightWeapon === 'unarmed');
      const isAttacking =
        this.shootAnimTimer > 0 ||
        this.isPunching ||
        this.isHumanThrowing ||
        this.isHumanPickingUp ||
        this.isKnightFighting ||
        this.humanPistolPhase === 'shooting' ||
        this.humanKnifePhase === 'slashing' ||
        this.knightSwordPhase === 'slashing' ||
        (!isTapOnlyAttack && shootHeld && !isTransitioningWeapon);

      // Saat berlari sambil membawa senjata: simpan dulu senjatanya, lari tangan kosong, lalu keluarkan lagi saat berhenti
      const hasStowedForRun = Boolean(
        appState.form === 'knight' ? this.runStowedKnightWeapon : this.runStowedWeapon,
      );
      if (this.runStowState === 'stowing') {
        if (this.runStowUseRunSprite && appState.form !== 'knight') {
          const stowSpr =
            this.humanPistolPhase === 'holstering'
              ? this.humanPistolRunStowSprite
              : this.humanKnifePhase === 'sheathing'
                ? this.humanKnifeRunStowSprite
                : null;
          if (!stowSpr || (stowSpr.anims && !stowSpr.anims.isPlaying)) {
            this.pendingWeapon = null;
            this.humanPistolPhase = 'idle';
            this.humanKnifePhase = 'idle';
            appState.weapon = 'unarmed';
            this.runStowUseRunSprite = false;
            if (PG.hud && PG.hud.syncHud) PG.hud.syncHud();
          }
        }
        const stillTransitioningStow =
          this.humanPistolPhase === 'drawing' ||
          this.humanPistolPhase === 'holstering' ||
          this.humanKnifePhase === 'drawing' ||
          this.humanKnifePhase === 'sheathing' ||
          this.knightSwordPhase === 'summoning' ||
          this.knightSwordPhase === 'sheathing';
        if (!stillTransitioningStow) {
          if (this.resetRunStowAnimSpeed) this.resetRunStowAnimSpeed();
          const weaponNowUnarmed =
            appState.form === 'knight'
              ? appState.knightWeapon === 'unarmed'
              : appState.weapon === 'unarmed';
          if (weaponNowUnarmed && hasStowedForRun) {
            if (rawRunHeld && (rawMoveHeld || this.runLatchedDir !== 0)) {
              this.runStowState = 'running';
              this.runStowStopTimer = 0;
              if (appState.form !== 'knight' && this.humanRunSprite && this.anims.exists('human-run')) {
                this.humanRunPhase = 'running';
              }
            } else if (this.redrawRunStowedWeapon) {
              this.redrawRunStowedWeapon();
            }
          } else if (this.clearRunStow) {
            this.clearRunStow();
          }
        }
      } else if (this.runStowState === 'running') {
        const curSpeed = Math.hypot(this.player.body.velocity.x, this.playerVy || 0);
        if (!hasStowedForRun) {
          if (this.clearRunStow) this.clearRunStow();
        } else if (!rawMoveHeld && curSpeed <= 14) {
          this.runStowStopTimer = (this.runStowStopTimer || 0) + dt;
        } else {
          this.runStowStopTimer = 0;
        }
        const stoppedRunning =
          !rawRunHeld && this.dashAutoRunTimer <= 0
            ? true
            : this.runStowStopTimer >= 0.08;
        if (
          stoppedRunning &&
          hasStowedForRun &&
          !this.isDashing &&
          !this.isBlocking &&
          this.transformTimer <= 0 &&
          this.playerJumpZ <= 0.5 &&
          !isTransitioningWeapon &&
          this.redrawRunStowedWeapon
        ) {
          this.redrawRunStowedWeapon();
        }
      } else if (
        isHoldingWeapon &&
        rawRunHeld &&
        rawMoveHeld &&
        !this.isDashing &&
        !this.isBlocking &&
        !isAttacking &&
        !this.isPistolAiming &&
        this.humanPistolPhase !== 'holstering' &&
        this.humanKnifePhase !== 'sheathing' &&
        this.knightSwordPhase !== 'sheathing' &&
        this.knightSwordPhase !== 'summoning' &&
        this.transformTimer <= 0 &&
        this.playerJumpZ <= 0.5 &&
        this.beginRunStowWeapon &&
        this.beginRunStowWeapon()
      ) {
        if (rawMoveX !== 0) this.facing = rawMoveX < 0 ? -1 : 1;
      }

      const isStowingToRun = this.runStowState === 'stowing';
      const isHoldingWeaponAfterStow =
        appState.form === 'knight'
          ? appState.knightWeapon !== 'unarmed'
          : appState.weapon === 'pistol' || appState.weapon === 'knife';
      const runHeld = !isHoldingWeaponAfterStow && !isStowingToRun && rawRunHeld;
      const autoRunDirHeld = this.runLatchedDir < 0 ? leftHeld : this.runLatchedDir > 0 ? rightHeld : false;
      if (!this.isDashing && this.dashAutoRunTimer > 0) {
        if (isHoldingWeaponAfterStow || isStowingToRun || runHeld || !autoRunDirHeld) {
          this.dashAutoRunTimer = 0;
          if (!runHeld) this.runLatchedDir = 0;
        } else {
          this.dashAutoRunTimer = Math.max(0, this.dashAutoRunTimer - dt);
        }
      }
      const effectiveRunHeld =
        !isHoldingWeaponAfterStow &&
        !isStowingToRun &&
        (runHeld || this.dashAutoRunTimer > 0);
      const isStowingWithRunSprite = isStowingToRun && Boolean(this.runStowUseRunSprite);
      if (!this.isBlocking && (!isStowingToRun || isStowingWithRunSprite)) {
        moveX = rawMoveX;
        moveY = rawMoveY;
        if (effectiveRunHeld || isStowingWithRunSprite) {
          if (moveX !== 0) {
            this.runLatchedDir = moveX < 0 ? -1 : 1;
          } else if (this.runLatchedDir !== 0) {
            moveX = this.runLatchedDir;
          }
        } else {
          this.runLatchedDir = 0;
        }
      } else if (!isStowingToRun) {
        this.dashAutoRunTimer = 0;
        this.runLatchedDir = 0;
      }

      const isRunning = effectiveRunHeld && !isAttacking && !this.isPistolAiming;
      const maxSpeed = isStowingWithRunSprite ? 156 : isStowingToRun ? 0 : isRunning ? 175 : 78;
      const accel = isRunning ? 1450 : isStowingWithRunSprite ? 1320 : 980;
      const friction = 1180;
      const moveLen = Math.hypot(moveX, moveY);
      this.isMoveInputHeld = moveLen > 0;
      const targetVx = moveLen > 0 ? (moveX / moveLen) * maxSpeed : 0;
      const targetVy = moveLen > 0 ? (moveY / moveLen) * maxSpeed * C.Y_SPEED_RATIO : 0;
      const rate = (moveLen > 0 ? accel : friction) * dt;
      let vx = this.player.body.velocity.x;
      let vy = this.playerVy || 0;

      if (this.isDashing) {
        if (this.isBlocking || (this.dashForm === 'knight') !== (appState.form === 'knight')) {
          this.isDashing = false;
          this.dashTimer = 0;
          this.dashIsDodge = false;
          this.dashIsBackward = false;
          this.dashIsStab = false;
          this.dashStabHitDone = false;
          this.dashStabTarget = null;
          if (this.humanDashSprite) {
            this.humanDashSprite.anims.stop();
            this.humanDashSprite.setFrame(0);
          }
          if (this.humanDodgeBackSprite) {
            this.humanDodgeBackSprite.anims.stop();
            this.humanDodgeBackSprite.setFrame(0);
          }
          if (this.humanDashStabSprite) {
            this.humanDashStabSprite.anims.stop();
            this.humanDashStabSprite.setFrame(0);
          }
          if (this.knightDashSprite) {
            this.knightDashSprite.anims.stop();
            this.knightDashSprite.setFrame(0);
          }
        } else if (this.dashIsStab) {
          const stabDur = C.DASH_STAB_DURATION || 0.44;
          this.dashTimer = Math.max(0, this.dashTimer - dt);
          const stabProgress = Math.min(1, Math.max(0, 1 - this.dashTimer / stabDur));
          const liveTarget = this.getDashStabTargetPos ? this.getDashStabTargetPos(this.dashStabTarget) : null;
          const stopDist = C.DASH_STAB_STOP_DIST || 26;
          let moveSpeedX = 0;
          let moveSpeedY = 0;
          if (stabProgress < 0.08) {
            // Frame 0: subtle crouch anticipation
            const t = stabProgress / 0.08;
            moveSpeedX = 48 + t * 52;
          } else if (stabProgress < 0.38) {
            // Frames 1-3: explosive smooth lunge toward enemy, tapering cleanly at stab distance
            const t = (stabProgress - 0.08) / 0.30;
            const curve = Math.sin(t * Math.PI * 0.5);
            const burst = 290 * (0.62 + 0.38 * curve);
            if (liveTarget && this.player) {
              const distAlong = (liveTarget.x - this.player.x) * this.dashDir;
              const gap = distAlong - stopDist;
              if (gap <= 2) {
                moveSpeedX = Math.max(0, gap * 4);
              } else {
                const taper = Math.min(1, gap / 28);
                moveSpeedX = Math.max(24, burst * taper);
              }
            } else {
              moveSpeedX = burst * (1 - t * 0.25);
            }
          } else if (stabProgress < 0.62) {
            // Frames 4-5: crisp stab follow-through & retract glide
            const t = (stabProgress - 0.38) / 0.24;
            const easeOut = (1 - t) * (1 - t);
            moveSpeedX = 42 * easeOut;
          } else {
            // Frames 6-7: planted recovery
            moveSpeedX = 0;
          }
          if (liveTarget && this.player && stabProgress < 0.42) {
            const dy = liveTarget.y - this.playerGroundY;
            if (Math.abs(dy) > 1.5) {
              moveSpeedY = Phaser.Math.Clamp(dy * 7.5, -135, 135);
            }
          }
          vx = this.dashDir * moveSpeedX;
          vy = moveSpeedY;
          this.facing = this.dashDir || this.facing;
          if (this.humanDashStabSprite) {
            this.humanDashStabSprite.setAlpha(1);
          }
          if (!this.dashStabHitDone && stabProgress >= (C.DASH_STAB_HIT_PROGRESS || 0.36)) {
            this.performDashStabHit();
          }
          if (this.dashTimer <= 0) {
            this.finishDash();
          }
        } else {
          this.dashTimer = Math.max(0, this.dashTimer - dt);
          const dashProgress = 1 - this.dashTimer / C.DASH_DURATION;
          const runFactor = 175 / C.DASH_SPEED;
          const dashDirHeld = this.dashDir < 0 ? leftHeld : this.dashDir > 0 ? rightHeld : false;
          const keepRunAfterDash = !isHoldingWeapon && ((runHeld && this.runLatchedDir === this.dashDir) || dashDirHeld);
          const startFactor = runHeld && this.runLatchedDir === this.dashDir ? runFactor : 0.55;
          const endMinFactor = keepRunAfterDash ? runFactor : dashDirHeld && isHoldingWeapon ? 78 / C.DASH_SPEED : 0.08;
          let speedFactor;
          if (this.dashIsBackward) {
            // Smooth grounded backdash glide (quick impulse + ease-out deceleration, no abrupt plateau drop)
            if (dashProgress < 0.12) {
              const t = dashProgress / 0.12;
              speedFactor = 0.75 + (1 - (1 - t) * (1 - t)) * 0.28;
            } else {
              const t = Math.min(1, (dashProgress - 0.12) / 0.88);
              const easeOut = 1 - t * t;
              const backEnd = dashDirHeld && !isHoldingWeapon ? 78 / C.DASH_SPEED : 0.06;
              speedFactor = Math.max(backEnd, backEnd + (1.03 - backEnd) * easeOut);
            }
          } else {
            speedFactor =
              dashProgress < 0.14
                ? startFactor + (dashProgress / 0.14) * (1 - startFactor)
                : dashProgress < 0.72
                  ? 1.0
                  : Math.max(endMinFactor, 1 - (dashProgress - 0.72) / 0.28);
          }
          const diagScale = this.dashDir !== 0 && (this.dashDirY || 0) !== 0 ? Math.SQRT1_2 : 1;
          vx = this.dashDir * C.DASH_SPEED * speedFactor * diagScale;
          vy = (this.dashDirY || 0) * C.DASH_SPEED * speedFactor * C.Y_SPEED_RATIO * diagScale;
          const activeCombatEnemy = this.getNearestCombatEnemy ? this.getNearestCombatEnemy() : null;
          if ((this.dashIsDodge || this.dashIsBackward) && activeCombatEnemy && this.player) {
            this.facing = activeCombatEnemy.x >= this.player.x ? 1 : -1;
          } else if (this.dashDir !== 0) {
            this.facing = this.dashDir;
          }
          const activeDashSprite =
            this.dashForm === 'knight'
              ? this.knightDashSprite
              : this.dashIsBackward && this.humanDodgeBackSprite
                ? this.humanDodgeBackSprite
                : this.humanDashSprite;
          if (activeDashSprite) {
            activeDashSprite.setAlpha(this.dashIsDodge && this.isDashing ? 0.68 : 1);
          }
          if (this.dashTimer <= 0) {
            this.finishDash();
          }
        }
      } else if (this.isHumanPickingUp) {
        vx = 0;
        vy = 0;
      } else {
        if (this.humanJumpActive && this.playerJumpZ > 0.5 && appState.form !== 'knight') {
          if (moveX !== 0) {
            const steerDir = moveX < 0 ? -1 : 1;
            const airSpeed = Math.max(isRunning ? 175 : 132, this.humanJumpTakeoffSpeed || 0);
            this.humanJumpDir = steerDir;
            this.humanJumpIsVertical = false;
            this.humanJumpTakeoffSpeed = airSpeed;
            const airTargetVx = steerDir * airSpeed;
            const airAccel = 1650 * dt;
            if (Math.abs(airTargetVx - vx) <= airAccel) {
              vx = airTargetVx;
            } else {
              vx += Math.sign(airTargetVx - vx) * airAccel;
            }
          } else if (this.humanJumpDir !== 0) {
            const airDrag = 240 * dt;
            if (Math.abs(vx) <= airDrag) {
              vx = 0;
            } else {
              vx -= Math.sign(vx) * airDrag;
            }
          } else if (Math.abs(targetVx - vx) <= rate) {
            vx = targetVx;
          } else {
            vx += Math.sign(targetVx - vx) * rate;
          }
        } else if (Math.abs(targetVx - vx) <= rate) {
          vx = targetVx;
        } else {
          vx += Math.sign(targetVx - vx) * rate;
        }
        if (Math.abs(targetVy - vy) <= rate) {
          vy = targetVy;
        } else {
          vy += Math.sign(targetVy - vy) * rate;
        }

        if (this.isPistolAiming) {
          this.facing = this.pistolAimX < this.player.x ? -1 : 1;
        } else if (this.isTeleportAiming && appState.form !== 'knight') {
          this.facing = this.teleportAimX < this.player.x ? -1 : this.teleportAimX > this.player.x ? 1 : this.facing;
        } else if (this.isHumanThrowing && appState.form !== 'knight') {
          if (this.humanAirThrowFacing) this.facing = this.humanAirThrowFacing;
        } else if (this.humanAirThrowFacing && (this.playerJumpZ || 0) > 0.5 && appState.form !== 'knight') {
          this.facing = this.humanAirThrowFacing;
        } else {
          const combatEnemy = this.getNearestCombatEnemy ? this.getNearestCombatEnemy() : null;
          if (combatEnemy && this.player) {
            this.facing = combatEnemy.x >= this.player.x ? 1 : -1;
          } else if (moveX !== 0) {
            this.facing = moveX < 0 ? -1 : 1;
          }
        }
      }
      this.playerVy = vy;
      const walkMinY = this.inBedroom
        ? C.BEDROOM_MIN_Y
        : this.inTrainingArena
          ? C.TRAINING_MIN_Y
          : this.inLorong
            ? C.LORONG_MIN_Y
            : this.inKompleks
              ? C.KOMPLEKS_MIN_Y
              : C.ROAD_MIN_Y;
      const walkMaxY = this.inBedroom
        ? C.BEDROOM_MAX_Y
        : this.inTrainingArena
          ? C.TRAINING_MAX_Y
          : this.inLorong
            ? C.LORONG_MAX_Y
            : this.inKompleks
              ? C.KOMPLEKS_MAX_Y
              : C.ROAD_MAX_Y;
      const prevX = this.player.x;
      const rawNextX = prevX + vx * playerFallDt;
      const prevPlayerGroundY = this.playerGroundY;
      const rawNextGroundY = this.playerGroundY + vy * playerFallDt;
      this.playerGroundY = Phaser.Math.Clamp(rawNextGroundY, walkMinY, walkMaxY);
      if ((rawNextGroundY <= walkMinY && vy < 0) || (rawNextGroundY >= walkMaxY && vy > 0)) {
        vy = 0;
      }
      if (!this.isPlayerDying && this.inBedroom) {
        let nextX = Phaser.Math.Clamp(rawNextX, C.BEDROOM_MIN_X, C.BEDROOM_MAX_X);
        if (PG.devWalkable && PG.devWalkable.hasCustomMask && PG.devWalkable.hasCustomMask()) {
          const resolved = PG.devWalkable.resolvePosition(
            prevX,
            prevPlayerGroundY,
            rawNextX,
            this.playerGroundY,
          );
          nextX = resolved.x;
          this.playerGroundY = resolved.y;
          if (resolved.blockedX) {
            if (Math.abs(nextX - prevX) < 0.05) nextX = prevX;
            vx = 0;
          }
          if (resolved.blockedY) {
            if (Math.abs(this.playerGroundY - prevPlayerGroundY) < 0.05) {
              this.playerGroundY = prevPlayerGroundY;
            }
            vy = 0;
          }
        } else {
          const bedLeft = C.BEDROOM_BED_MIN_X - C.BEDROOM_BED_PLAYER_RX;
          const bedFrontY = C.BEDROOM_BED_MAX_Y;
          const bedSpanY = bedFrontY - C.BEDROOM_BED_BACK_Y;
          const getBedRight = (y) => {
            const t = bedSpanY > 0 ? Phaser.Math.Clamp((bedFrontY - y) / bedSpanY, 0, 1) : 0;
            return (
              C.BEDROOM_BED_MAX_X +
              (C.BEDROOM_BED_BACK_RIGHT_X - C.BEDROOM_BED_MAX_X) * t +
              C.BEDROOM_BED_PLAYER_RX
            );
          };
          const bedRight = getBedRight(this.playerGroundY);
          if (nextX > bedLeft && nextX < bedRight && this.playerGroundY < bedFrontY) {
            const prevBedRight = getBedRight(prevPlayerGroundY);
            const cameFromLeft = prevX <= bedLeft + 0.5;
            const cameFromRight = prevX >= prevBedRight - 0.5;
            const cameFromFront = prevPlayerGroundY >= bedFrontY - 0.5;
            if (cameFromFront && !cameFromLeft && !cameFromRight) {
              this.playerGroundY = bedFrontY;
              vy = Math.max(0, vy);
            } else if (cameFromLeft && !cameFromFront) {
              nextX = bedLeft;
              vx = Math.min(0, vx);
            } else if (cameFromRight && !cameFromFront) {
              nextX = bedRight;
              vx = Math.max(0, vx);
            } else {
              const penLeft = nextX - bedLeft;
              const penRight = bedRight - nextX;
              const penFront = bedFrontY - this.playerGroundY;
              if (penFront <= penLeft && penFront <= penRight) {
                this.playerGroundY = bedFrontY;
                vy = Math.max(0, vy);
              } else if (penLeft <= penRight) {
                nextX = bedLeft;
                vx = Math.min(0, vx);
              } else {
                nextX = bedRight;
                vx = Math.max(0, vx);
              }
            }
          }
          // Cegah ping-pong saat sudah menempel tepat di tepi tempat tidur atau batas ruangan
          if (
            this.playerGroundY < bedFrontY - 0.5 &&
            Math.abs(nextX - bedLeft) <= 0.5 &&
            vx > 0
          ) {
            vx = 0;
          } else if (
            this.playerGroundY < bedFrontY - 0.5 &&
            Math.abs(nextX - getBedRight(this.playerGroundY)) <= 0.5 &&
            vx < 0
          ) {
            vx = 0;
          }
          if (
            nextX > bedLeft + 0.5 &&
            nextX < getBedRight(this.playerGroundY) - 0.5 &&
            Math.abs(this.playerGroundY - bedFrontY) <= 0.5 &&
            vy < 0
          ) {
            vy = 0;
          }
          if (
            (rawNextX <= C.BEDROOM_MIN_X && vx < 0) ||
            (rawNextX >= C.BEDROOM_MAX_X && vx > 0)
          ) {
            vx = 0;
          }
        }
        if (nextX !== prevX) {
          this.player.setX(nextX);
        }
      } else if (!this.isPlayerDying && this.inTrainingArena) {
        const resolved = this.resolveCharacterCollision(
          rawNextX,
          this.playerGroundY,
          8.5,
          4.5,
          'player',
          vx > 0 ? 1 : vx < 0 ? -1 : 0,
        );
        const nextX = Phaser.Math.Clamp(resolved.x, C.TRAINING_MIN_X, C.TRAINING_MAX_X);
        this.playerGroundY = Phaser.Math.Clamp(resolved.y, C.TRAINING_MIN_Y, C.TRAINING_MAX_Y);
        if (
          (rawNextX <= C.TRAINING_MIN_X && vx < 0) ||
          (rawNextX >= C.TRAINING_MAX_X && vx > 0)
        ) {
          vx = 0;
        }
        if (nextX !== prevX) {
          const dx = nextX - prevX;
          this.player.setX(nextX);
          if (this.player.body) {
            this.player.body.x += dx;
            this.player.body.prev.x += dx;
          }
        }
      } else if (!this.isPlayerDying && this.inLorong) {
        const resolved = this.resolveCharacterCollision(
          rawNextX,
          this.playerGroundY,
          8.5,
          4.5,
          'player',
          vx > 0 ? 1 : vx < 0 ? -1 : 0,
        );
        const nextX = Phaser.Math.Clamp(resolved.x, C.LORONG_MIN_X, C.LORONG_MAX_X);
        this.playerGroundY = Phaser.Math.Clamp(resolved.y, C.LORONG_MIN_Y, C.LORONG_MAX_Y);
        if (
          (rawNextX <= C.LORONG_MIN_X && vx < 0) ||
          (rawNextX >= C.LORONG_MAX_X && vx > 0)
        ) {
          vx = 0;
        }
        if (nextX !== prevX) {
          const dx = nextX - prevX;
          this.player.setX(nextX);
          if (this.player.body) {
            this.player.body.x += dx;
            this.player.body.prev.x += dx;
          }
        }
      } else if (!this.isPlayerDying && this.inKompleks) {
        const resolved = this.resolveCharacterCollision(
          rawNextX,
          this.playerGroundY,
          8.5,
          4.5,
          'player',
          vx > 0 ? 1 : vx < 0 ? -1 : 0,
        );
        const nextX = Phaser.Math.Clamp(resolved.x, C.KOMPLEKS_MIN_X, C.KOMPLEKS_MAX_X);
        this.playerGroundY = Phaser.Math.Clamp(resolved.y, C.KOMPLEKS_MIN_Y, C.KOMPLEKS_MAX_Y);
        if (
          (rawNextX <= C.KOMPLEKS_MIN_X && vx < 0) ||
          (rawNextX >= C.KOMPLEKS_MAX_X && vx > 0)
        ) {
          vx = 0;
        }
        if (nextX !== prevX) {
          const dx = nextX - prevX;
          this.player.setX(nextX);
          if (this.player.body) {
            this.player.body.x += dx;
            this.player.body.prev.x += dx;
          }
        }
      } else if (!this.isPlayerDying) {
        this.riderLeashNoticeTimer = Math.max(0, (this.riderLeashNoticeTimer || 0) - dt);
        const preResolveY = this.playerGroundY;
        const resolved = this.resolveCharacterCollision(
          rawNextX,
          preResolveY,
          8.5,
          4.5,
          'player',
          vx > 0 ? -1 : vx < 0 ? 1 : 0,
        );
        let nextX = resolved.x;
        if ((nextX < rawNextX - 0.001 && vx > 0) || (nextX > rawNextX + 0.001 && vx < 0)) {
          vx = 0;
        }
        if (
          (resolved.y < preResolveY - 0.001 && vy > 0) ||
          (resolved.y > preResolveY + 0.001 && vy < 0)
        ) {
          vy = 0;
        }
        this.playerGroundY = resolved.y;

        const leash = this.getRiderDialogueLeash();
        if (leash) {
          const clampedX = Phaser.Math.Clamp(nextX, leash.minX, leash.maxX);
          const wasClamped = clampedX !== nextX;
          const pushingOut =
            (clampedX <= leash.minX + 0.5 && vx < 0) || (clampedX >= leash.maxX - 0.5 && vx > 0);
          nextX = clampedX;
          if (wasClamped || pushingOut) {
            if (pushingOut) {
              vx = 0;
            }
            if (this.riderLeashNoticeTimer <= 0) {
              this.riderLeashNoticeTimer = 1.6;
              this.showNotice('Bicara dulu dengan pengendara motor!');
            }
          }
        } else if (appState.location === 'city') {
          this.cityReturnNoticeTimer = Math.max(0, (this.cityReturnNoticeTimer || 0) - dt);
          const minCityX = this.getCityKompleksReturnX();
          if (this.isExitingCity) {
            nextX = Math.max(nextX, minCityX);
            vx = 0;
          } else if (nextX <= minCityX) {
            nextX = minCityX;
            if (vx < 0) {
              vx = 0;
              if (!this.canReturnCityToKompleks() && this.cityReturnNoticeTimer <= 0) {
                this.cityReturnNoticeTimer = 1.6;
                this.showNotice('Selesaikan situasi di sini dulu!');
              }
            }
          }
        }
        if (nextX !== prevX) {
          this.player.setX(nextX);
        }
      }
      this.playerVy = vy;
      this.player.setVelocity(vx, 0);
      this.player.setFlipX(this.facing === -1);

      // Lompat (tombol K) di atas posisi jalur Y saat ini dengan coyote time & jump buffer
      const onGround = this.playerJumpZ <= 0.5;
      if (onGround) {
        this.coyoteTimer = 0.09;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      const jumpLocked = Date.now() < (appState.jumpLockUntil || 0);
      const jumpDown = Boolean(
        !tutFreeze &&
          !jumpLocked &&
          !this.isBlocking &&
          !this.isDashing &&
          (appState.keyJump ||
            (this.keys.space && this.keys.space.isDown) ||
            (this.keys.jumpK && this.keys.jumpK.isDown) ||
            appState.touchJump),
      );
      const jumpJustPressed = jumpDown && !this.prevJumpDown;
      this.prevJumpDown = jumpDown;

      if (jumpLocked) {
        this.jumpBufferTimer = 0;
      } else if (jumpJustPressed) {
        this.jumpBufferTimer = 0.11;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.playerJumpVz = -C.JUMP_VELOCITY;
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        const jumpDir = leftHeld && !rightHeld ? -1 : rightHeld && !leftHeld ? 1 : 0;
        if (appState.form !== 'knight') {
          this.humanJumpActive = true;
          this.humanJumpElapsed = 0;
          this.humanJumpDir = jumpDir;
          this.humanJumpIsVertical = jumpDir === 0;
          this.humanJumpTakeoffSpeed = jumpDir !== 0 ? (isRunning ? 175 : 132) : 0;
          this.humanJumpLandingTimer = 0;
          this.humanJumpLandingElapsed = 0;
          this.humanFallActive = false;
          this.humanFallLandingTimer = 0;
          this.humanFallLandingElapsed = 0;
          this.humanFallPeakZ = 0;
          if (jumpDir !== 0) {
            this.facing = jumpDir;
            this.player.setVelocityX(jumpDir * this.humanJumpTakeoffSpeed);
          }
        }
        PG.audio.playSfx('jump');
      }

      if (this.humanJumpLandingTimer > 0) {
        this.humanJumpLandingElapsed = (this.humanJumpLandingElapsed || 0) + dt;
        this.humanJumpLandingTimer = Math.max(0, this.humanJumpLandingTimer - dt);
        if (
          appState.form === 'knight' ||
          this.isDashing ||
          this.isBlocking ||
          this.isDrinking ||
          this.isHumanPickingUp ||
          this.isHumanThrowing ||
          (this.humanJumpLandingElapsed >= 0.1 &&
            (this.isMoveInputHeld || this.isPunching || this.shootAnimTimer > 0))
        ) {
          this.humanJumpLandingTimer = 0;
          this.humanJumpLandingElapsed = 0;
          this.humanJumpIsVertical = false;
        }
        if (this.humanJumpLandingTimer <= 0) {
          this.humanJumpIsVertical = false;
        }
      }
      if (this.humanJumpActive && (appState.form === 'knight' || this.isDashing || this.isBlocking)) {
        this.humanJumpActive = false;
        this.humanJumpDir = 0;
        this.humanJumpIsVertical = false;
        this.humanJumpTakeoffSpeed = 0;
      }
      if (this.humanFallLandingTimer > 0) {
        this.humanFallLandingElapsed = (this.humanFallLandingElapsed || 0) + dt;
        this.humanFallLandingTimer = Math.max(0, this.humanFallLandingTimer - dt);
        if (
          appState.form === 'knight' ||
          this.isDashing ||
          this.isBlocking ||
          this.isDrinking ||
          this.isHumanPickingUp ||
          this.isHumanThrowing ||
          (this.humanFallLandingElapsed >= 0.18 &&
            (this.isMoveInputHeld || this.isPunching || this.shootAnimTimer > 0))
        ) {
          this.humanFallLandingTimer = 0;
          this.humanFallLandingElapsed = 0;
        }
      }
      if (this.playerJumpZ > 0 || this.playerJumpVz > 0) {
        let jumpGrav = C.GRAVITY_Y;
        if (this.humanTeleportHangTimer > 0) {
          const hangDur = Math.max(0.01, this.humanTeleportHangDuration || 0.18);
          const hangFrac = Phaser.Math.Clamp(this.humanTeleportHangTimer / hangDur, 0, 1);
          const ease = 1 - hangFrac;
          jumpGrav = C.GRAVITY_Y * (0.16 + 0.84 * ease * ease);
          this.humanTeleportHangTimer = Math.max(0, this.humanTeleportHangTimer - dt);
        } else {
          const takeoffVz = Math.max(120, Math.abs(C.JUMP_VELOCITY || 212));
          const vzNorm = this.playerJumpVz / takeoffVz;
          if (!jumpDown && this.playerJumpVz > 35) {
            // Variasi tinggi lompatan halus tanpa patah (pengganti cut *= 0.65 per frame)
            jumpGrav *= 1.55;
          } else if (Math.abs(vzNorm) < 0.28) {
            // Hang-time ringan di puncak agar transisi naik -> turun terasa fluid
            const apexW = 1 - Math.abs(vzNorm) / 0.28;
            jumpGrav *= 1 - 0.14 * apexW * apexW;
          }
        }
        this.playerJumpVz -= jumpGrav * playerFallDt;
        this.playerJumpZ += this.playerJumpVz * playerFallDt;
        if (this.humanJumpActive) {
          this.humanJumpElapsed = (this.humanJumpElapsed || 0) + dt;
        }
        if (this.playerJumpZ > 0.5) {
          this.humanFallPeakZ = Math.max(this.humanFallPeakZ || 0, this.playerJumpZ);
          if (
            appState.form !== 'knight' &&
            !this.humanJumpActive &&
            (this.playerJumpVz < 0 || this.humanFallActive)
          ) {
            this.humanFallActive = true;
            this.humanFallLandingTimer = 0;
            this.humanFallLandingElapsed = 0;
          }
        }
        if (this.playerJumpZ <= 0) {
          this.playerJumpZ = 0;
          this.playerJumpVz = 0;
          this.humanTeleportHangTimer = 0;
          this.humanAirThrowFacing = 0;
          if (appState.form !== 'knight' && this.humanJumpActive) {
            this.humanJumpLandingDuration = 0.28;
            this.humanJumpLandingTimer = this.humanJumpLandingDuration;
            this.humanJumpLandingElapsed = 0;
            this.humanJumpActive = false;
            this.humanJumpDir = 0;
            this.humanJumpTakeoffSpeed = 0;
          } else if (
            appState.form !== 'knight' &&
            this.humanFallActive &&
            (this.humanFallPeakZ || 0) >= 24
          ) {
            this.humanFallLandingDuration = 0.42;
            this.humanFallLandingTimer = this.humanFallLandingDuration;
            this.humanFallLandingElapsed = 0;
          }
          this.humanFallActive = false;
          this.humanFallPeakZ = 0;
        }
      } else if (this.humanJumpActive && this.playerJumpZ <= 0.5) {
        this.humanAirThrowFacing = 0;
        this.humanJumpActive = false;
        this.humanJumpDir = 0;
        this.humanJumpTakeoffSpeed = 0;
        this.humanJumpLandingDuration = 0.28;
        this.humanJumpLandingTimer = this.humanJumpLandingDuration;
        this.humanJumpLandingElapsed = 0;
      } else if (this.humanFallActive && this.playerJumpZ <= 0.5) {
        this.humanAirThrowFacing = 0;
        this.humanTeleportHangTimer = 0;
        if (appState.form !== 'knight' && (this.humanFallPeakZ || 0) >= 24) {
          this.humanFallLandingDuration = 0.42;
          this.humanFallLandingTimer = this.humanFallLandingDuration;
          this.humanFallLandingElapsed = 0;
        }
        this.humanFallActive = false;
        this.humanFallPeakZ = 0;
      }
      this.player.y = this.playerGroundY - this.playerJumpZ;
      const moveSpeed = Math.hypot(vx, vy);
      const isMoving = moveSpeed > 8;

      // Menembak / menyerang
      const freshShootTap = shootHeld && !this.prevShootHeld;
      this.prevShootHeld = shootHeld;
      if (this.inBedroom || this.inKompleks) {
        this.knightPunchBuffered = false;
      } else if (this.isDashing) {
        this.knightPunchBuffered = false;
      } else if (appState.form === 'knight' && appState.knightWeapon === 'unarmed') {
        if (freshShootTap && this.fireCooldown > 0) {
          this.knightPunchBuffered = true;
        }
        if ((freshShootTap || this.knightPunchBuffered) && this.fireCooldown <= 0) {
          this.knightPunchBuffered = false;
          this.tryAttack();
        }
      } else if (isPistolMode) {
        this.knightPunchBuffered = false;
        if (freshShootTap) {
          this.tryAttack();
        }
      } else if (appState.form !== 'knight' && (appState.weapon === 'knife' || appState.weapon === 'unarmed')) {
        this.knightPunchBuffered = false;
        // Presisi 1 ketukan = 1 serangan (pukulan / tebasan belati) tanpa auto-combo saat tombol ditahan
        if (freshShootTap) {
          this.tryAttack();
        } else if ((this.attackBufferTimer || 0) > 0 && this.fireCooldown <= 0) {
          this.attackBufferTimer = 0;
          this.tryAttack();
        }
      } else {
        this.knightPunchBuffered = false;
        if (shootHeld || ((this.attackBufferTimer || 0) > 0 && this.fireCooldown <= 0)) {
          this.tryAttack();
        }
      }

      // Animasi karakter & status HUD
      const isKnight = appState.form === 'knight';
      const isKnife = appState.weapon === 'knife';
      const isPistol = appState.weapon === 'pistol';
      const isMelee = isKnight || isKnife;
      const animPrefix = this.getAnimPrefix();
      const attackLabel = isMelee ? 'TEBAS' : isPistol ? 'TEMBAK' : 'PUKUL';
      const attackAnim = isKnife ? `${animPrefix}-slash` : `${animPrefix}-shoot`;

      if (this.isBlocking) {
        appState.actionLabel = 'TANGKIS';
      } else if (this.isDashing) {
        appState.actionLabel = 'DASH';
      } else if (isKnight) {
        if (this.knightSwordPhase === 'summoning' || this.knightSwordPhase === 'sheathing') {
          appState.actionLabel = 'SIAGA';
        } else if (this.knightSwordPhase === 'slashing') {
          appState.actionLabel = 'TEBAS';
        } else if (this.isKnightFighting || this.shootAnimTimer > 0) {
          appState.actionLabel = 'PUKUL';
        } else if (!onGround) {
          appState.actionLabel = 'LOMPAT';
        } else if (isMoving) {
          appState.actionLabel = isRunning ? 'LARI' : 'JALAN';
        } else {
          appState.actionLabel = 'SIAGA';
        }
      } else if (this.isHumanPickingUp) {
        appState.actionLabel = 'AMBIL';
      } else if (this.isHumanThrowing) {
        appState.actionLabel = 'LEMPAR';
      } else if (this.humanPistolPhase === 'drawing' || this.humanPistolPhase === 'holstering') {
        appState.actionLabel = 'SIAGA';
      } else if (this.humanKnifePhase === 'drawing' || this.humanKnifePhase === 'sheathing') {
        appState.actionLabel = 'SIAGA';
      } else if (isMelee && this.shootAnimTimer > 0) {
        this.player.play(attackAnim, true);
        appState.actionLabel = attackLabel;
      } else if (!onGround) {
        this.player.play(`${animPrefix}-jump`, true);
        appState.actionLabel = this.shootAnimTimer > 0 ? attackLabel : 'LOMPAT';
      } else if (this.shootAnimTimer > 0) {
        this.player.play(attackAnim, true);
        appState.actionLabel = attackLabel;
      } else if (isMoving) {
        this.player.play(`${animPrefix}-walk`, true);
        appState.actionLabel = isRunning ? 'LARI' : 'JALAN';
      } else {
        this.player.play(`${animPrefix}-idle`, true);
        appState.actionLabel = 'SIAGA';
      }
      this.syncActiveFormSprite(timeSec, onGround, isMoving ? moveSpeed : 0, isRunning);
      if (this.updatePlayerThreatSense) {
        this.updatePlayerThreatSense(timeSec);
      }
      if (this.transformTimer > 0) {
        this.updateTransformEffect(dt);
        if (this.transformTimer > 0) {
          appState.actionLabel = this.transformMode === 'armor-break' ? 'ARMOR HANCUR' : 'TRANSFORM';
        }
      }
      const playerDepthOffset = (this.playerGroundY - C.ROAD_MIN_Y) * 0.01;
      const activeSprite = this.getActiveDisplaySprite();
      if (activeSprite) activeSprite.setDepth(4 + playerDepthOffset);
      PG.hud.syncHud();

      // Bayangan di tanah menempel di bawah kedua sol sepatu dan mengecil saat melompat
      const heightAboveGround = this.playerJumpZ;
      const shadowScale = Math.max(0.45, 1 - heightAboveGround / 95);
      this.playerShadow.setPosition(this.player.x, this.playerGroundY - 0.8);
      this.playerShadow.setDepth(3 + playerDepthOffset);
      this.playerShadow.setScale(((isMoving ? 28 : 34) * shadowScale) / 48, 0.42 * shadowScale);
      this.playerShadow.setAlpha(0.86 * shadowScale);

      this.updateCamera(dt);
      if (this.isTeleportAiming) {
        this.updateKnightTeleportAim(timeSec);
      }
      if (this.humanTeleportWeaponActive && this.updateHumanTeleportWeapon) {
        this.updateHumanTeleportWeapon(dt, timeSec);
      }
      if (PG.skipHold && PG.skipHold.sync) PG.skipHold.sync();
      if (this.teleportLockedNoticeTimer > 0) {
        this.teleportLockedNoticeTimer = Math.max(0, this.teleportLockedNoticeTimer - rawDt);
      }
      if (this.lorongPunchWarnTimer > 0) {
        this.lorongPunchWarnTimer = Math.max(0, this.lorongPunchWarnTimer - rawDt);
      }
      if (this.pendingHumanTeleportInfoPopup && !this.isTeleporting) {
        this.openHumanTeleportInfoPopup();
      }
      if (this.lorongOutroPending && !appState.lorongOutroDone && !this.isPlayerDying && !this.isExitingLorong) {
        this.syncKosGirlTalkIndicator();
      } else if (this.kosGirlTalkEl && !this.kosGirlTalkEl.hidden) {
        this.kosGirlTalkEl.hidden = true;
      }
      if (this.syncLorongDoorLockSfx) {
        this.syncLorongDoorLockSfx(rawDt);
      }
      this.updateHumanTeleportTutorial(rawDt);
      this.updateHumanMeleeTutorial(rawDt);
      this.updateCityMaskTutorial(rawDt);
      this.updateBegalCombatTutorial(rawDt);
      this.syncHumanTutorialDim(rawDt);
      if (this.isPistolAiming) {
        this.updatePistolAim(timeSec);
      }

      // Jejak api, tumbukan monster, & hapus peluru di luar layar
      this.trailEmitter.setDepth(5);
      const viewLeft = this.cameraX - this.worldWidth / 2;
      const viewRight = this.cameraX + this.worldWidth / 2;
      const bulletList = this.bullets.getChildren();
      for (let i = bulletList.length - 1; i >= 0; i -= 1) {
        const bullet = bulletList[i];
        const bulletDir = bullet.body.velocity.x >= 0 ? 1 : -1;
        const isAimed = Boolean(bullet.getData('aimed'));
        if (Math.random() < 0.65) {
          this.trailEmitter.explode(1, bullet.x - bulletDir * 2, bullet.y);
        }
        if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
          let monsterHit = false;
          let isHeadshot = false;
          if (isAimed && this.getEnemyHitBoxes && this.evaluateAimedBulletHit) {
            const boxes = this.getEnemyHitBoxes('monster', this.monsterSprite);
            const res = this.evaluateAimedBulletHit(bullet, 'monster', boxes);
            monsterHit = res.hit;
            isHeadshot = res.isHeadshot;
          } else if (
            Math.abs(bullet.x - this.monsterSprite.x) <= 26 &&
            Math.abs((bullet.getData('groundY') ?? this.playerGroundY) - this.monsterSprite.y) <= C.BULLET_LANE_HIT_TOLERANCE &&
            bullet.y >= this.monsterSprite.y - 50 &&
            bullet.y <= this.monsterSprite.y + 4
          ) {
            monsterHit = true;
          }
          if (monsterHit) {
            const hitEmitter = bulletDir === 1 ? this.slashSparkRight : this.slashSparkLeft;
            if (hitEmitter) hitEmitter.explode(isHeadshot ? 8 : 4, bullet.x, bullet.y);
            bullet.destroy();
            const baseDmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
            const dmg = isAimed ? baseDmg : Math.max(1, Math.round(baseDmg / 3));
            this.damageMonster(dmg, bulletDir, false, isHeadshot);
            continue;
          }
        }
        if (this.hitExtraMonsterWithBullet && this.hitExtraMonsterWithBullet(bullet, bulletDir)) {
          continue;
        }
        if (this.hitLorongMonsterWithBullet && this.hitLorongMonsterWithBullet(bullet, bulletDir)) {
          continue;
        }
        if (this.hitExtraLorongMonsterWithBullet && this.hitExtraLorongMonsterWithBullet(bullet, bulletDir)) {
          continue;
        }
        if (this.hitBegalWithBullet(bullet, bulletDir)) {
          continue;
        }
        if (
          bullet.x < viewLeft - 20 ||
          bullet.x > viewRight + 20 ||
          bullet.y < -20 ||
          bullet.y > C.BASE_HEIGHT + 20
        ) {
          bullet.destroy();
          continue;
        }
        bullet.setData('prevX', bullet.x);
        bullet.setData('prevY', bullet.y);
      }

      if (this.inBedroom || this.inKompleks || this.inLorong || this.inTrainingArena) {
        if (this.teleportInvulnTimer > 0) {
          this.teleportInvulnTimer = Math.max(0, this.teleportInvulnTimer - dt);
        }
        if (this.playerInvulnTimer > 0) {
          this.playerInvulnTimer = Math.max(0, this.playerInvulnTimer - dt);
        }
        if (this._lastBlinkSprite && this._lastBlinkSprite.alpha < 1) {
          this._lastBlinkSprite.setAlpha(1);
          this._lastBlinkSprite = null;
        }
        const activeBedroomSprite = this.getActiveDisplaySprite();
        if (
          activeBedroomSprite &&
          activeBedroomSprite.alpha < 1 &&
          !(this.transformTimer > 0 && this.transformMode === 'armor-break') &&
          !this.isTeleporting
        ) {
          activeBedroomSprite.setAlpha(1);
        }
        if (this.inTrainingArena) {
          this.updateLorongMonster(worldDt);
          if (this.updateExtraLorongMonsters) this.updateExtraLorongMonsters(worldDt);
          this.updateMonster(worldDt);
          this.updateBegalEnemies(worldDt, timeSec);
          this.syncTrainingSummonPanel();
          this.syncTrainingGatePrompt();
        } else if (this.inBedroom) {
          this.syncBedroomDoorPrompt();
          this.syncBedroomGalonPrompt();
          this.syncBedroomRadioIndicator();
        } else if (this.inLorong) {
          this.syncLorongExitPrompt();
          this.updateKosGirl(worldDt);
          this.updateLorongMonster(worldDt);
          this.updateMonster(worldDt);
          this.updateBegalEnemies(worldDt, timeSec);
        } else {
          this.syncKompleksHomePrompt();
          this.syncKompleksLorongPrompt();
          this.syncKompleksPosterIndicator();
          this.syncKompleksExitPrompt();
          this.syncVendorTalkIndicator(dt);
          this.syncBaksoCustomerAnim(dt);
          this.syncUdinBubble(dt);
          this.syncSatpamProximity(dt);
          this.syncBengkelMechanicAnim(dt);
          this.updateUstadWalk(dt);
        }
      } else {
        this.updateMonster(worldDt);
        this.updateBegalEnemies(worldDt, timeSec);
        this.updateMotorcycle(worldDt, timeSec);
        this.syncCityReturnPrompt();
      }

      // Pantulan, putaran, & penyelesaian alami selongsong peluru di aspal
      const casingList = this.casings.getChildren();
      for (let i = casingList.length - 1; i >= 0; i -= 1) {
        const casing = casingList[i];
        const floorY = casing.getData('floorY') ?? C.GROUND_Y;
        let settled = Boolean(casing.getData('settled'));
        let rotVel = casing.getData('rotVel') || 0;

        if (!settled) {
          casing.angle += rotVel * dt;
          if (casing.y >= floorY) {
            casing.y = floorY;
            const impactVy = Math.abs(casing.body.velocity.y);
            const bounces = (casing.getData('bounces') || 0) + 1;
            casing.setData('bounces', bounces);
            const floorDepth = (Phaser.Math.Clamp(floorY, C.ROAD_MIN_Y, C.ROAD_MAX_Y) - C.ROAD_MIN_Y) * 0.01;
            casing.setDepth(3.05 + floorDepth);

            if (impactVy > 22 && bounces <= 3) {
              const rest = 0.34 + Math.random() * 0.1;
              casing.setVelocity(
                casing.body.velocity.x * (0.48 + Math.random() * 0.12),
                -impactVy * rest,
              );
              rotVel = (Math.random() < 0.5 ? -1 : 1) * (200 + impactVy * 2.2);
              casing.setData('rotVel', rotVel);
            } else {
              settled = true;
              casing.setData('settled', true);
              casing.setData('rotVel', 0);
              casing.body.setAllowGravity(false);
              casing.setVelocity(casing.body.velocity.x * 0.35, 0);
              // Rebahkan selongsong mendatar di aspal (0 atau 180 derajat)
              const norm = ((casing.angle % 360) + 360) % 360;
              casing.angle = norm > 90 && norm < 270 ? 180 : 0;
            }
          }
        } else {
          const vx = casing.body.velocity.x * Math.pow(0.08, dt);
          casing.setVelocity(Math.abs(vx) < 1.5 ? 0 : vx, 0);
          casing.y = floorY;
        }

        const life = casing.getData('life') - dt;
        casing.setData('life', life);
        if (life < 0.45) {
          casing.setAlpha(Math.max(0, life / 0.45));
        }
        if (life <= 0) {
          casing.destroy();
        }
      }
    }

  }

  Object.assign(
    PixelGunnerScene.prototype,
    PG.sceneMixins.spriteSetup,
    PG.sceneMixins.visualSync,
    PG.sceneMixins.combat,
    PG.sceneMixins.monster,
  );

  PG.PixelGunnerScene = PixelGunnerScene;
})();
