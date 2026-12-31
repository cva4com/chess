/** 10 cấp độ (AC-30). Cấp thấp thỉnh thoảng đi ngẫu nhiên, vì Skill Level 0 vẫn quá mạnh với người mới. */
export interface Level {
  skill: number;
  movetime: number;
  depth?: number;
  /** Xác suất đi một nước ngẫu nhiên. */
  random: number;
}
export const LEVELS: readonly Level[] = [
  { skill: 0, movetime: 80, depth: 1, random: 0.6 },
  { skill: 0, movetime: 80, depth: 1, random: 0.35 },
  { skill: 0, movetime: 100, depth: 2, random: 0.18 },
  { skill: 1, movetime: 120, depth: 3, random: 0.08 },
  { skill: 4, movetime: 150, depth: 5, random: 0.02 },
  { skill: 7, movetime: 250, depth: 7, random: 0 },
  { skill: 10, movetime: 400, depth: 10, random: 0 },
  { skill: 14, movetime: 700, random: 0 },
  { skill: 18, movetime: 1200, random: 0 },
  { skill: 20, movetime: 2200, random: 0 },
];
