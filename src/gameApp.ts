import { AudioEngine } from '@/audio/audioEngine';
import { initializeCanvas } from '@/engine/canvasSetup';
import { GameLoop } from '@/engine/gameLoop';
import { InputController } from '@/engine/inputController';
import { RenderPipeline } from '@/engine/renderPipeline';
import { StateManager } from '@/engine/stateManager';
import { renderBalanceRig } from '@/entities/BalanceRigRenderer';
import { ObservatoryEnvironment } from '@/entities/ObservatoryEnvironment';
import { OrreryDecorations } from '@/entities/OrreryDecorations';
import { ParticleSystem } from '@/entities/ParticleSystem';
import { renderRetrogradeArms } from '@/entities/RetrogradeArmRenderer';
import { getCrystalWorldPosition } from '@/systems/crystalPhysics';
import { LevelController, PIVOT_X, PIVOT_Y } from '@/systems/levelController';
import { setPotentiometerPosition } from '@/systems/potentiometer';
import { calculateStarRating, getNextLevelId } from '@/systems/progression';
import type { GameState, LevelId } from '@/types/game';
import { createGameOverScreen, createVictoryScreen } from '@/ui/EndScreens';
import { createGameplayHud, type GameplayHudHandle } from '@/ui/GameplayHud';
import { createCreditsScreen, createHowToPlayScreen, showQuitDialog } from '@/ui/InfoScreens';
import { createLevelSelectScreen } from '@/ui/LevelSelect';
import { createMainMenu } from '@/ui/MainMenu';
import { createPauseMenu } from '@/ui/PauseMenu';
import { createSettingsScreen } from '@/ui/SettingsScreen';

/**
 * Top-level application coordinator linking the fixed-resolution Canvas loop,
 * physics simulation, procedural audio, particle VFX, and all UI screens.
 */
export class OrreryGameApp {
  private readonly canvasHandle = initializeCanvas('game-canvas');
  private readonly pipeline = new RenderPipeline(
    this.canvasHandle.ctx,
    this.canvasHandle.logicalWidth,
    this.canvasHandle.logicalHeight,
  );
  private readonly overlay = document.getElementById('ui-overlay') as HTMLDivElement;
  private readonly stateManager = new StateManager();
  private readonly audio = new AudioEngine(this.stateManager.getState().settings);
  private readonly input: InputController;
  private readonly environment = new ObservatoryEnvironment();
  private readonly decorations = new OrreryDecorations();
  private readonly particles = new ParticleSystem();
  private readonly loop: GameLoop;

  private controller: LevelController | null = null;
  private hud: GameplayHudHandle | null = null;
  private lastStageIndex = 0;
  private sparkCooldown = 0;
  private warnCooldown = 0;
  private lastRenderedScreen: string | null = null;

  constructor() {
    const initial = this.stateManager.getState();
    this.applyAccessibilityClasses(initial);

    this.input = new InputController(initial.settings.keyBindings, {
      onSwitchControl: () => {
        if (this.stateManager.getState().screen === 'playing' && this.controller) {
          this.controller.switchActivePot();
          this.audio.playClick();
        }
      },
      onPause: () => {
        const s = this.stateManager.getState().screen;
        if (s === 'playing') {
          this.stateManager.setScreen('paused');
        } else if (s === 'paused') {
          this.stateManager.setScreen('playing');
        } else if (s === 'settings' || s === 'how-to-play' || s === 'credits') {
          this.stateManager.goBack('menu');
        }
      },
      onRestart: () => {
        const state = this.stateManager.getState();
        if (state.screen === 'playing' || state.screen === 'paused' || state.screen === 'game-over') {
          this.startLevel(state.currentLevel);
        }
      },
    });

    this.stateManager.subscribe((state) => {
      this.applyAccessibilityClasses(state);
      this.audio.applySettings(state.settings);
      this.input.setBindings(state.settings.keyBindings);
      this.input.setEnabled(state.screen === 'playing');
      this.audio.setMotorHum(state.screen === 'playing', 0.4, false);
      if (this.lastRenderedScreen !== state.screen) {
        this.lastRenderedScreen = state.screen;
        this.renderScreenUi(state);
      }
    });

    // Unlock Web Audio on first user interaction
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    this.loop = new GameLoop({
      update: (dt, elapsed) => this.update(dt, elapsed),
      render: () => this.render(),
    });
    this.loop.start();
  }

  public startLevel(levelId: LevelId): void {
    if (!this.stateManager.selectLevel(levelId)) return;
    this.audio.playClick();
    this.particles.clear();
    this.controller = new LevelController(levelId);
    this.lastStageIndex = 0;
    this.hud = null;
    this.stateManager.setScreen('playing');
    if (this.lastRenderedScreen === 'playing') {
      this.renderScreenUi(this.stateManager.getState());
    }
  }

