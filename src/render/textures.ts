import Phaser from 'phaser';
import { WORLD_CONFIG } from '../game/config';

export const TEX = {
  FOREST_BG: 'forest-bg',
  SACRED_SIGIL: 'sacred-sigil',
  CIRCLE_GLOW: 'circle-glow',
  CIRCLE_RING: 'circle-ring',
  FIREFLY_BODY: 'firefly-body',
  FIREFLY_WING: 'firefly-wing',
  BOLT: 'bolt',
  BOLT_CRIT: 'bolt-crit',
  HIT_SPARKLE: 'hit-sparkle',
  SHADOW_WISP: 'shadow-wisp',
  FAST_MOTH_BODY: 'fast-moth-body',
  FAST_MOTH_WING: 'fast-moth-wing',
  HEAVY_BEETLE: 'heavy-beetle',
  SHADOW_OWL_BODY: 'shadow-owl-body',
  SHADOW_OWL_WING: 'shadow-owl-wing',
  GLOW_ORB: 'glow-orb',
  PARTICLE_SOFT: 'particle-soft',
  BURST_RING: 'burst-ring',
  EMBER_RING: 'ember-ring',
  TAP_RIPPLE: 'tap-ripple',
  RUNE_RAPID: 'rune-rapid',
  RUNE_FROST: 'rune-frost',
  RUNE_NOVA: 'rune-nova',
  RUNE_HEAL: 'rune-heal',
  AIM_RETICLE: 'aim-reticle',
} as const;

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  canvasTex.refresh();
}

