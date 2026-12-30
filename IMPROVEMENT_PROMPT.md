# The Last Firefly — Improvement Prompt

*Design directions to make the game more interesting, addictive, and unique.*

---

## 🎮 Core Philosophy

**Make every run tell a different story.** Players should finish and say
*"Remember that run where I went full crit chain lightning?"* — not *"I beat wave 8 again."*

The game has a solid foundation: polished core loop, cohesive aesthetic, thoughtful audio.
The question is **what makes this specific run worth remembering?**

---

## 🔄 Priority-Ranked Improvements

### **Tier 1: Quick Wins (1-2 days each)**

| Priority | Feature | Why It Matters |
|----------|---------|----------------|
| 🔥 | **Combo milestone visuals** — screen flash + particle burst at 10/25/40/60/100 combo | Makes combos feel meaningful, creates "wow" moments players remember |
| 🔥 | **Power-up duration timers on HUD** — show remaining seconds for active effects | Adds strategic depth: "Should I wait for frost to expire before using nova?" |
| 🔥 | **Upgrade node affordability coloring** — green=purchaseable, red=locked, gray=unavailable | Clear decision architecture: player always knows their options at a glance |

### **Tier 2: Systems That Feel Meaningful (1 week each)**

| Priority | Feature | Why It Matters |
|----------|---------|----------------|
| ⚡ | **Variable wave mutators** — between waves, choose one rule changer: "No bursts," "Fast enemies," "Orbs worth 2×" | Each run feels different without random chaos. Player choice, not RNG, drives variety. |
| ⚡ | **Enemy point budget system** — each wave has X points to spend on enemy combos. 14 shadows OR 7 fastMoth + 2 heavyBeetle = same point cost, different feel | Player thinks strategically: "Oh, beetles this wave, I need wideBurst" rather than memorizing layouts. |
| ⚡ | **Dynamic difficulty scaling** — rubber band system: steamrolling = enemies get resistances; struggling = better orb drops | Keeps tension throughout. Player never feels steamrolled or bored. |
| ⚡ | **Post-run highlight reel** — 3 random run highlights: *"Longest combo: 32," "Most orbs in single wave: 84," "Favorite upgrade: chainLightning"* | Makes each run feel like *its own story*, not just a failed attempt. |

### **Tier 3: Unique Differentiators (2-4 weeks each)**

| Priority | Feature | Why It Matters |
|----------|---------|----------------|
| 🌟 | **Radial tree on moving battlefield** — upgrade tree in center of fighting arena. Pause to upgrade vs. keep fighting? | Core uniqueness. Risk/reward decision built into every moment. |
| 🌟 | **Perspective-based ellipse** — 16:9 viewport but elliptical gameplay. Enemies speed up/slow based on position | Spatial awareness dimension most games don't have. Player must understand ellipse geometry. |
| 🌟 | **Audio-reactive music** — tempo/intensity changes based on combo, wave number, HP percentage | Music becomes a gameplay element, not just background. Player *feels* the rhythm of combat. |
| 🌟 | **Circle as dual-function sanctuary** — regen HP + power-up spawn point + light burst origin | Multiple functions create emergent choices. Is this circle safe zone or combat arena? |

### **Tier 4: Long-Term Vision (1+ months each)**

| Priority | Feature | Why It Matters |
|----------|---------|----------------|
| 🚀 | **Run-specific objectives** — secret goals per run: "Survive without taking damage," "Collect 500 orbs with fireRate < 0.2," "Defeat boss without using Light Burst" | Gives player a reason to play differently each time, not just "beat the game." |
| 🚀 | **Progressive mutators** — between waves, choose one modifier that changes rules for that run | Hades/Risk of Rain 2 pattern. Player builds their own challenge. |
| 🚀 | **Emergent system interactions** — e.g., frost + emberBloom = frozen enemies shatter into chain reaction; chainLightning + superCrit = crit arcs chain to multiple targets | Players discover these organically. "I didn't know that worked!" moments. |
| 🚀 | **Daily challenge + fixed-seed leaderboard** — same wave layout for everyone, ranked by score/time | Competitive extension. Proves skill matters more than RNG. |

---

## 🎯 Design Principles (What to Guide Every Decision)

1. **Every upgrade must change *how* you play, not just *how much* damage you deal.**
   - *Bad:* +10% damage per level (boring, mandatory)
   - *Good:* FireRate reduces fireCooldown *and* changes bolt visual speed (choices about playstyle)

2. **Death must feel like player's fault, not RNG's fault.**
   - Player should think *"If only I'd gotten wideBurst before this wave"* — not *"Why did 3 heavyBeetles spawn at once?"*
   - If RNG varies, compensate with skill indicators: telegraphed attacks, clear audio cues, readable enemy animations.

3. **"One more run" feeling must come from small wins, not just "beat the game."**
   - Milestones: *"First time reaching wave 5," "First time with 50+ combo," "First time using emberBloom effectively"*
   - Post-run summary with 3 run-specific highlights (see Tier 2).

4. **Visual/audio feedback must be immediate and meaningful.**
   - Damage numbers: crit = gold "!", chain = cyan, ember = orange
   - Screen shake: intensity scales with event importance (boss death > regular hit)
   - Music: layer changes based on game state (low HP = add bass line, wave 7 = add distorted synth)

