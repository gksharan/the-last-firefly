import type {
  EnemyConfig,
  EnemyTypeId,
  MutatorConfig,
  MutatorId,
  UpgradeConfig,
  UpgradeId,
  WaveConfig,
} from './types';

export const WORLD_CONFIG = {
  width: 1280,
  height: 720,
  centerX: 640,
  centerY: 392,
  orbTargetX: 640,
  orbTargetY: 54,
  circleRadius: 72,
  circlePerspectiveY: 0.72,
  arenaPerspectiveY: 0.56,
  spawnRx: 705,
  spawnRy: 418,
  sideSpeedMult: 1.56,
  fireflyHoverRadius: 11,
  spawnMargin: 56,
  minTapAimDistance: 10,
} as const;

export const CIRCLE_CONFIG = {
  maxHp: 100,
  damageFlashDuration: 0.34,
  damageInvulnDuration: 0.65,
  damageKnockbackRadius: 165,
  damageKnockbackDistance: 58,
  sanctuaryRegenDelay: 6.0,
  sanctuaryRegenInterval: 5.0,
  sanctuaryRegenAmount: 2,
  dangerTelegraphDistance: 108,
} as const;

export const FIREFLY_CONFIG = {
  // Manual click/tap or hold-to-fire cooldown (NO auto-aim or auto-shoot!)
  fireCooldown: 0.25,
  boltDamage: 12,
  boltSpeed: 860,
  boltRadius: 9,
  boltMaxLife: 2.0,
  castAnimDuration: 0.16,
} as const;

export const LIGHT_BURST_CONFIG = {
  radius: 325,
  cooldown: 10.5,
  damage: 120,
  knockbackDistance: 135,
} as const;

export const COMBO_CONFIG = {
  decaySeconds: 3.4,
  tiers: [
    { minCombo: 40, mult: 2.0 },
    { minCombo: 25, mult: 1.5 },
    { minCombo: 10, mult: 1.25 },
  ],
  milestones: [10, 25, 40, 60, 100],
} as const;

export const POWERUP_CONFIG = {
  radius: 20,
  lifeSeconds: 11.0,
  spawnIntervalMin: 11.5,
  spawnIntervalMax: 16.5,
  dropChanceBeetle: 0.35,
  rapidFireDuration: 6.0,
  rapidFireCooldownMult: 0.5,
  frostDuration: 5.0,
  frostSpeedMult: 0.52,
  healAmount: 18,
  novaRadius: 195,
  novaDamage: 95,
} as const;

export const ORB_CONFIG = {
  radius: 7,
  magnetizeDelay: 0.24,
  scatterSpeedMin: 48,
  scatterSpeedMax: 100,
  collectRadius: 34,
  maxMagnetSpeed: 860,
  magnetAccel: 1450,
} as const;

export const MUTATOR_CONFIGS: Record<MutatorId, MutatorConfig> = {
  standard: {
    id: 'standard',
    name: 'Balanced',
    shortDesc: 'Classic rules & steady challenge',
    color: '#ffe082',
    scoreMult: 1.0,
    damageMult: 1.0,
    maxHpDelta: 0,
    orbMult: 1.0,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    fireRateMult: 1.0,
    powerUpIntervalMult: 1.0,
    burstCooldownDelta: 0,
  },
  glassGlow: {
    id: 'glassGlow',
    name: 'Glass Glow',
    shortDesc: '+50% damage, -20 max HP, ×1.3 score',
    color: '#ff9668',
    scoreMult: 1.3,
    damageMult: 1.5,
    maxHpDelta: -20,
    orbMult: 1.1,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    fireRateMult: 1.0,
    powerUpIntervalMult: 1.0,
    burstCooldownDelta: 0,
  },
  goldenTide: {
    id: 'goldenTide',
    name: 'Golden Tide',
    shortDesc: '2× orbs, enemies +20% faster, ×1.25 score',
    color: '#ffd95e',
    scoreMult: 1.25,
    damageMult: 1.0,
    maxHpDelta: 0,
    orbMult: 2.0,
    enemySpeedMult: 1.2,
    enemyHpMult: 1.0,
    fireRateMult: 1.0,
    powerUpIntervalMult: 1.0,
    burstCooldownDelta: 0,
  },
  wildSurge: {
    id: 'wildSurge',
    name: 'Wild Surge',
    shortDesc: '2× Power Runes, +3s Burst cooldown',
    color: '#7ceeff',
    scoreMult: 1.2,
    damageMult: 1.0,
    maxHpDelta: 0,
    orbMult: 1.0,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    fireRateMult: 1.0,
    powerUpIntervalMult: 0.5,
    burstCooldownDelta: 3.0,
  },
  swiftWings: {
    id: 'swiftWings',
    name: 'Swift Wings',
    shortDesc: '+25% fire rate, enemies +15% HP, ×1.2 score',
    color: '#b694ff',
    scoreMult: 1.2,
    damageMult: 1.0,
    maxHpDelta: 0,
    orbMult: 1.0,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.15,
    fireRateMult: 0.78,
    powerUpIntervalMult: 1.0,
    burstCooldownDelta: 0,
  },
  noBurst: {
    id: 'noBurst',
    name: 'Pure Aim',
    shortDesc: 'No Light Burst, +14 orbs/wave, ×1.6 score',
    color: '#ff64c4',
    scoreMult: 1.6,
    damageMult: 1.0,
    maxHpDelta: 0,
    orbMult: 1.15,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    fireRateMult: 1.0,
    powerUpIntervalMult: 0.85,
    burstCooldownDelta: 0,
    disableBurst: true,
    bonusWaveOrbs: 14,
  },
};