export function generateTextures(scene: Phaser.Scene): void {
  const { width, height, centerX, centerY, circleRadius } = WORLD_CONFIG;

  // 1. Enchanted deep-blue wide 16:9 forest clearing in slight perspective
  createCanvasTexture(scene, TEX.FOREST_BG, width, height, (ctx, w, h) => {
    const sky = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, w * 0.62);
    sky.addColorStop(0, '#1a365f');
    sky.addColorStop(0.32, '#102446');
    sky.addColorStop(0.68, '#09162d');
    sky.addColorStop(1, '#040a16');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft moonlit haze descending from upper canopy
    const mist = ctx.createRadialGradient(centerX, 95, 20, centerX, 95, 480);
    mist.addColorStop(0, 'rgba(130, 182, 248, 0.16)');
    mist.addColorStop(1, 'rgba(130, 182, 248, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, w, h);

    // Distant stars visible through upper canopy gap
    for (let i = 0; i < 64; i++) {
      const sx = ((i * 211) % (w - 40)) + 20;
      const sy = ((i * 89) % 210) + 10;
      const sr = i % 4 === 0 ? 1.6 : 0.95;
      ctx.fillStyle = `rgba(220, 236, 255, ${0.14 + (i % 5) * 0.05})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Continuous full-height distant forest trunks framing the wide clearing
    const distantTrunks: Array<{ x: number; w: number; lean: number; alpha: number; color: string }> = [
      { x: 46, w: 46, lean: -10, alpha: 0.78, color: '#061226' },
      { x: 118, w: 30, lean: 12, alpha: 0.56, color: '#07162e' },
      { x: 186, w: 22, lean: -8, alpha: 0.36, color: '#091b36' },
      { x: 256, w: 18, lean: 6, alpha: 0.22, color: '#0b1e3b' },
      { x: 342, w: 15, lean: -5, alpha: 0.16, color: '#0b1f3d' },
      { x: 938, w: 15, lean: 5, alpha: 0.16, color: '#0b1f3d' },
      { x: 1024, w: 18, lean: -6, alpha: 0.22, color: '#0b1e3b' },
      { x: 1094, w: 24, lean: 8, alpha: 0.36, color: '#091b36' },
      { x: 1162, w: 32, lean: -12, alpha: 0.56, color: '#07162e' },
      { x: 1234, w: 48, lean: 10, alpha: 0.78, color: '#061226' },
    ];
    for (const tr of distantTrunks) {
      ctx.save();
      ctx.globalAlpha = tr.alpha;
      ctx.fillStyle = tr.color;
      ctx.beginPath();
      ctx.moveTo(tr.x - tr.w * 0.65, h + 30);
      ctx.quadraticCurveTo(tr.x + tr.lean * 0.5 - tr.w * 0.45, h * 0.5, tr.x + tr.lean - tr.w * 0.32, -30);
      ctx.lineTo(tr.x + tr.lean + tr.w * 0.32, -30);
      ctx.quadraticCurveTo(tr.x + tr.lean * 0.5 + tr.w * 0.45, h * 0.5, tr.x + tr.w * 0.65, h + 30);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Wide elliptical mossy stone clearing floor in slight perspective
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(1, WORLD_CONFIG.arenaPerspectiveY);

    const clearing = ctx.createRadialGradient(0, 0, circleRadius * 0.5, 0, 0, 520);
    clearing.addColorStop(0, 'rgba(46, 72, 118, 0.58)');
    clearing.addColorStop(0.56, 'rgba(24, 44, 78, 0.38)');
    clearing.addColorStop(1, 'rgba(8, 20, 38, 0)');
    ctx.fillStyle = clearing;
    ctx.beginPath();
    ctx.arc(0, 0, 520, 0, Math.PI * 2);
    ctx.fill();

    // Carved concentric stone rings on the perspective clearing floor
    ctx.strokeStyle = 'rgba(160, 198, 248, 0.16)';
    ctx.lineWidth = 2.6;
    [230, 355, 455].forEach((r) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle radial flagstone seams
    ctx.strokeStyle = 'rgba(130, 170, 222, 0.1)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 230, Math.sin(a) * 230);
      ctx.lineTo(Math.cos(a) * 455, Math.sin(a) * 455);
      ctx.stroke();
    }
    ctx.restore();

    // Soft atmospheric canopy along the top edge
    const canopy = ctx.createLinearGradient(0, 0, 0, 165);
    canopy.addColorStop(0, 'rgba(3, 10, 24, 0.82)');
    canopy.addColorStop(0.55, 'rgba(6, 17, 36, 0.24)');
    canopy.addColorStop(1, 'rgba(6, 17, 36, 0)');
    ctx.fillStyle = canopy;
    ctx.fillRect(0, 0, w, 165);

    // Warm forest stone lanterns framing the wide elliptical clearing
    const drawLantern = (lx: number, ly: number, scale: number) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.scale(scale, scale);

      const halo = ctx.createRadialGradient(0, -10, 2, 0, -10, 56);
      halo.addColorStop(0, 'rgba(255, 212, 110, 0.36)');
      halo.addColorStop(0.45, 'rgba(255, 164, 72, 0.14)');
      halo.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0d1a30';
      ctx.fillRect(-5, 0, 10, 24);
      ctx.fillStyle = '#162845';
      ctx.fillRect(-9, -18, 18, 18);
      ctx.fillStyle = '#ffd57a';
      ctx.fillRect(-5, -13, 10, 9);
      ctx.fillStyle = '#0b172c';
      ctx.beginPath();
      ctx.moveTo(-15, -18);
      ctx.lineTo(0, -28);
      ctx.lineTo(15, -18);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    drawLantern(265, 200, 0.85);
    drawLantern(1015, 200, 0.85);
    drawLantern(145, 392, 0.96);
    drawLantern(1135, 392, 0.96);
    drawLantern(240, 610, 1.05);
    drawLantern(1040, 610, 1.05);

    // Foreground edge trunks
    const drawTrunk = (x: number, trunkW: number, lean: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - trunkW * 0.72, h + 20);
      ctx.quadraticCurveTo(x + lean * 0.5 - trunkW * 0.42, h * 0.5, x + lean - trunkW * 0.3, -20);
      ctx.lineTo(x + lean + trunkW * 0.3, -20);
      ctx.quadraticCurveTo(x + lean * 0.5 + trunkW * 0.42, h * 0.5, x + trunkW * 0.72, h + 20);
      ctx.closePath();
      ctx.fill();
    };
    drawTrunk(14, 58, -8, '#040b18');
    drawTrunk(w - 14, 60, 8, '#040b18');

    // Corner ferns
    const drawFern = (cx: number, cy: number, dir: number, scale: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(dir * scale, scale);
      ctx.fillStyle = 'rgba(10, 28, 48, 0.88)';
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate(-0.65 + i * 0.24);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(38, -16, 78, -2);
        ctx.quadraticCurveTo(36, 12, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    drawFern(-8, h - 18, 1, 1.3);
    drawFern(w + 8, h - 18, -1, 1.3);
    drawFern(-10, 38, 1, 1.05);
    drawFern(w + 10, 38, -1, 1.05);

    // Subtle outer vignette
    const vig = ctx.createRadialGradient(centerX, centerY, h * 0.35, centerX, centerY, w * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(2, 6, 16, 0.54)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  });

  // 2. Large geometric sacred star sigil rotating gently in perspective
  createCanvasTexture(scene, TEX.SACRED_SIGIL, 700, 700, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = 320;

    ctx.strokeStyle = 'rgba(255, 224, 136, 0.16)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(155, 210, 255, 0.13)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 2; s++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((s * Math.PI) / 4);
      const half = r * 0.68;
      ctx.strokeStyle = s === 0 ? 'rgba(255, 218, 120, 0.18)' : 'rgba(160, 200, 255, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-half, -half, half * 2, half * 2);
      ctx.restore();
    }
  });

  // 3. Warm yellow ambient glow behind the guardian circle
  createCanvasTexture(scene, TEX.CIRCLE_GLOW, 390, 390, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, w / 2);
    g.addColorStop(0, 'rgba(255, 232, 130, 0.56)');
    g.addColorStop(0.28, 'rgba(255, 200, 74, 0.28)');
    g.addColorStop(0.6, 'rgba(245, 164, 48, 0.09)');
    g.addColorStop(1, 'rgba(245, 164, 48, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  // 4. Guardian circle ring with warm rune accents
  createCanvasTexture(scene, TEX.CIRCLE_RING, 180, 180, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = circleRadius;

    const fill = ctx.createRadialGradient(cx, cy, 6, cx, cy, r);
    fill.addColorStop(0, 'rgba(255, 240, 168, 0.3)');
    fill.addColorStop(0.75, 'rgba(255, 208, 92, 0.15)');
    fill.addColorStop(1, 'rgba(255, 188, 66, 0.28)');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 224, 122, 0.48)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fff2b2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 245, 198, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 9]);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fff7cc';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 5. Firefly wing (~2x larger, pearlescent iridescent membrane)
  createCanvasTexture(scene, TEX.FIREFLY_WING, 64, 36, (ctx, _w, h) => {
    const g = ctx.createRadialGradient(14, h / 2, 2, 32, h / 2, 30);
    g.addColorStop(0, 'rgba(255, 253, 224, 0.92)');
    g.addColorStop(0.55, 'rgba(210, 240, 255, 0.56)');
    g.addColorStop(1, 'rgba(180, 220, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(32, h / 2, 28, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 252, 224, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(32, h / 2, 25, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 6. Firefly hero body (~2x bigger, unmistakable warm lantern silhouette!)
  createCanvasTexture(scene, TEX.FIREFLY_BODY, 108, 108, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    // Rich golden outer aura
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 50);
    halo.addColorStop(0, 'rgba(255, 248, 185, 0.95)');
    halo.addColorStop(0.32, 'rgba(255, 210, 74, 0.52)');
    halo.addColorStop(0.68, 'rgba(255, 178, 42, 0.16)');
    halo.addColorStop(1, 'rgba(255, 165, 30, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();

    // Glowing amber lantern abdomen (trailing left)
    const tail = ctx.createRadialGradient(cx - 10, cy, 2, cx - 8, cy, 20);
    tail.addColorStop(0, '#fffef0');
    tail.addColorStop(0.5, '#ffe066');
    tail.addColorStop(1, '#e68a0c');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy, 17, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 250, 210, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cute warm-brown carapace thorax & head (facing +X)
    ctx.fillStyle = '#332414';
    ctx.beginPath();
    ctx.ellipse(cx + 10, cy, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffde88';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Expressive warm bright eyes
    ctx.fillStyle = '#fff3b8';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 4.2, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy + 4.2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Delicate curved antennae with glowing tips
    ctx.strokeStyle = '#ffe596';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 19, cy - 4);
    ctx.quadraticCurveTo(cx + 28, cy - 12, cx + 33, cy - 14);
    ctx.moveTo(cx + 19, cy + 4);
    ctx.quadraticCurveTo(cx + 28, cy + 12, cx + 33, cy + 14);
    ctx.stroke();

    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(cx + 33, cy - 14, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 33, cy + 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 7. Light bolt with elongated glowing comet tail
  createCanvasTexture(scene, TEX.BOLT, 72, 26, (ctx, _w, h) => {
    const cy = h / 2;
    const tail = ctx.createLinearGradient(4, cy, 62, cy);
    tail.addColorStop(0, 'rgba(255, 200, 72, 0)');
    tail.addColorStop(0.6, 'rgba(255, 218, 102, 0.55)');
    tail.addColorStop(1, 'rgba(255, 255, 232, 0.96)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(62, cy);
    ctx.lineTo(4, cy - 5.5);
    ctx.lineTo(4, cy + 5.5);
    ctx.closePath();
    ctx.fill();

    // Bright star tip
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath();
    ctx.moveTo(70, cy);
    ctx.lineTo(61, cy - 3);
    ctx.lineTo(59, cy - 9);
    ctx.lineTo(56, cy - 3);
    ctx.lineTo(48, cy);
    ctx.lineTo(56, cy + 3);
    ctx.lineTo(59, cy + 9);
    ctx.lineTo(61, cy + 3);
    ctx.closePath();
    ctx.fill();
  });

  // 8. Critical bolt (larger blazing star comet)
  createCanvasTexture(scene, TEX.BOLT_CRIT, 86, 34, (ctx, _w, h) => {
    const cy = h / 2;
    const tail = ctx.createLinearGradient(4, cy, 72, cy);
    tail.addColorStop(0, 'rgba(255, 160, 48, 0)');
    tail.addColorStop(0.55, 'rgba(255, 206, 72, 0.72)');
    tail.addColorStop(1, 'rgba(255, 255, 255, 1)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(74, cy);
    ctx.lineTo(4, cy - 8);
    ctx.lineTo(4, cy + 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(84, cy);
    ctx.lineTo(72, cy - 4);
    ctx.lineTo(69, cy - 13);
    ctx.lineTo(66, cy - 4);
    ctx.lineTo(54, cy);
    ctx.lineTo(66, cy + 4);
    ctx.lineTo(69, cy + 13);
    ctx.lineTo(72, cy + 4);
    ctx.closePath();
    ctx.fill();
  });

  // 9. Crisp 4-point impact sparkle (✦)
  createCanvasTexture(scene, TEX.HIT_SPARKLE, 36, 36, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.quadraticCurveTo(cx + 3, cy - 3, w - 2, cy);
    ctx.quadraticCurveTo(cx + 3, cy + 3, cx, h - 2);
    ctx.quadraticCurveTo(cx - 3, cy + 3, 2, cy);
    ctx.quadraticCurveTo(cx - 3, cy - 3, cx, 2);
    ctx.closePath();
    ctx.fill();
  });

  // 10. Enemy 1 — Shadow Wisp (vivid rim outline + bright cyan-mint glowing eyes)
  createCanvasTexture(scene, TEX.SHADOW_WISP, 68, 68, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    const aura = ctx.createRadialGradient(cx, cy, 6, cx, cy, 31);
    aura.addColorStop(0, 'rgba(128, 96, 224, 0.62)');
    aura.addColorStop(0.62, 'rgba(44, 28, 88, 0.42)');
    aura.addColorStop(1, 'rgba(12, 10, 28, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 31, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(cx + 3, cy - 2, 2, cx, cy, 22);
    body.addColorStop(0, '#4a3582');
    body.addColorStop(0.55, '#1f1542');
    body.addColorStop(1, '#0d0820');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(cx + 17, cy);
    ctx.bezierCurveTo(cx + 17, cy - 17, cx - 2, cy - 18, cx - 19, cy - 7);
    ctx.quadraticCurveTo(cx - 27, cy - 2, cx - 17, cy);
    ctx.quadraticCurveTo(cx - 26, cy + 5, cx - 18, cy + 9);
    ctx.bezierCurveTo(cx - 2, cy + 18, cx + 17, cy + 17, cx + 17, cy);
    ctx.closePath();
    ctx.fill();

    // Bright readable silhouette rim
    ctx.strokeStyle = 'rgba(182, 162, 255, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Bright glowing cyan-mint eyes
    ctx.fillStyle = '#7affff';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy - 5.2, 4.4, 3.1, 0.22, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, cy + 5.2, 4.4, 3.1, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 9.2, cy - 5.2, 1.7, 0, Math.PI * 2);
    ctx.arc(cx + 9.2, cy + 5.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 11. Enemy 2 — Dusk Moth (bright magenta rim wings + luminous pink eyes)
  createCanvasTexture(scene, TEX.FAST_MOTH_WING, 36, 26, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h / 2, w, h / 2);
    g.addColorStop(0, 'rgba(84, 42, 128, 0.96)');
    g.addColorStop(0.6, 'rgba(168, 76, 212, 0.9)');
    g.addColorStop(1, 'rgba(255, 162, 245, 0.72)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(2, h / 2);
    ctx.bezierCurveTo(10, 0, 29, 2, 34, h / 2 + 2);
    ctx.bezierCurveTo(23, h - 2, 12, h - 3, 2, h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 194, 255, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  });

  createCanvasTexture(scene, TEX.FAST_MOTH_BODY, 50, 50, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 23);
    halo.addColorStop(0, 'rgba(218, 118, 255, 0.55)');
    halo.addColorStop(1, 'rgba(218, 118, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#321850';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 11.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2a8ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#ffc9ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 2);
    ctx.quadraticCurveTo(cx + 15, cy - 8, cx + 19, cy - 10);
    ctx.moveTo(cx + 8, cy + 2);
    ctx.quadraticCurveTo(cx + 15, cy + 8, cx + 19, cy + 10);
    ctx.stroke();

    ctx.fillStyle = '#ff6ef0';
    ctx.beginPath();
    ctx.arc(cx + 7, cy - 2.8, 2.7, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy + 2.8, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 7.6, cy - 2.8, 1.1, 0, Math.PI * 2);
    ctx.arc(cx + 7.6, cy + 2.8, 1.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // 12. Enemy 3 — Gloom Beetle (bright ice-blue rim + glowing fiery amber eyes)
  createCanvasTexture(scene, TEX.HEAVY_BEETLE, 82, 82, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 38);
    aura.addColorStop(0, 'rgba(64, 130, 200, 0.52)');
    aura.addColorStop(1, 'rgba(10, 18, 38, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6da6e0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    [-12, 0, 12].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(cx + offset - 2, cy - 15);
      ctx.lineTo(cx + offset + 3, cy - 26);
      ctx.moveTo(cx + offset - 2, cy + 15);
      ctx.lineTo(cx + offset + 3, cy + 26);
      ctx.stroke();
    });

    const shell = ctx.createRadialGradient(cx + 4, cy - 4, 4, cx, cy, 26);
    shell.addColorStop(0, '#456499');
    shell.addColorStop(0.55, '#1d2d52');
    shell.addColorStop(1, '#0d162c');
    ctx.fillStyle = shell;
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy, 22, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9be0ff';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.strokeStyle = '#ffd170';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 232, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx - 4, cy, 13, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    ctx.fillStyle = '#142038';
    ctx.strokeStyle = '#b9e4ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + 14, cy - 8);
    ctx.quadraticCurveTo(cx + 31, cy - 12, cx + 33, cy - 3);
    ctx.quadraticCurveTo(cx + 24, cy - 6, cx + 16, cy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 14, cy + 8);
    ctx.quadraticCurveTo(cx + 31, cy + 12, cx + 33, cy + 3);
    ctx.quadraticCurveTo(cx + 24, cy + 6, cx + 16, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff9933';
    ctx.beginPath();
    ctx.arc(cx + 13, cy - 7, 3.8, 0, Math.PI * 2);
    ctx.arc(cx + 13, cy + 7, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5c0';
    ctx.beginPath();
    ctx.arc(cx + 13.8, cy - 7, 1.6, 0, Math.PI * 2);
    ctx.arc(cx + 13.8, cy + 7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // 13. Boss — The Shadow Owl (bright violet-gold outline + blazing eyes)
  createCanvasTexture(scene, TEX.SHADOW_OWL_WING, 94, 56, (ctx, _w, h) => {
    const g = ctx.createLinearGradient(0, h / 2, 92, h / 2);
    g.addColorStop(0, '#1e1640');
    g.addColorStop(0.55, '#3b2870');
    g.addColorStop(1, '#7a52b8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(4, h * 0.45);
    ctx.quadraticCurveTo(38, 0, 90, h * 0.34);
    ctx.lineTo(75, h * 0.62);
    ctx.lineTo(82, h * 0.8);
    ctx.lineTo(54, h * 0.78);
    ctx.lineTo(42, h * 0.92);
    ctx.lineTo(18, h * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 186, 255, 0.9)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  });

  createCanvasTexture(scene, TEX.SHADOW_OWL_BODY, 118, 118, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    // Dark boss aura
    const aura = ctx.createRadialGradient(cx, cy, 16, cx, cy, 56);
    aura.addColorStop(0, 'rgba(148, 56, 180, 0.48)');
    aura.addColorStop(0.6, 'rgba(30, 14, 58, 0.45)');
    aura.addColorStop(1, 'rgba(8, 4, 20, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fill();

    // Owl torso (faces downward/target nicely)
    const body = ctx.createRadialGradient(cx, cy - 6, 8, cx, cy, 40);
    body.addColorStop(0, '#3e2968');
    body.addColorStop(0.6, '#1a1136');
    body.addColorStop(1, '#090616');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 31, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(204, 152, 255, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Feather ear horns
    ctx.fillStyle = '#181030';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 22);
    ctx.lineTo(cx - 38, cy - 48);
    ctx.lineTo(cx - 8, cy - 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 22, cy - 22);
    ctx.lineTo(cx + 38, cy - 48);
    ctx.lineTo(cx + 8, cy - 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chest crescent rune
    ctx.strokeStyle = 'rgba(255, 198, 92, 0.62)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 15, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    // Curved beak
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 6);
    ctx.lineTo(cx + 6, cy - 6);
    ctx.lineTo(cx, cy + 5);
    ctx.closePath();
    ctx.fill();

    // Fierce glowing golden-crimson owl eyes
    ctx.fillStyle = '#ff6b4a';
    ctx.beginPath();
    ctx.ellipse(cx - 13, cy - 13, 8.5, 6.5, -0.18, 0, Math.PI * 2);
    ctx.ellipse(cx + 13, cy - 13, 8.5, 6.5, 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe994';
    ctx.beginPath();
    ctx.arc(cx - 13, cy - 13, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 13, cy - 13, 4.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 14. Glow orb currency
  createCanvasTexture(scene, TEX.GLOW_ORB, 36, 36, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 16);
    g.addColorStop(0, 'rgba(255, 255, 232, 1)');
    g.addColorStop(0.28, 'rgba(255, 224, 96, 0.94)');
    g.addColorStop(0.62, 'rgba(255, 186, 48, 0.42)');
    g.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffde6';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 15. Soft radial particle
  createCanvasTexture(scene, TEX.PARTICLE_SOFT, 24, 24, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 12);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.5)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // 16. Light Burst shockwave ring
  createCanvasTexture(scene, TEX.BURST_RING, 256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 88, cx, cy, 124);
    g.addColorStop(0, 'rgba(255, 244, 178, 0)');
    g.addColorStop(0.55, 'rgba(255, 232, 130, 0.55)');
    g.addColorStop(0.82, 'rgba(255, 250, 210, 0.94)');
    g.addColorStop(1, 'rgba(255, 210, 78, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.fill();
  });

  // 17. Ember Bloom splash ring
  createCanvasTexture(scene, TEX.EMBER_RING, 180, 180, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 86);
    g.addColorStop(0, 'rgba(255, 224, 120, 0.75)');
    g.addColorStop(0.55, 'rgba(255, 118, 42, 0.45)');
    g.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.fill();
  });

  // 18. Tap aim ripple
  createCanvasTexture(scene, TEX.TAP_RIPPLE, 64, 64, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(255, 236, 152, 0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 19. Subtle glowing aim reticle for crisp manual PC aiming
  createCanvasTexture(scene, TEX.AIM_RETICLE, 48, 48, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(255, 236, 158, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy); ctx.lineTo(cx - 9, cy);
    ctx.moveTo(cx + 9, cy); ctx.lineTo(cx + 19, cy);
    ctx.moveTo(cx, cy - 19); ctx.lineTo(cx, cy - 9);
    ctx.moveTo(cx, cy + 9); ctx.lineTo(cx, cy + 19);
    ctx.stroke();
    ctx.fillStyle = '#fff8c8';
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 20. Shootable Power Runes (Rapid Fire, Frost, Golden Nova, Heart Bloom)
  const drawRune = (key: string, glowColor: string, ringColor: string, drawIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number) => void) => {
    createCanvasTexture(scene, key, 64, 64, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 30);
      halo.addColorStop(0, glowColor);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(10, 20, 42, 0.88)';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      drawIcon(ctx, cx, cy);
    });
  };

  drawRune(TEX.RUNE_RAPID, 'rgba(85, 226, 255, 0.72)', '#7ceeff', (ctx, cx, cy) => {
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 10);
    ctx.lineTo(cx - 6, cy + 1);
    ctx.lineTo(cx, cy + 1);
    ctx.lineTo(cx - 2, cy + 10);
    ctx.lineTo(cx + 7, cy - 2);
    ctx.lineTo(cx + 1, cy - 2);
    ctx.closePath();
    ctx.fill();
  });

  drawRune(TEX.RUNE_FROST, 'rgba(130, 210, 255, 0.72)', '#b4e4ff', (ctx, cx, cy) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.stroke();
      ctx.restore();
    }
  });

  drawRune(TEX.RUNE_NOVA, 'rgba(255, 214, 72, 0.8)', '#ffe878', (ctx, cx, cy) => {
    ctx.fillStyle = '#fff5be';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 11 : 4.5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  drawRune(TEX.RUNE_HEAL, 'rgba(105, 240, 168, 0.72)', '#7affbe', (ctx, cx, cy) => {
    ctx.fillStyle = '#d4ffe8';
    ctx.fillRect(cx - 2.6, cy - 8, 5.2, 16);
    ctx.fillRect(cx - 8, cy - 2.6, 16, 5.2);
  });
}
