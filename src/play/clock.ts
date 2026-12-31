/** Đồng hồ cờ (AC-30). Tính theo thời điểm thật nên không sai khi tab bị trình duyệt làm chậm. */
import type { Color } from '../game/game';

export class Clock {
  private left: Record<Color, number>;
  private running: Color | null = null;
  private since = 0;

  constructor(
    base: number | Record<Color, number>,
    private increment: number,
    private now: () => number = () => performance.now(),
  ) {
    this.left = typeof base === 'number' ? { w: base, b: base } : { ...base };
  }

  remaining(c: Color): number {
    return Math.max(0, this.left[c] - (this.running === c ? this.now() - this.since : 0));
  }

  /** Bên `mover` vừa đi xong: cộng giây cho bên đó và chạy giờ bên kia. */
  press(mover: Color) {
    const counted = this.running === mover;
    this.pause();
    if (counted) this.left[mover] += this.increment;
    this.start(mover === 'w' ? 'b' : 'w');
  }

  start(c: Color) {
    this.pause();
    this.running = c;
    this.since = this.now();
  }

  pause() {
    if (this.running) this.left[this.running] = this.remaining(this.running);
    this.running = null;
  }

  save(): Record<Color, number> {
    return { w: this.remaining('w'), b: this.remaining('b') };
  }
}

export function formatClock(ms: number): string {
  // Dưới 10 giây hiện phần mười để biết đang gấp.
  if (ms < 10_000) return `0:0${(Math.floor(ms / 100) / 10).toFixed(1)}`;
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
