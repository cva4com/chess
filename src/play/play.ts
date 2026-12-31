/**
 * Điều khiển trang Chơi cờ (T10): nối ván cờ, bàn cờ, engine và nhân vật.
 * Trang HTML nằm ở `src/components/Play.astro`; ở đây chỉ gắn hành vi.
 */
import { Board2D } from '../board/board2d';
import type { Board3D } from '../board/board3d';
import { playMove } from '../board/sound';
import type { BoardState } from '../board/state';
import { applyScene, getTheme, type View } from '../board/theme';
import { hasWebGL } from '../board/webgl';
import type { Character, LineKey } from '../characters';
import { flip, judge, winChance, type Verdict } from '../engine/judge';
import { LEVELS } from '../engine/levels';
import { UciEngine, type EnginePort, type Score } from '../engine/uci';
import { parseCommand } from '../game/command';
import { Game, SQUARES, type Color, type Move, type Square } from '../game/game';
import type { UiKey } from '../i18n';
import { canListen, listen } from '../voice/listen';
import { Speaker } from '../voice/speaker';
import { sentence, spokenMove } from '../voice/spoken';
import { Clock, formatClock } from './clock';
import { DEFAULT_MATCH, loadMatch, loadPrefs, saveMatch, savePrefs, type Match } from './storage';

export interface PageData {
  ui: Record<UiKey, string>;
  lang: string;
  engineUrl: string;
  /** Mã ngôn ngữ → mã BCP 47 để chọn giọng đọc. */
  langs: Record<string, string>;
  characters: Character[];
}

type Role = 'helper' | 'rival';
type Mood = 'idle' | 'happy' | 'sad' | 'think';