export const SCORE_CONFIG = {
  perEnemy: {
    basicShadow: 100,
    fastMoth: 140,
    heavyBeetle: 320,
    shadowOwl: 2500,
  } as Record<EnemyTypeId, number>,
  perWaveClear: 500,
  rankThresholds: {
    S: 55000,
    A: 36000,
    B: 20000,
  },
} as const;

export const ENEMY_CONFIGS: Record<EnemyTypeId, EnemyConfig> = {
  basicShadow: {
    id: 'basicShadow',
    name: 'Shadow Wisp',
    maxHp: 20,
    speed: 54,
    radius: 18,
    contactDamage: 7,
    orbDrop: 2,
    swayAmp: 0.22,
    swayFreq: 2.8,
    knockbackResist: 0,
  },
  fastMoth: {
    id: 'fastMoth',
    name: 'Dusk Moth',
    maxHp: 13,
    speed: 90,
    radius: 15,
    contactDamage: 6,
    orbDrop: 3,
    swayAmp: 0.56,
    swayFreq: 5.8,
    knockbackResist: 0,
  },
  heavyBeetle: {
    id: 'heavyBeetle',
    name: 'Gloom Beetle',
    maxHp: 64,
    speed: 34,
    radius: 25,
    contactDamage: 14,
    orbDrop: 7,
    swayAmp: 0.08,
    swayFreq: 1.7,
    knockbackResist: 0.62,
  },
  shadowOwl: {
    id: 'shadowOwl',
    name: 'The Shadow Owl',
    maxHp: 520,
    speed: 40,
    radius: 46,
    contactDamage: 16,
    orbDrop: 40,
    swayAmp: 0.16,
    swayFreq: 1.4,
    knockbackResist: 0.88,
    isBoss: true,
  },
};

export const BOSS_CONFIG = {
  orbitRx: 360,
  orbitRy: 205,
  summonInterval: 5.5,
  summonCount: 3,
  maxActiveEnemiesForSummon: 16,
  dashCooldown: 7.5,
  dashTelegraphDuration: 0.72,
  dashSpeedMultiplier: 2.2,
  dashDuration: 1.1,
} as const;

/**
 * 8 escalating waves.
 * Wave 1: simple Shadow Wisps only.
 * Wave 2+: introduces Dusk Moths, Gloom Beetles, increasing counts & mixes.
 * Wave 8: The Shadow Owl boss + escorts.
 */
