import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Movies } from '../../services/movies';
import { MovieCard } from './movie-card';

describe('MovieCard', () => {
  let component: MovieCard;
  let fixture: ComponentFixture<MovieCard>;

  beforeEach(async () => {
    window.localStorage.removeItem('wx-zodiac-my-list');
    await TestBed.configureTestingModule({
      imports: [MovieCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieCard);
    fixture.componentRef.setInput('movie', {
      id: 'hero',
      titleZh: '英雄',
      titleEn: 'Hero',
      year: 2002,
      genreZh: '武侠 · 美学',
      genreEn: 'Wuxia · Visual Art',
      element: 'fire',
      rating: '8.7',
      posterChar: '剑',
      taglineZh: '赤焰',
      taglineEn: 'Crimson',
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open rent/buy options when the card is activated', () => {
    const movies = TestBed.inject(Movies);
    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.card-hit') as HTMLButtonElement).click();
    expect(movies.watchMovieId()).toBe('hero');
  });

  it('should toggle My List from the card tool', () => {
    const movies = TestBed.inject(Movies);
    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.tool-btn') as HTMLButtonElement).click();
    expect(movies.isInMyList('hero')).toBe(true);
  });

  it('should expose richer details on the hover overlay', () => {
    fixture.detectChanges();
    const hover = fixture.nativeElement.querySelector('.poster-hover') as HTMLElement;

    expect(hover.textContent).toContain('Hero');
    expect(hover.textContent).toContain('英雄');
    expect(hover.textContent).toContain('Wuxia · Visual Art');
    expect(hover.textContent).toContain('Crimson');
    expect(hover.textContent).toContain('$9.99');
    expect(hover.textContent).toContain('$21.99');
  });
});
