export interface Scene {
  readonly id: string;
  onEnter?(): void;
  onExit?(): void;
  update(dt: number, elapsed: number): void;
  render(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

/**
 * Manages named canvas scenes and ensures clean enter/exit lifecycle calls
 * whenever transitioning between screens or gameplay levels.
 */
export class SceneManager {
  private readonly scenes = new Map<string, Scene>();
  private activeScene: Scene | null = null;

  public register(scene: Scene): void {
    this.scenes.set(scene.id, scene);
  }

  public getActiveScene(): Scene | null {
    return this.activeScene;
  }

  public getActiveId(): string | null {
    return this.activeScene?.id ?? null;
  }

  public switchTo(sceneId: string): boolean {
    const next = this.scenes.get(sceneId);
    if (!next) {
      return false;
    }
    if (this.activeScene === next) {
      return true;
    }
    this.activeScene?.onExit?.();
    this.activeScene = next;
    this.activeScene.onEnter?.();
    return true;
  }

  public update(dt: number, elapsed: number): void {
    this.activeScene?.update(dt, elapsed);
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    this.activeScene?.render(ctx, width, height);
  }
}