  public destroy(): void {
    this.loop.stop();
    this.input.destroy();
    this.canvasHandle.destroy();
  }

  private applyAccessibilityClasses(state: Readonly<GameState>): void {
    document.body.classList.toggle('high-contrast', state.settings.highContrast);
    document.body.classList.toggle('reduced-motion', state.settings.reducedMotion);
  }

  private update(dt: number, elapsed: number): void {
    this.environment.update(dt, elapsed);
    this.decorations.update(dt, elapsed);
    this.particles.update(dt);
    this.pipeline.updateEffects(dt);

    const state = this.stateManager.getState();
    if (state.screen !== 'playing' || !this.controller) {
      this.audio.setMotorHum(false, 0, false);
      return;
    }

    const ctrl = this.controller;
    ctrl.step(dt, this.input.getPrimaryAxis(), this.input.getSecondaryAxis(), 0);
    const snap = ctrl.getSnapshot();

    this.audio.setMotorHum(
      true,
      Math.max(snap.motors.motorA.currentOutput, snap.motors.motorB.currentOutput) / 100,
      snap.health.anyOverload,
    );

    // Stage lock chime & celebration burst
    if (snap.stageIndex > this.lastStageIndex) {
      this.lastStageIndex = snap.stageIndex;
      this.audio.playStageLock();
      const cPos = getCrystalWorldPosition(snap.crystal, snap.beam, PIVOT_X, PIVOT_Y);
      this.particles.emitBurst(cPos.x, cPos.y, 18, '#3ee09e', 160);
    }

    // Spark particles on overload or retrograde impact
    this.sparkCooldown = Math.max(0, this.sparkCooldown - dt);
    this.warnCooldown = Math.max(0, this.warnCooldown - dt);

    if ((snap.health.anyOverload || snap.hazardCollision) && this.sparkCooldown <= 0) {
      this.sparkCooldown = 0.12;
      const cPos = getCrystalWorldPosition(snap.crystal, snap.beam, PIVOT_X, PIVOT_Y);
      this.particles.emitBurst(cPos.x, cPos.y, 8, snap.hazardCollision ? '#ff5e6c' : '#ffbe66', 190);
      if (!state.settings.reducedMotion) {
        this.pipeline.triggerShake(snap.hazardCollision ? 5 : 2.5, 0.16);
      }
      if (this.warnCooldown <= 0) {
        this.warnCooldown = 0.7;
        this.audio.playWarning();
      }
    }

    this.hud?.update(snap);

    if (snap.completed) {
      this.audio.playVictory();
      const stars = calculateStarRating(
        snap.integrity.integrity,
        snap.timeRemaining / snap.definition.timeLimitSeconds,
        snap.averageStability,
      );
      this.stateManager.recordLevelComplete({
        levelId: snap.levelId,
        stars,
        timeElapsed: snap.timeElapsed,
        integrityRemaining: snap.integrity.integrity,
        stabilityScore: snap.averageStability,
      });
    } else if (snap.integrity.failed) {
      this.audio.playGameOver();
      this.stateManager.recordGameOver({
        levelId: snap.levelId,
        stars: 0,
        timeElapsed: snap.timeElapsed,
        integrityRemaining: snap.integrity.integrity,
        stabilityScore: snap.averageStability,
        reason: snap.integrity.reason ?? 'The crystal has fallen...',
      });
    }
  }

  private render(): void {
    const elapsed = this.loop.getElapsed();
    const state = this.stateManager.getState();

    this.pipeline.renderFrame([
      (ctx) => this.environment.render(ctx),
      (ctx) => this.decorations.render(ctx),
      (ctx) => {
        if (this.controller && (state.screen === 'playing' || state.screen === 'paused' || state.screen === 'game-over' || state.screen === 'victory')) {
          if (this.controller.retrogradeArms.length > 0) {
            renderRetrogradeArms(ctx, this.controller.retrogradeArms, elapsed);
          }
          renderBalanceRig(ctx, {
            pivotX: PIVOT_X,
            pivotY: PIVOT_Y,
            beam: this.controller.beam,
            crystal: this.controller.crystal,
            motorA: this.controller.motors.motorA,
            motorB: this.controller.motors.motorB,
            elapsed,
            damageFlash: this.controller.integrity.damageFlash,
            dualNetwork: this.controller.definition.dualNetwork,
          });
        } else {
          // Showcase glowing central crystal behind Menu / Level Select
          this.drawMenuCrystalShowcase(ctx, elapsed);
        }
      },
      (ctx) => this.particles.render(ctx),
    ]);
  }

