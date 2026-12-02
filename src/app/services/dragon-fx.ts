import { Service, signal } from '@angular/core';

export interface DragonFlight {
  id: number;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
  facingLeft: boolean;
  titleEn: string;
  titleZh: string;
}

@Service()
export class DragonFx {
  private nextId = 1;
  private readonly _flights = signal<DragonFlight[]>([]);
  readonly flights = this._flights.asReadonly();

  /**
   * Summons Shenron at the click coordinates displaying the English movie title,
   * arcs past the zodiac table, and soars slowly off the screen (silent).
   */
  launchFromEvent(event: MouseEvent, titleEn: string, titleZh = '神龙'): void {
    if (typeof window === 'undefined') return;

    const startX = event.clientX;
    const startY = event.clientY;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const tableEl = document.querySelector<HTMLElement>('[data-dragon-target="table"]');
    let midX = vw * 0.5;
    let midY = Math.max(100, startY - 120);

    if (tableEl) {
      const rect = tableEl.getBoundingClientRect();
      midX = rect.left + rect.width * 0.5;
      midY = rect.top + rect.height * 0.4;
    }

    const flyRight = startX <= vw * 0.55;
    const endX = flyRight ? vw + 340 : -340;
    const endY = Math.max(-180, Math.min(vh * 0.14, midY - 160));

    const id = this.nextId++;
    const flight: DragonFlight = {
      id,
      startX,
      startY,
      midX,
      midY,
      endX,
      endY,
      facingLeft: !flyRight,
      titleEn,
      titleZh,
    };

    this._flights.update((list) => [...list, flight]);

    setTimeout(() => {
      this._flights.update((list) => list.filter((item) => item.id !== id));
    }, 4500);
  }
}
