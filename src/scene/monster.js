(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;
  const DOM = PG.dom;
  const appState = PG.state;
  const BEGAL_ANIM_MAP = {
    celurit: {
      idle: 'begal-idle',
      walk: 'begal-celurit-walk',
      windup: 'begal-celurit-attack-windup',
      strike: 'begal-celurit-attack-strike',
      recover: 'begal-celurit-attack-recover',
      knockback: 'begal-celurit-knockback',
      hurt: 'begal-celurit-hurt',
    },
    golok: {
      idle: 'begal-golok-idle',
      walk: 'begal-golok-walk',
      windup: 'begal-golok-attack-windup',
      strike: 'begal-golok-attack-strike',
      recover: 'begal-golok-attack-recover',
      knockback: 'begal-golok-knockback',
      hurt: 'begal-golok-hurt',
    },
    bat: {
      idle: 'begal-bat-idle',
      walk: 'begal-bat-walk',
      windup: 'begal-bat-attack-windup',
      strike: 'begal-bat-attack-strike',
      recover: 'begal-bat-attack-recover',
      knockback: 'begal-bat-knockback',
      hurt: 'begal-bat-hurt',
    },
  };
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
      const selectedKind = appState.selectedSummonEnemy || '';
      if (selectedKind && this.inTrainingArena && this.summonTrainingEnemy) {
        this.summonTrainingEnemy(selectedKind);
        return;
      }
      const begalDefs = this.getBegalTypeDefs();
      const order = ['monster', 'celurit', 'golok', 'bat'];
      let chosenType = null;
      let chosenIdx = -1;
      if (selectedKind) {
        if (selectedKind === 'lorong-monster') {
          if (this.spawnExtraLorongMonster) {
            let activeCount = this.hasActivePrimaryMonster() ? 1 : 0;
            if (this.extraLorongMonsters) {
              for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
                const m = this.extraLorongMonsters[i];
                if (m && m.sprite && m.sprite.visible && m.state !== 'death') activeCount += 1;
              }
            }
            if (this.spawnExtraLorongMonster(activeCount)) {
              this.showNotice('Monster Lorong muncul!');
            }
          }
          return;
        }
        const selectedReady =
          selectedKind === 'monster'
            ? Boolean(this.monsterSprite)
            : Boolean(begalDefs[selectedKind] && this.textures.exists(begalDefs[selectedKind].texKey));
        if (selectedReady) {
          chosenType = selectedKind;
          chosenIdx = order.indexOf(selectedKind);
        }
      }
      if (!chosenType) {
        const startIdx = Number.isInteger(this.summonOrderIndex) ? this.summonOrderIndex : 0;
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
      }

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

    spawnExtraLorongMonster(activeCount = 0) {
      if (!this.textures.exists('lorong_monster_walk') || !this.player) return false;
      const S = PG.sprites || {};
      const minX = (this.inTrainingArena ? C.TRAINING_MIN_X : C.LORONG_MIN_X) + 18;
      const maxX = (this.inTrainingArena ? C.TRAINING_MAX_X : C.LORONG_MAX_X) - 20;
      const minY = this.inTrainingArena ? C.TRAINING_MIN_Y : C.LORONG_MIN_Y;
      const maxY = this.inTrainingArena ? C.TRAINING_MAX_Y : C.LORONG_MAX_Y;
      const spawnRight = activeCount % 2 === 0
        ? this.player.x < (minX + maxX) * 0.5
        : this.player.x >= (minX + maxX) * 0.5;
      const xOffset = 34 + (activeCount % 3) * 14;
      const rawX = spawnRight ? maxX - xOffset : minX + xOffset;
      const rawY = Phaser.Math.Clamp(
        this.playerGroundY + (Math.random() - 0.5) * 16,
        minY,
        maxY,
      );
      const resolved = this.resolveCharacterCollision
        ? this.resolveCharacterCollision(rawX, rawY, 10.5, 4.5, null, spawnRight ? 1 : -1)
        : { x: rawX, y: rawY };
      const x = Phaser.Math.Clamp(resolved.x, minX, maxX);
      const y = Phaser.Math.Clamp(resolved.y, minY, maxY);
      const facing = this.player.x >= x ? 1 : -1;
      const maxHp = C.LORONG_MONSTER_MAX_HP || 135;
      const uid = (this._nextSummonUid = (this._nextSummonUid || 0) + 1);
      const depthOffset = (y - C.ROAD_MIN_Y) * 0.01;

      const sprite = this.add.sprite(x, y, 'lorong_monster_walk', 0);
      sprite.setOrigin(0.5, S.LORONG_MONSTER_WALK_ORIGIN_Y);
      sprite.setScale(S.LORONG_MONSTER_SCALE);
      sprite.setDepth(4 + depthOffset);
      sprite.setFlipX(facing > 0);
      sprite.setVisible(true);

      const shadow = this.add
        .image(Math.round(x), Math.round(y) + 0.5, 'monster_ground_shadow')
        .setScale(0.68, 0.52)
        .setAlpha(0.78)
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
        shadow,
        hpBg,
        hpFill,
        x,
        y,
        hp: maxHp,
        maxHp,
        state: 'chasing',
        facing,
        walkPos: 0,
        walkFrame: 0,
        attackFrame: 0,
        attackTimer: 0,
        attackCooldown: 0.6,
        attackHitDealt: false,
        flashTimer: 0,
        hurtTimer: 0,
        hurtCooldown: 0,
        deathTimer: 0,
        lastHpPct: -1,
        lastHpColor: -1,
      };
      if (!Array.isArray(this.extraLorongMonsters)) {
        this.extraLorongMonsters = [];
      }
      this.extraLorongMonsters.push(m);
      return true;
    },

    resetExtraLorongMonsters() {
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m.hpBg) m.hpBg.destroy();
          if (m.hpFill) m.hpFill.destroy();
          if (m.shadow) m.shadow.destroy();
          if (m.sprite) m.sprite.destroy();
        }
      }
      this.extraLorongMonsters = [];
    },

    applyParryDamageBuff(amount) {
      if ((this.parryDamageBuffTimer || 0) > 0 && amount > 0) {
        return Math.max(amount + 1, Math.round(amount * (C.PARRY_DAMAGE_BUFF_MULT || 1.5)));
      }
      return amount;
    },

    damageExtraLorongMonster(m, amount, hitDir, isKnightHit, isHeadshot = false, isUnarmedHuman = false) {
      if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) return;
      amount = this.applyParryDamageBuff(amount);
      if (isUnarmedHuman && !isKnightHit) {
        m.flashTimer = 0.08;
        m.sprite.setTintFill(0x94a3b8);
        this.spawnDamageNumber(
          m.x + (Math.random() - 0.5) * 10,
          m.y - 52,
          'KEBAL!',
          '#cbd5e1',
          false,
        );
        PG.audio.playSfx('switch-unarmed');
        if (this.showNotice && (this.lorongPunchWarnTimer || 0) <= 0) {
          this.lorongPunchWarnTimer = 1.6;
          this.showNotice('Pukulan biasa tidak mempan! Pakai Belati [2]');
        }
        return;
      }
      const maxHp = m.maxHp || C.LORONG_MONSTER_MAX_HP || 135;
      m.hp = Math.max(0, (m.hp ?? maxHp) - amount);
      m.flashTimer = 0.12;
      if (this.applyEnemyYellowFlash) {
        this.applyEnemyYellowFlash(m, 0xef4444, m.flashTimer, 0.42);
      } else {
        m.sprite.setTint(0xff6b6b);
      }
      const minX = (this.inTrainingArena ? C.TRAINING_MIN_X : C.LORONG_MIN_X) + 18;
      const maxX = (this.inTrainingArena ? C.TRAINING_MAX_X : C.LORONG_MAX_X) - 20;
      const minY = this.inTrainingArena ? C.TRAINING_MIN_Y : C.LORONG_MIN_Y;
      const maxY = this.inTrainingArena ? C.TRAINING_MAX_Y : C.LORONG_MAX_Y;
      const nextX = Phaser.Math.Clamp(m.x + hitDir * (isKnightHit ? 5 : 2.5), minX, maxX);
      if (this.resolveCharacterCollision) {
        const resolved = this.resolveCharacterCollision(
          nextX,
          m.y,
          10.5,
          4.5,
          `extra-lorong-${m.uid}`,
          hitDir,
        );
        m.x = Phaser.Math.Clamp(resolved.x, minX, maxX);
        m.y = Phaser.Math.Clamp(resolved.y, minY, maxY);
      } else {
        m.x = nextX;
      }
      const isParryBuffed = (this.parryDamageBuffTimer || 0) > 0;
      this.spawnDamageNumber(
        m.x + (Math.random() - 0.5) * 12,
        m.y - 52,
        amount,
        isParryBuffed ? '#facc15' : isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
        isParryBuffed ? 'CRITICAL!' : null,
      );
      PG.audio.playSfx('monster-hit');

      if (m.hp <= 0) {
        m.state = 'death';
        m.deathTimer = 0;
        m.attackTimer = 0;
        m.attackHitDealt = false;
        appState.kills += 1;
        if (m.hpBg) m.hpBg.setVisible(false);
        if (m.hpFill) m.hpFill.setVisible(false);
        PG.audio.playSfx('monster-death');
        PG.hud.syncHud();
        return;
      }
      if (m.hurtCooldown <= 0) {
        m.hurtTimer = 0.18;
        m.hurtCooldown = 0.28;
      }
    },

    hitExtraLorongMonsterWithBullet(bullet, bulletDir) {
      if (!this.extraLorongMonsters || this.extraLorongMonsters.length === 0) return false;
      const bulletGroundY = bullet.getData('groundY') ?? this.playerGroundY;
      const isAimed = Boolean(bullet.getData('aimed'));
      for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
        const m = this.extraLorongMonsters[i];
        if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
        let hit = false;
        let isHeadshot = false;
        if (isAimed && this.getEnemyHitBoxes && this.evaluateAimedBulletHit) {
          const boxes = this.getEnemyHitBoxes('lorongMonster', m.sprite);
          const res = this.evaluateAimedBulletHit(bullet, m, boxes);
          hit = res.hit;
          isHeadshot = res.isHeadshot;
        } else if (
          Math.abs(bullet.x - m.x) <= 22 &&
          Math.abs(bulletGroundY - m.y) <= C.BULLET_LANE_HIT_TOLERANCE &&
          bullet.y >= m.y - 56 &&
          bullet.y <= m.y + 4
        ) {
          hit = true;
        }
        if (hit) {
          const hitEmitter = bulletDir === 1 ? this.slashSparkRight : this.slashSparkLeft;
          if (hitEmitter) hitEmitter.explode(isHeadshot ? 8 : 4, bullet.x, bullet.y);
          bullet.destroy();
          const baseDmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
          const dmg = isAimed ? baseDmg : Math.max(1, Math.round(baseDmg / 3));
          this.damageExtraLorongMonster(m, dmg, bulletDir, false, isHeadshot);
          return true;
        }
      }
      return false;
    },

    updateExtraLorongMonsters(dt = 0) {
      if (!this.extraLorongMonsters || this.extraLorongMonsters.length === 0 || !this.player) return;
      const S = PG.sprites || {};
      const timeSec = this.time ? this.time.now * 0.001 : 0;
      const walkFrames = S.LORONG_MONSTER_WALK_FRAME_COUNT || 8;
      const attackFrames = S.LORONG_MONSTER_ATTACK_FRAME_COUNT || 8;
      const hasPlayer = Boolean(this.player && !this.isPlayerDying);
      const minX = (this.inTrainingArena ? C.TRAINING_MIN_X : C.LORONG_MIN_X) + 18;
      const maxX = (this.inTrainingArena ? C.TRAINING_MAX_X : C.LORONG_MAX_X) - 20;
      const minY = this.inTrainingArena ? C.TRAINING_MIN_Y : C.LORONG_MIN_Y;
      const maxY = this.inTrainingArena ? C.TRAINING_MAX_Y : C.LORONG_MAX_Y;

      for (let i = this.extraLorongMonsters.length - 1; i >= 0; i -= 1) {
        const m = this.extraLorongMonsters[i];
        if (!m || !m.sprite) {
          this.extraLorongMonsters.splice(i, 1);
          continue;
        }
        if (dt > 0 && m.attackCooldown > 0) m.attackCooldown = Math.max(0, m.attackCooldown - dt);
        if (dt > 0 && m.hurtCooldown > 0) m.hurtCooldown = Math.max(0, m.hurtCooldown - dt);
        if (dt > 0 && m.hurtTimer > 0) m.hurtTimer = Math.max(0, m.hurtTimer - dt);
        if (dt > 0 && m.flashTimer > 0) {
          m.flashTimer = Math.max(0, m.flashTimer - dt);
          if (m.flashTimer <= 0) {
            m.sprite.clearTint();
            if (this.clearEnemyYellowFlash) this.clearEnemyYellowFlash(m);
          }
        }
        if (m.yellowFlashOverlay && m.yellowFlashOverlay.visible && this.syncEnemyYellowFlash) {
          this.syncEnemyYellowFlash(m);
        }
        const moveM = (nx, ny, dir = 0) => {
          const cx = Phaser.Math.Clamp(nx, minX, maxX);
          const cy = Phaser.Math.Clamp(ny, minY, maxY);
          if (this.resolveCharacterCollision) {
            const res = this.resolveCharacterCollision(cx, cy, 10.5, 4.5, `extra-lorong-${m.uid}`, dir);
            m.x = Phaser.Math.Clamp(res.x, minX, maxX);
            m.y = Phaser.Math.Clamp(res.y, minY, maxY);
          } else {
            m.x = cx;
            m.y = cy;
          }
        };

        if (m.state === 'death') {
          m.deathTimer = (m.deathTimer || 0) + dt;
          if (m.hpBg) m.hpBg.setVisible(false);
          if (m.hpFill) m.hpFill.setVisible(false);
          const hasDeathSheet = this.textures.exists('lorong_monster_death');
          const depthOffset = (m.y - C.ROAD_MIN_Y) * 0.01;
          m.sprite.setDepth(4 + depthOffset);
          if (m.shadow) {
            m.shadow.setDepth(3 + depthOffset);
            m.shadow.setPosition(m.x, m.y + 0.5);
          }
          if (hasDeathSheet) {
            const deathDur = 1.9;
            const totalFrames = S.LORONG_MONSTER_DEATH_FRAME_COUNT || 8;
            const t = Phaser.Math.Clamp(m.deathTimer / deathDur, 0, 1);
            const frameTimings = [0, 0.09, 0.19, 0.29, 0.42, 0.58, 0.75, 0.89, 1.01];
            let frameIdx = 0;
            for (let fi = 0; fi < totalFrames; fi += 1) {
              if (t >= frameTimings[fi]) frameIdx = fi;
            }
            if (m.sprite.texture.key !== 'lorong_monster_death') {
              m.sprite.setTexture('lorong_monster_death', frameIdx);
            } else {
              m.sprite.setFrame(frameIdx);
            }
            m.sprite.setOrigin(0.5, S.LORONG_MONSTER_DEATH_ORIGIN_Y);
            m.sprite.setScale(S.LORONG_MONSTER_SCALE);
            m.sprite.setFlipX(m.facing === 1);
            m.sprite.setAngle(0);
            m.sprite.setPosition(m.x, m.y);
            const endFade = t >= 0.86 ? 1 - Phaser.Math.Clamp((t - 0.86) / 0.14, 0, 1) : 1;
            m.sprite.setAlpha(endFade);
            if (m.shadow) m.shadow.setAlpha(endFade * 0.78);
            if (t >= 1) {
              if (m.hpBg) m.hpBg.destroy();
              if (m.hpFill) m.hpFill.destroy();
              if (m.shadow) m.shadow.destroy();
              m.sprite.destroy();
              this.extraLorongMonsters.splice(i, 1);
            }
          } else {
            const t = Phaser.Math.Clamp(m.deathTimer / 0.65, 0, 1);
            m.sprite.setAlpha(1 - t);
            if (m.shadow) m.shadow.setAlpha((1 - t) * 0.78);
            if (t >= 1) {
              if (m.hpBg) m.hpBg.destroy();
              if (m.hpFill) m.hpFill.destroy();
              if (m.shadow) m.shadow.destroy();
              m.sprite.destroy();
              this.extraLorongMonsters.splice(i, 1);
            }
          }
          continue;
        }

        const pDx = hasPlayer ? this.player.x - m.x : Infinity;
        const pDy = hasPlayer ? this.playerGroundY - m.y : Infinity;
        const absDx = Math.abs(pDx);
        const absDy = Math.abs(pDy);

        if (m.state === 'chasing') {
          if (hasPlayer) {
            if (absDx > 2) m.facing = pDx >= 0 ? 1 : -1;
            if (
              absDx <= C.LORONG_MONSTER_ATTACK_RANGE_X &&
              absDy <= C.LORONG_MONSTER_ATTACK_RANGE_Y &&
              m.attackCooldown <= 0
            ) {
              m.state = 'attacking';
              m.attackTimer = 0;
              m.attackFrame = 0;
              m.attackHitDealt = false;
              m.senseDismissed = false;
            } else if (dt > 0) {
              const stopDistX = Math.max(20, C.LORONG_MONSTER_ATTACK_RANGE_X - 6);
              const desiredDx = absDx > stopDistX ? pDx - m.facing * stopDistX : 0;
              const dist = Math.hypot(desiredDx, pDy);
              const stepSpeed = C.LORONG_MONSTER_CHASE_SPEED;
              if (dist > 0.6) {
                const vx = (desiredDx / dist) * stepSpeed;
                const vy = (pDy / dist) * (stepSpeed * 0.62);
                const prevX = m.x;
                const prevY = m.y;
                moveM(prevX + vx * dt, prevY + vy * dt, desiredDx >= 0 ? 1 : -1);
                const moved = Math.hypot(m.x - prevX, m.y - prevY);
                const speedRatio = Phaser.Math.Clamp(moved / Math.max(0.001, stepSpeed * dt), 0.35, 1.25);
                m.walkPos = (m.walkPos + dt * C.LORONG_MONSTER_WALK_FPS * speedRatio) % walkFrames;
                m.walkFrame = Math.floor(m.walkPos);
              } else {
                m.walkFrame = 0;
              }
            }
          }
        } else if (m.state === 'attacking') {
          const attackDur = attackFrames / C.LORONG_MONSTER_ATTACK_FPS;
          if (dt > 0) {
            m.attackTimer += dt;
            const fIdx = Math.min(attackFrames - 1, Math.max(0, Math.floor(m.attackTimer * C.LORONG_MONSTER_ATTACK_FPS)));
            m.attackFrame = fIdx;
            if (hasPlayer && fIdx >= 2 && fIdx <= 5) {
              const lungeMult = fIdx === 3 || fIdx === 4 ? 1.0 : 0.62;
              const yAlign = Phaser.Math.Clamp(pDy * 1.4, -14, 14);
              moveM(m.x + m.facing * C.LORONG_MONSTER_ATTACK_LUNGE_SPEED * lungeMult * dt, m.y + yAlign * dt, m.facing);
            }
            if (!m.attackHitDealt && (fIdx === 3 || fIdx === 4)) {
              m.attackHitDealt = true;
              const playerInFront = hasPlayer && (this.player.x - m.x) * (m.facing || 1) >= -4;
              if (
                playerInFront &&
                absDx <= C.LORONG_MONSTER_ATTACK_RANGE_X + 10 &&
                absDy <= C.LORONG_MONSTER_ATTACK_RANGE_Y + 4 &&
                this.damagePlayer
              ) {
                const proxyAttacker = {
                  sprite: { visible: true, x: m.x, y: m.y },
                  facing: m.facing,
                };
                this.damagePlayer(C.LORONG_MONSTER_ATTACK_DAMAGE, proxyAttacker);
                const pushDelta = proxyAttacker.sprite.x - m.x;
                if (Math.abs(pushDelta) > 0.01) {
                  moveM(m.x + pushDelta, m.y, pushDelta >= 0 ? 1 : -1);
                }
              }
            }
            if (m.attackTimer >= attackDur) {
              m.state = 'chasing';
              m.attackTimer = 0;
              m.attackFrame = 0;
              m.attackHitDealt = false;
              m.attackCooldown = C.LORONG_MONSTER_ATTACK_COOLDOWN;
            }
          }
        }

        const isAttacking = m.state === 'attacking' && this.textures.exists('lorong_monster_attack');
        let originY = S.LORONG_MONSTER_WALK_ORIGIN_Y;
        let rotDeg = 0;
        const rawBreath = Math.sin(timeSec * 3.4 + m.uid * 1.3) * 0.5 + 0.5;
        const breath = Math.pow(rawBreath, 1.5);
        let sx = S.LORONG_MONSTER_SCALE * (1 - breath * 0.005);
        let sy = S.LORONG_MONSTER_SCALE * (1 + breath * 0.016);
        if (isAttacking) {
          const af = Phaser.Math.Clamp(m.attackFrame || 0, 0, attackFrames - 1);
          if (m.sprite.texture.key !== 'lorong_monster_attack') {
            m.sprite.setTexture('lorong_monster_attack', af);
          } else {
            m.sprite.setFrame(af);
          }
          originY = S.LORONG_MONSTER_ATTACK_ORIGIN_Y;
          rotDeg = m.facing * (af <= 1 ? -1.4 : af <= 4 ? 3.2 : 1.0);
        } else {
          const wf = Phaser.Math.Clamp(m.walkFrame || 0, 0, walkFrames - 1);
          if (m.sprite.texture.key !== 'lorong_monster_walk') {
            m.sprite.setTexture('lorong_monster_walk', wf);
          } else {
            m.sprite.setFrame(wf);
          }
        }
        const depthOffset = (m.y - C.ROAD_MIN_Y) * 0.01;
        m.sprite.setOrigin(0.5, originY);
        m.sprite.setPosition(m.x, m.y);
        m.sprite.setScale(sx, sy);
        m.sprite.setFlipX(m.facing > 0);
        m.sprite.setAngle(rotDeg);
        m.sprite.setAlpha(1);
        m.sprite.setDepth(4 + depthOffset);
        if (m.shadow) {
          m.shadow.setPosition(m.x, m.y + 0.5);
          m.shadow.setDepth(3 + depthOffset);
          m.shadow.setVisible(true);
        }
        const pct = Math.max(0, Math.min(1, (m.hp || 0) / (m.maxHp || 1)));
        const barY = m.y - 62;
        if (m.hpBg && m.hpFill) {
          m.hpBg.setPosition(m.x, barY).setVisible(true);
          m.hpFill.setPosition(m.x - 15, barY).setVisible(true);
          if (pct !== m.lastHpPct) {
            m.lastHpPct = pct;
            m.hpFill.setScale(Math.max(0.001, pct), 1);
          }
          const color = pct > 0.5 ? 0x4ade80 : pct > 0.25 ? 0xfacc15 : 0xf87171;
          if (color !== m.lastHpColor) {
            m.lastHpColor = color;
            m.hpFill.setFillStyle(color, 1);
          }
        }
      }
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

    spawnDamageNumber(x, y, amount, color, isHeadshot = false, labelOverride = null) {
      const isCrit = Boolean(labelOverride);
      const isSpecial = isHeadshot || isCrit;
      const label = typeof amount === 'number' ? `-${amount}` : String(amount);
      const txt = this.add.text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: isHeadshot ? '12px' : isCrit ? '10px' : '9px',
        fontStyle: 'bold',
        color: isHeadshot || isCrit ? '#ff4d4d' : color,
        stroke: '#090b12',
        strokeThickness: isHeadshot ? 3 : isCrit ? 2.5 : 2,
      });
      txt.setOrigin(0.5, 0.5);
      txt.setDepth(22);
      txt.setResolution(2);
      this.tweens.add({
        targets: txt,
        y: y - (isSpecial ? 22 : 18),
        alpha: 0,
        duration: isSpecial ? 680 : 560,
        ease: 'Quad.Out',
        onComplete: () => txt.destroy(),
      });
      const tagText = isHeadshot ? 'HEADSHOT!' : labelOverride;
      if (tagText) {
        const hsTxt = this.add.text(x, y - 10, tagText, {
          fontFamily: 'monospace',
          fontSize: isHeadshot ? '7px' : '6px',
          fontStyle: 'bold',
          color: isHeadshot ? '#fde047' : '#ff4d4d',
          stroke: '#090b12',
          strokeThickness: isHeadshot ? 2 : 1.5,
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

      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death' || (m.hp || 0) <= 0) continue;
          const dx = m.x - this.player.x;
          const dy = m.y - this.playerGroundY;
          if (Math.abs(dy) <= C.LANE_HIT_TOLERANCE) {
            const inFront = Math.abs(dx) <= 18 || (dx > 0 ? 1 : -1) === this.facing;
            if (inFront && Math.abs(dx) <= reach) {
              const dist = Math.hypot(dx, dy);
              if (dist < closestDist) {
                closestDist = dist;
                closest = { type: 'extra-lorong-monster', monster: m };
              }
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
      } else if (closest.type === 'extra-lorong-monster') {
        this.damageExtraLorongMonster(closest.monster, dmg, this.facing, isKnightHit, false, isUnarmedHuman);
      } else {
        if (closest.enemy.state === 'dodge') return;
        const canEnemyDodge = !closest.enemy.isParryStaggered && !(hitMeta && (hitMeta.isFinisher || hitMeta.isCounter));
        if (canEnemyDodge && this.tryBegalDodge(closest.enemy, this.facing, false)) return;
        this.damageBegal(closest.enemy, dmg, this.facing, isKnightHit, false, hitMeta);
      }
    },

    damageExtraMonster(m, amount, hitDir, isKnightHit, isHeadshot = false) {
      if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') return;
      amount = this.applyParryDamageBuff(amount);
      m.hp = Math.max(0, m.hp - amount);
      m.flashTimer = 0.12;
      if (this.applyEnemyYellowFlash) {
        this.applyEnemyYellowFlash(m, 0xef4444, m.flashTimer, 0.42);
      } else {
        m.sprite.setTint(0xff6b6b);
      }
      m.sprite.x += hitDir * (isKnightHit ? 5 : 2.5);
      const isParryBuffed = (this.parryDamageBuffTimer || 0) > 0;
      this.spawnDamageNumber(
        m.sprite.x + (Math.random() - 0.5) * 12,
        m.sprite.y - 48,
        amount,
        isParryBuffed ? '#facc15' : isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
        isParryBuffed ? 'CRITICAL!' : null,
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
          const baseDmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
          const dmg = isAimed ? baseDmg : Math.max(1, Math.round(baseDmg / 3));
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
      amount = this.applyParryDamageBuff(amount);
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
      this.lorongMonsterFlashTimer = 0.12;
      if (this.lorongMonsterSprite && this.applyEnemyYellowFlash) {
        this._lorongMonsterFlashProxy = this._lorongMonsterFlashProxy || {
          sprite: this.lorongMonsterSprite,
          yellowFlashOverlay: null,
        };
        this._lorongMonsterFlashProxy.sprite = this.lorongMonsterSprite;
        this._lorongMonsterFlashProxy.flashTimer = this.lorongMonsterFlashTimer;
        this.applyEnemyYellowFlash(this._lorongMonsterFlashProxy, 0xef4444, this.lorongMonsterFlashTimer, 0.42);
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
      const isParryBuffed = (this.parryDamageBuffTimer || 0) > 0;
      this.spawnDamageNumber(
        this.lorongMonsterX + (Math.random() - 0.5) * 12,
        this.lorongMonsterY - 52,
        amount,
        isParryBuffed ? '#facc15' : isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
        isParryBuffed ? 'CRITICAL!' : null,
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
      const baseDmg = C.DAMAGE_TABLE.normal.pistol * (isHeadshot ? 2 : 1);
      const dmg = isAimed ? baseDmg : Math.max(1, Math.round(baseDmg / 3));
      this.damageLorongMonster(dmg, bulletDir, false, isHeadshot);
      return true;
    },

    damageMonster(amount, hitDir, isKnightHit, isHeadshot = false) {
      if (!this.monsterSprite || !this.monsterSprite.visible || this.monsterState === 'death') return;
      amount = this.applyParryDamageBuff(amount);
      this.monsterHp = Math.max(0, this.monsterHp - amount);
      this.monsterFlashTimer = 0.12;
      if (this.monsterSprite && this.applyEnemyYellowFlash) {
        this._primaryMonsterFlashProxy = this._primaryMonsterFlashProxy || {
          sprite: this.monsterSprite,
          yellowFlashOverlay: null,
        };
        this._primaryMonsterFlashProxy.sprite = this.monsterSprite;
        this._primaryMonsterFlashProxy.flashTimer = this.monsterFlashTimer;
        this.applyEnemyYellowFlash(this._primaryMonsterFlashProxy, 0xef4444, this.monsterFlashTimer, 0.42);
      }
      this.monsterSprite.x += hitDir * (isKnightHit ? 5 : 2.5);
      const isParryBuffed = (this.parryDamageBuffTimer || 0) > 0;
      this.spawnDamageNumber(
        this.monsterSprite.x + (Math.random() - 0.5) * 12,
        this.monsterSprite.y - 48,
        amount,
        isParryBuffed ? '#facc15' : isKnightHit ? '#38bdf8' : '#fde68a',
        isHeadshot,
        isParryBuffed ? 'CRITICAL!' : null,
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
      if (DOM.overlayLoadLabel) DOM.overlayLoadLabel.textContent = 'LOAD GAME';
      if (DOM.overlayLoadBtn) DOM.overlayLoadBtn.hidden = false;
      if (DOM.menuMainView) DOM.menuMainView.hidden = false;
      if (DOM.menuLoadView) DOM.menuLoadView.hidden = true;
      DOM.overlayScreen.classList.remove('is-main-menu');
      DOM.overlayScreen.classList.add('is-gameover');
      if (this.syncPauseSaveButton) this.syncPauseSaveButton();
      DOM.overlayScreen.hidden = false;
    },

    isPlayerUnarmed() {
      return appState.form !== 'knight' && appState.weapon === 'unarmed';
    },

    isArmedWeaponEnemy(enemy) {
      return Boolean(enemy && enemy.id && C.BEGAL_ENEMY_STATS && C.BEGAL_ENEMY_STATS[enemy.id]);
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
      // Dodge i-frame: hindaran biasa (saat cahaya biru) vs Perfect Dodge (saat cahaya kuning)
      const isUnblockable = Boolean(
        attacker &&
          (attacker.isUnblockable ||
            (attacker.id &&
              C.BEGAL_ENEMY_STATS &&
              C.BEGAL_ENEMY_STATS[attacker.id] &&
              C.BEGAL_ENEMY_STATS[attacker.id].unblockable)),
      );
      if (this.isDashing && this.dashIsDodge) {
        if (this.perfectDodgeTriggeredThisDash) return;
        const attackerInPerfect = Boolean(
          attacker &&
            !isUnblockable &&
            (attacker.inPerfectDodgeWindow ||
              (attacker.state === 'attacking' && attacker.attackFrame === 2)),
        );
        const isPerfectDodge =
          !isUnblockable &&
          Boolean(
            this.dashStartedInPerfectWindow ||
              this.playerSenseType === 'yellow' ||
              attackerInPerfect,
          );
        if (isPerfectDodge) {
          this.triggerPerfectDodge(attacker);
          return;
        }
        this.perfectDodgeTriggeredThisDash = true;
        if (false) {
        } else {
          if (this.spawnCombatFlare) {
            this.spawnCombatFlare(this.player.x, this.playerGroundY - 22, 0x38bdf8, 0.95);
          }
          appState.actionLabel = 'DODGE!';
          if (this.onBegalCombatTutorialEvent) {
            this.onBegalCombatTutorialEvent('dodged');
          }
        }
        PG.hud.syncHud();
        return;
      }
      const cannotBlockArmedEnemy = this.isArmedWeaponEnemy(attacker);
      let armedBlockReduced = false;
      if (isUnblockable && this.isBlocking && this.transformTimer <= 0) {
        this.isBlocking = false;
        this.blockImpactTimer = 0.22;
        if (this.spawnCombatFlare) {
          this.spawnCombatFlare(this.player.x + this.facing * 10, this.playerGroundY - 22, 0xff4d6d, 1.35);
        }
        if (this.triggerCombatShake) this.triggerCombatShake(0.006, 110);
        this.showNotice('TAK BISA DITANGKIS! Harus menghindar!');
        appState.actionLabel = 'TEMBUS!';
      } else if (cannotBlockArmedEnemy && this.isBlocking && this.transformTimer <= 0) {
        this.isBlocking = false;
        this.blockImpactTimer = 0.22;
        armedBlockReduced = true;
        if (this.spawnCombatFlare) {
          this.spawnCombatFlare(this.player.x + this.facing * 10, this.playerGroundY - 22, 0xfb923c, 1.25);
        }
        if (this.triggerCombatShake) this.triggerCombatShake(0.005, 95);
        this.showNotice('Tak bisa diblok penuh! Damage berkurang 1/3');
        appState.actionLabel = 'TEMBUS!';
      } else if (this.isBlocking && this.transformTimer <= 0) {
        const isPerfectParry = (this.blockElapsed || 0) <= (C.PERFECT_PARRY_WINDOW || 0.22);
        const parryKnockPx = C.PARRY_KNOCKBACK_PX || 30;
        const pushPx = isPerfectParry ? parryKnockPx : 12;
        const attackerOrigX = attacker && attacker.sprite ? attacker.sprite.x : null;
        if (attacker && attacker.sprite && attacker.sprite.visible) {
          const dx = attacker.sprite.x - this.player.x;
          if (Math.abs(dx) > 2) this.facing = dx >= 0 ? 1 : -1;
          if (attacker.hurtTimer !== undefined) {
            attacker.state = 'hurt';
            attacker.hurtTimer = isPerfectParry ? (C.PARRY_STAGGER_DURATION || 1.0) : 0.24;
            attacker.attackCooldown = Math.max(attacker.attackCooldown || 0, isPerfectParry ? 1.0 : 0.35);
            attacker.isParryStaggered = isPerfectParry;
            attacker.attackPhase = 'none';
            attacker.attackTimer = 0;
            attacker.attackDealt = true;
            attacker.inPerfectDodgeWindow = false;
            attacker.flashTimer = isPerfectParry ? 0.18 : 0.08;
            attacker.parryClashSwingTimer = isPerfectParry ? 0.13 : 0.18;
            attacker.parryKnockbackTimer = isPerfectParry ? 0.2 : 0.1;
            attacker.parryKnockbackVx = (this.facing * pushPx) / (isPerfectParry ? 0.12 : 0.06);
            if (attacker.sprite) {
              const strikeKey = attacker.id ? `begal-${attacker.id}-strike` : null;
              attacker.facing = -this.facing;
              attacker.sprite.setFlipX(attacker.facing === 1);
              attacker.sprite.setRotation(0);
              attacker.sprite.setScale(attacker.baseScale);
              if (strikeKey && this.anims.exists(strikeKey)) {
                attacker.sprite.play(strikeKey, true);
              } else if (isPerfectParry) {
                const kbKey = attacker.id ? `begal-${attacker.id}-knockback` : null;
                if (kbKey && this.anims.exists(kbKey)) attacker.sprite.play(kbKey, false);
              }
              if (isPerfectParry) {
                this.applyEnemyYellowFlash(attacker, 0xfef08a, attacker.flashTimer, 0.35);
              }
            }
            if (attacker.telegraphGfx) attacker.telegraphGfx.clear();
          } else {
            attacker.sprite.x += this.facing * pushPx;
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
          let stunCount = attacker && attacker.sprite && attacker.sprite.visible ? 1 : 0;
          const extraCandidates = this.getActiveThreatEntries
            ? this.getActiveThreatEntries({
                includeStrike: true,
                ignoreDismissed: true,
                skipUnblockable: true,
                maxDxBonus: 34,
                maxDyBonus: 14,
              })
            : [];
          const isUnarmedNow = this.isPlayerUnarmed ? this.isPlayerUnarmed() : false;
          for (let i = 0; i < extraCandidates.length; i += 1) {
            const entry = extraCandidates[i];
            if (attacker && entry.target && entry.target === attacker) continue;
            const isSameNonBegalAttacker = Boolean(
              attacker &&
                attackerOrigX !== null &&
                attacker.hurtTimer === undefined &&
                entry.kind !== 'begal' &&
                Math.abs(entry.x - attackerOrigX) < 1,
            );
            if (isUnarmedNow && entry.isArmed) continue;
            const awayDir = entry.x >= this.player.x ? 1 : -1;
            this.stunEnemyFromParry(
              entry,
              awayDir,
              pushPx + (isSameNonBegalAttacker ? 0 : 6),
              C.PARRY_STAGGER_DURATION || 1.0,
              true,
            );
            if (!isSameNonBegalAttacker) stunCount += 1;
          }
          if (stunCount >= 2) {
            this.playerInvulnTimer = Math.max(this.playerInvulnTimer || 0, 0.34);
          }
          this.hitstopTimer = Math.max(this.hitstopTimer || 0, stunCount >= 2 ? 0.095 : 0.075);
          this.parryDamageBuffTimer = C.PARRY_DAMAGE_BUFF_DURATION || 2.0;
          if (this.restoreOneHumanTeleportCharge) this.restoreOneHumanTeleportCharge();
          if (this.spawnCombatFlare) {
            this.spawnCombatFlare(contactX, contactY, 0xfacc15, stunCount >= 2 ? 1.95 : 1.65);
          }
          if (this.triggerCombatShake) {
            this.triggerCombatShake(stunCount >= 2 ? 0.0085 : 0.0065, stunCount >= 2 ? 150 : 120);
          }
          if (this.updatePlayerThreatSense) {
            this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
          }
          this.showNotice(
            stunCount >= 2
              ? `PERFECT PARRY ×${stunCount}! Semua musuh STUN!`
              : 'PERFECT PARRY! DMG 1.5× selama 2 detik!',
          );
          appState.actionLabel = stunCount >= 2 ? `PARRY ×${stunCount}!` : 'PARRY!';
          if (this.onBegalCombatTutorialEvent) {
            this.onBegalCombatTutorialEvent('perfect-parried');
          }
        } else {
          appState.actionLabel = 'TANGKIS';
          if (this.onBegalCombatTutorialEvent) {
            this.onBegalCombatTutorialEvent('blocked');
          }
        }
        PG.audio.playSfx(isPerfectParry ? 'perfect-parry' : 'parry');
        PG.hud.syncHud();
        return;
      }
      const failedSenseType =
        this.playerSenseType ||
        (attacker && attacker.isUnblockable
          ? 'red'
          : attacker && (attacker.inPerfectDodgeWindow || (attacker.state === 'attacking' && attacker.attackFrame === 2))
            ? 'yellow'
            : null);
      if (failedSenseType && this.spawnSenseShatterFx) {
        this.spawnSenseShatterFx(failedSenseType);
      }
      if (this.dismissActiveThreatSense) {
        this.dismissActiveThreatSense(false);
      }
      const isKnight = appState.form === 'knight';
      const isBegalAttacker = Boolean(attacker && attacker.hurtTimer !== undefined);
      const baseFinalDamage = isKnight
        ? isBegalAttacker
          ? C.BEGAL_VS_KNIGHT_DAMAGE
          : Math.max(1, Math.round(amount * C.KNIGHT_DAMAGE_MULT))
        : amount;
      const finalDamage = armedBlockReduced
        ? Math.max(1, Math.round(baseFinalDamage * (2 / 3)))
        : baseFinalDamage;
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
          if (this._primaryMonsterFlashProxy && this.clearEnemyYellowFlash) {
            this.clearEnemyYellowFlash(this._primaryMonsterFlashProxy);
          }
        }
      }
      if (this._primaryMonsterFlashProxy && this._primaryMonsterFlashProxy.yellowFlashOverlay && this._primaryMonsterFlashProxy.yellowFlashOverlay.visible && this.syncEnemyYellowFlash) {
        this._primaryMonsterFlashProxy.flashTimer = this.monsterFlashTimer || 0;
        this.syncEnemyYellowFlash(this._primaryMonsterFlashProxy);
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
          this.monsterSenseDismissed = false;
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
        const mFacing = this.monsterSprite.flipX ? 1 : -1;
        const playerInFront = dx * mFacing >= -4;
        if (
          !this.monsterAttackDealt &&
          curFrame &&
          (curFrame.textureFrame === 13 || curFrame.textureFrame === 14) &&
          playerInFront &&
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
          if (m.flashTimer === 0) {
            m.sprite.clearTint();
            if (this.clearEnemyYellowFlash) this.clearEnemyYellowFlash(m);
          }
        }
        if (m.yellowFlashOverlay && m.yellowFlashOverlay.visible && this.syncEnemyYellowFlash) {
          this.syncEnemyYellowFlash(m);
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
          const mFacing = m.sprite.flipX ? 1 : -1;
          const playerInFront = dx * mFacing >= -4;
          if (
            !m.attackDealt &&
            curFrame &&
            (curFrame.textureFrame === 13 || curFrame.textureFrame === 14) &&
            playerInFront &&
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
          if (e.yellowFlashOverlay) {
            e.yellowFlashOverlay.destroy();
            e.yellowFlashOverlay = null;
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
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death') return true;
        }
      }
      return false;
    },

    isDaggerFormActive() {
      // Opsi Mode Dev: Belati Teleport selalu aktif
      if (appState.devMode && appState.devAlwaysDagger) return true;
      // Monster kota utama & tambahan (termasuk selama animasi mati hingga benar-benar lenyap)
      if (this.monsterSprite && this.monsterSprite.visible) return true;
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m && m.sprite && m.sprite.visible) return true;
        }
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && m.sprite && m.sprite.visible) return true;
        }
      }
      // Monster lorong Kos Kosan / Arena Latihan (aktif sejak reveal hingga benar-benar lenyap)
      if (
        (this.inLorong || this.inTrainingArena) &&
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

    getNearestCombatEnemy() {
      if (!this.player) return null;
      const px = this.player.x;
      const py = this.playerGroundY;
      const maxDx = this.inTrainingArena ? 500 : 240;
      const maxDy = this.inTrainingArena ? 120 : 64;
      let best = null;
      let bestDist = Infinity;
      const consider = (x, y) => {
        const dx = Math.abs(x - px);
        const dy = Math.abs(y - py);
        if (dx > maxDx || dy > maxDy) return;
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = { x, y };
        }
      };
      if (this.hasActivePrimaryMonster && this.hasActivePrimaryMonster()) {
        consider(this.monsterSprite.x, this.monsterSprite.y);
      }
      if (this.extraMonsters) {
        for (let i = 0; i < this.extraMonsters.length; i += 1) {
          const m = this.extraMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death') {
            consider(m.sprite.x, m.sprite.y);
          }
        }
      }
      if (this.isLorongMonsterTargetable && this.isLorongMonsterTargetable()) {
        consider(this.lorongMonsterX, this.lorongMonsterY);
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && m.sprite && m.sprite.visible && m.state !== 'death' && (m.hp || 0) > 0) {
            consider(m.x, m.y);
          }
        }
      }
      if (this.begalCombatActive && this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e && e.sprite && e.sprite.visible && e.state !== 'death') {
            consider(e.sprite.x, e.sprite.y);
          }
        }
      }
      return best;
    },

    ensurePlayerSenseTextures() {
      if (this._senseTexturesRequested) return;
      this._senseTexturesRequested = true;
      const defs = [
        ['sense_blue', 'data:image/png;base64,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'],
        ['sense_yellow', 'data:image/png;base64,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'],
        ['sense_red', 'data:image/png;base64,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'],
      ];
      for (const [key, src] of defs) {
        if (this.textures.exists(key)) continue;
        const img = new Image();
        img.onload = () => {
          if (!this.textures.exists(key)) {
            this.textures.addImage(key, img);
            const tex = this.textures.get(key);
            if (tex && tex.setFilter && Phaser.Textures && Phaser.Textures.FilterMode) {
              tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
            }
          }
        };
        img.src = src;
      }
    },

    hidePlayerThreatSense() {
      this.playerSenseType = null;
      if (this.playerSenseSprite) {
        this.playerSenseSprite.setVisible(false);
      }
    },

    spawnSenseShatterFx(type = 'blue') {
      if (!this.player || !this.add || !this.tweens) return;
      const isKnight = appState.form === 'knight';
      const headOffsetY = isKnight ? 44 : 38;
      const cx = this.player.x;
      const cy = this.playerGroundY - (this.playerJumpZ || 0) - headOffsetY;
      const palette =
        type === 'yellow'
          ? { main: 0xfacc15, core: 0xfef9c3, glow: 0xeab308 }
          : type === 'red'
            ? { main: 0xff4d6d, core: 0xffe4e6, glow: 0xdc2626 }
            : { main: 0x38bdf8, core: 0xe0f2fe, glow: 0x0284c7 };

      const g = this.add.graphics();
      g.setDepth(12.6);
      // 3 pecahan busur melengkung berujung tajam (kiri, tengah, kanan) yang patah, miring & gugur
      const arcs = [
        { x: -6.5, y: 2, a0: Math.PI * 1.02, a1: Math.PI * 1.38, vx: -17, vy: -8, spin: -2.2, r: 10.5, w: 1.55 },
        { x: 0, y: -1.5, a0: Math.PI * 1.36, a1: Math.PI * 1.66, vx: (Math.random() - 0.5) * 9, vy: -12, spin: (Math.random() < 0.5 ? -1 : 1) * 1.6, r: 10, w: 1.65 },
        { x: 6.5, y: 2, a0: Math.PI * 1.64, a1: Math.PI * 1.98, vx: 17, vy: -8, spin: 2.2, r: 10.5, w: 1.55 },
      ];
      // 9 serpihan kaca berlian tajam berukuran ringkas yang berjatuhan dengan gravitasi
      const shards = [];
      for (let i = 0; i < 9; i += 1) {
        const ang = Math.PI + (i / 8) * Math.PI;
        const dist = 4 + Math.random() * 7;
        const speed = 11 + Math.random() * 19;
        shards.push({
          x: Math.cos(ang) * dist,
          y: Math.sin(ang) * (dist * 0.56) + 3,
          vx: Math.cos(ang) * speed + (Math.random() - 0.5) * 10,
          vy: -10 - Math.random() * 16,
          size: 1.2 + Math.random() * 1.6,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 11,
          bright: Math.random() < 0.45,
        });
      }
      // Helper pita runcing berujung jarum tajam (selaras dengan desain arc sense asli)
      const drawTaperedArc = (px, py, r, a0, a1, rot, maxW, color, alpha) => {
        const steps = 10;
        const outer = [];
        const inner = [];
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const ang = a0 + (a1 - a0) * u + rot;
          const taper = Math.sin(u * Math.PI);
          const half = maxW * 0.5 * Math.pow(taper, 0.85);
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          outer.push([px + cos * (r + half), py + sin * ((r + half) * 0.68)]);
          inner.push([px + cos * (r - half), py + sin * ((r - half) * 0.68)]);
        }
        g.fillStyle(color, alpha);
        g.beginPath();
        g.moveTo(outer[0][0], outer[0][1]);
        for (let s = 1; s <= steps; s += 1) g.lineTo(outer[s][0], outer[s][1]);
        for (let s = steps; s >= 0; s -= 1) g.lineTo(inner[s][0], inner[s][1]);
        g.closePath();
        g.fillPath();
      };
      // Helper sinar retak runcing berujung jarum (4-titik memanjang)
      const drawTaperedRay = (x0, y0, x1, y1, midW, color, alpha) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const d = Math.hypot(dx, dy) || 1;
        const nx = -dy / d;
        const ny = dx / d;
        const mx = x0 + dx * 0.42;
        const my = y0 + dy * 0.42;
        g.fillStyle(color, alpha);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(mx + nx * midW, my + ny * midW);
        g.lineTo(x1, y1);
        g.lineTo(mx - nx * midW, my - ny * midW);
        g.closePath();
        g.fillPath();
      };
      // Garis retak zig-zag ringkas berujung jarum tajam di awal pecahan
      const state = { t: 0 };
      const durSec = 0.46;
      this.tweens.add({
        targets: state,
        t: 1,
        duration: durSec * 1000,
        ease: 'Linear',
        onUpdate: () => {
          const t = state.t;
          const elapsed = t * durSec;
          const fade = Math.max(0, 1 - Math.pow(t, 1.35));
          g.clear();

          // Kilatan sinar retak runcing di awal (0..0.38)
          if (t < 0.38) {
            const ct = 1 - t / 0.38;
            const rays = [
              [-0.86, -0.78],
              [0.08, -1.0],
              [0.86, -0.75],
              [-0.48, -0.22],
              [0.48, -0.2],
            ];
            for (let r = 0; r < rays.length; r += 1) {
              const [rx, ry] = rays[r];
              const len = (3.4 + (1 - ct) * 6.8) * (0.85 + (r % 2) * 0.22);
              const ex = cx + rx * len;
              const ey = cy + ry * len;
              drawTaperedRay(cx, cy + 1, ex, ey, 0.95 * ct, palette.main, ct * 0.85);
              drawTaperedRay(cx, cy + 1, ex, ey, 0.42 * ct, palette.core, ct * 0.95);
            }
          }

          // Pecahan busur sense berujung tajam yang patah & gugur ke bawah
          for (let i = 0; i < arcs.length; i += 1) {
            const a = arcs[i];
            const px = cx + a.x + a.vx * elapsed;
            const py = cy + a.y + a.vy * elapsed + 0.5 * 130 * elapsed * elapsed;
            const rot = a.spin * elapsed;
            drawTaperedArc(px, py, a.r, a.a0, a.a1, rot, a.w * 2.1, palette.glow, 0.34 * fade);
            drawTaperedArc(px, py, a.r, a.a0, a.a1, rot, a.w * 1.15, palette.main, 0.94 * fade);
            drawTaperedArc(px, py, a.r, a.a0, a.a1, rot, a.w * 0.48, palette.core, 0.88 * fade);
          }

          // Serpihan berlian tajam berjatuhan
          for (let i = 0; i < shards.length; i += 1) {
            const sh = shards[i];
            const px = cx + sh.x + sh.vx * elapsed;
            const py = cy + sh.y + sh.vy * elapsed + 0.5 * 145 * elapsed * elapsed;
            const rot = sh.rot + sh.spin * elapsed;
            const cos = Math.cos(rot);
            const sin = Math.sin(rot);
            const len = sh.size * (1 - t * 0.3);
            const wid = len * 0.42;
            const x1 = px + cos * len;
            const y1 = py + sin * len;
            const x2 = px - sin * wid;
            const y2 = py + cos * wid;
            const x3 = px - cos * len;
            const y3 = py - sin * len;
            const x4 = px + sin * wid;
            const y4 = py - cos * wid;
            g.fillStyle(sh.bright ? palette.core : palette.main, fade * 0.95);
            g.fillTriangle(x1, y1, x2, y2, x3, y3);
            g.fillTriangle(x1, y1, x3, y3, x4, y4);
          }
        },
        onComplete: () => {
          g.destroy();
        },
      });
    },

    dismissActiveThreatSense(shatter = false) {
      const prevType = this.playerSenseType || null;
      if (shatter && prevType && this.spawnSenseShatterFx) {
        this.spawnSenseShatterFx(prevType);
      }
      if (this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (e && e.state === 'attack' && e.attackPhase === 'windup') {
            e.senseDismissed = true;
          }
        }
      }
      if (this.lorongMonsterState === 'attacking' && !this.lorongMonsterAttackHitDealt) {
        this.lorongMonsterSenseDismissed = true;
      }
      if (this.monsterState === 'attack' && !this.monsterAttackDealt) {
        this.monsterSenseDismissed = true;
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (m && (m.state === 'attacking' || m.state === 'attack')) {
            m.senseDismissed = true;
          }
        }
      }
      this.hidePlayerThreatSense();
    },

    isLorongInPerfectSenseWindow(attackTimer, attackFrame) {
      const fIdx = attackFrame || 0;
      if (fIdx === 2) return true;
      if (fIdx !== 1) return false;
      const fps = C.LORONG_MONSTER_ATTACK_FPS || 11.5;
      return (attackTimer || 0) >= 1.4 / fps;
    },

    getAreaWalkBoundsX() {
      if (this.inBedroom) return { minX: C.BEDROOM_MIN_X, maxX: C.BEDROOM_MAX_X };
      if (this.inTrainingArena) return { minX: C.TRAINING_MIN_X, maxX: C.TRAINING_MAX_X };
      if (this.inLorong) return { minX: C.LORONG_MIN_X, maxX: C.LORONG_MAX_X };
      if (this.inKompleks) return { minX: C.KOMPLEKS_MIN_X, maxX: C.KOMPLEKS_MAX_X };
      const leash = this.getRiderDialogueLeash ? this.getRiderDialogueLeash() : null;
      if (leash) return { minX: leash.minX, maxX: leash.maxX };
      return { minX: -Infinity, maxX: Infinity };
    },

    getActiveThreatEntries(options = {}) {
      if (!this.player) return [];
      const includeStrike = Boolean(options.includeStrike);
      const ignoreDismissed = Boolean(options.ignoreDismissed);
      const skipUnblockable = Boolean(options.skipUnblockable);
      const maxDxBonus = options.maxDxBonus ?? 90;
      const maxDyBonus = options.maxDyBonus ?? 28;
      const lorongDxBonus = options.maxDxBonus !== undefined ? options.maxDxBonus : 64;
      const lorongDyBonus = options.maxDyBonus !== undefined ? options.maxDyBonus : 24;
      const entries = [];

      if (this.begalEnemies) {
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e || !e.sprite || !e.sprite.visible || e.state !== 'attack') continue;
          const phaseOk = includeStrike
            ? e.attackPhase === 'windup' || e.attackPhase === 'strike'
            : e.attackPhase === 'windup';
          if (!phaseOk) continue;
          if (!ignoreDismissed && e.senseDismissed) continue;
          if (skipUnblockable && e.isUnblockable) continue;
          const absDx = Math.abs(e.sprite.x - this.player.x);
          const absDy = Math.abs(e.sprite.y - this.playerGroundY);
          if (absDx > (e.attackRange || 35) + maxDxBonus || absDy > (C.LANE_HIT_TOLERANCE || 16) + maxDyBonus) {
            continue;
          }
          entries.push({
            kind: 'begal',
            target: e,
            x: e.sprite.x,
            y: e.sprite.y,
            facing: e.facing || (this.player.x >= e.sprite.x ? 1 : -1),
            absDx,
            isPerfect: Boolean(e.inPerfectDodgeWindow),
            isUnblockable: Boolean(e.isUnblockable),
            isArmed: Boolean(this.isArmedWeaponEnemy && this.isArmedWeaponEnemy(e)),
          });
        }
      }
      if (
        this.lorongMonsterSprite &&
        this.lorongMonsterSprite.visible &&
        this.lorongMonsterState === 'attacking' &&
        (includeStrike || !this.lorongMonsterAttackHitDealt) &&
        (ignoreDismissed || !this.lorongMonsterSenseDismissed)
      ) {
        const absDx = Math.abs(this.lorongMonsterX - this.player.x);
        const absDy = Math.abs(this.lorongMonsterY - this.playerGroundY);
        const fIdx = this.lorongMonsterAttackFrame || 0;
        if (
          absDx <= (C.LORONG_MONSTER_ATTACK_RANGE_X || 36) + lorongDxBonus &&
          absDy <= (C.LORONG_MONSTER_ATTACK_RANGE_Y || 18) + lorongDyBonus
        ) {
          entries.push({
            kind: 'lorong-main',
            target: null,
            x: this.lorongMonsterX,
            y: this.lorongMonsterY,
            facing: this.lorongMonsterFacing || (this.player.x >= this.lorongMonsterX ? 1 : -1),
            absDx,
            isPerfect: this.isLorongInPerfectSenseWindow(this.lorongMonsterAttackTimer, fIdx),
            isUnblockable: false,
            isArmed: false,
          });
        }
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible) continue;
          if (!ignoreDismissed && m.senseDismissed) continue;
          const mx = m.x ?? m.sprite.x;
          const my = m.y ?? m.sprite.y;
          const absDx = Math.abs(mx - this.player.x);
          const absDy = Math.abs(my - this.playerGroundY);
          if (m.state === 'attacking' && (includeStrike || !m.attackHitDealt)) {
            const fIdx = m.attackFrame || 0;
            if (
              absDx <= (C.LORONG_MONSTER_ATTACK_RANGE_X || 36) + lorongDxBonus &&
              absDy <= (C.LORONG_MONSTER_ATTACK_RANGE_Y || 18) + lorongDyBonus
            ) {
              entries.push({
                kind: 'lorong-extra',
                target: m,
                x: mx,
                y: my,
                facing: m.facing || (this.player.x >= mx ? 1 : -1),
                absDx,
                isPerfect: this.isLorongInPerfectSenseWindow(m.attackTimer, fIdx),
                isUnblockable: false,
                isArmed: false,
              });
            }
          } else if (m.state === 'attack' && (includeStrike || !m.attackDealt)) {
            const curFrame = m.sprite.anims && m.sprite.anims.currentFrame;
            if (
              curFrame &&
              (curFrame.textureFrame === 11 || curFrame.textureFrame === 12) &&
              absDx <= 78 &&
              absDy <= (C.LANE_HIT_TOLERANCE || 16) + 18
            ) {
              entries.push({
                kind: 'lorong-extra-anim',
                target: m,
                x: mx,
                y: my,
                facing: this.player.x >= mx ? 1 : -1,
                absDx,
                isPerfect: curFrame.textureFrame === 12,
                isUnblockable: false,
                isArmed: false,
              });
            }
          }
        }
      }
      if (
        this.monsterSprite &&
        this.monsterSprite.visible &&
        this.monsterState === 'attack' &&
        (includeStrike || !this.monsterAttackDealt) &&
        (ignoreDismissed || !this.monsterSenseDismissed)
      ) {
        const curFrame = this.monsterSprite.anims && this.monsterSprite.anims.currentFrame;
        const absDx = Math.abs(this.monsterSprite.x - this.player.x);
        const absDy = Math.abs(this.monsterSprite.y - this.playerGroundY);
        if (
          curFrame &&
          (curFrame.textureFrame === 11 || curFrame.textureFrame === 12) &&
          absDx <= 78 &&
          absDy <= (C.LANE_HIT_TOLERANCE || 16) + 18
        ) {
          entries.push({
            kind: 'street-monster',
            target: null,
            x: this.monsterSprite.x,
            y: this.monsterSprite.y,
            facing: this.player.x >= this.monsterSprite.x ? 1 : -1,
            absDx,
            isPerfect: curFrame.textureFrame === 12,
            isUnblockable: false,
            isArmed: false,
          });
        }
      }
      return entries;
    },

    stunEnemyFromParry(entry, pushDir, pushPx, staggerSec, isPerfect) {
      if (!entry) return;
      const { minX, maxX } = this.getAreaWalkBoundsX();
      const dir = pushDir >= 0 ? 1 : -1;
      if (entry.kind === 'begal') {
        const e = entry.target;
        if (!e) return;
        e.state = 'hurt';
        e.hurtTimer = staggerSec;
        e.attackCooldown = Math.max(e.attackCooldown || 0, staggerSec);
        e.isParryStaggered = isPerfect;
        e.attackPhase = 'none';
        e.attackTimer = 0;
        e.attackDealt = true;
        e.inPerfectDodgeWindow = false;
        e.flashTimer = isPerfect ? 0.18 : 0.08;
        e.parryClashSwingTimer = isPerfect ? 0.13 : 0.18;
        e.parryKnockbackTimer = isPerfect ? 0.2 : 0.1;
        e.parryKnockbackVx = (dir * pushPx) / (isPerfect ? 0.12 : 0.06);
        if (e.sprite) {
          const strikeKey = e.id ? `begal-${e.id}-strike` : null;
          e.facing = -dir;
          e.sprite.setFlipX(e.facing === 1);
          e.sprite.setRotation(0);
          e.sprite.setScale(e.baseScale);
          if (strikeKey && this.anims.exists(strikeKey)) {
            e.sprite.play(strikeKey, true);
          } else if (isPerfect) {
            const kbKey = e.id ? `begal-${e.id}-knockback` : null;
            if (kbKey && this.anims.exists(kbKey)) e.sprite.play(kbKey, false);
          }
          if (isPerfect) {
            this.applyEnemyYellowFlash(e, 0xfef08a, e.flashTimer, 0.35);
          }
        }
        if (e.telegraphGfx) e.telegraphGfx.clear();
      } else if (entry.kind === 'lorong-main') {
        this.lorongMonsterState = 'hurt';
        this.lorongMonsterHurtTimer = staggerSec;
        this.lorongMonsterAttackCooldown = Math.max(this.lorongMonsterAttackCooldown || 0, staggerSec);
        this.lorongMonsterAttackTimer = 0;
        this.lorongMonsterAttackFrame = 0;
        this.lorongMonsterAttackHitDealt = false;
        this.lorongMonsterFlashTimer = isPerfect ? 0.18 : 0.08;
        this.lorongMonsterX = Phaser.Math.Clamp(this.lorongMonsterX + dir * pushPx, minX, maxX);
      } else if (entry.kind === 'lorong-extra' || entry.kind === 'lorong-extra-anim') {
        const m = entry.target;
        if (!m) return;
        m.state = 'hurt';
        m.hurtTimer = staggerSec;
        m.attackCooldown = Math.max(m.attackCooldown || 0, staggerSec);
        m.attackTimer = 0;
        m.attackFrame = 0;
        m.attackHitDealt = false;
        m.attackDealt = false;
        m.flashTimer = isPerfect ? 0.18 : 0.08;
        m.x = Phaser.Math.Clamp((m.x ?? m.sprite.x) + dir * pushPx, minX, maxX);
        if (m.sprite) m.sprite.x = m.x;
      } else if (entry.kind === 'street-monster' && this.monsterSprite) {
        this.monsterSprite.x = Phaser.Math.Clamp(this.monsterSprite.x + dir * pushPx, minX, maxX);
      }
    },

    getActivePlayerThreatType() {
      if (!this.player) return null;
      const entries = this.getActiveThreatEntries();
      if (!entries.length) return null;
      let threat = null;
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        if (entry.isUnblockable) return 'red';
        if (entry.isPerfect) threat = 'yellow';
        else if (!threat) threat = 'blue';
      }
      return threat;
    },

    updatePlayerThreatSense(timeSec) {
      this.ensurePlayerSenseTextures();
      if (
        !this.player ||
        !this.isPlaying ||
        this.isPaused ||
        this.isPlayerDying ||
        this.isTeleporting ||
        (this.inLorong && this.lorongFocusActive)
      ) {
        this.hidePlayerThreatSense();
        return;
      }
      const threat = this.getActivePlayerThreatType();
      if (!threat) {
        this.hidePlayerThreatSense();
        return;
      }
      const texKey = threat === 'red' ? 'sense_red' : threat === 'yellow' ? 'sense_yellow' : 'sense_blue';
      if (!this.textures.exists(texKey)) return;
      if (!this.playerSenseSprite) {
        this.playerSenseSprite = this.add.image(this.player.x, this.playerGroundY - 34, texKey);
        this.playerSenseSprite.setOrigin(0.5, 1);
        this.playerSenseSprite.setDepth(12.5);
        this.playerSenseSprite.setScrollFactor(1);
      } else if (this.playerSenseSprite.texture && this.playerSenseSprite.texture.key !== texKey) {
        this.playerSenseSprite.setTexture(texKey);
        this.playerSenseSprite.setOrigin(0.5, 1);
      }
      if (this.playerSenseType !== threat) {
        this.playerSenseType = threat;
        this.playerSenseEnterTime = timeSec;
      }
      const age = Math.max(0, timeSec - (this.playerSenseEnterTime || 0));
      const popT = Math.min(1, age / 0.085);
      const popScale = 1 + (1 - popT) * (threat === 'yellow' ? 0.32 : threat === 'red' ? 0.34 : 0.22);
      const isKnight = appState.form === 'knight';
      const baseScale = isKnight ? 0.25 : 0.23;
      const headOffsetY = isKnight ? 40 : 34;
      let scaleMult = 1;
      let alpha = 0.96;
      let jitterX = 0;
      if (threat === 'red') {
        const pulse = Math.sin(timeSec * 36);
        scaleMult = 1.09 + pulse * 0.065;
        alpha = 0.94 + pulse * 0.06;
        jitterX = Math.sin(timeSec * 62) * 1.1;
      } else if (threat === 'yellow') {
        const pulse = Math.sin(timeSec * 28);
        scaleMult = 1.06 + pulse * 0.05;
        alpha = 0.92 + pulse * 0.08;
      } else {
        const pulse = Math.sin(timeSec * 14);
        scaleMult = 1.0 + pulse * 0.035;
        alpha = 0.85 + pulse * 0.13;
      }
      this.playerSenseSprite.setPosition(
        this.player.x + jitterX,
        this.playerGroundY - (this.playerJumpZ || 0) - headOffsetY,
      );
      this.playerSenseSprite.setScale(baseScale * popScale * scaleMult);
      this.playerSenseSprite.setAlpha(alpha);
      this.playerSenseSprite.setVisible(true);
    },

    getPerfectDodgeThreatAttacker() {
      if (!this.player) return null;
      if (this.begalEnemies) {
        let best = null;
        let bestDx = Infinity;
        for (let i = 0; i < this.begalEnemies.length; i += 1) {
          const e = this.begalEnemies[i];
          if (!e || !e.sprite || !e.sprite.visible || e.state !== 'attack' || e.isUnblockable) continue;
          if (!e.inPerfectDodgeWindow || e.attackPhase !== 'windup' || e.senseDismissed) continue;
          const absDx = Math.abs(e.sprite.x - this.player.x);
          const absDy = Math.abs(e.sprite.y - this.playerGroundY);
          if (absDx <= (e.attackRange || 35) + 90 && absDy <= (C.LANE_HIT_TOLERANCE || 16) + 28) {
            if (absDx < bestDx) {
              bestDx = absDx;
              best = e;
            }
          }
        }
        if (best) return best;
      }
      if (
        this.lorongMonsterSprite &&
        this.lorongMonsterSprite.visible &&
        this.lorongMonsterState === 'attacking' &&
        !this.lorongMonsterAttackHitDealt &&
        !this.lorongMonsterSenseDismissed &&
        this.isLorongInPerfectSenseWindow(this.lorongMonsterAttackTimer, this.lorongMonsterAttackFrame)
      ) {
        const absDx = Math.abs(this.lorongMonsterX - this.player.x);
        const absDy = Math.abs(this.lorongMonsterY - this.playerGroundY);
        if (absDx <= (C.LORONG_MONSTER_ATTACK_RANGE_X || 36) + 64 && absDy <= (C.LORONG_MONSTER_ATTACK_RANGE_Y || 18) + 24) {
          return {
            sprite: { visible: true, x: this.lorongMonsterX, y: this.lorongMonsterY },
            facing: this.lorongMonsterFacing || (this.player.x >= this.lorongMonsterX ? 1 : -1),
          };
        }
      }
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible) continue;
          const mx = m.x ?? m.sprite.x;
          const my = m.y ?? m.sprite.y;
          const absDx = Math.abs(mx - this.player.x);
          const absDy = Math.abs(my - this.playerGroundY);
          if (
            !m.senseDismissed &&
            m.state === 'attacking' &&
            !m.attackHitDealt &&
            this.isLorongInPerfectSenseWindow(m.attackTimer, m.attackFrame) &&
            absDx <= (C.LORONG_MONSTER_ATTACK_RANGE_X || 36) + 64 &&
            absDy <= (C.LORONG_MONSTER_ATTACK_RANGE_Y || 18) + 24
          ) {
            return {
              sprite: { visible: true, x: mx, y: my },
              facing: m.facing || (this.player.x >= mx ? 1 : -1),
            };
          }
          if (m.state === 'attack' && !m.attackDealt) {
            const curFrame = m.sprite.anims && m.sprite.anims.currentFrame;
            if (curFrame && curFrame.textureFrame === 12 && absDx <= 78 && absDy <= (C.LANE_HIT_TOLERANCE || 16) + 18) {
              return { sprite: m.sprite, facing: this.player.x >= m.sprite.x ? 1 : -1 };
            }
          }
        }
      }
      if (this.monsterSprite && this.monsterSprite.visible && this.monsterState === 'attack' && !this.monsterAttackDealt && !this.monsterSenseDismissed) {
        const curFrame = this.monsterSprite.anims && this.monsterSprite.anims.currentFrame;
        const absDx = Math.abs(this.monsterSprite.x - this.player.x);
        const absDy = Math.abs(this.monsterSprite.y - this.playerGroundY);
        if (curFrame && curFrame.textureFrame === 12 && absDx <= 78 && absDy <= (C.LANE_HIT_TOLERANCE || 16) + 18) {
          return { sprite: this.monsterSprite, facing: this.player.x >= this.monsterSprite.x ? 1 : -1 };
        }
      }
      return null;
    },

    triggerPerfectDodge(attacker = null) {
      if (this.perfectDodgeTriggeredThisDash) return false;
      this.perfectDodgeTriggeredThisDash = true;
      let refX = null;
      let refY = null;
      let enemyFacing = null;
      if (attacker && attacker.sprite && attacker.sprite.visible) {
        refX = attacker.sprite.x;
        refY = Number.isFinite(attacker.sprite.y) ? attacker.sprite.y : null;
        enemyFacing = attacker.facing || (this.player.x >= refX ? 1 : -1);
      } else if (this.lorongMonsterSprite && this.lorongMonsterSprite.visible && this.lorongMonsterState === 'attacking') {
        refX = this.lorongMonsterX;
        refY = this.lorongMonsterY;
        enemyFacing = this.lorongMonsterFacing || (this.player.x >= refX ? 1 : -1);
      } else if (this.monsterSprite && this.monsterSprite.visible) {
        refX = this.monsterSprite.x;
        refY = this.monsterSprite.y;
        enemyFacing = this.player.x >= refX ? 1 : -1;
      }
      let multiDodgeCount = 1;
      if (refX !== null && this.player) {
        const originX = this.player.x;
        const originY = this.playerGroundY - 20;
        const isBigMonster = Boolean(!attacker || attacker.hurtTimer === undefined);
        const { minX, maxX } = this.getAreaWalkBoundsX();
        const concurrent = this.getActiveThreatEntries({
          includeStrike: true,
          ignoreDismissed: true,
          maxDxBonus: 90,
          maxDyBonus: 28,
        });
        let hasRefInCluster = false;
        let clusterMinX = refX;
        let clusterMaxX = refX;
        for (let i = 0; i < concurrent.length; i += 1) {
          const cx = concurrent[i].x;
          if (cx < clusterMinX) clusterMinX = cx;
          if (cx > clusterMaxX) clusterMaxX = cx;
          if (Math.abs(cx - refX) < 1 && concurrent[i].target === (attacker && attacker.hurtTimer !== undefined ? attacker : concurrent[i].target)) {
            hasRefInCluster = true;
          }
        }
        multiDodgeCount = concurrent.length + (hasRefInCluster ? 0 : 1);
        const isMultiAttack = multiDodgeCount >= 2;
        let targetX;
        if (isMultiAttack) {
          const multiEscapeDist = multiDodgeCount >= 3 ? 66 : 56;
          const leftCandidate = Phaser.Math.Clamp(
            Math.min(clusterMinX - multiEscapeDist, this.player.x - 48),
            minX,
            maxX,
          );
          const rightCandidate = Phaser.Math.Clamp(
            Math.max(clusterMaxX + multiEscapeDist, this.player.x + 48),
            minX,
            maxX,
          );
          const leftClear = clusterMinX - leftCandidate;
          const rightClear = rightCandidate - clusterMaxX;
          const centerX = (clusterMinX + clusterMaxX) * 0.5;
          const preferLeft = this.player.x <= centerX;
          if (preferLeft) {
            targetX = leftClear >= 28 || leftClear >= rightClear ? leftCandidate : rightCandidate;
          } else {
            targetX = rightClear >= 28 || rightClear >= leftClear ? rightCandidate : leftCandidate;
          }
        } else {
          const behindDist = isBigMonster ? 28 : 22;
          const blinkFromFacing =
            Math.abs(this.player.x - refX) > 2
              ? this.player.x >= refX
                ? 1
                : -1
              : enemyFacing;
          targetX = refX - blinkFromFacing * behindDist;
        }
        const clampedX = Phaser.Math.Clamp(targetX, minX, maxX);
        const dxShift = clampedX - this.player.x;
        this.player.x = clampedX;
        if (this.player.body) {
          this.player.body.x += dxShift;
          this.player.body.prev.x += dxShift;
          this.player.setVelocity(0, 0);
        }
        if (refY !== null) {
          const minY = this.getWalkMinY ? this.getWalkMinY() : C.ROAD_MIN_Y;
          const maxY = this.inBedroom
            ? C.BEDROOM_MAX_Y
            : this.inTrainingArena
              ? C.TRAINING_MAX_Y
              : this.inLorong
                ? C.LORONG_MAX_Y
                : this.inKompleks
                  ? C.KOMPLEKS_MAX_Y
                  : C.ROAD_MAX_Y;
          const prevY = this.player.y;
          this.playerGroundY = Phaser.Math.Clamp(refY, minY, maxY);
          this.player.y = this.playerGroundY - (this.playerJumpZ || 0);
          if (this.player.body) {
            const dyShift = this.player.y - prevY;
            this.player.body.y += dyShift;
            this.player.body.prev.y += dyShift;
          }
        }
        this.facing = refX >= this.player.x ? 1 : -1;
        if (this.spawnCombatFlare && Math.abs(dxShift) > 8) {
          this.spawnCombatFlare(originX, originY, 0x38bdf8, multiDodgeCount >= 2 ? 1.15 : 0.85);
        }
      }
      if (this.isDashing) {
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashIsBackward = false;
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
        if (this.knightDashSprite) {
          this.knightDashSprite.anims.stop();
          this.knightDashSprite.setFrame(0);
          this.knightDashSprite.setAlpha(1);
        }
      }
      const isKnightForm = appState.form === 'knight';
      const maxHp = isKnightForm ? C.KNIGHT_MAX_HP : C.PLAYER_MAX_HP;
      const prevHp = appState.hp;
      appState.hp = Math.min(maxHp, prevHp + 2);
      if (isKnightForm) appState.knightHp = appState.hp;
      const healedHp = appState.hp - prevHp;
      if (healedHp > 0 && this.player && this.spawnDamageNumber) {
        this.spawnDamageNumber(
          this.player.x,
          this.playerGroundY - (this.playerJumpZ || 0) - 42,
          `+${healedHp} HP`,
          '#4ade80',
          false,
        );
      }
      this.playerInvulnTimer = Math.max(this.playerInvulnTimer || 0, multiDodgeCount >= 2 ? 0.38 : 0.28);
      this.hitstopTimer = Math.max(this.hitstopTimer || 0, multiDodgeCount >= 2 ? 0.075 : 0.06);
      this.perfectDodgeSlowTimer = multiDodgeCount >= 2 ? 0.30 : 0.24;
      this.counterReadyTimer = C.COUNTER_WINDOW_DURATION || 1.6;
      if (this.restoreOneHumanTeleportCharge) this.restoreOneHumanTeleportCharge();
      if (this.spawnCombatFlare) {
        this.spawnCombatFlare(this.player.x, this.playerGroundY - 22, 0xfacc15, multiDodgeCount >= 2 ? 1.75 : 1.45);
      }
      if (this.triggerCombatShake) this.triggerCombatShake(multiDodgeCount >= 2 ? 0.0055 : 0.004, multiDodgeCount >= 2 ? 110 : 90);
      appState.actionLabel = multiDodgeCount >= 2 ? `PERFECT DODGE ×${multiDodgeCount}!` : 'PERFECT DODGE!';
      this.showNotice(
        multiDodgeCount >= 2
          ? `PERFECT DODGE ×${multiDodgeCount}! Menghindar jauh & +2 HP!`
          : 'PERFECT DODGE! +2 HP & di belakang musuh!',
      );
      if (this.onBegalCombatTutorialEvent) {
        this.onBegalCombatTutorialEvent('perfect-dodge');
      }
      if (this.dismissActiveThreatSense) {
        this.dismissActiveThreatSense();
      }
      PG.hud.syncHud();
      return true;
    },

    isAnyAttackInPerfectDodgeWindow() {
      if (!this.player) return false;
      if (this.playerSenseType === 'yellow') return true;
      return this.getActivePlayerThreatType() === 'yellow';
    },

    playParryClashSwing(isPerfect = false) {
      if (!this.player) return;
      const lungeVx = (amt) =>
        Phaser.Math.Clamp(this.player.body.velocity.x + this.facing * amt, -210, 210);
      if (appState.form === 'knight') {
        if (appState.knightWeapon === 'sword' && this.knightSwordSprite) {
          const combos = ['knight-sword-forward', 'knight-sword-upward', 'knight-sword-sideways'];
          const idx = (this.knightSwordCombo || 0) % combos.length;
          this.knightSwordCombo = (idx + 1) % combos.length;
          this.knightSwordPhase = 'slashing';
          this.shootAnimTimer = isPerfect ? 0.30 : 0.26;
          if (this.anims.exists(combos[idx])) {
            this.knightSwordSprite.play(combos[idx], true);
          }
          this.player.setVelocityX(lungeVx(48));
        } else {
          this.isKnightFighting = true;
          this.shootAnimTimer = 0.22;
          const idx = (this.knightFightCombo || 0) % 4;
          this.knightFightCombo = (idx + 1) % 4;
          this.knightFightResetTimer = 0.6;
          if (this.knightFightSprite) {
            this.knightFightSprite.setFrame(idx);
          }
          this.player.setVelocityX(lungeVx(44));
        }
        return;
      }
      if (appState.weapon === 'knife') {
        const isWalkingWithKnife =
          this.playerJumpZ <= 0.5 &&
          Boolean(this.isMoveInputHeld) &&
          Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
          Boolean(this.humanKnifeWalkSprite);
        const comboStep = isWalkingWithKnife ? 0 : (this.humanKnifeCombo || 0) % 3;
        const baseAnim = ['knife-slash', 'knife-combo-2', 'knife-combo-3'][comboStep];
        const rawKey = this.getKnifeAnimKey ? this.getKnifeAnimKey(baseAnim) : baseAnim;
        const fallbackKey = this.getKnifeAnimKey ? this.getKnifeAnimKey('knife-slash') : 'knife-slash';
        const slashKey = this.anims.exists(rawKey) ? rawKey : fallbackKey;
        this.shootAnimTimer = comboStep === 2 ? 0.30 : comboStep === 1 ? 0.26 : 0.22;
        if (!isWalkingWithKnife) {
          this.humanKnifeCombo = (comboStep + 1) % 3;
          this.humanKnifeComboResetTimer = 0.72;
          if (this.humanKnifeSprite && this.anims.exists(slashKey)) {
            this.humanKnifePhase = 'slashing';
            this.humanKnifeSprite.play(slashKey, true);
          }
        }
        this.player.setVelocityX(lungeVx(48));
        return;
      }
      // Human unarmed punch
      const comboStep = (this.humanPunchCombo || 0) % 3;
      this.humanPunchCombo = (comboStep + 1) % 3;
      this.humanPunchResetTimer = 0.72;
      this.shootAnimTimer = 0.20;
      const isWalkingUnarmed =
        this.playerJumpZ <= 0.5 &&
        Boolean(this.isMoveInputHeld) &&
        Math.hypot(this.player.body.velocity.x, this.playerVy || 0) > 8 &&
        Boolean(this.humanPunchWalkSprite);
      if (!isWalkingUnarmed && this.humanPunchSprite && this.anims.exists('punch-combo-a')) {
        this.isPunching = true;
        this.punchComboAlt = comboStep === 0;
        this.humanPunchSprite.play(comboStep === 1 ? 'punch-combo-b' : 'punch-combo-a', true);
      }
      this.player.setVelocityX(lungeVx(42));
    },

    tryAttackClashParry() {
      if (!this.player || !this.isPlaying || this.isPaused || this.isPlayerDying || this.isTeleporting) {
        return false;
      }
      const isUnarmedPlayer = this.isPlayerUnarmed();
      // Cari semua serangan musuh yang bisa ditangkis (bukan merah / unblockable) di jangkauan benturan melee
      const rawEntries = this.getActiveThreatEntries({
        ignoreDismissed: true,
        skipUnblockable: true,
        maxDxBonus: 34,
        maxDyBonus: 14,
      });
      const candidates = [];
      let matched = null;
      for (let i = 0; i < rawEntries.length; i += 1) {
        const candidate = rawEntries[i];
        if (isUnarmedPlayer && candidate.isArmed) continue;
        candidates.push(candidate);
        if (!matched) {
          matched = candidate;
        } else if (candidate.isPerfect && !matched.isPerfect) {
          matched = candidate;
        } else if (candidate.isPerfect === matched.isPerfect && candidate.absDx < matched.absDx) {
          matched = candidate;
        }
      }
      if (!matched) return false;

      const isPerfect = matched.isPerfect;
      const dx = matched.x - this.player.x;
      if (Math.abs(dx) > 1) this.facing = dx >= 0 ? 1 : -1;
      // Pastikan player tetap melakukan ayunan tebasan / pukulan saat parry benturan
      this.playParryClashSwing(isPerfect);
      const staggerSec = isPerfect ? (C.PARRY_STAGGER_DURATION || 1.0) : 0.34;
      const targetsToStun = isPerfect ? candidates : [matched];
      const stunCount = targetsToStun.length;
      const pushPx = isPerfect ? (C.PARRY_KNOCKBACK_PX || 30) + (stunCount >= 2 ? 6 : 0) : 14;
      for (let i = 0; i < targetsToStun.length; i += 1) {
        const entry = targetsToStun[i];
        const awayDir = Math.abs(entry.x - this.player.x) > 1 ? (entry.x >= this.player.x ? 1 : -1) : this.facing;
        this.stunEnemyFromParry(entry, awayDir, pushPx, staggerSec, isPerfect);
      }

      const contactX = this.player.x + this.facing * 12;
      const contactY = this.playerGroundY - (this.playerJumpZ || 0) - 21;
      const sparkEmitter = this.facing === 1 ? this.slashSparkRight : this.slashSparkLeft;
      if (sparkEmitter) {
        sparkEmitter.explode(isPerfect ? (stunCount >= 2 ? 20 : 14) : 7, contactX, contactY);
      }
      if (this.spawnCombatFlare) {
        this.spawnCombatFlare(
          contactX,
          contactY,
          isPerfect ? 0xfacc15 : 0x38bdf8,
          isPerfect ? (stunCount >= 2 ? 2.0 : 1.75) : 1.15,
        );
      }
      if (this.triggerCombatShake) {
        this.triggerCombatShake(
          isPerfect ? (stunCount >= 2 ? 0.009 : 0.007) : 0.0035,
          isPerfect ? (stunCount >= 2 ? 155 : 130) : 75,
        );
      }
      PG.audio.playSfx(isPerfect ? 'perfect-parry' : 'parry');
      this.playerInvulnTimer = Math.max(this.playerInvulnTimer || 0, isPerfect ? (stunCount >= 2 ? 0.34 : 0.28) : 0.16);
      this.hitstopTimer = Math.max(this.hitstopTimer || 0, isPerfect ? (stunCount >= 2 ? 0.095 : 0.08) : 0.045);
      this.fireCooldown = 0.22;
      if (isPerfect) {
        this.parryDamageBuffTimer = C.PARRY_DAMAGE_BUFF_DURATION || 2.0;
        if (this.restoreOneHumanTeleportCharge) this.restoreOneHumanTeleportCharge();
        this.showNotice(
          stunCount >= 2
            ? `PERFECT PARRY ×${stunCount}! Semua musuh STUN!`
            : 'PERFECT PARRY! DMG 1.5× selama 2 detik!',
        );
        appState.actionLabel = stunCount >= 2 ? `PERFECT PARRY ×${stunCount}!` : 'PERFECT PARRY!';
        if (this.onBegalCombatTutorialEvent) this.onBegalCombatTutorialEvent('perfect-parried');
      } else {
        appState.actionLabel = 'PARRY!';
        if (this.onBegalCombatTutorialEvent) this.onBegalCombatTutorialEvent('parried');
      }
      if (this.updatePlayerThreatSense) {
        this.updatePlayerThreatSense(this.time ? this.time.now * 0.001 : 0);
      }
      PG.hud.syncHud();
      return true;
    },

    drawBegalTelegraphFx(enemy, _progress, _color, timeSec) {
      // Legacy enemy star flare digantikan radial sense arc di atas kepala player (updatePlayerThreatSense).
      if (enemy && enemy.telegraphGfx) enemy.telegraphGfx.clear();
      this.updatePlayerThreatSense(timeSec);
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

    applyEnemyYellowFlash(enemy, color = 0xfef08a, duration = 0.16, maxAlpha = 0.35) {
      if (!enemy || !enemy.sprite || !enemy.sprite.visible) return;
      enemy.sprite.clearTint();
      if (!enemy.yellowFlashOverlay || !enemy.yellowFlashOverlay.scene) {
        enemy.yellowFlashOverlay = this.add.sprite(
          enemy.sprite.x,
          enemy.sprite.y,
          enemy.sprite.texture.key,
          enemy.sprite.frame ? enemy.sprite.frame.name : 0,
        );
      }
      enemy.yellowFlashColor = color;
      enemy.yellowFlashDuration = Math.max(0.05, duration || 0.16);
      enemy.yellowFlashMaxAlpha = maxAlpha;
      this.syncEnemyYellowFlash(enemy);
    },

    syncEnemyYellowFlash(enemy) {
      const ov = enemy && enemy.yellowFlashOverlay;
      if (!ov) return;
      const spr = enemy.sprite;
      if (!spr || !spr.visible || (enemy.flashTimer || 0) <= 0) {
        ov.setVisible(false);
        return;
      }
      const texKey = spr.texture ? spr.texture.key : null;
      const frameName = spr.frame ? spr.frame.name : 0;
      if (texKey && ov.texture && ov.texture.key !== texKey) {
        ov.setTexture(texKey, frameName);
      } else if (ov.frame && ov.frame.name !== frameName) {
        ov.setFrame(frameName);
      }
      ov.setOrigin(spr.originX, spr.originY);
      ov.setPosition(spr.x, spr.y);
      ov.setScale(spr.scaleX, spr.scaleY);
      ov.setFlipX(spr.flipX);
      ov.setFlipY(spr.flipY);
      ov.setRotation(spr.rotation);
      ov.setDepth(spr.depth + 0.0002);
      ov.setTintFill(enemy.yellowFlashColor || 0xfef08a);
      const ratio = Math.min(1, enemy.flashTimer / Math.max(0.05, enemy.yellowFlashDuration || 0.16));
      ov.setAlpha((enemy.yellowFlashMaxAlpha ?? 0.35) * ratio);
      ov.setVisible(true);
    },

    clearEnemyYellowFlash(enemy) {
      if (enemy && enemy.yellowFlashOverlay) {
        enemy.yellowFlashOverlay.setVisible(false);
      }
    },

    damageBegal(enemy, amount, hitDir, isKnightHit, isHeadshot = false, hitMeta = null) {
      if (!enemy || !enemy.sprite || !enemy.sprite.visible || enemy.state === 'death') return;
      const isParryBuffed = (this.parryDamageBuffTimer || 0) > 0;
      amount = this.applyParryDamageBuff(amount);
      const isFinisher = Boolean(hitMeta && hitMeta.isFinisher);
      const isCounter = Boolean((hitMeta && hitMeta.isCounter) || isParryBuffed);
      const extraKb = (hitMeta && hitMeta.extraKnockback) || 0;
      const isTutorialProtect = Boolean(
        !appState.begalCombatTutorialDone &&
          !this.inTrainingArena &&
          !this.inBedroom &&
          !this.inKompleks &&
          !this.inLorong &&
          appState.location === 'city' &&
          this.begalCombatActive,
      );
      enemy.sprite.setAlpha(1);
      if (!isTutorialProtect) {
        enemy.hp = Math.max(0, enemy.hp - amount);
      }
      enemy.flashTimer = isCounter || isFinisher ? 0.16 : 0.13;
      if (isCounter) {
        this.applyEnemyYellowFlash(enemy, 0xfef08a, enemy.flashTimer, 0.36);
      } else {
        this.applyEnemyYellowFlash(enemy, 0xef4444, enemy.flashTimer, 0.42);
      }
      enemy.sprite.x += hitDir * ((isKnightHit ? 5 : 2.5) + extraKb);
      const topY = enemy.sprite.y - enemy.frameH * enemy.baseScale;
      this.spawnDamageNumber(
        enemy.sprite.x + (Math.random() - 0.5) * 10,
        topY - 4,
        isTutorialProtect ? 0 : amount,
        isTutorialProtect
          ? '#cbd5e1'
          : isCounter
            ? '#facc15'
            : isKnightHit
              ? '#38bdf8'
              : isFinisher
                ? '#fb923c'
                : '#fde68a',
        !isTutorialProtect && isHeadshot,
        isTutorialProtect ? 'LATIHAN' : isParryBuffed ? 'CRITICAL!' : null,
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
        enemy.parryClashSwingTimer = 0;
        enemy.hurtTimer = isCounter ? 0.34 : isFinisher ? 0.30 : 0.28;
        const hurtKey = enemy.id ? `begal-${enemy.id}-hurt` : null;
        if (hurtKey && this.anims.exists(hurtKey) && enemy.sprite) {
          enemy.sprite.setRotation(0);
          enemy.sprite.setScale(enemy.baseScale);
          enemy.sprite.setFlipX(enemy.facing === 1);
          enemy.sprite.play(hurtKey, false);
        }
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
      const baseDmg = C.DAMAGE_TABLE.normal.pistol * (targetHeadshot ? 2 : 1);
      const dmg = isAimed ? baseDmg : Math.max(1, Math.round(baseDmg / 3));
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
      if (this.extraLorongMonsters) {
        for (let i = 0; i < this.extraLorongMonsters.length; i += 1) {
          const m = this.extraLorongMonsters[i];
          if (!m || !m.sprite || !m.sprite.visible || m.state === 'death') continue;
          const id = `extra-lorong-${m.uid}`;
          if (id === excludeId) continue;
          colliders.push({
            id,
            x: m.x,
            y: m.y,
            rx: 10.5,
            ry: 4.5,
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
      if (!this.begalCombatActive || !this.begalEnemies || !this.player) {
        if (this.updatePlayerThreatSense) this.updatePlayerThreatSense(timeSec);
        return;
      }
      let aliveCount = 0;
      let hasPendingDeath = false;
      let hasStoryBegal = false;
      this.begalGlobalAttackGap = Math.max(0, (this.begalGlobalAttackGap || 0) - dt);
      let activeAttackers = 0;
      for (let k = 0; k < this.begalEnemies.length; k += 1) {
        const ae = this.begalEnemies[k];
        if (ae && ae.sprite && ae.sprite.visible && ae.state === 'attack') activeAttackers += 1;
      }
      const maxAttackers = C.MAX_BEGAL_CONCURRENT_ATTACKERS ?? 3;

      for (let i = 0; i < this.begalEnemies.length; i += 1) {
        const e = this.begalEnemies[i];
        if (!e.isSummoned) hasStoryBegal = true;
        if (!e.sprite || !e.sprite.visible) continue;

        if (e.flashTimer > 0) {
          e.flashTimer = Math.max(0, e.flashTimer - dt);
          if (e.flashTimer === 0) {
            e.sprite.clearTint();
            this.clearEnemyYellowFlash(e);
          }
        }
        if (e.yellowFlashOverlay && e.yellowFlashOverlay.visible) {
          this.syncEnemyYellowFlash(e);
        }

        if (e.state === 'death') {
          this.clearEnemyYellowFlash(e);
          if (!e.deathDone) {
            e.deathTimer = Math.max(0, e.deathTimer - dt);
            e.sprite.setAlpha(1);
            e.sprite.setRotation(0);
            e.sprite.setScale(e.baseScale);
            const depthOffset = (e.sprite.y - C.ROAD_MIN_Y) * 0.01;
            e.sprite.setDepth(4 + depthOffset);
            this.applyBegalKoShadow(e, 1 - e.deathTimer / 0.65);
            if (!e.sprite.anims.isPlaying || e.deathTimer <= 0) {
              e.deathDone = true;
              this.applyBegalKoShadow(e, 1);
            } else {
              hasPendingDeath = true;
            }
          }
          continue;
        }

        aliveCount += 1;
        e.attackCooldown = Math.max(0, e.attackCooldown - dt);
        e.dodgeCooldown = Math.max(0, e.dodgeCooldown - dt);

        const bAnim = BEGAL_ANIM_MAP[e.id];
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
          const useParryStrikeAnim = Boolean(
            (e.parryClashSwingTimer || 0) > 0 && bAnim && bAnim.strike && this.anims.exists(bAnim.strike),
          );
          const useParryKnockbackAnim = Boolean(
            !useParryStrikeAnim && e.isParryStaggered && bAnim && bAnim.knockback && this.anims.exists(bAnim.knockback),
          );
          const useHurtAnim = Boolean(
            !useParryStrikeAnim && !useParryKnockbackAnim && bAnim && bAnim.hurt && this.anims.exists(bAnim.hurt),
          );
          if ((e.parryClashSwingTimer || 0) > 0) {
            e.parryClashSwingTimer = Math.max(0, e.parryClashSwingTimer - dt);
          }
          if (useParryStrikeAnim) {
            e.sprite.setFlipX(e.facing === 1);
            playOnce(bAnim.strike);
          } else if (useParryKnockbackAnim) {
            e.sprite.setFlipX(e.facing === 1);
            playOnce(bAnim.knockback);
          } else if (useHurtAnim) {
            e.sprite.setFlipX(e.facing === 1);
            playOnce(bAnim.hurt);
          } else if (bAnim) {
            playLoop(bAnim.idle);
          }
          if ((e.parryKnockbackTimer || 0) > 0) {
            e.parryKnockbackTimer = Math.max(0, e.parryKnockbackTimer - dt);
            e.sprite.x += (e.parryKnockbackVx || 0) * dt;
            e.parryKnockbackVx = (e.parryKnockbackVx || 0) * Math.pow(0.08, dt);
          }
          e.hurtTimer = Math.max(0, e.hurtTimer - dt);
          if (useParryStrikeAnim || useParryKnockbackAnim || useHurtAnim) {
            e.sprite.setRotation(0);
            e.sprite.setScale(e.baseScale);
          } else if (e.isParryStaggered) {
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
            e.parryClashSwingTimer = 0;
            e.sprite.setRotation(0);
            e.sprite.setScale(e.baseScale);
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
            const prevPerfectWindow = Boolean(e.inPerfectDodgeWindow);
            e.isUnblockable = Boolean(bStats.unblockable);
            e.inPerfectDodgeWindow = !e.isUnblockable && progress >= 0.66;
            this.drawBegalTelegraphFx(e, progress, teleColor, timeSec);
            if (e.inPerfectDodgeWindow && !prevPerfectWindow && this.onBegalCombatTutorialEvent) {
              this.onBegalCombatTutorialEvent('begal-perfect-window', e);
            }
            if (e.attackTimer <= 0) {
              if (e.telegraphGfx) e.telegraphGfx.clear();
              e.inPerfectDodgeWindow = !e.isUnblockable;
              e.attackPhase = 'strike';
              e.attackTimer = strikeDur;
              const playerInFront = dx * (e.facing || 1) >= -4;
              if (
                !e.attackDealt &&
                playerInFront &&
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
              e.inPerfectDodgeWindow = false;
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
              this.begalGlobalAttackGap = C.BEGAL_ATTACK_GAP_MIN ?? 0;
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
            e.senseDismissed = false;
            e.isUnblockable = Boolean(bStats.unblockable);
            e.inPerfectDodgeWindow = false;
            activeAttackers += 1;
            this.drawBegalTelegraphFx(e, 0.05, e.isUnblockable ? 0xff4d6d : 0x38bdf8, timeSec);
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
        if (e.yellowFlashOverlay && e.yellowFlashOverlay.visible) {
          this.syncEnemyYellowFlash(e);
        }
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
      this.updatePlayerThreatSense(timeSec);
    },
  };
})();
