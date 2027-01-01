(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  const BASE_HEIGHT = 240;
  const ROAD_MIN_Y = 192;
  const DESERT_MIN_Y = 204;
  const ROAD_MAX_Y = 236;
  const GROUND_Y = 218;
  const BG_ROAD_TILE_ASPECT = 2000 / 1125;
  const STREET_LAMP_BASE_Y = 196;
  const STREET_LAMP_RX = 3.5;
  const STREET_LAMP_RY = 2.0;
  const LANE_HIT_TOLERANCE = 16;
  const BULLET_LANE_HIT_TOLERANCE = 4;
  const Y_SPEED_RATIO = 0.72;
  const GRAVITY_Y = 660;
  const JUMP_VELOCITY = -212;
  const BULLET_SPEED = 360;
  const PISTOL_MAX_AMMO = 12;
  const FIRE_COOLDOWN = 0.18;
  const KNIFE_COOLDOWN = 0.24;
  const PLAYER_MAX_HP = 100;
  const KNIGHT_MAX_HP = 200;
  const KNIGHT_DAMAGE_MULT = 0.5;
  const BEGAL_VS_KNIGHT_DAMAGE = 0.5;
  const KNIGHT_REGEN_PER_SEC = 3;
  const KNIGHT_MIN_TRANSFORM_HP = 100;
  const KNIGHT_TRANSFORM_MAX_HUMAN_HP = 30;
  const KNIGHT_TELEPORT_COOLDOWN = 0.35;
  const HUMAN_TELEPORT_MAX_CHARGES = 7;
  const HUMAN_TELEPORT_CHARGE_COOLDOWN = 3.0;
  const HUMAN_TELEPORT_EMPTY_COOLDOWN = 15.0;
  const DASH_DOUBLE_TAP_MS = 260;
  const DASH_DURATION = 0.34;
  const DASH_SPEED = 245;
  const DASH_COOLDOWN = 0.32;
  const DASH_AUTO_RUN_DURATION = 2.0;
  const DASH_STAB_TRIGGER_MAX_DX = 52;
  const DASH_STAB_TRIGGER_MAX_DY = 14;
  const DASH_STAB_DURATION = 0.44;
  const DASH_STAB_HIT_PROGRESS = 0.36;
  const DASH_STAB_REACH = 56;
  const DASH_STAB_DAMAGE = 9;
  const DASH_STAB_STOP_DIST = 24;
  const MONSTER_ENABLED = false; // Sementara disembunyikan untuk dijadikan final boss
  const MONSTER_BASE_HP = 72; // 3x HP semula (24 * 3)
  const MONSTER_ATTACK_DMG = 54; // 1.5x damage sebelumnya (36 * 1.5)
  const PIXELS_PER_METER = 24;
  const MOTORCYCLE_TRIGGER_METERS = 25;
  const RIDER_DIALOGUE_MAX_DISTANCE_METERS = 10;
  const MOTORCYCLE_SPEED = 260;
  const MOTORCYCLE_AFTER_OVERTAKE_DELAY = 2.0;
  const MOTORCYCLE_FOCUS_RIDE_DURATION = 6.0;
  const MOTORCYCLE_CONFRONT_FOCUS_DURATION = 2.0;
  const MOTORCYCLE_BEGAL_STANDOFF_PX = 62;
  const PLAYER_RELOCATE_BEGAL_DISTANCE_METERS = 30;
  const BEGAL_CUTSCENE_TRIGGER_PX = 140;
  const BEGAL_CUTSCENE_STOP_DELAY = 0.4;
  const BEGAL_DODGE_CHANCE = 0.25;
  const BEGAL_DODGE_COOLDOWN = 1.8;
  const BEGAL_DODGE_DURATION = 0.24;
  const PLAYER_DODGE_IFRAME = 0;
  const PERFECT_PARRY_WINDOW = 0.26;
  const PARRY_STAGGER_DURATION = 1.0;
  const PARRY_KNOCKBACK_PX = 30;
  const PARRY_DAMAGE_BUFF_DURATION = 2.0;
  const PARRY_DAMAGE_BUFF_MULT = 1.5;
  const ATTACK_BUFFER_WINDOW = 0.16;
  const COUNTER_WINDOW_DURATION = 1.6;
  const MAX_BEGAL_CONCURRENT_ATTACKERS = 3;
  const BEGAL_ATTACK_GAP_MIN = 0;
  const BEGAL_ENEMY_STATS = {
    celurit: {
      hp: 18,
      damage: 15,
      speed: 44,
      range: 35,
      cooldown: 0.72,
      windup: 0.72,
      strike: 0.14,
      recover: 0.36,
      telegraphColor: 0xfacc15,
      laneOffset: 0,
    },
    golok: {
      hp: 15,
      damage: 13,
      speed: 40,
      range: 33,
      cooldown: 0.82,
      windup: 0.86,
      strike: 0.16,
      recover: 0.45,
      telegraphColor: 0xfacc15,
      laneOffset: -10,
    },
    bat: {
      hp: 14,
      damage: 11,
      speed: 36,
      range: 33,
      cooldown: 0.90,
      windup: 0.96,
      strike: 0.16,
      recover: 0.52,
      telegraphColor: 0xfacc15,
      laneOffset: 10,
    },
  };
  const BURNING_TIRE_OFFSET_PX = 48;
  const BEDROOM_ASPECT = 1344 / 756;
  const BEDROOM_WORLD_W = Math.round(BASE_HEIGHT * BEDROOM_ASPECT);
  const BEDROOM_MIN_Y = 189;
  const BEDROOM_MAX_Y = 239;
  const BEDROOM_START_X = 133;
  const BEDROOM_START_Y = 204;
  const BEDROOM_DOOR_X = 399;
  const BEDROOM_DOOR_PROMPT_Y = 112;
  const BEDROOM_DOOR_TRIGGER_X = 390;
  const BEDROOM_DOOR_MAX_Y = 232;
  const BEDROOM_RADIO_X = 197;
  const BEDROOM_RADIO_PROMPT_Y = 161;
  const BEDROOM_RADIO_MAX_DX = 36;
  const BEDROOM_RADIO_MAX_Y = 216;
  const BEDROOM_GALON_X = 378;
  const BEDROOM_GALON_PROMPT_Y = 152;
  const BEDROOM_GALON_MAX_DX = 30;
  const BEDROOM_GALON_MAX_Y = 202;
  const BEDROOM_MIN_X = 0;
  const BEDROOM_MAX_X = BEDROOM_WORLD_W - 1;
  const BEDROOM_BED_MIN_X = 55.5;
  const BEDROOM_BED_MAX_X = 94;
  const BEDROOM_BED_BACK_RIGHT_X = 114;
  const BEDROOM_BED_BACK_Y = 189;
  const BEDROOM_BED_MAX_Y = 205;
  const BEDROOM_BED_PLAYER_RX = 8.5;
  const KOMPLEKS_ASPECT = 2000 / 562;
  const KOMPLEKS_SEG_W = Math.round(BASE_HEIGHT * KOMPLEKS_ASPECT);
  const KOMPLEKS_WORLD_W = KOMPLEKS_SEG_W * 2;
  const KOMPLEKS_MIN_Y = 199;
  const KOMPLEKS_MAX_Y = 238;
  const KOMPLEKS_START_X = 70;
  const KOMPLEKS_START_Y = 212;
  const KOMPLEKS_MIN_X = 12;
  const KOMPLEKS_MAX_X = KOMPLEKS_WORLD_W - 12;
  const KOMPLEKS_HOME_X = 48;
  const KOMPLEKS_HOME_PROMPT_Y = 178;
  const KOMPLEKS_HOME_TRIGGER_X = KOMPLEKS_HOME_X + 12;
  const KOMPLEKS_EXIT_X = KOMPLEKS_SEG_W + Math.round((1330 / 2000) * KOMPLEKS_SEG_W);
  const KOMPLEKS_EXIT_PROMPT_Y = 178;
  const KOMPLEKS_EXIT_TRIGGER_DX = 52;
  const KOMPLEKS_POSTER_X = KOMPLEKS_SEG_W + (1137.5 / 2000) * KOMPLEKS_SEG_W;
  const KOMPLEKS_POSTER_PROMPT_Y = 158;
  const KOMPLEKS_POSTER_MAX_DX = 28;
  const KOMPLEKS_POSTER_MAX_Y = 224;
  const KOMPLEKS_LORONG_X = KOMPLEKS_SEG_W + Math.round((708 / 2000) * KOMPLEKS_SEG_W);
  const KOMPLEKS_LORONG_PROMPT_Y = 176;
  const KOMPLEKS_LORONG_TRIGGER_DX = 30;
  const KOMPLEKS_LORONG_MAX_Y = 224;
  const LORONG_ASPECT = 1344 / 756;
  const LORONG_WORLD_W = Math.round(BASE_HEIGHT * LORONG_ASPECT);
  const LORONG_MIN_Y = 192;
  const LORONG_MAX_Y = 238;
  const LORONG_MIN_X = 14;
  const LORONG_MAX_X = LORONG_WORLD_W - 14;
  const LORONG_START_X = 52;
  const LORONG_START_Y = 212;
  const LORONG_EVENT_TRIGGER_X = 100;
  const LORONG_EXIT_X = 46;
  const LORONG_EXIT_PROMPT_Y = 172;
  const LORONG_EXIT_TRIGGER_X = 72;
  const LORONG_GIRL_START_X = 408;
  const LORONG_GIRL_TARGET_X = 207;
  const LORONG_GIRL_Y = 200;
  const LORONG_DOOR_LEFT = 194.7;
  const LORONG_DOOR_RIGHT = 218.3;
  const LORONG_DOOR_TOP = 128.3;
  const LORONG_DOOR_BOTTOM = 178.7;
  const LORONG_DOOR_CENTER_X = 206.5;
  const LORONG_DOOR_STOP_Y = 181.5;
  const LORONG_GIRL_SPEED = 11.5;
  const LORONG_GIRL_TALK_DISTANCE = Math.round(PIXELS_PER_METER * 1.75); // ~1.75 meter (42px)
  const LORONG_GIRL_SCARE_DX = 34;
  const LORONG_GIRL_SCARE_DY = 14;
  const LORONG_MONSTER_START_X = 188;
  const LORONG_MONSTER_Y = 200;
  const LORONG_MONSTER_COLLIDE_DX = 24;
  const LORONG_MONSTER_STALK_GAP_X = 32;
  const LORONG_MONSTER_STALK_SPEED = 18;
  const LORONG_MONSTER_AGGRO_DX = 92;
  const LORONG_MONSTER_CHASE_SPEED = 28;
  const LORONG_MONSTER_ATTACK_RANGE_X = 32;
  const LORONG_MONSTER_ATTACK_RANGE_Y = 12;
  const LORONG_MONSTER_ATTACK_LUNGE_SPEED = 42;
  const LORONG_MONSTER_ATTACK_COOLDOWN = 0.85;
  const LORONG_MONSTER_WALK_FPS = 10;
  const LORONG_MONSTER_ATTACK_FPS = 11.5;
  const LORONG_MONSTER_ATTACK_DAMAGE = 12;
  const LORONG_MONSTER_MAX_HP = 135; // 3x HP semula (45 * 3)
  const KOMPLEKS_VENDOR_X = 646;
  const KOMPLEKS_VENDOR_Y = 201;
  const KOMPLEKS_VENDOR_TALK_MAX_DX = 34;
  const KOMPLEKS_VENDOR_TALK_MAX_DY = 16;
  const KOMPLEKS_BAKSO_CUSTOMER_X = 536;
  const KOMPLEKS_BAKSO_CUSTOMER_Y = 190;
  const KOMPLEKS_SATPAM_X = 147;
  const KOMPLEKS_SATPAM_Y = 192;
  const KOMPLEKS_SATPAM_STAND_MAX_DX = 46;
  const KOMPLEKS_SATPAM_STAND_MAX_DY = 26;
  const KOMPLEKS_BENGKEL_X = KOMPLEKS_SEG_W + Math.round((355 / 2000) * KOMPLEKS_SEG_W);
  const KOMPLEKS_BENGKEL_Y = 194;
  const KOMPLEKS_BENGKEL_TALK_MAX_DX = 42;
  const KOMPLEKS_BENGKEL_TALK_MAX_DY = 24;
  const KOMPLEKS_USTAD_MIN_X = 120;
  const KOMPLEKS_USTAD_MAX_X = KOMPLEKS_SEG_W + Math.round((740 / 2000) * KOMPLEKS_SEG_W);
  const KOMPLEKS_USTAD_START_X = KOMPLEKS_SEG_W + Math.round((700 / 2000) * KOMPLEKS_SEG_W);
  const KOMPLEKS_USTAD_Y = 216;
  const KOMPLEKS_USTAD_SPEED = 24;
  const KOMPLEKS_USTAD_TALK_MAX_DX = 40;
  const KOMPLEKS_USTAD_TALK_MAX_DY = 20;
  const LOCATIONS = [
    { id: 'city', label: 'JALAN RAYA MALAM', shortLabel: 'JALAN RAYA' },
    { id: 'desert', label: 'GURUN SIANG', shortLabel: 'GURUN' },
  ];
  const TRAINING_WORLD_W = 427;
  const TRAINING_MIN_X = 28;
  const TRAINING_MAX_X = 398;
  const TRAINING_MIN_Y = 186;
  const TRAINING_MAX_Y = 234;
  const TRAINING_GATE_X = 143;
  const TRAINING_GATE_PROMPT_Y = 138;
  const TRAINING_GATE_TRIGGER_DX = 28;
  const TRAINING_GATE_MAX_Y = 202;
  const DAMAGE_TABLE = {
    normal: { unarmed: 1, knife: 5, pistol: 12 },
    knight: { unarmed: 8, sword: 15 },
  };
  const SAVE_KEY = 'pixelGunner_save_v1';
  const SAVES_LIST_KEY = 'pixelGunner_saves_v1';
  const MAX_SAVE_SLOTS = 8;
  const DEV_MODE_KEY = 'pixelGunner_devMode_v1';
  const DEV_OPTIONS_KEY = 'pixelGunner_devOptions_v1';
  const SELECTED_SUMMON_KEY = 'pixelGunner_selectedSummon_v1';

  PG.constants = {
    BASE_HEIGHT,
    ROAD_MIN_Y,
    DESERT_MIN_Y,
    ROAD_MAX_Y,
    GROUND_Y,
    BG_ROAD_TILE_ASPECT,
    STREET_LAMP_BASE_Y,
    STREET_LAMP_RX,
    STREET_LAMP_RY,
    LANE_HIT_TOLERANCE,
    BULLET_LANE_HIT_TOLERANCE,
    Y_SPEED_RATIO,
    GRAVITY_Y,
    JUMP_VELOCITY,
    BULLET_SPEED,
    PISTOL_MAX_AMMO,
    FIRE_COOLDOWN,
    KNIFE_COOLDOWN,
    PLAYER_MAX_HP,
    KNIGHT_MAX_HP,
    KNIGHT_DAMAGE_MULT,
    BEGAL_VS_KNIGHT_DAMAGE,
    KNIGHT_REGEN_PER_SEC,
    KNIGHT_MIN_TRANSFORM_HP,
    KNIGHT_TRANSFORM_MAX_HUMAN_HP,
    KNIGHT_TELEPORT_COOLDOWN,
    HUMAN_TELEPORT_MAX_CHARGES,
    HUMAN_TELEPORT_CHARGE_COOLDOWN,
    HUMAN_TELEPORT_EMPTY_COOLDOWN,
    DASH_DOUBLE_TAP_MS,
    DASH_DURATION,
    DASH_SPEED,
    DASH_COOLDOWN,
    DASH_AUTO_RUN_DURATION,
    DASH_STAB_TRIGGER_MAX_DX,
    DASH_STAB_TRIGGER_MAX_DY,
    DASH_STAB_DURATION,
    DASH_STAB_HIT_PROGRESS,
    DASH_STAB_REACH,
    DASH_STAB_DAMAGE,
    DASH_STAB_STOP_DIST,
    MONSTER_ENABLED,
    MONSTER_BASE_HP,
    MONSTER_ATTACK_DMG,
    PIXELS_PER_METER,
    MOTORCYCLE_TRIGGER_METERS,
    RIDER_DIALOGUE_MAX_DISTANCE_METERS,
    MOTORCYCLE_SPEED,
    MOTORCYCLE_AFTER_OVERTAKE_DELAY,
    MOTORCYCLE_FOCUS_RIDE_DURATION,
    MOTORCYCLE_CONFRONT_FOCUS_DURATION,
    MOTORCYCLE_BEGAL_STANDOFF_PX,
    PLAYER_RELOCATE_BEGAL_DISTANCE_METERS,
    BEGAL_CUTSCENE_TRIGGER_PX,
    BEGAL_CUTSCENE_STOP_DELAY,
    BEGAL_DODGE_CHANCE,
    BEGAL_DODGE_COOLDOWN,
    BEGAL_DODGE_DURATION,
    PLAYER_DODGE_IFRAME,
    PERFECT_PARRY_WINDOW,
    PARRY_STAGGER_DURATION,
    PARRY_KNOCKBACK_PX,
    PARRY_DAMAGE_BUFF_DURATION,
    PARRY_DAMAGE_BUFF_MULT,
    ATTACK_BUFFER_WINDOW,
    COUNTER_WINDOW_DURATION,
    MAX_BEGAL_CONCURRENT_ATTACKERS,
    BEGAL_ATTACK_GAP_MIN,
    BEGAL_ENEMY_STATS,
    BURNING_TIRE_OFFSET_PX,
    BEDROOM_ASPECT,
    BEDROOM_WORLD_W,
    BEDROOM_MIN_Y,
    BEDROOM_MAX_Y,
    BEDROOM_START_X,
    BEDROOM_START_Y,
    BEDROOM_DOOR_X,
    BEDROOM_DOOR_PROMPT_Y,
    BEDROOM_DOOR_TRIGGER_X,
    BEDROOM_DOOR_MAX_Y,
    BEDROOM_RADIO_X,
    BEDROOM_RADIO_PROMPT_Y,
    BEDROOM_RADIO_MAX_DX,
    BEDROOM_RADIO_MAX_Y,
    BEDROOM_GALON_X,
    BEDROOM_GALON_PROMPT_Y,
    BEDROOM_GALON_MAX_DX,
    BEDROOM_GALON_MAX_Y,
    BEDROOM_MIN_X,
    BEDROOM_MAX_X,
    BEDROOM_BED_MIN_X,
    BEDROOM_BED_MAX_X,
    BEDROOM_BED_BACK_RIGHT_X,
    BEDROOM_BED_BACK_Y,
    BEDROOM_BED_MAX_Y,
    BEDROOM_BED_PLAYER_RX,
    KOMPLEKS_ASPECT,
    KOMPLEKS_SEG_W,
    KOMPLEKS_WORLD_W,
    KOMPLEKS_MIN_Y,
    KOMPLEKS_MAX_Y,
    KOMPLEKS_START_X,
    KOMPLEKS_START_Y,
    KOMPLEKS_MIN_X,
    KOMPLEKS_MAX_X,
    KOMPLEKS_HOME_X,
    KOMPLEKS_HOME_PROMPT_Y,
    KOMPLEKS_HOME_TRIGGER_X,
    KOMPLEKS_EXIT_X,
    KOMPLEKS_EXIT_PROMPT_Y,
    KOMPLEKS_EXIT_TRIGGER_DX,
    KOMPLEKS_POSTER_X,
    KOMPLEKS_POSTER_PROMPT_Y,
    KOMPLEKS_POSTER_MAX_DX,
    KOMPLEKS_POSTER_MAX_Y,
    KOMPLEKS_LORONG_X,
    KOMPLEKS_LORONG_PROMPT_Y,
    KOMPLEKS_LORONG_TRIGGER_DX,
    KOMPLEKS_LORONG_MAX_Y,
    LORONG_ASPECT,
    LORONG_WORLD_W,
    LORONG_MIN_Y,
    LORONG_MAX_Y,
    LORONG_MIN_X,
    LORONG_MAX_X,
    LORONG_START_X,
    LORONG_START_Y,
    LORONG_EVENT_TRIGGER_X,
    LORONG_EXIT_X,
    LORONG_EXIT_PROMPT_Y,
    LORONG_EXIT_TRIGGER_X,
    LORONG_GIRL_START_X,
    LORONG_GIRL_TARGET_X,
    LORONG_GIRL_Y,
    LORONG_DOOR_LEFT,
    LORONG_DOOR_RIGHT,
    LORONG_DOOR_TOP,
    LORONG_DOOR_BOTTOM,
    LORONG_DOOR_CENTER_X,
    LORONG_DOOR_STOP_Y,
    LORONG_GIRL_SPEED,
    LORONG_GIRL_TALK_DISTANCE,
    LORONG_GIRL_SCARE_DX,
    LORONG_GIRL_SCARE_DY,
    LORONG_MONSTER_START_X,
    LORONG_MONSTER_Y,
    LORONG_MONSTER_COLLIDE_DX,
    LORONG_MONSTER_STALK_GAP_X,
    LORONG_MONSTER_STALK_SPEED,
    LORONG_MONSTER_AGGRO_DX,
    LORONG_MONSTER_CHASE_SPEED,
    LORONG_MONSTER_ATTACK_RANGE_X,
    LORONG_MONSTER_ATTACK_RANGE_Y,
    LORONG_MONSTER_ATTACK_LUNGE_SPEED,
    LORONG_MONSTER_ATTACK_COOLDOWN,
    LORONG_MONSTER_WALK_FPS,
    LORONG_MONSTER_ATTACK_FPS,
    LORONG_MONSTER_ATTACK_DAMAGE,
    LORONG_MONSTER_MAX_HP,
    KOMPLEKS_VENDOR_X,
    KOMPLEKS_VENDOR_Y,
    KOMPLEKS_VENDOR_TALK_MAX_DX,
    KOMPLEKS_VENDOR_TALK_MAX_DY,
    KOMPLEKS_BAKSO_CUSTOMER_X,
    KOMPLEKS_BAKSO_CUSTOMER_Y,
    KOMPLEKS_SATPAM_X,
    KOMPLEKS_SATPAM_Y,
    KOMPLEKS_SATPAM_STAND_MAX_DX,
    KOMPLEKS_SATPAM_STAND_MAX_DY,
    KOMPLEKS_BENGKEL_X,
    KOMPLEKS_BENGKEL_Y,
    KOMPLEKS_BENGKEL_TALK_MAX_DX,
    KOMPLEKS_BENGKEL_TALK_MAX_DY,
    KOMPLEKS_USTAD_MIN_X,
    KOMPLEKS_USTAD_MAX_X,
    KOMPLEKS_USTAD_START_X,
    KOMPLEKS_USTAD_Y,
    KOMPLEKS_USTAD_SPEED,
    KOMPLEKS_USTAD_TALK_MAX_DX,
    KOMPLEKS_USTAD_TALK_MAX_DY,
    LOCATIONS,
    TRAINING_WORLD_W,
    TRAINING_MIN_X,
    TRAINING_MAX_X,
    TRAINING_MIN_Y,
    TRAINING_MAX_Y,
    TRAINING_GATE_X,
    TRAINING_GATE_PROMPT_Y,
    TRAINING_GATE_TRIGGER_DX,
    TRAINING_GATE_MAX_Y,
    DAMAGE_TABLE,
    SAVE_KEY,
    SAVES_LIST_KEY,
    MAX_SAVE_SLOTS,
    DEV_MODE_KEY,
    DEV_OPTIONS_KEY,
    SELECTED_SUMMON_KEY,
  };

  const actionEl = document.getElementById('action-value');
  const weaponEl = document.getElementById('weapon-value');
  const weaponIndicatorEl = document.getElementById('weapon-indicator');
  const weaponIconEl = document.getElementById('weapon-icon');
  const weaponCdOverlayEl = document.getElementById('weapon-cd-overlay');
  const weaponCdFillEl = document.getElementById('weapon-cd-fill');
  const weaponAmmoEl = document.getElementById('weapon-ammo');
  const weaponIndicatorNumEl = document.getElementById('weapon-indicator-num');
  const hpEl = document.getElementById('hp-value');
  const hpBarEl = document.getElementById('hp-bar');
  const hpBarFillEl = document.getElementById('hp-bar-fill');
  const knightHpGroupEl = document.getElementById('knight-hp-group');
  const knightHpEl = document.getElementById('knight-hp-value');
  const knightHpBarEl = document.getElementById('knight-hp-bar');
  const knightHpBarFillEl = document.getElementById('knight-hp-bar-fill');
  const killsEl = document.getElementById('kills-value');
  const shotsEl = document.getElementById('shots-value');
  const overlayBadgeEl = document.getElementById('overlay-badge');
  const overlayTitleEl = document.getElementById('overlay-title');
  const overlaySubtitleEl = document.getElementById('overlay-subtitle');
  const soundToggleBtn = document.getElementById('sound-toggle');
  const fullscreenToggleBtn = document.getElementById('fullscreen-toggle');
  const devModeToggleBtn = document.getElementById('dev-mode-toggle');
  const devModeBtn = document.getElementById('dev-mode-btn');
  const pauseDevOptionsEl = document.getElementById('pause-dev-options');
  const devUnlockWeaponsBtn = document.getElementById('dev-unlock-weapons-btn');
  const devMasterTransformBtn = document.getElementById('dev-master-transform-btn');
  const devUnlimitedBtn = document.getElementById('dev-unlimited-btn');
  const devAlwaysDaggerBtn = document.getElementById('dev-always-dagger-btn');

  const overlayScreen = document.getElementById('overlay-screen');
  const startBtn = document.getElementById('start-btn');
  const startBtnLabel = document.getElementById('start-btn-label');
  const overlayLoadBtn = document.getElementById('overlay-load-btn');
  const overlayLoadLabel = document.getElementById('overlay-load-label');
  const menuLoadBadge = document.getElementById('menu-load-badge');
  const menuMainView = document.getElementById('menu-main-view');
  const menuLoadView = document.getElementById('menu-load-view');
  const menuSoundBtn = document.getElementById('menu-sound-btn');
  const menuFullscreenBtn = document.getElementById('menu-fullscreen-btn');
  const menuTrainingBtn = document.getElementById('menu-training-btn');
  const menuDevModeBtn = document.getElementById('menu-dev-mode-btn');
  const saveSlotCard = document.getElementById('save-slot-card');
  const saveSlotList = document.getElementById('save-slot-list');
  const saveSlotEmpty = document.getElementById('save-slot-empty');
  const saveSlotPortrait = document.getElementById('save-slot-portrait');
  const saveSlotLocation = document.getElementById('save-slot-location');
  const saveSlotTime = document.getElementById('save-slot-time');
  const saveSlotForm = document.getElementById('save-slot-form');
  const saveSlotHp = document.getElementById('save-slot-hp');
  const saveSlotKnightHp = document.getElementById('save-slot-knight-hp');
  const saveSlotKills = document.getElementById('save-slot-kills');
  const menuLoadConfirmBtn = document.getElementById('menu-load-confirm-btn');
  const menuLoadBackBtn = document.getElementById('menu-load-back-btn');
  const menuDeleteSaveBtn = document.getElementById('menu-delete-save-btn');
  const menuDeleteConfirm = document.getElementById('menu-delete-confirm');
  const menuDeleteYesBtn = document.getElementById('menu-delete-yes-btn');
  const menuDeleteNoBtn = document.getElementById('menu-delete-no-btn');
  const pauseScreen = document.getElementById('pause-screen');
  const pauseSubtitleEl = document.getElementById('pause-subtitle');
  const pauseMainView = document.getElementById('pause-main-view');
  const pauseTutorialView = document.getElementById('pause-tutorial-view');
  const pauseDevView = document.getElementById('pause-dev-view');
  const pauseResumeBtn = document.getElementById('pause-resume-btn');
  const pauseLoadBtn = document.getElementById('pause-load-btn');
  const pauseRestartBtn = document.getElementById('pause-restart-btn');
  const pauseTutorialBtn = document.getElementById('pause-tutorial-btn');
  const pauseTrainingBtn = document.getElementById('pause-training-btn');
  const pauseMenuBtn = document.getElementById('pause-menu-btn');
  const pauseTutorialBackBtn = document.getElementById('pause-tutorial-back-btn');
  const pauseDevMenuBtn = document.getElementById('pause-dev-menu-btn');
  const pauseDevBackBtn = document.getElementById('pause-dev-back-btn');
  const saveToastEl = document.getElementById('save-toast');
  const spawnMonsterBtn = document.getElementById('spawn-monster-btn');
  const locationToggleBtn = document.getElementById('location-toggle');

  PG.dom = {
    actionEl,
    weaponEl,
    weaponIndicatorEl,
    weaponIconEl,
    weaponCdOverlayEl,
    weaponCdFillEl,
    weaponAmmoEl,
    weaponIndicatorNumEl,
    hpEl,
    hpBarEl,
    hpBarFillEl,
    knightHpGroupEl,
    knightHpEl,
    knightHpBarEl,
    knightHpBarFillEl,
    killsEl,
    shotsEl,
    overlayBadgeEl,
    overlayTitleEl,
    overlaySubtitleEl,
    soundToggleBtn,
    fullscreenToggleBtn,
    devModeToggleBtn,
    devModeBtn,
    pauseDevOptionsEl,
    devUnlockWeaponsBtn,
    devMasterTransformBtn,
    devUnlimitedBtn,
    devAlwaysDaggerBtn,
    overlayScreen,
    startBtn,
    startBtnLabel,
    overlayLoadBtn,
    overlayLoadLabel,
    menuLoadBadge,
    menuMainView,
    menuLoadView,
    menuSoundBtn,
    menuFullscreenBtn,
    menuTrainingBtn,
    menuDevModeBtn,
    saveSlotCard,
    saveSlotList,
    saveSlotEmpty,
    saveSlotPortrait,
    saveSlotLocation,
    saveSlotTime,
    saveSlotForm,
    saveSlotHp,
    saveSlotKnightHp,
    saveSlotKills,
    menuLoadConfirmBtn,
    menuLoadBackBtn,
    menuDeleteSaveBtn,
    menuDeleteConfirm,
    menuDeleteYesBtn,
    menuDeleteNoBtn,
    pauseScreen,
    pauseSubtitleEl,
    pauseMainView,
    pauseTutorialView,
    pauseDevView,
    pauseResumeBtn,
    pauseLoadBtn,
    pauseRestartBtn,
    pauseTutorialBtn,
    pauseTrainingBtn,
    pauseMenuBtn,
    pauseTutorialBackBtn,
    pauseDevMenuBtn,
    pauseDevBackBtn,
    saveToastEl,
    spawnMonsterBtn,
    locationToggleBtn,
  };

  const VALID_SUMMON_KINDS = ['monster', 'lorong-monster', 'bat', 'celurit', 'golok'];
  let savedSelectedSummon = '';
  let savedDevMode = false;
  let savedDevOpts = {
    unlockAllWeapons: false,
    masterTransform: false,
    unlimitedResources: false,
    alwaysDagger: false,
  };
  try {
    savedDevMode = Boolean(
      window.localStorage && window.localStorage.getItem(DEV_MODE_KEY) === '1',
    );
    const rawSummon = window.localStorage && window.localStorage.getItem(SELECTED_SUMMON_KEY);
    if (rawSummon && VALID_SUMMON_KINDS.includes(rawSummon)) {
      savedSelectedSummon = rawSummon;
    }
    const rawOpts = window.localStorage && window.localStorage.getItem(DEV_OPTIONS_KEY);
    if (rawOpts) {
      const parsed = JSON.parse(rawOpts);
      if (parsed && typeof parsed === 'object') {
        savedDevOpts = {
          unlockAllWeapons: Boolean(parsed.unlockAllWeapons),
          masterTransform: Boolean(parsed.masterTransform),
          unlimitedResources: Boolean(parsed.unlimitedResources),
          alwaysDagger: Boolean(parsed.alwaysDagger),
        };
      }
    }
  } catch (_err) {
    savedDevMode = false;
  }

  const appState = {
    actionLabel: 'SIAGA',
    weapon: 'unarmed',
    knightWeapon: 'unarmed',
    form: 'normal',
    hp: PLAYER_MAX_HP,
    knightHp: KNIGHT_MAX_HP,
    kills: 0,
    shotsCount: 0,
    ammo: PISTOL_MAX_AMMO,
    pistolUnlocked: false,
    humanTeleportUnlocked: false,
    humanTeleportTutorialDone: false,
    humanMeleeTutorialDone: false,
    wearingMask: false,
    cityIntroPopupDone: false,
    cityMaskTutorialDone: false,
    begalCombatTutorialDone: false,
    lorongOutroDone: false,
    teleportUnlockPopupDone: false,
    soundEnabled: true,
    easterEggPixelGunner: false,
    devMode: savedDevMode,
    devUnlockAllWeapons: Boolean(savedDevOpts.unlockAllWeapons),
    devMasterTransform: Boolean(savedDevOpts.masterTransform),
    devUnlimitedResources: Boolean(savedDevOpts.unlimitedResources),
    devAlwaysDagger: Boolean(savedDevOpts.alwaysDagger),
    selectedSummonEnemy: savedSelectedSummon,
    masterControl: savedDevMode && Boolean(savedDevOpts.masterTransform),
    location: 'city',
    keyLeft: false,
    keyRight: false,
    keyUp: false,
    keyDown: false,
    keyRun: false,
    keyJump: false,
    jumpLockUntil: 0,
    dialogueInputLockUntil: 0,
    keyShoot: false,
    keyBlock: false,
    touchLeft: false,
    touchRight: false,
    touchRun: false,
    touchJump: false,
    touchShoot: false,
  };

  let audioCtx = null;

  PG.state = appState;
  PG.activeScene = null;
})();
