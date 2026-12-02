import { effect, Service, signal } from '@angular/core';

export type ThemeMode = 'violet' | 'midnight';

const STORAGE_KEY = 'wx-zodiac-theme';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'violet';
  const saved = window.localStorage?.getItem(STORAGE_KEY);
  return saved === 'midnight' || saved === 'violet' ? saved : 'violet';
}

@Service()
export class Theme {
  private readonly _mode = signal<ThemeMode>(readInitialTheme());
  readonly mode = this._mode.asReadonly();

  constructor() {
    effect(() => {
      const current = this._mode();
      if (typeof document !== 'undefined') {
        document.documentElement.dataset['theme'] = current;
        const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
        if (meta) {
          meta.content = current === 'violet' ? '#67468B' : '#2D253D';
        }
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem(STORAGE_KEY, current);
        } catch {
          // Ignore storage quota / private mode restrictions
        }
      }
    });
  }

  setTheme(mode: ThemeMode): void {
    this._mode.set(mode);
  }

  toggle(): void {
    this._mode.update((m) => (m === 'violet' ? 'midnight' : 'violet'));
  }
}
