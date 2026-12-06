import { Component, inject } from '@angular/core';
import { Clock } from '../../services/clock';
import { Horoscope } from '../../services/horoscope';
import { Theme, ThemeMode } from '../../services/theme';

@Component({
  imports: [],
  selector: 'app-header-bar',
  styleUrl: './header-bar.css',
  templateUrl: './header-bar.html',
})
export class HeaderBar {
  protected readonly clock = inject(Clock);
  protected readonly horoscope = inject(Horoscope);
  protected readonly theme = inject(Theme);

  protected onSelectTheme(mode: ThemeMode): void {
    this.theme.setTheme(mode);
  }
}
