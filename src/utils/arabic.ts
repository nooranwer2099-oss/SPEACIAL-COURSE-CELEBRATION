const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

/**
 * Normalizes Arabic and English text for resilient matching:
 * - أ/إ/آ -> ا
 * - ة -> ه
 * - ى -> ي
 * - Strips Arabic diacritics & tatweel
 * - Collapses extra whitespace & lowercases English
 */
export function normalizeText(input: string): string {
  return input
    .trim()
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function isArabicText(input: string): boolean {
  return ARABIC_CHAR_REGEX.test(input);
}

/**
 * High-accuracy Egyptian Arabic common names dictionary (normalized keys -> clean English).
 */
const COMMON_EGYPTIAN_NAMES: Record<string, string> = {
  ملك: 'MALAK',
  طارق: 'TAREK',
  احمد: 'AHMED',
  محمد: 'MOHAMED',
  محمود: 'MAHMOUD',
  يوسف: 'YOUSSEF',
  عمر: 'OMAR',
  عمرو: 'AMR',
  علي: 'ALI',
  حسن: 'HASSAN',
  حسين: 'HUSSEIN',
  ابراهيم: 'IBRAHIM',
  خالد: 'KHALED',
  مصطفي: 'MOSTAFA',
  كريم: 'KARIM',
  سيف: 'SEIF',
  الدين: 'ELDIN',
  سامي: 'SAMY',
  عادل: 'ADEL',
  اشرف: 'ASHRAF',
  ايمن: 'AYMAN',
  هشام: 'HESHAM',
  وليد: 'WALID',
  شريف: 'SHERIF',
  رامي: 'RAMY',
  هاني: 'HANY',
  ياسر: 'YASSER',
  مروان: 'MARWAN',
  زياد: 'ZIAD',
  ياسين: 'YASSIN',
  ادم: 'ADAM',
  انس: 'ANAS',
  حمزه: 'HAMZA',
  مازن: 'MAZEN',
  بلال: 'BELAL',
  عبدالله: 'ABDALLAH',
  عبدالرحمن: 'ABDELRAHMAN',
  الرحمن: 'ELRAHMAN',
  عبد: 'ABDEL',
  ساره: 'SARA',
  مريم: 'MARIAM',
  نور: 'NOUR',
  نورهان: 'NOURHAN',
  نوران: 'NOURAN',
  سلمي: 'SALMA',
  هنا: 'HANA',
  حبيبه: 'HABIBA',
  فاطمه: 'FATMA',
  ايه: 'AYA',
  اسراء: 'ESRAA',
  الاء: 'ALAA',
  منة: 'MENNA',
  منه: 'MENNA',
  مي: 'MAI',
  ندي: 'NADA',
  دينا: 'DINA',
  رنا: 'RANA',
  روان: 'RAWAN',
  ياسمين: 'YASMIN',
  جني: 'JANA',
  فرح: 'FARAH',
  لينا: 'LINA',
  ليلي: 'LAILA',
  ريم: 'REEM',
  شهد: 'SHAHD',
  هاجر: 'HAGAR',
  اميره: 'AMIRA',
  نهي: 'NOHA',
  مها: 'MAHA',
  هدير: 'HADEER',
  رحمه: 'RAHMA',
  تسنيم: 'TASNEEM',
  يارا: 'YARA',
  جودي: 'JUDY',
  كنزي: 'KENZY',
  تالين: 'TALEEN',
  بسمه: 'BASMA',
  سمير: 'SAMIR',
  نبيل: 'NABIL',
  جمال: 'GAMAL',
  سعيد: 'SAEED',
  فتحي: 'FATHY',
  رمضان: 'RAMADAN',
  عصام: 'ESSAM',
  صلاح: 'SALAH',
  تامر: 'TAMER',
  مجدي: 'MAGDY',
  ماجد: 'MAGED',
  علاء: 'ALAA',
  باسم: 'BASEM',
  وائل: 'WAEL',
  سعد: 'SAAD',
  فوزي: 'FAWZY',
  منصور: 'MANSOUR',
  عبدالعزيز: 'ABDELAZIZ',
  يحيي: 'YEHIA',
  مؤمن: 'MOAMEN',
  مصعب: 'MOSAAB',
  ادهم: 'ADHAM',
  اكرم: 'AKRAM',
  اسلام: 'ISLAM',
  حسام: 'HOSSAM',
  مينا: 'MINA',
  جورج: 'GEORGE',
  بيتر: 'PETER',
  كيرلس: 'KYRILLOS',
  مارينا: 'MARINA',
  مونيكا: 'MONICA',
  ندا: 'NADA',
  امنيه: 'OMNIA',
  صابر: 'SABER',
  بدوي: 'BADAWY',
  سيد: 'SAYED',
  السيد: 'ELSAYED',
  المقصود: 'ELMAKSOUD',
  عبدالمقصود: 'ABDELMAKSOUD',
  شعبان: 'SHAABAN',
  فتوح: 'FOTOUH',
  خليل: 'KHALIL',
  سالم: 'SALEM',
  عامر: 'AMER',
};

const ARABIC_CHAR_MAP: Record<string, string> = {
  ا: 'A',
  أ: 'A',
  إ: 'E',
  آ: 'A',
  ب: 'B',
  ت: 'T',
  ث: 'TH',
  ج: 'G',
  ح: 'H',
  خ: 'KH',
  د: 'D',
  ذ: 'Z',
  ر: 'R',
  ز: 'Z',
  س: 'S',
  ش: 'SH',
  ص: 'S',
  ض: 'D',
  ط: 'T',
  ظ: 'Z',
  ع: 'A',
  غ: 'GH',
  ف: 'F',
  ق: 'Q',
  ك: 'K',
  ل: 'L',
  م: 'M',
  ن: 'N',
  ه: 'H',
  ة: 'A',
  و: 'O',
  ي: 'Y',
  ى: 'A',
  ئ: 'E',
  ؤ: 'O',
  ء: 'A',
};

function transliterateWord(word: string): string {
  const normalized = normalizeText(word);
  if (COMMON_EGYPTIAN_NAMES[normalized]) {
    return COMMON_EGYPTIAN_NAMES[normalized];
  }

  // Handle "ال" prefix smoothly (e.g., السيد -> ELSAYED)
  let remaining = word.replace(ARABIC_DIACRITICS_REGEX, '');
  let prefix = '';
  if (remaining.startsWith('ال') && remaining.length > 3) {
    prefix = 'EL';
    remaining = remaining.slice(2);
    const restNorm = normalizeText(remaining);
    if (COMMON_EGYPTIAN_NAMES[restNorm]) {
      return `${prefix}${COMMON_EGYPTIAN_NAMES[restNorm]}`;
    }
  }

  let result = prefix;
  for (let i = 0; i < remaining.length; i++) {
    const ch = remaining[i];
    if (ch === 'و' && i === 0) {
      result += 'W';
    } else if (ch === 'ي' && i === remaining.length - 1) {
      result += 'Y';
    } else if (ch === 'ي' && i > 0 && i < remaining.length - 1) {
      result += 'I';
    } else if (ARABIC_CHAR_MAP[ch]) {
      result += ARABIC_CHAR_MAP[ch];
    } else if (/[a-zA-Z0-9'-]/.test(ch)) {
      result += ch.toUpperCase();
    }
  }

  // Clean up awkward triple letters
  return result.replace(/(.)\1{2,}/g, '$1$1');
}

/**
 * Converts an Arabic or English name into clean uppercase English letters for
 * the 3D Pixelify Sans display.
 */
export function transliterateArabicToEnglish(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'STAR';

  if (!isArabicText(cleaned)) {
    return cleaned.toUpperCase();
  }

  const words = cleaned.split(' ').filter(Boolean);
  const converted = words.map(transliterateWord).filter(Boolean);
  return converted.join(' ') || 'SPECIAL STAR';
}

export interface BalancedNameLayout {
  lines: string[];
  /** Suggested font size in px for a 390px wide mobile frame */
  fontSizePx: number;
  letterSpacingEm: number;
}

/**
 * Splits an uppercase display name onto 1-2 balanced lines and calculates
 * an optimal font size so long names never overflow horizontally.
 */
export function splitNameIntoBalancedLines(name: string): BalancedNameLayout {
  const clean = name.trim().replace(/\s+/g, ' ').toUpperCase();
  if (!clean) {
    return { lines: ['STAR'], fontSizePx: 62, letterSpacingEm: 0.04 };
  }

  const words = clean.split(' ');
  let lines: string[];

  if (words.length === 1) {
    lines = [words[0]];
  } else if (words.length === 2) {
    lines = [words[0], words[1]];
  } else {
    // Find split index that balances character lengths across 2 lines
    let bestIdx = 1;
    let bestDiff = Number.POSITIVE_INFINITY;
    for (let i = 1; i < words.length; i++) {
      const left = words.slice(0, i).join(' ');
      const right = words.slice(i).join(' ');
      const diff = Math.abs(left.length - right.length);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    lines = [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
  }

  const maxLineLen = Math.max(...lines.map((l) => l.length));

  // Scale cleanly for 9:16 mobile stage width (~320px usable width after tilt & margins)
  let fontSizePx = 62;
  if (maxLineLen <= 5) {
    fontSizePx = 66;
  } else if (maxLineLen <= 7) {
    fontSizePx = 56;
  } else if (maxLineLen <= 9) {
    fontSizePx = 48;
  } else if (maxLineLen <= 12) {
    fontSizePx = 40;
  } else if (maxLineLen <= 15) {
    fontSizePx = 33;
  } else {
    fontSizePx = 27;
  }

  return {
    lines,
    fontSizePx,
    letterSpacingEm: maxLineLen > 10 ? 0.04 : 0.075,
  };
}

export function extractFirstName(fullName: string): string {
  const trimmed = fullName.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'بطل';
  const parts = trimmed.split(' ');
  if (parts.length >= 2 && (parts[0] === 'عبد' || parts[0].toLowerCase() === 'abdel')) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const EN_MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

/**
 * Formats a sheet Register Date (ISO, DD/MM/YYYY, MM/DD/YYYY, or "Feb 2026")
 * into natural Arabic "Month Year" (e.g., "فبراير 2026").
 */
export function formatRegisterDateArabic(rawDate: string): string {
  const cleaned = rawDate.trim();
  if (!cleaned) return '2026';

  // Already Arabic? return directly
  if (isArabicText(cleaned)) return cleaned;

  // Strip trailing time component like "12/01/2026 16:46" or "2026-02-14T10:30:00"
  const dateOnly = cleaned.replace(/[T\s]+\d{1,2}:\d{2}(?::\d{2})?.*$/, '').trim();

  // ISO YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = dateOnly.match(/^(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?$/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIdx = Number(isoMatch[2]) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${ARABIC_MONTHS[monthIdx]} ${year}`;
    }
    return year;
  }

  // DD/MM/YYYY or MM/DD/YYYY (Egyptian Google Sheets format is DD/MM/YYYY)
  const slashMatch = dateOnly.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    const rawYear = slashMatch[3];
    const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
    const monthNum = a > 12 ? b : b <= 12 ? b : a;
    if (monthNum >= 1 && monthNum <= 12) {
      return `${ARABIC_MONTHS[monthNum - 1]} ${year}`;
    }
    return year;
  }

  // Named English month like "Feb 2026" or "March 12, 2026"
  const monthWordMatch = dateOnly.match(/([A-Za-z]+).*?(\d{4})/);
  if (monthWordMatch) {
    const key = monthWordMatch[1].toLowerCase();
    const year = monthWordMatch[2];
    if (key in EN_MONTH_INDEX) {
      return `${ARABIC_MONTHS[EN_MONTH_INDEX[key]]} ${year}`;
    }
    return year;
  }

  return dateOnly;
}

/**
 * Formats Rank values like "#1" or "1" into friendly Arabic ordinal titles.
 */
export function formatRankArabic(rawRank: string): { badge: string; label: string } {
  const cleaned = rawRank.trim();
  if (!cleaned) return { badge: '', label: '' };

  const numMatch = cleaned.match(/\d+/);
  if (!numMatch) {
    return { badge: cleaned, label: cleaned };
  }

  const num = Number(numMatch[0]);
  const badge = `#${num}`;
  const ordinals: Record<number, string> = {
    1: 'المركز الأول',
    2: 'المركز الثاني',
    3: 'المركز الثالث',
    4: 'المركز الرابع',
    5: 'المركز الخامس',
    6: 'المركز السادس',
    7: 'المركز السابع',
    8: 'المركز الثامن',
    9: 'المركز التاسع',
    10: 'المركز العاشر',
  };

  return {
    badge,
    label: ordinals[num] ?? `المركز رقم ${num}`,
  };
}
