import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

interface GeocodeResponse {
  results?: {
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  }[];
}

interface OpenMeteoResponse {
  timezone?: string;
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
}

interface WeatherCondition {
  zh: string;
  en: string;
  icon: string;
}

export interface WeatherData {
  city: string;
  region: string;
  timezone: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  conditionZh: string;
  conditionEn: string;
  icon: string;
}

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

  private readonly _locationQuery = signal<string>('Brussels');
  private readonly _weather = signal<WeatherData | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly locationQuery = this._locationQuery.asReadonly();
  readonly weather = this._weather.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** Looks up ANY typed city via Open-Meteo Geocoding + live forecast (no API key needed) */
  loadLocation(query: string): void {
    const clean = query.trim();
    if (!clean) return;

    this._locationQuery.set(clean);
    this._loading.set(true);
    this._error.set(null);

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=1&language=en&format=json`;

    this.http.get<GeocodeResponse>(geoUrl).subscribe({
      next: (geo) => {
        const hit = geo.results?.[0];
        if (!hit) {
          this._weather.set(null);
          this._error.set(`Could not find weather for "${clean}".`);
          this._loading.set(false);
          return;
        }
        const region = [hit.admin1, hit.country].filter(Boolean).join(', ');
        this.fetchForecast(hit.name, region, hit.latitude, hit.longitude, hit.timezone ?? '');
      },
      error: () => {
        this._weather.set(null);
        this._error.set('Could not load weather for that location.');
        this._loading.set(false);
      },
    });
  }

  useMyLocation(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.loadLocation('Brussels');
      return;
    }

    this._loading.set(true);
    this._error.set(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this._locationQuery.set('My Location');
        this.fetchForecast('Current Location', 'GPS', pos.coords.latitude, pos.coords.longitude, '');
      },
      () => {
        this.loadLocation('Brussels');
      },
      { timeout: 6000 },
    );
  }

  private fetchForecast(
    city: string,
    region: string,
    lat: number,
    lon: number,
    fallbackTz: string,
  ): void {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto`;

    this.http.get<OpenMeteoResponse>(url).subscribe({
      next: (res) => {
        if (res.current) {
          const cond = mapWmoCode(res.current.weather_code, res.current.is_day);
          this._weather.set({
            city,
            region,
            timezone: res.timezone || fallbackTz,
            temperature: Math.round(res.current.temperature_2m),
            humidity: Math.round(res.current.relative_humidity_2m),
            windSpeed: Math.round(res.current.wind_speed_10m),
            conditionZh: cond.zh,
            conditionEn: cond.en,
            icon: cond.icon,
          });
        }
        this._loading.set(false);
      },
      error: () => {
        this._weather.set(null);
        this._error.set('Could not load weather for that location.');
        this._loading.set(false);
      },
    });
  }
}
