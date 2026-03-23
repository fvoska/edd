import { Injectable, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'birthCalendar_theme';

@Injectable({ providedIn: 'root' })
export class Theme {
  /** User's explicit preference (light | dark | system) */
  readonly mode = signal<ThemeMode>(this.loadMode());

  /** The resolved theme actually applied */
  readonly resolved = signal<'light' | 'dark'>(this.resolve(this.loadMode()));

  private readonly mql = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  constructor() {
    // React to mode changes
    effect(() => {
      const mode = this.mode();
      const resolved = this.resolve(mode);
      this.resolved.set(resolved);
      this.apply(resolved);
      localStorage.setItem(STORAGE_KEY, mode);
    });

    // Listen to OS theme changes
    this.mql?.addEventListener('change', () => {
      if (this.mode() === 'system') {
        const resolved = this.resolve('system');
        this.resolved.set(resolved);
        this.apply(resolved);
      }
    });
  }

  cycle(): void {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(this.mode());
    this.mode.set(order[(idx + 1) % order.length]);
  }

  private loadMode(): ThemeMode {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    return 'system';
  }

  private resolve(mode: ThemeMode): 'light' | 'dark' {
    if (mode === 'system') {
      return this.mql?.matches ? 'dark' : 'light';
    }
    return mode;
  }

  private apply(resolved: 'light' | 'dark'): void {
    document.documentElement.setAttribute('data-theme', resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#1a1520' : '#fdf6ee');
    }
  }
}
