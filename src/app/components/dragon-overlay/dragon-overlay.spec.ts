import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DragonOverlay } from './dragon-overlay';

describe('DragonOverlay', () => {
  let component: DragonOverlay;
  let fixture: ComponentFixture<DragonOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DragonOverlay],
    }).compileComponents();

    fixture = TestBed.createComponent(DragonOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
