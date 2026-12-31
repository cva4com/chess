import { parsePlacement, SQUARES, type Square } from '../game/game';

/** Những gì mọi bàn cờ (2D, 2.5D, 3D) cần để vẽ. */
export interface BoardState {
  fen: string;
  flipped: boolean;
  selected: Square | null;
  targets: ReadonlySet<Square>;
  last: { from: Square; to: Square } | null;
  check: Square | null;
  hint: { from: Square; to: Square } | null;
}

export const EMPTY_STATE: BoardState = {
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  flipped: false,
  selected: null,
  targets: new Set(),
  last: null,
  check: null,
  hint: null,
};

export interface Glide {
  from: Square;
  to: Square;
}

/** So hai thế cờ, tìm quân nào trượt từ đâu tới đâu để vẽ chuyển động (kể cả nhập thành và đi lại). */
export function glides(before: string, after: string): Glide[] {
  const a = parsePlacement(before);
  const b = parsePlacement(after);
  const left = SQUARES.filter((s) => a.has(s) && a.get(s) !== b.get(s));
  const arrived = SQUARES.filter((s) => b.has(s) && a.get(s) !== b.get(s));
  // Khác nhau quá nhiều là nhảy sang ván khác hoặc tua xa: không vẽ chuyển động.
  if (arrived.length > 2) return [];
  return arrived.flatMap((to) => {
    const code = b.get(to)!;
    const from =
      left.find((s) => a.get(s) === code) ??
      left.find((s) => a.get(s)![0] === code[0] && (a.get(s)![1] === 'p' || code[1] === 'p'));
    return from ? [{ from, to }] : [];
  });
}
