import { Component, inject, OnInit } from '@angular/core';
import { Clock } from '../../services/clock';
import { Theme, ThemeMode } from '../../services/theme';
import { Weather } from '../../services/weather';

@Component({
  imports: [],
  selector: 'app-header-bar',
  styleUrl: './header-bar.css',
  templateUrl: './header-bar.html',
})
export class HeaderBar implements OnInit {
  // Inject Signal-powered services
  protected readonly clock = inject(Clock);
  protected readonly weather = inject(Weather);
  protected readonly theme = inject(Theme);

  ngOnInit(): void {
    if (this.weather.temperature() === null) {
      this.weather.loadCity(this.weather.cities[0]);
    }
  }

  protected onCityChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.weather.selectCityById(select.value);
  }

  protected onUseLocation(): void {
    this.weather.useMyLocation();
  }

  protected onSelectTheme(mode: ThemeMode): void {
    this.theme.setTheme(mode);
  }
}
