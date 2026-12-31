/**
 * 26 ngôn ngữ của Chess A4 (spec 001, mục "Ngôn ngữ").
 * - `code`: mã trong URL và tên file chuỗi giao diện (viết thường).
 * - `htmlLang`: mã BCP 47 cho `lang`, `hreflang` và chọn giọng đọc.
 * - `dir`: chiều viết của giao diện; bàn cờ luôn trái sang phải (AC-11).
 */
export const LOCALES = [
  { code: 'en', htmlLang: 'en', name: 'English', dir: 'ltr' },
  { code: 'vi', htmlLang: 'vi', name: 'Tiếng Việt', dir: 'ltr' },
  { code: 'zh-cn', htmlLang: 'zh-CN', name: '简体中文', dir: 'ltr' },
  { code: 'zh-tw', htmlLang: 'zh-TW', name: '繁體中文', dir: 'ltr' },
  { code: 'ja', htmlLang: 'ja', name: '日本語', dir: 'ltr' },
  { code: 'ko', htmlLang: 'ko', name: '한국어', dir: 'ltr' },
  { code: 'hi', htmlLang: 'hi', name: 'हिन्दी', dir: 'ltr' },
  { code: 'bn', htmlLang: 'bn', name: 'বাংলা', dir: 'ltr' },
  { code: 'ta', htmlLang: 'ta', name: 'தமிழ்', dir: 'ltr' },
  { code: 'ur', htmlLang: 'ur', name: 'اردو', dir: 'rtl' },
  { code: 'fa', htmlLang: 'fa', name: 'فارسی', dir: 'rtl' },
  { code: 'ar', htmlLang: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'th', htmlLang: 'th', name: 'ไทย', dir: 'ltr' },
  { code: 'id', htmlLang: 'id', name: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'ms', htmlLang: 'ms', name: 'Bahasa Melayu', dir: 'ltr' },
  { code: 'ru', htmlLang: 'ru', name: 'Русский', dir: 'ltr' },
  { code: 'uk', htmlLang: 'uk', name: 'Українська', dir: 'ltr' },
  { code: 'pl', htmlLang: 'pl', name: 'Polski', dir: 'ltr' },
  { code: 'hu', htmlLang: 'hu', name: 'Magyar', dir: 'ltr' },
  { code: 'hy', htmlLang: 'hy', name: 'Հայերեն', dir: 'ltr' },
  { code: 'tr', htmlLang: 'tr', name: 'Türkçe', dir: 'ltr' },
  { code: 'de', htmlLang: 'de', name: 'Deutsch', dir: 'ltr' },
  { code: 'fr', htmlLang: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'es', htmlLang: 'es', name: 'Español', dir: 'ltr' },
  { code: 'it', htmlLang: 'it', name: 'Italiano', dir: 'ltr' },
  { code: 'pt-br', htmlLang: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr' },
] as const;

export type Locale = (typeof LOCALES)[number]['code'];
export type LocaleInfo = (typeof LOCALES)[number];

/** Ngôn ngữ gốc của nội dung và ngôn ngữ dự phòng cuối cùng. */
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_CODES: readonly Locale[] = LOCALES.map((l) => l.code);

/** Khóa localStorage lưu ngôn ngữ người xem đã chọn. */
export const LOCALE_STORAGE_KEY = 'chess-a4:locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALE_CODES as readonly string[]).includes(value);
}

export function getLocaleInfo(code: Locale): LocaleInfo {
  const info = LOCALES.find((l) => l.code === code);
  if (!info) throw new Error(`Unknown locale: ${code}`);
  return info;
}