  private drawMenuCrystalShowcase(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const cx = 640;
    const cy = 278 + Math.sin(elapsed * 1.4) * 5;
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 95);
    aura.addColorStop(0, 'rgba(216, 246, 255, 0.85)');
    aura.addColorStop(0.35, 'rgba(56, 182, 255, 0.42)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(28, -4);
    ctx.lineTo(18, 28);
    ctx.lineTo(0, 42);
    ctx.lineTo(-18, 28);
    ctx.lineTo(-28, -4);
    ctx.closePath();

    const grad = ctx.createLinearGradient(-28, -48, 28, 42);
    grad.addColorStop(0, '#eafaff');
    grad.addColorStop(0.5, '#38b6ff');
    grad.addColorStop(1, '#0e4c92');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private renderScreenUi(state: Readonly<GameState>): void {
    this.overlay.innerHTML = '';

    switch (state.screen) {
      case 'menu':
        this.overlay.appendChild(
          createMainMenu({
            onPlay: () => {
              this.audio.playClick();
              this.stateManager.setScreen('level-select');
            },
            onSettings: () => {
              this.audio.playClick();
              this.stateManager.setScreen('settings');
            },
            onHowToPlay: () => {
              this.audio.playClick();
              this.stateManager.setScreen('how-to-play');
            },
            onCredits: () => {
              this.audio.playClick();
              this.stateManager.setScreen('credits');
            },
            onQuit: () => {
              this.audio.playClick();
              showQuitDialog(this.overlay);
            },
          }),
        );
        break;

      case 'level-select':
        this.overlay.appendChild(
          createLevelSelectScreen(state.progress, {
            onStartLevel: (id) => this.startLevel(id),
            onBack: () => {
              this.audio.playClick();
              this.stateManager.setScreen('menu');
            },
          }),
        );
        break;

      case 'playing': {
        if (!this.controller) {
          this.controller = new LevelController(state.currentLevel);
        }
        const snap = this.controller.getSnapshot();
        this.hud = createGameplayHud(
          snap.definition.dualNetwork,
          `${snap.definition.eyebrow.toUpperCase()} : ${snap.definition.name}`,
          snap.definition.objectiveText,
          state.settings.showControlHints,
          {
            onPause: () => {
              this.audio.playClick();
              this.stateManager.setScreen('paused');
            },
            onPotAChange: (pos) => {
              if (this.controller) setPotentiometerPosition(this.controller.potA, pos);
            },
            onPotBChange: (pos) => {
              if (this.controller?.potB) setPotentiometerPosition(this.controller.potB, pos);
            },
          },
        );
        this.hud.update(snap);
        this.overlay.appendChild(this.hud.root);
        break;
      }

      case 'paused':
        this.overlay.appendChild(
          createPauseMenu({
            onResume: () => {
              this.audio.playClick();
              this.stateManager.setScreen('playing');
            },
            onRestart: () => this.startLevel(state.currentLevel),
            onSettings: () => {
              this.audio.playClick();
              this.stateManager.setScreen('settings');
            },
            onMainMenu: () => {
              this.audio.playClick();
              this.stateManager.setScreen('menu');
            },
          }),
        );
        break;

      case 'settings':
        this.overlay.appendChild(
          createSettingsScreen(state.settings, {
            onChange: (partial) => this.stateManager.updateSettings(partial),
            onReset: () => {
              this.audio.playClick();
              this.stateManager.resetSettings();
              this.renderScreenUi(this.stateManager.getState());
            },
            onBack: () => {
              this.audio.playClick();
              this.stateManager.goBack('menu');
            },
          }),
        );
        break;

      case 'how-to-play':
        this.overlay.appendChild(
          createHowToPlayScreen(() => {
            this.audio.playClick();
            this.stateManager.goBack('menu');
          }),
        );
        break;

      case 'credits':
        this.overlay.appendChild(
          createCreditsScreen(() => {
            this.audio.playClick();
            this.stateManager.goBack('menu');
          }),
        );
        break;

      case 'victory': {
        const summary = state.lastRun ?? {
          levelId: state.currentLevel,
          stars: 3,
          timeElapsed: 0,
          integrityRemaining: 100,
          stabilityScore: 1,
        };
        this.overlay.appendChild(
          createVictoryScreen(summary, {
            onNextLevel: () => {
              const next = getNextLevelId(summary.levelId);
              this.startLevel(next ?? summary.levelId);
            },
            onReplay: () => this.startLevel(summary.levelId),
            onMainMenu: () => {
              this.audio.playClick();
              this.stateManager.setScreen('menu');
            },
          }),
        );
        break;
      }

      case 'game-over': {
        const summary = state.lastRun ?? {
          levelId: state.currentLevel,
          stars: 0,
          timeElapsed: 0,
          integrityRemaining: 0,
          stabilityScore: 0,
          reason: 'The crystal has fallen...',
        };
        this.overlay.appendChild(
          createGameOverScreen(summary, {
            onRetry: () => this.startLevel(summary.levelId),
            onMainMenu: () => {
              this.audio.playClick();
              this.stateManager.setScreen('menu');
            },
          }),
        );
        break;
      }
    }
  }
}
