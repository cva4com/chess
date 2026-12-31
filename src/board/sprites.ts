/**
 * Hình quân cờ 2D, tự vẽ, khung 45 × 45 (T6). Lớp `e` là chi tiết tô màu viền, `ln` là nét không tô.
 * Thêm bộ quân: thêm một mục vào PIECE_SETS rồi ghi tên bộ đó trong `theme.json`.
 */
import type { PieceType } from '../game/game';

export const PIECE_SETS: Record<string, Record<PieceType, string>> = {
  classic: {
    p: '<circle cx="22.5" cy="14" r="6"/><path d="M17 20h11l-2 3c1 6 3 8 6 11H13c3-3 5-5 6-11zM11 34h23v5H11z"/>',
    r: '<path d="M12 8h5v4h3V8h5v4h3V8h5v9l-4 3v11l3 3H13l3-3V20l-4-3zM10 34h25v5H10z"/>',
    n: '<path d="M14 34c0-9 9-11 9-17-3 3-7 4-10 6l-4-4c2-5 6-9 10-11l1-4 4 3c8 1 11 10 10 27zM10 34h26v5H10z"/><circle class="e" cx="19" cy="14.5" r="1.4"/>',
    b: '<circle cx="22.5" cy="7" r="2.5"/><path d="M22.5 9c6 4 9 9 8 14-1 3-3 4-4 5l2 6h-12l2-6c-1-1-3-2-4-5-1-5 2-10 8-14zM11 34h23v5H11z"/><path class="ln" d="M22.5 15v9M18.5 19h8"/>',
    q: '<path d="M8 13l6 9 2-13 6.500 12L29 9l2 13 6-9-4 21H12zM10 34h25v5H10z"/><circle cx="8" cy="11" r="2.2"/><circle cx="16" cy="7.500" r="2.2"/><circle cx="29" cy="7.500" r="2.2"/><circle cx="37" cy="11" r="2.2"/>',
    k: '<path d="M21 4h3v3h3v3h-3v4h-3v-4h-3V7h3zM22.500 14c4 0 5 3 5 5 5-3 11 0 9 6-1 4-4 6-5 9h-18c-1-3-4-5-5-9-2-6 4-9 9-6 0-2 1-5 5-5zM11 34h23v5H11z"/>',
  },
  /** Hình khối thuần: lập phương, cầu, nón, kim tự tháp. */
  shapes: {
    p: '<path d="M17 31h11l3 8H14z"/><circle cx="22.5" cy="23" r="10"/>',
    r: '<path d="M8 17l5-5h24v22l-5 5H8z"/><path class="ln" d="M8 17h24v22M32 17l5-5"/>',
    n: '<path d="M14 39c4-6 2-9 0-13-3-9 2-18 11-18 8 0 11 7 10 14-1 6-1 11 1 17z"/><circle class="ln" cx="22" cy="19" r="6.500"/><circle class="e" cx="22" cy="19" r="2.500"/>',
    b: '<path d="M16 6h13l-3 3c-1 6 0 9 3 13 5 7 4 17-2 17h-9c-6 0-7-10-2-17 3-4 4-7 3-13z"/>',
    q: '<path d="M22.500 3l9.500 32c1 5-20 5-19 0z"/>',
    k: '<path d="M21 3L8 36l17 4 12-6z"/><path class="ln" d="M21 3l4 37"/>',
  },
  /** Vườn kẹo: xương rồng, đuôi cong, búp ô, đài hoa. */
  garden: {
    p: '<path d="M17 28l-5 11h21l-5-11z"/><circle cx="22.5" cy="24" r="8.500"/><circle cx="22.5" cy="11" r="5"/><circle class="e" cx="22.500" cy="11" r="1.800"/><path class="ln" d="M15 21.500h15M15 26.500h15"/>',
    r: '<path d="M16 36V22h-3c-4 0-5-2-5-5v-4c0-4 5-4 5 0v3h3V9c0-7 13-7 13 0v3h3V9c0-4 5-4 5 0v4c0 3-1 5-5 5h-3v18zM11 35h23v5H11z"/><path class="ln" d="M21 12v3M25 19v3M20 26v3"/>',
    n: '<path d="M11 39l2-12c-2-8 4-11 10-10 2 0 4-1 4-4 0-4-5-4-6 0-1 3-5 2-4-2C19 2 34 3 34 14c0 5-2 7-2 11l2 14h-5l-3-9h-6l-4 9z"/><circle class="e" cx="17" cy="23" r="1.500"/>',
    b: '<circle cx="22.500" cy="5" r="2.200"/><path d="M22.500 7c7 7 8 16 3 24h-6c-5-8-4-17 3-24zM14 31h17c3 0 4 8 0 8H14c-4 0-3-8 0-8z"/><path class="ln" d="M22.500 9v20M19 14c-1 6-1 10 1 15M26 14c1 6 1 10-1 15"/>',
    q: '<circle cx="22.500" cy="5" r="2.800"/><path d="M9 9h27c0 4-9 5-10 9-1 5 0 8 4 13H15c4-5 5-8 4-13-1-4-10-5-10-9zM12 31h21c3 0 3 8 0 8H12c-3 0-3-8 0-8z"/>',
    k: '<path d="M21 1h3v2.500h2.500v3H24V9h-3V6.500h-2.500v-3H21zM9 9h27c0 4-9 5-10 9-1 5 0 8 4 13H15c4-5 5-8 4-13-1-4-10-5-10-9zM12 31h21c3 0 3 8 0 8H12c-3 0-3-8 0-8z"/><path class="ln" d="M12 35h21M19 20h7M18 25h9"/>',
  },
};

/** Một quân dạng SVG; `code` là `wp`, `bk`... */
export function pieceSvg(set: string, code: string): string {
  const art = (PIECE_SETS[set] ?? PIECE_SETS.classic)[code[1] as PieceType];
  return `<svg class="piece ${code[0]}" viewBox="0 0 45 45" aria-hidden="true">${art}</svg>`;
}
