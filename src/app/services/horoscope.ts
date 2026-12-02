import { computed, Service, signal } from '@angular/core';

export interface ZodiacElement {
  key: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  zh: string;
  pinyin: string;
  en: string;
  color: string;
  softBg: string;
  forceZh: string;
  forceEn: string;
}

export interface ZodiacForce {
  key: 'yang' | 'yin';
  zh: string;
  pinyin: string;
  en: string;
  symbol: string;
  summaryZh: string;
  summaryEn: string;
}

export interface HoroscopeQuote {
  luckZh: string;
  luckEn: string;
  focusZh: string;
  focusEn: string;
  zh: string;
  pinyin: string;
  en: string;
}

export interface ZodiacAnimal {
  id: string;
  zh: string;
  pinyin: string;
  en: string;
  emoji: string;
  branchZh: string;
  traitsZh: string[];
  traitsEn: string[];
  luckyNumbers: number[];
  luckyColorZh: string;
  luckyColorEn: string;
  alliesZh: string;
  alliesEn: string;
  quotes: HoroscopeQuote[];
}

export interface ZodiacProfile {
  birthday: string;
  lunarYear: number;
  animal: ZodiacAnimal;
  element: ZodiacElement;
  force: ZodiacForce;
  titleZh: string;
  titleEn: string;
}

/** One row of the yearly animal chart (internet-sourced year table). */
export interface ZodiacYear {
  year: number;
  lunarYear: number;
  animal: ZodiacAnimal;
  element: ZodiacElement;
  force: ZodiacForce;
  titleZh: string;
  titleEn: string;
  isCurrent: boolean;
}

// Accurate Lunar New Year dates (Month-Day) for 1930–2035 so Jan/Feb birthdays map accurately
const LUNAR_NEW_YEAR_MD: Record<number, [number, number]> = {
  1930: [1, 30],
  1931: [2, 17],
  1932: [2, 6],
  1933: [1, 26],
  1934: [2, 14],
  1935: [2, 4],
  1936: [1, 24],
  1937: [2, 11],
  1938: [1, 31],
  1939: [2, 19],
  1940: [2, 8],
  1941: [1, 27],
  1942: [2, 15],
  1943: [2, 5],
  1944: [1, 25],
  1945: [2, 13],
  1946: [2, 2],
  1947: [1, 22],
  1948: [2, 10],
  1949: [1, 29],
  1950: [2, 17],
  1951: [2, 6],
  1952: [1, 27],
  1953: [2, 14],
  1954: [2, 3],
  1955: [1, 24],
  1956: [2, 12],
  1957: [1, 31],
  1958: [2, 18],
  1959: [2, 8],
  1960: [1, 28],
  1961: [2, 15],
  1962: [2, 5],
  1963: [1, 25],
  1964: [2, 13],
  1965: [2, 2],
  1966: [1, 21],
  1967: [2, 9],
  1968: [1, 30],
  1969: [2, 17],
  1970: [2, 6],
  1971: [1, 27],
  1972: [2, 15],
  1973: [2, 3],
  1974: [1, 23],
  1975: [2, 11],
  1976: [1, 31],
  1977: [2, 18],
  1978: [2, 7],
  1979: [1, 28],
  1980: [2, 16],
  1981: [2, 5],
  1982: [1, 25],
  1983: [2, 13],
  1984: [2, 2],
  1985: [2, 20],
  1986: [2, 9],
  1987: [1, 29],
  1988: [2, 17],
  1989: [2, 6],
  1990: [1, 27],
  1991: [2, 15],
  1992: [2, 4],
  1993: [1, 23],
  1994: [2, 10],
  1995: [1, 31],
  1996: [2, 19],
  1997: [2, 7],
  1998: [1, 28],
  1999: [2, 16],
  2000: [2, 5],
  2001: [1, 24],
  2002: [2, 12],
  2003: [2, 1],
  2004: [1, 22],
  2005: [2, 9],
  2006: [1, 29],
  2007: [2, 18],
  2008: [2, 7],
  2009: [1, 26],
  2010: [2, 14],
  2011: [2, 3],
  2012: [1, 23],
  2013: [2, 10],
  2014: [1, 31],
  2015: [2, 19],
  2016: [2, 8],
  2017: [1, 28],
  2018: [2, 16],
  2019: [2, 5],
  2020: [1, 25],
  2021: [2, 12],
  2022: [2, 1],
  2023: [1, 22],
  2024: [2, 10],
  2025: [1, 29],
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
};