export const WAVE_CONFIGS: WaveConfig[] = [
  {
    wave: 1,
    title: 'Dusk Stirs',
    spawns: [
      { type: 'basicShadow', count: 14, interval: 1.05, delay: 0.65 },
    ],
    waveClearBonus: 14,
  },
  {
    wave: 2,
    title: 'Fluttering Dark',
    spawns: [
      { type: 'basicShadow', count: 12, interval: 0.92, delay: 0.55 },
      { type: 'fastMoth', count: 8, interval: 1.18, delay: 1.8 },
    ],
    waveClearBonus: 18,
  },
  {
    wave: 3,
    title: 'Armored Hollow',
    spawns: [
      { type: 'basicShadow', count: 14, interval: 0.85, delay: 0.5 },
      { type: 'fastMoth', count: 10, interval: 1.02, delay: 1.4 },
      { type: 'heavyBeetle', count: 3, interval: 3.6, delay: 2.4 },
    ],
    waveClearBonus: 22,
  },
  {
    wave: 4,
    title: 'Gathering Swarm',
    spawns: [
      { type: 'basicShadow', count: 18, interval: 0.78, delay: 0.45 },
      { type: 'fastMoth', count: 14, interval: 0.88, delay: 1.1 },
      { type: 'heavyBeetle', count: 5, interval: 3.1, delay: 2.0 },
    ],
    waveClearBonus: 26,
  },
  {
    wave: 5,
    title: 'Midnight Tide',
    spawns: [
      { type: 'basicShadow', count: 22, interval: 0.7, delay: 0.4 },
      { type: 'fastMoth', count: 18, interval: 0.76, delay: 0.9 },
      { type: 'heavyBeetle', count: 7, interval: 2.75, delay: 1.7 },
    ],
    waveClearBonus: 32,
  },
  {
    wave: 6,
    title: 'Eclipse Surge',
    spawns: [
      { type: 'basicShadow', count: 26, interval: 0.62, delay: 0.35 },
      { type: 'fastMoth', count: 22, interval: 0.68, delay: 0.75 },
      { type: 'heavyBeetle', count: 9, interval: 2.45, delay: 1.5 },
    ],
    waveClearBonus: 38,
  },
  {
    wave: 7,
    title: 'Last Stand',
    spawns: [
      { type: 'basicShadow', count: 30, interval: 0.56, delay: 0.3 },
      { type: 'fastMoth', count: 26, interval: 0.6, delay: 0.65 },
      { type: 'heavyBeetle', count: 12, interval: 2.2, delay: 1.2 },
    ],
    waveClearBonus: 48,
  },
  {
    wave: 8,
    title: 'The Shadow Owl',
    isBossWave: true,
    spawns: [
      { type: 'shadowOwl', count: 1, interval: 1, delay: 1.1 },
      { type: 'basicShadow', count: 14, interval: 1.7, delay: 2.2 },
      { type: 'fastMoth', count: 12, interval: 2.1, delay: 3.4 },
      { type: 'heavyBeetle', count: 4, interval: 5.5, delay: 5.5 },
    ],
    waveClearBonus: 80,
  },
];

export const UPGRADE_TUNING = {
  fireRate: {
    cooldownMultiplierPerLevel: 0.84,
    minCooldown: 0.11,
  },
  twinBolt: {
    spreadRad: 0.18,
    damageRatio: 0.72,
    everyNthShotBase: 3,
  },
  damage: {
    bonusPerLevel: 5,
  },
  wideBurst: {
    radiusBonusPerLevel: 42,
    cooldownReductionPerLevel: 1.8,
    damageBonusPerLevel: 45,
  },
  chainLightning: {
    range: 148,
    baseDamageRatio: 0.5,
    damageRatioPerExtraLevel: 0.12,
    baseTargets: 1,
    arcLife: 0.24,
  },
  stormArc: {
    extraTargetsPerLevel: 1,
    extraDamageRatioPerLevel: 0.15,
  },
  burningLight: {
    baseDps: 8,
    dpsPerExtraLevel: 5,
    duration: 2.8,
    tickInterval: 0.48,
  },
  emberBloom: {
    radius: 78,
    damageBase: 18,
    damagePerExtraLevel: 12,
  },
  shield: {
    shieldPerLevel: 28,
    healPerLevel: 18,
  },
  aegisWard: {
    shieldBonusPerLevel: 35,
    waveHealBonusPerLevel: 20,
  },
  criticalHits: {
    chancePerLevel: 0.16,
    baseMultiplier: 2.0,
  },
  superCrit: {
    multiplierBonusPerLevel: 0.45,
  },
} as const;

// Radial skill tree layout: 6 inner core nodes + 6 outer evolution nodes
// Angles start at top (-90°) going clockwise every 60°
function radial(deg: number, r: number): { nodeX: number; nodeY: number } {
  const rad = (deg * Math.PI) / 180;
  return {
    nodeX: Number((Math.cos(rad) * r).toFixed(3)),
    nodeY: Number((Math.sin(rad) * r).toFixed(3)),
  };
}

