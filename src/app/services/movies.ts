import { computed, inject, Service, signal } from '@angular/core';
import { Horoscope, ZodiacElement } from './horoscope';

export interface ChineseMovie {
  id: string;
  titleZh: string;
  titleEn: string;
  year: number;
  genreZh: string;
  genreEn: string;
  element: ZodiacElement['key'];
  rating: string;
  posterChar: string;
  posterUrl?: string;
  taglineZh: string;
  taglineEn: string;
}

export type MovieQuality = 'sd' | 'hd';
export type MovieTransaction = 'rent' | 'buy';
export type MovieEntitlement = 'rented' | 'owned';

export interface MoviePriceSet {
  sd: number;
  hd: number;
}

/** Rent / buy prices requested for the cinema store. */
export const MOVIE_PRICING: Record<MovieTransaction, MoviePriceSet> = {
  rent: { sd: 9.99, hd: 12.99 },
  buy: { sd: 21.99, hd: 25.99 },
};

/** All-access subscription. Change this one number to reprice the pass. */
export const CINEMA_PASS = {
  monthly: 14.99,
  label: 'Cinema Pass',
  quality: 'HD' as const,
};

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

const CHINESE_MOVIES: ChineseMovie[] = [
  {
    id: 'crouching-tiger',
    titleZh: '卧虎藏龙',
    titleEn: 'Crouching Tiger, Hidden Dragon',
    year: 2000,
    genreZh: '武侠 · 史诗',
    genreEn: 'Wuxia · Epic',
    element: 'wood',
    rating: '8.9',
    posterChar: '龙',
    posterUrl: 'posters/crouching-tiger.jpg',
    taglineZh: '竹林听风，以柔克刚的江湖诗意',
    taglineEn: 'Bamboo winds and graceful martial spirit',
  },
  {
    id: 'hero',
    titleZh: '英雄',
    titleEn: 'Hero',
    year: 2002,
    genreZh: '武侠 · 美学',
    genreEn: 'Wuxia · Visual Art',
    element: 'fire',
    rating: '8.7',
    posterChar: '剑',
    posterUrl: 'posters/hero.jpg',
    taglineZh: '赤焰红叶间的天下大义',
    taglineEn: 'Crimson leaves and legendary devotion',
  },
  {
    id: 'in-the-mood-for-love',
    titleZh: '花样年华',
    titleEn: 'In the Mood for Love',
    year: 2000,
    genreZh: '文艺 · 浪漫',
    genreEn: 'Romance · Classic',
    element: 'water',
    rating: '9.1',
    posterChar: '花',
    posterUrl: 'posters/in-the-mood-for-love.jpg',
    taglineZh: '霓虹细雨中流动的东方情韵',
    taglineEn: 'Timeless elegance drifting through warm rain',
  },
  {
    id: 'ne-zha',
    titleZh: '哪吒之魔童降世',
    titleEn: 'Ne Zha',
    year: 2019,
    genreZh: '神话 · 动画',
    genreEn: 'Mythology · Animation',
    element: 'fire',
    rating: '8.8',
    posterChar: '焰',
    posterUrl: 'posters/ne-zha.jpg',
    taglineZh: '我命由我不由天，破局逆袭之火',
    taglineEn: 'Defy fate with blazing courage',
  },
  {
    id: 'shadow',
    titleZh: '影',
    titleEn: 'Shadow',
    year: 2018,
    genreZh: '水墨 · 权谋',
    genreEn: 'Ink Wash · Drama',
    element: 'metal',
    rating: '8.4',
    posterChar: '影',
    posterUrl: 'posters/shadow.jpg',
    taglineZh: '黑白太极与锋锐智慧的极致对弈',
    taglineEn: 'Yin-Yang ink mastery and razor precision',
  },
  {
    id: 'wandering-earth',
    titleZh: '流浪地球',
    titleEn: 'The Wandering Earth',
    year: 2019,
    genreZh: '科幻 · 守护',
    genreEn: 'Sci-Fi · Adventure',
    element: 'earth',
    rating: '8.5',
    posterChar: '地',
    posterUrl: 'posters/wandering-earth.jpg',
    taglineZh: '带着家园奔赴星海的厚重信念',
    taglineEn: 'Grounded devotion carrying home across the stars',
  },
  {
    id: 'kung-fu-hustle',
    titleZh: '功夫',
    titleEn: 'Kung Fu Hustle',
    year: 2004,
    genreZh: '喜剧 · 动作',
    genreEn: 'Comedy · Martial Arts',
    element: 'metal',
    rating: '9.0',
    posterChar: '武',
    taglineZh: '笑中带燃，唤醒心中沉睡的绝世高手',
    taglineEn: 'Playful wit awakening hidden legend',
  },
  {
    id: 'green-snake',
    titleZh: '白蛇：缘起',
    titleEn: 'White Snake',
    year: 2019,
    genreZh: '奇幻 · 东方',
    genreEn: 'Fantasy · Folklore',
    element: 'water',
    rating: '8.6',
    posterChar: '缘',
    posterUrl: 'posters/white-snake.jpg',
    taglineZh: '千年一遇的灵动奇缘',
    taglineEn: 'A luminous legend across a thousand years',
  },
  {
    id: 'red-lantern',
    titleZh: '大红灯笼高高挂',
    titleEn: 'Raise the Red Lantern',
    year: 1991,
    genreZh: '经典 · 剧情',
    genreEn: 'Classic · Drama',
    element: 'earth',
    rating: '8.8',
    posterChar: '灯',
    posterUrl: 'posters/red-lantern.jpg',
    taglineZh: '朱门深院下的东方光影叙事',
    taglineEn: 'Rich crimson lantern cinematography',
  },
  {
    id: 'ip-man',
    titleZh: '叶问',
    titleEn: 'Ip Man',
    year: 2008,
    genreZh: '传记 · 功夫',
    genreEn: 'Biography · Action',
    element: 'wood',
    rating: '8.8',
    posterChar: '咏',
    posterUrl: 'posters/ip-man.jpg',
    taglineZh: '谦逊守道，以武修心的东方宗师',
    taglineEn: 'Humble discipline and unstoppable poise',
  },
];