// Five Elements (五行) indexed by Heavenly Stem pairs: 0-1 Metal, 2-3 Water, 4-5 Wood, 6-7 Fire, 8-9 Earth
const ELEMENTS_BY_LAST_DIGIT: ZodiacElement[] = [
  {
    key: 'metal',
    zh: '金',
    pinyin: 'Jīn',
    en: 'Metal',
    color: '#f5cc66',
    softBg: 'rgba(245, 204, 102, 0.14)',
    forceZh: '刚毅果断 · 精炼之力',
    forceEn: 'Clarity, precision & unyielding resolve',
  },
  {
    key: 'water',
    zh: '水',
    pinyin: 'Shuǐ',
    en: 'Water',
    color: '#7ac7ff',
    softBg: 'rgba(122, 199, 255, 0.14)',
    forceZh: '润物无声 · 智慧之流',
    forceEn: 'Adaptability, intuition & deep wisdom',
  },
  {
    key: 'wood',
    zh: '木',
    pinyin: 'Mù',
    en: 'Wood',
    color: '#63e6a8',
    softBg: 'rgba(99, 230, 168, 0.14)',
    forceZh: '生生不息 · 成长之势',
    forceEn: 'Vitality, creativity & expansive growth',
  },
  {
    key: 'fire',
    zh: '火',
    pinyin: 'Huǒ',
    en: 'Fire',
    color: '#ff74b8',
    softBg: 'rgba(255, 116, 184, 0.16)',
    forceZh: '炽热光明 · 破局之光',
    forceEn: 'Passion, leadership & radiant energy',
  },
  {
    key: 'earth',
    zh: '土',
    pinyin: 'Tǔ',
    en: 'Earth',
    color: '#f2b866',
    softBg: 'rgba(242, 184, 102, 0.14)',
    forceZh: '厚德载物 · 稳健之基',
    forceEn: 'Stability, trust & grounded strength',
  },
];

const FORCES: Record<'yang' | 'yin', ZodiacForce> = {
  yang: {
    key: 'yang',
    zh: '阳',
    pinyin: 'Yáng',
    en: 'Yang Force',
    symbol: '☀',
    summaryZh: '刚健外放 · 主动开创',
    summaryEn: 'Active, radiant & outward-driving momentum',
  },
  yin: {
    key: 'yin',
    zh: '阴',
    pinyin: 'Yīn',
    en: 'Yin Force',
    symbol: '☾',
    summaryZh: '沉静内敛 · 柔韧洞察',
    summaryEn: 'Reflective, intuitive & harmonizing depth',
  },
};