export const UPGRADE_CONFIGS: UpgradeConfig[] = [
  // Branch 1 (Top): Chain Lightning -> Storm Arc
  {
    id: 'chainLightning',
    name: 'Spark',
    shortDesc: 'Bolts arc to nearby shadows',
    detailLine: (lv) => {
      const cur = lv === 0 ? 0 : Math.round((UPGRADE_TUNING.chainLightning.baseDamageRatio + (lv - 1) * UPGRADE_TUNING.chainLightning.damageRatioPerExtraLevel) * 100);
      const next = Math.round((UPGRADE_TUNING.chainLightning.baseDamageRatio + lv * UPGRADE_TUNING.chainLightning.damageRatioPerExtraLevel) * 100);
      return `Arc damage ${cur}% → ${next}%`;
    },
    baseCost: 12,
    costStep: 10,
    maxLevel: 3,
    color: '#5fe4ff',
    tier: 1,
    ...radial(-90, 0.48),
  },
  {
    id: 'stormArc',
    name: 'Storm Chain',
    shortDesc: 'Chain hits extra enemies',
    detailLine: (lv) =>
      `Jumps ${lv + 1} → ${lv + 2} shadows (+15% arc dmg)`,
    baseCost: 22,
    costStep: 14,
    maxLevel: 2,
    requires: 'chainLightning',
    color: '#2dc8f0',
    tier: 2,
    ...radial(-90, 0.85),
  },

  // Branch 2 (Top-Right): Damage -> Wide Burst
  {
    id: 'damage',
    name: 'Star Bolt',
    shortDesc: 'Stronger light bolts',
    detailLine: (lv) => {
      const cur = FIREFLY_CONFIG.boltDamage + lv * UPGRADE_TUNING.damage.bonusPerLevel;
      return `Bolt damage ${cur} → ${cur + UPGRADE_TUNING.damage.bonusPerLevel}`;
    },
    baseCost: 10,
    costStep: 9,
    maxLevel: 4,
    color: '#ff8ad6',
    tier: 1,
    ...radial(-30, 0.48),
  },
  {
    id: 'wideBurst',
    name: 'Nova Pulse',
    shortDesc: 'Bigger Light Burst, faster recharge',
    detailLine: (lv) => {
      const curCd = LIGHT_BURST_CONFIG.cooldown - lv * UPGRADE_TUNING.wideBurst.cooldownReductionPerLevel;
      const nextCd = Math.max(4.5, curCd - UPGRADE_TUNING.wideBurst.cooldownReductionPerLevel);
      return `Cooldown ${curCd.toFixed(1)}s → ${nextCd.toFixed(1)}s, +${UPGRADE_TUNING.wideBurst.radiusBonusPerLevel} radius`;
    },
    baseCost: 20,
    costStep: 14,
    maxLevel: 2,
    requires: 'damage',
    color: '#ff64c4',
    tier: 2,
    ...radial(-30, 0.85),
  },

  // Branch 3 (Bottom-Right): Critical Hits -> Super Crit
  {
    id: 'criticalHits',
    name: 'Critical',
    shortDesc: 'Chance for 2× golden bolts',
    detailLine: (lv) =>
      `Crit chance ${lv * 16}% → ${(lv + 1) * 16}%`,
    baseCost: 12,
    costStep: 10,
    maxLevel: 3,
    color: '#ffd95e',
    tier: 1,
    ...radial(30, 0.48),
  },
  {
    id: 'superCrit',
    name: 'Super Crit',
    shortDesc: 'Raises crit multiplier',
    detailLine: (lv) => {
      const cur = UPGRADE_TUNING.criticalHits.baseMultiplier + lv * UPGRADE_TUNING.superCrit.multiplierBonusPerLevel;
      const next = cur + UPGRADE_TUNING.superCrit.multiplierBonusPerLevel;
      return `Crit damage ×${cur.toFixed(2)} → ×${next.toFixed(2)}`;
    },
    baseCost: 22,
    costStep: 16,
    maxLevel: 2,
    requires: 'criticalHits',
    color: '#ffbe2e',
    tier: 2,
    ...radial(30, 0.85),
  },

  // Branch 4 (Bottom): Fire Rate -> Twin Bolt
  {
    id: 'fireRate',
    name: 'Fire Rate',
    shortDesc: 'Faster click & hold firing',
    detailLine: (lv) => {
      const cur = Number((1 / Math.max(0.11, FIREFLY_CONFIG.fireCooldown * Math.pow(UPGRADE_TUNING.fireRate.cooldownMultiplierPerLevel, lv))).toFixed(1));
      const next = Number((1 / Math.max(0.11, FIREFLY_CONFIG.fireCooldown * Math.pow(UPGRADE_TUNING.fireRate.cooldownMultiplierPerLevel, lv + 1))).toFixed(1));
      return `${cur}/s → ${next}/s shots`;
    },
    baseCost: 10,
    costStep: 9,
    maxLevel: 4,
    color: '#ffea80',
    tier: 1,
    ...radial(90, 0.48),
  },
  {
    id: 'twinBolt',
    name: 'Twin Spark',
    shortDesc: 'Periodic split light shots',
    detailLine: (lv) =>
      lv === 0 ? 'Off → Extra bolt every 3rd shot' : 'Every 3rd → Every 2nd shot',
    baseCost: 20,
    costStep: 15,
    maxLevel: 2,
    requires: 'fireRate',
    color: '#ffd447',
    tier: 2,
    ...radial(90, 0.85),
  },

  // Branch 5 (Bottom-Left): Burning Light -> Ember Bloom
  {
    id: 'burningLight',
    name: 'Burning Light',
    shortDesc: 'Ignites shadows over time',
    detailLine: (lv) => {
      const cur = lv === 0 ? 0 : UPGRADE_TUNING.burningLight.baseDps + (lv - 1) * UPGRADE_TUNING.burningLight.dpsPerExtraLevel;
      const next = UPGRADE_TUNING.burningLight.baseDps + lv * UPGRADE_TUNING.burningLight.dpsPerExtraLevel;
      return `Burn DPS ${cur} → ${next} for ${UPGRADE_TUNING.burningLight.duration}s`;
    },
    baseCost: 12,
    costStep: 10,
    maxLevel: 3,
    color: '#ff9642',
    tier: 1,
    ...radial(150, 0.48),
  },
  {
    id: 'emberBloom',
    name: 'Ember Bloom',
    shortDesc: 'Burning foes explode on defeat',
    detailLine: (lv) => {
      const cur = lv === 0 ? 0 : UPGRADE_TUNING.emberBloom.damageBase + (lv - 1) * UPGRADE_TUNING.emberBloom.damagePerExtraLevel;
      const next = UPGRADE_TUNING.emberBloom.damageBase + lv * UPGRADE_TUNING.emberBloom.damagePerExtraLevel;
      return `Explosion ${cur} → ${next} splash dmg`;
    },
    baseCost: 22,
    costStep: 14,
    maxLevel: 2,
    requires: 'burningLight',
    color: '#ff6f28',
    tier: 2,
    ...radial(150, 0.85),
  },

  // Branch 6 (Top-Left): Shield -> Aegis Ward
  {
    id: 'shield',
    name: 'Shield',
    shortDesc: 'Adds barrier & heals circle',
    detailLine: (lv) => {
      const cur = lv * UPGRADE_TUNING.shield.shieldPerLevel;
      const next = cur + UPGRADE_TUNING.shield.shieldPerLevel;
      return `Shield ${cur} → ${next} (+${UPGRADE_TUNING.shield.healPerLevel} HP)`;
    },
    baseCost: 10,
    costStep: 9,
    maxLevel: 3,
    color: '#6df0a8',
    tier: 1,
    ...radial(-150, 0.48),
  },
  {
    id: 'aegisWard',
    name: 'Aegis Ward',
    shortDesc: 'Stronger barrier & wave mend',
    detailLine: (lv) => {
      const cur = lv * UPGRADE_TUNING.aegisWard.waveHealBonusPerLevel;
      const next = cur + UPGRADE_TUNING.aegisWard.waveHealBonusPerLevel;
      return `Wave heal ${cur} → ${next}, +${UPGRADE_TUNING.aegisWard.shieldBonusPerLevel} shield`;
    },
    baseCost: 20,
    costStep: 14,
    maxLevel: 2,
    requires: 'shield',
    color: '#38d988',
    tier: 2,
    ...radial(-150, 0.85),
  },
];

export const UPGRADE_ORDER: UpgradeId[] = UPGRADE_CONFIGS.map((u) => u.id);

export const TIMING_CONFIG = {
  waveBannerDuration: 2.3,
  waveClearBannerDuration: 1.65,
  waveClearDelay: 0.55,
} as const;

export function getUpgradeCost(config: UpgradeConfig, currentLevel: number): number {
  return config.baseCost + currentLevel * config.costStep;
}
