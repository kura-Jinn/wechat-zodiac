import { TestBed } from '@angular/core/testing';
import { Horoscope, toChineseNumber } from './horoscope';

describe('Horoscope', () => {
  let service: Horoscope;

  beforeEach(() => {
    window.localStorage.removeItem('wx-zodiac-birthday');
    window.localStorage.removeItem('wx-zodiac-quote');
    TestBed.configureTestingModule({});
    service = TestBed.inject(Horoscope);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should calculate Yang Earth Tiger for 1998-05-14', () => {
    service.setBirthday('1998-05-14');
    const profile = service.profile();
    expect(profile.animal.zh).toBe('虎');
    expect(profile.element.zh).toBe('土');
    expect(profile.force.zh).toBe('阳');
    expect(profile.titleZh).toBe('阳土虎');
  });

  it('should respect Lunar New Year boundary for Jan birthdays', () => {
    // 2000 Lunar New Year was Feb 5, so Jan 20, 2000 belongs to 1999 (Yin Earth Rabbit)
    service.setBirthday('2000-01-20');
    const profile = service.profile();
    expect(profile.lunarYear).toBe(1999);
    expect(profile.animal.zh).toBe('兔');
    expect(profile.element.zh).toBe('土');
    expect(profile.force.zh).toBe('阴');
  });

  it('should change quote index when drawing a new random quote', () => {
    const before = service.quoteIndex();
    service.drawRandomQuote();
    expect(service.quoteIndex()).not.toBe(before);
  });

  it('should restore the saved birthday and quote after a reload', () => {
    service.setBirthday('1988-08-18');
    service.setQuoteIndex(2);

    // A fresh service instance simulates reloading the page.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(Horoscope);

    expect(reloaded.birthday()).toBe('1988-08-18');
    expect(reloaded.quoteIndex()).toBe(2);
    expect(reloaded.profile().animal.zh).toBe('龙');
  });

  it('should convert age numbers to Chinese characters', () => {
    expect(toChineseNumber(28)).toBe('二十八');
    expect(toChineseNumber(19)).toBe('十九');
    expect(toChineseNumber(30)).toBe('三十');
  });
});
