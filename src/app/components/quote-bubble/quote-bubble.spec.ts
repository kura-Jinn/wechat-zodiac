import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuoteBubble } from './quote-bubble';

describe('QuoteBubble', () => {
  let component: QuoteBubble;
  let fixture: ComponentFixture<QuoteBubble>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuoteBubble],
    }).compileComponents();

    fixture = TestBed.createComponent(QuoteBubble);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
