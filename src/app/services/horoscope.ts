import { computed, effect, Service, signal } from '@angular/core';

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

export interface AnimalTheme {
  accent: string;
  accentHover: string;
  accentSoft: string;
  bubbleBg: string;
}

export interface ZodiacAnimal {
  id: string;
  zh: string;
  pinyin: string;
  en: string;
  emoji: string;
  imageUrl?: string;
  branchZh: string;
  theme: AnimalTheme;
  traitsZh: string[];
  traitsEn: string[];
  descriptionZh: string;
  descriptionEn: string;
  luckyNumbers: number[];
  luckyColorZh: string;
  luckyColorEn: string;
  luckyDirectionZh: string;
  luckyDirectionEn: string;
  luckyFlowerZh: string;
  luckyFlowerEn: string;
  powerHourZh: string;
  powerHourEn: string;
  alliesZh: string;
  alliesEn: string;
  clashZh: string;
  clashEn: string;
  blessingZh: string;
  blessingEn: string;
  quotes: HoroscopeQuote[];
}

export interface ZodiacProfile {
  name: string;
  birthday: string;
  birthYear: number;
  lunarYear: number;
  age: number;
  ageZh: string;
  animal: ZodiacAnimal;
  element: ZodiacElement;
  force: ZodiacForce;
  titleZh: string;
  titleEn: string;
}

export interface ZodiacYearEntry {
  year: number;
  isCurrent: boolean;
  animal: ZodiacAnimal;
  element: ZodiacElement;
  force: ZodiacForce;
  titleZh: string;
  titleEn: string;
}

const LUNAR_NEW_YEAR_MD: Record<number, [number, number]> = {
  1930: [1, 30], 1931: [2, 17], 1932: [2, 6],  1933: [1, 26], 1934: [2, 14], 1935: [2, 4],
  1936: [1, 24], 1937: [2, 11], 1938: [1, 31], 1939: [2, 19], 1940: [2, 8],  1941: [1, 27],
  1942: [2, 15], 1943: [2, 5],  1944: [1, 25], 1945: [2, 13], 1946: [2, 2],  1947: [1, 22],
  1948: [2, 10], 1949: [1, 29], 1950: [2, 17], 1951: [2, 6],  1952: [1, 27], 1953: [2, 14],
  1954: [2, 3],  1955: [1, 24], 1956: [2, 12], 1957: [1, 31], 1958: [2, 18], 1959: [2, 8],
  1960: [1, 28], 1961: [2, 15], 1962: [2, 5],  1963: [1, 25], 1964: [2, 13], 1965: [2, 2],
  1966: [1, 21], 1967: [2, 9],  1968: [1, 30], 1969: [2, 17], 1970: [2, 6],  1971: [1, 27],
  1972: [2, 15], 1973: [2, 3],  1974: [1, 23], 1975: [2, 11], 1976: [1, 31], 1977: [2, 18],
  1978: [2, 7],  1979: [1, 28], 1980: [2, 16], 1981: [2, 5],  1982: [1, 25], 1983: [2, 13],
  1984: [2, 2],  1985: [2, 20], 1986: [2, 9],  1987: [1, 29], 1988: [2, 17], 1989: [2, 6],
  1990: [1, 27], 1991: [2, 15], 1992: [2, 4],  1993: [1, 23], 1994: [2, 10], 1995: [1, 31],
  1996: [2, 19], 1997: [2, 7],  1998: [1, 28], 1999: [2, 16], 2000: [2, 5],  2001: [1, 24],
  2002: [2, 12], 2003: [2, 1],  2004: [1, 22], 2005: [2, 9],  2006: [1, 29], 2007: [2, 18],
  2008: [2, 7],  2009: [1, 26], 2010: [2, 14], 2011: [2, 3],  2012: [1, 23], 2013: [2, 10],
  2014: [1, 31], 2015: [2, 19], 2016: [2, 8],  2017: [1, 28], 2018: [2, 16], 2019: [2, 5],
  2020: [1, 25], 2021: [2, 12], 2022: [2, 1],  2023: [1, 22], 2024: [2, 10], 2025: [1, 29],
  2026: [2, 17], 2027: [2, 6],  2028: [1, 26], 2029: [2, 13], 2030: [2, 3],  2031: [1, 23],
  2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8],
};

const ELEMENTS_BY_LAST_DIGIT: ZodiacElement[] = [
  {
    key: 'metal', zh: '金', pinyin: 'Jīn', en: 'Metal',
    color: '#b8861b', softBg: 'rgba(184, 134, 27, 0.12)',
    forceZh: '刚毅果断 · 精炼之力', forceEn: 'Clarity, precision & unyielding resolve',
  },
  {
    key: 'water', zh: '水', pinyin: 'Shuǐ', en: 'Water',
    color: '#2b7cd3', softBg: 'rgba(43, 124, 211, 0.12)',
    forceZh: '润物无声 · 智慧之流', forceEn: 'Adaptability, intuition & deep wisdom',
  },
  {
    key: 'wood', zh: '木', pinyin: 'Mù', en: 'Wood',
    color: '#07c160', softBg: 'rgba(7, 193, 96, 0.12)',
    forceZh: '生生不息 · 成长之势', forceEn: 'Vitality, creativity & expansive growth',
  },
  {
    key: 'fire', zh: '火', pinyin: 'Huǒ', en: 'Fire',
    color: '#e04740', softBg: 'rgba(224, 71, 64, 0.12)',
    forceZh: '炽热光明 · 破局之光', forceEn: 'Passion, leadership & radiant energy',
  },
  {
    key: 'earth', zh: '土', pinyin: 'Tǔ', en: 'Earth',
    color: '#b4741f', softBg: 'rgba(180, 116, 31, 0.12)',
    forceZh: '厚德载物 · 稳健之基', forceEn: 'Stability, trust & grounded strength',
  },
];

