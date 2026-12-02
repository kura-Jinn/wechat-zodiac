import { Component, inject } from '@angular/core';
import { Horoscope } from '../../services/horoscope';

@Component({
  imports: [],
  selector: 'app-quote-bubble',
  styleUrl: './quote-bubble.css',
  templateUrl: './quote-bubble.html',
})
export class QuoteBubble {
  protected readonly horoscope = inject(Horoscope);

  protected onDrawQuote(): void {
    this.horoscope.drawRandomQuote();
  }
}