const ZODIAC_ANIMALS: ZodiacAnimal[] = [
  {
    id: 'rat',
    zh: '鼠',
    pinyin: 'Shǔ',
    en: 'Rat',
    emoji: '🐭',
    branchZh: '子',
    traitsZh: ['机智敏捷', '善于规划', '洞察先机'],
    traitsEn: ['Quick-witted', 'Resourceful', 'Sharp-eyed'],
    luckyNumbers: [2, 3],
    luckyColorZh: '青蓝',
    luckyColorEn: 'Blue & Gold',
    alliesZh: '龙 · 猴',
    alliesEn: 'Dragon & Monkey',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '机缘',
        focusEn: 'Opportunity',
        zh: '智者顺势而为，今日灵感将为你打开新门。',
        pinyin: 'Zhìzhě shùnshì ér wéi, jīnrì línggǎn jiāng wèi nǐ dǎkāi xīnmén.',
        en: 'The wise flow with the current—a sudden spark of insight opens a fresh door today.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '财运',
        focusEn: 'Prosperity',
        zh: '积沙成塔，细微的准备正悄然汇聚成大收获。',
        pinyin: 'Jī shā chéng tǎ, xìwēi de zhǔnbèi zhèng qiǎorán huìjù chéng dà shōuhuò.',
        en: 'Grains of sand build a pagoda; your quiet preparation is turning into real abundance.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '人缘',
        focusEn: 'Connections',
        zh: '贵人近在咫尺，真诚一句问候带来意外惊喜。',
        pinyin: 'Guìrén jìn zài zhǐchǐ, zhēnchéng yī jù wènhòu dàilái yìwài jīngxǐ.',
        en: 'A helpful ally is closer than you think—one sincere message brings an unexpected gift.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '心境',
        focusEn: 'Clarity',
        zh: '静水深流，慢下来反而能看清最快的捷径。',
        pinyin: 'Jìngshuǐ shēnliú, màn xiàlái fǎn ér néng kànqīng zuìkuài de jiéjìng.',
        en: 'Still waters run deep; slowing your pace reveals the fastest path forward.',
      },
    ],
  },
  {
    id: 'ox',
    zh: '牛',
    pinyin: 'Niú',
    en: 'Ox',
    emoji: '🐮',
    branchZh: '丑',
    traitsZh: ['笃实可靠', '坚韧不拔', '厚积薄发'],
    traitsEn: ['Steadfast', 'Dependable', 'Patient'],
    luckyNumbers: [1, 4],
    luckyColorZh: '竹青',
    luckyColorEn: 'Bamboo Green',
    alliesZh: '蛇 · 鸡',
    alliesEn: 'Snake & Rooster',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '事业',
        focusEn: 'Craft',
        zh: '一步一印，你长期的坚持正在迎来丰收时刻。',
        pinyin: 'Yībù yīyìn, nǐ chángqī de jiānchí zhèngzài yínglái fēngshōu shíkè.',
        en: 'Step by steady step, your patient dedication is arriving at its harvest season.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '安康',
        focusEn: 'Balance',
        zh: '稳如泰山，今日适合把复杂的事拆成简单小步。',
        pinyin: 'Wěn rú Tàishān, jīnrì shìhé bǎ fùzá de shì chāi chéng jiǎndān xiǎobù.',
        en: 'Steady as Mount Tai—break one big challenge into calm, simple steps today.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '贵人',
        focusEn: 'Trust',
        zh: '诚信是最好的名片，你的可靠赢得关键信任。',
        pinyin: 'Chéngxìn shì zuìhǎo de míngpiàn, nǐ de kěkào yíngdé guānjiàn xìnrèn.',
        en: 'Integrity is your finest seal; your reliability earns decisive trust today.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '心境',
        focusEn: 'Rest',
        zh: '耕耘之余亦需赏花，给自己留一杯茶的留白。',
        pinyin: 'Gēngyún zhīyú yì xū shǎnghuā, gěi zìjǐ liú yībēi chá de liúbái.',
        en: 'Beyond the harvest, pause to admire the blossoms—save quiet space for tea.',
      },
    ],
  },
  {
    id: 'tiger',
    zh: '虎',
    pinyin: 'Hǔ',
    en: 'Tiger',
    emoji: '🐯',
    branchZh: '寅',
    traitsZh: ['果敢无畏', '自带气场', '热忱直率'],
    traitsEn: ['Courageous', 'Magnetic', 'Bold'],
    luckyNumbers: [1, 3, 4],
    luckyColorZh: '靛蓝',
    luckyColorEn: 'Indigo & Orange',
    alliesZh: '马 · 狗',
    alliesEn: 'Horse & Dog',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '破局',
        focusEn: 'Breakthrough',
        zh: '如虎添翼，勇敢迈出第一步便已胜过半程。',
        pinyin: 'Rú hǔ tiān yì, yǒnggǎn màichū dìyībù biàn yǐ shèngguò bànchéng.',
        en: 'Like a tiger given wings—taking the bold first step already wins half the journey.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '引领',
        focusEn: 'Leadership',
        zh: '你的热情极具感染力，今日说出你的构想吧。',
        pinyin: 'Nǐ de rèqíng jígāo gǎnrǎnlì, jīnrì shuōchū nǐ de gòuxiǎng ba.',
        en: 'Your enthusiasm is contagious—voice the bold idea you have been holding back.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '谋略',
        focusEn: 'Strategy',
        zh: '刚柔并济，猛虎细嗅蔷薇方显大将风范。',
        pinyin: 'Gāngróu bìngjì, měnghǔ xì xiù qiángwēi fāng xiǎn dàjiàng fēngfàn.',
        en: 'Strength paired with gentleness—the tiger pausing to scent a rose shows true mastery.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '缘分',
        focusEn: 'Warmth',
        zh: '坦诚相待，意想不到的默契将在交谈中萌芽。',
        pinyin: 'Tǎnchéng xiāngdài, yìxiǎng bùdào de mòqì jiāng zài jiāotán zhōng méngyá.',
        en: 'Speak from the heart; an effortless understanding blossoms in conversation today.',
      },
    ],
  },
  {
    id: 'rabbit',
    zh: '兔',
    pinyin: 'Tù',
    en: 'Rabbit',
    emoji: '🐰',
    branchZh: '卯',
    traitsZh: ['温润优雅', '细腻善感', '从容机敏'],
    traitsEn: ['Graceful', 'Perceptive', 'Diplomatic'],
    luckyNumbers: [3, 4, 6],
    luckyColorZh: '月白',
    luckyColorEn: 'Jade & Pearl',
    alliesZh: '羊 · 猪',
    alliesEn: 'Goat & Pig',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '和谐',
        focusEn: 'Harmony',
        zh: '柔能克刚，你的温柔与分寸感化解一切难题。',
        pinyin: 'Róu néng kè gāng, nǐ de wēnróu yǔ fēncùngǎn huàjiě yīqiè nántí.',
        en: 'Gentleness overcomes force—your tact and grace effortlessly untangle a knot today.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '灵感',
        focusEn: 'Aesthetics',
        zh: '玉兔呈祥，今日对美与细节的直觉格外敏锐。',
        pinyin: 'Yùtù chéngxiáng, jīnrì duì měi yǔ xìjié de zhíjué géwài mǐnruì.',
        en: 'The Jade Rabbit brings auspicious signs—your eye for beauty and detail shines brightly.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '人缘',
        focusEn: 'Kindred Spirits',
        zh: '春风拂面，一次轻松的相聚带来久违的舒心。',
        pinyin: 'Chūnfēng fúmiàn, yīcì qīngsōng de xiāngjù dàilái jiǔwéi de shūxīn.',
        en: 'Like a spring breeze, a relaxed moment with good company refreshes your spirit.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '心安',
        focusEn: 'Serenity',
        zh: '护好自己的节奏，清欢自在便是上好福气。',
        pinyin: 'Hùhǎo zìjǐ de jiézòu, qīnghuān zìzài biàn shì shànghǎo fúqì.',
        en: 'Protect your calm rhythm—unhurried joy is the finest blessing of all.',
      },
    ],
  },
  {
    id: 'dragon',
    zh: '龙',
    pinyin: 'Lóng',
    en: 'Dragon',
    emoji: '🐉',
    branchZh: '辰',
    traitsZh: ['气宇轩昂', '志向高远', '革故鼎新'],
    traitsEn: ['Visionary', 'Charismatic', 'Ambitious'],
    luckyNumbers: [1, 6, 7],
    luckyColorZh: '赤金',
    luckyColorEn: 'Imperial Gold',
    alliesZh: '鼠 · 猴',
    alliesEn: 'Rat & Monkey',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '腾飞',
        focusEn: 'Ascent',
        zh: '龙腾云海，眼界放宽之处自有万里长风。',
        pinyin: 'Lóng téng yúnhǎi, yǎnjiè fàngkuān zhīchù zìyǒu wànlǐ chángfēng.',
        en: 'The dragon rises above the clouds—widen your horizon and tailwinds will carry you far.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '创造',
        focusEn: 'Creation',
        zh: '点石成金，今日把奇思妙想落地便是佳作。',
        pinyin: 'Diǎn shí chéng jīn, jīnrì bǎ qísī miàoxiǎng luòdì biàn shì jiāzuò.',
        en: 'Turn stone into gold—grounding one imaginative idea today creates something memorable.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '格局',
        focusEn: 'Perspective',
        zh: '不拘小节，抓大放小让你精力倍增、事半功倍。',
        pinyin: 'Bùjū xiǎojié, zhuādà fàngxiǎo ràng nǐ jīnglì bèizēng, shìbàn gōngbèi.',
        en: 'Focus on what truly matters; releasing tiny worries doubles your momentum.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '蓄势',
        focusEn: 'Gathering Power',
        zh: '潜龙在渊，今日静心蓄力只为明日一鸣惊人。',
        pinyin: 'Qiánlóng zài yuān, jīnrì jìngxīn xùlì zhǐ wèi míngrì yīmíng jīngrén.',
        en: 'The hidden dragon gathers strength in deep water—quiet focus prepares a dazzling leap.',
      },
    ],
  },
  {
    id: 'snake',
    zh: '蛇',
    pinyin: 'Shé',
    en: 'Snake',
    emoji: '🐍',
    branchZh: '巳',
    traitsZh: ['深邃睿智', '沉着优雅', '直觉敏锐'],
    traitsEn: ['Wise', 'Composed', 'Intuitive'],
    luckyNumbers: [2, 8, 9],
    luckyColorZh: '墨翠',
    luckyColorEn: 'Emerald & Crimson',
    alliesZh: '牛 · 鸡',
    alliesEn: 'Ox & Rooster',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '洞察',
        focusEn: 'Insight',
        zh: '慧眼识珠，别人忽略的细节正藏着你的胜算。',
        pinyin: 'Huìyǎn shízhū, biérén hūlüè de xìjié zhèng cángzhe nǐ de shèngsuàn.',
        en: 'A discerning eye spots the pearl—the clue others missed holds your advantage.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '蜕变',
        focusEn: 'Renewal',
        zh: '灵蛇蜕新，告别旧念头后轻装前行格外畅快。',
        pinyin: 'Língshé tuìxīn, gàobié jiù niàntou hòu qīngzhuāng qiánxíng géwài chàngkuài.',
        en: 'Shedding an old habit brings lightness—renewal makes your next chapter effortless.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '笃定',
        focusEn: 'Poise',
        zh: '处变不惊，你的沉静本身就是最强的定心丸。',
        pinyin: 'Chǔbiàn bùjīng, nǐ de chénjìng běnshēn jiùshì zuìqiáng de dìngxīnwán.',
        en: 'Unshaken by noise, your calm presence steadies every room you enter.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '灵感',
        focusEn: 'Intuition',
        zh: '相信第一直觉，安静聆听内心给出的答案。',
        pinyin: 'Xiāngxìn dìyī zhíjué, ānjìng língtīng nèixīn gěichū de dáàn.',
        en: 'Trust your first quiet instinct—your inner compass already knows the answer.',
      },
    ],
  },
  {
    id: 'horse',
    zh: '马',
    pinyin: 'Mǎ',
    en: 'Horse',
    emoji: '🐴',
    branchZh: '午',
    traitsZh: ['自由洒脱', '活力充沛', '一往无前'],
    traitsEn: ['Spirited', 'Independent', 'Energetic'],
    luckyNumbers: [2, 3, 7],
    luckyColorZh: '琥珀',
    luckyColorEn: 'Amber & Emerald',
    alliesZh: '虎 · 狗',
    alliesEn: 'Tiger & Dog',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '疾行',
        focusEn: 'Momentum',
        zh: '马到成功，今日行动力满格，所行皆坦途。',
        pinyin: 'Mǎ dào chénggōng, jīnrì xíngdònglì mǎngé, suǒxíng jiē tǎntú.',
        en: 'Swift success on arrival—your energy is at full stride and the road ahead is open.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '远行',
        focusEn: 'Exploration',
        zh: '换一条风景路走，意想不到的灵感在途中等你。',
        pinyin: 'Huàn yītiáo fēngjǐnglù zǒu, yìxiǎng bùdào de línggǎn zài túzhōng děng nǐ.',
        en: 'Take the scenic route today—fresh inspiration awaits just off your usual path.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '热忱',
        focusEn: 'Joy',
        zh: '心怀阳光，你的爽朗笑声能点亮一整天的氛围。',
        pinyin:
          'Xīnhuái yángguāng, nǐ de shuǎnglǎng xiàoshēng néng diǎnliàng yīzhěngtiān de fēnwéi.',
        en: 'Carry sunlight within; your bright spirit lifts everyone around you today.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '节奏',
        focusEn: 'Pacing',
        zh: '千里之行懂得歇蹄，张弛有度方能跑得更远。',
        pinyin: 'Qiānlǐ zhī xíng dǒngdé xiētí, zhāngchí yǒudù fāng néng pǎo dé gèng yuǎn.',
        en: 'Even swift steeds rest between miles—balance speed with breathing room.',
      },
    ],
  },
  {
    id: 'goat',
    zh: '羊',
    pinyin: 'Yáng',
    en: 'Goat',
    emoji: '🐑',
    branchZh: '未',
    traitsZh: ['温和仁厚', '富有诗意', '善解人意'],
    traitsEn: ['Creative', 'Kind-hearted', 'Gentle'],
    luckyNumbers: [2, 7],
    luckyColorZh: '松绿',
    luckyColorEn: 'Sage & Warm Cream',
    alliesZh: '兔 · 猪',
    alliesEn: 'Rabbit & Pig',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '温情',
        focusEn: 'Kindness',
        zh: '三阳开泰，你播下的善意正以温暖的方式回流。',
        pinyin: 'Sān yáng kāi tài, nǐ bōxià de shànyì zhèng yǐ wēnnuǎn de fāngshì huíliú.',
        en: 'Auspicious harmony unfolds—the kindness you planted is returning to you warmly.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '艺韵',
        focusEn: 'Creativity',
        zh: '灵感如云朵般轻盈，今日最宜创作与表达心声。',
        pinyin: 'Línggǎn rú yúnduǒ bān qīngyíng, jīnrì zuìyí chuàngzuò yǔ biǎodá xīnshēng.',
        en: 'Ideas drift in light as clouds—an ideal day to create, sketch, or express yourself.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '相伴',
        focusEn: 'Fellowship',
        zh: '与懂你的人并肩同行，再远的路也变得轻松。',
        pinyin: 'Yǔ dǒng nǐ de rén bìngjiān tóngxíng, zài yuǎn de lù yě biàndé qīngsōng.',
        en: 'Walking beside someone who understands you turns any long road into a gentle stroll.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '自在',
        focusEn: 'Comfort',
        zh: '善待自己的感受，小小仪式感让平凡日发光。',
        pinyin: 'Shàndài zìjǐ de gǎnshòu, xiǎoxiǎo yíshìgǎn ràng píngfánrì fāguāng.',
        en: 'Honor your feelings—one small cozy ritual makes an ordinary day glow.',
      },
    ],
  },
  {
    id: 'monkey',
    zh: '猴',
    pinyin: 'Hóu',
    en: 'Monkey',
    emoji: '🐵',
    branchZh: '申',
    traitsZh: ['灵动百变', '幽默风趣', '巧思善创'],
    traitsEn: ['Clever', 'Playful', 'Inventive'],
    luckyNumbers: [4, 9],
    luckyColorZh: '素白',
    luckyColorEn: 'White & Sky Blue',
    alliesZh: '鼠 · 龙',
    alliesEn: 'Rat & Dragon',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '巧思',
        focusEn: 'Ingenuity',
        zh: '灵机一动，换个角度看问题便能迎刃而解。',
        pinyin: 'Língjī yīdòng, huàngè jiǎodù kàn wèntí biàn néng yíngrèn ér jiě.',
        en: 'A flash of wit—tilting the problem slightly reveals a clever, effortless solution.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '欢愉',
        focusEn: 'Spark',
        zh: '幽默是最好的破冰器，今日好消息伴随笑声而来。',
        pinyin: 'Yōumò shì zuìhǎo de pòbīngqì, jīnrì hǎo xiāoxi bànsuí xiàoshēng ér lái.',
        en: 'Playful humor melts every barrier—good news arrives hand-in-hand with laughter.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '求新',
        focusEn: 'Curiosity',
        zh: '保持好奇心，一个新技能或新发现让你眼前一亮。',
        pinyin: 'Bǎochí hàoqíxīn, yīgè xīn jìnéng huò xīn fāxiàn ràng nǐ yǎnqián yīliàng.',
        en: 'Follow your curiosity; a fresh discovery or skill sparks genuine excitement today.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '专注',
        focusEn: 'Focus',
        zh: '把灵气收束在一件事上，完成感会让你格外踏实。',
        pinyin: 'Bǎ língqì shōushù zài yījiàn shì shàng, wánchénggǎn huì ràng nǐ géwài tāshi.',
        en: 'Channel your bright energy into finishing one gem—the satisfaction will feel amazing.',
      },
    ],
  },
  {
    id: 'rooster',
    zh: '鸡',
    pinyin: 'Jī',
    en: 'Rooster',
    emoji: '🐔',
    branchZh: '酉',
    traitsZh: ['勤勉利落', '眼光独到', '守信自持'],
    traitsEn: ['Observant', 'Diligent', 'Confident'],
    luckyNumbers: [5, 7, 8],
    luckyColorZh: '鎏金',
    luckyColorEn: 'Gold & Warm Ochre',
    alliesZh: '牛 · 蛇',
    alliesEn: 'Ox & Snake',
    quotes: [
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '晨光',
        focusEn: 'Fresh Start',
        zh: '闻鸡起舞，清晨定下的清晰计划让你全天从容。',
        pinyin: 'Wén jī qǐwǔ, qīngchén dìngxià de qīngxī jìhuà ràng nǐ quántiān cóngróng.',
        en: 'Rise with clarity—a crisp plan early on keeps your entire day smooth and poised.',
      },
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '精进',
        focusEn: 'Excellence',
        zh: '精益求精，你对品质的坚持今日将被看见和赞赏。',
        pinyin: 'Jīngyì qiújīng, nǐ duì pǐnzhì de jiānchí jīnrì jiāng bèi kànjiàn hé zànshǎng.',
        en: 'Craft shines through—your eye for quality earns well-deserved recognition today.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '条理',
        focusEn: 'Order',
        zh: '理顺桌面与思绪，清清爽爽迎来好运进门。',
        pinyin: 'Lǐshùn zhuōmiàn yǔ sīxù, qīngqīng shuǎngshuǎng yínglái hǎoyùn jìnmén.',
        en: 'Tidy your space and thoughts; crisp order invites good fortune right through the door.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '从容',
        focusEn: 'Ease',
        zh: '不必事事完美，先完成再润色同样精彩动人。',
        pinyin: 'Bùbì shìshì wánměi, xiān wánchéng zài rùnsè tóngyàng jīngcǎi dòngrén.',
        en: 'Done and vibrant beats endlessly polished—let yourself enjoy progress today.',
      },
    ],
  },
  {
    id: 'dog',
    zh: '狗',
    pinyin: 'Gǒu',
    en: 'Dog',
    emoji: '🐶',
    branchZh: '戌',
    traitsZh: ['赤诚重义', '正直温暖', '守护同行'],
    traitsEn: ['Loyal', 'Honest', 'Warm-hearted'],
    luckyNumbers: [3, 4, 9],
    luckyColorZh: '翠绿',
    luckyColorEn: 'Forest Green & Red',
    alliesZh: '虎 · 马',
    alliesEn: 'Tiger & Horse',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '挚友',
        focusEn: 'Loyalty',
        zh: '真心换真心，值得信赖的伙伴正在为你加油助威。',
        pinyin: 'Zhēnxīn huàn zhēnxīn, zhídé xìnlài de huǒbàn zhèngzài wèi nǐ jiāyóu zhùwēi.',
        en: 'Sincerity meets sincerity—a loyal friend is quietly cheering in your corner today.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '守护',
        focusEn: 'Peace of Mind',
        zh: '坦荡前行，问心无愧的选择总能带你抵达好风景。',
        pinyin: 'Tǎndàng qiánxíng, wènxīn wúkuì de xuǎnzé zǒng néng dài nǐ dǐdá hǎo fēngjǐng.',
        en: 'Walk with an open heart—choices aligned with your values always lead somewhere bright.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '好运',
        focusEn: 'Good News',
        zh: '旺运相随，一件搁置的小事今日顺利画上句号。',
        pinyin: 'Wàngyùn xiāngsuí, yījiàn gēzhì de xiǎoshì jīnrì shùnlì huàshàng jùhào.',
        en: 'A lingering loose end wraps up smoothly today, freeing your energy for what you love.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '舒心',
        focusEn: 'Warmth',
        zh: '给在乎的人发条微信，简单关心就是最好的幸运符。',
        pinyin: 'Gěi zàihu de rén fā tiáo Wēixìn, jiǎndān guānxīn jiùshì zuìhǎo de xìngyùnfú.',
        en: 'Send a quick message to someone you care about—simple warmth is the best lucky charm.',
      },
    ],
  },
  {
    id: 'pig',
    zh: '猪',
    pinyin: 'Zhū',
    en: 'Pig',
    emoji: '🐷',
    branchZh: '亥',
    traitsZh: ['豁达大度', '乐享生活', '福泽绵长'],
    traitsEn: ['Generous', 'Joyful', 'Easygoing'],
    luckyNumbers: [2, 5, 8],
    luckyColorZh: '暖金',
    luckyColorEn: 'Warm Gold & Coral',
    alliesZh: '兔 · 羊',
    alliesEn: 'Rabbit & Goat',
    quotes: [
      {
        luckZh: '上上签',
        luckEn: 'Supreme Luck',
        focusZh: '福气',
        focusEn: 'Abundance',
        zh: '心宽福自来，你的豁达与善意正吸引满满好运。',
        pinyin: 'Xīnkuān fú zìlái, nǐ de huòdá yǔ shànyì zhèng xīyǐn mǎnmǎn hǎoyùn.',
        en: 'A generous heart naturally invites abundance—your open spirit draws sweet fortune.',
      },
      {
        luckZh: '大吉',
        luckEn: 'Great Fortune',
        focusZh: '烟火气',
        focusEn: 'Savor Life',
        zh: '人间烟火最抚人心，一顿美味或好眠即是充电良方。',
        pinyin: 'Rénjiān yānhuǒ zuì fǔ rénxīn, yīdùn měiwèi huò hǎomián jíshì chōngdiàn liángfāng.',
        en: 'Life’s simple comforts heal deepest—good food and restful joy recharge your spark.',
      },
      {
        luckZh: '中吉',
        luckEn: 'Good Fortune',
        focusZh: '顺遂',
        focusEn: 'Smooth Sailing',
        zh: '顺其自然，放轻松后事情反而水到渠成。',
        pinyin: 'Shùnqí zìrán, fàng qīngsōng hòu shìqíng fǎn ér shuǐdào qúchéng.',
        en: 'Let go of overthinking; once you relax, everything clicks naturally into place.',
      },
      {
        luckZh: '小吉',
        luckEn: 'Gentle Luck',
        focusZh: '喜乐',
        focusEn: 'Gratitude',
        zh: '知足常乐，数一数今日的三件小确幸吧。',
        pinyin: 'Zhīzú chánglè, shǔ yī shǔ jīnrì de sānjiàn xiǎoquèxìng ba.',
        en: 'Contentment brings lasting joy—count three small delights from today.',
      },
    ],
  },
];

