/**
 * Giọng nói nhân vật (T12, AC-46): thử lần lượt từng nguồn, nguồn nào không dùng được thì sang nguồn sau.
 * Hiện có giọng thu sẵn và giọng của máy; giọng AI chạy trong trình duyệt là T36. Hết nguồn thì chỉ còn chữ.
 */
import type { Character } from '../characters';

export interface Utterance {
  character: Character;
  text: string;
  /** Tên bản thu, ví dụ `castle-1`; câu có chứa nước đi thì không có. */
  clip?: string;
}
interface Provider {
  /** false: nguồn này không đọc được câu đó. */
  speak(u: Utterance, lang: string, done: () => void): boolean;
  stop(): void;
}

class RecordedVoice implements Provider {
  private audio: HTMLAudioElement | null = null;
  speak(u: Utterance, _lang: string, done: () => void) {
    const url = u.clip && u.character.recorded[u.clip];
    if (!url) return false;
    this.audio = new Audio(url);
    this.audio.onended = this.audio.onerror = done;
    this.audio.play().catch(done);
    return true;
  }
  stop() {
    this.audio?.pause();
    this.audio = null;
  }
}

class DeviceVoice implements Provider {
  speak(u: Utterance, lang: string, done: () => void) {
    if (!('speechSynthesis' in window)) return false;
    const base = lang.split('-')[0].toLowerCase();
    const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === base);
    const exact = all.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const voices = exact.length ? exact : all;
    // Máy không có giọng cho ngôn ngữ này: để chữ, không đọc bằng giọng nước khác.
    if (!voices.length) return false;
    const s = new SpeechSynthesisUtterance(u.text);
    s.voice = voices[u.character.voice.pick % voices.length];
    s.lang = s.voice.lang;
    s.pitch = u.character.voice.pitch;
    s.rate = u.character.voice.rate;
    s.onend = s.onerror = done;
    speechSynthesis.speak(s);
    return true;
  }
  stop() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
}

export class Speaker {
  enabled = true;
  private providers: Provider[] = [new RecordedVoice(), new DeviceVoice()];
  private queue: Utterance[] = [];
  private busy = false;
  private run = 0;

  constructor(
    private langOf: (c: Character) => string,
    private onTalk: (c: Character | null) => void,
  ) {
    // Chrome nạp danh sách giọng chậm, gọi trước để câu đầu tiên đã có giọng.
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  }

  say(u: Utterance) {
    // Trình duyệt chặn âm thanh trước khi người xem bấm vào trang.
    if (!this.enabled || navigator.userActivation?.hasBeenActive === false) return;
    this.queue.push(u);
    // Đi cờ nhanh hơn đọc: giữ hai câu mới nhất.
    if (this.queue.length > 2) this.queue.shift();
    this.next();
  }

  stop() {
    this.run++;
    this.queue = [];
    this.busy = false;
    for (const p of this.providers) p.stop();
    this.onTalk(null);
  }

  private next() {
    if (this.busy) return;
    const u = this.queue.shift();
    if (!u) return this.onTalk(null);
    const run = this.run;
    const done = () => {
      if (run !== this.run) return;
      this.busy = false;
      this.next();
    };
    this.busy = this.providers.some((p) => p.speak(u, this.langOf(u.character), done));
    if (this.busy) this.onTalk(u.character);
    else this.next();
  }
}
