import Phaser from 'phaser';
import { WORLD_CONFIG } from '../game/config';
import { GameSimulation } from '../game/simulation';
import type { EnemyEntity, GameEvent, GameSnapshot } from '../game/types';
import { SoundEngine } from '../audio/SoundEngine';
import { TEX, generateTextures } from './textures';

interface SoftParticle {
  active: boolean;
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  startAlpha: number;
}

const PARTICLE_POOL_SIZE = 220;

interface AmbientMote {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  driftSpeed: number;
  phase: number;
  ampX: number;
  alpha: number;
}

interface EnemyVisual {
  container: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Image;
  wingL?: Phaser.GameObjects.Image;
  wingR?: Phaser.GameObjects.Image;
  hpBar?: Phaser.GameObjects.Graphics;
}

export interface GameSceneCallbacks {
  onSnapshot: (snapshot: GameSnapshot) => void;
  onUnlockAudio: () => void;
}

export class GameScene extends Phaser.Scene {
  private readonly sim: GameSimulation;
  private readonly soundEngine: SoundEngine;
  private readonly callbacks: GameSceneCallbacks;

  private sacredSigil!: Phaser.GameObjects.Image;
  private circleGlow!: Phaser.GameObjects.Image;
  private circleRing!: Phaser.GameObjects.Image;
  private shieldArc!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private damageFlashOverlay!: Phaser.GameObjects.Graphics;

  private wingLeft!: Phaser.GameObjects.Image;
  private wingRight!: Phaser.GameObjects.Image;
  private fireflyBody!: Phaser.GameObjects.Image;

  private enemyVisuals = new Map<number, EnemyVisual>();
  private boltSprites = new Map<number, Phaser.GameObjects.Image>();
  private orbSprites = new Map<number, Phaser.GameObjects.Image>();
  private powerUpSprites = new Map<number, Phaser.GameObjects.Image>();
  private aimReticle!: Phaser.GameObjects.Image;
  private frostOverlay!: Phaser.GameObjects.Graphics;
  private milestoneFlashAlpha = 0;

  private particlePool: SoftParticle[] = [];
  private poolCursor = 0;
  private ambientMotes: AmbientMote[] = [];
  private snapshotAccum = 0;
  private fireflyTrailAccum = 0;
  private trauma = 0;
  private shakeClock = 0;
  private hitStopUntilMs = 0;
  private reduceMotion = false;
  private baseCamX = 0;
  private baseCamY = 0;

  public setReduceMotion(enabled: boolean): void {
    this.reduceMotion = enabled;
    if (enabled) {
      this.trauma = 0;
      this.milestoneFlashAlpha = 0;
      this.cameras?.main?.setScroll(this.baseCamX, this.baseCamY);
    }
  }

  constructor(
    sim: GameSimulation,
    soundEngine: SoundEngine,
    callbacks: GameSceneCallbacks
  ) {
    super('GameScene');
    this.sim = sim;
    this.soundEngine = soundEngine;
    this.callbacks = callbacks;
  }

  public create(): void {
    generateTextures(this);

    const { centerX, centerY } = WORLD_CONFIG;

    this.add.image(WORLD_CONFIG.width / 2, WORLD_CONFIG.height / 2, TEX.FOREST_BG).setOrigin(0.5);

    // Perspective-squashed sacred star sigil lying flat on the wide forest floor
    const sigilPlane = this.add.container(centerX, centerY);
    sigilPlane.setScale(1, WORLD_CONFIG.arenaPerspectiveY);
    this.sacredSigil = this.add
      .image(0, 0, TEX.SACRED_SIGIL)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.75);
    sigilPlane.add(this.sacredSigil);

    this.createAmbientMotes();

