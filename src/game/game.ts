/**
 * Ván cờ (T5): bọc chess.js, thêm đi lại, xem lại từng nước và lý do kết thúc.
 * Mọi phần khác (bàn cờ, engine, nhân vật) chỉ biết lớp này, không gọi chess.js trực tiếp.
 */
import { Chess, type Move, type Square } from 'chess.js';

export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type { Move, Square };

export type EndReason = 'checkmate' | 'stalemate' | 'repetition' | 'fifty' | 'material' | 'time' | 'timeDraw';

export interface Ending {
  reason: EndReason;
  winner: Color | null;
}

export interface SavedGame {
  pgn: string;
  ending?: Ending;
}

export const FILES = 'abcdefgh';
export const SQUARES: readonly Square[] = Array.from(
  { length: 64 },
  (_, i) => `${FILES[i % 8]}${8 - Math.floor(i / 8)}` as Square,
);

export class Game {
  private chess = new Chess();
  /** Kết thúc ngoài luật bàn cờ (hết giờ). */
  private forced: Ending | null = null;

  get turn(): Color {
    return this.chess.turn();
  }
  get fen(): string {
    return this.chess.fen();
  }
  get history(): Move[] {
    return this.chess.history({ verbose: true });
  }
  get inCheck(): boolean {
    return this.chess.inCheck();
  }

  pieceAt(square: Square) {
    return this.chess.get(square);
  }

  targets(square: Square): Move[] {
    return this.ending ? [] : this.chess.moves({ square, verbose: true });
  }

  legalMoves(): Move[] {
    return this.ending ? [] : this.chess.moves({ verbose: true });
  }

  /** Trả về nước đã đi, hoặc null nếu không hợp lệ. */
  move(input: string | { from: string; to: string; promotion?: string }): Move | null {
    if (this.ending) return null;
    try {
      return this.chess.move(input);
    } catch {
      return null;
    }
  }

  /** Nước dạng UCI của engine: `e2e4`, `e7e8q`. */
  moveUci(uci: string): Move | null {
    return this.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  }

  undo(plies = 1): number {
    let done = 0;
    this.forced = null;
    while (done < plies && this.chess.undo()) done++;
    return done;
  }

  get ending(): Ending | null {
    if (this.forced) return this.forced;
    const c = this.chess;
    if (c.isCheckmate()) return { reason: 'checkmate', winner: c.turn() === 'w' ? 'b' : 'w' };
    if (c.isStalemate()) return { reason: 'stalemate', winner: null };
    if (c.isInsufficientMaterial()) return { reason: 'material', winner: null };
    if (c.isThreefoldRepetition()) return { reason: 'repetition', winner: null };
    if (c.isDrawByFiftyMoves()) return { reason: 'fifty', winner: null };
    return null;
  }

  /** Hết giờ: bên kia chỉ còn vua thì hoà. */
  flag(loser: Color): Ending {
    const winner: Color = loser === 'w' ? 'b' : 'w';
    const army = this.chess.board().flatMap((row) => row.filter((p) => p?.color === winner));
    this.forced = army.length > 1 ? { reason: 'time', winner } : { reason: 'timeDraw', winner: null };
    return this.forced;
  }

  /** FEN sau `ply` nước, để xem lại ván. */
  fenAt(ply: number): string {
    const h = this.history;
    if (ply >= h.length) return this.fen;
    return h[ply].before;
  }

  pgn(headers: Record<string, string> = {}): string {
    for (const [k, v] of Object.entries(headers)) this.chess.setHeader(k, v);
    return this.chess.pgn();
  }

  save(): SavedGame {
    return { pgn: this.chess.pgn(), ...(this.forced ? { ending: this.forced } : {}) };
  }

  static load(saved: SavedGame): Game {
    const g = new Game();
    if (saved.pgn) g.chess.loadPgn(saved.pgn);
    g.forced = saved.ending ?? null;
    return g;
  }

  static fromFen(fen: string): Game {
    const g = new Game();
    g.chess.load(fen);
    return g;
  }
}

/** Đọc phần quân cờ của FEN thành ô → mã quân (`wp`, `bk`...). */
export function parsePlacement(fen: string): Map<Square, string> {
  const out = new Map<Square, string>();
  let i = 0;
  for (const ch of fen.split(' ')[0]) {
    if (ch === '/') continue;
    if (/\d/.test(ch)) i += Number(ch);
    else out.set(SQUARES[i++], (ch < 'a' ? 'w' : 'b') + ch.toLowerCase());
  }
  return out;
}