const FORCES: Record<'yang' | 'yin', ZodiacForce> = {
  yang: {
    key: 'yang', zh: '阳', pinyin: 'Yáng', en: 'Yang', symbol: '☀',
    summaryZh: '刚健外放 · 主动开创',
    summaryEn: 'Active, radiant & outward-driving momentum',
  },
  yin: {
    key: 'yin', zh: '阴', pinyin: 'Yīn', en: 'Yin', symbol: '☾',
    summaryZh: '沉静内敛 · 柔韧洞察',
    summaryEn: 'Reflective, intuitive & harmonizing depth',
  },
};

const ZODIAC_ANIMALS: ZodiacAnimal[] = [
  {
    id: 'rat', zh: '鼠', pinyin: 'Shǔ', en: 'Rat', emoji: '🐭', branchZh: '子',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNGQyN3Y4ZGdreTVvdHd4Zm5mbHZvOGIwNjdmMThwODY1OWFnYm1mMSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/TtgXCviogfiVX4xrlq/giphy.gif',
    theme: { accent: '#2b6cb0', accentHover: '#235891', accentSoft: 'rgba(43, 108, 176, 0.13)', bubbleBg: '#bee3f8' },
    traitsZh: ['机智敏捷', '善于规划', '洞察先机'],
    traitsEn: ['Quick-witted', 'Resourceful', 'Adaptable'],
    descriptionZh: '思维灵动、观察入微，总能抢先捕捉别人忽略的机遇，在变化中游刃有余。',
    descriptionEn: 'Clever and observant, you spot opportunities others miss and adapt rapidly to change.',
    luckyNumbers: [2, 3], luckyColorZh: '青蓝', luckyColorEn: 'Sapphire Blue & Gold',
    luckyDirectionZh: '东南 · 东北', luckyDirectionEn: 'Southeast & Northeast',
    luckyFlowerZh: '百合花', luckyFlowerEn: 'Lily & African Violet',
    powerHourZh: '子时 (23:00–01:00)', powerHourEn: 'Rat Hour (11 PM–1 AM)',
    alliesZh: '龙 · 猴', alliesEn: 'Dragon & Monkey',
    clashZh: '马', clashEn: 'Horse',
    blessingZh: '机敏如鼠，财源广进', blessingEn: 'Sharp mind, flowing prosperity',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '机缘', focusEn: 'Opportunity', zh: '智者顺势而为，今日灵感将为你打开新门。', pinyin: 'Zhìzhě shùnshì ér wéi, jīnrì línggǎn jiāng wèi nǐ dǎkāi xīnmén.', en: 'The wise flow with the current—a sudden spark of insight opens a fresh door today.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '财运', focusEn: 'Prosperity', zh: '积沙成塔，细微的准备正悄然汇聚成大收获。', pinyin: 'Jī shā chéng tǎ, xìwēi de zhǔnbèi zhèng qiǎorán huìjù chéng dà shōuhuò.', en: 'Grains of sand build a pagoda; your quiet preparation is turning into real abundance.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '人缘', focusEn: 'Connections', zh: '贵人近在咫尺，真诚一句问候带来意外惊喜。', pinyin: 'Guìrén jìn zài zhǐchǐ, zhēnchéng yī jù wènhòu dàilái yìwài jīngxǐ.', en: 'A helpful ally is closer than you think—one sincere message brings an unexpected gift.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '心境', focusEn: 'Clarity', zh: '静水深流，慢下来反而能看清最快的捷径。', pinyin: 'Jìngshuǐ shēnliú, màn xiàlái fǎn ér néng kànqīng zuìkuài de jiéjìng.', en: 'Still waters run deep; slowing your pace reveals the fastest path forward.' },
    ],
  },
  {
    id: 'ox', zh: '牛', pinyin: 'Niú', en: 'Ox', emoji: '🐮', branchZh: '丑',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcXI3NTZrd3NiNTVrN2xkNDZkMHFsemIwb2FweW9vdW5rYXY4czRhNCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/C2EGFjUkx8ZLgUS50h/giphy.gif',
    theme: { accent: '#07c160', accentHover: '#06ad56', accentSoft: 'rgba(7, 193, 96, 0.13)', bubbleBg: '#95ec69' },
    traitsZh: ['笃实可靠', '坚韧不拔', '厚积薄发'],
    traitsEn: ['Dependable', 'Patient', 'Determined'],
    descriptionZh: '沉稳踏实、有条不紊，凭借持久的耐心与静水流深的力量成就长远成果。',
    descriptionEn: 'Steady and hardworking, you build lasting results through patience and quiet strength.',
    luckyNumbers: [1, 4], luckyColorZh: '竹青', luckyColorEn: 'Bamboo Green & White',
    luckyDirectionZh: '北方 · 南方', luckyDirectionEn: 'North & South',
    luckyFlowerZh: '郁金香', luckyFlowerEn: 'Tulip & Peach Blossom',
    powerHourZh: '丑时 (01:00–03:00)', powerHourEn: 'Ox Hour (1 AM–3 AM)',
    alliesZh: '蛇 · 鸡', alliesEn: 'Snake & Rooster',
    clashZh: '羊', clashEn: 'Goat',
    blessingZh: '牛气冲天，步步稳赢', blessingEn: 'Unstoppable strength, steady triumph',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '事业', focusEn: 'Craft', zh: '一步一印，你长期的坚持正在迎来丰收时刻。', pinyin: 'Yībù yīyìn, nǐ chángqī de jiānchí zhèngzài yínglái fēngshōu shíkè.', en: 'Step by steady step, your patient dedication is arriving at its harvest season.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '安康', focusEn: 'Balance', zh: '稳如泰山，今日适合把复杂的事拆成简单小步。', pinyin: 'Wěn rú Tàishān, jīnrì shìhé bǎ fùzá de shì chāi chéng jiǎndān xiǎobù.', en: 'Steady as Mount Tai—break one big challenge into calm, simple steps today.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '贵人', focusEn: 'Trust', zh: '诚信是最好的名片，你的可靠赢得关键信任。', pinyin: 'Chéngxìn shì zuìhǎo de míngpiàn, nǐ de kěkào yíngdé guānjiàn xìnrèn.', en: 'Integrity is your finest seal; your reliability earns decisive trust today.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '心境', focusEn: 'Rest', zh: '耕耘之余亦需赏花，给自己留一杯茶的留白。', pinyin: 'Gēngyún zhīyú yì xū shǎnghuā, gěi zìjǐ liú yībēi chá de liúbái.', en: 'Beyond the harvest, pause to admire the blossoms—save quiet space for tea.' },
    ],
  },
  {
    id: 'tiger', zh: '虎', pinyin: 'Hǔ', en: 'Tiger', emoji: '🐯', branchZh: '寅',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExdWcweXJ4d3ZkcGFoZGtzZ2lqdDNiOXgyNmFqbHhnNHdlb2E0Z2YzcyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/zEa9gdYnhEp3GJMhz0/giphy.gif',
    theme: { accent: '#d96b1b', accentHover: '#bc5a14', accentSoft: 'rgba(217, 107, 27, 0.13)', bubbleBg: '#fbd38d' },
    traitsZh: ['果敢无畏', '自带气场', '热忱直率'],
    traitsEn: ['Brave', 'Magnetic', 'Confident'],
    descriptionZh: '胆识过人、充满活力，面对挑战迎难而上，以赤诚与气魄激励身边每一个人。',
    descriptionEn: 'Bold and energetic, you meet challenges head-on and inspire people around you.',
    luckyNumbers: [1, 3, 4], luckyColorZh: '琥珀橙', luckyColorEn: 'Amber Orange & Indigo',
    luckyDirectionZh: '东方 · 南方', luckyDirectionEn: 'East & South',
    luckyFlowerZh: '黄百合', luckyFlowerEn: 'Yellow Lily & Cineraria',
    powerHourZh: '寅时 (03:00–05:00)', powerHourEn: 'Tiger Hour (3 AM–5 AM)',
    alliesZh: '马 · 狗', alliesEn: 'Horse & Dog',
    clashZh: '猴', clashEn: 'Monkey',
    blessingZh: '生龙活虎，所向披靡', blessingEn: 'Fierce courage, unstoppable momentum',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '破局', focusEn: 'Breakthrough', zh: '如虎添翼，勇敢迈出第一步便已胜过半程。', pinyin: 'Rú hǔ tiān yì, yǒnggǎn màichū dìyībù biàn yǐ shèngguò bànchéng.', en: 'Like a tiger given wings—taking the bold first step already wins half the journey.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '引领', focusEn: 'Leadership', zh: '你的热情极具感染力，今日说出你的构想吧。', pinyin: 'Nǐ de rèqíng jígāo gǎnrǎnlì, jīnrì shuōchū nǐ de gòuxiǎng ba.', en: 'Your enthusiasm is contagious—voice the bold idea you have been holding back.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '谋略', focusEn: 'Strategy', zh: '刚柔并济，猛虎细嗅蔷薇方显大将风范。', pinyin: 'Gāngróu bìngjì, měnghǔ xì xiù qiángwēi fāng xiǎn dàjiàng fēngfàn.', en: 'Strength paired with gentleness—the tiger pausing to scent a rose shows true mastery.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '缘分', focusEn: 'Warmth', zh: '坦诚相待，意想不到的默契将在交谈中萌芽。', pinyin: 'Tǎnchéng xiāngdài, yìxiǎng bùdào de mòqì jiāng zài jiāotán zhōng méngyá.', en: 'Speak from the heart; an effortless understanding blossoms in conversation today.' },
    ],
  },
  {
    id: 'rabbit', zh: '兔', pinyin: 'Tù', en: 'Rabbit', emoji: '🐰', branchZh: '卯',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZGk2N3FvaGk4ZnptbHJrOXZiYWI5NHltaTc5bHAydzhudzQwNHdrYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/WFOSqgYRrNmxy/giphy.gif',
    theme: { accent: '#d64b7a', accentHover: '#b83c66', accentSoft: 'rgba(214, 75, 122, 0.13)', bubbleBg: '#fbb6ce' },
    traitsZh: ['温润优雅', '细腻善感', '从容机敏'],
    traitsEn: ['Gentle', 'Perceptive', 'Diplomatic'],
    descriptionZh: '温和从容、审美敏锐，珍视和谐与真挚情谊，以巧思与分寸化解纷扰。',
    descriptionEn: 'Thoughtful and calm, you value harmony, creativity, and meaningful connections.',
    luckyNumbers: [3, 4, 6], luckyColorZh: '樱花粉', luckyColorEn: 'Blossom Rose & Pearl',
    luckyDirectionZh: '东方 · 东南', luckyDirectionEn: 'East & Southeast',
    luckyFlowerZh: '茉莉花', luckyFlowerEn: 'Jasmine & Plantain Lily',
    powerHourZh: '卯时 (05:00–07:00)', powerHourEn: 'Rabbit Hour (5 AM–7 AM)',
    alliesZh: '羊 · 猪', alliesEn: 'Goat & Pig',
    clashZh: '鸡', clashEn: 'Rooster',
    blessingZh: '玉兔呈祥，岁岁清欢', blessingEn: 'Graceful harmony and gentle joy',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '和谐', focusEn: 'Harmony', zh: '柔能克刚，你的温柔与分寸感化解一切难题。', pinyin: 'Róu néng kè gāng, nǐ de wēnróu yǔ fēncùngǎn huàjiě yīqiè nántí.', en: 'Gentleness overcomes force—your tact and grace effortlessly untangle a knot today.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '灵感', focusEn: 'Aesthetics', zh: '玉兔呈祥，今日对美与细节的直觉格外敏锐。', pinyin: 'Yùtù chéngxiáng, jīnrì duì měi yǔ xìjié de zhíjué géwài mǐnruì.', en: 'The Jade Rabbit brings auspicious signs—your eye for beauty and detail shines brightly.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '人缘', focusEn: 'Kindred Spirits', zh: '春风拂面，一次轻松的相聚带来久违的舒心。', pinyin: 'Chūnfēng fúmiàn, yīcì qīngsōng de xiāngjù dàilái jiǔwéi de shūxīn.', en: 'Like a spring breeze, a relaxed moment with good company refreshes your spirit.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '心安', focusEn: 'Serenity', zh: '护好自己的节奏，清欢自在便是上好福气。', pinyin: 'Hùhǎo zìjǐ de jiézòu, qīnghuān zìzài biàn shì shànghǎo fúqì.', en: 'Protect your calm rhythm—unhurried joy is the finest blessing of all.' },
    ],
  },
  {
    id: 'dragon', zh: '龙', pinyin: 'Lóng', en: 'Dragon', emoji: '🐉', branchZh: '辰',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMnJtMmZlZHppcjhmb2llemR2dXloZmJpdm9mb3o4N3BnOGYxd28xMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/U1eYjTgjUrlN6/giphy.gif',
    theme: { accent: '#c83e37', accentHover: '#ab322c', accentSoft: 'rgba(200, 62, 55, 0.13)', bubbleBg: '#fed7aa' },
    traitsZh: ['气宇轩昂', '志向高远', '革故鼎新'],
    traitsEn: ['Charismatic', 'Ambitious', 'Fearless'],
    descriptionZh: '天生的领航者，胸怀宏大想象与果敢行动，敢于在未知之地开拓新局。',
    descriptionEn: 'Natural leaders with strong drive and imagination, drawn to big ideas and bold action.',
    luckyNumbers: [1, 6, 7], luckyColorZh: '朱红赤金', luckyColorEn: 'Imperial Crimson & Gold',
    luckyDirectionZh: '东方 · 西方', luckyDirectionEn: 'East & West',
    luckyFlowerZh: '龙吐珠', luckyFlowerEn: 'Bleeding-Heart Glory Bower',
    powerHourZh: '辰时 (07:00–09:00)', powerHourEn: 'Dragon Hour (7 AM–9 AM)',
    alliesZh: '鼠 · 猴', alliesEn: 'Rat & Monkey',
    clashZh: '狗', clashEn: 'Dog',
    blessingZh: '龙腾四海，前程锦绣', blessingEn: 'Soar above clouds into brilliant horizons',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '腾飞', focusEn: 'Ascent', zh: '龙腾云海，眼界放宽之处自有万里长风。', pinyin: 'Lóng téng yúnhǎi, yǎnjiè fàngkuān zhīchù zìyǒu wànlǐ chángfēng.', en: 'The dragon rises above the clouds—widen your horizon and tailwinds will carry you far.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '创造', focusEn: 'Creation', zh: '点石成金，今日把奇思妙想落地便是佳作。', pinyin: 'Diǎn shí chéng jīn, jīnrì bǎ qísī miàoxiǎng luòdì biàn shì jiāzuò.', en: 'Turn stone into gold—grounding one imaginative idea today creates something memorable.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '格局', focusEn: 'Perspective', zh: '不拘小节，抓大放小让你精力倍增、事半功倍。', pinyin: 'Bùjū xiǎojié, zhuādà fàngxiǎo ràng nǐ jīnglì bèizēng, shìbàn gōngbèi.', en: 'Focus on what truly matters; releasing tiny worries doubles your momentum.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '蓄势', focusEn: 'Gathering Power', zh: '潜龙在渊，今日静心蓄力只为明日一鸣惊人。', pinyin: 'Qiánlóng zài yuān, jīnrì jìngxīn xùlì zhǐ wèi míngrì yīmíng jīngrén.', en: 'The hidden dragon gathers strength in deep water—quiet focus prepares a dazzling leap.' },
    ],
  },
  {
    id: 'snake', zh: '蛇', pinyin: 'Shé', en: 'Snake', emoji: '🐍', branchZh: '巳',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYWltYm43NXNubTR0cDE5eTg0N3RndDhvNm9zdjZjOGo5eW1zdjhscSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/sjr7k1uuO0B0c/giphy.gif',
    theme: { accent: '#0e8a6d', accentHover: '#0b725a', accentSoft: 'rgba(14, 138, 109, 0.13)', bubbleBg: '#9ae6b4' },
    traitsZh: ['深邃睿智', '沉着优雅', '直觉敏锐'],
    traitsEn: ['Wise', 'Intuitive', 'Composed'],
    descriptionZh: '深思熟虑、洞察幽微，信赖内心直觉，谋定而后动，在静默中掌控全局。',
    descriptionEn: 'Reflective and perceptive, you trust your intuition and think carefully before acting.',
    luckyNumbers: [2, 8, 9], luckyColorZh: '翡翠青', luckyColorEn: 'Emerald Jade & Obsidian',
    luckyDirectionZh: '东方 · 西南', luckyDirectionEn: 'East & Southwest',
    luckyFlowerZh: '兰花', luckyFlowerEn: 'Orchid & Cactus Blossom',
    powerHourZh: '巳时 (09:00–11:00)', powerHourEn: 'Snake Hour (9 AM–11 AM)',
    alliesZh: '牛 · 鸡', alliesEn: 'Ox & Rooster',
    clashZh: '猪', clashEn: 'Pig',
    blessingZh: '灵蛇献瑞，慧心致远', blessingEn: 'Quiet wisdom, poised mastery',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '洞察', focusEn: 'Insight', zh: '慧眼识珠，别人忽略的细节正藏着你的胜算。', pinyin: 'Huìyǎn shízhū, biérén hūlüè de xìjié zhèng cángzhe nǐ de shèngsuàn.', en: 'A discerning eye spots the pearl—the clue others missed holds your advantage.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '蜕变', focusEn: 'Renewal', zh: '灵蛇蜕新，告别旧念头后轻装前行格外畅快。', pinyin: 'Língshé tuìxīn, gàobié jiù niàntou hòu qīngzhuāng qiánxíng géwài chàngkuài.', en: 'Shedding an old habit brings lightness—renewal makes your next chapter effortless.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '笃定', focusEn: 'Poise', zh: '处变不惊，你的沉静本身就是最强的定心丸。', pinyin: 'Chǔbiàn bùjīng, nǐ de chénjìng běnshēn jiùshì zuìqiáng de dìngxīnwán.', en: 'Unshaken by noise, your calm presence steadies every room you enter.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '灵感', focusEn: 'Intuition', zh: '相信第一直觉，安静聆听内心给出的答案。', pinyin: 'Xiāngxìn dìyī zhíjué, ānjìng língtīng nèixīn gěichū de dáàn.', en: 'Trust your first quiet instinct—your inner compass already knows the answer.' },
    ],
  },
  {
    id: 'horse', zh: '马', pinyin: 'Mǎ', en: 'Horse', emoji: '🐴', branchZh: '午',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYWU3ODMwOWRmY29kcnFqZWZ5MzcwazZxazU1aWZmcG1jOXY3cTEyNyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/l9mASFqtemeKk/giphy.gif',
    theme: { accent: '#cf4a30', accentHover: '#b03c25', accentSoft: 'rgba(207, 74, 48, 0.13)', bubbleBg: '#feb2b2' },
    traitsZh: ['自由洒脱', '活力充沛', '一往无前'],
    traitsEn: ['Energetic', 'Independent', 'Warm-hearted'],
    descriptionZh: '热爱自由与探索，热忱爽朗、行动力出众，在奔赴新风景的途中闪闪发光。',
    descriptionEn: 'Free-spirited and enthusiastic, you thrive on movement, freedom, and fresh adventures.',
    luckyNumbers: [2, 3, 7], luckyColorZh: '赤霞红', luckyColorEn: 'Vermilion & Warm Gold',
    luckyDirectionZh: '东方 · 西北', luckyDirectionEn: 'East & Northwest',
    luckyFlowerZh: '马蹄莲', luckyFlowerEn: 'Calla Lily & Jasmine',
    powerHourZh: '午时 (11:00–13:00)', powerHourEn: 'Horse Hour (11 AM–1 PM)',
    alliesZh: '虎 · 狗', alliesEn: 'Tiger & Dog',
    clashZh: '鼠', clashEn: 'Rat',
    blessingZh: '马到成功，万里奔腾', blessingEn: 'Swift triumph on open roads',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '疾行', focusEn: 'Momentum', zh: '马到成功，今日行动力满格，所行皆坦途。', pinyin: 'Mǎ dào chénggōng, jīnrì xíngdònglì mǎngé, suǒxíng jiē tǎntú.', en: 'Swift success on arrival—your energy is at full stride and the road ahead is open.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '远行', focusEn: 'Exploration', zh: '换一条风景路走，意想不到的灵感在途中等你。', pinyin: 'Huàn yītiáo fēngjǐnglù zǒu, yìxiǎng bùdào de línggǎn zài túzhōng děng nǐ.', en: 'Take the scenic route today—fresh inspiration awaits just off your usual path.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '热忱', focusEn: 'Joy', zh: '心怀阳光，你的爽朗笑声能点亮一整天的氛围。', pinyin: 'Xīnhuái yángguāng, nǐ de shuǎnglǎng xiàoshēng néng diǎnliàng yīzhěngtiān de fēnwéi.', en: 'Carry sunlight within; your bright spirit lifts everyone around you today.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '节奏', focusEn: 'Pacing', zh: '千里之行懂得歇蹄，张弛有度方能跑得更远。', pinyin: 'Qiānlǐ zhī xíng dǒngdé xiētí, zhāngchí yǒudù fāng néng pǎo dé gèng yuǎn.', en: 'Even swift steeds rest between miles—balance speed with breathing room.' },
    ],
  },
  {
    id: 'goat', zh: '羊', pinyin: 'Yáng', en: 'Goat', emoji: '🐑', branchZh: '未',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaGF1OWdlZ2oyM2p4c3Q5d3NmcG5hNG14ZGFlZWZmMHY3NWZyajVsOCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/s1VkR4kyptAZM9GGM4/giphy.gif',
    theme: { accent: '#7556a3', accentHover: '#60458a', accentSoft: 'rgba(117, 86, 163, 0.13)', bubbleBg: '#d6bcfa' },
    traitsZh: ['温和仁厚', '富有诗意', '善解人意'],
    traitsEn: ['Creative', 'Kind', 'Gentle'],
    descriptionZh: '共情力强且富有艺术气质，以细腻体贴与丰盈想象为日常注入温柔光彩。',
    descriptionEn: 'Empathetic and artistic, you bring warmth, care, and imagination to everything you do.',
    luckyNumbers: [2, 7], luckyColorZh: '紫藤韵', luckyColorEn: 'Lotus Violet & Cream',
    luckyDirectionZh: '北方 · 南方', luckyDirectionEn: 'North & South',
    luckyFlowerZh: '康乃馨', luckyFlowerEn: 'Carnation & Primrose',
    powerHourZh: '未时 (13:00–15:00)', powerHourEn: 'Goat Hour (1 PM–3 PM)',
    alliesZh: '兔 · 猪', alliesEn: 'Rabbit & Pig',
    clashZh: '牛', clashEn: 'Ox',
    blessingZh: '三阳开泰，温润安康', blessingEn: 'Warm creativity and peaceful abundance',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '温情', focusEn: 'Kindness', zh: '三阳开泰，你播下的善意正以温暖的方式回流。', pinyin: 'Sān yáng kāi tài, nǐ bōxià de shànyì zhèng yǐ wēnnuǎn de fāngshì huíliú.', en: 'Auspicious harmony unfolds—the kindness you planted is returning to you warmly.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '艺韵', focusEn: 'Creativity', zh: '灵感如云朵般轻盈，今日最宜创作与表达心声。', pinyin: 'Línggǎn rú yúnduǒ bān qīngyíng, jīnrì zuìyí chuàngzuò yǔ biǎodá xīnshēng.', en: 'Ideas drift in light as clouds—an ideal day to create, sketch, or express yourself.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '相伴', focusEn: 'Fellowship', zh: '与懂你的人并肩同行，再远的路也变得轻松。', pinyin: 'Yǔ dǒng nǐ de rén bìngjiān tóngxíng, zài yuǎn de lù yě biàndé qīngsōng.', en: 'Walking beside someone who understands you turns any long road into a gentle stroll.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '自在', focusEn: 'Comfort', zh: '善待自己的感受，小小仪式感让平凡日发光。', pinyin: 'Shàndài zìjǐ de gǎnshòu, xiǎoxiǎo yíshìgǎn ràng píngfánrì fāguāng.', en: 'Honor your feelings—one small cozy ritual makes an ordinary day glow.' },
    ],
  },
  {
    id: 'monkey', zh: '猴', pinyin: 'Hóu', en: 'Monkey', emoji: '🐵', branchZh: '申',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExa212NWp6cWthaDR1b2czZGVxeW1sdzY0YWxxZjM3bGpxcnhmM2lpciZlcD12MV9naWZzX3NlYXJjaCZjdD1n/Rfwlp9c5bA7R3s7Y5D/giphy.gif',
    theme: { accent: '#b87d0b', accentHover: '#996708', accentSoft: 'rgba(184, 125, 11, 0.13)', bubbleBg: '#faf089' },
    traitsZh: ['灵动百变', '幽默风趣', '巧思善创'],
    traitsEn: ['Curious', 'Playful', 'Inventive'],
    descriptionZh: '脑洞大开、反应敏捷，喜欢用幽默与创意解开棘手难题，总能带来新意。',
    descriptionEn: 'Sharp-minded and inventive, you love solving puzzles with humor and originality.',
    luckyNumbers: [4, 9], luckyColorZh: '流金黄', luckyColorEn: 'Sunlit Gold & Sky Blue',
    luckyDirectionZh: '北方 · 西北', luckyDirectionEn: 'North & Northwest',
    luckyFlowerZh: '菊花', luckyFlowerEn: 'Chrysanthemum & Crape Myrtle',
    powerHourZh: '申时 (15:00–17:00)', powerHourEn: 'Monkey Hour (3 PM–5 PM)',
    alliesZh: '鼠 · 龙', alliesEn: 'Rat & Dragon',
    clashZh: '虎', clashEn: 'Tiger',
    blessingZh: '灵猴献瑞，妙想生花', blessingEn: 'Playful brilliance, endless invention',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '巧思', focusEn: 'Ingenuity', zh: '灵机一动，换个角度看问题便能迎刃而解。', pinyin: 'Língjī yīdòng, huàngè jiǎodù kàn wèntí biàn néng yíngrèn ér jiě.', en: 'A flash of wit—tilting the problem slightly reveals a clever, effortless solution.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '欢愉', focusEn: 'Spark', zh: '幽默是最好的破冰器，今日好消息伴随笑声而来。', pinyin: 'Yōumò shì zuìhǎo de pòbīngqì, jīnrì hǎo xiāoxi bànsuí xiàoshēng ér lái.', en: 'Playful humor melts every barrier—good news arrives hand-in-hand with laughter.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '求新', focusEn: 'Curiosity', zh: '保持好奇心，一个新技能或新发现让你眼前一亮。', pinyin: 'Bǎochí hàoqíxīn, yīgè xīn jìnéng huò xīn fāxiàn ràng nǐ yǎnqián yīliàng.', en: 'Follow your curiosity; a fresh discovery or skill sparks genuine excitement today.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '专注', focusEn: 'Focus', zh: '把灵气收束在一件事上，完成感会让你格外踏实。', pinyin: 'Bǎ língqì shōushù zài yījiàn shì shàng, wánchénggǎn huì ràng nǐ géwài tāshi.', en: 'Channel your bright energy into finishing one gem—the satisfaction will feel amazing.' },
    ],
  },
  {
    id: 'rooster', zh: '鸡', pinyin: 'Jī', en: 'Rooster', emoji: '🐔', branchZh: '酉',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExems4czRsc2p2c2wzZnE2cTZ1Nnk1dXR0aGNvOHZvbWhlODg3ZmR2aSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ybnrXkdf8jAxIkMuwr/giphy.gif',
    theme: { accent: '#a9325a', accentHover: '#8e284b', accentSoft: 'rgba(169, 50, 90, 0.13)', bubbleBg: '#f8bbd0' },
    traitsZh: ['勤勉利落', '眼光独到', '守信自持'],
    traitsEn: ['Observant', 'Honest', 'Hardworking'],
    descriptionZh: '条理清晰、直率坦诚，注重细节与品质，以精准执行力将蓝图变为现实。',
    descriptionEn: 'Organized and outspoken, you take pride in precision, reliability, and clear goals.',
    luckyNumbers: [5, 7, 8], luckyColorZh: '绛红鎏金', luckyColorEn: 'Burgundy & Gold',
    luckyDirectionZh: '南方 · 东南', luckyDirectionEn: 'South & Southeast',
    luckyFlowerZh: '剑兰', luckyFlowerEn: 'Gladiola & Cockscomb',
    powerHourZh: '酉时 (17:00–19:00)', powerHourEn: 'Rooster Hour (5 PM–7 PM)',
    alliesZh: '牛 · 蛇', alliesEn: 'Ox & Snake',
    clashZh: '兔', clashEn: 'Rabbit',
    blessingZh: '金鸡报晓，吉星高照', blessingEn: 'Radiant dawn and clear success',
    quotes: [
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '晨光', focusEn: 'Fresh Start', zh: '闻鸡起舞，清晨定下的清晰计划让你全天从容。', pinyin: 'Wén jī qǐwǔ, qīngchén dìngxià de qīngxī jìhuà ràng nǐ quántiān cóngróng.', en: 'Rise with clarity—a crisp plan early on keeps your entire day smooth and poised.' },
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '精进', focusEn: 'Excellence', zh: '精益求精，你对品质的坚持今日将被看见和赞赏。', pinyin: 'Jīngyì qiújīng, nǐ duì pǐnzhì de jiānchí jīnrì jiāng bèi kànjiàn hé zànshǎng.', en: 'Craft shines through—your eye for quality earns well-deserved recognition today.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '条理', focusEn: 'Order', zh: '理顺桌面与思绪，清清爽爽迎来好运进门。', pinyin: 'Lǐshùn zhuōmiàn yǔ sīxù, qīngqīng shuǎngshuǎng yínglái hǎoyùn jìnmén.', en: 'Tidy your space and thoughts; crisp order invites good fortune right through the door.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '从容', focusEn: 'Ease', zh: '不必事事完美，先完成再润色同样精彩动人。', pinyin: 'Bùbì shìshì wánměi, xiān wánchéng zài rùnsè tóngyàng jīngcǎi dòngrén.', en: 'Done and vibrant beats endlessly polished—let yourself enjoy progress today.' },
    ],
  },
  {
    id: 'dog', zh: '狗', pinyin: 'Gǒu', en: 'Dog', emoji: '🐶', branchZh: '戌',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNnFiNjVseGFxY2tveTdoeDIzeTZjam1wa2J0OHF1dWpxNHpyMGV5ciZlcD12MV9naWZzX3NlYXJjaCZjdD1n/SBZqmjYWhIndi6O4Gf/giphy.gif',
    theme: { accent: '#2f855a', accentHover: '#256c48', accentSoft: 'rgba(47, 133, 90, 0.13)', bubbleBg: '#a7f3d0' },
    traitsZh: ['赤诚重义', '正直温暖', '守护同行'],
    traitsEn: ['Loyal', 'Honest', 'Protective'],
    descriptionZh: '重情重义、坚守原则，敢于维护公正，给予身边挚友满满的安全感与信赖。',
    descriptionEn: 'Faithful and principled, you stand up for what is fair and care deeply for your circle.',
    luckyNumbers: [3, 4, 9], luckyColorZh: '松翠绿', luckyColorEn: 'Forest Green & Warm Red',
    luckyDirectionZh: '东方 · 东北', luckyDirectionEn: 'East & Northeast',
    luckyFlowerZh: '玫瑰', luckyFlowerEn: 'Rose & Cymbidium Orchid',
    powerHourZh: '戌时 (19:00–21:00)', powerHourEn: 'Dog Hour (7 PM–9 PM)',
    alliesZh: '虎 · 马', alliesEn: 'Tiger & Horse',
    clashZh: '龙', clashEn: 'Dragon',
    blessingZh: '瑞犬护福，吉运常伴', blessingEn: 'Steadfast loyalty, lasting good fortune',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '挚友', focusEn: 'Loyalty', zh: '真心换真心，值得信赖的伙伴正在为你加油助威。', pinyin: 'Zhēnxīn huàn zhēnxīn, zhídé xìnlài de huǒbàn zhèngzài wèi nǐ jiāyóu zhùwēi.', en: 'Sincerity meets sincerity—a loyal friend is quietly cheering in your corner today.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '守护', focusEn: 'Peace of Mind', zh: '坦荡前行，问心无愧的选择总能带你抵达好风景。', pinyin: 'Tǎndàng qiánxíng, wènxīn wúkuì de xuǎnzé zǒng néng dài nǐ dǐdá hǎo fēngjǐng.', en: 'Walk with an open heart—choices aligned with your values always lead somewhere bright.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '好运', focusEn: 'Good News', zh: '旺运相随，一件搁置的小事今日顺利画上句号。', pinyin: 'Wàngyùn xiāngsuí, yījiàn gēzhì de xiǎoshì jīnrì shùnlì huàshàng jùhào.', en: 'A lingering loose end wraps up smoothly today, freeing your energy for what you love.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '舒心', focusEn: 'Warmth', zh: '给在乎的人发条微信，简单关心就是最好的幸运符。', pinyin: 'Gěi zàihu de rén fā tiáo Wēixìn, jiǎndān guānxīn jiùshì zuìhǎo de xìngyùnfú.', en: 'Send a quick message to someone you care about—simple warmth is the best lucky charm.' },
    ],
  },
  {
    id: 'pig', zh: '猪', pinyin: 'Zhū', en: 'Pig', emoji: '🐷', branchZh: '亥',
    imageUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOGQ5aXFjMzA0NTVhMGhqcjljNHVuczY3eGlzdDlzNnliN2JpMXcxZCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/Emp6vfM3aBL7ymCcwV/giphy.gif',
    theme: { accent: '#c94a57', accentHover: '#ab3c47', accentSoft: 'rgba(201, 74, 87, 0.13)', bubbleBg: '#fecaca' },
    traitsZh: ['豁达大度', '乐享生活', '福泽绵长'],
    traitsEn: ['Generous', 'Sincere', 'Easygoing'],
    descriptionZh: '宽厚乐观、真诚待人，懂得品味生活里的烟火诗意，豁达之心自带福气。',
    descriptionEn: 'Warm and optimistic, you appreciate life’s simple joys and treat others with genuine kindness.',
    luckyNumbers: [2, 5, 8], luckyColorZh: '珊瑚暖金', luckyColorEn: 'Peony Coral & Gold',
    luckyDirectionZh: '东南 · 东北', luckyDirectionEn: 'Southeast & Northeast',
    luckyFlowerZh: '绣球花', luckyFlowerEn: 'Hydrangea & Daisy',
    powerHourZh: '亥时 (21:00–23:00)', powerHourEn: 'Pig Hour (9 PM–11 PM)',
    alliesZh: '兔 · 羊', alliesEn: 'Rabbit & Goat',
    clashZh: '蛇', clashEn: 'Snake',
    blessingZh: '诸事顺遂，福满盈门', blessingEn: 'Abundant joy and smooth sailing',
    quotes: [
      { luckZh: '上上签', luckEn: 'Supreme Luck', focusZh: '福气', focusEn: 'Abundance', zh: '心宽福自来，你的豁达与善意正吸引满满好运。', pinyin: 'Xīnkuān fú zìlái, nǐ de huòdá yǔ shànyì zhèng xīyǐn mǎnmǎn hǎoyùn.', en: 'A generous heart naturally invites abundance—your open spirit draws sweet fortune.' },
      { luckZh: '大吉', luckEn: 'Great Fortune', focusZh: '烟火气', focusEn: 'Savor Life', zh: '人间烟火最抚人心，一顿美味或好眠即是充电良方。', pinyin: 'Rénjiān yānhuǒ zuì fǔ rénxīn, yīdùn měiwèi huò hǎomián jíshì chōngdiàn liángfāng.', en: 'Life’s simple comforts heal deepest—good food and restful joy recharge your spark.' },
      { luckZh: '中吉', luckEn: 'Good Fortune', focusZh: '顺遂', focusEn: 'Smooth Sailing', zh: '顺其自然，放轻松后事情反而水到渠成。', pinyin: 'Shùnqí zìrán, fàng qīngsōng hòu shìqíng fǎn ér shuǐdào qúchéng.', en: 'Let go of overthinking; once you relax, everything clicks naturally into place.' },
      { luckZh: '小吉', luckEn: 'Gentle Luck', focusZh: '喜乐', focusEn: 'Gratitude', zh: '知足常乐，数一数今日的三件小确幸吧。', pinyin: 'Zhīzú chánglè, shǔ yī shǔ jīnrì de sānjiàn xiǎoquèxìng ba.', en: 'Contentment brings lasting joy—count three small delights from today.' },
    ],
  },
];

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

