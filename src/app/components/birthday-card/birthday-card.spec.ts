import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BirthdayCard } from './birthday-card';

describe('BirthdayCard', () => {
  let component: BirthdayCard;
  let fixture: ComponentFixture<BirthdayCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BirthdayCard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(BirthdayCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
