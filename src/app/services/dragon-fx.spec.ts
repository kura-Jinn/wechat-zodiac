import { TestBed } from '@angular/core/testing';
import { DragonFx } from './dragon-fx';

describe('DragonFx', () => {
  let service: DragonFx;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DragonFx);
  });

  it('should spawn a Shenron flight with English movie title from click coordinates', () => {
    const fakeEvent = { clientX: 200, clientY: 420 } as MouseEvent;
    service.launchFromEvent(fakeEvent, 'Crouching Tiger, Hidden Dragon', '卧虎藏龙');
    expect(service.flights().length).toBe(1);
    expect(service.flights()[0].startX).toBe(200);
    expect(service.flights()[0].startY).toBe(420);
    expect(service.flights()[0].titleEn).toBe('Crouching Tiger, Hidden Dragon');
  });
});
