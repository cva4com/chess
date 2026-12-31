/**
 * Bàn cờ 2D và 2.5D (T6, T7): 64 nút HTML nên dùng được bằng chuột, chạm, kéo thả và bàn phím.
 * 2.5D chỉ là CSS nghiêng bàn và dựng quân đứng lên. Khi xem 3D, bàn này ẩn đi nhưng vẫn nhận bàn phím.
 */
import { parsePlacement, SQUARES, type Square } from '../game/game';
import { EMPTY_STATE, glides, type BoardState } from './state';
import { pieceSvg } from './sprites';
import { boardVars, type BoardTheme } from './theme';

export interface BoardHandlers {
  onPick(square: Square): void;
  onDrop(from: Square, to: Square): void;
  canDrag(square: Square): boolean;
  onCursor?(square: Square | null): void;
  label(square: Square, piece: string | undefined, state: BoardState): string;
}

const DRAG_START = 6;
const GLIDE_MS = 220;

export class Board2D {
  private state = EMPTY_STATE;
  private cells = new Map<Square, HTMLButtonElement>();
  private drawn = new Map<Square, string>();
  private set = 'classic';
  private focus: Square = 'e2';
  private suppressClick = false;

  constructor(
    private el: HTMLElement,
    private on: BoardHandlers,
  ) {
    for (const square of SQUARES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sq';
      b.dataset.square = square;
      b.tabIndex = square === this.focus ? 0 : -1;
      b.innerHTML =
        '<i class="rank" aria-hidden="true"></i><i class="file" aria-hidden="true"></i><span class="pc"></span>';
      this.cells.set(square, b);
      el.append(b);
    }
    el.addEventListener('click', (e) => {
      const square = this.squareOf(e.target);
      if (this.suppressClick) this.suppressClick = false;
      else if (square) on.onPick(square);
    });
    el.addEventListener('keydown', (e) => this.onKey(e));
    el.addEventListener('focusin', (e) => {
      const square = this.squareOf(e.target);
      if (!square) return;
      this.setFocus(square, false);
      if ((e.target as HTMLElement).matches(':focus-visible')) on.onCursor?.(square);
    });
    el.addEventListener('focusout', () => on.onCursor?.(null));
    el.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.layout();
  }

  setTheme(theme: BoardTheme) {
    for (const [k, v] of Object.entries(boardVars(theme))) this.el.style.setProperty(k, v);
    this.set = theme.pieces.set;
    this.drawn.clear();
    this.render(this.state, false);
  }

  render(next: BoardState, animate = true) {
    const prev = this.state;
    this.state = next;
    if (prev.flipped !== next.flipped) this.layout();
    const placement = parsePlacement(next.fen);
    for (const [square, cell] of this.cells) {
      const code = placement.get(square);
      if (this.drawn.get(square) !== (code ?? '')) {
        cell.querySelector('.pc')!.innerHTML = code ? pieceSvg(this.set, code) : '';
        this.drawn.set(square, code ?? '');
      }
      cell.classList.toggle('last', next.last?.from === square || next.last?.to === square);
      cell.classList.toggle('sel', next.selected === square);
      cell.classList.toggle('target', next.targets.has(square) && !code);
      cell.classList.toggle('capture', next.targets.has(square) && !!code);
      cell.classList.toggle('check', next.check === square);
      cell.classList.toggle('hint', next.hint?.from === square || next.hint?.to === square);
      cell.classList.toggle('own', this.on.canDrag(square));
      cell.setAttribute('aria-label', this.on.label(square, code, next));
      cell.setAttribute('aria-pressed', String(next.selected === square));
    }
    if (animate && prev.fen !== next.fen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const g of glides(prev.fen, next.fen)) this.glide(g.from, g.to);
    }
  }

  private glide(from: Square, to: Square) {
    const [a, b] = [this.at(from), this.at(to)];
    this.cells
      .get(to)!
      .querySelector('.pc')!
      .animate(
        [{ transform: `translate(${(a.col - b.col) * 100}%, ${(a.row - b.row) * 100}%)` }, { transform: 'none' }],
        {
          duration: GLIDE_MS,
          easing: 'ease-out',
        },
      );
  }

  /** Hàng và cột trên màn hình, tính cả khi xoay bàn. */
  private at(square: Square) {
    const col = square.charCodeAt(0) - 97;
    const row = 8 - Number(square[1]);
    return this.state.flipped ? { col: 7 - col, row: 7 - row } : { col, row };
  }

  private layout() {
    for (const [square, cell] of this.cells) {
      const { col, row } = this.at(square);
      cell.style.gridArea = `${row + 1} / ${col + 1}`;
      cell.classList.toggle('dark', (col + row) % 2 === 1);
      cell.querySelector('.rank')!.textContent = col === 0 ? square[1] : '';
      cell.querySelector('.file')!.textContent = row === 7 ? square[0] : '';
    }
  }

  private squareOf(target: EventTarget | null): Square | null {
    const cell = target instanceof Element ? target.closest<HTMLElement>('.sq') : null;
    return cell && this.el.contains(cell) ? (cell.dataset.square as Square) : null;
  }

  private setFocus(square: Square, move = true) {
    this.cells.get(this.focus)!.tabIndex = -1;
    this.focus = square;
    const cell = this.cells.get(square)!;
    cell.tabIndex = 0;
    if (move) cell.focus();
  }

  private onKey(e: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const { col, row } = this.at(this.focus);
    const next = SQUARES.find((s) => this.at(s).col === col + step[0] && this.at(s).row === row + step[1]);
    if (next) this.setFocus(next);
  }

  private onPointerDown(e: PointerEvent) {
    this.suppressClick = false;
    const from = this.squareOf(e.target);
    if (!from || e.button !== 0 || !this.on.canDrag(from)) return;
    const piece = this.cells.get(from)!.querySelector<SVGElement>('.piece');
    if (!piece) return;
    const box = piece.getBoundingClientRect();
    let ghost: HTMLElement | null = null;

    const move = (ev: PointerEvent) => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < DRAG_START) return;
        if (this.state.selected !== from) this.on.onPick(from);
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.style.width = `${box.width}px`;
        ghost.style.height = `${box.height}px`;
        ghost.append(piece.cloneNode(true));
        // Bàn nghiêng có hệ trục riêng nên quân đang kéo nằm ngoài bàn, theo toạ độ màn hình.
        ghost.style.cssText += this.el.style.cssText;
        document.body.append(ghost);
        piece.style.opacity = '0.25';
      }
      ghost.style.transform = `translate(${ev.clientX - box.width / 2}px, ${ev.clientY - box.height * 0.7}px)`;
      const over = this.squareOf(document.elementFromPoint(ev.clientX, ev.clientY));
      for (const [s, c] of this.cells) c.classList.toggle('over', s === over);
    };
    const end = (ev: PointerEvent) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
      if (!ghost) return;
      ghost.remove();
      piece.style.opacity = '';
      for (const c of this.cells.values()) c.classList.remove('over');
      this.suppressClick = true;
      setTimeout(() => (this.suppressClick = false), 50);
      const to = ev.type === 'pointerup' ? this.squareOf(document.elementFromPoint(ev.clientX, ev.clientY)) : null;
      if (to && to !== from) this.on.onDrop(from, to);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  }
}
