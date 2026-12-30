import {
  BOSS_CONFIG,
  CIRCLE_CONFIG,
  COMBO_CONFIG,
  ENEMY_CONFIGS,
  FIREFLY_CONFIG,
  LIGHT_BURST_CONFIG,
  MUTATOR_CONFIGS,
  ORB_CONFIG,
  POWERUP_CONFIG,
  SCORE_CONFIG,
  TIMING_CONFIG,
  UPGRADE_CONFIGS,
  UPGRADE_TUNING,
  WAVE_CONFIGS,
  WORLD_CONFIG,
  getUpgradeCost,
} from './config';
import type {
  BoltEntity,
  BossSnapshot,
  EnemyEntity,
  EnemyTypeId,
  GameEvent,
  GameSnapshot,
  LightningArc,
  MutatorConfig,
  MutatorId,
  OrbEntity,
  PowerUpEntity,
  PowerUpKind,
  RunHighlight,
  ScoreRank,
  ScreenState,
  UpgradeId,
  UpgradeSnapshot,
} from './types';

interface ActiveSpawnGroup {
  type: EnemyTypeId;
  remaining: number;
  interval: number;
  timer: number;
}

export class GameSimulation {
  public screen: ScreenState = 'start';

  public enemies: EnemyEntity[] = [];
  public bolts: BoltEntity[] = [];
  public orbs: OrbEntity[] = [];
  public powerUps: PowerUpEntity[] = [];
  public lightningArcs: LightningArc[] = [];

  public rapidFireTimer = 0;
  public frostTimer = 0;
  private powerUpSpawnTimer = 11;

  public score = 0;
  private waveOrbsEarned = 0;
  private bestWaveOrbs = 0;
  private critsLanded = 0;
  private chainsTriggered = 0;
  private frostShatters = 0;
  private powerUpsUsed = 0;
  private burstsUsed = 0;
  private timeSinceLastDamage = 99;
  private sanctuaryRegenAccum = 0;

  public activeMutator: MutatorConfig = MUTATOR_CONFIGS.standard;
  public mutatorChoices: MutatorConfig[] = [];
  public mutatorChosen = false;

  public hp: number = CIRCLE_CONFIG.maxHp;
  public maxHp: number = CIRCLE_CONFIG.maxHp;
  public shield = 0;
  public maxShield = 0;
  public circleDamageFlash = 0;
  public circleInvulnTimer = 0;
  public fireflyCastTimer = 0;

  public waveIndex = 0;
  public lastCompletedWave = 0;
  public waveTitle = WAVE_CONFIGS[0]?.title ?? '';
  public waveTotalEnemies = 0;
  public enemiesDefeatedWave = 0;
  public enemiesDefeatedTotal = 0;

  public orbCurrency = 0;
  public orbsEarnedTotal = 0;

  public combo = 0;
  public maxCombo = 0;
  public comboTimer = 0;

  public burstCooldownRemaining = 0;
  public fireCooldown = 0;
  public shotCounter = 0;

  // Pointer-hold aiming state (STRICTLY manual: zero auto-aim / auto-shoot!)
  private pointerHeld = false;
  private pointerAimX: number = WORLD_CONFIG.centerX;
  private pointerAimY: number = WORLD_CONFIG.centerY - 120;

  public timeSurvived = 0;
  public visualTime = 0;
  public fireflyX: number = WORLD_CONFIG.centerX;
  public fireflyY: number = WORLD_CONFIG.centerY;
  public fireflyAimAngle = -Math.PI / 2;
  public waveBannerTimer = 0;
  public waveClearTimer = 0;

  private waveClearDelayTimer = 0;
  private awaitingWaveEnd = false;
  private spawnGroups: ActiveSpawnGroup[] = [];
  private nextEntityId = 1;
  private pendingEvents: GameEvent[] = [];

  private upgradeLevels: Record<UpgradeId, number> = this.createEmptyUpgrades();

