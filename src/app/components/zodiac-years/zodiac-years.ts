import { Component, inject } from '@angular/core';
import { Horoscope } from '../../services/horoscope';

@Component({
  selector: 'app-zodiac-years',
  imports: [],
  styleUrl: './zodiac-years.css',
  templateUrl: './zodiac-years.html',
})
export class ZodiacYears {
  protected readonly horoscope = inject(Horoscope);

  // Year/animal pairs on this chart are verified against these public tables.
  protected readonly timeAndDateUrl =
    'https://www.timeanddate.com/calendar/chinese-zodiac-signs.html';
  protected readonly zodiacRuneUrl = 'https://zodiacrune.com/zodiac/years/';

  protected onSelectYear(year: number): void {
    // Mid-year is always after Lunar New Year, so the selected animal is stable.
    this.horoscope.setBirthday(`${year}-07-01`);
  }
}
