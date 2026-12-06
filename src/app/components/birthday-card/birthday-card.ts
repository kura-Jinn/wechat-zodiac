import { Component, inject } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';
import { Horoscope } from '../../services/horoscope';
import { Share } from '../../services/share';

@Component({
  imports: [],
  selector: 'app-birthday-card',
  styleUrl: './birthday-card.css',
  templateUrl: './birthday-card.html',
})
export class BirthdayCard {
  protected readonly horoscope = inject(Horoscope);
  protected readonly share = inject(Share);
  private readonly dragonFx = inject(DragonFx);

  protected onDrawFortune(): void {
    this.horoscope.drawRandomQuote();
  }

  protected onCopyLink(): void {
    void this.share.copyLink();
  }

  protected onSummonShenron(event: MouseEvent): void {
    const p = this.horoscope.profile();
    this.dragonFx.launchFromEvent(event, p.titleEn, p.titleZh);
  }
}
