/**
 * Hiểu câu lệnh gõ hoặc nói (T12, AC-21): "d4", "Mã f3", "knight takes f3", "nhập thành", "đi lại".
 * Câu khớp nhiều nước hoặc không khớp nước nào thì trả về để nhân vật hỏi lại, không tự đi.
 */
import type { Move } from './game';

export type Command =
  | { type: 'move'; move: Move }
  | { type: 'undo' | 'hint' | 'new' | 'flip' }
  | { type: 'ambiguous'; moves: Move[] }
  | { type: 'unknown' };

type Letter = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

/** Bỏ dấu tiếng Việt để nhận cả khi gõ không dấu và khi máy nghe sai dấu. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?;:"“”'’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ACTIONS: [RegExp, 'undo' | 'hint' | 'new' | 'flip'][] = [
  [/^(undo|take ?back|go back|di lai|quay lai|lui lai)$/, 'undo'],
  [/^(hint|help|help me|goi y|giup|giup toi|giup minh)$/, 'hint'],
  [/^(new|new game|restart|van moi|choi lai)$/, 'new'],
  [/^(flip|flip board|xoay|xoay ban|lat ban)$/, 'flip'],
];

const PIECES: [RegExp, Letter][] = [
  [/\b(king|vua)\b/, 'k'],
  [/\b(queen|hau)\b/, 'q'],
  [/\b(rook|castle|xe)\b/, 'r'],
  [/\b(bishop|tuong)\b/, 'b'],
  [/\b(knight|night|horse|ma|ngua)\b/, 'n'],
  [/\b(pawn|tot|chot)\b/, 'p'],
];

const NUMBERS: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8',
  mot: '1', hai: '2', ba: '3', bon: '4', tu: '4', nam: '5', sau: '6', bay: '7', tam: '8',
}; // prettier-ignore

export function parseCommand(input: string, legal: readonly Move[]): Command {
  const raw = input.trim();
  const text = normalize(raw);
  if (!text) return { type: 'unknown' };
  for (const [re, type] of ACTIONS) if (re.test(text)) return { type };

  // Ký hiệu chuẩn: Nf3, exd5, O-O, e8=Q. Phân biệt hoa thường vì "b" là cột, "B" là tượng.
  const strip = (s: string) => s.replace(/[+#=x\s]/g, '').replace(/0/g, 'O');
  const exact = legal.filter((m) => strip(m.san) === strip(raw));
  if (exact.length === 1) return { type: 'move', move: exact[0] };

  if (/\b(castles?|castling|nhap thanh)\b/.test(text) || /^[o0]-?[o0](-?[o0])?$/.test(text)) {
    const long = /\b(long|queenside|queen side|xa|dai)\b/.test(text) || /^[o0]-?[o0]-?[o0]$/.test(text);
    const short = /\b(short|kingside|king side|gan|ngan)\b/.test(text) || /^[o0]-?[o0]$/.test(text);
    const castles = legal.filter((m) => m.isKingsideCastle() || m.isQueensideCastle());
    return choose(castles.filter((m) => (long ? m.isQueensideCastle() : short ? m.isKingsideCastle() : true)));
  }

  // "f ba" → "f3", "knight f three" → "knight f3".
  const words = text.replace(/\b([a-h])[ -]?(\w+)\b/g, (whole, file: string, w: string) => {
    const digit = NUMBERS[w] ?? (/^[1-8]$/.test(w) ? w : '');
    return digit ? `${file}${digit}` : whole;
  });
  const squares = words.match(/[a-h][1-8]/g) ?? [];
  if (squares.length === 0) return { type: 'unknown' };

  const to = squares[squares.length - 1];
  const from = squares.length > 1 ? squares[0] : null;
  const [beforePromotion, promotionText] = words.split(/\b(?:promotes?(?: to)?|phong(?: cap)?(?: thanh)?)\b|=/);
  const piece = PIECES.find(([re]) => re.test(beforePromotion))?.[1] ?? null;
  const promotion =
    PIECES.find(([re]) => re.test(promotionText ?? ''))?.[1] ?? /[a-h][18]=?([qrbn])\b/.exec(words)?.[1] ?? null;

  let found = legal.filter((m) => m.to === to && (!from || m.from === from));
  if (piece) found = found.filter((m) => m.piece === piece);
  // Chỉ nói tên ô ("d4") là nước tốt, như ký hiệu chuẩn; không có nước tốt thì xét mọi quân.
  else if (!from && found.some((m) => m.piece === 'p')) found = found.filter((m) => m.piece === 'p');
  if (found.some((m) => m.promotion)) found = found.filter((m) => m.promotion === (promotion ?? 'q'));
  return choose(found);
}

function choose(moves: Move[]): Command {
  if (moves.length === 1) return { type: 'move', move: moves[0] };
  return moves.length ? { type: 'ambiguous', moves } : { type: 'unknown' };
}
