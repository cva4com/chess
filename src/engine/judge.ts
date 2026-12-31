/** Đánh giá nước đi của người chơi từ điểm engine trước và sau nước đó (AC-20). Tên gọi tự đặt. */
import type { Score } from './uci';

export type Verdict = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' | 'missedMate';

/** Cơ hội thắng 0–1 từ điểm phần trăm tốt; công thức công khai của Lichess (lichess.org/page/accuracy). */
export function winChance(cp: number): number {
  return 1 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp))));
}

/**
 * @param before điểm trước nước đi, nhìn từ người chơi
 * @param after điểm sau nước đi, cũng nhìn từ người chơi
 */
export function judge(before: Score, after: Score, playedBest: boolean): Verdict {
  if (playedBest) return 'best';
  if (before.mate !== null && before.mate > 0 && !(after.mate !== null && after.mate > 0)) return 'missedMate';
  const loss = winChance(before.cp) - winChance(after.cp);
  if (loss >= 0.2) return 'blunder';
  if (loss >= 0.1) return 'mistake';
  if (loss >= 0.05) return 'inaccuracy';
  return loss <= 0.01 ? 'best' : 'good';
}

export const flip = (s: Score): Score => ({ cp: -s.cp, mate: s.mate === null ? null : -s.mate });
