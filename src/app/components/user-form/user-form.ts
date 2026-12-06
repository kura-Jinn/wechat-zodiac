import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { Horoscope } from '../../services/horoscope';
import { Share } from '../../services/share';
import { Weather } from '../../services/weather';

interface SamplePreset {
  labelZh: string;
  name: string;
  birthDate: string;
  location: string;
}

@Component({
  imports: [],
  selector: 'app-user-form',
  styleUrl: './user-form.css',
  templateUrl: './user-form.html',
})
export class UserForm implements OnInit {
  protected readonly horoscope = inject(Horoscope);
  protected readonly weather = inject(Weather);
  private readonly share = inject(Share);

  protected readonly nameInput = signal('');
  protected readonly birthDateInput = signal('1998-05-14');
  protected readonly locationInput = signal('Brussels');
  protected readonly submitted = signal(false);

  protected readonly presets: SamplePreset[] = [
    { labelZh: '1988 土龙 · Beijing', name: 'Mei', birthDate: '1988-08-18', location: 'Beijing' },
    { labelZh: '1998 土虎 · Brussels', name: '', birthDate: '1998-05-14', location: 'Brussels' },
    { labelZh: '2000 金龙 · Shanghai', name: 'Chen', birthDate: '2000-09-21', location: 'Shanghai' },
  ];

  constructor() {
    // Keep the date input synced if the user taps a year in the Animal by Year chart
    effect(() => {
      const currentBday = this.horoscope.birthday();
      if (currentBday !== this.birthDateInput()) {
        this.birthDateInput.set(currentBday);
      }
    });
  }

  ngOnInit(): void {
    this.nameInput.set(this.horoscope.name());
    this.birthDateInput.set(this.horoscope.birthday());
    this.locationInput.set(this.weather.locationQuery() || 'Brussels');

    if (!this.weather.weather() && !this.weather.loading()) {
      this.weather.loadLocation(this.locationInput());
    }
  }

  protected onNameInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.nameInput.set(val);
    this.horoscope.setName(val);
  }

  protected onBirthDateInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.birthDateInput.set(val);
    // Immediately transform the whole site according to the selected birth date's animal!
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      this.horoscope.setBirthday(val);
      this.share.updateBrowserUrl();
    }
  }

  protected onLocationInput(event: Event): void {
    this.locationInput.set((event.target as HTMLInputElement).value);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);

    const birthDate = this.birthDateInput().trim();
    const location = this.locationInput().trim();
    if (!birthDate || !location) return;

    this.horoscope.calculate(this.nameInput(), birthDate);
    this.weather.loadLocation(location);
    this.share.updateBrowserUrl();
  }

  protected onUseGps(): void {
    this.locationInput.set('My Location');
    this.weather.useMyLocation();
  }

  protected applyPreset(preset: SamplePreset): void {
    this.nameInput.set(preset.name);
    this.birthDateInput.set(preset.birthDate);
    this.locationInput.set(preset.location);
    this.submitted.set(false);
    this.horoscope.calculate(preset.name, preset.birthDate);
    this.weather.loadLocation(preset.location);
    this.share.updateBrowserUrl();
  }
}