function computeAge(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const now = new Date();
  let age = now.getFullYear() - year;
  const m = now.getMonth() + 1;
  if (m < month || (m === month && now.getDate() < day)) {
    age--;
  }
  return Math.max(age, 0);
}

export function toChineseNumber(num: number): string {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (num < 10) return digits[num] ?? String(num);
  if (num < 100) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    const tenPart = tens === 1 ? '十' : `${digits[tens]}十`;
    return `${tenPart}${ones === 0 ? '' : digits[ones]}`;
  }
  const hundreds = Math.floor(num / 100);
  const rem = num % 100;
  if (rem === 0) return `${digits[hundreds]}百`;
  if (rem < 10) return `${digits[hundreds]}百零${digits[rem]}`;
  const tens = Math.floor(rem / 10);
  const ones = rem % 10;
  return `${digits[hundreds]}百${digits[tens]}十${ones === 0 ? '' : digits[ones]}`;
}

const STORAGE_NAME_KEY = 'wx-zodiac-name';
const STORAGE_BDAY_KEY = 'wx-zodiac-birthday';
const STORAGE_QUOTE_KEY = 'wx-zodiac-quote';

function readStorage(key: string, fallback: string): string {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore private-mode storage restrictions
  }
}

@Service()
export class Horoscope {
  private readonly _name = signal<string>(readStorage(STORAGE_NAME_KEY, ''));
  private readonly _birthday = signal<string>(readStorage(STORAGE_BDAY_KEY, '1998-05-14'));
  private readonly _quoteIndex = signal<number>(Number(readStorage(STORAGE_QUOTE_KEY, '0')) || 0);