const STORAGE_BIRTHDAY = 'wx-zodiac-birthday';
const STORAGE_QUOTE = 'wx-zodiac-quote';
const DEFAULT_BIRTHDAY = '1998-05-14';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** SSR-safe localStorage read. Returns null when storage is unavailable. */
function readStored(key: string): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** SSR-safe localStorage write (ignores private mode / quota errors). */
function writeStored(key: string, value: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked in private mode — the app still works in memory.
  }
}

function readInitialBirthday(): string {
  const stored = readStored(STORAGE_BIRTHDAY);
  return stored && ISO_DATE.test(stored) ? stored : DEFAULT_BIRTHDAY;
}

function readInitialQuoteIndex(): number {
  const stored = Number(readStored(STORAGE_QUOTE));
  return Number.isInteger(stored) && stored >= 0 ? stored : 0;
}

function computeLunarYear(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return 1998;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const lny = LUNAR_NEW_YEAR_MD[year];
  if (lny) {
    const [lnyMonth, lnyDay] = lny;
    if (month < lnyMonth || (month === lnyMonth && day < lnyDay)) {
      return year - 1;
    }
  }
  return year;
}

/** Resolves animal + Wu Xing element + Yin/Yang force for a lunar year. */
function buildZodiacReading(lunarYear: number) {
  // 1900 was a Rat year (index 0)
  const animalIndex = (((lunarYear - 1900) % 12) + 12) % 12;
  const animal = ZODIAC_ANIMALS[animalIndex];

  // Heavenly Stem last digit determines the Wu Xing Element (五行)
  const lastDigit = ((lunarYear % 10) + 10) % 10;
  const element = ELEMENTS_BY_LAST_DIGIT[Math.floor(lastDigit / 2)];

  // Even lunar years are Yang (阳), odd lunar years are Yin (阴)
  const force = lunarYear % 2 === 0 ? FORCES.yang : FORCES.yin;

  return {
    lunarYear,
    animal,
    element,
    force,
    titleZh: `${force.zh}${element.zh}${animal.zh}`,
    titleEn: `${force.en.replace(' Force', '')} ${element.en} ${animal.en}`,
  };
}

