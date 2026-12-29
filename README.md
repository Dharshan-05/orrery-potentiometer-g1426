# Orrery Potentiometer — G1426

A hard-difficulty 2D steampunk mechanical resource-management puzzle game built with **HTML5 Canvas**, **TypeScript**, **Vite**, **Vitest**, and the **Web Audio API**.

## Features

- **Dark Steampunk Celestial Observatory** — Fixed `1280 × 720` internal resolution with responsive aspect-ratio scaling, DPR support, rotating brass gears, orbiting planets, drifting dust motes, glowing blue crystal, and amber/blue electrical arcs.
- **Two Distinct Playable Levels**
  - **Level 1 — The Alignment Chamber**: Single epicycle-arm potentiometer, three calibration stages, fixed voltage targets, tutorial banner guidance, and live target bracket overlays.
  - **Level 2 — The Retrograde Observatory**: Dual potentiometer network (`Left` & `Right`), split-lane ratio management, rotating retrograde planetary arms with warning windows and collision damage, and tighter timing.
- **Real-Time Physics & Electrical Model**
  - Voltage division: `VA = Vtotal × p`, `VB = Vtotal × (1 − p)`
  - Dual motor lag, coil heat, and overload detection
  - Rigid-body tilting beam with torque, angular velocity, restoring stiffness, and damping
  - Crystal sliding, stability scoring, falling transition, and machine integrity damage
- **Complete Screen Suite** — Main Menu, Level Select, Level 1 & Level 2 Gameplay, Pause, Settings (audio sliders, mute, high contrast, reduced motion, key remapping), How to Play, Credits, Quit confirmation, Level Complete, and Game Over.
- **Procedural Audio & VFX** — Built-in Web Audio synthesizer (observatory drone, dynamic motor hum, clicks, stage lock chimes, warnings, victory/defeat cues) and spark particle bursts.

## Controls

| Action | Default Input |
| :--- | :--- |
| Move primary / left potentiometer | `A` / `D` or Mouse Drag |
| Move secondary / right potentiometer (Level 2) | `←` / `→` or Mouse Drag |
| Switch active potentiometer focus | `Tab` |
| Pause / Resume / Back | `Esc` |
| Instant Restart | `R` |

## Development Commands

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # TypeScript check
npm run test:run   # Run Vitest suite (32 tests)
npm run build      # Typecheck + production build
npm run preview    # Preview production bundle
```

## Tracking

See [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) for the complete 20-phase / 40-commit build log.
