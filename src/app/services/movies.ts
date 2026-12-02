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

export const ELEMENT_SYMBOLS: Record<ZodiacElement['key'], string> = {
  wood: '木',
  fire: '火',
  earth: '土',
  metal: '金',
  water: '水',
};

export interface MovieRow {
  id: string;
  title: string;
  subtitle: string;
  movies: ChineseMovie[];
  ranked?: boolean;
}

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

const MY_LIST_KEY = 'wx-zodiac-my-list';

function readMyList(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(MY_LIST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeMyList(ids: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(MY_LIST_KEY, JSON.stringify(ids));
  } catch {
    // Private mode / blocked storage: the list still works for this session.
  }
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
  {
    id: 'farewell-concubine',
    titleZh: '霸王别姬',
    titleEn: 'Farewell My Concubine',
    year: 1993,
    genreZh: '经典 · 剧情',
    genreEn: 'Classic · Drama',
    element: 'water',
    rating: '9.6',
    posterChar: '戏',
    taglineZh: '人生如戏，半生风华与一世深情',
    taglineEn: 'A lifetime on stage, a lifetime of devotion',
  },
  {
    id: 'infernal-affairs',
    titleZh: '无间道',
    titleEn: 'Infernal Affairs',
    year: 2002,
    genreZh: '犯罪 · 悬疑',
    genreEn: 'Crime · Thriller',
    element: 'metal',
    rating: '9.3',
    posterChar: '道',
    taglineZh: '身份与信念之间的无声对决',
    taglineEn: 'A silent duel between identity and duty',
  },
  {
    id: 'let-bullets-fly',
    titleZh: '让子弹飞',
    titleEn: 'Let the Bullets Fly',
    year: 2010,
    genreZh: '喜剧 · 动作',
    genreEn: 'Comedy · Action',
    element: 'fire',
    rating: '9.0',
    posterChar: '飞',
    taglineZh: '荒诞江湖里的一枪惊雷',
    taglineEn: 'A razor-sharp romp through a lawless west',
  },
  {
    id: 'grandmaster',
    titleZh: '一代宗师',
    titleEn: 'The Grandmaster',
    year: 2013,
    genreZh: '武侠 · 传记',
    genreEn: 'Wuxia · Biography',
    element: 'wood',
    rating: '8.2',
    posterChar: '宗',
    taglineZh: '一门武学，一代风骨，一场相逢',
    taglineEn: 'A martial legacy written in rain and memory',
  },
  {
    id: 'wandering-earth-2',
    titleZh: '流浪地球2',
    titleEn: 'The Wandering Earth II',
    year: 2023,
    genreZh: '科幻 · 冒险',
    genreEn: 'Sci-Fi · Adventure',
    element: 'earth',
    rating: '8.3',
    posterChar: '宇',
    taglineZh: '以文明之名，向星辰大海启航',
    taglineEn: 'Carrying civilisation beyond the stars',
  },
  {
    id: 'creation-gods',
    titleZh: '封神第一部',
    titleEn: 'Creation of the Gods I',
    year: 2023,
    genreZh: '神话 · 史诗',
    genreEn: 'Mythology · Epic',
    element: 'fire',
    rating: '7.8',
    posterChar: '神',
    taglineZh: '人神共舞，少年英雄踏火而来',
    taglineEn: 'Gods and mortals collide in a blazing epic',
  },
  {
    id: 'hi-mom',
    titleZh: '你好，李焕英',
    titleEn: 'Hi, Mom',
    year: 2021,
    genreZh: '喜剧 · 家庭',
    genreEn: 'Comedy · Family',
    element: 'earth',
    rating: '8.0',
    posterChar: '妈',
    taglineZh: '笑着笑着，就想起最想见的人',
    taglineEn: 'A warm, funny love letter to mom',
  },
  {
    id: 'better-days',
    titleZh: '少年的你',
    titleEn: 'Better Days',
    year: 2019,
    genreZh: '青春 · 剧情',
    genreEn: 'Drama · Youth',
    element: 'water',
    rating: '8.2',
    posterChar: '少',
    taglineZh: '在漫长黑夜里彼此守护的光',
    taglineEn: 'Two lonely souls guarding each other',
  },
];

@Service()
export class Movies {
  private readonly horoscope = inject(Horoscope);

  private readonly _selectedMovieId = signal<string | null>(null);
  private readonly _filterByElement = signal<boolean>(false);
  private readonly _searchQuery = signal<string>('');
  private readonly _myList = signal<string[]>(readMyList());

  // Store / watch-options state
  private readonly _watchMovieId = signal<string | null>(null);
  private readonly _transaction = signal<MovieTransaction>('rent');
  private readonly _quality = signal<MovieQuality>('hd');
  private readonly _subscribed = signal<boolean>(false);
  private readonly _library = signal<Record<string, MovieEntitlement>>({});
  private readonly _orderMessage = signal<string | null>(null);

  readonly selectedMovieId = this._selectedMovieId.asReadonly();
  readonly filterByElement = this._filterByElement.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly myList = this._myList.asReadonly();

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

  readonly hasSearch = computed(() => this._searchQuery().trim().length > 0);

  /** Look up by Chinese/English title, genre, year, tagline, element or poster symbol. */
  readonly searchResults = computed<ChineseMovie[]>(() => {
    const query = this._searchQuery().trim().toLowerCase();
    if (!query) return [];

    return CHINESE_MOVIES.filter((movie) =>
      [
        movie.titleZh,
        movie.titleEn,
        String(movie.year),
        movie.genreZh,
        movie.genreEn,
        movie.taglineZh,
        movie.taglineEn,
        movie.element,
        movie.posterChar,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  });

  readonly myListMovies = computed<ChineseMovie[]>(() => {
    const ids = this._myList();
    return CHINESE_MOVIES.filter((movie) => ids.includes(movie.id));
  });

  readonly continueWatching = computed<ChineseMovie[]>(() => {
    const library = this._library();
    return CHINESE_MOVIES.filter((movie) => Boolean(library[movie.id]));
  });

  readonly featuredMovie = computed<ChineseMovie | null>(() => {
    const byRating = [...CHINESE_MOVIES].sort((a, b) => Number(b.rating) - Number(a.rating));
    return byRating[0] ?? null;
  });

  /**
   * Netflix/Disney+-style rows: continue watching, Top 10, personalized,
   * my list, themed collections and awards.
   */
  readonly rows = computed<MovieRow[]>(() => {
    const profile = this.horoscope.profile();
    const userElement = profile.element.key;
    const byRating = [...CHINESE_MOVIES].sort((a, b) => Number(b.rating) - Number(a.rating));
    const hasGenre = (movie: ChineseMovie, terms: string[]) =>
      terms.some(
        (term) => movie.genreEn.toLowerCase().includes(term) || movie.genreZh.includes(term),
      );

    const rows: MovieRow[] = [];

    if (this.continueWatching().length) {
      rows.push({
        id: 'continue',
        title: 'Continue Watching',
        subtitle: 'Pick up where you left off · 继续观看',
        movies: this.continueWatching(),
      });
    }

    rows.push({
      id: 'top10',
      title: 'Top 10 Today',
      subtitle: 'Ranked by rating · 今日十佳',
      movies: byRating.slice(0, 10),
      ranked: true,
    });

    rows.push({
      id: 'for-you',
      title: `Because you're a ${profile.titleEn}`,
      subtitle: `Picks for the ${profile.animal.en} (${profile.animal.zh}) · ${profile.element.en} element`,
      movies: CHINESE_MOVIES.filter((movie) => movie.element === userElement),
    });

    if (this.myListMovies().length) {
      rows.push({
        id: 'my-list',
        title: 'My List',
        subtitle: 'Saved for later · 我的片单',
        movies: this.myListMovies(),
      });
    }

    rows.push({
      id: 'wuxia',
      title: 'Wuxia & Myth',
      subtitle: 'Swords, legends and destiny · 武侠神话',
      movies: CHINESE_MOVIES.filter((movie) =>
        hasGenre(movie, ['wuxia', 'mythology', 'fantasy', '武侠', '神话', '奇幻']),
      ),
    });

    rows.push({
      id: 'fantasy',
      title: 'Fantasy Worlds',
      subtitle: 'Animation, sci-fi and folklore · 奇幻世界',
      movies: CHINESE_MOVIES.filter((movie) =>
        hasGenre(movie, [
          'fantasy',
          'sci-fi',
          'mythology',
          'animation',
          '奇幻',
          '科幻',
          '神话',
          '动画',
        ]),
      ),
    });

    rows.push({
      id: 'awards',
      title: 'Award Winners',
      subtitle: 'Rated 8.8 or higher · 获奖佳作',
      movies: byRating.filter((movie) => Number(movie.rating) >= 8.8),
    });

    rows.push({
      id: 'classics',
      title: 'Timeless Classics',
      subtitle: 'Classics from 1991–2002 · 经典回顾',
      movies: CHINESE_MOVIES.filter((movie) => movie.year <= 2002),
    });

    // Continue Watching should show even with a single title.
    return rows.filter((row) => row.id === 'continue' || row.movies.length >= 2);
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

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  clearSearch(): void {
    this._searchQuery.set('');
  }

  isInMyList(movieId: string): boolean {
    return this._myList().includes(movieId);
  }

  toggleMyList(movieId: string): void {
    this._myList.update((ids) => {
      const next = ids.includes(movieId) ? ids.filter((id) => id !== movieId) : [...ids, movieId];
      writeMyList(next);
      return next;
    });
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