  readonly name = this._name.asReadonly();
  readonly birthday = this._birthday.asReadonly();
  readonly quoteIndex = this._quoteIndex.asReadonly();

  readonly profile = computed<ZodiacProfile>(() => {
    const bday = this._birthday();
    const birthYear = Number(bday.slice(0, 4)) || 1998;
    const lunarYear = computeLunarYear(bday);
    const age = computeAge(bday);

    const animalIndex = (((lunarYear - 1900) % 12) + 12) % 12;
    const animal = ZODIAC_ANIMALS[animalIndex];

    const lastDigit = ((lunarYear % 10) + 10) % 10;
    const element = ELEMENTS_BY_LAST_DIGIT[Math.floor(lastDigit / 2)];
    const force = lunarYear % 2 === 0 ? FORCES.yang : FORCES.yin;

    return {
      name: this._name().trim(),
      birthday: bday,
      birthYear,
      lunarYear,
      age,
      ageZh: toChineseNumber(age),
      animal,
      element,
      force,
      titleZh: `${force.zh}${element.zh}${animal.zh}`,
      titleEn: `${force.en} ${element.en} ${animal.en}`,
    };
  });

  readonly currentQuote = computed<HoroscopeQuote>(() => {
    const quotes = this.profile().animal.quotes;
    const safeIdx = ((this._quoteIndex() % quotes.length) + quotes.length) % quotes.length;
    return quotes[safeIdx];
  });

