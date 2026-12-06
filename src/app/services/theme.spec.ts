import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

describe('Theme', () => {
  let service: Theme;

  beforeEach(() => {
    window.localStorage?.removeItem('wx-netflix-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(Theme);
  });

  it('should default to Netflix dark mode and toggle to light mode', () => {
    expect(service.mode()).toBe('dark');
    service.setTheme('light');
    expect(service.mode()).toBe('light');
    service.toggle();
    expect(service.mode()).toBe('dark');
  });
});
