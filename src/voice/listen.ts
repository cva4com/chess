/** Ra lệnh bằng giọng nói qua Web Speech API. Trình duyệt không hỗ trợ (Firefox) thì ẩn nút, vẫn gõ được. */
interface Recognition {
  lang: string;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

function constructorOf(): (new () => Recognition) | undefined {
  const w = window as unknown as Record<string, new () => Recognition>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canListen = () => !!constructorOf();

/** Nghe một câu; `onText` nhận các cách nghe khác nhau, câu chắc nhất đứng đầu. Trả về hàm dừng nghe. */
export function listen(lang: string, onText: (texts: string[]) => void, onEnd: () => void): () => void {
  const r = new (constructorOf()!)();
  r.lang = lang;
  r.maxAlternatives = 4;
  r.onresult = (e) => onText(Array.from(e.results[0], (a) => a.transcript));
  r.onend = onEnd;
  r.onerror = onEnd;
  r.start();
  return () => r.stop();
}