@Service()
export class Horoscope {
  // 1. Core writable signals (Source of Truth) — restored from localStorage when available
  private readonly _birthday = signal<string>(readInitialBirthday());
  private readonly _quoteIndex = signal<number>(readInitialQuoteIndex());

  // 2. Public readonly signals
  readonly birthday = this._birthday.asReadonly();
  readonly quoteIndex = this._quoteIndex.asReadonly();

  // 3. Computed Zodiac Profile (recalculates automatically whenever birthday changes)
  readonly profile = computed<ZodiacProfile>(() => {
    const bday = this._birthday();
    const lunarYear = computeLunarYear(bday);

    return {
      birthday: bday,
      ...buildZodiacReading(lunarYear),
    };
  });

  /**
   * One animal per year for the current 12-year cycle.
   * Year/animal pairs were checked against timeanddate.com and zodiacrune.com;
   * the element and force follow the standard 60-year stem/branch cycle.
   */
  readonly zodiacYears = computed<ZodiacYear[]>(() => {
    const today = new Date().toISOString().slice(0, 10);
    const currentLunarYear = computeLunarYear(today);
    const cycleStart = currentLunarYear - ((((currentLunarYear - 2020) % 12) + 12) % 12);

    return Array.from({ length: 12 }, (_, index) => {
      const year = cycleStart + index;
      return {
        year,
        ...buildZodiacReading(year),
        isCurrent: year === currentLunarYear,
      };
    });
  });

