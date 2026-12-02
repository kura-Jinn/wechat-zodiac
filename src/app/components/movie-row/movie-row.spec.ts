import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovieRow } from './movie-row';

describe('MovieRow', () => {
  let component: MovieRow;
  let fixture: ComponentFixture<MovieRow>;

  beforeEach(async () => {
    window.localStorage.removeItem('wx-zodiac-my-list');
    await TestBed.configureTestingModule({
      imports: [MovieRow],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieRow);
    fixture.componentRef.setInput('title', 'Top 10 Today');
    fixture.componentRef.setInput('subtitle', '今日十佳');
    fixture.componentRef.setInput('ranked', true);
    fixture.componentRef.setInput('movies', [
      {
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
      },
    ]);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a ranked movie card', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('app-movie-card').length).toBe(1);
    expect(compiled.querySelector('.rank-number')?.textContent).toContain('1');
  });
});
