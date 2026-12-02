import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

export interface WeatherCity {
  id: string;
  zh: string;
  en: string;
  lat: number;
  lon: number;
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
    is_day: number;
  };
}

interface WeatherCondition {
  zh: string;
  en: string;
  icon: string;
}

export const PRESET_CITIES: WeatherCity[] = [
  { id: 'beijing', zh: '北京', en: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { id: 'shanghai', zh: '上海', en: 'Shanghai', lat: 31.2304, lon: 121.4737 },
  { id: 'hongkong', zh: '香港', en: 'Hong Kong', lat: 22.3193, lon: 114.1694 },
  { id: 'brussels', zh: '布鲁塞尔', en: 'Brussels', lat: 50.8503, lon: 4.3517 },
  { id: 'taipei', zh: '台北', en: 'Taipei', lat: 25.033, lon: 121.5654 },
];

function mapWmoCode(code: number, isDay: number): WeatherCondition {
  if (code === 0) return { zh: '晴', en: 'Clear Sky', icon: isDay ? '☀️' : '🌙' };
  if (code <= 2) return { zh: '多云', en: 'Partly Cloudy', icon: isDay ? '⛅' : '☁️' };
  if (code === 3) return { zh: '阴', en: 'Overcast', icon: '☁️' };
  if (code === 45 || code === 48) return { zh: '雾', en: 'Foggy', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { zh: '毛毛雨', en: 'Drizzle', icon: '🌦️' };
  if (code >= 61 && code <= 67) return { zh: '雨', en: 'Rain', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { zh: '雪', en: 'Snow', icon: '❄️' };
  if (code >= 80 && code <= 82) return { zh: '阵雨', en: 'Showers', icon: '🌦️' };
  if (code >= 85 && code <= 86) return { zh: '阵雪', en: 'Snow Showers', icon: '🌨️' };
  if (code >= 95) return { zh: '雷阵雨', en: 'Thunderstorm', icon: '⛈️' };
  return { zh: '晴朗', en: 'Fair', icon: '🌤️' };
}

@Service()
export class Weather {
  private readonly http = inject(HttpClient);

  readonly cities = PRESET_CITIES;

  // Writable private signals for live weather state
  private readonly _city = signal<WeatherCity>(PRESET_CITIES[0]);
  private readonly _temperature = signal<number | null>(null);
  private readonly _conditionZh = signal<string>('获取中');
  private readonly _conditionEn = signal<string>('Loading');
  private readonly _icon = signal<string>('🌤️');
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  // Readonly public signals consumed by HeaderBar component
  readonly city = this._city.asReadonly();
  readonly temperature = this._temperature.asReadonly();
  readonly conditionZh = this._conditionZh.asReadonly();
  readonly conditionEn = this._conditionEn.asReadonly();
  readonly icon = this._icon.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  selectCityById(cityId: string): void {
    const found = this.cities.find((c) => c.id === cityId);
    if (found) {
      this.loadCity(found);
    }
  }

  loadCity(city: WeatherCity): void {
    this._city.set(city);
    this._loading.set(true);
    this._error.set(null);

    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,weather_code,is_day&timezone=auto`;

    this.http.get<OpenMeteoResponse>(url).subscribe({
      next: (res) => {
        if (res.current) {
          const cond = mapWmoCode(res.current.weather_code, res.current.is_day);
          this._temperature.set(Math.round(res.current.temperature_2m));
          this._conditionZh.set(cond.zh);
          this._conditionEn.set(cond.en);
          this._icon.set(cond.icon);
        }
        this._loading.set(false);
      },
      error: () => {
        this._error.set('离线天气 · Offline');
        this._conditionZh.set('微风晴');
        this._conditionEn.set('Mild & Clear');
        this._icon.set('🌤️');
        this._loading.set(false);
      },
    });
  }

  useMyLocation(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.loadCity(PRESET_CITIES[0]);
      return;
    }

    this._loading.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.loadCity({
          id: 'local',
          zh: '当前位置',
          en: 'Local',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        // Fallback smoothly to Beijing if geolocation permission is denied
        this.loadCity(PRESET_CITIES[0]);
      },
      { timeout: 6000 },
    );
  }
}