5. **The radial upgrade tree must feel like a *choice*, not a checklist.**
   - No path should be "optimal" for all situations.
   - Each tier should have situational value.
   - Unlocking one path should close off or alter others (requires mechanic already exists — expand on it).

---

## 📋 Quick Reference: What to Implement First

| If you have **30 minutes** → | Toggle upgrade node colors (green/red/gray), add combo milestone flash |
|------------------------------|---------------------------------------------------------------------|
| If you have **2 hours** → | Add power-up duration timers, variable wave mutators (choose one per run), enemy type icons above sprites |
| If you have **1 day** → | Add post-run highlight reel (3 random stats), dynamic difficulty scaling (rubber band), music intensity control |
| If you have **1 week** → | Implement 2 variable mutators, radial tree affordability highlighting, score counter with tiered rankings |
| If you have **2+ weeks** → | Full mutator system, emergent system interactions, daily challenge mode, unique visual/audio feedback overhaul |

---

## 🚫 What NOT to Implement (Scope Boundaries)

- **Don't add auto-aim** — the manual aim, hold-to-fire with NO auto-aim is the game's core uniqueness. Removing it destroys the skill-based foundation.
- **Don't make upgrades purely stat-increases** — every upgrade should feel like it changes *how* you play, not just +5% damage.
- **Don't randomize everything without player agency** — mutators should be *chosen*, not just RNG. Player should feel in control of why each run is different.
- **Don't remove the circle's dual function** — the sanctuary circle is what makes this game unique. Don't turn it into just another static arena.
- **Don't add microtransactions or progression gates** — this is a premium/paid experience or it's free with respect for the player's time.

---

## 📦 Prompt for AI/LLM Usage (if needed)

> "Use this prompt to redesign The Last Firefly (Phaser 4 game) to be more interesting, addictive, and unique. Focus on: (1) making each run feel distinct through player choice not RNG, (2) meaningful upgrade trade-offs with no 'mandatory' paths, (3) dynamic wave systems that adapt to player skill, (4) clear visual/audio feedback that makes every moment memorable, (5) preserving the core uniqueness: manual aim, hold-to-fire, radial upgrade tree on moving battlefield, elliptical perspective arena, circle as dual-function sanctuary. Reference the existing code structure in src/ (types.ts, config.ts, simulation.ts, GameScene.ts, HudController.ts, SoundEngine.ts, textures.ts, index.html, package.json, vite.config.ts). Do not implement auto-aim, pure stat-increase upgrades, or remove the circle's dual function."

---

## 🐛 Current Pain Points (from code review)

| Issue | Location | Impact |
|-------|----------|--------|
| Upgrade paths are linear — fireRate → twinBolt is mandatory, other paths rarely chosen | config.ts:UPGRADE_CONFIGS | Creates "no-brain" progression, reduces replay value |
| No visual indication of upgrade affordability | hud.ts:buildUpgradeTreeDom() | Player uncertain what they can buy, frustrating mid-upgrade-screen |
| Combo milestones exist but have no visual/audio feedback | hud.ts:handleEvent() → case 'combo_milestone' | "Why does combo even matter? Feels pointless." |
| Power-ups spawn randomly with no duration indication | simulation.ts + hud.ts | Player can't plan around frost duration, fireRate timer |
| No score counter — only orbs collected tracked | game.ts:GameSimulation + hud.ts:HUD | No reason to replay for score, just "beat the game" |
| Music is static — doesn't respond to gameplay state | sound.ts:startMelodicMusic() | Missed opportunity: music as gameplay element |
| Enemy types have no telegraphed attacks | simulation.ts:updateEnemies() + textures.ts | Player dies unexpectedly, feels like RNG screw, not "my fault" |
| Wave layouts always identical — memorization replaces skill | config.ts:WAVE_CONFIGS | Player learns spawn positions, skill stops improving after wave 3 |

**Address these first** before adding new systems. They're the foundation everything else builds on.

---

## 📦 File Locations (Existing Source)

| File | Purpose |
|------|---------|
| `src/main.ts` | Game entry point, config, scene setup |
| `src/game/types.ts` | Type definitions: EnemyConfig, WaveConfig, UpgradeConfig, GameSnapshot, etc. |
| `src/game/config.ts` | WORLD_CONFIG, FIREFLY_CONFIG, ENEMY_CONFIGS, WAVE_CONFIGS, UPGRADE_TUNING, UPGRADE_CONFIGS |
| `src/game/simulation.ts` | GameSimulation class — core logic: spawning, combat, upgrades, power-ups, wave management |
| `src/render/GameScene.ts` | Phaser scene — rendering, particle system, entity sync, HUD callbacks |
| `src/ui/HudController.ts` | HUD rendering: radial tree, wave/boss/orb display, upgrade screen, volume/mute controls |
| `src/audio/SoundEngine.ts` | Audio synthesis: music sequences, SFX (bolts, hits, bursts, power-ups, game events) |
| `src/render/textures.ts` | Canvas texture generation: forest background, firefly, bolts, enemies, runes, particles, UI elements |
| `src/style.css` | Global styling: dark forest theme, gold/cyan/orange accents, responsive UI, animations |
| `index.html` | HTML shell: #game-root + #ui-layer containers |
| `package.json` | Project: Phaser 4.3.0, TypeScript 5.8.0, Vite 6.3.0 |
| `vite.config.ts` | Vite build config: es2022 target, outDir: dist, server port 5173 |

---