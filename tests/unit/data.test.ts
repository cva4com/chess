import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/ui/en.json';
import { CHARACTER_IDS, characterArt, getCharacter, LINE_KEYS } from '../../src/characters';
import { THEMES, themeNameKey } from '../../src/board/theme';
import { PIECE_SETS } from '../../src/board/sprites';
import { ACTIVE_LOCALES } from '../../src/i18n';
import { UciEngine, parseInfo, type EnginePort } from '../../src/engine/uci';
import { Clock, formatClock } from '../../src/play/clock';
import { glides } from '../../src/board/state';
import { Game } from '../../src/game/game';
import { sentence, spokenMove } from '../../src/voice/spoken';

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('chuỗi giao diện', () => {
  it.each(readdirSync('src/i18n/ui'))('%s đủ khoá và đúng chỗ trống', (file) => {
    const dict = JSON.parse(readFileSync(`src/i18n/ui/${file}`, 'utf8')) as Record<string, string>;
    expect(Object.keys(dict).sort()).toEqual(Object.keys(en).sort());
    for (const [k, v] of Object.entries(en)) expect(holes(dict[k]), k).toEqual(holes(v));
  });
});

describe('nhân vật (AC-18, AC-47)', () => {
  it('có từ 3 nhân vật', () => expect(CHARACTER_IDS.length).toBeGreaterThanOrEqual(3));
  it.each(CHARACTER_IDS)('%s đủ lời thoại, hình và cử động', (id) => {
    for (const { code } of ACTIVE_LOCALES) {
      const c = getCharacter(id, code);
      expect(Object.keys(c.lines).sort()).toEqual([...LINE_KEYS].sort());
      for (const key of LINE_KEYS) {
        expect(c.lines[key].length, `${code} ${key}`).toBeGreaterThan(0);
        const need =
          key === 'unclear' ? ['options'] : ['moved', 'best', 'reply', 'check', 'hint'].includes(key) ? ['move'] : null;
        if (need) for (const line of c.lines[key]) expect(holes(line), line).toEqual(need);
      }
    }
    for (const part of ['a-head', 'a-eyes', 'a-smile', 'a-frown', 'a-talk']) expect(characterArt(id)).toContain(part);
  });
});

describe('mẫu bàn cờ (AC-14)', () => {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  it('có từ 10 mẫu', () => expect(THEMES.length).toBeGreaterThanOrEqual(10));
  it.each(THEMES.map((t) => [t.id, t] as const))('%s có tên, bộ quân, quân nhìn rõ trên mọi ô', (id, t) => {
    expect(en).toHaveProperty([themeNameKey(id)]);
    expect(PIECE_SETS).toHaveProperty(t.pieces.set);
    for (const s of Object.values(t.square)) {
      // Thân quân hoặc viền phải tách khỏi màu ô.
      expect(Math.max(contrast(t.pieces.white, s), contrast(t.pieces.whiteLine, s))).toBeGreaterThan(3);
      expect(Math.max(contrast(t.pieces.black, s), contrast(t.pieces.blackLine, s))).toBeGreaterThan(3);
    }
    expect(contrast(t.pieces.white, t.pieces.black)).toBeGreaterThan(3);
  });
});

describe('engine UCI', () => {
  class FakePort implements EnginePort {
    sent: string[] = [];
    onmessage: EnginePort['onmessage'] = null;
    onerror: EnginePort['onerror'] = null;
    terminate() {}
    postMessage(line: string) {
      this.sent.push(line);
      if (line === 'uci') queueMicrotask(() => this.emit('uciok'));
      if (line === 'stop') this.emit('bestmove a2a3');
    }
    emit(line: string) {
      this.onmessage?.({ data: line });
    }
  }
  const tick = () => new Promise((r) => setTimeout(r));

  it('đọc điểm, bỏ điểm cận', () => {
    expect(parseInfo('info depth 9 score cp -34 nodes 1 pv e2e4')).toEqual({ cp: -34, mate: null });
    expect(parseInfo('info depth 9 score mate 3 pv e2e4')).toEqual({ cp: 9997, mate: 3 });
    expect(parseInfo('info depth 9 score cp 90 lowerbound nodes 1')).toBeNull();
  });
  it('lượt mới dừng lượt cũ, kết quả cũ bị bỏ', async () => {
    const port = new FakePort();
    const engine = new UciEngine(port);
    const first = engine.search({ fen: 'A', movetime: 9 });
    await tick();
    const second = engine.search({ fen: 'B', movetime: 9, skill: 3 });
    await tick();
    port.emit('info depth 1 score cp 12 pv e2e4');
    port.emit('bestmove e2e4 ponder e7e5');
    expect(await first).toBeNull();
    expect(await second).toEqual({ best: 'e2e4', score: { cp: 12, mate: null } });
    expect(port.sent).toContain('setoption name Skill Level value 3');
  });
});

describe('đồng hồ', () => {
  it('trừ đúng giờ, cộng giây, không xuống dưới 0', () => {
    let now = 0;
    const c = new Clock(60_000, 2000, () => now);
    c.press('w'); // Trắng đi nước đầu, chưa bị trừ giờ
    now = 10_000;
    expect(c.remaining('b')).toBe(50_000);
    c.press('b');
    expect(c.save()).toEqual({ w: 60_000, b: 52_000 });
    now = 99_000;
    expect(c.remaining('w')).toBe(0);
    expect([formatClock(65_000), formatClock(9_340)]).toEqual(['1:05', '0:09.3']);
  });
});

describe('chuyển động và lời nói', () => {
  it('nhập thành trượt cả vua và xe', () => {
    const g = Game.fromFen('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
    const before = g.fen;
    g.move('O-O');
    expect(glides(before, g.fen)).toEqual(
      expect.arrayContaining([
        { from: 'e1', to: 'g1' },
        { from: 'h1', to: 'f1' },
      ]),
    );
  });
  it('đọc nước đi thành lời', () => {
    const t = (k: keyof typeof en) => en[k];
    const say = (fen: string, san: string) => spokenMove(Game.fromFen(fen).move(san)!, t);
    expect(say('4k3/8/8/8/8/8/P7/4K1N1 w - - 0 1', 'Nf3')).toBe('knight f3');
    expect(say('3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1', 'cxd8=Q+')).toBe('pawn takes d8, promotes to queen, check');
    expect(sentence('{move}. Ok', { move: 'e4' })).toBe('e4. Ok');
    expect(sentence('{move}. Ok', { move: 'knight f3' })).toBe('Knight f3. Ok');
  });
});
