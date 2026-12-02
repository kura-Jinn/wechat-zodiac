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

  it('should price rent and buy in SD and HD', () => {
    movies.openWatchOptions('crouching-tiger');

    expect(movies.price()).toBe(12.99); // rent + HD default
    movies.setQuality('sd');
    expect(movies.price()).toBe(9.99);

    movies.setTransaction('buy');
    expect(movies.price()).toBe(21.99);
    movies.setQuality('hd');
    expect(movies.price()).toBe(25.99);
  });

  it('should search by title, year, genre and element', () => {
    movies.setSearchQuery('wuxia');
    expect(movies.hasSearch()).toBe(true);
    expect(movies.searchResults().length).toBeGreaterThan(0);
    expect(
      movies
        .searchResults()
        .every((m) => m.genreEn.toLowerCase().includes('wuxia') || m.genreZh.includes('武侠')),
    ).toBe(true);

    movies.setSearchQuery('2019');
    expect(movies.searchResults().some((m) => m.year === 2019)).toBe(true);

    movies.setSearchQuery('火');
    expect(movies.searchResults().some((m) => m.element === 'fire')).toBe(true);

    movies.clearSearch();
    expect(movies.hasSearch()).toBe(false);
    expect(movies.searchResults()).toEqual([]);
  });

  it('should add and remove movies from My List', () => {
    expect(movies.isInMyList('hero')).toBe(false);
    movies.toggleMyList('hero');
    expect(movies.isInMyList('hero')).toBe(true);
    expect(movies.myListMovies().some((m) => m.id === 'hero')).toBe(true);

    movies.toggleMyList('hero');
    expect(movies.isInMyList('hero')).toBe(false);
  });

  it('should build streaming rows and continue watching from the library', () => {
    expect(movies.rows().length).toBeGreaterThan(3);
    expect(movies.rows().some((row) => row.id === 'top10' && row.ranked)).toBe(true);
    expect(movies.rows().some((row) => row.id === 'continue')).toBe(false);

    movies.openWatchOptions('hero');
    movies.checkout();
    expect(movies.continueWatching().some((m) => m.id === 'hero')).toBe(true);
    expect(movies.rows().some((row) => row.id === 'continue')).toBe(true);
  });

  it('should record a purchased movie and support the cinema pass', () => {
    movies.openWatchOptions('hero');
    movies.setTransaction('buy');
    movies.checkout();

    expect(movies.library()['hero']).toBe('owned');
    expect(movies.orderMessage()).toContain('$25.99');

    movies.subscribe();
    expect(movies.subscribed()).toBe(true);
    expect(movies.orderMessage()).toContain('Cinema Pass');
  });
});
