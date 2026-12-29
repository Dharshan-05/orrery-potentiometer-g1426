export interface EntityOptions {
  x?: number;
  y?: number;
  rotation?: number;
  visible?: boolean;
  active?: boolean;
}

/**
 * Reusable base class for all renderable or simulated world entities.
 */
export abstract class Entity {
  public x: number;
  public y: number;
  public rotation: number;
  public visible: boolean;
  public active: boolean;

  constructor(options: EntityOptions = {}) {
    this.x = options.x ?? 0;
    this.y = options.y ?? 0;
    this.rotation = options.rotation ?? 0;
    this.visible = options.visible ?? true;
    this.active = options.active ?? true;
  }

  public abstract update(dt: number, elapsed: number): void;
  public abstract render(ctx: CanvasRenderingContext2D): void;
}
