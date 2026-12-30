import Phaser from 'phaser';
import './style.css';
import { WORLD_CONFIG } from './game/config';
import { GameSimulation } from './game/simulation';
import type { UpgradeId } from './game/types';
import { SoundEngine } from './audio/SoundEngine';
import { GameScene } from './render/GameScene';
import { HudController } from './ui/HudController';

const gameRoot = document.getElementById('game-root');
const uiLayer = document.getElementById('ui-layer');

if (!gameRoot || !uiLayer) {
  throw new Error('Missing #game-root or #ui-layer container');
}

const REDUCE_MOTION_KEY = 'the-last-firefly-reduce-motion';

const sim = new GameSimulation();
const soundEngine = new SoundEngine();

let reduceMotion = false;
try {
  reduceMotion = localStorage.getItem(REDUCE_MOTION_KEY) === 'true';
} catch {
  reduceMotion = false;
}

let sceneRef: GameScene | null = null;

const hud = new HudController(uiLayer, {
  onStartGame: () => {
    soundEngine.unlock();
    sim.startNewGame();
    sceneRef?.forceSyncSnapshot();
  },
  onRestartGame: () => {
    soundEngine.unlock();
    sim.startNewGame();
    sceneRef?.forceSyncSnapshot();
  },
  onTogglePause: () => {
    soundEngine.unlock();
    sim.togglePause();
    sceneRef?.forceSyncSnapshot();
  },
  onToggleMute: () => {
    soundEngine.unlock();
    soundEngine.toggleMute();
    sceneRef?.forceSyncSnapshot();
  },
  onToggleReduceMotion: () => {
    reduceMotion = !reduceMotion;
    try {
      localStorage.setItem(REDUCE_MOTION_KEY, String(reduceMotion));
    } catch {
      // Ignore storage errors.
    }
    sceneRef?.setReduceMotion(reduceMotion);
    sceneRef?.forceSyncSnapshot();
  },
  onVolumeChange: (volume: number) => {
    soundEngine.unlock();
    soundEngine.setVolume(volume);
    sceneRef?.forceSyncSnapshot();
  },
  onLightBurst: () => {
    soundEngine.unlock();
    sim.triggerLightBurst();
    sceneRef?.forceSyncSnapshot();
  },
  onBuyUpgrade: (id: UpgradeId) => {
    soundEngine.unlock();
    sim.purchaseUpgrade(id);
    sceneRef?.forceSyncSnapshot();
  },
  onSelectMutator: (id) => {
    soundEngine.unlock();
    sim.selectMutator(id);
    sceneRef?.forceSyncSnapshot();
  },
  onNodeSelect: () => {
    soundEngine.unlock();
    soundEngine.playNodeSelect();
  },
  onButtonClick: () => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
  },
  onUpgradeDenied: () => {
    soundEngine.unlock();
    soundEngine.playLocked();
  },
  onContinueFromUpgrade: () => {
    soundEngine.unlock();
    sim.continueFromUpgrade();
    sceneRef?.forceSyncSnapshot();
  },
});

const scene = new GameScene(sim, soundEngine, {
  onSnapshot: (snapshot) => hud.render(snapshot, soundEngine.isMuted(), soundEngine.getVolume(), reduceMotion),
  onUnlockAudio: () => soundEngine.unlock(),
});
scene.setReduceMotion(reduceMotion);
sceneRef = scene;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: gameRoot,
  width: WORLD_CONFIG.width,
  height: WORLD_CONFIG.height,
  backgroundColor: '#040a16',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    powerPreference: 'high-performance',
  },
  scene: [scene],
};

const game = new Phaser.Game(config);

// Ensure clean resize across desktop resolutions (1366x768, 1920x1080, etc.)
window.addEventListener('resize', () => {
  game.scale.refresh();
});

// Pause gently if player switches tabs or backgrounds the browser on mobile
document.addEventListener('visibilitychange', () => {
  if (document.hidden && sim.screen === 'playing') {
    sim.setPaused(true);
    sceneRef?.forceSyncSnapshot();
  }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  soundEngine.destroy();
  game.destroy(true);
});
