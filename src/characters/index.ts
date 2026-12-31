/**
 * Hệ nhân vật (T11, AC-47): mỗi thư mục con là một nhân vật, thêm thư mục là có thêm nhân vật.
 * - `character.json`: tên, tính cách, giọng. `art.svg`: hình (các nhóm `a-*` được CSS cho cử động).
 * - `lines/<mã ngôn ngữ>.json`: lời thoại; thiếu ngôn ngữ nào thì dùng tiếng Anh.
 * - `voice/<mã ngôn ngữ>/<tên lời thoại>-<số thứ tự từ 1>.mp3`: giọng thu sẵn, không bắt buộc.
 */
import type { Locale } from '../i18n/locales';

export const LINE_KEYS = [
  'startHelper', 'startRival', 'moved', 'best', 'good', 'inaccuracy', 'mistake', 'blunder', 'missedMate',
  'reply', 'capture', 'check', 'castle', 'promote', 'rivalWin', 'rivalLose', 'helperWin', 'helperLose',
  'draw', 'hint', 'unclear', 'unknown', 'undo',
] as const; // prettier-ignore
export type LineKey = (typeof LINE_KEYS)[number];
export type Lines = Record<LineKey, string[]>;

export interface Voice {
  /** Cao độ và tốc độ cho giọng có sẵn trên máy. */
  pitch: number;
  rate: number;
  /** Máy có nhiều giọng cho một ngôn ngữ thì nhân vật khác số này dùng giọng khác nhau. */
  pick: number;
}
export interface CharacterMeta {
  order: number;
  name: Partial<Record<Locale, string>> & { en: string };
  about: Partial<Record<Locale, string>> & { en: string };
  voice: Voice;
}
/** Dữ liệu một nhân vật đã chọn sẵn ngôn ngữ, đủ dùng trên trình duyệt. */
export interface Character {
  id: string;
  name: string;
  about: string;
  voice: Voice;
  lines: Lines;
  /** Ngôn ngữ thật của lời thoại (có thể là `en` khi chưa dịch). */
  lang: string;
  recorded: Record<string, string>;
}

const metas = import.meta.glob<CharacterMeta>('./*/character.json', { eager: true, import: 'default' });
const arts = import.meta.glob<string>('./*/art.svg', { eager: true, query: '?raw', import: 'default' });
const lines = import.meta.glob<Lines>('./*/lines/*.json', { eager: true, import: 'default' });
const voices = import.meta.glob<string>('./*/voice/*/*.mp3', { eager: true, query: '?url', import: 'default' });

export const CHARACTER_IDS = Object.entries(metas)
  .sort(([, a], [, b]) => a.order - b.order)
  .map(([path]) => path.split('/')[1]);

export const characterArt = (id: string): string => arts[`./${id}/art.svg`];

export function getCharacter(id: string, locale: Locale): Character {
  const meta = metas[`./${id}/character.json`];
  const own = lines[`./${id}/lines/${locale}.json`];
  const lang = own ? locale : 'en';
  const prefix = `./${id}/voice/${lang}/`;
  return {
    id,
    name: meta.name[locale] ?? meta.name.en,
    about: meta.about[locale] ?? meta.about.en,
    voice: meta.voice,
    lines: own ?? lines[`./${id}/lines/en.json`],
    lang,
    recorded: Object.fromEntries(
      Object.entries(voices)
        .filter(([path]) => path.startsWith(prefix))
        .map(([path, url]) => [path.slice(prefix.length, -4), url]),
    ),
  };
}
