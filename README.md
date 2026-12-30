# The Last Firefly

A 2D desktop browser defense game built with **Phaser 4**, **TypeScript**, and **Vite**.

Guard the glowing sanctuary circle inside a moonlit forest clearing against 8 escalating waves of shadow creatures using manual aim, Light Burst, shootable Power Runes, run mutators, and an interactive radial skill tree.

## Features

- **Manual combat (no auto-aim):** Aim with the mouse and click or hold left click to shoot (touch supported).
- **8 escalating waves & 4 shadow types:** Shadow Wisp, Dusk Moth, Gloom Beetle, and **The Shadow Owl** boss on Wave 8 (with dash telegraphs and minion summons).
- **Radial Skill Tree (12 nodes):** 6 core powers (Spark, Star Bolt, Critical, Fire Rate, Burning Light, Shield) + 6 tier-2 evolutions with color + badge affordability indicators (`+`, lock, `✓`).
- **Emergent interactions & mutators:**
  - **Frost + Burning Light = `SHATTER!`** (icy-fiery AoE blast)
  - **Critical Hit + Chain Lightning = Crit Arcs**
  - Shootable **Power Runes** (`Rapid Fire`, `Frost Pulse`, `Golden Nova`, `Heart Bloom`)
  - Player-chosen **Run Mutators** after Wave 1 (`Balanced`, `Glass Glow`, `Golden Tide`, `Wild Surge`, `Swift Wings`, `Pure Aim`)
- **Score, combo & highlights:** Combo orb multipliers (`×1.25 / ×1.5 / ×2.0`), milestone bursts, tiered rank (`S / A / B / C`), and 3 post-run highlights.
- **Generated Web Audio:** Audio-reactive melodic forest soundtrack, stereo reverb, dynamics compressor, voice limiting, persistent volume/mute, and distinct SFX (zero external audio files).
- **Desktop UX & accessibility:** Full-window 16:9 elliptical arena (`1366×768` & `1920×1080`), keyboard navigation & focus rings, Pause focus trap, and **Reduce Motion** toggle.

## Controls

| Action | Input |
|--------|-------|
| Aim & Shoot | Mouse + Left Click / Hold (or Touch) |
| Light Burst | `Space` (or bottom-left button) |
| Pause / Resume | `Esc` or `P` |
| Start / Next Wave / Restart | `Enter` |

## Run Locally

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Architecture

Pure TypeScript game rules are kept completely separate from Phaser rendering:

- `src/game/` — `types.ts`, `config.ts`, `simulation.ts` (zero Phaser imports)
- `src/render/` — `textures.ts` (procedural Canvas art), `GameScene.ts` (Phaser 4 renderer & input)
- `src/audio/` — `SoundEngine.ts` (Web Audio procedural music & SFX)
- `src/ui/` — `HudController.ts` (HUD, persistent Pause modal, Radial Skill Tree, end screens)
- `src/main.ts`, `src/style.css`, `index.html` — entry point and responsive 16:9 styling
