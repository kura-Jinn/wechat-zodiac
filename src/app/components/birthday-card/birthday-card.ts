import { Component, inject } from '@angular/core';
import { Horoscope } from '../../services/horoscope';

interface SampleBirthday {
  labelZh: string;
  labelEn: string;
  date: string;
}

@Component({
  imports: [],
  selector: 'app-birthday-card',
  styleUrl: './birthday-card.css',
  templateUrl: './birthday-card.html',
})
export class BirthdayCard {
  protected readonly horoscope = inject(Horoscope);

  protected readonly quickPresets: SampleBirthday[] = [
    { labelZh: '1988 土龙', labelEn: 'Earth Dragon', date: '1988-08-18' },
    { labelZh: '1998 土虎', labelEn: 'Earth Tiger', date: '1998-05-14' },
    { labelZh: '2000 金龙', labelEn: 'Metal Dragon', date: '2000-09-21' },
    { labelZh: '2004 木猴', labelEn: 'Wood Monkey', date: '2004-03-10' },
  ];

  protected onBirthdayChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value) {
      this.horoscope.setBirthday(input.value);
    }
  }

  protected applyPreset(date: string): void {
    this.horoscope.setBirthday(date);
  }
}