  // 12-year Chinese Zodiac cycle chart anchored around the current lunar year
  readonly zodiacYears = computed<ZodiacYearEntry[]>(() => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 5;
    return Array.from({ length: 12 }, (_, idx) => {
      const year = startYear + idx;
      const animalIndex = (((year - 1900) % 12) + 12) % 12;
      const animal = ZODIAC_ANIMALS[animalIndex];
      const lastDigit = ((year % 10) + 10) % 10;
      const element = ELEMENTS_BY_LAST_DIGIT[Math.floor(lastDigit / 2)];
      const force = year % 2 === 0 ? FORCES.yang : FORCES.yin;
      return {
        year,
        isCurrent: year === currentYear,
        animal,
        element,
        force,
        titleZh: `${force.zh}${element.zh}${animal.zh}`,
        titleEn: `${force.en} ${element.en} ${animal.en}`,
      };
    });
  });

  constructor() {
    // Sync animal accent token & browser tab title whenever the user's Zodiac sign changes
    effect(() => {
      const p = this.profile();
      if (typeof document === 'undefined') return;
      const root = document.documentElement;
      root.style.setProperty('--animal-accent', p.animal.theme.accent);
      root.style.setProperty('--animal-soft', p.animal.theme.accentSoft);
      root.dataset['animal'] = p.animal.id;
      document.title = `${p.animal.emoji} ${p.animal.en} (${p.animal.zh}) · ZodiacChat`;
    });
  }

  calculate(name: string, isoDate: string): void {
    this.setName(name);
    this.setBirthday(isoDate);
  }

  setBirthday(isoDate: string): void {
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
      this._birthday.set(isoDate);
      writeStorage(STORAGE_BDAY_KEY, isoDate);
      const dayNum = Number(isoDate.slice(8, 10));
      this.setQuoteIndex(dayNum % 4);
    }
  }

  setName(name: string): void {
    const clean = name.trim();
    this._name.set(clean);
    writeStorage(STORAGE_NAME_KEY, clean);
  }

  drawRandomQuote(): void {
    const total = this.profile().animal.quotes.length;
    const current = this._quoteIndex();
    let next = Math.floor(Math.random() * total);
    if (next === current) {
      next = (current + 1) % total;
    }
    this.setQuoteIndex(next);
  }

  setQuoteIndex(index: number): void {
    if (Number.isInteger(index) && index >= 0) {
      this._quoteIndex.set(index);
      writeStorage(STORAGE_QUOTE_KEY, String(index));
    }
  }
}
