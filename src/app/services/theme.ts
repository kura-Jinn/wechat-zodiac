import { effect, Service, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'wx-netflix-theme';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage?.getItem(STORAGE_KEY);
  return saved === 'dark' || saved === 'light' ? saved : 'dark';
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
          meta.content = current === 'dark' ? '#141414' : '#F4F4F6';
        }
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem(STORAGE_KEY, current);
        } catch {
          // Ignore private-mode storage restrictions
        }
      }
    });
  }

  setTheme(mode: ThemeMode): void {
    this._mode.set(mode);
  }

  toggle(): void {
    this._mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }
}
