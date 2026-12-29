import type { KeyBindings } from '@/types/game';

export interface InputActionCallbacks {
  onSwitchControl?: () => void;
  onPause?: () => void;
  onRestart?: () => void;
}

/**
 * Centralized keyboard state tracker supporting custom key bindings and
 * one-shot action callbacks without interfering with text inputs.
 */
export class InputController {
  private readonly pressed = new Set<string>();
  private bindings: KeyBindings;
  private callbacks: InputActionCallbacks;
  private enabled = true;

  constructor(bindings: KeyBindings, callbacks: InputActionCallbacks = {}) {
    this.bindings = { ...bindings };
    this.callbacks = callbacks;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public setBindings(bindings: KeyBindings): void {
    this.bindings = { ...bindings };
  }

  public setCallbacks(callbacks: InputActionCallbacks): void {
    this.callbacks = callbacks;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.pressed.clear();
  }

  public getPrimaryAxis(): number {
    if (!this.enabled) return 0;
    const left = this.pressed.has(this.bindings.leftPrimary) ? -1 : 0;
    const right = this.pressed.has(this.bindings.rightPrimary) ? 1 : 0;
    return left + right;
  }

  public getSecondaryAxis(): number {
    if (!this.enabled) return 0;
    const left = this.pressed.has(this.bindings.leftSecondary) ? -1 : 0;
    const right = this.pressed.has(this.bindings.rightSecondary) ? 1 : 0;
    return left + right;
  }

  public isPressed(code: string): boolean {
    return this.pressed.has(code);
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const code = event.code;
    if (code === this.bindings.switchControl) {
      event.preventDefault();
      if (!event.repeat) this.callbacks.onSwitchControl?.();
      return;
    }
    if (code === this.bindings.pause) {
      event.preventDefault();
      if (!event.repeat) this.callbacks.onPause?.();
      return;
    }
    if (code === this.bindings.restart) {
      if (!event.repeat) this.callbacks.onRestart?.();
      return;
    }

    if (
      code === this.bindings.leftPrimary ||
      code === this.bindings.rightPrimary ||
      code === this.bindings.leftSecondary ||
      code === this.bindings.rightSecondary
    ) {
      event.preventDefault();
      this.pressed.add(code);
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };

  private readonly handleBlur = (): void => {
    this.pressed.clear();
  };
}
