export type ScreenState =
  | 'start'
  | 'playing'
  | 'paused'
  | 'waveClear'
  | 'upgrade'
  | 'victory'
  | 'gameover';

export type EnemyTypeId =
  | 'basicShadow'
  | 'fastMoth'
  | 'heavyBeetle'
  | 'shadowOwl';

export type UpgradeId =
  | 'fireRate'
  | 'twinBolt'
  | 'damage'
  | 'wideBurst'
  | 'chainLightning'
  | 'stormArc'
  | 'burningLight'
  | 'emberBloom'
  | 'shield'
  | 'aegisWard'
  | 'criticalHits'
  | 'superCrit';

export interface EnemyConfig {
  id: EnemyTypeId;
  name: string;
  maxHp: number;
  speed: number;
  radius: number;
  contactDamage: number;
  orbDrop: number;
  swayAmp: number;
  swayFreq: number;
  knockbackResist: number;
  isBoss?: boolean;
}

export interface WaveSpawnGroup {
  type: EnemyTypeId;
  count: number;
  interval: number;
  delay: number;
}

export interface WaveConfig {
  wave: number;
  title: string;
  spawns: WaveSpawnGroup[];
  waveClearBonus: number;
  isBossWave?: boolean;
}

export interface UpgradeConfig {
  id: UpgradeId;
  name: string;
  shortDesc: string;
  detailLine: (level: number) => string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  requires?: UpgradeId;
  color: string;
  // Normalized radial skill tree coordinates (-1..1 around center emblem)
  nodeX: number;
  nodeY: number;
  tier: 1 | 2;
}

export type PowerUpKind = 'rapidFire' | 'frost' | 'nova' | 'heal';

export type MutatorId =
  | 'standard'
  | 'glassGlow'
  | 'goldenTide'
  | 'wildSurge'
  | 'swiftWings'
  | 'noBurst';

export interface MutatorConfig {
  id: MutatorId;
  name: string;
  shortDesc: string;
  color: string;
  scoreMult: number;
  damageMult: number;
  maxHpDelta: number;
  orbMult: number;
  enemySpeedMult: number;
  enemyHpMult: number;
  fireRateMult: number;
  powerUpIntervalMult: number;
  burstCooldownDelta: number;
  disableBurst?: boolean;
  bonusWaveOrbs?: number;
}

export interface RunHighlight {
  label: string;
  value: string;
}

export type ScoreRank = 'S' | 'A' | 'B' | 'C';

export interface PowerUpEntity {
  id: number;
  kind: PowerUpKind;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  bobPhase: number;
}

export interface EnemyEntity {
  id: number;
  type: EnemyTypeId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  contactDamage: number;
  orbDrop: number;
  swayAmp: number;
  swayFreq: number;
  knockbackResist: number;
  isBoss: boolean;
  angle: number;
  wobblePhase: number;
  hitFlash: number;
  burnTimer: number;
  burnDps: number;
  burnTickAccum: number;
  summonTimer: number;
  orbitDir: number;
  dashTimer: number;
  dashTelegraph: boolean;
  dangerTelegraph: boolean;
}

export interface BoltEntity {
  id: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  isCrit: boolean;
  isBonusShot: boolean;
  life: number;
  maxLife: number;
}

export interface OrbEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  radius: number;
  age: number;
  magnetizeDelay: number;
}

export interface LightningArc {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  life: number;
  maxLife: number;
}

export type GameEvent =
  | { type: 'wave_start'; wave: number; totalWaves: number; title: string; isBossWave: boolean }
  | { type: 'wave_clear'; wave: number; bonusOrbs: number; hasUpgrade: boolean }
  | { type: 'boss_spawn'; x: number; y: number; name: string }
  | { type: 'boss_summon'; x: number; y: number; count: number }
  | { type: 'bolt_fired'; x: number; y: number; isCrit: boolean; isTwin: boolean }
  | { type: 'tap_ripple'; x: number; y: number }
  | {
      type: 'enemy_hit';
      x: number;
      y: number;
      damage: number;
      isCrit: boolean;
      isBurn: boolean;
      isChain: boolean;
      isEmber: boolean;
      combo: number;
    }
  | {
      type: 'enemy_defeated';
      x: number;
      y: number;
      enemyType: EnemyTypeId;
      fromBurst: boolean;
      isBoss: boolean;
    }
  | {
      type: 'ember_bloom';
      x: number;
      y: number;
      radius: number;
      shatter: boolean;
    }
  | {
      type: 'chain_lightning';
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      isCrit: boolean;
    }
  | { type: 'sanctuary_heal'; x: number; y: number; amount: number }
  | { type: 'mutator_selected'; id: MutatorId; name: string }
  | { type: 'light_burst'; x: number; y: number; radius: number; cleared: number }
  | { type: 'orb_collected'; x: number; y: number; value: number; combo: number }
  | { type: 'powerup_spawned'; x: number; y: number; kind: PowerUpKind }
  | { type: 'powerup_triggered'; x: number; y: number; kind: PowerUpKind }
  | { type: 'combo_milestone'; combo: number; multiplier: number }
  | {
      type: 'circle_hit';
      damage: number;
      shielded: boolean;
      warded: boolean;
      remainingHp: number;
      remainingShield: number;
      x: number;
      y: number;
    }
  | { type: 'upgrade_purchased'; upgradeId: UpgradeId; level: number; cost: number }
  | { type: 'victory' }
  | { type: 'gameover' };

export interface UpgradeSnapshot {
  id: UpgradeId;
  name: string;
  shortDesc: string;
  detailText: string;
  level: number;
  maxLevel: number;
  cost: number;
  unlocked: boolean;
  canAfford: boolean;
  isMaxed: boolean;
  requires?: UpgradeId;
  color: string;
  nodeX: number;
  nodeY: number;
  tier: 1 | 2;
}

export interface BossSnapshot {
  name: string;
  hp: number;
  maxHp: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  wave: number;
  totalWaves: number;
  waveTitle: string;
  enemiesAlive: number;
  enemiesRemainingToSpawn: number;
  enemiesDefeatedTotal: number;
  enemiesDefeatedWave: number;
  waveTotalEnemies: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  orbs: number;
  orbsEarnedTotal: number;
  combo: number;
  maxCombo: number;
  orbMultiplier: number;
  score: number;
  rank: ScoreRank;
  rapidFireTimer: number;
  rapidFireDuration: number;
  frostTimer: number;
  frostDuration: number;
  activeMutator: MutatorConfig;
  mutatorChoices: MutatorConfig[];
  mutatorChosen: boolean;
  difficultyState: 'boost' | 'steady' | 'intense';
  burstDisabled: boolean;
  burstCooldownRemaining: number;
  burstCooldownTotal: number;
  burstReady: boolean;
  timeSurvived: number;
  waveBannerTimer: number;
  waveClearTimer: number;
  boss: BossSnapshot | null;
  upgrades: UpgradeSnapshot[];
  lastCompletedWave: number;
  highlights: RunHighlight[];
}
