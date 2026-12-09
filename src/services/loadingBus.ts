type LoadingListener = (isLoading: boolean) => void;

/**
 * Lightweight pub/sub bus for opt-in global loading overlays.
 * Replaces global window.fetch monkey-patching so background/debounced calls
 * never freeze user interaction.
 */
class LoadingBus {
  private activeCount = 0;
  private isShowing = false;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<LoadingListener>();

  public subscribe(listener: LoadingListener): () => void {
    this.listeners.add(listener);
    listener(this.isShowing);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(nextState: boolean): void {
    if (this.isShowing === nextState) return;
    this.isShowing = nextState;
    this.listeners.forEach((listener) => {
      try {
        listener(nextState);
      } catch (err) {
        console.error('LoadingBus listener error:', err);
      }
    });
  }

  public start(): void {
    this.activeCount += 1;
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    this.notify(true);
  }

  public finish(): void {
    this.activeCount = Math.max(0, this.activeCount - 1);
    if (this.activeCount === 0) {
      if (this.hideTimer) clearTimeout(this.hideTimer);
      // Brief 120ms debounce prevents flicker between sequential requests without blocking INP
      this.hideTimer = setTimeout(() => {
        this.hideTimer = null;
        if (this.activeCount === 0) {
          this.notify(false);
        }
      }, 120);
    }
  }

  public reset(): void {
    this.activeCount = 0;
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    this.notify(false);
  }
}

export const loadingBus = new LoadingBus();