@Service()
export class Movies {
  private readonly horoscope = inject(Horoscope);

  private readonly _selectedMovieId = signal<string | null>(null);
  private readonly _filterByElement = signal<boolean>(false);

  // Store / watch-options state
  private readonly _watchMovieId = signal<string | null>(null);
  private readonly _transaction = signal<MovieTransaction>('rent');
  private readonly _quality = signal<MovieQuality>('hd');
  private readonly _subscribed = signal<boolean>(false);
  private readonly _library = signal<Record<string, MovieEntitlement>>({});
  private readonly _orderMessage = signal<string | null>(null);

  readonly selectedMovieId = this._selectedMovieId.asReadonly();
  readonly filterByElement = this._filterByElement.asReadonly();

  readonly watchMovieId = this._watchMovieId.asReadonly();
  readonly transaction = this._transaction.asReadonly();
  readonly quality = this._quality.asReadonly();
  readonly subscribed = this._subscribed.asReadonly();
  readonly library = this._library.asReadonly();
  readonly orderMessage = this._orderMessage.asReadonly();

  readonly pricing = MOVIE_PRICING;
  readonly pass = CINEMA_PASS;

  // Sorts movies so those matching the user's Wu Xing element appear first
  readonly movies = computed<ChineseMovie[]>(() => {
    const userElement = this.horoscope.profile().element.key;
    const list = this._filterByElement()
      ? CHINESE_MOVIES.filter((m) => m.element === userElement)
      : [...CHINESE_MOVIES];

    return list.sort((a, b) => {
      const aMatch = a.element === userElement ? 0 : 1;
      const bMatch = b.element === userElement ? 0 : 1;
      return aMatch - bMatch;
    });
  });

  readonly selectedMovie = computed<ChineseMovie | null>(() => {
    const id = this._selectedMovieId();
    return CHINESE_MOVIES.find((m) => m.id === id) ?? null;
  });

  readonly watchMovie = computed<ChineseMovie | null>(() => {
    const id = this._watchMovieId();
    return CHINESE_MOVIES.find((m) => m.id === id) ?? null;
  });

  /** Price of the currently selected rent/buy option. */
  readonly price = computed(() => MOVIE_PRICING[this._transaction()][this._quality()]);

  readonly qualityLabel = computed(() => (this._quality() === 'hd' ? 'HD' : 'SD'));

  selectMovie(id: string): void {
    this._selectedMovieId.set(id);
  }

  toggleElementFilter(): void {
    this._filterByElement.update((v) => !v);
  }

  openWatchOptions(movieId: string): void {
    this._watchMovieId.set(movieId);
    this._selectedMovieId.set(movieId);
    this._transaction.set('rent');
    this._quality.set('hd');
    this._orderMessage.set(null);
  }

  closeWatchOptions(): void {
    this._watchMovieId.set(null);
    this._orderMessage.set(null);
  }

  setTransaction(transaction: MovieTransaction): void {
    this._transaction.set(transaction);
    this._orderMessage.set(null);
  }

  setQuality(quality: MovieQuality): void {
    this._quality.set(quality);
    this._orderMessage.set(null);
  }

  priceFor(quality: MovieQuality): number {
    return MOVIE_PRICING[this._transaction()][quality];
  }

  /** Demo subscription — no payment is processed. */
  subscribe(): void {
    this._subscribed.set(true);
    this._orderMessage.set(
      `${CINEMA_PASS.label} active · ${formatUsd(CINEMA_PASS.monthly)}/mo demo`,
    );
  }

  /** Demo checkout — records the rent/buy entitlement in memory. */
  checkout(): void {
    const movie = this.watchMovie();
    if (!movie) return;

    if (this._subscribed()) {
      this._orderMessage.set(`Now playing ${movie.titleEn} with ${CINEMA_PASS.label}`);
      return;
    }

    const transaction = this._transaction();
    const quality = this._quality();
    const amount = this.price();

    this._library.update((library) => ({
      ...library,
      [movie.id]: transaction === 'buy' ? 'owned' : 'rented',
    }));
    this._orderMessage.set(
      `${transaction === 'rent' ? 'Rented' : 'Purchased'} ${movie.titleEn} · ${quality.toUpperCase()} · ${formatUsd(amount)} (demo)`,
    );
  }
}