    // Perspective guardian circle plane (slightly taller than outer floor for clear readability)
    const circlePlane = this.add.container(centerX, centerY);
    circlePlane.setScale(1, WORLD_CONFIG.circlePerspectiveY);
    this.circleGlow = this.add
      .image(0, 0, TEX.CIRCLE_GLOW)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.85);
    this.circleRing = this.add.image(0, 0, TEX.CIRCLE_RING);
    this.shieldArc = this.add.graphics();
    circlePlane.add([this.circleGlow, this.circleRing, this.shieldArc]);

    // Firefly hero assembly
    this.wingLeft = this.add
      .image(centerX, centerY, TEX.FIREFLY_WING)
      .setOrigin(0.15, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.wingRight = this.add
      .image(centerX, centerY, TEX.FIREFLY_WING)
      .setOrigin(0.15, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.fireflyBody = this.add.image(centerX, centerY, TEX.FIREFLY_BODY);

    this.fxGraphics = this.add.graphics();
    this.frostOverlay = this.add.graphics();
    this.damageFlashOverlay = this.add.graphics();
    this.aimReticle = this.add
      .image(centerX, centerY - 120, TEX.AIM_RETICLE)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setDepth(50);

    this.createParticlePool();

    this.baseCamX = this.cameras.main.scrollX;
    this.baseCamY = this.cameras.main.scrollY;

    // STRICT manual click/tap & hold-to-fire input (NO auto-aim / auto-shoot!)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.callbacks.onUnlockAudio();
      this.sim.setPointerDown(pointer.worldX, pointer.worldY);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.sim.updatePointerAim(pointer.worldX, pointer.worldY);
      this.aimReticle.setPosition(pointer.worldX, pointer.worldY);
    });

    this.input.on('pointerup', () => {
      this.sim.setPointerUp();
    });

    this.input.on('pointerupoutside', () => {
      this.sim.setPointerUp();
    });

    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (this.sim.screen !== 'playing') return;
      event.preventDefault();
      this.callbacks.onUnlockAudio();
      this.sim.triggerLightBurst();
    });

    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.sim.screen === 'playing' || this.sim.screen === 'paused') {
        this.callbacks.onUnlockAudio();
        this.soundEngine.playButtonClick();
        this.sim.togglePause();
        this.callbacks.onSnapshot(this.sim.getSnapshot());
      }
    });

    this.input.keyboard?.on('keydown-P', () => {
      if (this.sim.screen === 'playing' || this.sim.screen === 'paused') {
        this.callbacks.onUnlockAudio();
        this.soundEngine.playButtonClick();
        this.sim.togglePause();
        this.callbacks.onSnapshot(this.sim.getSnapshot());
      }
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.callbacks.onUnlockAudio();
      if (this.sim.screen === 'upgrade') {
        this.soundEngine.playButtonClick();
        this.sim.continueFromUpgrade();
        this.callbacks.onSnapshot(this.sim.getSnapshot());
      } else if (this.sim.screen === 'start' || this.sim.screen === 'victory' || this.sim.screen === 'gameover') {
        this.soundEngine.playButtonClick();
        this.sim.startNewGame();
        this.callbacks.onSnapshot(this.sim.getSnapshot());
      }
    });

    this.callbacks.onSnapshot(this.sim.getSnapshot());
  }

  public override update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);

    // Real-time shake decay runs even during micro hit-stop!
    this.syncCameraShake(dt);

    // One-owner real-time micro hit-stop on crits/beetle/boss defeats
    if (!this.reduceMotion && this.hitStopUntilMs > 0) {
      if (performance.now() < this.hitStopUntilMs) {
        return;
      }
      this.hitStopUntilMs = 0;
    }

    this.sim.step(dt);
    const events = this.sim.drainEvents();
    for (const ev of events) {
      this.handleEvent(ev);
    }

    this.syncAmbientMotes(dt);
    this.syncCircleVisuals();
    this.syncFireflyVisuals(dt);
    this.syncEntities();
    this.syncLightningArcs();
    this.syncParticles(dt);

    this.snapshotAccum += dt;
    if (this.snapshotAccum >= 0.055 || events.length > 0) {
      this.snapshotAccum = 0;
      const snap = this.sim.getSnapshot();
      this.soundEngine.updateMusicState(
        snap.wave,
        snap.combo,
        snap.hp / Math.max(1, snap.maxHp),
        Boolean(snap.boss)
      );
      this.callbacks.onSnapshot(snap);
    }
  }

  public forceSyncSnapshot(): void {
    this.callbacks.onSnapshot(this.sim.getSnapshot());
  }

  private createAmbientMotes(): void {
    const count = 32;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * WORLD_CONFIG.width;
      const y = Math.random() * WORLD_CONFIG.height;
      const tint = i % 4 === 0 ? 0xaad8ff : i % 3 === 0 ? 0xffc7ea : 0xffe896;
      const sprite = this.add
        .image(x, y, TEX.PARTICLE_SOFT)
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.16 + Math.random() * 0.28);
      const alpha = 0.14 + Math.random() * 0.34;
      sprite.setAlpha(alpha);
      this.ambientMotes.push({
        sprite,
        baseX: x,
        baseY: y,
        driftSpeed: 9 + Math.random() * 15,
        phase: Math.random() * Math.PI * 2,
        ampX: 12 + Math.random() * 24,
        alpha,
      });
    }
  }

  private syncAmbientMotes(dt: number): void {
    const t = this.sim.visualTime;
    for (const mote of this.ambientMotes) {
      mote.baseY -= mote.driftSpeed * dt;
      if (mote.baseY < -20) {
        mote.baseY = WORLD_CONFIG.height + 20;
        mote.baseX = Math.random() * WORLD_CONFIG.width;
      }
      const x = mote.baseX + Math.sin(t * 0.72 + mote.phase) * mote.ampX;
      const twinkle = 0.58 + 0.42 * Math.sin(t * 2.3 + mote.phase);
      mote.sprite.setPosition(x, mote.baseY);
      mote.sprite.setAlpha(mote.alpha * twinkle);
    }
  }

  private syncCircleVisuals(): void {
    const t = this.sim.visualTime;
    const hpRatio = Math.max(0, this.sim.hp / Math.max(1, this.sim.maxHp));
    const pulse = 1 + Math.sin(t * 2.4) * 0.045;

    this.sacredSigil.setRotation(t * 0.05);
    this.sacredSigil.setAlpha(0.56 + Math.sin(t * 1.4) * 0.14);

    const healthGlow = 0.46 + hpRatio * 0.5;
    this.circleGlow.setScale((0.94 + hpRatio * 0.16) * pulse);
    this.circleGlow.setAlpha(healthGlow + Math.sin(t * 1.9) * 0.06);

    this.circleRing.setScale(1 + Math.sin(t * 2.0) * 0.012);
    this.circleRing.setRotation(-t * 0.09);

    if (this.sim.circleDamageFlash > 0) {
      this.circleRing.setTint(0xff9b85);
      this.circleGlow.setTint(0xff745c);
    } else if (this.sim.circleInvulnTimer > 0 && Math.floor(t * 14) % 2 === 0) {
      this.circleRing.setTint(0xfff5d4);
      this.circleGlow.setTint(0xffe694);
    } else {
      this.circleRing.clearTint();
      this.circleGlow.clearTint();
    }

    const { circleRadius } = WORLD_CONFIG;
    this.shieldArc.clear();

    this.shieldArc.lineStyle(4, 0x203552, 0.45);
    this.shieldArc.beginPath();
    this.shieldArc.arc(0, 0, circleRadius + 9, 0, Math.PI * 2);
    this.shieldArc.strokePath();

    if (hpRatio > 0) {
      const hpColor = hpRatio > 0.35 ? 0xffd968 : 0xff7b5c;
      this.shieldArc.lineStyle(4, hpColor, 0.88);
      this.shieldArc.beginPath();
      this.shieldArc.arc(
        0,
        0,
        circleRadius + 9,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * hpRatio
      );
      this.shieldArc.strokePath();
    }

    if (this.sim.shield > 0 && this.sim.maxShield > 0) {
      const shieldRatio = Math.max(0, this.sim.shield / this.sim.maxShield);
      this.shieldArc.lineStyle(3.5, 0x6df0a8, 0.84 + Math.sin(t * 4) * 0.12);
      this.shieldArc.beginPath();
      this.shieldArc.arc(
        0,
        0,
        circleRadius + 16,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * shieldRatio
      );
      this.shieldArc.strokePath();
    }

    this.damageFlashOverlay.clear();
    if (this.sim.circleDamageFlash > 0) {
      const alpha = (this.sim.circleDamageFlash / 0.34) * 0.28;
      this.damageFlashOverlay.fillStyle(0xff4d4d, alpha);
      this.damageFlashOverlay.fillRect(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    }

    // Subtle icy shimmer while Frost Rune is active + golden flash on combo milestone
    this.frostOverlay.clear();
    if (this.sim.frostTimer > 0) {
      const frostAlpha = Math.min(0.14, this.sim.frostTimer * 0.04);
      this.frostOverlay.fillStyle(0x7cd4ff, frostAlpha);
      this.frostOverlay.fillRect(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    }
    if (this.milestoneFlashAlpha > 0) {
      this.milestoneFlashAlpha = Math.max(0, this.milestoneFlashAlpha - 0.028);
      this.frostOverlay.fillStyle(0xffe885, this.milestoneFlashAlpha);
      this.frostOverlay.fillRect(0, 0, WORLD_CONFIG.width, WORLD_CONFIG.height);
    }

    // Show subtle glowing aim reticle during active gameplay
    if (this.sim.screen === 'playing') {
      this.aimReticle.setAlpha(0.72);
      this.aimReticle.setRotation(t * 1.1);
      if (this.sim.rapidFireTimer > 0) {
        this.aimReticle.setTint(0x7ceeff).setScale(1.12);
      } else {
        this.aimReticle.clearTint().setScale(1);
      }
    } else {
      this.aimReticle.setAlpha(0);
    }
  }

  private syncFireflyVisuals(dt: number): void {
    const t = this.sim.visualTime;
    const angle = this.sim.fireflyAimAngle;

    // Clear cast animation (recoil lunge + wing flare + bright golden body swell)
    const castRatio = Math.max(0, Math.min(1, this.sim.fireflyCastTimer / 0.16));
    const recoil = castRatio * 7.5;
    const fx = this.sim.fireflyX - Math.cos(angle) * recoil;
    const fy = this.sim.fireflyY - Math.sin(angle) * recoil;

    const idleScale = 1 + Math.sin(t * 3.1) * 0.045;
    const castScale = idleScale + castRatio * 0.22;

    this.fireflyBody.setPosition(fx, fy);
    this.fireflyBody.setRotation(angle);
    this.fireflyBody.setScale(castScale);
    if (castRatio > 0.35) {
      this.fireflyBody.setTint(0xfffff2);
    } else {
      this.fireflyBody.clearTint();
    }

    const flutterSpeed = castRatio > 0 ? 64 : 34;
    const flutterAmp = castRatio > 0 ? 0.56 : 0.38;
    const flutter = Math.sin(t * flutterSpeed) * flutterAmp;
    this.wingLeft.setPosition(fx, fy);
    this.wingLeft.setRotation(angle - 1.72 + flutter);
    this.wingLeft.setScale(1.0 + castRatio * 0.24, 0.94 + castRatio * 0.15);

    this.wingRight.setPosition(fx, fy);
    this.wingRight.setRotation(angle + 1.72 - flutter);
    this.wingRight.setScale(1.0 + castRatio * 0.24, 0.94 + castRatio * 0.15);

    this.fireflyTrailAccum += dt;
    if (this.fireflyTrailAccum >= 0.075) {
      this.fireflyTrailAccum = 0;
      this.spawnParticle(
        fx + (Math.random() - 0.5) * 18,
        fy + (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 20,
        -14 - Math.random() * 16,
        0.55,
        0.42,
        0.04,
        0xffea96,
        0.58
      );
    }
  }

  private createEnemyVisual(enemy: EnemyEntity): EnemyVisual {
    const container = this.add.container(enemy.x, enemy.y);

    if (enemy.type === 'fastMoth') {
      const wingL = this.add.image(-3, -4, TEX.FAST_MOTH_WING).setOrigin(0.08, 0.5);
      const wingR = this.add.image(-3, 4, TEX.FAST_MOTH_WING).setOrigin(0.08, 0.5);
      const body = this.add.image(0, 0, TEX.FAST_MOTH_BODY);
      container.add([wingL, wingR, body]);
      return { container, body, wingL, wingR };
    }

    if (enemy.type === 'heavyBeetle') {
      const body = this.add.image(0, 0, TEX.HEAVY_BEETLE);
      const hpBar = this.add.graphics();
      container.add([body, hpBar]);
      return { container, body, hpBar };
    }

    if (enemy.type === 'shadowOwl') {
      const wingL = this.add.image(-20, 4, TEX.SHADOW_OWL_WING).setOrigin(0.92, 0.45);
      const wingR = this.add.image(20, 4, TEX.SHADOW_OWL_WING).setOrigin(0.08, 0.45);
      wingL.setFlipX(true);
      const body = this.add.image(0, 0, TEX.SHADOW_OWL_BODY);
      container.add([wingL, wingR, body]);
      return { container, body, wingL, wingR };
    }

    const body = this.add.image(0, 0, TEX.SHADOW_WISP);
    container.add([body]);
    return { container, body };
  }

  private syncEntities(): void {
    const t = this.sim.visualTime;

    // Enemies
    const activeEnemyIds = new Set<number>();
    for (const enemy of this.sim.enemies) {
      activeEnemyIds.add(enemy.id);
      let vis = this.enemyVisuals.get(enemy.id);
      if (!vis) {
        vis = this.createEnemyVisual(enemy);
        this.enemyVisuals.set(enemy.id, vis);
      }

      vis.container.setPosition(enemy.x, enemy.y);

      if (enemy.type === 'shadowOwl') {
        const hover = Math.sin(t * 3.8 + enemy.wobblePhase) * 0.04;
        vis.container.setScale(1 + hover);
        const flap = Math.sin(t * 7.5 + enemy.wobblePhase) * 0.36;
        vis.wingL?.setRotation(-flap);
        vis.wingR?.setRotation(flap);
        // Gentle tilt toward horizontal movement
        const tilt = Math.max(-0.22, Math.min(0.22, enemy.vx / 280));
        vis.container.setRotation(tilt);
      } else if (enemy.type === 'fastMoth') {
        vis.container.setRotation(enemy.angle);
        const flap = Math.sin(t * 28 + enemy.wobblePhase) * 0.45;
        vis.wingL?.setRotation(-1.45 + flap);
        vis.wingR?.setRotation(1.45 - flap);
      } else if (enemy.type === 'heavyBeetle') {
        vis.body.setRotation(enemy.angle);
        const stomp = 1 + Math.sin(t * 4.5 + enemy.wobblePhase) * 0.04;
        vis.body.setScale(stomp);
        if (vis.hpBar) {
          vis.hpBar.clear();
          if (enemy.hp < enemy.maxHp) {
            const pct = Math.max(0, enemy.hp / enemy.maxHp);
            vis.hpBar.fillStyle(0x091326, 0.85);
            vis.hpBar.fillRect(-18, -32, 36, 5);
            vis.hpBar.fillStyle(0xffbe55, 0.95);
            vis.hpBar.fillRect(-17, -31, 34 * pct, 3);
          }
        }
      } else {
        const breathe = 1 + Math.sin(t * 7 + enemy.wobblePhase) * 0.07;
        vis.body.setRotation(enemy.angle);
        vis.body.setScale(0.96 * breathe);
      }

      const tint =
        enemy.hitFlash > 0
          ? 0xfff5c0
          : enemy.dashTelegraph
          ? (Math.floor(t * 14) % 2 === 0 ? 0xff6b5a : 0xffd15c)
          : enemy.dangerTelegraph
          ? (Math.floor(t * 12) % 2 === 0 ? 0xff7868 : 0xffb3a8)
          : enemy.burnTimer > 0
          ? 0xff9b4a
          : this.sim.frostTimer > 0
          ? 0x99e0ff
          : null;

      if (tint !== null) {
        vis.body.setTint(tint);
        vis.wingL?.setTint(tint);
        vis.wingR?.setTint(tint);
      } else {
        vis.body.clearTint();
        vis.wingL?.clearTint();
        vis.wingR?.clearTint();
      }
    }

    for (const [id, vis] of this.enemyVisuals) {
      if (!activeEnemyIds.has(id)) {
        vis.container.destroy();
        this.enemyVisuals.delete(id);
      }
    }

    // Bolts
    const activeBoltIds = new Set<number>();
    for (const bolt of this.sim.bolts) {
      activeBoltIds.add(bolt.id);
      let sprite = this.boltSprites.get(bolt.id);
      if (!sprite) {
        sprite = this.add
          .image(bolt.x, bolt.y, bolt.isCrit ? TEX.BOLT_CRIT : TEX.BOLT)
          .setOrigin(0.76, 0.5)
          .setBlendMode(Phaser.BlendModes.ADD);
        if (bolt.isBonusShot) sprite.setTint(0xc8f4ff).setScale(0.88);
        this.boltSprites.set(bolt.id, sprite);
      }
      sprite.setPosition(bolt.x, bolt.y);
      sprite.setRotation(Math.atan2(bolt.vy, bolt.vx));
    }
    for (const [id, sprite] of this.boltSprites) {
      if (!activeBoltIds.has(id)) {
        sprite.destroy();
        this.boltSprites.delete(id);
      }
    }

    // Glow orbs
    const activeOrbIds = new Set<number>();
    for (const orb of this.sim.orbs) {
      activeOrbIds.add(orb.id);
      let sprite = this.orbSprites.get(orb.id);
      if (!sprite) {
        sprite = this.add
          .image(orb.x, orb.y, TEX.GLOW_ORB)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.76);
        this.orbSprites.set(orb.id, sprite);
      }
      const bob = Math.sin(t * 6.5 + orb.id) * 0.1;
      sprite.setPosition(orb.x, orb.y);
      sprite.setScale(0.72 + bob);
    }
    for (const [id, sprite] of this.orbSprites) {
      if (!activeOrbIds.has(id)) {
        sprite.destroy();
        this.orbSprites.delete(id);
      }
    }

    // Shootable Power Runes
    const activePuIds = new Set<number>();
    for (const pu of this.sim.powerUps) {
      activePuIds.add(pu.id);
      let sprite = this.powerUpSprites.get(pu.id);
      if (!sprite) {
        const key =
          pu.kind === 'rapidFire'
            ? TEX.RUNE_RAPID
            : pu.kind === 'frost'
            ? TEX.RUNE_FROST
            : pu.kind === 'nova'
            ? TEX.RUNE_NOVA
            : TEX.RUNE_HEAL;
        sprite = this.add.image(pu.x, pu.y, key).setScale(0.2);
        this.tweens.add({
          targets: sprite,
          scale: 1,
          duration: 240,
          ease: 'Back.easeOut',
        });
        this.powerUpSprites.set(pu.id, sprite);
      }
      const bobY = Math.sin(t * 3.8 + pu.bobPhase) * 6;
      sprite.setPosition(pu.x, pu.y + bobY);
      const timeLeft = pu.maxLife - pu.life;
      if (timeLeft < 2.2) {
        sprite.setAlpha(0.45 + 0.55 * Math.abs(Math.sin(t * 10)));
      } else {
        sprite.setAlpha(1);
      }
    }
    for (const [id, sprite] of this.powerUpSprites) {
      if (!activePuIds.has(id)) {
        sprite.destroy();
        this.powerUpSprites.delete(id);
      }
    }
  }

  private syncLightningArcs(): void {
    this.fxGraphics.clear();
    for (const arc of this.sim.lightningArcs) {
      const alpha = Math.max(0, 1 - arc.life / arc.maxLife);
      const segments = 5;
      const dx = arc.toX - arc.fromX;
      const dy = arc.toY - arc.fromY;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;

      this.fxGraphics.lineStyle(5, 0x5fe4ff, alpha * 0.45);
      this.fxGraphics.beginPath();
      this.fxGraphics.moveTo(arc.fromX, arc.fromY);
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 1; i < segments; i++) {
        const frac = i / segments;
        const jitter = (Math.random() - 0.5) * 18;
        const px = arc.fromX + dx * frac + nx * jitter;
        const py = arc.fromY + dy * frac + ny * jitter;
        pts.push({ x: px, y: py });
        this.fxGraphics.lineTo(px, py);
      }
      this.fxGraphics.lineTo(arc.toX, arc.toY);
      this.fxGraphics.strokePath();

      this.fxGraphics.lineStyle(2.2, 0xf2fbff, alpha * 0.96);
      this.fxGraphics.beginPath();
      this.fxGraphics.moveTo(arc.fromX, arc.fromY);
      for (const p of pts) {
        this.fxGraphics.lineTo(p.x, p.y);
      }
      this.fxGraphics.lineTo(arc.toX, arc.toY);
      this.fxGraphics.strokePath();
    }
  }

  private handleEvent(ev: GameEvent): void {
    switch (ev.type) {
      case 'tap_ripple': {
        const rip = this.add
          .image(ev.x, ev.y, TEX.TAP_RIPPLE)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.28)
          .setAlpha(0.7);
        this.tweens.add({
          targets: rip,
          scale: 1.05,
          alpha: 0,
          duration: 260,
          ease: 'Cubic.easeOut',
          onComplete: () => rip.destroy(),
        });
        break;
      }

      case 'bolt_fired': {
        this.soundEngine.playBolt(ev.isCrit, ev.isTwin);
        this.spawnParticle(
          ev.x,
          ev.y,
          (Math.random() - 0.5) * 44,
          (Math.random() - 0.5) * 44,
          0.19,
          ev.isCrit ? 0.8 : 0.45,
          0.05,
          ev.isCrit ? 0xffffff : 0xffe485,
          0.78
        );
        break;
      }

      case 'enemy_hit': {
        if (!ev.isBurn && !ev.isEmber) {
          this.soundEngine.playHit(ev.isCrit, ev.isChain, ev.combo);
        }

        // Crisp 4-point impact sparkle (inspired by reference video)
        if (!ev.isBurn) {
          const sp = this.add
            .image(
              ev.x + (Math.random() - 0.5) * 14,
              ev.y + (Math.random() - 0.5) * 14,
              TEX.HIT_SPARKLE
            )
            .setBlendMode(Phaser.BlendModes.ADD)
            .setTint(ev.isChain ? 0x8be4ff : ev.isCrit ? 0xffffff : 0xfff0aa)
            .setScale(ev.isCrit ? 0.95 : 0.58)
            .setRotation(Math.random() * 0.6);
          this.tweens.add({
            targets: sp,
            scale: 0.1,
            alpha: 0,
            duration: ev.isCrit ? 280 : 190,
            ease: 'Quad.easeOut',
            onComplete: () => sp.destroy(),
          });
        }

        const color = ev.isEmber
          ? 0xff7b36
          : ev.isBurn
          ? 0xff9b45
          : ev.isChain
          ? 0x70e8ff
          : ev.isCrit
          ? 0xffffff
          : 0xffe48e;
        const count = ev.isCrit ? 6 : 3;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 92;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            0.26 + Math.random() * 0.12,
            ev.isCrit ? 0.5 : 0.3,
            0.03,
            color,
            0.85
          );
        }

        if (ev.isCrit && !ev.isChain && !ev.isBurn) {
          this.triggerHitStop(36);
        }
        if (!ev.isBurn || ev.damage >= 5) {
          this.spawnFloatingNumber(ev.x, ev.y - 16, String(ev.damage), ev.isCrit, ev.isChain, ev.isEmber);
        }
        break;
      }

      case 'enemy_defeated': {
        this.soundEngine.playEnemyDefeated(
          ev.fromBurst,
          ev.enemyType === 'heavyBeetle',
          ev.isBoss
        );
        const burstCount = ev.isBoss ? 48 : ev.enemyType === 'heavyBeetle' ? 16 : 9;
        // Soft enemy death puff ring
        const puff = this.add
          .image(ev.x, ev.y, TEX.PARTICLE_SOFT)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(ev.enemyType === 'fastMoth' ? 0xf5a8ff : ev.enemyType === 'heavyBeetle' ? 0x9be0ff : 0xd8c2ff)
          .setScale(ev.isBoss ? 2.4 : ev.enemyType === 'heavyBeetle' ? 1.5 : 1.05)
          .setAlpha(0.75);
        this.tweens.add({
          targets: puff,
          scale: ev.isBoss ? 6.5 : ev.enemyType === 'heavyBeetle' ? 3.3 : 2.3,
          alpha: 0,
          duration: ev.isBoss ? 520 : 280,
          ease: 'Quad.easeOut',
          onComplete: () => puff.destroy(),
        });

        if (ev.isBoss) {
          this.triggerShake(0.45, 11);
          this.triggerHitStop(110);
          this.spawnBurstShockwave(ev.x, ev.y, 260);
        } else if (ev.enemyType === 'heavyBeetle') {
          this.triggerShake(0.14, 4.5);
          this.triggerHitStop(50);
        }

        for (let i = 0; i < burstCount; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = (ev.isBoss ? 70 : 35) + Math.random() * (ev.isBoss ? 220 : 120);
          const tint =
            ev.enemyType === 'fastMoth'
              ? i % 2 === 0
                ? 0xffa6f6
                : 0xffe07d
              : ev.enemyType === 'heavyBeetle'
              ? i % 2 === 0
                ? 0x8be4ff
                : 0xffbe55
              : i % 2 === 0
              ? 0xffdf80
              : 0x8c70f0;
          this.spawnParticle(
            ev.x,
            ev.y,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            0.44 + Math.random() * (ev.isBoss ? 0.5 : 0.2),
            ev.isBoss ? 0.85 : 0.5,
            0.02,
            tint,
            0.85
          );
        }
        break;
      }

      case 'ember_bloom': {
        if (ev.shatter) {
          this.soundEngine.playShatter();
          this.triggerShake(0.2, 5.5);
          this.spawnBannerToast(ev.x, ev.y - 22, 'SHATTER!', '#b4f0ff');
        } else {
          this.soundEngine.playEmberBloom();
        }
        const ring = this.add
          .image(ev.x, ev.y, TEX.EMBER_RING)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.2)
          .setAlpha(0.95);
        if (ev.shatter) ring.setTint(0x9be8ff);
        this.tweens.add({
          targets: ring,
          scale: (ev.radius * 2) / 160,
          alpha: 0,
          duration: ev.shatter ? 420 : 340,
          ease: 'Cubic.easeOut',
          onComplete: () => ring.destroy(),
        });
        break;
      }

      case 'sanctuary_heal': {
        this.soundEngine.playSanctuaryHeal();
        this.spawnParticle(
          ev.x + (Math.random() - 0.5) * 32,
          ev.y + (Math.random() - 0.5) * 18,
          0,
          -36,
          0.65,
          0.55,
          0.08,
          0x7affbe,
          0.9
        );
        break;
      }

      case 'mutator_selected': {
        this.soundEngine.playUpgrade();
        break;
      }

      case 'chain_lightning': {
        if (ev.isCrit) {
          this.spawnParticle(ev.toX, ev.toY, 0, -20, 0.25, 0.65, 0.05, 0xfff5a8, 0.9);
        }
        break;
      }

      case 'boss_spawn': {
        this.soundEngine.playBossSpawn();
        this.triggerShake(0.32, 6);
        break;
      }

      case 'boss_summon': {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          this.spawnParticle(
            ev.x + Math.cos(a) * 28,
            ev.y + Math.sin(a) * 24,
            Math.cos(a) * 90,
            Math.sin(a) * 90,
            0.45,
            0.55,
            0.04,
            0xc878ff,
            0.82
          );
        }
        break;
      }

      case 'light_burst': {
        this.soundEngine.playLightBurst();
        this.triggerShake(0.26, 7);
        this.spawnBurstShockwave(ev.x, ev.y, ev.radius);
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2 + Math.random() * 0.1;
          const spd = 180 + Math.random() * 140;
          this.spawnParticle(
            ev.x + Math.cos(a) * 28,
            ev.y + Math.sin(a) * 28,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            0.52 + Math.random() * 0.22,
            0.72,
            0.05,
            i % 3 === 0 ? 0xffffff : 0xffdb6d,
            0.9
          );
        }
        break;
      }

      case 'orb_collected': {
        this.soundEngine.playOrb(ev.combo);
        this.spawnParticle(ev.x, ev.y, 0, -24, 0.28, 0.52, 0.08, 0xfff3b0, 0.85);
        break;
      }

      case 'circle_hit': {
        this.soundEngine.playCircleHit(ev.shielded, ev.warded);
        this.triggerShake(ev.warded ? 0.1 : 0.24, ev.warded ? 2.5 : ev.shielded ? 4.5 : 8.5);
        const tint = ev.warded ? 0xffe994 : ev.shielded ? 0x6df0a8 : 0xff6e54;
        const count = ev.warded ? 7 : 15;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 60 + Math.random() * 130;
          this.spawnParticle(ev.x, ev.y, Math.cos(a) * spd, Math.sin(a) * spd, 0.34, 0.48, 0.04, tint, 0.9);
        }
        break;
      }

      case 'powerup_spawned': {
        this.soundEngine.playPowerUpSpawn();
        break;
      }

      case 'powerup_triggered': {
        this.soundEngine.playPowerUpTriggered(ev.kind);
        const labels = {
          rapidFire: 'RAPID FIRE!',
          frost: 'FROST PULSE!',
          nova: 'GOLDEN NOVA!',
          heal: '+18 HP!',
        };
        const colors = {
          rapidFire: '#7ceeff',
          frost: '#b4e4ff',
          nova: '#ffe878',
          heal: '#7affbe',
        };
        this.spawnBannerToast(ev.x, ev.y - 24, labels[ev.kind], colors[ev.kind]);
        if (ev.kind === 'nova') {
          this.triggerShake(0.24, 6.5);
          this.spawnBurstShockwave(ev.x, ev.y, 195);
        }
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          this.spawnParticle(ev.x, ev.y, Math.cos(a) * 140, Math.sin(a) * 140, 0.42, 0.62, 0.04, 0xffffff, 0.9);
        }
        break;
      }

      case 'combo_milestone': {
        this.soundEngine.playComboMilestone();
        this.milestoneFlashAlpha = this.reduceMotion ? 0.06 : 0.18;
        this.triggerShake(0.16, 4.5);
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          this.spawnParticle(
            WORLD_CONFIG.centerX + Math.cos(a) * 40,
            WORLD_CONFIG.centerY + Math.sin(a) * 30,
            Math.cos(a) * (135 + Math.random() * 80),
            Math.sin(a) * (105 + Math.random() * 60),
            0.55,
            0.65,
            0.05,
            i % 2 === 0 ? 0xfff5a8 : 0xffd04a,
            0.92
          );
        }
        const multLabel = ev.multiplier > 1 ? ` · ×${ev.multiplier} ORBS!` : '!';
        this.spawnBannerToast(
          WORLD_CONFIG.centerX,
          WORLD_CONFIG.centerY - 96,
          `${ev.combo} COMBO${multLabel}`,
          '#ffe97d'
        );
        break;
      }

      case 'wave_clear': {
        this.soundEngine.playWaveClear();
        this.spawnBurstShockwave(WORLD_CONFIG.centerX, WORLD_CONFIG.centerY, 210);
        break;
      }

      case 'upgrade_purchased': {
        this.soundEngine.playUpgrade();
        break;
      }

      case 'victory': {
        this.soundEngine.playVictory();
        break;
      }

      case 'gameover': {
        this.soundEngine.playGameOver();
        break;
      }

      case 'wave_start':
        this.soundEngine.playWaveStart();
        break;
    }
  }

  private spawnBannerToast(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#071226',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setScale(0.65);

    this.tweens.add({
      targets: text,
      scale: 1.08,
      y: y - 42,
      alpha: 0,
      duration: 980,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private spawnBurstShockwave(x: number, y: number, radius: number): void {
    const ring = this.add
      .image(x, y, TEX.BURST_RING)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.32, 0.32 * WORLD_CONFIG.circlePerspectiveY)
      .setAlpha(0.95);

    const targetScaleX = (radius * 2) / 220;
    this.tweens.add({
      targets: ring,
      scaleX: targetScaleX,
      scaleY: targetScaleX * WORLD_CONFIG.circlePerspectiveY,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    const flash = this.add
      .image(x, y, TEX.CIRCLE_GLOW)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.8)
      .setAlpha(0.95);

    this.tweens.add({
      targets: flash,
      scale: 2.35,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => flash.destroy(),
    });
  }

  private spawnFloatingNumber(
    x: number,
    y: number,
    label: string,
    isCrit: boolean,
    isChain: boolean,
    isEmber: boolean
  ): void {
    const color = isCrit
      ? '#fff5a6'
      : isChain
      ? '#8ee8ff'
      : isEmber
      ? '#ff9852'
      : '#ffd95e';
    const text = this.add
      .text(x, y, isCrit ? `${label}!` : label, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: isCrit ? '22px' : '16px',
        fontStyle: 'bold',
        color,
        stroke: '#091224',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: y - (isCrit ? 36 : 26),
      alpha: 0,
      duration: isCrit ? 620 : 460,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private createParticlePool(): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const sprite = this.add
        .image(-100, -100, TEX.PARTICLE_SOFT)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false)
        .setActive(false);
      this.particlePool.push({
        active: false,
        sprite,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.3,
        startScale: 0.4,
        endScale: 0.05,
        startAlpha: 0.8,
      });
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    startScale: number,
    endScale: number,
    tint: number,
    startAlpha: number
  ): void {
    // True fixed object pool (zero GC allocation/destruction spikes at 100 enemies!)
    const p = this.particlePool[this.poolCursor];
    this.poolCursor = (this.poolCursor + 1) % this.particlePool.length;
    p.active = true;
    p.vx = vx;
    p.vy = vy;
    p.life = 0;
    p.maxLife = maxLife;
    p.startScale = startScale;
    p.endScale = endScale;
    p.startAlpha = startAlpha;
    p.sprite
      .setPosition(x, y)
      .setTint(tint)
      .setScale(startScale)
      .setAlpha(startAlpha)
      .setActive(true)
      .setVisible(true);
  }

  private syncParticles(dt: number): void {
    const drag = Math.pow(0.18, dt);
    for (let i = 0; i < this.particlePool.length; i++) {
      const p = this.particlePool[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.sprite.setActive(false).setVisible(false);
        continue;
      }
      const progress = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.sprite.setScale(p.startScale + (p.endScale - p.startScale) * progress);
      p.sprite.setAlpha(p.startAlpha * (1 - progress));
    }
  }

  private triggerHitStop(durationMs: number): void {
    if (this.reduceMotion || durationMs <= 0) return;
    this.hitStopUntilMs = Math.max(this.hitStopUntilMs, performance.now() + durationMs);
  }

  private triggerShake(_duration: number, intensity: number): void {
    if (this.reduceMotion) return;
    // Map event intensity cleanly into normalized trauma [0..1]
    const added = Math.min(0.85, Math.max(0.14, intensity / 12));
    this.trauma = Math.min(1, this.trauma + added);
  }

  private syncCameraShake(dt: number): void {
    if (this.reduceMotion || this.trauma <= 0) {
      this.trauma = 0;
      this.cameras.main.setScroll(this.baseCamX, this.baseCamY);
      return;
    }

    this.trauma = Math.max(0, this.trauma - 2.6 * dt);
    const shake = this.trauma * this.trauma;
    const maxOffset = 14;
    this.shakeClock += dt * 36;
    const ox = Math.sin(this.shakeClock * 1.7) * maxOffset * shake;
    const oy = Math.sin(this.shakeClock * 2.3) * maxOffset * shake;
    this.cameras.main.setScroll(this.baseCamX + ox, this.baseCamY + oy);
  }
}
