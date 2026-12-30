import type { GameSnapshot, MutatorId, UpgradeId, UpgradeSnapshot } from '../game/types';

const HINTS_STORAGE_KEY = 'the-last-firefly-hints-seen';

export interface HudActions {
  onStartGame: () => void;
  onRestartGame: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleReduceMotion: () => void;
  onVolumeChange: (volume: number) => void;
  onLightBurst: () => void;
  onBuyUpgrade: (id: UpgradeId) => void;
  onSelectMutator: (id: MutatorId) => void;
  onNodeSelect: () => void;
  onButtonClick: () => void;
  onUpgradeDenied: () => void;
  onContinueFromUpgrade: () => void;
}

const ICONS = {
  soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="#ff8f7a"><path d="M12 21s-7-4.5-9.2-8.7C1.1 8.9 3.1 5 6.8 5c2.1 0 3.7 1.1 5.2 3 1.5-1.9 3.1-3 5.2-3 3.7 0 5.7 3.9 4 7.3C19 16.5 12 21 12 21z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 3.5v6.2c0 5-3.4 9.5-8 10.8-4.6-1.3-8-5.8-8-10.8V5.5L12 2z"/></svg>`,
  orb: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#f5b93b" stroke="#fff3b5" stroke-width="1.6"/><circle cx="11" cy="10.5" r="5" fill="#ffe98a"/><circle cx="9.8" cy="9" r="2.2" fill="#fffdf0"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-3a2 2 0 0 1 4 0v3h-4V7z"/></svg>`,
  firefly: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.1 6.4L20.5 6l-3.9 5.3L22 14l-6.4 1.3L16 22l-4-5-4 5 .4-6.7L2 14l5.4-2.7L3.5 6l6.4 2.4L12 2z"/></svg>`,
  sigil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polygon points="12,3 19.8,16.5 4.2,16.5"/><polygon points="12,21 4.2,7.5 19.8,7.5"/></svg>`,
  fireRate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><polyline points="12 7 12 12 15.8 14"/></svg>`,
  twinBolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="19" x2="14" y2="5"/><line x1="12" y1="19" x2="20" y2="5"/></svg>`,
  damage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="12 4.5 18.5 16 5.5 16"/></svg>`,
  wideBurst: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 6.5L21 6l-4 5.5L22 15l-6.5 1L16 22l-4-5-4 5 .5-6L2 15l5-3.5L3 6l7 2.5L12 2z"/></svg>`,
  chainLightning: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>`,
  burningLight: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c2.5 3.6 5.5 6.4 5.5 10.6a5.5 5.5 0 1 1-11 0c0-2.4 1.1-4.5 2.4-6.2.1 1.6.9 2.7 1.8 3.2C10.5 7 11 4.2 12 2z"/></svg>`,
  criticalHits: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z"/></svg>`,
  superCrit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>`,
};

function getUpgradeIcon(id: UpgradeId): string {
  switch (id) {
    case 'fireRate': return ICONS.fireRate;
    case 'twinBolt': return ICONS.twinBolt;
    case 'damage': return ICONS.damage;
    case 'wideBurst': return ICONS.wideBurst;
    case 'chainLightning':
    case 'stormArc': return ICONS.chainLightning;
    case 'burningLight':
    case 'emberBloom': return ICONS.burningLight;
    case 'shield':
    case 'aegisWard': return ICONS.shield;
    case 'criticalHits': return ICONS.criticalHits;
    case 'superCrit': return ICONS.superCrit;
  }
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

interface TreeDomRefs {
  root: HTMLDivElement;
  waveBadge: HTMLDivElement;
  orbsValue: HTMLSpanElement;
  nodes: Map<UpgradeId, HTMLButtonElement>;
  nodeIcons: Map<UpgradeId, HTMLSpanElement>;
  nodePips: Map<UpgradeId, HTMLSpanElement[]>;
  lines: Map<UpgradeId, SVGLineElement>;
  detailCard: HTMLDivElement;
  detailName: HTMLDivElement;
  detailLv: HTMLDivElement;
  detailDesc: HTMLDivElement;
  detailCost: HTMLDivElement;
  buyBtn: HTMLButtonElement;
  nextWaveBtn: HTMLButtonElement;
  mutatorWrap: HTMLDivElement;
  mutatorButtons: Map<MutatorId, HTMLButtonElement>;
  lastSnapshot: GameSnapshot | null;
}

export class HudController {
  private readonly root: HTMLElement;
  private readonly frame: HTMLDivElement;
  private readonly actions: HudActions;

  private lastScreen = '';
  private lastMuted = false;
  private lastReduceMotion = false;
  private lastCombo = 0;
  private selectedUpgradeId: UpgradeId = 'chainLightning';
  private hintsSeen = false;
  private treeDom: TreeDomRefs | null = null;
  private pauseDom: {
    subtitle: HTMLParagraphElement;
    slider: HTMLInputElement;
    volLabel: HTMLSpanElement;
    muteBtn: HTMLButtonElement;
    motionBtn: HTMLButtonElement;
  } | null = null;

  private hudTop!: HTMLDivElement;
  private hudBottom!: HTMLDivElement;
  private waveBanner!: HTMLDivElement;
  private bossBar!: HTMLDivElement;
  private overlayContainer!: HTMLDivElement;

  private hpFillEl!: HTMLDivElement;
  private hpNumEl!: HTMLSpanElement;
  private orbsTextEl!: HTMLSpanElement;
  private shieldPillEl!: HTMLDivElement;
  private shieldTextEl!: HTMLSpanElement;
  private rapidPillEl!: HTMLDivElement;
  private rapidTextEl!: HTMLSpanElement;
  private rapidBarEl!: HTMLDivElement;
  private frostPillEl!: HTMLDivElement;
  private frostTextEl!: HTMLSpanElement;
  private frostBarEl!: HTMLDivElement;
  private scoreTextEl!: HTMLDivElement;
  private mutatorChipEl!: HTMLDivElement;
  private comboEl!: HTMLDivElement;
  private waveFractionEl!: HTMLDivElement;
  private waveFillEl!: HTMLDivElement;
  private muteBtnHud!: HTMLButtonElement;
  private bannerKickerEl!: HTMLDivElement;
  private bannerTitleEl!: HTMLDivElement;
  private bossNameEl!: HTMLSpanElement;
  private bossHpTextEl!: HTMLSpanElement;
  private bossFillEl!: HTMLDivElement;
  private burstBtnEl!: HTMLButtonElement;
  private burstRingCircleEl!: SVGCircleElement;
  private burstInnerEl!: HTMLDivElement;
  private tapHintEl!: HTMLDivElement;

  constructor(root: HTMLElement, actions: HudActions) {
    this.root = root;
    this.actions = actions;

    try {
      this.hintsSeen = localStorage.getItem(HINTS_STORAGE_KEY) === 'true';
    } catch {
      this.hintsSeen = false;
    }

    this.frame = document.createElement('div');
    this.frame.className = 'ui-frame';
    this.root.innerHTML = '';
    this.root.appendChild(this.frame);

    this.buildPersistentHud();
  }

  private buildPersistentHud(): void {
    this.hudTop = document.createElement('div');
    this.hudTop.className = 'hud-top ui-hidden';
    this.hudTop.innerHTML = `
      <div class="hud-left-icons">
        <button class="icon-btn" data-el="mute-btn" aria-label="Toggle sound">${ICONS.soundOn}</button>
        <button class="icon-btn" data-el="pause-btn" aria-label="Pause game">${ICONS.pause}</button>
      </div>
      <div class="hud-center">
        <div class="hp-bar-wrap">
          <div class="hp-heart-icon">${ICONS.heart}</div>
          <div class="hp-track"><div class="hp-fill" data-el="hp-fill" style="width:100%"></div></div>
          <span class="hp-num" data-el="hp-num">100/100</span>
        </div>
        <div class="hud-sub-row">
          <div class="hud-pill pill-gold">
            ${ICONS.orb}
            <span data-el="orbs-text">0</span>
          </div>
          <div class="hud-pill pill-shield ui-hidden" data-el="shield-pill">
            ${ICONS.shield}
            <span data-el="shield-text">0</span>
          </div>
          <div class="hud-pill pill-rapid timer-pill ui-hidden" data-el="rapid-pill">
            <span>⚡</span>
            <span data-el="rapid-text">0s</span>
            <div class="timer-bar"><div class="timer-bar-fill rapid-fill" data-el="rapid-bar"></div></div>
          </div>
          <div class="hud-pill pill-frost timer-pill ui-hidden" data-el="frost-pill">
            <span>❄</span>
            <span data-el="frost-text">0s</span>
            <div class="timer-bar"><div class="timer-bar-fill frost-fill" data-el="frost-bar"></div></div>
          </div>
        </div>
        <div class="combo-badge ui-hidden" data-el="combo-badge"></div>
      </div>
      <div class="hud-right-wave">
        <div class="wave-kicker">WAVE</div>
        <div class="wave-fraction" data-el="wave-fraction">1<span>/8</span></div>
        <div class="wave-progress"><div class="wave-progress-fill" data-el="wave-fill" style="width:0%"></div></div>
        <div class="score-hud" data-el="score-text">0</div>
        <div class="mutator-hud-chip ui-hidden" data-el="mutator-chip"></div>
      </div>
    `;

    this.hpFillEl = this.hudTop.querySelector('[data-el="hp-fill"]')!;
    this.hpNumEl = this.hudTop.querySelector('[data-el="hp-num"]')!;
    this.orbsTextEl = this.hudTop.querySelector('[data-el="orbs-text"]')!;
    this.shieldPillEl = this.hudTop.querySelector('[data-el="shield-pill"]')!;
    this.shieldTextEl = this.hudTop.querySelector('[data-el="shield-text"]')!;
    this.rapidPillEl = this.hudTop.querySelector('[data-el="rapid-pill"]')!;
    this.rapidTextEl = this.hudTop.querySelector('[data-el="rapid-text"]')!;
    this.rapidBarEl = this.hudTop.querySelector('[data-el="rapid-bar"]')!;
    this.frostPillEl = this.hudTop.querySelector('[data-el="frost-pill"]')!;
    this.frostTextEl = this.hudTop.querySelector('[data-el="frost-text"]')!;
    this.frostBarEl = this.hudTop.querySelector('[data-el="frost-bar"]')!;
    this.scoreTextEl = this.hudTop.querySelector('[data-el="score-text"]')!;
    this.mutatorChipEl = this.hudTop.querySelector('[data-el="mutator-chip"]')!;
    this.comboEl = this.hudTop.querySelector('[data-el="combo-badge"]')!;
    this.waveFractionEl = this.hudTop.querySelector('[data-el="wave-fraction"]')!;
    this.waveFillEl = this.hudTop.querySelector('[data-el="wave-fill"]')!;
    this.muteBtnHud = this.hudTop.querySelector('[data-el="mute-btn"]')!;
    const pauseBtn = this.hudTop.querySelector<HTMLButtonElement>('[data-el="pause-btn"]')!;

    this.muteBtnHud.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onToggleMute();
    });
    pauseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onButtonClick();
      this.actions.onTogglePause();
    });

    this.bossBar = document.createElement('div');
    this.bossBar.className = 'boss-bar ui-hidden';
    this.bossBar.innerHTML = `
      <div class="boss-bar-header">
        <span data-el="boss-name">The Shadow Owl</span>
        <span data-el="boss-hp">520/520</span>
      </div>
      <div class="boss-bar-track"><div class="boss-bar-fill" data-el="boss-fill" style="width:100%"></div></div>
    `;
    this.bossNameEl = this.bossBar.querySelector('[data-el="boss-name"]')!;
    this.bossHpTextEl = this.bossBar.querySelector('[data-el="boss-hp"]')!;
    this.bossFillEl = this.bossBar.querySelector('[data-el="boss-fill"]')!;

    // Big bold WAVE banner with subtitle
    this.waveBanner = document.createElement('div');
    this.waveBanner.className = 'wave-banner ui-hidden';
    this.waveBanner.innerHTML = `
      <div class="wave-banner-kicker" data-el="banner-kicker"></div>
      <div class="wave-banner-title" data-el="banner-title"></div>
    `;
    this.bannerKickerEl = this.waveBanner.querySelector('[data-el="banner-kicker"]')!;
    this.bannerTitleEl = this.waveBanner.querySelector('[data-el="banner-title"]')!;

    const circumference = 2 * Math.PI * 33;
    this.hudBottom = document.createElement('div');
    this.hudBottom.className = 'hud-bottom ui-hidden';
    this.hudBottom.innerHTML = `
      <div class="burst-wrap">
        <button class="burst-circle-btn ready" data-el="burst-btn" aria-label="Trigger Light Burst">
          <svg class="burst-ring-svg" viewBox="0 0 74 74">
            <circle cx="37" cy="37" r="33" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="3"/>
            <circle data-el="burst-ring" cx="37" cy="37" r="33" fill="none" stroke="#ffe98a" stroke-width="3.5"
              stroke-dasharray="${circumference}" stroke-dashoffset="0" stroke-linecap="round"/>
          </svg>
          <div data-el="burst-inner" class="burst-icon">${ICONS.sigil}</div>
        </button>
        <div class="burst-caption">Light Burst · SPACE</div>
      </div>
      <div class="tap-hint-pill" data-el="tap-hint">Click / Hold: Shoot · Space: Burst · P / Esc: Pause</div>
    `;

    this.burstBtnEl = this.hudBottom.querySelector('[data-el="burst-btn"]')!;
    this.burstRingCircleEl = this.hudBottom.querySelector('[data-el="burst-ring"]')!;
    this.burstInnerEl = this.hudBottom.querySelector('[data-el="burst-inner"]')!;
    this.tapHintEl = this.hudBottom.querySelector('[data-el="tap-hint"]')!;

    this.burstBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onLightBurst();
    });

    this.overlayContainer = document.createElement('div');
    this.overlayContainer.className = 'overlay-container';

    this.frame.appendChild(this.hudTop);
    this.frame.appendChild(this.bossBar);
    this.frame.appendChild(this.waveBanner);
    this.frame.appendChild(this.hudBottom);
    this.frame.appendChild(this.overlayContainer);
  }

  public render(snapshot: GameSnapshot, muted: boolean, volume = 0.72, reduceMotion = false): void {
    const showHud =
      snapshot.screen === 'playing' ||
      snapshot.screen === 'paused' ||
      snapshot.screen === 'waveClear';
    this.hudTop.classList.toggle('ui-hidden', !showHud);
    this.hudBottom.classList.toggle('ui-hidden', !showHud);

    // Focus trap: disable background HUD interaction while a modal overlay is open
    const modalOpen =
      snapshot.screen === 'paused' ||
      snapshot.screen === 'upgrade' ||
      snapshot.screen === 'victory' ||
      snapshot.screen === 'gameover';
    (this.hudTop as HTMLElement & { inert: boolean }).inert = modalOpen;
    (this.hudBottom as HTMLElement & { inert: boolean }).inert = modalOpen;

    if (showHud) {
      const hpRatio = snapshot.maxHp > 0 ? Math.max(0, Math.min(1, snapshot.hp / snapshot.maxHp)) : 0;
      const hpPct = hpRatio * 100;
      this.hpFillEl.style.width = `${hpPct}%`;
      this.hpFillEl.classList.toggle('low', hpPct <= 35);
      this.hpNumEl.textContent = `${snapshot.hp}/${snapshot.maxHp}`;

      this.orbsTextEl.textContent = String(snapshot.orbs);

      const showShield = snapshot.maxShield > 0;
      this.shieldPillEl.classList.toggle('ui-hidden', !showShield);
      if (showShield) {
        this.shieldTextEl.textContent = `${snapshot.shield}`;
      }

      const showRapid = snapshot.rapidFireTimer > 0;
      this.rapidPillEl.classList.toggle('ui-hidden', !showRapid);
      if (showRapid) {
        this.rapidTextEl.textContent = `${snapshot.rapidFireTimer.toFixed(1)}s`;
        const pct = Math.max(0, Math.min(100, (snapshot.rapidFireTimer / Math.max(0.1, snapshot.rapidFireDuration)) * 100));
        this.rapidBarEl.style.width = `${pct}%`;
      }

      const showFrost = snapshot.frostTimer > 0;
      this.frostPillEl.classList.toggle('ui-hidden', !showFrost);
      if (showFrost) {
        this.frostTextEl.textContent = `${snapshot.frostTimer.toFixed(1)}s`;
        const pct = Math.max(0, Math.min(100, (snapshot.frostTimer / Math.max(0.1, snapshot.frostDuration)) * 100));
        this.frostBarEl.style.width = `${pct}%`;
      }

      this.scoreTextEl.textContent = snapshot.score.toLocaleString();
      if (snapshot.activeMutator.id !== 'standard') {
        this.mutatorChipEl.classList.remove('ui-hidden');
        this.mutatorChipEl.textContent = snapshot.activeMutator.name;
        this.mutatorChipEl.style.borderColor = snapshot.activeMutator.color;
        this.mutatorChipEl.style.color = snapshot.activeMutator.color;
      } else {
        this.mutatorChipEl.classList.add('ui-hidden');
      }

      if (snapshot.combo >= 2) {
        this.comboEl.classList.remove('ui-hidden');
        const multTag = snapshot.orbMultiplier > 1 ? ` · ×${snapshot.orbMultiplier} ORBS` : '';
        this.comboEl.textContent = `${snapshot.combo} COMBO${multTag}`;
        if (snapshot.combo > this.lastCombo) {
          this.comboEl.classList.add('pop');
          window.setTimeout(() => this.comboEl.classList.remove('pop'), 90);
        }
      } else {
        this.comboEl.classList.add('ui-hidden');
      }
      this.lastCombo = snapshot.combo;

      this.waveFractionEl.innerHTML = `${snapshot.wave}<span>/${snapshot.totalWaves}</span>`;
      const progressPct =
        snapshot.waveTotalEnemies > 0
          ? Math.min(100, Math.round((snapshot.enemiesDefeatedWave / snapshot.waveTotalEnemies) * 100))
          : 0;
      this.waveFillEl.style.width = `${progressPct}%`;
      this.muteBtnHud.innerHTML = muted ? ICONS.soundOff : ICONS.soundOn;

      if (snapshot.boss && snapshot.screen === 'playing') {
        this.bossBar.classList.remove('ui-hidden');
        this.bossNameEl.textContent = snapshot.boss.name;
        this.bossHpTextEl.textContent = `${snapshot.boss.hp} / ${snapshot.boss.maxHp}`;
        this.bossFillEl.style.width = `${Math.max(0, (snapshot.boss.hp / snapshot.boss.maxHp) * 100)}%`;
      } else {
        this.bossBar.classList.add('ui-hidden');
      }

      if (snapshot.waveBannerTimer > 0 && snapshot.screen === 'playing') {
        this.waveBanner.classList.remove('ui-hidden');
        this.waveBanner.classList.toggle('fade-out', snapshot.waveBannerTimer < 0.45);
        this.bannerKickerEl.textContent = `WAVE ${snapshot.wave}`;
        this.bannerTitleEl.textContent = snapshot.waveTitle;
      } else {
        this.waveBanner.classList.add('ui-hidden');
      }

      const circumference = 2 * Math.PI * 33;
      this.burstBtnEl.disabled = snapshot.burstDisabled || !snapshot.burstReady;
      this.burstBtnEl.classList.toggle('ready', !snapshot.burstDisabled && snapshot.burstReady);
      if (snapshot.burstDisabled) {
        this.burstRingCircleEl.style.strokeDashoffset = String(circumference);
        this.burstInnerEl.className = 'burst-cd-text';
        this.burstInnerEl.textContent = 'OFF';
      } else if (snapshot.burstReady) {
        this.burstRingCircleEl.style.strokeDashoffset = '0';
        if (!this.burstInnerEl.classList.contains('burst-icon')) {
          this.burstInnerEl.className = 'burst-icon';
          this.burstInnerEl.innerHTML = ICONS.sigil;
        }
      } else {
        const progress = Math.max(
          0,
          Math.min(1, (snapshot.burstCooldownTotal - snapshot.burstCooldownRemaining) / snapshot.burstCooldownTotal)
        );
        this.burstRingCircleEl.style.strokeDashoffset = String(circumference * (1 - progress));
        this.burstInnerEl.className = 'burst-cd-text';
        this.burstInnerEl.textContent = String(Math.ceil(snapshot.burstCooldownRemaining));
      }

      // Show key hints once (mark seen once player completes wave 1 or defeats 8 foes)
      if (!this.hintsSeen && (snapshot.wave > 1 || snapshot.enemiesDefeatedTotal >= 8)) {
        this.hintsSeen = true;
        try {
          localStorage.setItem(HINTS_STORAGE_KEY, 'true');
        } catch {
          // Ignore storage failures.
        }
      }
      this.tapHintEl.classList.toggle('hidden-hint', this.hintsSeen);
    } else {
      this.waveBanner.classList.add('ui-hidden');
      this.bossBar.classList.add('ui-hidden');
    }

    // Persistent radial tree: NEVER destroy/rebuild DOM while on the upgrade screen!
    if (snapshot.screen === 'upgrade') {
      if (this.lastScreen !== 'upgrade' || !this.treeDom) {
        this.lastScreen = 'upgrade';
        this.buildUpgradeTreeDom(snapshot);
      } else {
        this.syncUpgradeTreeDom(snapshot);
      }
      this.lastMuted = muted;
      this.lastReduceMotion = reduceMotion;
      return;
    }

    // Leaving upgrade screen clears persistent tree ref
    if (this.treeDom) {
      this.treeDom = null;
    }

    // Persistent Pause modal: dragging Volume slider or toggling options NEVER destroys DOM!
    if (snapshot.screen === 'paused') {
      if (this.lastScreen !== 'paused' || !this.pauseDom) {
        this.lastScreen = 'paused';
        this.buildPauseDom(snapshot, muted, volume, reduceMotion);
      } else {
        this.syncPauseDom(snapshot, muted, volume, reduceMotion);
      }
      this.lastMuted = muted;
      this.lastReduceMotion = reduceMotion;
      return;
    }

    if (this.pauseDom) {
      this.pauseDom = null;
    }

    if (
      this.lastScreen === snapshot.screen &&
      this.lastMuted === muted &&
      this.lastReduceMotion === reduceMotion
    ) {
      return;
    }

    this.lastScreen = snapshot.screen;
    this.lastMuted = muted;
    this.lastReduceMotion = reduceMotion;
    this.renderOverlay(snapshot, muted);
  }

  private buildUpgradeTreeDom(snapshot: GameSnapshot): void {
    this.overlayContainer.innerHTML = '';

    const el = document.createElement('div');
    el.className = 'screen-overlay dim-overlay tree-split-screen';

    const leftCol = document.createElement('div');
    leftCol.className = 'tree-left-col';

    const stage = document.createElement('div');
    stage.className = 'tree-stage';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'tree-lines-svg');
    svg.setAttribute('viewBox', '0 0 100 100');

    const mapCoord = (v: number) => 50 + v * 46;

    // Subtle concentric guide rings
    [22.1, 39.1].forEach((r, idx) => {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', '50');
      c.setAttribute('cy', '50');
      c.setAttribute('r', String(r));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', idx === 0 ? 'rgba(150,190,245,0.18)' : 'rgba(150,190,245,0.12)');
      c.setAttribute('stroke-width', '0.55');
      svg.appendChild(c);
    });

    const lines = new Map<UpgradeId, SVGLineElement>();
    for (const u of snapshot.upgrades) {
      const line = document.createElementNS(svgNS, 'line');
      const x2 = mapCoord(u.nodeX);
      const y2 = mapCoord(u.nodeY);
      if (!u.requires) {
        line.setAttribute('x1', '50');
        line.setAttribute('y1', '50');
      } else {
        const req = snapshot.upgrades.find((r) => r.id === u.requires);
        line.setAttribute('x1', String(req ? mapCoord(req.nodeX) : 50));
        line.setAttribute('y1', String(req ? mapCoord(req.nodeY) : 50));
      }
      line.setAttribute('x2', String(x2));
      line.setAttribute('y2', String(y2));
      svg.appendChild(line);
      lines.set(u.id, line);
    }
    stage.appendChild(svg);

    const centerEmblem = document.createElement('div');
    centerEmblem.className = 'tree-center-emblem';
    centerEmblem.innerHTML = ICONS.firefly;
    stage.appendChild(centerEmblem);

    const nodes = new Map<UpgradeId, HTMLButtonElement>();
    const nodeIcons = new Map<UpgradeId, HTMLSpanElement>();
    const nodePips = new Map<UpgradeId, HTMLSpanElement[]>();

    for (const u of snapshot.upgrades) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-node';
      btn.dataset.node = u.id;
      btn.setAttribute('aria-label', u.name);
      btn.style.left = `${mapCoord(u.nodeX)}%`;
      btn.style.top = `${mapCoord(u.nodeY)}%`;
      btn.style.setProperty('--node-color', u.color);

      const iconWrap = document.createElement('span');
      iconWrap.className = 'skill-node-icon';
      btn.appendChild(iconWrap);

      const pipsWrap = document.createElement('span');
      pipsWrap.className = 'skill-node-pips';
      const pipsArr: HTMLSpanElement[] = [];
      for (let i = 0; i < u.maxLevel; i++) {
        const pip = document.createElement('span');
        pip.className = 'skill-pip';
        pipsWrap.appendChild(pip);
        pipsArr.push(pip);
      }
      btn.appendChild(pipsWrap);

      // Instant single-click selection on persistent DOM element (ZERO rebuild!)
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.selectedUpgradeId !== u.id) {
          this.selectedUpgradeId = u.id;
          this.actions.onNodeSelect();
          if (this.treeDom?.lastSnapshot) {
            this.syncUpgradeTreeDom(this.treeDom.lastSnapshot);
          }
        }
      });

      stage.appendChild(btn);
      nodes.set(u.id, btn);
      nodeIcons.set(u.id, iconWrap);
      nodePips.set(u.id, pipsArr);
    }

    leftCol.appendChild(stage);

    const legend = document.createElement('div');
    legend.className = 'tree-legend';
    legend.innerHTML = `
      <span><i class="leg-dot leg-green"></i>Can Buy</span>
      <span><i class="leg-dot leg-gray"></i>Need Orbs</span>
      <span><i class="leg-dot leg-red"></i>Locked</span>
    `;
    leftCol.appendChild(legend);

    // Right Column: wave status, orbs, detail card, Next Wave
    const rightCol = document.createElement('div');
    rightCol.className = 'tree-right-col';

    const header = document.createElement('div');
    header.className = 'tree-right-header';

    const waveBadge = document.createElement('div');
    waveBadge.className = 'tree-wave-badge';

    const orbsPill = document.createElement('div');
    orbsPill.className = 'hud-pill pill-gold tree-orbs-pill';
    orbsPill.innerHTML = `${ICONS.orb}<span data-el="orbs">0</span>`;
    const orbsValue = orbsPill.querySelector<HTMLSpanElement>('[data-el="orbs"]')!;

    header.appendChild(waveBadge);
    header.appendChild(orbsPill);

    const detailCard = document.createElement('div');
    detailCard.className = 'tree-detail-card';
    detailCard.innerHTML = `
      <div class="detail-top">
        <div class="detail-name" data-el="name"></div>
        <div class="detail-lv" data-el="lv"></div>
      </div>
      <div class="detail-desc" data-el="desc"></div>
      <div class="detail-cost-row">
        <div class="detail-cost" data-el="cost"></div>
      </div>
      <button type="button" class="btn-primary detail-buy-btn" data-el="buy"></button>
    `;

    const detailName = detailCard.querySelector<HTMLDivElement>('[data-el="name"]')!;
    const detailLv = detailCard.querySelector<HTMLDivElement>('[data-el="lv"]')!;
    const detailDesc = detailCard.querySelector<HTMLDivElement>('[data-el="desc"]')!;
    const detailCost = detailCard.querySelector<HTMLDivElement>('[data-el="cost"]')!;
    const buyBtn = detailCard.querySelector<HTMLButtonElement>('[data-el="buy"]')!;

    buyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const snap = this.treeDom?.lastSnapshot;
      const sel = snap?.upgrades.find((u) => u.id === this.selectedUpgradeId);
      if (!sel || !sel.unlocked || !sel.canAfford || sel.isMaxed) {
        this.actions.onUpgradeDenied();
        return;
      }
      this.actions.onBuyUpgrade(sel.id);
    });

    // Optional Run Mutator Choice Strip (player chooses rule changer after Wave 1!)
    const mutatorWrap = document.createElement('div');
    mutatorWrap.className = 'mutator-panel ui-hidden';
    const mutatorTitle = document.createElement('div');
    mutatorTitle.className = 'mutator-title';
    mutatorTitle.textContent = 'Choose Run Mutator';
    const mutatorGrid = document.createElement('div');
    mutatorGrid.className = 'mutator-grid';
    const mutatorButtons = new Map<MutatorId, HTMLButtonElement>();

    for (const m of snapshot.mutatorChoices) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mutator-chip-btn';
      mBtn.style.setProperty('--mut-color', m.color);
      mBtn.innerHTML = `<div class="mut-name">${m.name}</div><div class="mut-desc">${m.shortDesc}</div>`;
      mBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.actions.onSelectMutator(m.id);
      });
      mutatorGrid.appendChild(mBtn);
      mutatorButtons.set(m.id, mBtn);
    }
    mutatorWrap.appendChild(mutatorTitle);
    mutatorWrap.appendChild(mutatorGrid);

    const nextWaveBtn = document.createElement('button');
    nextWaveBtn.type = 'button';
    nextWaveBtn.className = 'btn-primary next-wave-btn';
    nextWaveBtn.innerHTML = `Next Wave → <span class="key-chip">ENTER</span>`;
    nextWaveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onButtonClick();
      this.actions.onContinueFromUpgrade();
    });

    rightCol.appendChild(header);
    rightCol.appendChild(detailCard);
    rightCol.appendChild(mutatorWrap);
    rightCol.appendChild(nextWaveBtn);

    el.appendChild(leftCol);
    el.appendChild(rightCol);
    this.overlayContainer.appendChild(el);

    this.treeDom = {
      root: el,
      waveBadge,
      orbsValue,
      nodes,
      nodeIcons,
      nodePips,
      lines,
      detailCard,
      detailName,
      detailLv,
      detailDesc,
      detailCost,
      buyBtn,
      nextWaveBtn,
      mutatorWrap,
      mutatorButtons,
      lastSnapshot: snapshot,
    };

    this.syncUpgradeTreeDom(snapshot);
    window.setTimeout(() => nextWaveBtn.focus({ preventScroll: true }), 0);
  }

  private buildPauseDom(snapshot: GameSnapshot, muted: boolean, volume: number, reduceMotion: boolean): void {
    this.overlayContainer.innerHTML = '';
    const volPct = Math.round(volume * 100);
    const el = document.createElement('div');
    el.className = 'screen-overlay dim-overlay';
    el.innerHTML = `
      <div class="modal-card">
        <h2 class="modal-title">Paused</h2>
        <p class="modal-subtitle" data-el="sub"></p>
        <div class="pause-volume-row">
          <label for="volume-slider">Volume</label>
          <input id="volume-slider" class="volume-slider" type="range" min="0" max="100" value="${volPct}" />
          <span data-el="vol-label">${volPct}%</span>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-primary" data-action="resume">Resume <span class="key-chip">ESC</span></button>
          <button type="button" class="btn-secondary" data-action="mute"></button>
          <button type="button" class="btn-secondary" data-action="motion"></button>
          <button type="button" class="btn-secondary" data-action="restart">Restart</button>
        </div>
      </div>
    `;

    const subtitle = el.querySelector<HTMLParagraphElement>('[data-el="sub"]')!;
    const slider = el.querySelector<HTMLInputElement>('#volume-slider')!;
    const volLabel = el.querySelector<HTMLSpanElement>('[data-el="vol-label"]')!;
    const resumeBtn = el.querySelector<HTMLButtonElement>('[data-action="resume"]')!;
    const muteBtn = el.querySelector<HTMLButtonElement>('[data-action="mute"]')!;
    const motionBtn = el.querySelector<HTMLButtonElement>('[data-action="motion"]')!;
    const restartBtn = el.querySelector<HTMLButtonElement>('[data-action="restart"]')!;

    slider.addEventListener('input', () => {
      const val = Number(slider.value);
      volLabel.textContent = `${val}%`;
      this.actions.onVolumeChange(val / 100);
    });
    resumeBtn.addEventListener('click', () => {
      this.actions.onButtonClick();
      this.actions.onTogglePause();
    });
    muteBtn.addEventListener('click', () => this.actions.onToggleMute());
    motionBtn.addEventListener('click', () => {
      this.actions.onButtonClick();
      this.actions.onToggleReduceMotion();
    });
    restartBtn.addEventListener('click', () => {
      this.actions.onButtonClick();
      this.actions.onRestartGame();
    });

    this.overlayContainer.appendChild(el);
    this.pauseDom = { subtitle, slider, volLabel, muteBtn, motionBtn };
    this.syncPauseDom(snapshot, muted, volume, reduceMotion);
    window.setTimeout(() => resumeBtn.focus({ preventScroll: true }), 0);
  }

  private syncPauseDom(snapshot: GameSnapshot, muted: boolean, volume: number, reduceMotion: boolean): void {
    if (!this.pauseDom) return;
    const volPct = Math.round(volume * 100);
    this.pauseDom.subtitle.textContent = `Wave ${snapshot.wave} of ${snapshot.totalWaves} · ${snapshot.orbs} glow orbs`;
    if (document.activeElement !== this.pauseDom.slider) {
      this.pauseDom.slider.value = String(volPct);
    }
    this.pauseDom.volLabel.textContent = `${volPct}%`;
    this.pauseDom.muteBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.pauseDom.motionBtn.textContent = reduceMotion ? 'Reduce Motion: On' : 'Reduce Motion: Off';
  }

  private syncUpgradeTreeDom(snapshot: GameSnapshot): void {
    const refs = this.treeDom;
    if (!refs) return;
    refs.lastSnapshot = snapshot;

    refs.waveBadge.textContent = `WAVE ${snapshot.lastCompletedWave}/${snapshot.totalWaves} CLEAR`;
    refs.orbsValue.textContent = String(snapshot.orbs);

    for (const u of snapshot.upgrades) {
      const btn = refs.nodes.get(u.id);
      const iconEl = refs.nodeIcons.get(u.id);
      const pips = refs.nodePips.get(u.id);
      const line = refs.lines.get(u.id);
      if (!btn || !iconEl || !pips || !line) continue;

      // Clear affordability coloring: green=can buy, red=locked, gray=need orbs, gold=bought/maxed
      btn.classList.toggle('locked', !u.unlocked);
      btn.classList.toggle('affordable', u.unlocked && !u.isMaxed && u.canAfford);
      btn.classList.toggle('unaffordable', u.unlocked && !u.isMaxed && !u.canAfford);
      btn.classList.toggle('maxed', u.isMaxed);
      btn.classList.toggle('bought', u.unlocked && u.level > 0);
      btn.classList.toggle('selected', u.id === this.selectedUpgradeId);

      const wantedIcon = !u.unlocked ? ICONS.lock : getUpgradeIcon(u.id);
      if (iconEl.dataset.iconKey !== (!u.unlocked ? 'lock' : u.id)) {
        iconEl.dataset.iconKey = !u.unlocked ? 'lock' : u.id;
        iconEl.innerHTML = wantedIcon;
      }

      pips.forEach((pip, idx) => {
        pip.classList.toggle('filled', idx < u.level);
      });

      const lineColor = u.level > 0
        ? u.color
        : u.unlocked && u.requires
        ? 'rgba(255,235,160,0.58)'
        : 'rgba(155,185,230,0.28)';
      line.setAttribute('stroke', lineColor);
      line.setAttribute('stroke-width', u.level > 0 ? '1.6' : '0.95');
      if (!u.unlocked && u.requires) {
        line.setAttribute('stroke-dasharray', '2 2');
      } else {
        line.removeAttribute('stroke-dasharray');
      }
    }

    const selected: UpgradeSnapshot =
      snapshot.upgrades.find((u) => u.id === this.selectedUpgradeId) ??
      snapshot.upgrades[0];

    refs.detailCard.style.setProperty('--node-accent', selected.color);
    refs.detailName.textContent = selected.name;
    refs.detailLv.textContent = selected.isMaxed ? 'MAX' : `Lv ${selected.level}/${selected.maxLevel}`;
    refs.detailDesc.textContent = `${selected.shortDesc} · ${selected.detailText}`;
    refs.detailCost.innerHTML = selected.isMaxed
      ? 'Completed'
      : `${ICONS.orb}<span>${selected.cost} orbs</span>`;

    // Show Mutator Picker once after Wave 1 so player shapes the run!
    const showMutatorPicker = snapshot.lastCompletedWave === 1 && !snapshot.mutatorChosen;
    refs.mutatorWrap.classList.toggle('ui-hidden', !showMutatorPicker);

    if (selected.isMaxed) {
      refs.buyBtn.textContent = 'Max';
      refs.buyBtn.disabled = true;
    } else if (!selected.unlocked) {
      const reqName =
        snapshot.upgrades.find((r) => r.id === selected.requires)?.name ?? 'previous node';
      refs.buyBtn.textContent = `Locked · Unlock ${reqName}`;
      refs.buyBtn.disabled = true;
    } else if (!selected.canAfford) {
      refs.buyBtn.textContent = 'Need orbs';
      refs.buyBtn.disabled = true;
    } else {
      refs.buyBtn.textContent = 'Buy';
      refs.buyBtn.disabled = false;
    }
  }

  private renderOverlay(snapshot: GameSnapshot, muted: boolean): void {
    this.overlayContainer.innerHTML = '';

    if (snapshot.screen === 'start') {
      const el = document.createElement('div');
      el.className = 'screen-overlay start-overlay';
      el.innerHTML = `
        <div class="start-top-bar">
          <button type="button" class="icon-btn" data-action="mute" aria-label="Toggle sound">${muted ? ICONS.soundOff : ICONS.soundOn}</button>
        </div>
        <div class="start-header">
          <div class="title-kicker">Night Forest Defense</div>
          <h1 class="game-title">The Last Firefly</h1>
        </div>
        <div class="start-footer">
          <p class="story-line">Aim with mouse and hold left click to strike closing shadows. Guard the glowing circle for 8 waves.</p>
          <span class="milestone-tag">8 Waves · 4 Shadow Types · Radial Skill Tree</span>
          <button type="button" class="btn-primary play-cta" data-action="start">Play <span class="key-chip">ENTER</span></button>
        </div>
      `;
      const startBtn = el.querySelector<HTMLButtonElement>('[data-action="start"]')!;
      el.querySelector('[data-action="mute"]')?.addEventListener('click', () => this.actions.onToggleMute());
      startBtn.addEventListener('click', () => {
        this.actions.onButtonClick();
        this.actions.onStartGame();
      });
      this.overlayContainer.appendChild(el);
      window.setTimeout(() => startBtn.focus({ preventScroll: true }), 0);
      return;
    }

    if (snapshot.screen === 'waveClear') {
      const el = document.createElement('div');
      el.className = 'screen-overlay clear-overlay';
      el.innerHTML = `
        <div class="clear-title">CLEAR!</div>
        <div class="clear-sub">The circle holds</div>
      `;
      this.overlayContainer.appendChild(el);
      return;
    }

    if (snapshot.screen === 'victory') {
      const el = document.createElement('div');
      el.className = 'screen-overlay dim-overlay';
      const hlHtml = snapshot.highlights
        .map((h) => `<div class="highlight-row"><span>${h.label}</span><strong>${h.value}</strong></div>`)
        .join('');
      el.innerHTML = `
        <div class="modal-card victory-card end-card">
          <div class="rank-badge rank-${snapshot.rank}">RANK ${snapshot.rank}</div>
          <h2 class="modal-title">The Forest Shines</h2>
          <p class="modal-subtitle">Score: <strong>${snapshot.score.toLocaleString()}</strong> · ${snapshot.activeMutator.name} · ${formatTime(snapshot.timeSurvived)}</p>
          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-val">${snapshot.enemiesDefeatedTotal}</div>
              <div class="stat-lbl">Cleared</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${snapshot.maxCombo}</div>
              <div class="stat-lbl">Best Combo</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${snapshot.orbsEarnedTotal}</div>
              <div class="stat-lbl">Total Orbs</div>
            </div>
          </div>
          <div class="highlights-box">${hlHtml}</div>
          <div class="modal-actions">
            <button class="btn-primary" data-action="restart">Play Again</button>
          </div>
        </div>
      `;
      const restartBtn = el.querySelector<HTMLButtonElement>('[data-action="restart"]')!;
      restartBtn.addEventListener('click', () => {
        this.actions.onButtonClick();
        this.actions.onRestartGame();
      });
      this.overlayContainer.appendChild(el);
      window.setTimeout(() => restartBtn.focus({ preventScroll: true }), 0);
      return;
    }

    if (snapshot.screen === 'gameover') {
      const el = document.createElement('div');
      el.className = 'screen-overlay dim-overlay';
      const hlHtml = snapshot.highlights
        .map((h) => `<div class="highlight-row"><span>${h.label}</span><strong>${h.value}</strong></div>`)
        .join('');
      el.innerHTML = `
        <div class="modal-card gameover-card end-card">
          <div class="rank-badge rank-${snapshot.rank}">RANK ${snapshot.rank}</div>
          <h2 class="modal-title">The Glow Faded</h2>
          <p class="modal-subtitle">Score: <strong>${snapshot.score.toLocaleString()}</strong> · ${snapshot.activeMutator.name}</p>
          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-val">${snapshot.wave}/${snapshot.totalWaves}</div>
              <div class="stat-lbl">Wave</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${snapshot.enemiesDefeatedTotal}</div>
              <div class="stat-lbl">Cleared</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${snapshot.maxCombo}</div>
              <div class="stat-lbl">Best Combo</div>
            </div>
          </div>
          <div class="highlights-box">${hlHtml}</div>
          <div class="modal-actions">
            <button type="button" class="btn-primary" data-action="restart">Restart</button>
          </div>
        </div>
      `;
      const restartBtn = el.querySelector<HTMLButtonElement>('[data-action="restart"]')!;
      restartBtn.addEventListener('click', () => {
        this.actions.onButtonClick();
        this.actions.onRestartGame();
      });
      this.overlayContainer.appendChild(el);
      window.setTimeout(() => restartBtn.focus({ preventScroll: true }), 0);
    }
  }
}
