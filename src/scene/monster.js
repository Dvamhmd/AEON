(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const DOM = PG.dom;
  const appState = PG.state;
  PG.sceneMixins = PG.sceneMixins || {};

  PG.sceneMixins.monster = {
    getBegalTypeDefs() {
      const S = PG.sprites || {};
      const stats = C.BEGAL_ENEMY_STATS;
      return {
        celurit: {
          texKey: 'begal_sheet',
          idleAnim: 'begal-idle',
          baseScale: S.BEGAL_SCALE,
          frameH: S.BEGAL_FRAME_H,
          cfg: stats.celurit,
          label: 'Begal Celurit',
          startDelay: 0.05,
          phase: 0,
        },
        golok: {
          texKey: 'begal_golok_sheet',
          idleAnim: 'begal-golok-idle',
          baseScale: S.BEGAL_GOLOK_SCALE,
          frameH: S.BEGAL_GOLOK_FRAME_H,
          cfg: stats.golok,
          label: 'Begal Golok',
          startDelay: 0.25,
          phase: 1.9,
        },
        bat: {
          texKey: 'begal_bat_sheet',
          idleAnim: 'begal-bat-idle',
          baseScale: S.BEGAL_BAT_SCALE,
          frameH: S.BEGAL_BAT_FRAME_H,
          cfg: stats.bat,
          label: 'Begal Bat',
          startDelay: 0.45,
          phase: 3.7,
        },
      };
    },

    summonMonster() {
      if (!this.isPlaying || this.isPaused || this.isPlayerDying) return;
      if (this.inBedroom || this.inKompleks) {
        if (this.showNotice) {
          this.showNotice(
            this.inBedroom
              ? 'Keluar kamar dulu untuk berburu!'
              : 'Keluar perumahan dulu untuk berburu!',
          );
        }
        return;
      }
      const begalDefs = this.getBegalTypeDefs();
      const order = ['monster', 'celurit', 'golok', 'bat'];
      const startIdx = Number.isInteger(this.summonOrderIndex) ? this.summonOrderIndex : 0;
      let chosenType = null;
      let chosenIdx = -1;
      for (let step = 0; step < order.length; step += 1) {
        const idx = (startIdx + step) % order.length;
        const type = order[idx];
        const ready =
          type === 'monster'
            ? Boolean(this.monsterSprite)
            : this.textures.exists(begalDefs[type].texKey);
        if (ready) {
          chosenType = type;
          chosenIdx = idx;
          break;
        }
      }
      if (!chosenType) {
        this.showNotice('Sprite musuh belum siap!');
        return;
      }
      this.summonOrderIndex = (chosenIdx + 1) % order.length;

      let activeCount = this.hasActivePrimaryMonster() ? 1 : 0;
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m.sprite && m.sprite.visible && m.state !== 'death') activeCount += 1;
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e.sprite && e.sprite.visible && e.state !== 'death') activeCount += 1;
        }
      }

      if (chosenType === 'monster') {
        if (!this.hasActivePrimaryMonster()) {
          this.monsterActive = true;
          this.spawnMonster(true);
        } else {
          this.spawnExtraMonster(activeCount);
        }
        this.showNotice('Monster muncul!');
        return;
      }

      const spawned = this.spawnSummonedBegal(chosenType, activeCount);
      if (spawned) {
        this.showNotice(`${begalDefs[chosenType].label} muncul!`);
      }
    },

    spawnExtraMonster(activeCount = 0) {
      if (!this.textures.exists('monster') || !this.player) return false;
      const S = PG.sprites || {};
      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      const spawnLeft = activeCount === 0 ? this.facing === -1 : Math.random() < 0.5;
      const xOffset = 34 + (activeCount % 3) * 10;
      const rawX = spawnLeft ? viewLeft + xOffset : viewRight - xOffset;
      const rawY = Phaser.Math.Clamp(
        this.playerGroundY + (Math.random() - 0.5) * 16,
        C.ROAD_MIN_Y,
        C.ROAD_MAX_Y,
      );
      const resolved = this.resolveCharacterCollision(
        rawX,
        rawY,
        13,
        5.5,
        null,
        rawX >= this.player.x ? 1 : -1,
      );
      const depthOffset = (resolved.y - C.ROAD_MIN_Y) * 0.01;
      const facing = this.player.x < resolved.x ? -1 : 1;
      const maxHp = C.MONSTER_BASE_HP;
      const uid = (this._nextSummonUid = (this._nextSummonUid || 0) + 1);

      let darkAura = null;
      if (this.textures.exists('monster_dark_aura')) {
        darkAura = this.add.sprite(resolved.x, resolved.y, 'monster_dark_aura', 0);
        darkAura.setOrigin(0.5, 1);
        darkAura.setScale(S.MONSTER_BASE_SCALE);
        darkAura.setDepth(3.9997 + depthOffset);
        darkAura.setFlipX(facing === -1);
        darkAura.setAlpha(0.56);
        darkAura.setVisible(true);
      }
      const sprite = this.add.sprite(resolved.x, resolved.y, 'monster', 0);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(S.MONSTER_BASE_SCALE);
      sprite.setDepth(4 + depthOffset);
      sprite.setFlipX(facing === -1);
      if (this.anims.exists('monster-walk')) {
        sprite.play('monster-walk', true);
      }
      const shadow = this.add
        .image(Math.round(resolved.x), Math.round(resolved.y) + 1, 'monster_ground_shadow')
        .setScale(0.76, 0.62)
        .setAlpha(0.85)
        .setDepth(3 + depthOffset)
        .setVisible(true);
      const hpBg = this.add.rectangle(0, 0, 32, 4, 0x090b12, 0.85).setDepth(10).setVisible(true);
      const hpFill = this.add
        .rectangle(0, 0, 30, 2, 0x4ade80, 1)
        .setOrigin(0, 0.5)
        .setDepth(11)
        .setVisible(true);

      const m = {
        uid,
        sprite,
        darkAura,
        shadow,
        hpBg,
        hpFill,
        hp: maxHp,
        maxHp,
        state: 'walk',
        facing,
        attackCooldown: 0.6,
        attackDealt: false,
        hurtCooldown: 0,
        deathTimer: 0,
        flashTimer: 0,
        lastHpPct: -1,
        lastHpColor: -1,
      };
      sprite.on('animationcomplete', (anim) => {
        if (anim.key === 'monster-attack' && m.state === 'attack') {
          m.state = 'walk';
          m.attackCooldown = 1.1;
          m.attackDealt = false;
        } else if (anim.key === 'monster-hurt' && m.state === 'hurt') {
          m.state = 'walk';
        } else if (anim.key === 'monster-death' && m.state === 'death') {
          m.deathTimer = 0.65;
        }
      });

      if (!Array.isArray(this.extraMonsters)) {
        this.extraMonsters = [];
      }
      this.extraMonsters.push(m);
      return true;
    },

    resetExtraMonsters() {
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m.hpBg) m.hpBg.destroy();
          if (m.hpFill) m.hpFill.destroy();
          if (m.darkAura) m.darkAura.destroy();
          if (m.shadow) m.shadow.destroy();
          if (m.sprite) m.sprite.destroy();
        }
      }
      this.extraMonsters = [];
    },

    spawnSummonedBegal(type, activeCount = 0) {
      const def = this.getBegalTypeDefs()[type];
      if (!def || !this.textures.exists(def.texKey) || !this.player) return false;

      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      const spawnLeft = activeCount === 0 ? this.facing === -1 : Math.random() < 0.5;
      const xOffset = 34 + (activeCount % 3) * 10;
      const rawX = spawnLeft ? viewLeft + xOffset : viewRight - xOffset;
      const rawY = Phaser.Math.Clamp(
        this.playerGroundY + def.cfg.laneOffset + (Math.random() - 0.5) * 10,
        C.ROAD_MIN_Y,
        C.ROAD_MAX_Y,
      );
      const resolved = this.resolveCharacterCollision(
        rawX,
        rawY,
        8.5,
        4.5,
        null,
        rawX >= this.player.x ? 1 : -1,
      );
      const depthOffset = (resolved.y - C.ROAD_MIN_Y) * 0.01;
      const facing = this.player.x < resolved.x ? -1 : 1;

      const sprite = this.add.sprite(resolved.x, resolved.y, def.texKey, 0);
      sprite.setOrigin(0.5, 1);
      sprite.setScale(def.baseScale);
      sprite.setFlipX(facing === 1);
      sprite.setDepth(4 + depthOffset);
      if (def.idleAnim && this.anims.exists(def.idleAnim)) {
        sprite.play(def.idleAnim, true);
      }

      const shadow = this.add
        .image(Math.round(resolved.x), Math.round(resolved.y) + 1, 'player_ground_shadow')
        .setScale(24 / 48, 0.5)
        .setAlpha(0.8)
        .setDepth(3 + depthOffset)
        .setVisible(true);

      const hpBg = this.add.rectangle(0, 0, 24, 3, 0x090b12, 0.85).setDepth(10).setVisible(true);
      const hpFill = this.add
        .rectangle(0, 0, 22, 2, 0x4ade80, 1)
        .setOrigin(0, 0.5)
        .setDepth(11)
        .setVisible(true);

      if (!Array.isArray(this.begalEnemies)) {
        this.begalEnemies = [];
      }
      const uid = (this._nextSummonUid = (this._nextSummonUid || 0) + 1);
      this.begalEnemies.push({
        id: type,
        uid,
        isSummoned: true,
        sprite,
        shadow,
        baseScale: def.baseScale,
        frameH: def.frameH,
        hp: def.cfg.hp,
        maxHp: def.cfg.hp,
        damage: def.cfg.damage,
        speed: def.cfg.speed,
        attackRange: def.cfg.range,
        baseCooldown: def.cfg.cooldown,
        laneOffset: def.cfg.laneOffset,
        attackCooldown: def.startDelay,
        attackTimer: 0,
        attackPhase: 'none',
        attackDealt: false,
        state: 'approach',
        hurtTimer: 0,
        dodgeTimer: 0,
        dodgeCooldown: 0,
        dodgeVx: 0,
        dodgeVy: 0,
        flashTimer: 0,
        deathTimer: 0,
        facing,
        phase: def.phase,
        hpBg,
        hpFill,
        lastHpPct: -1,
        lastHpColor: -1,
      });
      this.begalCombatActive = true;
      return true;
    },

    spawnMonster(force = false) {
      this.monsterMaxHp = C.MONSTER_BASE_HP;
      this.monsterHp = this.monsterMaxHp;
      this.monsterState = 'walk';
      this.monsterAttackCooldown = 0.6;
      this.monsterAttackDealt = false;
      this.monsterHurtCooldown = 0;
      this.monsterDeathTimer = 0;
      this.monsterRespawnTimer = 0;
      this.monsterFlashTimer = 0;

      if (!C.MONSTER_ENABLED && !force) {
        if (this.monsterSprite) this.monsterSprite.setVisible(false);
        if (this.monsterDarkAura) this.monsterDarkAura.setVisible(false);
        if (this.monsterShadow) this.monsterShadow.setVisible(false);
        if (this.monsterHpBg) this.monsterHpBg.setVisible(false);
        if (this.monsterHpFill) this.monsterHpFill.setVisible(false);
        return;
      }
      if (!this.monsterSprite) return;
      const camCenterX = Number.isFinite(this.cameraX) ? this.cameraX : this.worldWidth / 2;
      const viewLeft = camCenterX - this.worldWidth / 2;
      const viewRight = camCenterX + this.worldWidth / 2;
      const spawnLeft = force ? this.facing === -1 : this.player.x > camCenterX;
      const spawnX = spawnLeft ? viewLeft + 34 : viewRight - 34;
      const spawnY = Phaser.Math.Clamp(
        this.playerGroundY + (Math.random() - 0.5) * 16,
        C.ROAD_MIN_Y,
        C.ROAD_MAX_Y,
      );
      this.monsterSprite.setPosition(spawnX, spawnY);
      this.monsterSprite.setAlpha(1);
      this.monsterSprite.clearTint();
      this.monsterSprite.setVisible(true);
      this.monsterFacing = this.player.x < spawnX ? -1 : 1;
      this.monsterSprite.setFlipX(this.monsterFacing === -1);
      if (this.anims.exists('monster-walk')) {
        this.monsterSprite.play('monster-walk', true);
      }
      if (this.monsterShadow) this.monsterShadow.setVisible(true);
      if (this.monsterDarkAura) {
        this.monsterDarkAura.setPosition(spawnX, spawnY);
        this.monsterDarkAura.setFlipX(this.monsterFacing === -1);
        this.monsterDarkAura.setAlpha(0.56);
        this.monsterDarkAura.setVisible(true);
      }
      if (this.monsterHpBg) this.monsterHpBg.setVisible(true);
      if (this.monsterHpFill) this.monsterHpFill.setVisible(true);
    },

    spawnDamageNumber(x, y, amount, color, isHeadshot = false) {
      const label = typeof amount === 'number' ? `-${amount}` : String(amount);
      const txt = this.add.text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: isHeadshot ? '12px' : '9px',
        fontStyle: 'bold',
        color: isHeadshot ? '#ff4d4d' : color,
        stroke: '#090b12',
        strokeThickness: isHeadshot ? 3 : 2,
      });
      txt.setOrigin(0.5, 0.5);
      txt.setDepth(22);
      txt.setResolution(2);
      this.tweens.add({
        targets: txt,
        y: y - (isHeadshot ? 22 : 18),
        alpha: 0,
        duration: isHeadshot ? 680 : 560,
        ease: 'Quad.Out',
        onComplete: () => txt.destroy(),
      });
      if (isHeadshot) {
        const hsTxt = this.add.text(x, y - 11, 'HEADSHOT!', {
          fontFamily: 'monospace',
          fontSize: '7px',
          fontStyle: 'bold',
          color: '#fde047',
          stroke: '#090b12',
          strokeThickness: 2,
        });
        hsTxt.setOrigin(0.5, 0.5);
        hsTxt.setDepth(22.1);
        hsTxt.setResolution(2);
        this.tweens.add({
          targets: hsTxt,
          y: y - 31,
          alpha: 0,
          duration: 720,
          ease: 'Quad.Out',
          onComplete: () => hsTxt.destroy(),
        });
      }
    },

    checkMeleeHitMonster(reach, dmg, isKnightHit, isUnarmedHuman = false, hitMeta = null) {
      if (this.playerJumpZ > 36) return;
      let closest = null;
      let closestDist = Infinity;

      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState !== 'death') {
        const dx = this.monsterSprite.x - this.player.x;
        const dy = this.monsterSprite.y - this.playerGroundY;
        if (Math.abs(dy) <= C.LANE_HIT_TOLERANCE) {
          const inFront = Math.abs(dx) <= 18 || (dx > 0 ? 1 : -1) === this.facing;
          if (inFront && Math.abs(dx) <= reach) {
            const dist = Math.hypot(dx, dy);
            if (dist < closestDist) {
              closestDist = dist;
              closest = { type: 'monster' };
            }
          }
        }
      }

      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m.sprite || !m.sprite.visible || m.state === 'death') continue;
          const dx = m.sprite.x - this.player.x;
          const dy = m.sprite.y - this.playerGroundY;
          if (Math.abs(dy) > C.LANE_HIT_TOLERANCE) continue;
          const inFront = Math.abs(dx) <= 18 || (dx > 0 ? 1 : -1) === this.facing;
          if (inFront && Math.abs(dx) <= reach) {
            const dist = Math.hypot(dx, dy);
            if (dist < closestDist) {
              closestDist = dist;
              closest = { type: 'extra-monster', monster: m };
            }
          }
        }
      }

      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e.sprite || !e.sprite.visible || e.state === 'death') continue;
          const dx = e.sprite.x - this.player.x;
          const dy = e.sprite.y - this.playerGroundY;
          if (Math.abs(dy) > C.LANE_HIT_TOLERANCE) continue;
          const inFront = Math.abs(dx) <= 18 || (dx > 0 ? 1 : -1) === this.facing;
          if (inFront && Math.abs(dx) <= reach) {
            const dist = Math.hypot(dx, dy);
            if (dist < closestDist) {
              closestDist = dist;
              closest = { type: 'begal', enemy: e };
            }
          }
        }
      }

      if (
        this.isLorongMonsterTargetable &&
        this.isLorongMonsterTargetable()
      ) {
        const dx = this.lorongMonsterX - this.player.x;
        const dy = this.lorongMonsterY - this.playerGroundY;
        if (Math.abs(dy) <= C.LANE_HIT_TOLERANCE) {
          const inFront = Math.abs(dx) <= 18 || (dx > 0 ? 1 : -1) === this.facing;
          if (inFront && Math.abs(dx) <= reach) {
            const dist = Math.hypot(dx, dy);
            if (dist < closestDist) {
              closestDist = dist;
              closest = { type: 'lorong-monster' };
            }
          }
        }
      }

      if (!closest) return;
      if (hitMeta && hitMeta.isCounter) {
        this.counterReadyTimer = 0;
      }
      if (closest.type === 'monster') {
        this.damageMonster(dmg, this.facing, isKnightHit);
      } else if (closest.type === 'extra-monster') {
        this.damageExtraMonster(closest.monster, dmg, this.facing, isKnightHit);
      } else if (closest.type === 'lorong-monster') {
        this.damageLorongMonster(dmg, this.facing, isKnightHit, false, isUnarmedHuman);
      } else {
        if (closest.enemy.state === 'dodge') return;
        const canEnemyDodge = !closest.enemy.isParryStaggered && !(hitMeta && (hitMeta.isFinisher || hitMeta.isCounter));
        if (canEnemyDodge && this.tryBegalDodge(closest.enemy, this.facing, false)) return;
        this.damageBegal(closest.enemy, dmg, this.facing, isKnightHit, false, hitMeta);
      }
    },

    damageExtraMonster(m, amount, hitDir, isKnightHit, isHeadshot = false) {
      if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') return;
      m.hp = Math.max(0, m.hp - amount);
      m.flashTimer = 0.09;
      m.sprite.setTintFill(0xffffff);
      m.sprite.x += hitDir * (isKnightHit ? 5 : 2.5);
      this.spawnDamageNumber(
        m.sprite.x + (Math.random() - 0.5) * 12,
        m.sprite.y - 48,
        amount,
        isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
      );
      PG.audio.playSfx('monster-hit');

      if (m.hp <= 0) {
        m.state = 'death';
        m.deathTimer = 0;
        appState.kills += 1;
        if (m.hpBg) m.hpBg.setVisible(false);
        if (m.hpFill) m.hpFill.setVisible(false);
        if (this.anims.exists('monster-death')) {
          m.sprite.play('monster-death', true);
        } else {
          m.deathTimer = 0.65;
        }
        PG.audio.playSfx('monster-death');
        PG.hud.syncHud();
        return;
      }

      if (m.state !== 'attack' && m.hurtCooldown <= 0) {
        m.state = 'hurt';
        m.hurtCooldown = 0.28;
        if (this.anims.exists('monster-hurt')) {
          m.sprite.play('monster-hurt', true);
        }
      }
    },

    hitExtraMonsterWithBullet(bullet, bulletDir) {
      if (!this.extraMonsters || this.extraMonsters.length === 0) return false;
      const bulletGroundY = bullet.getData('groundY') ?? this.playerGroundY;
      const isAimed = Boolean(bullet.getData('aimed'));
      for (let i = 0; i < this.extraMonsters.length; i += 1) {
        const m = this.extraMonsters[i];
        if (!m.sprite || !m.sprite.visible || m.state === 'death') continue;
        let hit = false;
        let isHeadshot = false;
        if (isAimed && this.getEnemyHitBoxes && this.evaluateAimedBulletHit) {
          const boxes = this.getEnemyHitBoxes('extraMonster', m.sprite);
          const res = this.evaluateAimedBulletHit(bullet, m, boxes);
          hit = res.hit;
          isHeadshot = res.isHeadshot;
        } else if (
          Math.abs(bullet.x - m.sprite.x) <= 26 &&
          Math.abs(bulletGroundY - m.sprite.y) <= C.BULLET_LANE_HIT_TOLERANCE &&
          bullet.y >= m.sprite.y - 50 &&
          bullet.y <= m.sprite.y + 4
        ) {
          hit = true;
        }
        if (hit) {
          const hitEmitter = bulletDir === 1 ? this.slashSparkRight : this.slashSparkLeft;
          if (hitEmitter) hitEmitter.explode(isHeadshot ? 8 : 4, bullet.x, bullet.y);
          bullet.destroy();
          const dmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
          this.damageExtraMonster(m, dmg, bulletDir, false, isHeadshot);
          return true;
        }
      }
      return false;
    },

    isLorongMonsterTargetable() {
      return Boolean(
        (this.inLorong || this.inTrainingArena) &&
          !this.lorongFocusActive &&
          this.lorongMonsterSprite &&
          this.lorongMonsterSprite.visible &&
          this.lorongMonsterState !== 'lurking' &&
          this.lorongMonsterState !== 'impact' &&
          this.lorongMonsterState !== 'death' &&
          (this.lorongMonsterHp || 0) > 0,
      );
    },

    damageLorongMonster(amount, hitDir, isKnightHit, isHeadshot = false, isUnarmedHuman = false) {
      if (!this.isLorongMonsterTargetable()) return;
      if (isUnarmedHuman && !isKnightHit) {
        // Pukulan tangan kosong wujud manusia tidak mengurangi HP monster lorong
        this.lorongMonsterFlashTimer = 0.08;
        if (this.lorongMonsterSprite) {
          this.lorongMonsterSprite.setTintFill(0x94a3b8);
        }
        this.spawnDamageNumber(
          this.lorongMonsterX + (Math.random() - 0.5) * 10,
          this.lorongMonsterY - 52,
          'KEBAL!',
          '#cbd5e1',
          false,
        );
        PG.audio.playSfx('switch-unarmed');
        if (this.showNotice && (this.lorongPunchWarnTimer || 0) <= 0) {
          this.lorongPunchWarnTimer = 1.6;
          this.showNotice('Pukulan biasa tidak mempan! Pakai Belati [2]');
        }
        if (!this.inTrainingArena && this.onLorongPunchBlocked) {
          this.onLorongPunchBlocked();
        }
        return;
      }
      const maxHp = this.lorongMonsterMaxHp || C.LORONG_MONSTER_MAX_HP || 45;
      this.lorongMonsterHp = Math.max(0, (this.lorongMonsterHp ?? maxHp) - amount);
      this.lorongMonsterFlashTimer = 0.09;
      if (this.lorongMonsterSprite) {
        this.lorongMonsterSprite.setTintFill(0xffffff);
      }
      if (!this.inTrainingArena && this.onLorongDaggerHit && !isKnightHit) {
        this.onLorongDaggerHit();
      }
      const minBoundX = (this.inTrainingArena ? C.TRAINING_MIN_X : C.LORONG_MIN_X) + 18;
      const maxBoundX = (this.inTrainingArena ? C.TRAINING_MAX_X : C.LORONG_MAX_X) - 20;
      const minBoundY = this.inTrainingArena ? C.TRAINING_MIN_Y : C.LORONG_MIN_Y;
      const maxBoundY = this.inTrainingArena ? C.TRAINING_MAX_Y : C.LORONG_MAX_Y;
      const nextX = Phaser.Math.Clamp(
        this.lorongMonsterX + hitDir * (isKnightHit ? 5 : 2.5),
        minBoundX,
        maxBoundX,
      );
      if (this.resolveCharacterCollision) {
        const resolved = this.resolveCharacterCollision(
          nextX,
          this.lorongMonsterY,
          10.5,
          4.5,
          'lorong-monster',
          hitDir,
        );
        this.lorongMonsterX = Phaser.Math.Clamp(resolved.x, minBoundX, maxBoundX);
        this.lorongMonsterY = Phaser.Math.Clamp(resolved.y, minBoundY, maxBoundY);
      } else {
        this.lorongMonsterX = nextX;
      }
      this.spawnDamageNumber(
        this.lorongMonsterX + (Math.random() - 0.5) * 12,
        this.lorongMonsterY - 52,
        amount,
        isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
      );
      PG.audio.playSfx('monster-hit');

      if (this.lorongMonsterHp <= 0) {
        this.lorongMonsterState = 'death';
        this.lorongMonsterDeathTimer = 0;
        this.lorongMonsterAttackTimer = 0;
        this.lorongMonsterAttackHitDealt = false;
        appState.kills += 1;
        if (this.lorongMonsterHpBg) this.lorongMonsterHpBg.setVisible(false);
        if (this.lorongMonsterHpFill) this.lorongMonsterHpFill.setVisible(false);
        if (this.syncLorongVignette) this.syncLorongVignette(0);
        PG.audio.playSfx('monster-death');
        PG.hud.syncHud();
        return;
      }

      if (this.lorongMonsterState !== 'attacking' && (this.lorongMonsterHurtCooldown || 0) <= 0) {
        this.lorongMonsterState = 'hurt';
        this.lorongMonsterHurtTimer = 0.18;
        this.lorongMonsterHurtCooldown = 0.28;
      }
    },

    hitLorongMonsterWithBullet(bullet, bulletDir) {
      if (!this.isLorongMonsterTargetable()) return false;
      const bulletGroundY = bullet.getData('groundY') ?? this.playerGroundY;
      const isAimed = Boolean(bullet.getData('aimed'));
      let hit = false;
      let isHeadshot = false;
      if (isAimed && this.getEnemyHitBoxes && this.evaluateAimedBulletHit) {
        const boxes = this.getEnemyHitBoxes('lorongMonster', this.lorongMonsterSprite);
        const res = this.evaluateAimedBulletHit(bullet, 'lorong-monster', boxes);
        hit = res.hit;
        isHeadshot = res.isHeadshot;
      } else if (
        Math.abs(bullet.x - this.lorongMonsterX) <= 22 &&
        Math.abs(bulletGroundY - this.lorongMonsterY) <= C.BULLET_LANE_HIT_TOLERANCE &&
        bullet.y >= this.lorongMonsterY - 56 &&
        bullet.y <= this.lorongMonsterY + 4
      ) {
        hit = true;
      }
      if (!hit) return false;
      const hitEmitter = bulletDir === 1 ? this.slashSparkRight : this.slashSparkLeft;
      if (hitEmitter) hitEmitter.explode(isHeadshot ? 8 : 4, bullet.x, bullet.y);
      bullet.destroy();
      const dmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
      this.damageLorongMonster(dmg, bulletDir, false, isHeadshot);
      return true;
    },

    damageMonster(amount, hitDir, isKnightHit, isHeadshot = false) {
      if (!this.monsterSprite || !this.monsterSprite.visible || this.monsterState === 'death') return;
      this.monsterHp = Math.max(0, this.monsterHp - amount);
      this.monsterFlashTimer = 0.09;
      this.monsterSprite.setTintFill(0xffffff);
      this.monsterSprite.x += hitDir * (isKnightHit ? 5 : 2.5);
      this.spawnDamageNumber(
        this.monsterSprite.x + (Math.random() - 0.5) * 12,
        this.monsterSprite.y - 48,
        amount,
        isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
      );
      PG.audio.playSfx('monster-hit');

      if (this.monsterHp <= 0) {
        this.monsterState = 'death';
        this.monsterDeathTimer = 0;
        appState.kills += 1;
        if (this.monsterHpBg) this.monsterHpBg.setVisible(false);
        if (this.monsterHpFill) this.monsterHpFill.setVisible(false);
        if (this.anims.exists('monster-death')) {
          this.monsterSprite.play('monster-death', true);
        }
        PG.audio.playSfx('monster-death');
        PG.hud.syncHud();
        return;
      }

      if (this.monsterState !== 'attack' && this.monsterHurtCooldown <= 0) {
        this.monsterState = 'hurt';
        this.monsterHurtCooldown = 0.28;
        if (this.anims.exists('monster-hurt')) {
          this.monsterSprite.play('monster-hurt', true);
        }
      }
    },

    finishGameOver() {
      this.isPlayerDying = false;
      this.playerDeathTimer = 0;
      this.isPlaying = false;
      this.isPaused = false;
      if (DOM.pauseScreen) DOM.pauseScreen.hidden = true;
      PG.input.clearAllInputs();
      if (DOM.overlayBadgeEl) {
        DOM.overlayBadgeEl.textContent = 'KALAH';
        DOM.overlayBadgeEl.hidden = false;
      }
      if (DOM.overlayTitleEl) DOM.overlayTitleEl.textContent = 'GAME OVER';
      if (DOM.overlaySubtitleEl) {
        DOM.overlaySubtitleEl.textContent = `Kamu dikalahkan! Monster yang tumbang: ${appState.kills}`;
      }
      if (DOM.startBtnLabel) DOM.startBtnLabel.textContent = 'MAIN LAGI';
      else if (DOM.startBtn) DOM.startBtn.textContent = 'MAIN LAGI';
      if (DOM.overlayLoadLabel) DOM.overlayLoadLabel.textContent = 'LOAD GAME TERAKHIR';
      if (DOM.overlayLoadBtn) DOM.overlayLoadBtn.hidden = false;
      if (DOM.menuMainView) DOM.menuMainView.hidden = false;
      if (DOM.menuLoadView) DOM.menuLoadView.hidden = true;
      DOM.overlayScreen.classList.remove('is-main-menu');
      DOM.overlayScreen.classList.add('is-gameover');
      if (this.syncPauseSaveButton) this.syncPauseSaveButton();
      DOM.overlayScreen.hidden = false;
    },

    damagePlayer(amount, attacker = null) {
      if (
        !this.isPlaying ||
        this.isPlayerDying ||
        this.isTeleporting ||
        this.playerInvulnTimer > 0 ||
        this.teleportInvulnTimer > 0
      ) {
        return;
      }
      // Dodge i-frame: hindaran sempurna saat serangan tepat mengenai player
      if ((this.dashIFrameTimer || 0) > 0) {
        if (this.perfectDodgeTriggeredThisDash) return;
        this.perfectDodgeTriggeredThisDash = true;
        this.playerInvulnTimer = Math.max(this.playerInvulnTimer || 0, 0.25);
        this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.055);
        this.perfectDodgeSlowTimer = 0.24;
        this.counterReadyTimer = C.COUNTER_WINDOW_DURATION || 1.6;
        if (this.restoreOneHumanTeleportCharge) this.restoreOneHumanTeleportCharge();
        if (this.spawnCombatFlare) {
          this.spawnCombatFlare(this.player.x, this.playerGroundY - 22, 0x38bdf8, 1.35);
        }
        if (this.triggerCombatShake) this.triggerCombatShake(0.004, 90);
        PG.audio.playSfx('block');
        appState.actionLabel = 'PERFECT DODGE!';
        this.showNotice('PERFECT DODGE! Serangan berikutnya CRIT!');
        if (this.onBegalCombatTutorialEvent) {
          this.onBegalCombatTutorialEvent('perfect-dodge');
        }
        PG.hud.syncHud();
        return;
      }
      if (this.isBlocking && this.transformTimer <= 0) {
        const isPerfectParry = (this.blockElapsed || 0) <= (C.PERFECT_PARRY_WINDOW || 0.22);
        const pushPx = isPerfectParry ? 22 : 12;
        if (attacker && attacker.sprite && attacker.sprite.visible) {
          const dx = attacker.sprite.x - this.player.x;
          if (Math.abs(dx) > 2) this.facing = dx >= 0 ? 1 : -1;
          attacker.sprite.x += this.facing * pushPx;
          if (attacker.hurtTimer !== undefined) {
            attacker.state = 'hurt';
            attacker.hurtTimer = isPerfectParry ? (C.PARRY_STAGGER_DURATION || 0.85) : 0.24;
            attacker.isParryStaggered = isPerfectParry;
            attacker.attackPhase = 'none';
            attacker.attackTimer = 0;
            attacker.flashTimer = isPerfectParry ? 0.16 : 0.08;
            if (isPerfectParry && attacker.sprite) attacker.sprite.setTintFill(0xfef08a);
            if (attacker.telegraphGfx) attacker.telegraphGfx.clear();
          }
        } else if (this.monsterSprite && this.monsterSprite.visible) {
          const dx = this.monsterSprite.x - this.player.x;
          if (Math.abs(dx) > 2) this.facing = dx >= 0 ? 1 : -1;
          this.monsterSprite.x += this.facing * pushPx;
        }
        this.blockImpactTimer = isPerfectParry ? 0.18 : 0.28;
        if (appState.form === 'knight' && this.knightBlockSprite) {
          this.knightBlockSprite.anims.stop();
          this.knightBlockSprite.setFrame(3);
        } else if (appState.form !== 'knight' && (this.humanBlockSprite || this.humanBlockMaskSprite)) {
          if (this.humanBlockSprite && this.anims.exists('human-block-impact')) {
            this.humanBlockSprite.play('human-block-impact', true);
          }
          if (this.humanBlockMaskSprite && this.anims.exists('human-block-mask-impact')) {
            this.humanBlockMaskSprite.play('human-block-mask-impact', true);
          }
        }
        const contactX = this.player.x + this.facing * 12;
        const contactY = this.player.y - 22;
        const sparkEmitter = this.facing === 1 ? this.slashSparkRight : this.slashSparkLeft;
        if (sparkEmitter) {
          sparkEmitter.explode(isPerfectParry ? 12 : 6, contactX, contactY);
        }
        if (isPerfectParry) {
          this.hitstopTimer = Math.max(this.hitstopTimer || 0, 0.075);
          this.counterReadyTimer = C.COUNTER_WINDOW_DURATION || 1.6;
          if (this.restoreOneHumanTeleportCharge) this.restoreOneHumanTeleportCharge();
          if (this.spawnCombatFlare) {
            this.spawnCombatFlare(contactX, contactY, 0xfacc15, 1.65);
          }
          if (this.triggerCombatShake) this.triggerCombatShake(0.0065, 120);
          this.showNotice('PARRY! Begal sempoyongan — balas serang!');
          appState.actionLabel = 'PARRY!';
          if (this.onBegalCombatTutorialEvent) {
            this.onBegalCombatTutorialEvent('parried');
          }
        } else {
          appState.actionLabel = 'TANGKIS';
          if (this.onBegalCombatTutorialEvent) {
            this.onBegalCombatTutorialEvent('blocked');
          }
        }
        PG.audio.playSfx('block');
        PG.hud.syncHud();
        return;
      }
      const isKnight = appState.form === 'knight';
      const isBegalAttacker = Boolean(attacker && attacker.hurtTimer !== undefined);
      const finalDamage = isKnight
        ? isBegalAttacker
          ? C.BEGAL_VS_KNIGHT_DAMAGE
          : Math.max(1, Math.round(amount * C.KNIGHT_DAMAGE_MULT))
        : amount;
      appState.hp = Math.max(0, appState.hp - finalDamage);
      if (isKnight) {
        appState.knightHp = appState.hp;
      }
      this.playerInvulnTimer = 0.85;
      this.spawnDamageNumber(this.player.x, this.player.y - 38, finalDamage, '#ff5b6e');
      PG.audio.playSfx('player-hurt');
      PG.hud.syncHud();

      if (appState.hp <= 0) {
        if (this.inTrainingArena && !isKnight) {
          appState.hp = C.PLAYER_MAX_HP;
          PG.hud.syncHud();
          if (this.showNotice) this.showNotice('HP dipulihkan (Arena Latihan)');
          return;
        }
        if (isKnight) {
          this.isBlocking = false;
          this.blockImpactTimer = 0;
          this.pointerShootHeld = false;
          PG.input.clearAllInputs();
          this.playerInvulnTimer = Math.max(
            this.playerInvulnTimer,
            1.1 + 0.5,
          );
          this.startTransform('normal', 'armor-break');
        } else if (this.humanDeathSprite && this.anims.exists('human-death')) {
          this.isPlayerDying = true;
          this.playerDeathTimer = 2.0;
          this.playerInvulnTimer = 0;
          this.isBlocking = false;
          this.blockImpactTimer = 0;
          this.isPunching = false;
          this.shootAnimTimer = 0;
          this.pendingWeapon = null;
          this.pointerShootHeld = false;
          this.player.setVelocity(0, 0);
          PG.input.clearAllInputs();
          appState.actionLabel = 'TEWAS';
          if (
            this.monsterSprite &&
            this.monsterState !== 'death' &&
            this.anims.exists('monster-idle')
          ) {
            this.monsterState = 'idle';
            this.monsterSprite.play('monster-idle', true);
          }
          if (this.extraMonsters && this.anims.exists('monster-idle')) {
            for (let i = 0; i < this.extraMonsters.length; i += 1) {
              const m = this.extraMonsters[i];
              if (m.sprite && m.state !== 'death') {
                m.state = 'idle';
                m.sprite.play('monster-idle', true);
              }
            }
          }
          this.syncActiveFormSprite(this.time.now / 1000, this.playerJumpZ <= 0.5, 0, false);
          this.humanDeathSprite.clearTint();
          this.humanDeathSprite.setAlpha(1);
          this.humanDeathSprite.play('human-death', true);
          PG.hud.syncHud();
        } else {
          this.finishGameOver();
        }
      }
    },

    updateMonster(dt) {
      if (this.teleportInvulnTimer > 0) {
        this.teleportInvulnTimer = Math.max(0, this.teleportInvulnTimer - dt);
      }
      // Update invulnerability blink on player
      const isArmorBreaking =
        this.transformTimer > 0 && this.transformMode === 'armor-break';
      if (this.playerInvulnTimer > 0) {
        this.playerInvulnTimer = Math.max(0, this.playerInvulnTimer - dt);
        if (!isArmorBreaking && !this.isTeleporting) {
          const activePlayer = this.getActiveDisplaySprite();
          if (this._lastBlinkSprite && this._lastBlinkSprite !== activePlayer) {
            if (this._lastBlinkSprite.alpha < 1) this._lastBlinkSprite.setAlpha(1);
            this._lastBlinkSprite = null;
          }
          if (activePlayer) {
            if (this.playerInvulnTimer > 0) {
              activePlayer.setAlpha(Math.floor(this.playerInvulnTimer * 18) % 2 === 0 ? 0.5 : 1);
              this._lastBlinkSprite = activePlayer;
            } else {
              activePlayer.setAlpha(1);
              this._lastBlinkSprite = null;
            }
          }
        }
      } else if (!isArmorBreaking && !this.isTeleporting) {
        if (this._lastBlinkSprite) {
          if (this._lastBlinkSprite.alpha < 1) this._lastBlinkSprite.setAlpha(1);
          this._lastBlinkSprite = null;
        }
        const activePlayer = this.getActiveDisplaySprite();
        if (activePlayer && activePlayer.alpha < 1) activePlayer.setAlpha(1);
      }

      this.updateExtraMonsters(dt);

      if (!C.MONSTER_ENABLED && !this.monsterActive) {
        if (this.monsterSprite?.visible) this.monsterSprite.setVisible(false);
        if (this.monsterDarkAura?.visible) this.monsterDarkAura.setVisible(false);
        if (this.monsterShadow?.visible) this.monsterShadow.setVisible(false);
        if (this.monsterHpBg?.visible) this.monsterHpBg.setVisible(false);
        if (this.monsterHpFill?.visible) this.monsterHpFill.setVisible(false);
        return;
      }
      if (!this.monsterSprite) return;

      if (this.monsterRespawnTimer > 0) {
        this.monsterRespawnTimer = Math.max(0, this.monsterRespawnTimer - dt);
        if (this.monsterRespawnTimer === 0 && this.isPlaying) {
          this.spawnMonster();
        }
        return;
      }

      if (!this.monsterSprite.visible) return;

      this.monsterAttackCooldown = Math.max(0, this.monsterAttackCooldown - dt);
      this.monsterHurtCooldown = Math.max(0, this.monsterHurtCooldown - dt);

      if (this.monsterFlashTimer > 0) {
        this.monsterFlashTimer = Math.max(0, this.monsterFlashTimer - dt);
        if (this.monsterFlashTimer === 0) {
          this.monsterSprite.clearTint();
        }
      }

      if (this.monsterState === 'death') {
        if (this.monsterDarkAura) {
          const frameName = this.monsterSprite.frame?.name;
          if (frameName !== undefined && this.monsterDarkAura.frame?.name !== frameName) {
            this.monsterDarkAura.setFrame(frameName);
          }
          this.monsterDarkAura.setPosition(Math.round(this.monsterSprite.x), Math.round(this.monsterSprite.y));
          this.monsterDarkAura.setFlipX(this.monsterSprite.flipX);
        }
        if (this.monsterDeathTimer > 0) {
          this.monsterDeathTimer = Math.max(0, this.monsterDeathTimer - dt);
          const fadeRatio = this.monsterDeathTimer / 0.65;
          this.monsterSprite.setAlpha(Math.max(0, fadeRatio));
          if (this.monsterShadow) this.monsterShadow.setAlpha(0.85 * fadeRatio);
          if (this.monsterDarkAura) this.monsterDarkAura.setAlpha(0.56 * fadeRatio);
          if (this.monsterDeathTimer === 0) {
            this.monsterSprite.setVisible(false);
            if (this.monsterShadow) this.monsterShadow.setVisible(false);
            if (this.monsterDarkAura) this.monsterDarkAura.setVisible(false);
            this.monsterRespawnTimer = C.MONSTER_ENABLED ? 1.0 : 0;
            if (!C.MONSTER_ENABLED) this.monsterActive = false;
          }
        }
        return;
      }

      const dx = this.player.x - this.monsterSprite.x;
      const dy = this.playerGroundY - this.monsterSprite.y;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (this.monsterState === 'walk' || this.monsterState === 'idle') {
        if (absDx > 2) {
          this.monsterFacing = dx >= 0 ? 1 : -1;
          this.monsterSprite.setFlipX(this.monsterFacing === -1);
        }

        if (absDx <= 36 && absDy <= C.LANE_HIT_TOLERANCE && this.monsterAttackCooldown <= 0) {
          this.monsterState = 'attack';
          this.monsterAttackDealt = false;
          if (this.anims.exists('monster-attack')) {
            this.monsterSprite.play('monster-attack', true);
          }
          PG.audio.playSfx('monster-attack');
        } else if (absDx > 28 || absDy > 6) {
          const speed = Math.min(58, 28 + appState.kills * 2.5);
          const dist = Math.hypot(dx, dy) || 1;
          this.monsterSprite.x += (dx / dist) * speed * dt;
          this.monsterSprite.y = Phaser.Math.Clamp(
            this.monsterSprite.y + (dy / dist) * speed * C.Y_SPEED_RATIO * dt,
            C.ROAD_MIN_Y,
            C.ROAD_MAX_Y,
          );
          if (this.monsterSprite.anims.currentAnim?.key !== 'monster-walk' && this.anims.exists('monster-walk')) {
            this.monsterSprite.play('monster-walk', true);
          }
        } else if (this.monsterSprite.anims.currentAnim?.key !== 'monster-idle' && this.anims.exists('monster-idle')) {
          this.monsterSprite.play('monster-idle', true);
        }
        const mResolved = this.resolveCharacterCollision(
          this.monsterSprite.x,
          this.monsterSprite.y,
          13,
          5.5,
          'monster',
          dx >= 0 ? -1 : 1,
        );
        this.monsterSprite.x = mResolved.x;
        this.monsterSprite.y = mResolved.y;
      } else if (this.monsterState === 'attack') {
        const curFrame = this.monsterSprite.anims.currentFrame;
        if (
          !this.monsterAttackDealt &&
          curFrame &&
          (curFrame.textureFrame === 13 || curFrame.textureFrame === 14) &&
          absDx <= 44 &&
          absDy <= C.LANE_HIT_TOLERANCE &&
          this.playerJumpZ < 20
        ) {
          this.monsterAttackDealt = true;
          this.damagePlayer(C.MONSTER_ATTACK_DMG);
        }
      }

      // Sinkron bayangan, siluet kegelapan, Y-sorting depth & bar HP di atas kepala monster
      const mx = Math.round(this.monsterSprite.x);
      const my = Math.round(this.monsterSprite.y);
      const monsterDepthOffset = (this.monsterSprite.y - C.ROAD_MIN_Y) * 0.01;
      const auraPulse = Math.sin(this.time.now * 0.0028);
      this.monsterSprite.setDepth(4 + monsterDepthOffset);
      if (this.monsterShadow) {
        this.monsterShadow.setPosition(mx, my + 1);
        this.monsterShadow.setDepth(3 + monsterDepthOffset);
        this.monsterShadow.setFlipX(this.monsterSprite.flipX);
        this.monsterShadow.setScale(0.76 + auraPulse * 0.02, 0.62 - auraPulse * 0.015);
        this.monsterShadow.setAlpha(0.85);
      }
      if (this.monsterDarkAura) {
        const frameName = this.monsterSprite.frame?.name;
        if (frameName !== undefined && this.monsterDarkAura.frame?.name !== frameName) {
          this.monsterDarkAura.setFrame(frameName);
        }
        this.monsterDarkAura.setPosition(mx, my);
        this.monsterDarkAura.setFlipX(this.monsterSprite.flipX);
        this.monsterDarkAura.setDepth(3.9997 + monsterDepthOffset);
        this.monsterDarkAura.setAlpha(0.56 + auraPulse * 0.09);
      }
      if (this.monsterHpBg && this.monsterHpFill) {
        const barY = this.monsterSprite.y - 56;
        const pct = Math.max(0, this.monsterHp / Math.max(1, this.monsterMaxHp));
        const fillColor = pct > 0.5 ? 0x4ade80 : pct > 0.25 ? 0xfbbf24 : 0xff5b6e;
        this.monsterHpBg.setPosition(mx, barY);
        this.monsterHpFill.setPosition(mx - 15, barY);
        if (this.lastMonsterHpPct !== pct) {
          this.lastMonsterHpPct = pct;
          this.monsterHpFill.setScale(pct, 1);
        }
        if (this.lastMonsterHpColor !== fillColor) {
          this.lastMonsterHpColor = fillColor;
          this.monsterHpFill.setFillStyle(fillColor, 1);
        }
      }
    },

    updateExtraMonsters(dt) {
      if (!this.extraMonsters || this.extraMonsters.length === 0 || !this.player) return;
      const auraPulse = Math.sin(this.time.now * 0.0028);
      for (let i = 0; i < this.extraMonsters.length; i += 1) {
        const m = this.extraMonsters[i];
        if (!m.sprite || !m.sprite.visible) continue;

        m.attackCooldown = Math.max(0, m.attackCooldown - dt);
        m.hurtCooldown = Math.max(0, m.hurtCooldown - dt);

        if (m.flashTimer > 0) {
          m.flashTimer = Math.max(0, m.flashTimer - dt);
          if (m.flashTimer === 0) m.sprite.clearTint();
        }

        if (m.state === 'death') {
          if (m.darkAura) {
            const frameName = m.sprite.frame?.name;
            if (frameName !== undefined && m.darkAura.frame?.name !== frameName) {
              m.darkAura.setFrame(frameName);
            }
            m.darkAura.setPosition(Math.round(m.sprite.x), Math.round(m.sprite.y));
            m.darkAura.setFlipX(m.sprite.flipX);
          }
          if (m.deathTimer > 0) {
            m.deathTimer = Math.max(0, m.deathTimer - dt);
            const fadeRatio = m.deathTimer / 0.65;
            m.sprite.setAlpha(Math.max(0, fadeRatio));
            if (m.shadow) m.shadow.setAlpha(0.85 * fadeRatio);
            if (m.darkAura) m.darkAura.setAlpha(0.56 * fadeRatio);
            if (m.deathTimer === 0) {
              if (m.hpBg) m.hpBg.destroy();
              if (m.hpFill) m.hpFill.destroy();
              if (m.darkAura) m.darkAura.destroy();
              if (m.shadow) m.shadow.destroy();
              m.sprite.destroy();
              this.extraMonsters.splice(i, 1);
              i -= 1;
            }
          }
          continue;
        }

        const dx = this.player.x - m.sprite.x;
        const dy = this.playerGroundY - m.sprite.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        if (m.state === 'walk' || m.state === 'idle') {
          if (absDx > 2) {
            m.facing = dx >= 0 ? 1 : -1;
            m.sprite.setFlipX(m.facing === -1);
          }

          if (absDx <= 36 && absDy <= C.LANE_HIT_TOLERANCE && m.attackCooldown <= 0) {
            m.state = 'attack';
            m.attackDealt = false;
            if (this.anims.exists('monster-attack')) {
              m.sprite.play('monster-attack', true);
            }
            PG.audio.playSfx('monster-attack');
          } else if (absDx > 28 || absDy > 6) {
            const speed = Math.min(58, 28 + appState.kills * 2.5);
            const dist = Math.hypot(dx, dy) || 1;
            m.sprite.x += (dx / dist) * speed * dt;
            m.sprite.y = Phaser.Math.Clamp(
              m.sprite.y + (dy / dist) * speed * C.Y_SPEED_RATIO * dt,
              C.ROAD_MIN_Y,
              C.ROAD_MAX_Y,
            );
            if (m.sprite.anims.currentAnim?.key !== 'monster-walk' && this.anims.exists('monster-walk')) {
              m.sprite.play('monster-walk', true);
            }
          } else if (m.sprite.anims.currentAnim?.key !== 'monster-idle' && this.anims.exists('monster-idle')) {
            m.sprite.play('monster-idle', true);
          }
          const mResolved = this.resolveCharacterCollision(
            m.sprite.x,
            m.sprite.y,
            13,
            5.5,
            `extra-monster-${m.uid}`,
            dx >= 0 ? -1 : 1,
          );
          m.sprite.x = mResolved.x;
          m.sprite.y = mResolved.y;
        } else if (m.state === 'attack') {
          const curFrame = m.sprite.anims.currentFrame;
          if (
            !m.attackDealt &&
            curFrame &&
            (curFrame.textureFrame === 13 || curFrame.textureFrame === 14) &&
            absDx <= 44 &&
            absDy <= C.LANE_HIT_TOLERANCE &&
            this.playerJumpZ < 20
          ) {
            m.attackDealt = true;
            this.damagePlayer(C.MONSTER_ATTACK_DMG);
          }
        }

        const mx = Math.round(m.sprite.x);
        const my = Math.round(m.sprite.y);
        const monsterDepthOffset = (m.sprite.y - C.ROAD_MIN_Y) * 0.01;
        m.sprite.setDepth(4 + monsterDepthOffset);
        if (m.shadow) {
          m.shadow.setPosition(mx, my + 1);
          m.shadow.setDepth(3 + monsterDepthOffset);
          m.shadow.setFlipX(m.sprite.flipX);
          m.shadow.setScale(0.76 + auraPulse * 0.02, 0.62 - auraPulse * 0.015);
          m.shadow.setAlpha(0.85);
        }
        if (m.darkAura) {
          const frameName = m.sprite.frame?.name;
          if (frameName !== undefined && m.darkAura.frame?.name !== frameName) {
            m.darkAura.setFrame(frameName);
          }
          m.darkAura.setPosition(mx, my);
          m.darkAura.setFlipX(m.sprite.flipX);
          m.darkAura.setDepth(3.9997 + monsterDepthOffset);
          m.darkAura.setAlpha(0.56 + auraPulse * 0.09);
        }
        if (m.hpBg && m.hpFill) {
          const barY = m.sprite.y - 56;
          const pct = Math.max(0, m.hp / Math.max(1, m.maxHp));
          const fillColor = pct > 0.5 ? 0x4ade80 : pct > 0.25 ? 0xfbbf24 : 0xff5b6e;
          m.hpBg.setPosition(mx, barY);
          m.hpFill.setPosition(mx - 15, barY);
          if (m.lastHpPct !== pct) {
            m.lastHpPct = pct;
            m.hpFill.setScale(pct, 1);
          }
          if (m.lastHpColor !== fillColor) {
            m.lastHpColor = fillColor;
            m.hpFill.setFillStyle(fillColor, 1);
          }
        }
      }
    },

    resetBegalEnemies() {
      if (this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e.hpBg) e.hpBg.destroy();
          if (e.hpFill) e.hpFill.destroy();
          if (e.telegraphGfx) {
            e.telegraphGfx.clear();
            e.telegraphGfx.destroy();
            e.telegraphGfx = null;
          }
          if (e.weaponShadow) {
            e.weaponShadow.destroy();
            e.weaponShadow = null;
          }
          if (e.isSummoned) {
            if (e.sprite) e.sprite.destroy();
            if (e.shadow) e.shadow.destroy();
            continue;
          }
          if (e.sprite) {
            e.sprite.clearTint();
            e.sprite.setRotation(0);
            e.sprite.setAlpha(1);
          }
          if (e.shadow) {
            e.shadow.setAlpha(0.8);
            e.shadow.setScale(24 / 48, 0.5);
          }
        }
      }
      if (this.begalSprite && this.textures.exists('begal_sheet')) {
        this.begalSprite.setTexture('begal_sheet', 0);
      }
      if (this.begalGolokSprite && this.textures.exists('begal_golok_sheet')) {
        this.begalGolokSprite.setTexture('begal_golok_sheet', 0);
      }
      if (this.begalBatSprite && this.textures.exists('begal_bat_sheet')) {
        this.begalBatSprite.setTexture('begal_bat_sheet', 0);
      }
      this.begalEnemies = [];
      this.begalCombatActive = false;
    },

    activateBegalEnemies() {
      this.resetBegalEnemies();
      const S = PG.sprites || {};
      const stats = C.BEGAL_ENEMY_STATS;
      const defs = [
        {
          id: 'celurit',
          sprite: this.begalSprite,
          shadow: this.begalShadow,
          baseScale: S.BEGAL_SCALE,
          frameH: S.BEGAL_FRAME_H,
          cfg: stats.celurit,
          startDelay: 0.05,
          phase: 0,
        },
        {
          id: 'golok',
          sprite: this.begalGolokSprite,
          shadow: this.begalGolokShadow,
          baseScale: S.BEGAL_GOLOK_SCALE,
          frameH: S.BEGAL_GOLOK_FRAME_H,
          cfg: stats.golok,
          startDelay: 0.25,
          phase: 1.9,
        },
        {
          id: 'bat',
          sprite: this.begalBatSprite,
          shadow: this.begalBatShadow,
          baseScale: S.BEGAL_BAT_SCALE,
          frameH: S.BEGAL_BAT_FRAME_H,
          cfg: stats.bat,
          startDelay: 0.45,
          phase: 3.7,
        },
      ];
      for (let i = 0; i < defs.length; i += 1) {
        const d = defs[i];
        if (!d.sprite || !d.sprite.visible) continue;
        d.sprite.clearTint();
        d.sprite.setRotation(0);
        d.sprite.setAlpha(1);
        const hpBg = this.add.rectangle(0, 0, 24, 3, 0x090b12, 0.85).setDepth(10).setVisible(true);
        const hpFill = this.add
          .rectangle(0, 0, 22, 2, 0x4ade80, 1)
          .setOrigin(0, 0.5)
          .setDepth(11)
          .setVisible(true);
        this.begalEnemies.push({
          id: d.id,
          sprite: d.sprite,
          shadow: d.shadow,
          baseScale: d.baseScale,
          frameH: d.frameH,
          hp: d.cfg.hp,
          maxHp: d.cfg.hp,
          damage: d.cfg.damage,
          speed: d.cfg.speed,
          attackRange: d.cfg.range,
          baseCooldown: d.cfg.cooldown,
          laneOffset: d.cfg.laneOffset,
          attackCooldown: d.startDelay,
          attackTimer: 0,
          attackPhase: 'none',
          attackDealt: false,
          state: 'approach',
          hurtTimer: 0,
          dodgeTimer: 0,
          dodgeCooldown: 0,
          dodgeVx: 0,
          dodgeVy: 0,
          flashTimer: 0,
          deathTimer: 0,
          facing: d.sprite.x >= this.player.x ? -1 : 1,
          phase: d.phase,
          hpBg,
          hpFill,
          lastHpPct: -1,
          lastHpColor: -1,
        });
      }
      this.begalCombatActive = this.begalEnemies.length > 0;
      if (this.begalLaughEl && !this.begalLaughEl.hidden) {
        this.begalLaughEl.hidden = true;
      }
      if (this.begalCombatActive) {
        this.showNotice('Begal menyerang!');
      }
    },

    hasActiveBegalEnemies() {
      if (!this.begalCombatActive || !this.begalEnemies) return false;
      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (e.sprite && e.sprite.visible && e.state !== 'death') return true;
      }
      return false;
    },

    hasActiveStoryBegalEnemies() {
      if (!this.begalCombatActive || !this.begalEnemies) return false;
      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (!e.isSummoned && e.sprite && e.sprite.visible && e.state !== 'death') return true;
      }
      return false;
    },

    hasActiveSummonedBegalEnemies() {
      if (!this.begalCombatActive || !this.begalEnemies) return false;
      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (e.isSummoned && e.sprite && e.sprite.visible && e.state !== 'death') return true;
      }
      return false;
    },

    hasActivePrimaryMonster() {
      return Boolean(
        this.monsterSprite &&
          this.monsterSprite.visible &&
          this.monsterState !== 'death',
      );
    },

    hasActiveMonster() {
      if (this.hasActivePrimaryMonster()) return true;
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m.sprite && m.sprite.visible && m.state !== 'death') return true;
        }
      }
      return false;
    },

    isDaggerFormActive() {
      // Monster kota utama & tambahan (termasuk selama animasi mati hingga benar-benar lenyap)
      if (this.monsterSprite && this.monsterSprite.visible) return true;
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m && m.sprite && m.sprite.visible) return true;
        }
      }
      // Monster lorong Kos Kosan (aktif sejak reveal hingga benar-benar lenyap)
      if (
        this.inLorong &&
        this.lorongMonsterSprite &&
        this.lorongMonsterSprite.visible &&
        this.lorongMonsterState !== 'lurking'
      ) {
        return true;
      }
      return false;
    },

    isKnightTransformBlocked() {
      if ((appState.devMode && appState.devMasterTransform) || this.inTrainingArena) return false;
      if (this.hasActiveStoryBegalEnemies()) return true;
      if (
        appState.form !== 'knight' &&
        !this.hasActiveMonster() &&
        !this.hasActiveSummonedBegalEnemies() &&
        appState.hp > C.KNIGHT_TRANSFORM_MAX_HUMAN_HP
      ) {
        return true;
      }
      return false;
    },

    getBegalFocusX() {
      if (!this.begalEnemies || this.begalEnemies.length === 0) return this.player.x;
      let minX = Infinity;
      let maxX = -Infinity;
      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (!e.sprite || !e.sprite.visible || e.state === 'death') continue;
        if (e.sprite.x < minX) minX = e.sprite.x;
        if (e.sprite.x > maxX) maxX = e.sprite.x;
      }
      if (!Number.isFinite(minX)) return this.player.x;
      return (minX + maxX) * 0.5;
    },

    spawnDodgeParticles(enemy, dodgeVx, dodgeVy) {
      if (!enemy || !enemy.sprite) return;
      const cx = enemy.sprite.x;
      const cy = enemy.sprite.y;
      const height = Math.max(18, (enemy.frameH || 28) * (enemy.baseScale || 1));
      const baseDepth = 4 + (cy - C.ROAD_MIN_Y) * 0.01;
      const particleDepth = baseDepth - 0.0003;
      const dirX = dodgeVx >= 0 ? 1 : -1;
      const dirY = dodgeVy === 0 ? 0 : dodgeVy > 0 ? 1 : -1;
      const sparkColors = [0xffffff, 0xe0f2fe, 0x93c5fd, 0x38bdf8];
      const dustColors = [0xe2e8f0, 0xcbd5e1, 0x94a3b8];

      // 3 crisp pixel speed-lines trailing behind the dash
      for (let i = 0; i < 3; i += 1) {
        const w = 5 + Math.floor(Math.random() * 4);
        const startX = cx - dirX * (2 + Math.random() * 4);
        const startY = cy - height * (0.28 + i * 0.24) + (Math.random() - 0.5) * 3;
        const line = this.add.rectangle(
          Math.round(startX),
          Math.round(startY),
          w,
          1,
          sparkColors[i % sparkColors.length],
          0.92,
        );
        line.setDepth(particleDepth);
        this.tweens.add({
          targets: line,
          x: Math.round(startX - dirX * (10 + Math.random() * 8)),
          y: Math.round(startY - dirY * (2 + Math.random() * 3)),
          alpha: 0,
          scaleX: 0.35,
          duration: 180 + Math.floor(Math.random() * 90),
          ease: 'Quad.Out',
          onComplete: () => line.destroy(),
        });
      }

      // 8 pixel wind sparks bursting away from the dodge direction
      for (let i = 0; i < 8; i += 1) {
        const size = i < 3 ? 2 : 1;
        const startX = cx + (Math.random() - 0.5) * 8;
        const startY = cy - 4 - Math.random() * (height * 0.78);
        const spark = this.add.rectangle(
          Math.round(startX),
          Math.round(startY),
          size,
          size,
          sparkColors[i % sparkColors.length],
          0.95,
        );
        spark.setDepth(particleDepth);
        this.tweens.add({
          targets: spark,
          x: Math.round(startX - dirX * (8 + Math.random() * 14) + (Math.random() - 0.5) * 6),
          y: Math.round(startY - dirY * (3 + Math.random() * 7) - Math.random() * 6),
          alpha: 0,
          duration: 210 + Math.floor(Math.random() * 120),
          ease: 'Quad.Out',
          onComplete: () => spark.destroy(),
        });
      }

      // 3 small foot dust puffs at ground level
      for (let i = 0; i < 3; i += 1) {
        const puffW = i === 0 ? 3 : 2;
        const startX = cx - dirX * (1 + Math.random() * 5) + (Math.random() - 0.5) * 4;
        const startY = cy - 1 - Math.random() * 2;
        const puff = this.add.rectangle(
          Math.round(startX),
          Math.round(startY),
          puffW,
          2,
          dustColors[i % dustColors.length],
          0.8,
        );
        puff.setDepth(particleDepth);
        this.tweens.add({
          targets: puff,
          x: Math.round(startX - dirX * (6 + Math.random() * 7)),
          y: Math.round(startY - (3 + Math.random() * 4)),
          alpha: 0,
          scaleX: 1.5,
          scaleY: 1.3,
          duration: 220 + Math.floor(Math.random() * 90),
          ease: 'Quad.Out',
          onComplete: () => puff.destroy(),
        });
      }
    },

    spawnDodgeTrail(enemy) {
      if (!enemy || !enemy.sprite) return;
      const height = Math.max(18, (enemy.frameH || 28) * (enemy.baseScale || 1));
      const baseDepth = 4 + (enemy.sprite.y - C.ROAD_MIN_Y) * 0.01;
      const dirX = enemy.dodgeVx >= 0 ? 1 : -1;
      const isLine = Math.random() < 0.4;
      const color = Math.random() < 0.5 ? 0x93c5fd : 0xe0f2fe;
      const px = Math.round(enemy.sprite.x - dirX * (3 + Math.random() * 3));
      const py = Math.round(enemy.sprite.y - 4 - Math.random() * (height * 0.72));
      const trail = this.add.rectangle(px, py, isLine ? 4 : 2, isLine ? 1 : 2, color, 0.78);
      trail.setDepth(baseDepth - 0.0003);
      this.tweens.add({
        targets: trail,
        x: px - dirX * (6 + Math.floor(Math.random() * 5)),
        y: py - Math.floor(Math.random() * 3),
        alpha: 0,
        duration: 150 + Math.floor(Math.random() * 70),
        ease: 'Quad.Out',
        onComplete: () => trail.destroy(),
      });
    },

    drawBegalTelegraphFx(enemy, progress, color, timeSec) {
      if (!enemy || !enemy.sprite || !enemy.sprite.visible) return;
      if (!enemy.telegraphGfx) {
        enemy.telegraphGfx = this.add.graphics();
      }
      const g = enemy.telegraphGfx;
      g.clear();
      const depthOffset = (enemy.sprite.y - C.ROAD_MIN_Y) * 0.01;
      g.setDepth(4 + depthOffset + 0.0004);
      const p = Phaser.Math.Clamp(progress, 0, 1);
      const fx = enemy.sprite.x + enemy.facing * 12;
      const fy = enemy.sprite.y - enemy.frameH * enemy.baseScale * 0.72;
      const pulse = 0.72 + Math.sin(timeSec * 28) * 0.28;
      const grow = 0.55 + p * 0.75;
      // Soft concentric elliptical bloom
      g.fillStyle(color, 0.2 * pulse * (0.4 + p * 0.6));
      g.fillEllipse(fx, fy, 20 * grow, 16 * grow);
      g.fillStyle(color, 0.34 * pulse * (0.5 + p * 0.5));
      g.fillEllipse(fx, fy, 11 * grow, 9 * grow);
      // Tapered 4-point diamond star flare
      const rx = (6.5 + p * 7) * (0.85 + pulse * 0.22);
      const ry = (6.5 + p * 7) * (0.85 + pulse * 0.22);
      const w = 1.6 + p * 0.8;
      g.fillStyle(color, 0.88 * pulse);
      g.fillTriangle(fx - rx, fy, fx, fy - w, fx, fy + w);
      g.fillTriangle(fx + rx, fy, fx, fy - w, fx, fy + w);
      g.fillTriangle(fx, fy - ry, fx - w, fy, fx + w, fy);
      g.fillTriangle(fx, fy + ry, fx - w, fy, fx + w, fy);
      g.fillStyle(0xffffff, 0.92 * pulse);
      const ir = rx * 0.48;
      g.fillTriangle(fx - ir, fy, fx, fy - 0.9, fx, fy + 0.9);
      g.fillTriangle(fx + ir, fy, fx, fy - 0.9, fx, fy + 0.9);
      g.fillTriangle(fx, fy - ir, fx - 0.9, fy, fx + 0.9, fy);
      g.fillTriangle(fx, fy + ir, fx - 0.9, fy, fx + 0.9, fy);
    },

    spawnCombatFlare(x, y, color = 0xfacc15, sizeMult = 1) {
      const g = this.add.graphics();
      g.setDepth(12);
      const state = { t: 0 };
      this.tweens.add({
        targets: state,
        t: 1,
        duration: 210,
        ease: 'Quad.Out',
        onUpdate: () => {
          const p = state.t;
          const a = 1 - p;
          g.clear();
          g.lineStyle(1.8 * a + 0.4, color, a * 0.85);
          g.strokeEllipse(x, y, (8 + p * 28) * sizeMult, (6 + p * 22) * sizeMult);
          g.fillStyle(color, a * 0.24);
          g.fillEllipse(x, y, (14 + p * 16) * sizeMult, (11 + p * 13) * sizeMult);
          const r = (9 + p * 12) * sizeMult * (1 - p * 0.35);
          const w = 1.9 * a + 0.3;
          g.fillStyle(color, a * 0.92);
          g.fillTriangle(x - r, y, x, y - w, x, y + w);
          g.fillTriangle(x + r, y, x, y - w, x, y + w);
          g.fillTriangle(x, y - r, x - w, y, x + w, y);
          g.fillTriangle(x, y + r, x - w, y, x + w, y);
          g.fillStyle(0xffffff, a * 0.95);
          const ir = r * 0.5;
          g.fillTriangle(x - ir, y, x, y - w * 0.5, x, y + w * 0.5);
          g.fillTriangle(x + ir, y, x, y - w * 0.5, x, y + w * 0.5);
          g.fillTriangle(x, y - ir, x - w * 0.5, y, x + w * 0.5, y);
          g.fillTriangle(x, y + ir, x - w * 0.5, y, x + w * 0.5, y);
        },
        onComplete: () => g.destroy(),
      });
    },

    tryBegalDodge(enemy, threatDir, isRanged = false) {
      if (!enemy || !enemy.sprite || !enemy.sprite.visible) return false;
      if (enemy.state !== 'approach' || enemy.dodgeCooldown > 0 || enemy.isParryStaggered || enemy.hurtTimer > 0) return false;
      if (Math.random() >= C.BEGAL_DODGE_CHANCE) return false;

      const midRoadY = (C.ROAD_MIN_Y + C.ROAD_MAX_Y) * 0.5;
      const sideDir = enemy.sprite.y > midRoadY ? -1 : 1;
      enemy.state = 'dodge';
      enemy.dodgeTimer = C.BEGAL_DODGE_DURATION;
      enemy.dodgeCooldown = C.BEGAL_DODGE_COOLDOWN;
      enemy.dodgeVx = threatDir * (isRanged ? 40 : 125);
      enemy.dodgeVy = sideDir * (isRanged ? 115 : 70);
      enemy.sprite.setAlpha(0.62);

      this.spawnDodgeParticles(enemy, enemy.dodgeVx, enemy.dodgeVy);
      PG.audio.playSfx('switch-unarmed');
      return true;
    },

    damageBegal(enemy, amount, hitDir, isKnightHit, isHeadshot = false, hitMeta = null) {
      if (!enemy || !enemy.sprite || !enemy.sprite.visible || enemy.state === 'death') return;
      const isFinisher = Boolean(hitMeta && hitMeta.isFinisher);
      const isCounter = Boolean(hitMeta && hitMeta.isCounter);
      const extraKb = (hitMeta && hitMeta.extraKnockback) || 0;
      enemy.sprite.setAlpha(1);
      enemy.hp = Math.max(0, enemy.hp - amount);
      enemy.flashTimer = isCounter || isFinisher ? 0.12 : 0.09;
      enemy.sprite.setTintFill(isCounter ? 0xfef08a : 0xffffff);
      enemy.sprite.x += hitDir * ((isKnightHit ? 5 : 2.5) + extraKb);
      const topY = enemy.sprite.y - enemy.frameH * enemy.baseScale;
      this.spawnDamageNumber(
        enemy.sprite.x + (Math.random() - 0.5) * 10,
        topY - 4,
        amount,
        isCounter ? '#facc15' : isKnightHit ? '#38bdf8' : isFinisher ? '#fb923c' : '#fde68a',
        isHeadshot || isCounter || isFinisher,
      );
      if (isCounter || isFinisher) {
        this.hitstopTimer = Math.max(
          this.hitstopTimer || 0,
          isCounter ? 0.055 : 0.04,
        );
      }
      if (this.triggerCombatShake) {
        if (isCounter) this.triggerCombatShake(0.006, 100);
        else if (isFinisher) this.triggerCombatShake(0.0045, 80);
      }
      PG.audio.playSfx('monster-hit');

      if (enemy.hp <= 0) {
        enemy.state = 'death';
        enemy.attackPhase = 'none';
        enemy.isParryStaggered = false;
        if (enemy.telegraphGfx) enemy.telegraphGfx.clear();
        enemy.deathDone = false;
        enemy.deathTimer = 0.65;
        appState.kills += 1;
        if (enemy.hpBg) enemy.hpBg.setVisible(false);
        if (enemy.hpFill) enemy.hpFill.setVisible(false);
        enemy.sprite.setRotation(0);
        enemy.sprite.setAlpha(1);
        enemy.sprite.setScale(enemy.baseScale);
        enemy.sprite.setFlipX(enemy.facing === 1);
        const deathAnimMap = {
          celurit: 'begal-celurit-death',
          golok: 'begal-golok-death',
          bat: 'begal-bat-death',
        };
        const deathKey = deathAnimMap[enemy.id];
        if (deathKey && this.anims.exists(deathKey)) {
          enemy.sprite.play(deathKey, true);
        } else {
          enemy.sprite.anims.stop();
        }
        PG.audio.playSfx('monster-death');
        PG.hud.syncHud();
        return;
      }

      if (isCounter || isFinisher || (enemy.state !== 'attack' && enemy.hurtTimer <= 0)) {
        if (enemy.telegraphGfx) enemy.telegraphGfx.clear();
        enemy.state = 'hurt';
        enemy.attackPhase = 'none';
        enemy.isParryStaggered = false;
        enemy.hurtTimer = isCounter ? 0.34 : isFinisher ? 0.28 : 0.16;
      }
    },

    hitBegalWithBullet(bullet, bulletDir) {
      if (!this.begalCombatActive || !this.begalEnemies) return false;
      const bulletGroundY = bullet.getData('groundY') ?? this.playerGroundY;
      const isAimed = Boolean(bullet.getData('aimed'));
      let target = null;
      let targetHeadshot = false;
      let targetDist = Infinity;
      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (!e.sprite || !e.sprite.visible || e.state === 'death') continue;
        let hit = false;
        let isHeadshot = false;
        if (isAimed && this.getEnemyHitBoxes && this.evaluateAimedBulletHit) {
          const boxes = this.getEnemyHitBoxes('begal', e);
          const res = this.evaluateAimedBulletHit(bullet, e, boxes);
          hit = res.hit;
          isHeadshot = res.isHeadshot;
        } else {
          const height = e.frameH * e.baseScale;
          if (
            Math.abs(bullet.x - e.sprite.x) <= 16 &&
            Math.abs(bulletGroundY - e.sprite.y) <= C.BULLET_LANE_HIT_TOLERANCE &&
            bullet.y >= e.sprite.y - height &&
            bullet.y <= e.sprite.y + 4
          ) {
            hit = true;
          }
        }
        if (hit) {
          const dist = Math.hypot(bullet.x - e.sprite.x, bulletGroundY - e.sprite.y);
          if ((isHeadshot && !targetHeadshot) || (isHeadshot === targetHeadshot && dist < targetDist)) {
            targetDist = dist;
            target = e;
            targetHeadshot = isHeadshot;
          }
        }
      }
      if (!target) return false;
      const hitEmitter = bulletDir === 1 ? this.slashSparkRight : this.slashSparkLeft;
      if (hitEmitter) hitEmitter.explode(targetHeadshot ? 8 : 4, bullet.x, bullet.y);
      bullet.destroy();
      const dmg = C.DAMAGE_TABLE.normal.pistol * (targetHeadshot ? 2 : 1);
      this.damageBegal(target, dmg, bulletDir, false, targetHeadshot);
      return true;
    },

    getSolidCharacterColliders(excludeId = null) {
      const colliders = [];
      if (
        excludeId !== 'player' &&
        this.player &&
        !this.isPlayerDying
      ) {
        colliders.push({
          id: 'player',
          x: this.player.x,
          y: this.playerGroundY,
          rx: 8.5,
          ry: 4.5,
        });
      }
      if (
        excludeId !== 'monster' &&
        this.monsterSprite &&
        this.monsterSprite.visible &&
        this.monsterState !== 'death'
      ) {
        colliders.push({
          id: 'monster',
          x: this.monsterSprite.x,
          y: this.monsterSprite.y,
          rx: 13,
          ry: 5.5,
        });
      }
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (!m.sprite || !m.sprite.visible || m.state === 'death') continue;
          const id = `extra-monster-${m.uid}`;
          if (id === excludeId) continue;
          colliders.push({
            id,
            x: m.sprite.x,
            y: m.sprite.y,
            rx: 13,
            ry: 5.5,
          });
        }
      }
      const hasStoryBegalCombat = Boolean(
        this.begalEnemies && this.begalEnemies.some((e) => !e.isSummoned),
      );
      if (this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e.sprite || !e.sprite.visible) continue;
          const id = e.uid ? `begal-s-${e.uid}` : `begal-${e.id}`;
          if (id === excludeId) continue;
          colliders.push({
            id,
            x: e.sprite.x,
            y: e.sprite.y,
            rx: 8.5,
            ry: 4.5,
          });
        }
      }
      if (!hasStoryBegalCombat && !this.begalAllDefeated) {
        const npcDefs = [
          ['npc-celurit', this.begalSprite],
          ['npc-golok', this.begalGolokSprite],
          ['npc-bat', this.begalBatSprite],
        ];
        for (let i = 0; i < npcDefs.length; i += 1) {
          const [id, sprite] = npcDefs[i];
          if (id === excludeId || !sprite || !sprite.visible) continue;
          colliders.push({
            id,
            x: sprite.x,
            y: sprite.y,
            rx: 8.5,
            ry: 4.5,
          });
        }
      }
      if (
        excludeId !== 'motorcycle' &&
        this.motorcyclePhase === 'confrontation' &&
        this.motorcycleSprite &&
        this.motorcycleSprite.visible
      ) {
        colliders.push({
          id: 'motorcycle',
          x: this.motorcycleSprite.x,
          y: this.motorcycleY,
          rx: 18,
          ry: 3.5,
        });
      }
      if (
        excludeId !== 'burning-tire' &&
        this.burningTireSprite &&
        this.burningTireSprite.visible
      ) {
        colliders.push({
          id: 'burning-tire',
          x: this.burningTireSprite.x,
          y: this.burningTireSprite.y,
          rx: 20,
          ry: 6.5,
        });
      }
      if (
        excludeId !== 'gerobak-vendor' &&
        this.inKompleks &&
        this.vendorSprite &&
        this.vendorSprite.visible
      ) {
        colliders.push({
          id: 'gerobak-vendor',
          x: this.vendorSprite.x,
          y: this.vendorSprite.y,
          rx: 8.5,
          ry: 4.5,
        });
      }
      if (
        excludeId !== 'pos-ronda-satpam' &&
        this.inKompleks &&
        this.satpamSprite &&
        this.satpamSprite.visible
      ) {
        colliders.push({
          id: 'pos-ronda-satpam',
          x: this.satpamSprite.x,
          y: this.satpamSprite.y,
          rx: 8.5,
          ry: 4.5,
        });
      }
      if (
        excludeId !== 'bengkel-mechanic' &&
        this.inKompleks &&
        this.bengkelMechanicSprite &&
        this.bengkelMechanicSprite.visible
      ) {
        colliders.push({
          id: 'bengkel-mechanic',
          x: this.bengkelMechanicSprite.x,
          y: this.bengkelMechanicSprite.y,
          rx: 18,
          ry: 0.5,
        });
      }
      if (
        excludeId !== 'pak-ustad' &&
        this.inKompleks &&
        this.ustadSprite &&
        this.ustadSprite.visible
      ) {
        colliders.push({
          id: 'pak-ustad',
          x: this.ustadSprite.x,
          y: this.ustadSprite.y,
          rx: 8,
          ry: 4.5,
        });
      }
      if (
        excludeId !== 'kos-girl' &&
        this.inLorong &&
        this.kosGirlSprite &&
        this.kosGirlSprite.visible
      ) {
        colliders.push({
          id: 'kos-girl',
          x: Number.isFinite(this.kosGirlX) ? this.kosGirlX : this.kosGirlSprite.x,
          y: Number.isFinite(this.kosGirlY) ? this.kosGirlY : this.kosGirlSprite.y,
          rx: 8,
          ry: 4.5,
        });
      }
      if (
        excludeId !== 'lorong-monster' &&
        this.inLorong &&
        this.lorongMonsterSprite &&
        this.lorongMonsterSprite.visible &&
        this.lorongMonsterState !== 'death'
      ) {
        colliders.push({
          id: 'lorong-monster',
          x: Number.isFinite(this.lorongMonsterX)
            ? this.lorongMonsterX
            : this.lorongMonsterSprite.x,
          y: Number.isFinite(this.lorongMonsterY)
            ? this.lorongMonsterY
            : this.lorongMonsterSprite.y,
          rx: 10.5,
          ry: 4.5,
        });
      }
      const isCity = !PG.state || PG.state.location !== 'desert';
      if (isCity && !this.inKompleks && !this.inBedroom && !this.inLorong && !this.inTrainingArena) {
        const tileWWorld =
          this.viewHeightPx && this.cameraZoom
            ? Math.max(1, Math.round(this.viewHeightPx * C.BG_ROAD_TILE_ASPECT)) / this.cameraZoom
            : C.BASE_HEIGHT * C.BG_ROAD_TILE_ASPECT;
        const refX = this.player ? this.player.x : this.cameraX || 0;
        const rangeX = Math.max(600, (this.worldWidth || 0) * 0.75 + 120);
        const minTile = Math.floor((refX - rangeX) / tileWWorld);
        const maxTile = Math.floor((refX + rangeX) / tileWWorld);
        for (let tileIdx = minTile; tileIdx <= maxTile; tileIdx += 1) {
          const id = `street-lamp-${tileIdx}`;
          if (id === excludeId) continue;
          colliders.push({
            id,
            x: (tileIdx + 0.5) * tileWWorld,
            y: C.STREET_LAMP_BASE_Y,
            rx: C.STREET_LAMP_RX,
            ry: C.STREET_LAMP_RY,
          });
        }
      }
      return colliders;
    },

    getWalkMinY() {
      if (this.inTrainingArena) return C.TRAINING_MIN_Y;
      if (this.inLorong) return C.LORONG_MIN_Y;
      if (this.inKompleks) return C.KOMPLEKS_MIN_Y;
      return PG.state && PG.state.location === 'desert' ? C.DESERT_MIN_Y : C.ROAD_MIN_Y;
    },

    resolveCharacterCollision(x, y, rx, ry, excludeId, preferredXDir = 0) {
      const colliders = this.getSolidCharacterColliders(excludeId);
      const minRoadY = this.getWalkMinY();
      let nx = x;
      let ny = Phaser.Math.Clamp(y, minRoadY, C.ROAD_MAX_Y);
      const midRoadY = (minRoadY + C.ROAD_MAX_Y) * 0.5;

      for (let iter = 0; iter < 3; iter += 1) {
        let moved = false;
        for (let i = 0; i < colliders.length; i += 1) {
          const c = colliders[i];
          const minX = rx + c.rx;
          const minY = ry + c.ry;
          const dx = nx - c.x;
          const dy = ny - c.y;
          const ux = dx / minX;
          const uy = dy / minY;
          const distSq = ux * ux + uy * uy;
          if (distSq >= 1) continue;

          moved = true;
          if (distSq < 1e-6) {
            const dirY = ny > midRoadY ? -1 : 1;
            ny = Phaser.Math.Clamp(c.y + dirY * minY, minRoadY, C.ROAD_MAX_Y);
          } else {
            const dist = Math.sqrt(distSq);
            nx = c.x + (ux / dist) * minX;
            ny = Phaser.Math.Clamp(c.y + (uy / dist) * minY, minRoadY, C.ROAD_MAX_Y);
          }

          const clampedDy = ny - c.y;
          if (Math.abs(clampedDy) < minY) {
            const reqDx = minX * Math.sqrt(Math.max(0, 1 - (clampedDy / minY) ** 2));
            const curDx = nx - c.x;
            if (Math.abs(curDx) < reqDx) {
              const side =
                Math.abs(curDx) > 0.01
                  ? curDx >= 0 ? 1 : -1
                  : preferredXDir !== 0
                    ? preferredXDir
                    : x >= c.x ? 1 : -1;
              nx = c.x + side * reqDx;
            }
          }
        }
        if (!moved) break;
      }
      return { x: nx, y: ny };
    },

    applyBegalKoShadow(enemy, t = 1) {
      if (!enemy || !enemy.sprite) return;
      const koShadowMap = {
        golok: { ox: -1, oy: -6, sx: 0.72, sy: 0.72, wx: 11.5, wy: -1.2, wsx: 0.30, wsy: 0.25 },
        celurit: { ox: -0.5, oy: -7.5, sx: 0.70, sy: 0.68, wx: 8.5, wy: -1.5, wsx: 0.28, wsy: 0.22 },
        bat: { ox: -0.5, oy: -8.5, sx: 0.72, sy: 0.65, wx: 9.5, wy: -2.0, wsx: 0.32, wsy: 0.22 },
      };
      const ks = koShadowMap[enemy.id] || koShadowMap.golok;
      const flipSign = enemy.facing === 1 ? -1 : 1;
      const clampedT = Phaser.Math.Clamp(t, 0, 1);
      const ease = clampedT * (2 - clampedT);
      const depthOffset = (enemy.sprite.y - C.ROAD_MIN_Y) * 0.01;

      if (enemy.shadow) {
        const shX = enemy.sprite.x + ks.ox * flipSign * ease;
        const shY = enemy.sprite.y + Phaser.Math.Linear(1, ks.oy, ease);
        enemy.shadow.setAlpha(Phaser.Math.Linear(0.8, 0.82, ease));
        enemy.shadow.setScale(
          Phaser.Math.Linear(24 / 48, ks.sx, ease),
          Phaser.Math.Linear(0.5, ks.sy, ease),
        );
        enemy.shadow.setPosition(Math.round(shX), Math.round(shY));
        enemy.shadow.setDepth(3 + depthOffset);
        enemy.shadow.setVisible(true);
      }

      if (clampedT > 0.6 && this.textures.exists('player_ground_shadow')) {
        if (!enemy.weaponShadow) {
          enemy.weaponShadow = this.add
            .image(0, 0, 'player_ground_shadow')
            .setScale(ks.wsx, ks.wsy)
            .setAlpha(0)
            .setDepth(3 + depthOffset + 0.0001);
        }
        const wt = Phaser.Math.Clamp((clampedT - 0.6) / 0.4, 0, 1);
        enemy.weaponShadow.setPosition(
          Math.round(enemy.sprite.x + ks.wx * flipSign),
          Math.round(enemy.sprite.y + ks.wy),
        );
        enemy.weaponShadow.setDepth(3 + depthOffset + 0.0001);
        enemy.weaponShadow.setAlpha(0.5 * wt);
        enemy.weaponShadow.setVisible(true);
      }
    },

    updateBegalEnemies(dt, timeSec) {
      if (!this.begalCombatActive || !this.begalEnemies || !this.player) return;
      let aliveCount = 0;
      let hasPendingDeath = false;
      let hasStoryBegal = false;
      this.begalGlobalAttackGap = Math.max(0, (this.begalGlobalAttackGap || 0) - dt);
      let activeAttackers = 0;
      for (let k = 0; k < this.begalEnemies.length; k += 1) {
        const ae = this.begalEnemies[k];
        if (ae && ae.sprite && ae.sprite.visible && ae.state === 'attack') activeAttackers += 1;
      }
      const maxAttackers = C.MAX_BEGAL_CONCURRENT_ATTACKERS || 1;

      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (!e.isSummoned) hasStoryBegal = true;
        if (!e.sprite || !e.sprite.visible) continue;

        if (e.flashTimer > 0) {
          e.flashTimer = Math.max(0, e.flashTimer - dt);
          if (e.flashTimer === 0) e.sprite.clearTint();
        }

        if (e.state === 'death') {
          e.deathTimer = Math.max(0, e.deathTimer - dt);
          e.sprite.setAlpha(1);
          e.sprite.setRotation(0);
          e.sprite.setScale(e.baseScale);
          const depthOffset = (e.sprite.y - C.ROAD_MIN_Y) * 0.01;
          e.sprite.setDepth(4 + depthOffset);
          this.applyBegalKoShadow(e, 1 - e.deathTimer / 0.65);

          if (!e.deathDone) {
            if (!e.sprite.anims.isPlaying || e.deathTimer <= 0) {
              e.deathDone = true;
            } else {
              hasPendingDeath = true;
            }
          }
          continue;
        }

        aliveCount += 1;
        e.attackCooldown = Math.max(0, e.attackCooldown - dt);
        e.dodgeCooldown = Math.max(0, e.dodgeCooldown - dt);

        const animMap = {
          celurit: {
            idle: 'begal-idle',
            walk: 'begal-celurit-walk',
            windup: 'begal-celurit-attack-windup',
            strike: 'begal-celurit-attack-strike',
            recover: 'begal-celurit-attack-recover',
          },
          golok: {
            idle: 'begal-golok-idle',
            walk: 'begal-golok-walk',
            windup: 'begal-golok-attack-windup',
            strike: 'begal-golok-attack-strike',
            recover: 'begal-golok-attack-recover',
          },
          bat: {
            idle: 'begal-bat-idle',
            walk: 'begal-bat-walk',
            windup: 'begal-bat-attack-windup',
            strike: 'begal-bat-attack-strike',
            recover: 'begal-bat-attack-recover',
          },
        };
        const bAnim = animMap[e.id];
        const playLoop = (key) => {
          if (!key || !this.anims.exists(key)) return false;
          if (e.sprite.anims.currentAnim?.key !== key || !e.sprite.anims.isPlaying) {
            e.sprite.play(key, true);
          }
          return true;
        };
        const playOnce = (key) => {
          if (!key || !this.anims.exists(key)) return false;
          if (e.sprite.anims.currentAnim?.key !== key) {
            e.sprite.play(key, true);
          }
          return true;
        };

        if (this.isPlayerDying || !this.isPlaying) {
          if (bAnim) playLoop(bAnim.idle);
          const breath = Math.sin(timeSec * 3.1 + e.phase) * 0.5 + 0.5;
          e.sprite.setScale(e.baseScale * (1 - breath * 0.012), e.baseScale * (1 + breath * 0.028));
          e.sprite.setRotation(0);
          continue;
        }

        const dx = this.player.x - e.sprite.x;
        const dy = this.playerGroundY - e.sprite.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (e.state === 'dodge') {
          if (bAnim) playLoop(bAnim.idle);
          e.dodgeTimer = Math.max(0, e.dodgeTimer - dt);
          e.sprite.x += e.dodgeVx * dt;
          e.sprite.y = Phaser.Math.Clamp(e.sprite.y + e.dodgeVy * dt, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
          e.sprite.setRotation(-e.facing * 0.22);
          e.sprite.setScale(e.baseScale * 0.94, e.baseScale * 1.06);
          if (Math.random() < dt * 28) {
            this.spawnDodgeTrail(e);
          }
          if (e.dodgeTimer <= 0) {
            e.state = 'approach';
            e.sprite.setAlpha(1);
            e.sprite.setRotation(0);
            e.sprite.setScale(e.baseScale);
            e.attackCooldown = Math.max(e.attackCooldown, 0.25);
          }
        } else if (e.state === 'hurt') {
          if (e.telegraphGfx) e.telegraphGfx.clear();
          if (bAnim) playLoop(bAnim.idle);
          e.hurtTimer = Math.max(0, e.hurtTimer - dt);
          if (e.isParryStaggered) {
            const wobble = Math.sin(timeSec * 22 + e.phase) * 0.14;
            e.sprite.setRotation(-e.facing * 0.24 + wobble);
            e.sprite.setScale(e.baseScale * 0.94, e.baseScale * 1.05);
          } else {
            e.sprite.setRotation(-e.facing * 0.14);
            e.sprite.setScale(e.baseScale * 0.96, e.baseScale * 1.02);
          }
          if (e.hurtTimer <= 0) {
            e.state = 'approach';
            e.isParryStaggered = false;
            e.sprite.setRotation(0);
          }
        } else if (e.state === 'attack') {
          const bStats = (C.BEGAL_ENEMY_STATS && C.BEGAL_ENEMY_STATS[e.id]) || {};
          const windupDur = bStats.windup || 0.34;
          const strikeDur = bStats.strike || 0.13;
          const recoverDur = bStats.recover || 0.38;
          const teleColor = bStats.telegraphColor || 0xfacc15;
          e.sprite.setFlipX(e.facing === 1);
          e.attackTimer = Math.max(0, e.attackTimer - dt);
          if (e.attackPhase === 'windup') {
            if (bAnim && playOnce(bAnim.windup)) {
              e.sprite.setRotation(0);
              e.sprite.setScale(e.baseScale);
            } else {
              e.sprite.setRotation(-e.facing * 0.15);
              e.sprite.setScale(e.baseScale * 1.03, e.baseScale * 0.95);
            }
            const progress = windupDur > 0 ? 1 - e.attackTimer / windupDur : 1;
            this.drawBegalTelegraphFx(e, progress, teleColor, timeSec);
            if (e.attackTimer <= 0) {
              if (e.telegraphGfx) e.telegraphGfx.clear();
              e.attackPhase = 'strike';
              e.attackTimer = strikeDur;
              if (
                !e.attackDealt &&
                absDx <= e.attackRange + 14 &&
                absDy <= C.LANE_HIT_TOLERANCE &&
                this.playerJumpZ < 20
              ) {
                e.attackDealt = true;
                this.damagePlayer(e.damage, e);
              } else {
                PG.audio.playSfx('slash');
              }
            }
          } else if (e.attackPhase === 'strike') {
            if (e.telegraphGfx) e.telegraphGfx.clear();
            e.sprite.x += e.facing * 64 * dt;
            if (bAnim && playOnce(bAnim.strike)) {
              e.sprite.setRotation(0);
              e.sprite.setScale(e.baseScale);
            } else {
              e.sprite.setRotation(e.facing * 0.2);
              e.sprite.setScale(e.baseScale * 1.05, e.baseScale * 0.96);
            }
            if (e.attackTimer <= 0) {
              e.attackPhase = 'recover';
              e.attackTimer = recoverDur;
            }
          } else {
            if (e.telegraphGfx) e.telegraphGfx.clear();
            if (bAnim && playOnce(bAnim.recover)) {
              e.sprite.setRotation(0);
              e.sprite.setScale(e.baseScale);
            } else {
              e.sprite.setRotation(e.facing * 0.08 * (recoverDur > 0 ? e.attackTimer / recoverDur : 0));
              e.sprite.setScale(e.baseScale);
            }
            if (e.attackTimer <= 0) {
              e.state = 'approach';
              e.attackPhase = 'none';
              e.attackCooldown = e.baseCooldown + Math.random() * 0.18;
              this.begalGlobalAttackGap = C.BEGAL_ATTACK_GAP_MIN || 0.30;
              activeAttackers = Math.max(0, activeAttackers - 1);
              e.sprite.setRotation(0);
              if (bAnim) playLoop(bAnim.idle);
            }
          }
        } else {
          if (e.telegraphGfx) e.telegraphGfx.clear();
          if (absDx > 2) {
            e.facing = dx >= 0 ? 1 : -1;
            // Sprite sheet begal default menghadap kiri -> flip saat menghadap kanan
            e.sprite.setFlipX(e.facing === 1);
          }
          const bStats = (C.BEGAL_ENEMY_STATS && C.BEGAL_ENEMY_STATS[e.id]) || {};
          const canStartAttack =
            dt > 0 &&
            activeAttackers < maxAttackers &&
            (this.begalGlobalAttackGap || 0) <= 0 &&
            e.attackCooldown <= 0;
          if (absDx <= e.attackRange && absDy <= C.LANE_HIT_TOLERANCE && canStartAttack) {
            const windupDur = bStats.windup || 0.34;
            e.state = 'attack';
            e.attackPhase = 'windup';
            e.attackTimer = windupDur;
            e.attackDealt = false;
            activeAttackers += 1;
            this.drawBegalTelegraphFx(e, 0.05, bStats.telegraphColor || 0xfacc15, timeSec);
            if (bAnim && playOnce(bAnim.windup)) {
              e.sprite.setRotation(0);
              e.sprite.setScale(e.baseScale);
            }
            if (this.onBegalCombatTutorialEvent) {
              this.onBegalCombatTutorialEvent('begal-windup', e);
            }
          } else {
            const targetY = Phaser.Math.Clamp(
              this.playerGroundY + e.laneOffset,
              C.ROAD_MIN_Y,
              C.ROAD_MAX_Y,
            );
            const moveDy = targetY - e.sprite.y;
            const moveDx = absDx > e.attackRange - 6 ? dx : 0;
            const dist = Math.hypot(moveDx, moveDy);
            let vx = 0;
            let vy = 0;
            if (dist > 3) {
              vx = (moveDx / dist) * e.speed;
              vy = (moveDy / dist) * e.speed * C.Y_SPEED_RATIO;
            }
            // Jaga jarak tipis antar sesama begal agar tidak menumpuk di satu titik
            for (let j = 0; j < this.begalEnemies.length; j += 1) {
              if (i === j) continue;
              const other = this.begalEnemies[j];
              if (!other.sprite || !other.sprite.visible || other.state === 'death') continue;
              const sx = e.sprite.x - other.sprite.x;
              const sy = e.sprite.y - other.sprite.y;
              const sd = Math.hypot(sx, sy);
              if (sd < 20 && sd > 0.01) {
                const push = ((20 - sd) / 20) * 34;
                vx += (sx / sd) * push;
                vy += (sy / sd) * push * 0.6;
              }
            }
            e.sprite.x += vx * dt;
            e.sprite.y = Phaser.Math.Clamp(e.sprite.y + vy * dt, C.ROAD_MIN_Y, C.ROAD_MAX_Y);
            const moving = Math.hypot(vx, vy) > 4;
            if (moving) {
              if (bAnim && playLoop(bAnim.walk)) {
                e.sprite.setScale(e.baseScale);
                e.sprite.setRotation(0);
              } else {
                const bob = Math.abs(Math.sin(timeSec * 9.5 + e.phase));
                e.sprite.setScale(e.baseScale * (1 - bob * 0.025), e.baseScale * (1 + bob * 0.045));
                e.sprite.setRotation(Math.sin(timeSec * 9.5 + e.phase) * 0.045 * e.facing);
              }
            } else {
              if (bAnim) playLoop(bAnim.idle);
              const breath = Math.sin(timeSec * 3.4 + e.phase) * 0.5 + 0.5;
              e.sprite.setScale(e.baseScale * (1 - breath * 0.012), e.baseScale * (1 + breath * 0.028));
              e.sprite.setRotation(0);
            }
          }
        }

        // Cegah begal menembus karakter lain dan dorong berbelok mengitarinya
        const preferredPushX = e.state === 'dodge'
          ? (e.dodgeVx >= 0 ? -1 : 1)
          : e.state === 'attack'
            ? -e.facing
            : (dx >= 0 ? -1 : 1);
        const resolved = this.resolveCharacterCollision(
          e.sprite.x,
          e.sprite.y,
          8.5,
          4.5,
          e.uid ? `begal-s-${e.uid}` : `begal-${e.id}`,
          preferredPushX,
        );
        e.sprite.x = resolved.x;
        e.sprite.y = resolved.y;

        const ex = Math.round(e.sprite.x);
        const ey = Math.round(e.sprite.y);
        const depthOffset = (e.sprite.y - C.ROAD_MIN_Y) * 0.01;
        e.sprite.setDepth(4 + depthOffset);
        if (e.shadow) {
          e.shadow.setPosition(ex, ey + 1);
          e.shadow.setDepth(3 + depthOffset);
          e.shadow.setVisible(true);
        }
        if (e.hpBg && e.hpFill) {
          const barY = e.sprite.y - e.frameH * e.baseScale - 5;
          const pct = Math.max(0, e.hp / Math.max(1, e.maxHp));
          const fillColor = pct > 0.5 ? 0x4ade80 : pct > 0.25 ? 0xfbbf24 : 0xff5b6e;
          e.hpBg.setPosition(ex, barY);
          e.hpFill.setPosition(ex - 11, barY);
          if (e.lastHpPct !== pct) {
            e.lastHpPct = pct;
            e.hpFill.setScale(pct, 1);
          }
          if (e.lastHpColor !== fillColor) {
            e.lastHpColor = fillColor;
            e.hpFill.setFillStyle(fillColor, 1);
          }
        }
      }

      if (aliveCount === 0 && !hasPendingDeath) {
        this.begalCombatActive = false;
        if (hasStoryBegal && this.onAllBegalDefeated) {
          this.onAllBegalDefeated();
        }
      }
    },
  };
})();
