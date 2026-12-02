import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Movies } from '../../services/movies';
import { MovieOffers } from './movie-offers';

describe('MovieOffers', () => {
  let component: MovieOffers;
  let fixture: ComponentFixture<MovieOffers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieOffers],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieOffers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the rent and buy sheet when a movie is opened', () => {
    const movies = TestBed.inject(Movies);
    movies.openWatchOptions('crouching-tiger');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.offer-sheet')).toBeTruthy();
    expect(compiled.querySelector('.pass-card')).toBeTruthy();
    expect(compiled.querySelectorAll('.quality-opt').length).toBe(2);
    expect(compiled.querySelector('.checkout-btn')?.textContent).toContain('$12.99');
  });
});
