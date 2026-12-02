import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZodiacYears } from './zodiac-years';

describe('ZodiacYears', () => {
  let component: ZodiacYears;
  let fixture: ComponentFixture<ZodiacYears>;

  beforeEach(async () => {
    window.localStorage.removeItem('wx-zodiac-birthday');
    await TestBed.configureTestingModule({
      imports: [ZodiacYears],
    }).compileComponents();

    fixture = TestBed.createComponent(ZodiacYears);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render twelve year buttons with animal symbols', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.year-chip').length).toBe(12);
    expect(compiled.querySelectorAll('.year-char').length).toBe(12);
  });
});