  private readonly rng: () => number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
  }

  private createEmptyUpgrades(): Record<UpgradeId, number> {
    return {
      fireRate: 0,
      twinBolt: 0,
      damage: 0,
      wideBurst: 0,
      chainLightning: 0,
      stormArc: 0,
      burningLight: 0,
      emberBloom: 0,
      shield: 0,
      aegisWard: 0,
      criticalHits: 0,
      superCrit: 0,
    };
  }

  public startNewGame(): void {
    this.enemies = [];
    this.bolts = [];
    this.orbs = [];
    this.powerUps = [];
    this.lightningArcs = [];
    this.pendingEvents = [];

    this.rapidFireTimer = 0;
    this.frostTimer = 0;
    this.powerUpSpawnTimer = 9.5;

    this.score = 0;
    this.waveOrbsEarned = 0;
    this.bestWaveOrbs = 0;
    this.critsLanded = 0;
    this.chainsTriggered = 0;
    this.frostShatters = 0;
    this.powerUpsUsed = 0;
    this.burstsUsed = 0;
    this.timeSinceLastDamage = 99;
    this.sanctuaryRegenAccum = 0;

    this.activeMutator = MUTATOR_CONFIGS.standard;
    this.mutatorChosen = false;
    // Offer 3 distinct mutator choices after Wave 1 (plus Balanced default)
    const pool: MutatorId[] = ['glassGlow', 'goldenTide', 'wildSurge', 'swiftWings', 'noBurst'];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    this.mutatorChoices = [MUTATOR_CONFIGS.standard, MUTATOR_CONFIGS[pool[0]], MUTATOR_CONFIGS[pool[1]]];

    this.hp = CIRCLE_CONFIG.maxHp;
    this.maxHp = CIRCLE_CONFIG.maxHp;
    this.shield = 0;
    this.maxShield = 0;
    this.circleDamageFlash = 0;
    this.circleInvulnTimer = 0;
    this.fireflyCastTimer = 0;

    this.waveIndex = 0;
    this.lastCompletedWave = 0;
    this.enemiesDefeatedTotal = 0;
    this.orbCurrency = 0;
    this.orbsEarnedTotal = 0;

    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;

    this.burstCooldownRemaining = 0;
    this.fireCooldown = 0;
    this.shotCounter = 0;
    this.pointerHeld = false;

    this.timeSurvived = 0;
    this.waveClearDelayTimer = 0;
    this.waveClearTimer = 0;
    this.awaitingWaveEnd = false;

    this.fireflyX = WORLD_CONFIG.centerX;
    this.fireflyY = WORLD_CONFIG.centerY;
    this.fireflyAimAngle = -Math.PI / 2;

    this.upgradeLevels = this.createEmptyUpgrades();

    this.screen = 'playing';
    this.beginWave(0);
  }

  public togglePause(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.pointerHeld = false;
    } else if (this.screen === 'paused') {
      this.screen = 'playing';
    }
  }

  public setPaused(paused: boolean): void {
    if (paused && this.screen === 'playing') {
      this.screen = 'paused';
      this.pointerHeld = false;
    } else if (!paused && this.screen === 'paused') {
      this.screen = 'playing';
    }
  }

  public continueFromUpgrade(): void {
    if (this.screen !== 'upgrade') return;
    const nextIndex = this.waveIndex + 1;
    if (nextIndex >= WAVE_CONFIGS.length) {
      this.screen = 'victory';
      this.pendingEvents.push({ type: 'victory' });
      return;
    }
    this.screen = 'playing';
    this.beginWave(nextIndex);
  }

  public purchaseUpgrade(id: UpgradeId): boolean {
    if (this.screen !== 'upgrade') return false;
    const config = UPGRADE_CONFIGS.find((u) => u.id === id);
    if (!config) return false;

    if (config.requires && this.upgradeLevels[config.requires] <= 0) {
      return false;
    }

    const currentLevel = this.upgradeLevels[id];
    if (currentLevel >= config.maxLevel) return false;

    const cost = getUpgradeCost(config, currentLevel);
    if (this.orbCurrency < cost) return false;

    this.orbCurrency -= cost;
    this.upgradeLevels[id] = currentLevel + 1;

    if (id === 'shield') {
      const bonusShield = UPGRADE_TUNING.shield.shieldPerLevel;
      this.maxShield += bonusShield;
      this.shield = Math.min(this.maxShield, this.shield + bonusShield);
      this.hp = Math.min(this.maxHp, this.hp + UPGRADE_TUNING.shield.healPerLevel);
    } else if (id === 'aegisWard') {
      const bonusShield = UPGRADE_TUNING.aegisWard.shieldBonusPerLevel;
      this.maxShield += bonusShield;
      this.shield = Math.min(this.maxShield, this.shield + bonusShield);
    }

    this.pendingEvents.push({
      type: 'upgrade_purchased',
      upgradeId: id,
      level: this.upgradeLevels[id],
      cost,
    });
    return true;
  }

  public setPointerDown(targetX: number, targetY: number): boolean {
    this.pointerHeld = true;
    this.pointerAimX = targetX;
    this.pointerAimY = targetY;
    if (this.screen !== 'playing') return false;
    this.pendingEvents.push({ type: 'tap_ripple', x: targetX, y: targetY });
    return this.fireManualBolt(targetX, targetY);
  }

  public updatePointerAim(targetX: number, targetY: number): void {
    this.pointerAimX = targetX;
    this.pointerAimY = targetY;
    if (this.screen === 'playing') {
      const dx = targetX - this.fireflyX;
      const dy = targetY - this.fireflyY;
      if (Math.hypot(dx, dy) >= WORLD_CONFIG.minTapAimDistance) {
        this.fireflyAimAngle = Math.atan2(dy, dx);
      }
    }
  }

  public setPointerUp(): void {
    this.pointerHeld = false;
  }

  public fireManualBolt(targetX: number, targetY: number): boolean {
    if (this.screen !== 'playing') return false;
    if (this.fireCooldown > 0) return false;

    const dx = targetX - this.fireflyX;
    const dy = targetY - this.fireflyY;
    const dist = Math.hypot(dx, dy);

    const angle =
      dist < WORLD_CONFIG.minTapAimDistance
        ? this.fireflyAimAngle
        : Math.atan2(dy, dx);

    this.shotCounter++;
    this.spawnBolt(angle, false);

    // Optional Twin Spark evolution fires an extra angled bolt on cadence
    const twinLv = this.upgradeLevels.twinBolt;
    if (twinLv > 0) {
      const cadence = twinLv >= 2 ? 2 : UPGRADE_TUNING.twinBolt.everyNthShotBase;
      if (this.shotCounter % cadence === 0) {
        const side = (Math.floor(this.shotCounter / cadence) % 2 === 0 ? 1 : -1);
        this.spawnBolt(angle + side * UPGRADE_TUNING.twinBolt.spreadRad, true);
      }
    }

    this.fireCooldown = this.getCurrentFireCooldown();
    return true;
  }

  public getBurstRadius(): number {
    return (
      LIGHT_BURST_CONFIG.radius +
      this.upgradeLevels.wideBurst * UPGRADE_TUNING.wideBurst.radiusBonusPerLevel
    );
  }

  public selectMutator(id: MutatorId): boolean {
    if (this.screen !== 'upgrade' || this.mutatorChosen) return false;
    const chosen = this.mutatorChoices.find((m) => m.id === id);
    if (!chosen) return false;

    this.activeMutator = chosen;
    this.mutatorChosen = true;

    if (chosen.maxHpDelta !== 0) {
      this.maxHp = Math.max(40, this.maxHp + chosen.maxHpDelta);
      this.hp = Math.min(this.hp, this.maxHp);
    }

    this.pendingEvents.push({
      type: 'mutator_selected',
      id: chosen.id,
      name: chosen.name,
    });
    return true;
  }

  public getDifficultyState(): 'boost' | 'steady' | 'intense' {
    if (this.hp / Math.max(1, this.maxHp) < 0.42) return 'boost';
    if (this.hp / Math.max(1, this.maxHp) >= 0.9 && this.combo >= 25) return 'intense';
    return 'steady';
  }

  private getScoreRank(): ScoreRank {
    if (this.score >= SCORE_CONFIG.rankThresholds.S) return 'S';
    if (this.score >= SCORE_CONFIG.rankThresholds.A) return 'A';
    if (this.score >= SCORE_CONFIG.rankThresholds.B) return 'B';
    return 'C';
  }

  private getRunHighlights(): RunHighlight[] {
    const list: RunHighlight[] = [];
    list.push({ label: 'Longest Combo', value: `${this.maxCombo}` });
    list.push({ label: 'Best Wave Haul', value: `${this.bestWaveOrbs} orbs` });

    // Pick the most memorable run-defining stat
    let favName = 'Balanced';
    let favLv = 0;
    for (const cfg of UPGRADE_CONFIGS) {
      if (this.upgradeLevels[cfg.id] > favLv) {
        favLv = this.upgradeLevels[cfg.id];
        favName = `${cfg.name} (Lv ${favLv})`;
      }
    }

    if (this.frostShatters > 0) {
      list.push({ label: 'Frost Shatters', value: `${this.frostShatters}` });
    } else if (this.burstsUsed === 0 && this.waveIndex >= 2) {
      list.push({ label: 'Pure Aim', value: '0 Light Bursts' });
    } else if (favLv > 0) {
      list.push({ label: 'Signature Power', value: favName });
    } else {
      list.push({ label: 'Crits Landed', value: `${this.critsLanded}` });
    }
    return list;
  }

  public getBurstCooldownTotal(): number {
    return Math.max(
      4.5,
      LIGHT_BURST_CONFIG.cooldown +
        this.activeMutator.burstCooldownDelta -
        this.upgradeLevels.wideBurst * UPGRADE_TUNING.wideBurst.cooldownReductionPerLevel
    );
  }

  public getBurstDamage(): number {
    return (
      LIGHT_BURST_CONFIG.damage +
      this.upgradeLevels.wideBurst * UPGRADE_TUNING.wideBurst.damageBonusPerLevel
    );
  }

  public triggerLightBurst(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.activeMutator.disableBurst) return false;
    if (this.burstCooldownRemaining > 0) return false;

    this.burstUsed();
    this.burstCooldownRemaining = this.getBurstCooldownTotal();

    const cx = WORLD_CONFIG.centerX;
    const cy = WORLD_CONFIG.centerY;
    const radiusX = this.getBurstRadius();
    const radiusY = radiusX * WORLD_CONFIG.circlePerspectiveY;
    const burstDmg = this.getBurstDamage();
    let cleared = 0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      const dx = enemy.x - cx;
      const dy = enemy.y - cy;
      const normDist = Math.hypot(dx / (radiusX + enemy.radius), dy / (radiusY + enemy.radius * WORLD_CONFIG.circlePerspectiveY));

      if (normDist <= 1) {
        const dist = Math.hypot(dx, dy);
        const survived = this.damageEnemy(enemy, burstDmg, {
          isCrit: false,
          isBurn: false,
          isChain: false,
          isEmber: false,
          fromBurst: true,
        });
        if (!survived) {
          cleared++;
        } else if (dist > 0.001) {
          const push = LIGHT_BURST_CONFIG.knockbackDistance * (1 - enemy.knockbackResist);
          enemy.x += (dx / dist) * push;
          enemy.y += (dy / dist) * push;
        }
      }
    }

    this.pendingEvents.push({
      type: 'light_burst',
      x: cx,
      y: cy,
      radius: radiusX,
      cleared,
    });
    return true;
  }

  public step(rawDt: number): void {
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    this.visualTime += dt;

    // Gentle hover motion in the centre
    const hoverR = WORLD_CONFIG.fireflyHoverRadius;
    this.fireflyX =
      WORLD_CONFIG.centerX + Math.cos(this.visualTime * 1.4) * hoverR * 0.85;
    this.fireflyY =
      WORLD_CONFIG.centerY + Math.sin(this.visualTime * 2.1) * hoverR * 0.55;

    if (this.circleDamageFlash > 0) {
      this.circleDamageFlash = Math.max(0, this.circleDamageFlash - dt);
    }
    if (this.circleInvulnTimer > 0) {
      this.circleInvulnTimer = Math.max(0, this.circleInvulnTimer - dt);
    }
    if (this.fireflyCastTimer > 0) {
      this.fireflyCastTimer = Math.max(0, this.fireflyCastTimer - dt);
    }

    if (this.screen === 'waveClear') {
      this.waveClearTimer = Math.max(0, this.waveClearTimer - dt);
      this.updateLightningArcs(dt);
      this.updateOrbs(dt);
      if (this.waveClearTimer <= 0) {
        this.screen = 'upgrade';
      }
      return;
    }

    if (this.screen !== 'playing') {
      this.updateLightningArcs(dt);
      return;
    }

    this.timeSurvived += dt;

    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
    }
    if (this.burstCooldownRemaining > 0) {
      this.burstCooldownRemaining = Math.max(0, this.burstCooldownRemaining - dt);
    }
    if (this.fireCooldown > 0) {
      this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    }
    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboTimer = 0;
      }
    }
    if (this.rapidFireTimer > 0) {
      this.rapidFireTimer = Math.max(0, this.rapidFireTimer - dt);
    }
    if (this.frostTimer > 0) {
      this.frostTimer = Math.max(0, this.frostTimer - dt);
    }

    // Dual-function sanctuary circle: gentle passive regen when defending cleanly
    this.timeSinceLastDamage += dt;
    if (
      this.hp < this.maxHp &&
      this.timeSinceLastDamage >= CIRCLE_CONFIG.sanctuaryRegenDelay
    ) {
      this.sanctuaryRegenAccum += dt;
      if (this.sanctuaryRegenAccum >= CIRCLE_CONFIG.sanctuaryRegenInterval) {
        this.sanctuaryRegenAccum = 0;
        const heal = Math.min(CIRCLE_CONFIG.sanctuaryRegenAmount, this.maxHp - this.hp);
        this.hp += heal;
        this.pendingEvents.push({
          type: 'sanctuary_heal',
          x: WORLD_CONFIG.centerX,
          y: WORLD_CONFIG.centerY,
          amount: heal,
        });
      }
    }

    // Periodic bonus Power Rune floating in the clearing
    this.powerUpSpawnTimer -= dt;
    if (this.powerUpSpawnTimer <= 0 && this.powerUps.length < 2) {
      this.powerUpSpawnTimer =
        (POWERUP_CONFIG.spawnIntervalMin +
          this.rng() * (POWERUP_CONFIG.spawnIntervalMax - POWERUP_CONFIG.spawnIntervalMin)) *
        this.activeMutator.powerUpIntervalMult;
      this.spawnRandomPowerUp();
    }

    // Hold-to-fire toward the player's current pointer position (NO auto-aim!)
    if (this.pointerHeld && this.fireCooldown <= 0) {
      this.fireManualBolt(this.pointerAimX, this.pointerAimY);
    }

    this.updateSpawning(dt);
    this.updateBolts(dt);
    this.updatePowerUps(dt);
    this.updateEnemies(dt);
    this.updateOrbs(dt);
    this.updateLightningArcs(dt);
    this.checkWaveCompletion(dt);
  }

  public drainEvents(): GameEvent[] {
    if (this.pendingEvents.length === 0) return [];
    const out = this.pendingEvents;
    this.pendingEvents = [];
    return out;
  }

  public getSnapshot(): GameSnapshot {
    const remainingToSpawn = this.spawnGroups.reduce(
      (sum, group) => sum + group.remaining,
      0
    );

    const bossEntity = this.enemies.find((e) => e.isBoss);
    const boss: BossSnapshot | null = bossEntity
      ? {
          name: ENEMY_CONFIGS.shadowOwl.name,
          hp: Math.max(0, Math.ceil(bossEntity.hp)),
          maxHp: bossEntity.maxHp,
        }
      : null;

    const upgrades: UpgradeSnapshot[] = UPGRADE_CONFIGS.map((config) => {
      const level = this.upgradeLevels[config.id];
      const cost = getUpgradeCost(config, level);
      const isMaxed = level >= config.maxLevel;
      const unlocked = !config.requires || this.upgradeLevels[config.requires] > 0;
      return {
        id: config.id,
        name: config.name,
        shortDesc: config.shortDesc,
        detailText: config.detailLine(level),
        level,
        maxLevel: config.maxLevel,
        cost,
        unlocked,
        isMaxed,
        canAfford: unlocked && !isMaxed && this.orbCurrency >= cost,
        requires: config.requires,
        color: config.color,
        nodeX: config.nodeX,
        nodeY: config.nodeY,
        tier: config.tier,
      };
    });

    const burstTotal = this.getBurstCooldownTotal();

    return {
      screen: this.screen,
      wave: this.waveIndex + 1,
      totalWaves: WAVE_CONFIGS.length,
      waveTitle: this.waveTitle,
      enemiesAlive: this.enemies.length,
      enemiesRemainingToSpawn: remainingToSpawn,
      enemiesDefeatedTotal: this.enemiesDefeatedTotal,
      enemiesDefeatedWave: this.enemiesDefeatedWave,
      waveTotalEnemies: this.waveTotalEnemies,
      hp: Math.max(0, Math.min(this.maxHp, Math.ceil(this.hp))),
      maxHp: this.maxHp,
      shield: Math.ceil(this.shield),
      maxShield: this.maxShield,
      orbs: this.orbCurrency,
      orbsEarnedTotal: this.orbsEarnedTotal,
      combo: this.combo,
      maxCombo: this.maxCombo,
      orbMultiplier: this.getOrbMultiplier(),
      score: Math.round(this.score),
      rank: this.getScoreRank(),
      rapidFireTimer: this.rapidFireTimer,
      rapidFireDuration: POWERUP_CONFIG.rapidFireDuration,
      frostTimer: this.frostTimer,
      frostDuration: POWERUP_CONFIG.frostDuration,
      activeMutator: this.activeMutator,
      mutatorChoices: this.mutatorChoices,
      mutatorChosen: this.mutatorChosen,
      difficultyState: this.getDifficultyState(),
      burstDisabled: Boolean(this.activeMutator.disableBurst),
      burstCooldownRemaining: this.burstCooldownRemaining,
      burstCooldownTotal: burstTotal,
      burstReady: !this.activeMutator.disableBurst && this.burstCooldownRemaining <= 0,
      timeSurvived: this.timeSurvived,
      waveBannerTimer: this.waveBannerTimer,
      waveClearTimer: this.waveClearTimer,
      boss,
      upgrades,
      lastCompletedWave: this.lastCompletedWave,
      highlights: this.getRunHighlights(),
    };
  }

  private beginWave(index: number): void {
    const wave = WAVE_CONFIGS[index];
    this.waveIndex = index;
    this.waveTitle = wave.title;
    this.enemiesDefeatedWave = 0;
    this.waveOrbsEarned = 0;
    this.awaitingWaveEnd = false;
    this.waveClearDelayTimer = 0;
    this.waveBannerTimer = TIMING_CONFIG.waveBannerDuration;
    this.pointerHeld = false;

    // Restore shield & apply Aegis Ward wave mend
    this.shield = this.maxShield;
    if (this.upgradeLevels.aegisWard > 0 && index > 0) {
      const mend =
        this.upgradeLevels.aegisWard * UPGRADE_TUNING.aegisWard.waveHealBonusPerLevel;
      this.hp = Math.min(this.maxHp, this.hp + mend);
    }

    this.spawnGroups = wave.spawns.map((g) => ({
      type: g.type,
      remaining: g.count,
      interval: g.interval,
      timer: g.delay,
    }));

    this.waveTotalEnemies = wave.spawns.reduce((sum, g) => sum + g.count, 0);

    this.pendingEvents.push({
      type: 'wave_start',
      wave: wave.wave,
      totalWaves: WAVE_CONFIGS.length,
      title: wave.title,
      isBossWave: Boolean(wave.isBossWave),
    });
  }

  private updateSpawning(dt: number): void {
    for (const group of this.spawnGroups) {
      if (group.remaining <= 0) continue;
      group.timer -= dt;
      while (group.timer <= 0 && group.remaining > 0) {
        this.spawnEnemy(group.type);
        group.remaining--;
        group.timer += group.interval;
      }
    }
  }

  private spawnEnemy(type: EnemyTypeId, overrideX?: number, overrideY?: number): void {
    const cfg = ENEMY_CONFIGS[type];
    const cx = WORLD_CONFIG.centerX;
    const cy = WORLD_CONFIG.centerY;
    const m = WORLD_CONFIG.spawnMargin;

    let x = overrideX ?? 0;
    let y = overrideY ?? 0;

    if (overrideX === undefined || overrideY === undefined) {
      if (cfg.isBoss) {
        // Shadow Owl descends dramatically from above the wide clearing
        x = cx;
        y = -m - 24;
      } else {
        // Spawn all around an outer ellipse slightly outside the 1280x720 viewport
        const spawnAngle = this.rng() * Math.PI * 2;
        x = cx + Math.cos(spawnAngle) * WORLD_CONFIG.spawnRx;
        y = cy + Math.sin(spawnAngle) * WORLD_CONFIG.spawnRy;

        // Keep slightly tucked around horizontal corners while always offscreen
        if (Math.abs(x - cx) < WORLD_CONFIG.width * 0.5 + m * 0.4 && Math.abs(y - cy) < WORLD_CONFIG.height * 0.5 + m * 0.4) {
          const push = 1.12;
          x = cx + (x - cx) * push;
          y = cy + (y - cy) * push;
        }
      }
    }

    const angle = Math.atan2(cy - y, cx - x);
    const dirSpeedScale = this.getEllipticalSpeedScale(angle);
    const diffMult = this.getDifficultyState() === 'intense' ? 1.12 : 1.0;
    const finalHp = Math.round(cfg.maxHp * this.activeMutator.enemyHpMult * diffMult);
    const finalSpeed = cfg.speed * this.activeMutator.enemySpeedMult;

    this.enemies.push({
      id: this.nextEntityId++,
      type,
      x,
      y,
      vx: Math.cos(angle) * finalSpeed * dirSpeedScale,
      vy: Math.sin(angle) * finalSpeed * dirSpeedScale,
      radius: cfg.radius,
      hp: finalHp,
      maxHp: finalHp,
      speed: finalSpeed,
      contactDamage: cfg.contactDamage,
      orbDrop: cfg.orbDrop,
      swayAmp: cfg.swayAmp,
      swayFreq: cfg.swayFreq,
      knockbackResist: cfg.knockbackResist,
      isBoss: Boolean(cfg.isBoss),
      angle,
      wobblePhase: this.rng() * Math.PI * 2,
      hitFlash: 0,
      burnTimer: 0,
      burnDps: 0,
      burnTickAccum: 0,
      summonTimer: BOSS_CONFIG.summonInterval,
      orbitDir: this.rng() < 0.5 ? 1 : -1,
      dashTimer: BOSS_CONFIG.dashCooldown,
      dashTelegraph: false,
      dangerTelegraph: false,
    });

    if (cfg.isBoss) {
      this.pendingEvents.push({ type: 'boss_spawn', x, y, name: cfg.name });
    }
  }

  private burstUsed(): void {
    this.burstsUsed++;
  }

  private getCurrentFireCooldown(): number {
    const level = this.upgradeLevels.fireRate;
    const mult = Math.pow(UPGRADE_TUNING.fireRate.cooldownMultiplierPerLevel, level);
    const base = Math.max(
      UPGRADE_TUNING.fireRate.minCooldown,
      FIREFLY_CONFIG.fireCooldown * mult * this.activeMutator.fireRateMult
    );
    return this.rapidFireTimer > 0 ? Math.max(0.08, base * POWERUP_CONFIG.rapidFireCooldownMult) : base;
  }

  private getOrbMultiplier(): number {
    let comboMult = 1.0;
    for (const tier of COMBO_CONFIG.tiers) {
      if (this.combo >= tier.minCombo) {
        comboMult = tier.mult;
        break;
      }
    }
    const rubberMult = this.getDifficultyState() === 'boost' ? 1.35 : 1.0;
    return Number((comboMult * this.activeMutator.orbMult * rubberMult).toFixed(2));
  }

  private spawnRandomPowerUp(overrideX?: number, overrideY?: number): void {
    const needsHeal = this.hp < this.maxHp * 0.78 || this.getDifficultyState() === 'boost';
    const pool: PowerUpKind[] = needsHeal
      ? ['rapidFire', 'frost', 'nova', 'heal', 'heal']
      : ['rapidFire', 'frost', 'nova'];
    const kind = pool[Math.floor(this.rng() * pool.length)];

    let x = overrideX ?? 0;
    let y = overrideY ?? 0;
    if (overrideX === undefined || overrideY === undefined) {
      const a = this.rng() * Math.PI * 2;
      const distX = 210 + this.rng() * 210;
      const distY = distX * WORLD_CONFIG.arenaPerspectiveY;
      x = Math.max(120, Math.min(WORLD_CONFIG.width - 120, WORLD_CONFIG.centerX + Math.cos(a) * distX));
      y = Math.max(130, Math.min(WORLD_CONFIG.height - 130, WORLD_CONFIG.centerY + Math.sin(a) * distY));
    }

    this.powerUps.push({
      id: this.nextEntityId++,
      kind,
      x,
      y,
      radius: POWERUP_CONFIG.radius,
      life: 0,
      maxLife: POWERUP_CONFIG.lifeSeconds,
      bobPhase: this.rng() * Math.PI * 2,
    });
    this.pendingEvents.push({ type: 'powerup_spawned', x, y, kind });
  }

  private updatePowerUps(dt: number): void {
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      pu.life += dt;
      if (pu.life >= pu.maxLife) {
        this.powerUps.splice(i, 1);
      }
    }
  }

  private triggerPowerUp(pu: PowerUpEntity): void {
    this.powerUpsUsed++;
    this.pendingEvents.push({
      type: 'powerup_triggered',
      x: pu.x,
      y: pu.y,
      kind: pu.kind,
    });

    if (pu.kind === 'rapidFire') {
      this.rapidFireTimer = POWERUP_CONFIG.rapidFireDuration;
    } else if (pu.kind === 'frost') {
      this.frostTimer = POWERUP_CONFIG.frostDuration;
    } else if (pu.kind === 'heal') {
      this.hp = Math.min(this.maxHp, this.hp + POWERUP_CONFIG.healAmount);
    } else if (pu.kind === 'nova') {
      const rSq = POWERUP_CONFIG.novaRadius * POWERUP_CONFIG.novaRadius;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];
        const dx = enemy.x - pu.x;
        const dy = enemy.y - pu.y;
        if (dx * dx + dy * dy <= rSq) {
          this.damageEnemy(enemy, POWERUP_CONFIG.novaDamage, {
            isCrit: true,
            isBurn: false,
            isChain: false,
            isEmber: false,
            fromBurst: true,
          });
        }
      }
    }
  }

  private getCurrentBoltDamage(isBonusShot: boolean): { damage: number; isCrit: boolean } {
    let base =
      (FIREFLY_CONFIG.boltDamage +
        this.upgradeLevels.damage * UPGRADE_TUNING.damage.bonusPerLevel) *
      this.activeMutator.damageMult;
    if (isBonusShot) {
      base = Math.round(base * UPGRADE_TUNING.twinBolt.damageRatio);
    }

    const critLevel = this.upgradeLevels.criticalHits;
    const critChance = Math.min(0.85, critLevel * UPGRADE_TUNING.criticalHits.chancePerLevel);
    const isCrit = critLevel > 0 && this.rng() < critChance;
    const critMult =
      UPGRADE_TUNING.criticalHits.baseMultiplier +
      this.upgradeLevels.superCrit * UPGRADE_TUNING.superCrit.multiplierBonusPerLevel;
    const damage = isCrit ? Math.round(base * critMult) : base;
    return { damage, isCrit };
  }

  private spawnBolt(angle: number, isBonusShot: boolean): void {
    const { damage, isCrit } = this.getCurrentBoltDamage(isBonusShot);
    this.fireflyAimAngle = angle;

    const speed = FIREFLY_CONFIG.boltSpeed;
    const startOffset = 24;
    const x = this.fireflyX + Math.cos(angle) * startOffset;
    const y = this.fireflyY + Math.sin(angle) * startOffset;
    this.fireflyCastTimer = FIREFLY_CONFIG.castAnimDuration;

    this.bolts.push({
      id: this.nextEntityId++,
      x,
      y,
      prevX: x,
      prevY: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: FIREFLY_CONFIG.boltRadius,
      damage,
      isCrit,
      isBonusShot,
      life: 0,
      maxLife: FIREFLY_CONFIG.boltMaxLife,
    });

    this.pendingEvents.push({
      type: 'bolt_fired',
      x,
      y,
      isCrit,
      isTwin: isBonusShot,
    });
  }

  private updateBolts(dt: number): void {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const bolt = this.bolts[i];
      bolt.prevX = bolt.x;
      bolt.prevY = bolt.y;
      bolt.x += bolt.vx * dt;
      bolt.y += bolt.vy * dt;
      bolt.life += dt;

      if (
        bolt.life >= bolt.maxLife ||
        bolt.x < -80 ||
        bolt.x > WORLD_CONFIG.width + 80 ||
        bolt.y < -80 ||
        bolt.y > WORLD_CONFIG.height + 80
      ) {
        this.bolts.splice(i, 1);
        continue;
      }

      // Shooting a floating Power Rune activates its boost!
      let triggeredPower = false;
      for (let p = this.powerUps.length - 1; p >= 0; p--) {
        const pu = this.powerUps[p];
        const pr = bolt.radius + pu.radius;
        const pdx = pu.x - bolt.x;
        const pdy = pu.y - bolt.y;
        if (pdx * pdx + pdy * pdy <= pr * pr) {
          this.powerUps.splice(p, 1);
          this.triggerPowerUp(pu);
          this.bolts.splice(i, 1);
          triggeredPower = true;
          break;
        }
      }
      if (triggeredPower) continue;

      let hitEnemy: EnemyEntity | null = null;
      for (const enemy of this.enemies) {
        const hitRadius = bolt.radius + enemy.radius;
        const dx = enemy.x - bolt.x;
        const dy = enemy.y - bolt.y;
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          hitEnemy = enemy;
          break;
        }
      }

      if (hitEnemy) {
        const hitX = hitEnemy.x;
        const hitY = hitEnemy.y;
        const hitId = hitEnemy.id;

        this.incrementCombo();

        this.damageEnemy(hitEnemy, bolt.damage, {
          isCrit: bolt.isCrit,
          isBurn: false,
          isChain: false,
          isEmber: false,
          fromBurst: false,
        });

        // Burning Light ignition
        if (this.upgradeLevels.burningLight > 0 && hitEnemy.hp > 0) {
          const level = this.upgradeLevels.burningLight;
          hitEnemy.burnTimer = UPGRADE_TUNING.burningLight.duration;
          hitEnemy.burnDps =
            UPGRADE_TUNING.burningLight.baseDps +
            (level - 1) * UPGRADE_TUNING.burningLight.dpsPerExtraLevel;
        }

        // Chain Lightning arcs (EMERGENT: Crits propagate as golden-cyan CRIT ARCS!)
        if (this.upgradeLevels.chainLightning > 0) {
          this.triggerChainLightning(hitId, hitX, hitY, bolt.damage, bolt.isCrit);
        }

        this.bolts.splice(i, 1);
      }
    }
  }

  private incrementCombo(): void {
    this.combo++;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }
    this.comboTimer = COMBO_CONFIG.decaySeconds;
    if ((COMBO_CONFIG.milestones as readonly number[]).includes(this.combo)) {
      this.pendingEvents.push({
        type: 'combo_milestone',
        combo: this.combo,
        multiplier: this.getOrbMultiplier(),
      });
    }
  }

  private triggerChainLightning(
    originId: number,
    originX: number,
    originY: number,
    baseDamage: number,
    isCritArc = false
  ): void {
    this.chainsTriggered++;
    const level = this.upgradeLevels.chainLightning;
    const stormLv = this.upgradeLevels.stormArc;
    const maxJumps =
      UPGRADE_TUNING.chainLightning.baseTargets +
      (level - 1) +
      stormLv * UPGRADE_TUNING.stormArc.extraTargetsPerLevel;
    const damageRatio =
      UPGRADE_TUNING.chainLightning.baseDamageRatio +
      (level - 1) * UPGRADE_TUNING.chainLightning.damageRatioPerExtraLevel +
      stormLv * UPGRADE_TUNING.stormArc.extraDamageRatioPerLevel;
    const chainDamage = Math.max(1, Math.round(baseDamage * damageRatio * (isCritArc ? 1.25 : 1)));
    const rangeSq =
      UPGRADE_TUNING.chainLightning.range * UPGRADE_TUNING.chainLightning.range;

    const visited = new Set<number>([originId]);
    let fromX = originX;
    let fromY = originY;

    for (let jump = 0; jump < maxJumps; jump++) {
      let closest: EnemyEntity | null = null;
      let closestDistSq = rangeSq;

      for (const candidate of this.enemies) {
        if (visited.has(candidate.id) || candidate.hp <= 0) continue;
        const dx = candidate.x - fromX;
        const dy = candidate.y - fromY;
        const dSq = dx * dx + dy * dy;
        if (dSq <= closestDistSq) {
          closestDistSq = dSq;
          closest = candidate;
        }
      }

      if (!closest) break;

      const toX = closest.x;
      const toY = closest.y;
      visited.add(closest.id);

      this.lightningArcs.push({
        id: this.nextEntityId++,
        fromX,
        fromY,
        toX,
        toY,
        life: 0,
        maxLife: UPGRADE_TUNING.chainLightning.arcLife,
      });

      this.pendingEvents.push({
        type: 'chain_lightning',
        fromX,
        fromY,
        toX,
        toY,
        isCrit: isCritArc,
      });

      this.damageEnemy(closest, chainDamage, {
        isCrit: isCritArc,
        isBurn: false,
        isChain: true,
        isEmber: false,
        fromBurst: false,
      });

      fromX = toX;
      fromY = toY;
    }
  }

  private triggerEmberBloom(x: number, y: number, excludeId: number, shatter = false): void {
    const lv = this.upgradeLevels.emberBloom;
    if (lv <= 0 && !shatter) return;

    const radius = shatter
      ? UPGRADE_TUNING.emberBloom.radius * 1.45
      : UPGRADE_TUNING.emberBloom.radius;
    const radiusSq = radius * radius;
    const baseDmg =
      lv > 0
        ? UPGRADE_TUNING.emberBloom.damageBase + (lv - 1) * UPGRADE_TUNING.emberBloom.damagePerExtraLevel
        : 20;
    const dmg = shatter ? Math.round(baseDmg * 1.6) : baseDmg;

    if (shatter) {
      this.frostShatters++;
    }

    this.pendingEvents.push({ type: 'ember_bloom', x, y, radius, shatter });

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const other = this.enemies[i];
      if (!other || other.id === excludeId) continue;
      const dx = other.x - x;
      const dy = other.y - y;
      if (dx * dx + dy * dy <= radiusSq) {
        this.damageEnemy(other, dmg, {
          isCrit: false,
          isBurn: false,
          isChain: false,
          isEmber: true,
          fromBurst: false,
        });
      }
    }
  }

  private damageEnemy(
    enemy: EnemyEntity,
    amount: number,
    meta: {
      isCrit: boolean;
      isBurn: boolean;
      isChain: boolean;
      isEmber: boolean;
      fromBurst: boolean;
    }
  ): boolean {
    if (enemy.hp <= 0) return false;
    enemy.hp -= amount;
    enemy.hitFlash = 0.14;

    if (meta.fromBurst) {
      this.incrementCombo();
    }

    this.pendingEvents.push({
      type: 'enemy_hit',
      x: enemy.x,
      y: enemy.y,
      damage: Math.round(amount),
      isCrit: meta.isCrit,
      isBurn: meta.isBurn,
      isChain: meta.isChain,
      isEmber: meta.isEmber,
      combo: this.combo,
    });

    if (meta.isCrit) {
      this.critsLanded++;
    }

    if (enemy.hp <= 0) {
      const wasBurning = enemy.burnTimer > 0 && !meta.isEmber;
      const wasFrozen = this.frostTimer > 0;
      const ex = enemy.x;
      const ey = enemy.y;
      const eid = enemy.id;
      const idx = this.enemies.indexOf(enemy);
      if (idx !== -1) {
        this.enemies.splice(idx, 1);
      }
      this.enemiesDefeatedWave++;
      this.enemiesDefeatedTotal++;
      const comboBonus = 1 + Math.min(2, this.combo * 0.02);
      this.score +=
        SCORE_CONFIG.perEnemy[enemy.type] * comboBonus * this.activeMutator.scoreMult;
      this.spawnOrbs(ex, ey, Math.round(enemy.orbDrop * this.getOrbMultiplier()));
      if (enemy.type === 'heavyBeetle' && this.rng() < POWERUP_CONFIG.dropChanceBeetle && this.powerUps.length < 2) {
        this.spawnRandomPowerUp(ex, ey);
      }
      this.pendingEvents.push({
        type: 'enemy_defeated',
        x: ex,
        y: ey,
        enemyType: enemy.type,
        fromBurst: meta.fromBurst,
        isBoss: enemy.isBoss,
      });

      // EMERGENT: Frost + Burning Light = SHATTER explosion!
      if (wasBurning) {
        this.triggerEmberBloom(ex, ey, eid, wasFrozen);
      }
      return false;
    }

    return true;
  }

  private spawnOrbs(x: number, y: number, totalValue: number): void {
    const count = Math.min(7, Math.max(1, Math.ceil(totalValue / 2)));
    let remaining = totalValue;

    for (let i = 0; i < count; i++) {
      const value =
        i === count - 1 ? remaining : Math.max(1, Math.round(totalValue / count));
      remaining -= value;

      const angle = this.rng() * Math.PI * 2;
      const speed =
        ORB_CONFIG.scatterSpeedMin +
        this.rng() * (ORB_CONFIG.scatterSpeedMax - ORB_CONFIG.scatterSpeedMin);

      this.orbs.push({
        id: this.nextEntityId++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        value,
        radius: ORB_CONFIG.radius,
        age: 0,
        magnetizeDelay: ORB_CONFIG.magnetizeDelay + this.rng() * 0.14,
      });
    }
  }

  private getEllipticalSpeedScale(angle: number): number {
    // Normalize travel time across the wide 16:9 elliptical arena so side enemies don't lag behind
    const ax = Math.abs(Math.cos(angle));
    const ay = Math.abs(Math.sin(angle));
    return Math.hypot(ax * WORLD_CONFIG.sideSpeedMult, ay);
  }

  private updateEnemies(dt: number): void {
    const cx = WORLD_CONFIG.centerX;
    const cy = WORLD_CONFIG.centerY;
    const circleRx = WORLD_CONFIG.circleRadius;
    const circleRy = WORLD_CONFIG.circleRadius * WORLD_CONFIG.circlePerspectiveY;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (!enemy) continue;

      if (enemy.hitFlash > 0) {
        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      }

      // Burning Light damage over time
      if (enemy.burnTimer > 0) {
        enemy.burnTimer -= dt;
        enemy.burnTickAccum += dt;
        const tickInterval = UPGRADE_TUNING.burningLight.tickInterval;
        if (enemy.burnTickAccum >= tickInterval) {
          enemy.burnTickAccum -= tickInterval;
          const alive = this.damageEnemy(enemy, enemy.burnDps * tickInterval, {
            isCrit: false,
            isBurn: true,
            isChain: false,
            isEmber: false,
            fromBurst: false,
          });
          if (!alive) continue;
        }
      }

      const dx = cx - enemy.x;
      const dy = cy - enemy.y;
      const dist = Math.hypot(dx, dy);

      if (enemy.isBoss) {
        this.updateBossBehavior(enemy, dx, dy, dt);
      } else if (dist > 0.001) {
        const baseAngle = Math.atan2(dy, dx);
        const sway =
          Math.sin(this.visualTime * enemy.swayFreq + enemy.wobblePhase) * enemy.swayAmp;
        const moveAngle = baseAngle + sway;
        const speedScale = this.getEllipticalSpeedScale(baseAngle);
        const frostScale = this.frostTimer > 0 ? POWERUP_CONFIG.frostSpeedMult : 1;
        enemy.angle = baseAngle;
        enemy.vx = Math.cos(moveAngle) * enemy.speed * speedScale * frostScale;
        enemy.vy = Math.sin(moveAngle) * enemy.speed * speedScale * frostScale;
        enemy.x += enemy.vx * dt;
        enemy.y += enemy.vy * dt;
      }

      // Elliptical perspective circle collision + clear danger telegraph
      const touchRx = circleRx + enemy.radius * 0.72;
      const touchRy = circleRy + enemy.radius * 0.56;
      const ellipseDist = Math.hypot(dx / touchRx, dy / touchRy);
      enemy.dangerTelegraph =
        !enemy.isBoss && dist <= CIRCLE_CONFIG.dangerTelegraphDistance + enemy.radius;
      if (ellipseDist <= 1) {
        this.applyCircleDamage(enemy.contactDamage, enemy.x, enemy.y);
        if (enemy.isBoss) {
          // Boss bounces back to the elliptical orbit ring after striking!
          const pushAngle = Math.atan2(enemy.y - cy, enemy.x - cx);
          enemy.x = cx + Math.cos(pushAngle) * (BOSS_CONFIG.orbitRx + 28);
          enemy.y = cy + Math.sin(pushAngle) * (BOSS_CONFIG.orbitRy + 20);
          enemy.dashTimer = BOSS_CONFIG.dashCooldown;
        } else {
          this.enemies.splice(i, 1);
        }
        if (this.screen === 'gameover') {
          return;
        }
      }
    }
  }

  private updateBossBehavior(
    boss: EnemyEntity,
    dx: number,
    dy: number,
    dt: number
  ): void {
    const baseAngle = Math.atan2(dy, dx);
    boss.angle = baseAngle;

    boss.dashTimer -= dt;
    boss.dashTelegraph = boss.dashTimer > 0 && boss.dashTimer <= BOSS_CONFIG.dashTelegraphDuration;
    const isDashing = boss.dashTimer <= 0 && boss.dashTimer > -BOSS_CONFIG.dashDuration;

    if (boss.dashTimer <= -BOSS_CONFIG.dashDuration) {
      boss.dashTimer = BOSS_CONFIG.dashCooldown;
    }

    const normOrbit = Math.hypot(dx / BOSS_CONFIG.orbitRx, dy / BOSS_CONFIG.orbitRy);
    const speedScale = this.getEllipticalSpeedScale(baseAngle);
    const frostScale = this.frostTimer > 0 ? POWERUP_CONFIG.frostSpeedMult : 1;

    if (boss.dashTelegraph) {
      // Hover & charge up briefly before lunging so the player can react!
      boss.vx = Math.cos(baseAngle) * boss.speed * 0.25;
      boss.vy = Math.sin(baseAngle) * boss.speed * 0.25;
    } else if (isDashing) {
      const spd = boss.speed * BOSS_CONFIG.dashSpeedMultiplier * speedScale * frostScale;
      boss.vx = Math.cos(baseAngle) * spd;
      boss.vy = Math.sin(baseAngle) * spd;
    } else if (normOrbit > 1.08) {
      boss.vx = Math.cos(baseAngle) * boss.speed * 1.15 * speedScale * frostScale;
      boss.vy = Math.sin(baseAngle) * boss.speed * 1.15 * speedScale * frostScale;
    } else {
      const tangent = baseAngle + (Math.PI / 2) * boss.orbitDir;
      const radialCorrection = normOrbit < 0.88 ? -0.45 : 0.08;
      const moveAngle = tangent - radialCorrection * boss.orbitDir;
      boss.vx = Math.cos(moveAngle) * boss.speed * 1.65 * frostScale;
      boss.vy = Math.sin(moveAngle) * boss.speed * 1.2 * frostScale;
    }

    boss.x += boss.vx * dt;
    boss.y += boss.vy * dt;

    // Keep boss comfortably inside the 16:9 viewport
    boss.x = Math.max(88, Math.min(WORLD_CONFIG.width - 88, boss.x));
    boss.y = Math.max(94, Math.min(WORLD_CONFIG.height - 96, boss.y));

    // Periodic Shadow Wisp / Dusk Moth summons
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0) {
      boss.summonTimer = BOSS_CONFIG.summonInterval;
      if (this.enemies.length < BOSS_CONFIG.maxActiveEnemiesForSummon) {
        const count = BOSS_CONFIG.summonCount;
        for (let k = 0; k < count; k++) {
          const offsetAngle = (k / count) * Math.PI * 2 + this.rng() * 0.4;
          const sx = boss.x + Math.cos(offsetAngle) * 52;
          const sy = boss.y + Math.sin(offsetAngle) * 44;
          const summonType: EnemyTypeId = k === 0 ? 'fastMoth' : 'basicShadow';
          this.spawnEnemy(summonType, sx, sy);
        }
        this.pendingEvents.push({
          type: 'boss_summon',
          x: boss.x,
          y: boss.y,
          count,
        });
      }
    }
  }

  private applyCircleDamage(damage: number, hitX: number, hitY: number): void {
    // Even during mercy invuln, ALWAYS emit a warded touch event so EVERY monster touch makes sound & spark!
    if (this.circleInvulnTimer > 0) {
      this.pendingEvents.push({
        type: 'circle_hit',
        damage: 0,
        shielded: true,
        warded: true,
        remainingHp: this.hp,
        remainingShield: this.shield,
        x: hitX,
        y: hitY,
      });
      return;
    }

    let remaining = damage;
    let shielded = false;

    if (this.shield > 0) {
      shielded = true;
      const absorbed = Math.min(this.shield, remaining);
      this.shield -= absorbed;
      remaining -= absorbed;
    }

    if (remaining > 0) {
      this.hp = Math.max(0, this.hp - remaining);
      this.circleDamageFlash = CIRCLE_CONFIG.damageFlashDuration;
      this.circleInvulnTimer = CIRCLE_CONFIG.damageInvulnDuration;
      this.timeSinceLastDamage = 0;
      this.sanctuaryRegenAccum = 0;
      this.combo = 0;
      this.comboTimer = 0;

      // Gently nudge nearby crowding enemies back slightly on HP hit
      const cx = WORLD_CONFIG.centerX;
      const cy = WORLD_CONFIG.centerY;
      for (const e of this.enemies) {
        if (e.isBoss) continue;
        const edx = e.x - cx;
        const edy = e.y - cy;
        const edist = Math.hypot(edx, edy);
        if (edist > 0.001 && edist < CIRCLE_CONFIG.damageKnockbackRadius) {
          const push = CIRCLE_CONFIG.damageKnockbackDistance * (1 - e.knockbackResist);
          e.x += (edx / edist) * push;
          e.y += (edy / edist) * push;
        }
      }
    } else {
      this.circleInvulnTimer = 0.25;
    }

    this.pendingEvents.push({
      type: 'circle_hit',
      damage,
      shielded,
      warded: false,
      remainingHp: this.hp,
      remainingShield: this.shield,
      x: hitX,
      y: hitY,
    });

    if (this.hp <= 0) {
      this.screen = 'gameover';
      this.pointerHeld = false;
      this.pendingEvents.push({ type: 'gameover' });
    }
  }

  private updateOrbs(dt: number): void {
    // Glow orbs visibly swoop upward straight to the top-centre orb counter!
    const tx = WORLD_CONFIG.orbTargetX;
    const ty = WORLD_CONFIG.orbTargetY;

    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.age += dt;

      if (orb.age < orb.magnetizeDelay) {
        orb.vx *= Math.pow(0.08, dt);
        orb.vy *= Math.pow(0.08, dt);
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
      } else {
        const dx = tx - orb.x;
        const dy = ty - orb.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= ORB_CONFIG.collectRadius) {
          this.orbCurrency += orb.value;
          this.orbsEarnedTotal += orb.value;
          this.waveOrbsEarned += orb.value;
          if (this.waveOrbsEarned > this.bestWaveOrbs) {
            this.bestWaveOrbs = this.waveOrbsEarned;
          }
          this.pendingEvents.push({
            type: 'orb_collected',
            x: orb.x,
            y: orb.y,
            value: orb.value,
            combo: this.combo,
          });
          this.orbs.splice(i, 1);
          continue;
        }

        const dirX = dx / Math.max(0.001, dist);
        const dirY = dy / Math.max(0.001, dist);
        orb.vx += dirX * ORB_CONFIG.magnetAccel * dt;
        orb.vy += dirY * ORB_CONFIG.magnetAccel * dt;

        const speed = Math.hypot(orb.vx, orb.vy);
        if (speed > ORB_CONFIG.maxMagnetSpeed) {
          orb.vx = (orb.vx / speed) * ORB_CONFIG.maxMagnetSpeed;
          orb.vy = (orb.vy / speed) * ORB_CONFIG.maxMagnetSpeed;
        }

        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
      }
    }
  }

  private updateLightningArcs(dt: number): void {
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      const arc = this.lightningArcs[i];
      arc.life += dt;
      if (arc.life >= arc.maxLife) {
        this.lightningArcs.splice(i, 1);
      }
    }
  }

  private checkWaveCompletion(dt: number): void {
    const remainingToSpawn = this.spawnGroups.reduce(
      (sum, g) => sum + g.remaining,
      0
    );

    if (remainingToSpawn > 0 || this.enemies.length > 0) {
      return;
    }

    if (!this.awaitingWaveEnd) {
      this.awaitingWaveEnd = true;
      this.waveClearDelayTimer = TIMING_CONFIG.waveClearDelay;
      // Magnetize any loose orbs immediately
      for (const orb of this.orbs) {
        orb.magnetizeDelay = 0;
      }
      return;
    }

    this.waveClearDelayTimer -= dt;
    if (this.waveClearDelayTimer > 0) return;

    // Collect remaining orbs immediately
    for (const orb of this.orbs) {
      this.orbCurrency += orb.value;
      this.orbsEarnedTotal += orb.value;
      this.pendingEvents.push({
        type: 'orb_collected',
        x: orb.x,
        y: orb.y,
        value: orb.value,
        combo: this.combo,
      });
    }
    this.orbs = [];

    const currentWave = WAVE_CONFIGS[this.waveIndex];
    this.lastCompletedWave = currentWave.wave;
    const bonus = currentWave.waveClearBonus + (this.activeMutator.bonusWaveOrbs ?? 0);
    this.orbCurrency += bonus;
    this.orbsEarnedTotal += bonus;
    this.waveOrbsEarned += bonus;
    if (this.waveOrbsEarned > this.bestWaveOrbs) {
      this.bestWaveOrbs = this.waveOrbsEarned;
    }
    this.score += SCORE_CONFIG.perWaveClear * currentWave.wave * this.activeMutator.scoreMult;

    const hasUpgrade = this.waveIndex < WAVE_CONFIGS.length - 1;

    this.pendingEvents.push({
      type: 'wave_clear',
      wave: currentWave.wave,
      bonusOrbs: bonus,
      hasUpgrade,
    });

    if (hasUpgrade) {
      this.pointerHeld = false;
      this.screen = 'waveClear';
      this.waveClearTimer = TIMING_CONFIG.waveClearBannerDuration;
    } else {
      this.pointerHeld = false;
      this.screen = 'victory';
      this.pendingEvents.push({ type: 'victory' });
    }
  }
}
