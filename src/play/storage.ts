/** Lưu ván đang chơi và lựa chọn trên máy (AC-6). Dữ liệu hỏng hoặc bị chặn thì coi như chưa có. */
import type { Color, SavedGame } from '../game/game';
import type { View } from '../board/theme';

export interface Prefs {
  view: View;
  theme: string;
  helper: string;
  rival: string;
  voice: boolean;
}
export interface Match {
  opponent: 'engine' | 'friend';
  /** Màu quân của người chơi khi đấu với máy. */
  color: Color;
  level: number;
  minutes: number;
  increment: number;
}
export interface SavedMatch {
  match: Match;
  game: SavedGame;
  clock: Record<Color, number> | null;
}

export const DEFAULT_PREFS: Prefs = { view: '25d', theme: 'arena', helper: 'robot', rival: 'cat', voice: true };
export const DEFAULT_MATCH: Match = { opponent: 'engine', color: 'w', level: 3, minutes: 0, increment: 0 };

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(`chess-a4:${key}`) ?? 'null') as T | null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(`chess-a4:${key}`, JSON.stringify(value));
  } catch {
    // localStorage bị chặn hoặc đầy: vẫn chơi được, chỉ không nhớ.
  }
}

export const loadPrefs = (): Prefs => ({ ...DEFAULT_PREFS, ...read<Partial<Prefs>>('prefs') });
export const savePrefs = (p: Prefs) => write('prefs', p);
export const loadMatch = () => read<SavedMatch>('game');
export const saveMatch = (m: SavedMatch) => write('game', m);
