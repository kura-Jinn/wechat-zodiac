import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

describe('Theme', () => {
  let service: Theme;

  beforeEach(() => {
    window.localStorage?.removeItem('wx-zodiac-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(Theme);
  });

  it('should default to violet (#67468B) and switch to midnight (#2D253D)', () => {
    expect(service.mode()).toBe('violet');
    service.setTheme('midnight');
    expect(service.mode()).toBe('midnight');
    service.toggle();
    expect(service.mode()).toBe('violet');
  });
});
