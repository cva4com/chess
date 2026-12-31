/** Tiếng đặt quân tạo bằng Web Audio, mỗi mẫu bàn cờ một âm sắc (AC-14). Không cần file âm thanh. */
import type { BoardTheme } from './theme';

let ctx: AudioContext | null = null;

export function playMove(theme: BoardTheme, kind: 'move' | 'capture' | 'check') {
  if (navigator.userActivation?.hasBeenActive === false) return;
  try {
    ctx ??= new AudioContext();
    const tones = { move: [1], capture: [1, 0.75], check: [1, 1.5] }[kind];
    tones.forEach((ratio, i) => {
      const at = ctx!.currentTime + i * 0.07;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = theme.sound.type;
      osc.frequency.setValueAtTime(theme.sound.freq * ratio, at);
      osc.frequency.exponentialRampToValueAtTime(theme.sound.freq * ratio * 0.6, at + 0.09);
      gain.gain.setValueAtTime(theme.sound.type === 'square' ? 0.05 : 0.16, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(at);
      osc.stop(at + 0.13);
    });
  } catch {
    // Máy không có âm thanh: bỏ qua.
  }
}
