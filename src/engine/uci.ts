/**
 * Nói chuyện với engine cờ qua giao thức UCI trong Web Worker (T9).
 * Mỗi lúc chỉ một lượt nghĩ; lượt mới tự dừng lượt cũ và kết quả cũ bị bỏ.
 */
export interface Score {
  /** Điểm theo phần trăm tốt, nhìn từ bên đang đi. */
  cp: number;
  /** Số nước tới chiếu hết; âm là bên đang đi bị chiếu hết. */
  mate: number | null;
}
export interface SearchResult {
  best: string | null;
  score: Score;
}
export interface SearchOptions {
  fen: string;
  movetime: number;
  depth?: number;
  /** Stockfish "Skill Level" 0–20. */
  skill?: number;
}

/** Phần của Worker mà lớp này cần, để test bằng engine giả. */
export interface EnginePort {
  postMessage(line: string): void;
  onmessage: ((e: { data: unknown }) => void) | null;
  onerror: ((e: unknown) => void) | null;
  terminate(): void;
}

export const MATE_CP = 10_000;

export function parseInfo(line: string): Score | null {
  if (!line.startsWith('info ') || / (lower|upper)bound/.test(line)) return null;
  const m = / score (cp|mate) (-?\d+)/.exec(line);
  if (!m) return null;
  const value = Number(m[2]);
  if (m[1] === 'cp') return { cp: value, mate: null };
  return { cp: value > 0 ? MATE_CP - value : -MATE_CP - value, mate: value };
}

export class UciEngine {
  private ready: Promise<void>;
  private waiters: { match: (line: string) => boolean; resolve: () => void }[] = [];
  private score: Score = { cp: 0, mate: null };
  private finish: ((best: string | null) => void) | null = null;
  private tail: Promise<unknown> = Promise.resolve();
  private latest = 0;
  private skill = -1;

  constructor(private port: EnginePort) {
    this.ready = new Promise((resolve, reject) => {
      port.onerror = (e) => reject(e instanceof Error ? e : new Error('engine failed to load'));
      this.waiters.push({ match: (l) => l === 'uciok', resolve });
    });
    port.onmessage = (e) =>
      String(e.data)
        .split('\n')
        .forEach((l) => this.onLine(l.trim()));
    port.postMessage('uci');
  }

  whenReady(): Promise<void> {
    return this.ready;
  }

  private onLine(line: string) {
    this.waiters = this.waiters.filter((w) => {
      if (!w.match(line)) return true;
      w.resolve();
      return false;
    });
    const score = parseInfo(line);
    if (score) this.score = score;
    if (line.startsWith('bestmove')) {
      const best = line.split(' ')[1];
      this.finish?.(!best || best === '(none)' ? null : best);
      this.finish = null;
    }
  }

  /** Nghĩ một lượt. Trả về null nếu bị lượt mới hơn hoặc `stop()` thay thế. */
  search(o: SearchOptions): Promise<SearchResult | null> {
    const id = ++this.latest;
    if (this.finish) this.port.postMessage('stop');
    const run = this.tail.then(async () => {
      await this.ready;
      if (id !== this.latest) return null;
      const skill = o.skill ?? 20;
      if (skill !== this.skill) {
        this.port.postMessage(`setoption name Skill Level value ${skill}`);
        this.skill = skill;
      }
      this.score = { cp: 0, mate: null };
      const best = await new Promise<string | null>((resolve) => {
        this.finish = resolve;
        this.port.postMessage(`position fen ${o.fen}`);
        this.port.postMessage(`go movetime ${o.movetime}${o.depth ? ` depth ${o.depth}` : ''}`);
      });
      return id === this.latest ? { best, score: this.score } : null;
    });
    this.tail = run.catch(() => null);
    return run;
  }

  stop() {
    this.latest++;
    if (this.finish) this.port.postMessage('stop');
  }

  terminate() {
    this.port.terminate();
  }
}
