import { describe, expect, it } from 'vitest';
import { Game, parsePlacement } from '../../src/game/game';
import { parseCommand } from '../../src/game/command';
import { judge } from '../../src/engine/judge';
import { LOCALES } from '../../src/i18n/locales';
import { matchBrowserLanguage } from '../../src/i18n/detect';

const play = (...sans: string[]) => {
  const g = new Game();
  for (const s of sans) if (!g.move(s)) throw new Error(`illegal in test: ${s}`);
  return g;
};
const perft = (g: Game, depth: number): number =>
  depth === 0 ? 1 : g.legalMoves().reduce((n, m) => (g.move(m), (n += perft(g, depth - 1)), g.undo(), n), 0);

describe('Game', () => {
  it('sinh đúng số nước đi (perft)', () => {
    expect(perft(new Game(), 3)).toBe(8902);
    expect(perft(Game.fromFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'), 2)).toBe(2039);
  }, 30_000);

  it('từ chối nước sai luật và giữ nguyên ván', () => {
    const g = new Game();
    expect(g.move('e5')).toBeNull();
    expect(g.moveUci('e2e5')).toBeNull();
    expect(g.history).toHaveLength(0);
  });

  it('nhận ra các kiểu kết thúc', () => {
    expect(play('f3', 'e5', 'g4', 'Qh4').ending).toEqual({ reason: 'checkmate', winner: 'b' });
    expect(Game.fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').ending?.reason).toBe('stalemate');
    expect(Game.fromFen('7k/8/6K1/8/8/8/8/8 w - - 0 1').ending?.reason).toBe('material');
    expect(play('Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8').ending?.reason).toBe('repetition');
  });

  it('hết giờ: bên kia chỉ còn vua thì hoà', () => {
    expect(new Game().flag('w')).toEqual({ reason: 'time', winner: 'b' });
    expect(Game.fromFen('7k/8/6K1/8/8/8/7R/8 w - - 0 1').flag('w')).toEqual({ reason: 'timeDraw', winner: null });
  });

  it('lưu và mở lại đúng ván, đi lại được', () => {
    const g = Game.load(play('e4', 'e5', 'Nf3').save());
    expect(g.history.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3']);
    expect(g.undo(2)).toBe(2);
    expect(g.turn).toBe('b');
    expect(parsePlacement(g.fenAt(0)).get('e2')).toBe('wp');
  });
});

describe('parseCommand', () => {
  const say = (text: string, g = new Game()) => {
    const c = parseCommand(text, g.legalMoves());
    return c.type === 'move' ? c.move.san : c.type;
  };
  it.each([
    ['d4', 'd4'],
    ['Nf3', 'Nf3'],
    ['knight f3', 'Nf3'],
    ['Knight to f three', 'Nf3'],
    ['Mã f3', 'Nf3'],
    ['mã f ba', 'Nf3'],
    ['tốt e4', 'e4'],
    ['e2 e4', 'e4'],
    ['đi lại', 'undo'],
    ['gợi ý', 'hint'],
    ['ván mới', 'new'],
    ['e5', 'unknown'],
    ['hôm nay trời đẹp', 'unknown'],
  ])('%s → %s', (text, want) => expect(say(text)).toBe(want));

  it('hỏi lại khi hai quân cùng đi được', () => {
    expect(say('knight d2', play('d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'Bf5'))).toBe('ambiguous');
  });
  it('phân biệt tượng B và cột b', () => {
    const g = Game.fromFen('4k3/8/8/2p5/1P6/8/1B6/4K3 w - - 0 1');
    expect(say('bxc5', g)).toBe('bxc5');
    expect(say('Bc3', g)).toBe('Bc3');
  });
  it('nhập thành và phong cấp', () => {
    const c = Game.fromFen('4k3/P7/8/8/8/8/8/R3K2R w KQ - 0 1');
    expect(say('castle', c)).toBe('ambiguous');
    expect(say('nhập thành gần', c)).toBe('O-O');
    expect(say('0-0-0', c)).toBe('O-O-O');
    expect(say('a8', c)).toBe('a8=Q+');
    expect(say('a8 promote to knight', c)).toBe('a8=N');
    expect(say('a8 phong mã', c)).toBe('a8=N');
  });
});

describe('judge', () => {
  const s = (cp: number, mate: number | null = null) => ({ cp, mate });
  it('phân loại theo cơ hội thắng mất đi', () => {
    expect(judge(s(30), s(30), true)).toBe('best');
    expect(judge(s(30), s(-20), false)).toBe('good');
    expect(judge(s(30), s(-120), false)).toBe('mistake');
    expect(judge(s(30), s(-400), false)).toBe('blunder');
    expect(judge(s(1200), s(900), false)).not.toBe('blunder');
    expect(judge(s(9999, 1), s(500), false)).toBe('missedMate');
  });
});

describe('ngôn ngữ', () => {
  it('đủ 26 và chọn đúng theo trình duyệt', () => {
    expect(new Set(LOCALES.map((l) => l.code)).size).toBe(26);
    expect(matchBrowserLanguage(['zh-HK'])).toBe('zh-tw');
    expect(matchBrowserLanguage(['xx', 'fa-IR'])).toBe('fa');
  });
});
