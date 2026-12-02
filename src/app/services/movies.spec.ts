import { TestBed } from '@angular/core/testing';
import { Horoscope } from './horoscope';
import { Movies } from './movies';

describe('Movies', () => {
  let movies: Movies;
  let horoscope: Horoscope;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    horoscope = TestBed.inject(Horoscope);
    movies = TestBed.inject(Movies);
  });

  it('should prioritize movies matching the user zodiac element', () => {
    horoscope.setBirthday('1998-05-14'); // Earth element
    expect(movies.movies()[0].element).toBe('earth');
  });

  it('should filter down to matching element when toggled', () => {
    horoscope.setBirthday('2000-09-21'); // Metal element
    movies.toggleElementFilter();
    expect(movies.movies().every((m) => m.element === 'metal')).toBe(true);
  });
});