/** Phân tích thế cờ: đủ sâu để chấm nước đi mà không bắt người chơi chờ lâu. */
const ANALYSIS = { movetime: 350, depth: 14 };
const ENGINE_PAUSE = 450;
const COMMENT_PAUSE = 1500;

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function startPlay(data: PageData) {
  const t = (key: UiKey, vars: Record<string, string | number> = {}) =>
    data.ui[key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

  const prefs = loadPrefs();
  if (!data.characters.some((c) => c.id === prefs.helper)) prefs.helper = data.characters[0].id;
  if (!data.characters.some((c) => c.id === prefs.rival)) prefs.rival = data.characters[0].id;
  let theme = getTheme(prefs.theme);
  let match: Match = DEFAULT_MATCH;
  let game = new Game();
  let clock: Clock | null = null;
  let selected: Square | null = null;
  let hint: { from: Square; to: Square } | null = null;
  /** Nước đang xem lại; null là thế cờ hiện tại. */
  let viewing: number | null = null;
  let thinking = false;
  let score: Score = { cp: 0, mate: null }; // nhìn từ Trắng
  let analysis: { ply: number; best: string | null; score: Score } | null = null;
  /** Tăng mỗi khi ván đổi hướng (ván mới, đi lại) để bỏ kết quả engine đã cũ. */
  let epoch = 0;

  // ---------- Bàn cờ ----------
  const stage = $('#stage');
  const board = new Board2D($('#board'), {
    onPick: pick,
    onDrop: (from, to) => {
      selected = null;
      tryMove(from, to);
    },
    canDrag: (s) => canPlay() && game.pieceAt(s)?.color === game.turn,
    onCursor: (s) => board3d?.setCursor(s),
    label: (square, code) => {
      if (!code) return `${square}, ${t('square.empty')}`;
      return `${square}, ${t(code[0] === 'w' ? 'white' : 'black')} ${t(`piece.${code[1]}` as UiKey)}`;
    },
  });
  let board3d: Board3D | null = null;

  const human = (c: Color) => match.opponent === 'friend' || c === match.color;
  const canPlay = () => viewing === null && !game.ending && human(game.turn);
  const flippedBy = () => match.opponent === 'engine' && match.color === 'b';
  let flipped = false;

  function state(): BoardState {
    const history = game.history;
    const ply = viewing ?? history.length;
    const fen = game.fenAt(ply);
    const lastMove = history[ply - 1];
    const king =
      viewing === null && game.inCheck
        ? (SQUARES.find((q) => game.pieceAt(q)?.type === 'k' && game.pieceAt(q)?.color === game.turn) ?? null)
        : null;
    return {
      fen,
      flipped,
      selected,
      targets: new Set(selected ? game.targets(selected).map((m) => m.to) : []),
      last: lastMove ? { from: lastMove.from, to: lastMove.to } : null,
      check: king,
      hint: viewing === null ? hint : null,
    };
  }

  function draw(animate = true) {
    const s = state();
    board.render(s, animate && !board3d);
    board3d?.render(s, animate);
    drawStatus();
    drawMoves();
  }

  async function setView(view: View) {
    if (view === '3d' && !hasWebGL()) {
      say('helper', t('board.no3d'));
      view = '2d';
    }
    prefs.view = view;
    savePrefs(prefs);
    if (view === '3d' && !board3d) {
      stage.dataset.loading = '';
      try {
        const { Board3D } = await import('../board/board3d');
        // Người xem có thể đã đổi ý trong lúc tải.
        if (prefs.view === '3d' && !board3d) {
          board3d = new Board3D($('#board3d'), pick);
          board3d.setTheme(theme);
        }
      } catch {
        prefs.view = '2d';
        say('helper', t('board.no3d'));
      }
      delete stage.dataset.loading;
    }
    if (prefs.view !== '3d' && board3d) {
      board3d.dispose();
      board3d = null;
    }
    stage.dataset.view = prefs.view;
    draw(false);
  }

  function setTheme(id: string) {
    theme = getTheme(id);
    prefs.theme = theme.id;
    savePrefs(prefs);
    applyScene(theme, document.documentElement);
    board.setTheme(theme);
    board3d?.setTheme(theme);
  }

  // ---------- Đi quân ----------
  function pick(square: Square) {
    if (!canPlay()) return;
    const own = game.pieceAt(square)?.color === game.turn;
    if (selected && !own) {
      const from = selected;
      selected = null;
      if (game.targets(from).some((m) => m.to === square)) return void tryMove(from, square);
    } else selected = own && selected !== square ? square : null;
    draw();
  }

  async function tryMove(from: Square, to: Square) {
    const options = game.targets(from).filter((m) => m.to === to);
    if (!options.length) return draw(false);
    const promotion = options[0].promotion ? await askPromotion() : undefined;
    if (options[0].promotion && !promotion) return draw(false);
    playHuman({ from, to, promotion });
  }

  function askPromotion(): Promise<string | undefined> {
    const dialog = $<HTMLDialogElement>('#promoteDialog');
    dialog.dataset.color = game.turn;
    dialog.returnValue = '';
    dialog.showModal();
    return new Promise((resolve) =>
      dialog.addEventListener('close', () => resolve(dialog.returnValue || undefined), { once: true }),
    );
  }

  async function playHuman(input: { from: string; to: string; promotion?: string }) {
    const mover = game.turn;
    const ply = game.history.length;
    const before = analysis?.ply === ply ? analysis : null;
    const move = game.move(input);
    if (!move) return draw(false);
    speaker.stop();
    afterMove(move, mover);
    if (game.ending) return finish();

    if (match.opponent === 'friend') {
      const event = eventOf(move);
      return void sayLine('helper', event === 'reply' ? 'moved' : event, { move: spokenMove(move, t) });
    }
    const mine = ++epoch;
    thinking = true;
    drawStatus();
    // Chấm nước vừa đi trước, rồi mới để đối thủ nghĩ.
    const after = before && (await analyse(mine));
    if (mine !== epoch) return;
    const verdict: Verdict | 'moved' =
      before && after ? judge(before.score, flip(after.score), before.best === move.lan) : 'moved';
    sayLine('helper', verdict, { move: spokenMove(move, t) });
    mood('helper', ({ best: 'happy', good: 'idle', moved: 'idle' }[verdict as string] as Mood) ?? 'sad');
    engineTurn(mine, verdict === 'moved' ? ENGINE_PAUSE : COMMENT_PAUSE);
  }

  async function engineTurn(mine: number, pause: number) {
    thinking = true;
    drawStatus();
    mood('rival', 'think');
    const level = LEVELS[match.level - 1];
    const legal = game.legalMoves();
    const found =
      Math.random() < level.random
        ? wait(pause).then(() => ({ best: legal[Math.floor(Math.random() * legal.length)].lan }))
        : Promise.all([search({ ...level, fen: game.fen }), wait(pause)]).then(([r]) => r);
    let best: string | null | undefined;
    try {
      best = (await found)?.best;
    } catch {
      if (mine === epoch) engineFailed();
      return;
    }
    if (mine !== epoch || !best) return;
    const mover = game.turn;
    const move = game.moveUci(best);
    if (!move) return;
    thinking = false;
    mood('rival', move.captured ? 'happy' : 'idle');
    afterMove(move, mover);
    if (game.ending) return finish();
    sayLine('rival', eventOf(move), { move: spokenMove(move, t) });
    prepare(mine);
  }

  /** Phân tích sẵn trong lúc người chơi nghĩ: để chấm nước, gợi ý và vẽ thanh ưu thế. */
  function prepare(mine: number) {
    analyse(mine).catch(() => {
      if (mine === epoch) engineFailed();
    });
  }

  async function analyse(mine: number) {
    const ply = game.history.length;
    const turn = game.turn;
    const result = await search({ fen: game.fen, ...ANALYSIS });
    if (!result || mine !== epoch || ply !== game.history.length) return null;
    analysis = { ply, ...result };
    score = turn === 'w' ? result.score : flip(result.score);
    drawStatus();
    return analysis;
  }

  function eventOf(move: Move): LineKey {
    if (move.promotion) return 'promote';
    if (/[+#]$/.test(move.san)) return 'check';
    if (move.isKingsideCastle() || move.isQueensideCastle()) return 'castle';
    return move.captured ? 'capture' : 'reply';
  }

  function afterMove(move: Move, mover: Color) {
    selected = null;
    hint = null;
    analysis = null;
    viewing = null;
    clock?.press(mover);
    playMove(theme, /[+#]$/.test(move.san) ? 'check' : move.captured ? 'capture' : 'move');
    persist();
    draw();
  }

  function undo() {
    const n = game.history.length;
    // Đấu với máy thì lùi về đúng lượt của người chơi.
    let plies = 1;
    if (match.opponent === 'engine' && game.turn === match.color) plies = 2;
    if (n < plies) return;
    epoch++;
    thinking = false;
    engine?.stop();
    game.undo(plies);
    [selected, hint, analysis, viewing] = [null, null, null, null];
    clock?.start(game.turn);
    if (!game.history.length) clock?.pause();
    persist();
    draw();
    mood('rival', 'idle');
    mood('helper', 'idle');
    sayLine('helper', 'undo');
    if (match.opponent === 'engine') prepare(epoch);
  }

  async function showHint() {
    if (!canPlay()) return;
    const mine = epoch;
    mood('helper', 'think');
    let found = analysis?.ply === game.history.length ? analysis.best : null;
    try {
      found ??= (await search({ fen: game.fen, ...ANALYSIS }))?.best ?? null;
    } catch {
      return engineFailed();
    }
    const move = found && mine === epoch && game.legalMoves().find((m) => m.lan === found);
    mood('helper', 'idle');
    if (!move) return;
    hint = { from: move.from, to: move.to };
    draw(false);
    sayLine('helper', 'hint', { move: spokenMove(move, t) });
  }

  function finish() {
    const end = game.ending;
    if (!end) return;
    epoch++;
    thinking = false;
    clock?.pause();
    persist();
    draw();
    const winner = end.winner && t(end.winner === 'w' ? 'white' : 'black');
    const resultKey = `result.${end.reason}` as UiKey;
    const result = t(resultKey, { winner: winner ?? '' });
    if (match.opponent === 'friend' || !end.winner) {
      mood('helper', end.winner ? 'happy' : 'idle');
      return sayLine('helper', end.winner ? 'helperWin' : 'draw', {}, result);
    }
    const won = end.winner === match.color;
    mood('helper', won ? 'happy' : 'sad');
    mood('rival', won ? 'sad' : 'happy');
    sayLine('rival', won ? 'rivalLose' : 'rivalWin', {}, result);
  }

  // ---------- Engine ----------
  let engine: UciEngine | null = null;
  function search(options: Parameters<UciEngine['search']>[0]) {
    engine ??= new UciEngine(new Worker(data.engineUrl) as unknown as EnginePort);
    return engine.search(options);
  }
  function engineFailed() {
    engine?.terminate();
    engine = null;
    thinking = false;
    mood('rival', 'idle');
    mood('helper', 'sad');
    drawStatus();
    say('helper', t('engine.error'));
    $('#retry').hidden = false;
  }
  $('#retry').addEventListener('click', () => {
    $('#retry').hidden = true;
    if (match.opponent !== 'engine' || game.ending) return;
    if (human(game.turn)) prepare(epoch);
    else engineTurn(++epoch, ENGINE_PAUSE);
  });

  // ---------- Nhân vật ----------
  const character = (role: Role) => data.characters.find((c) => c.id === prefs[role])!;
  const figure = (role: Role) => $(`[data-figure="${role}"]`);
  const speaker = new Speaker(
    (c) => data.langs[c.lang] ?? 'en',
    (c) =>
      (['helper', 'rival'] as const).forEach((r) => figure(r).toggleAttribute('data-talking', talking === r && !!c)),
  );
  speaker.enabled = prefs.voice;
  let talking: Role = 'helper';
  const recent: string[] = [];

  function mood(role: Role, m: Mood) {
    figure(role).dataset.mood = m;
  }

  function say(role: Role, text: string, clip?: string) {
    talking = role;
    const c = character(role);
    $('#speaker').textContent = c.name;
    $('#line').textContent = text;
    $('#dialog').dataset.role = role;
    speaker.say({ character: c, text, clip });
  }

  /** Chọn một câu theo sự kiện, tránh những câu vừa nói. */
  function sayLine(role: Role, key: LineKey, vars: Record<string, string> = {}, prefix = '') {
    const all = character(role).lines[key];
    const id = (i: number) => `${prefs[role]}/${key}/${i}`;
    const fresh = all.map((_, i) => i).filter((i) => !recent.includes(id(i)));
    const pool = fresh.length ? fresh : all.map((_, i) => i);
    const i = pool[Math.floor(Math.random() * pool.length)];
    recent.push(id(i));
    if (recent.length > 12) recent.shift();
    const text = sentence(all[i], vars);
    say(role, prefix ? `${prefix} ${text}` : text, Object.keys(vars).length || prefix ? undefined : `${key}-${i + 1}`);
  }

  function drawFigures() {
    for (const role of ['helper', 'rival'] as const) {
      const art = $<HTMLTemplateElement>(`#art-${prefs[role]}`);
      $('.art', figure(role)).replaceChildren(art.content.cloneNode(true));
      $('strong', figure(role)).textContent = `${character(role).name}: ${t(role === 'helper' ? 'helper' : 'rival')}`;
    }
  }

  // ---------- Trạng thái ----------
  function drawStatus() {
    const friend = match.opponent === 'friend';
    // Người chơi (hoặc Trắng khi hai người chơi) bên trái, đối thủ bên phải.
    const left: Color = friend ? 'w' : match.color;
    const right: Color = left === 'w' ? 'b' : 'w';
    $('#nameLeft').textContent = friend ? t('white') : t('you');
    $('#nameRight').textContent = friend ? t('black') : character('rival').name;
    const parts = (c: Color, extra: string) => {
      const active = !game.ending && game.turn === c;
      const note = active ? (thinking && !human(c) ? t('thinking') : human(c) ? t('yourTurn') : '') : '';
      return [clock && formatClock(clock.remaining(c)), extra, note].filter(Boolean).join(', ');
    };
    $('#infoLeft').textContent = parts(left, '') || '\u00a0';
    $('#infoRight').textContent = parts(right, friend ? '' : t('level', { n: match.level })) || '\u00a0';
    const end = game.ending;
    const white = end ? (end.winner === 'w' ? 1 : end.winner === 'b' ? 0 : 0.5) : winChance(score.cp);
    const bar = $('#bar');
    bar.hidden = friend;
    bar.setAttribute('aria-label', t('advantage', { n: Math.round(white * 100) }));
    bar.style.setProperty('--share', String(left === 'w' ? white : 1 - white));
    bar.dataset.left = left;
    $<HTMLButtonElement>('#undo').disabled = !game.history.length;
    $<HTMLButtonElement>('#hint').disabled = !canPlay();
  }

  setInterval(() => {
    if (!clock || game.ending) return;
    drawStatus();
    if (clock.remaining(game.turn) > 0) return;
    engine?.stop();
    game.flag(game.turn);
    finish();
  }, 100);

  let movesDrawn = '';
  function drawMoves() {
    const history = game.history;
    const ply = viewing ?? history.length;
    const key = `${history.map((m) => m.san).join(' ')}|${ply}`;
    if (key === movesDrawn) return;
    movesDrawn = key;
    const list = $('#moveList');
    list.replaceChildren(
      ...history.map((m, i) => {
        const li = document.createElement('li');
        if (i % 2 === 0) li.dataset.n = `${i / 2 + 1}.`;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = m.san;
        b.dataset.ply = String(i + 1);
        if (i + 1 === ply) b.setAttribute('aria-current', 'true');
        li.append(b);
        return li;
      }),
    );
    $('#movesEmpty').hidden = history.length > 0;
    const current = list.querySelector<HTMLElement>('[aria-current]');
    if (current) list.scrollTop = current.offsetTop - list.clientHeight / 2;
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-goto]')) {
      const back = b.dataset.goto === 'first' || b.dataset.goto === 'prev';
      b.disabled = back ? ply === 0 : ply === history.length;
    }
  }

  function goTo(ply: number) {
    const n = game.history.length;
    const next = Math.max(0, Math.min(n, ply));
    viewing = next === n ? null : next;
    selected = null;
    draw();
  }

  // ---------- Ván ----------
  function persist() {
    saveMatch({ match, game: game.save(), clock: clock?.save() ?? null });
  }

  function newGame(next: Match) {
    epoch++;
    engine?.stop();
    speaker.stop();
    match = next;
    game = new Game();
    clock = match.minutes ? new Clock(match.minutes * 60_000, match.increment * 1000) : null;
    [selected, hint, analysis, viewing, thinking] = [null, null, null, null, false];
    score = { cp: 0, mate: null };
    flipped = flippedBy();
    mood('helper', 'idle');
    mood('rival', 'idle');
    persist();
    draw(false);
    sayLine(
      match.opponent === 'friend' ? 'helper' : 'rival',
      match.opponent === 'friend' ? 'startHelper' : 'startRival',
    );
    begin();
  }

  function begin() {
    if (match.opponent !== 'engine' || game.ending) return;
    if (human(game.turn)) prepare(epoch);
    else engineTurn(epoch, ENGINE_PAUSE);
  }

  function command(texts: string[]) {
    const legal = canPlay() ? game.legalMoves() : [];
    const parsed = texts.map((x) => parseCommand(x, legal));
    const c =
      parsed.find((p) => p.type !== 'unknown' && p.type !== 'ambiguous') ??
      parsed.find((p) => p.type === 'ambiguous') ??
      parsed[0];
    switch (c.type) {
      case 'move':
        return void playHuman({ from: c.move.from, to: c.move.to, promotion: c.move.promotion });
      case 'undo':
        return undo();
      case 'hint':
        return void showHint();
      case 'new':
        return openNew();
      case 'flip':
        return flipBoard();
      case 'ambiguous':
        return sayLine('helper', 'unclear', {
          options: c.moves
            .map((m) => (m.piece === 'p' ? m.san : `${t(`piece.${m.piece}` as UiKey)} ${m.from} ${m.to}`))
            .join('; '),
        });
      default:
        return sayLine('helper', 'unknown');
    }
  }

  function flipBoard() {
    flipped = !flipped;
    draw(false);
  }

  // ---------- Nút bấm và hộp thoại ----------
  const click = (sel: string, fn: () => void) => $(sel).addEventListener('click', fn);
  const open = (id: string) => $<HTMLDialogElement>(id).showModal();
  click('#undo', undo);
  click('#hint', () => void showHint());
  click('#flip', flipBoard);
  click('#openTheme', () => open('#themeDialog'));
  click('#openCharacters', () => open('#characterDialog'));
  click('#new', openNew);
  click('#toggleMoves', () => {
    const panel = $('#moves');
    panel.hidden = !panel.hidden;
    $('#toggleMoves').setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden) goTo(game.history.length);
  });
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      // Bấm ra ngoài hộp hoặc nút Đóng.
      if (target === d || target.closest('[data-close]')) d.close();
    });
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('#promoteDialog [value]'))
    b.addEventListener('click', () => $<HTMLDialogElement>('#promoteDialog').close(b.value));

  const newForm = $<HTMLFormElement>('#newForm');
  function openNew() {
    (newForm.elements.namedItem('opponent') as RadioNodeList).value = match.opponent;
    (newForm.elements.namedItem('level') as HTMLInputElement).value = String(match.level);
    syncNew();
    open('#newDialog');
  }
  function syncNew() {
    const f = new FormData(newForm);
    $('#engineOptions').hidden = f.get('opponent') !== 'engine';
    $('#levelValue').textContent = String(f.get('level'));
  }
  newForm.addEventListener('input', syncNew);
  newForm.addEventListener('submit', () => {
    const f = new FormData(newForm);
    const color = f.get('color');
    const [minutes, increment] = String(f.get('clock')).split('+').map(Number);
    newGame({
      opponent: f.get('opponent') as Match['opponent'],
      color: color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : (color as Color),
      level: Number(f.get('level')),
      minutes,
      increment,
    });
  });

  const themeForm = $<HTMLFormElement>('#themeForm');
  themeForm.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'view') return void setView(input.value as View);
    setTheme(input.value);
    // Mẫu 3D đẹp nhất khi xem 3D: đổi góc nhìn theo gợi ý của mẫu.
    if (theme.view !== prefs.view) {
      (themeForm.elements.namedItem('view') as RadioNodeList).value = theme.view;
      void setView(theme.view);
    }
  });

  const characterForm = $<HTMLFormElement>('#characterForm');
  characterForm.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'voice') {
      prefs.voice = speaker.enabled = input.checked;
      if (!input.checked) speaker.stop();
    } else {
      prefs[input.name as Role] = input.value;
      drawFigures();
      drawStatus();
      speaker.stop();
      sayLine(input.name as Role, input.name === 'helper' ? 'startHelper' : 'startRival');
    }
    savePrefs(prefs);
  });

  $('#commandForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#command');
    if (input.value.trim()) command([input.value]);
    input.value = '';
  });
  const mic = $<HTMLButtonElement>('#mic');
  mic.hidden = !canListen();
  let stopListening: (() => void) | null = null;
  mic.addEventListener('click', () => {
    if (stopListening) return stopListening();
    speaker.stop();
    mic.textContent = t('command.listening');
    mic.setAttribute('aria-pressed', 'true');
    stopListening = listen(data.lang, command, () => {
      stopListening = null;
      mic.textContent = t('command.speak');
      mic.setAttribute('aria-pressed', 'false');
    });
  });

  $('#moveList').addEventListener('click', (e) => {
    const ply = (e.target as HTMLElement).dataset.ply;
    if (ply) goTo(Number(ply));
  });
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-goto]'))
    b.addEventListener('click', () => {
      const n = game.history.length;
      const now = viewing ?? n;
      goTo({ first: 0, prev: now - 1, next: now + 1, last: n }[b.dataset.goto!]!);
    });
  click('#copyPgn', () => {
    const [w, b] = match.color === 'w' ? ['A', 'B'] : ['B', 'A'];
    const names: Record<string, string> = { A: t('you'), B: character('rival').name };
    const headers: Record<string, string> =
      match.opponent === 'engine' ? { White: names[w], Black: names[b] } : { White: t('white'), Black: t('black') };
    const end = game.ending;
    if (end) headers.Result = end.winner === 'w' ? '1-0' : end.winner === 'b' ? '0-1' : '1/2-1/2';
    navigator.clipboard?.writeText(game.pgn({ Event: 'Chess A4', Site: 'https://cva4.com/chess/', ...headers })).then(
      () => {
        $('#copyPgn').textContent = t('moves.copied');
        setTimeout(() => ($('#copyPgn').textContent = t('moves.copy')), 1500);
      },
      () => {},
    );
  });
  addEventListener('pagehide', persist);

  // ---------- Mở trang ----------
  (themeForm.elements.namedItem('theme') as RadioNodeList).value = theme.id;
  (themeForm.elements.namedItem('view') as RadioNodeList).value = prefs.view;
  (characterForm.elements.namedItem('helper') as RadioNodeList).value = prefs.helper;
  (characterForm.elements.namedItem('rival') as RadioNodeList).value = prefs.rival;
  (characterForm.elements.namedItem('voice') as HTMLInputElement).checked = prefs.voice;
  drawFigures();
  setTheme(theme.id);

  const saved = loadMatch();
  try {
    if (!saved) throw new Error('no saved game');
    game = Game.load(saved.game);
    match = { ...DEFAULT_MATCH, ...saved.match };
    if (saved.clock && match.minutes) {
      clock = new Clock(saved.clock, match.increment * 1000);
      if (game.history.length && !game.ending) clock.start(game.turn);
    }
    flipped = flippedBy();
  } catch {
    game = new Game();
  }
  draw(false);
  void setView(prefs.view);
  sayLine('helper', 'startHelper');
  if (game.ending) finish();
  else begin();
  document.documentElement.dataset.ready = '';
}