  // 4. Computed active fortune quote
  readonly currentQuote = computed<HoroscopeQuote>(() => {
    const quotes = this.profile().animal.quotes;
    const safeIdx = ((this._quoteIndex() % quotes.length) + quotes.length) % quotes.length;
    return quotes[safeIdx];
  });

  // 5. Actions called from components (the "terug" / back flow!)
  setBirthday(isoDate: string): void {
    if (ISO_DATE.test(isoDate)) {
      this._birthday.set(isoDate);
      // Pick a deterministic-feeling fresh quote for the new birthday
      const dayNum = Number(isoDate.slice(8, 10));
      this._quoteIndex.set(dayNum % 4);
      this.persist();
    }
  }

  drawRandomQuote(): void {
    const total = this.profile().animal.quotes.length;
    const current = this._quoteIndex();
    let next = Math.floor(Math.random() * total);
    if (next === current) {
      next = (current + 1) % total;
    }
    this._quoteIndex.set(next);
    this.persist();
  }

  setQuoteIndex(index: number): void {
    if (Number.isInteger(index) && index >= 0) {
      this._quoteIndex.set(index);
      this.persist();
    }
  }

  /** Saves the two source signals so a refresh keeps the user's card. */
  private persist(): void {
    writeStored(STORAGE_BIRTHDAY, this._birthday());
    writeStored(STORAGE_QUOTE, String(this._quoteIndex()));
  }
}
