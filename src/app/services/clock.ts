import { computed, DestroyRef, inject, Service, signal } from '@angular/core';

interface Shichen {
  zh: string;
  en: string;
}

const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// Traditional Chinese 2-hour periods (十二时辰)
const SHICHEN_LIST: Shichen[] = [
  { zh: '子时', en: 'Rat Hour' },     // 23:00 - 01:00
  { zh: '丑时', en: 'Ox Hour' },      // 01:00 - 03:00
  { zh: '寅时', en: 'Tiger Hour' },   // 03:00 - 05:00
  { zh: '卯时', en: 'Rabbit Hour' },  // 05:00 - 07:00
  { zh: '辰时', en: 'Dragon Hour' },  // 07:00 - 09:00
  { zh: '巳时', en: 'Snake Hour' },   // 09:00 - 11:00
  { zh: '午时', en: 'Horse Hour' },   // 11:00 - 13:00
  { zh: '未时', en: 'Goat Hour' },    // 13:00 - 15:00
  { zh: '申时', en: 'Monkey Hour' },  // 15:00 - 17:00
  { zh: '酉时', en: 'Rooster Hour' }, // 17:00 - 19:00
  { zh: '戌时', en: 'Dog Hour' },     // 19:00 - 21:00
  { zh: '亥时', en: 'Pig Hour' },     // 21:00 - 23:00
];

@Service()
export class Clock {
  private readonly destroyRef = inject(DestroyRef);

  // 1. Private writable signal holding the live timestamp
  private readonly _now = signal(new Date());

  // 2. Public derived (computed) signals — automatically update every second
  readonly time = computed(() =>
    this._now().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
  );

  readonly chineseDate = computed(() => {
    const d = this._now();
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS_ZH[d.getDay()]}`;
  });

  readonly englishDate = computed(() =>
    this._now().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  );

  readonly shichen = computed<Shichen>(() => {
    const hour = this._now().getHours();
    const index = Math.floor(((hour + 1) % 24) / 2);
    return SHICHEN_LIST[index];
  });

  constructor() {
    const timerId = setInterval(() => {
      this._now.set(new Date());
    }, 1000);

    // Clean up interval automatically when the service is destroyed
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }
}
