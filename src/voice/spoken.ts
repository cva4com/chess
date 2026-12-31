/** Đổi nước đi thành lời để hiện trong hộp thoại và đọc to (AC-19): "mã ăn e5, chiếu". */
import type { UiKey } from '../i18n';
import type { Move } from '../game/game';

export type Translate = (key: UiKey) => string;

export function spokenMove(move: Move, t: Translate): string {
  const tail = move.san.endsWith('#') ? `, ${t('say.mate')}` : move.san.endsWith('+') ? `, ${t('say.check')}` : '';
  if (move.isKingsideCastle()) return t('say.castleShort') + tail;
  if (move.isQueensideCastle()) return t('say.castleLong') + tail;
  const piece = t(`piece.${move.piece}` as UiKey);
  // Hai quân cùng loại đi được tới một ô thì ký hiệu chuẩn có thêm cột hoặc hàng: đọc cả ô xuất phát.
  const twin = move.piece !== 'p' && /^[QRBN][a-h1-8]{1,2}x?[a-h][1-8]/.test(move.san) ? ` ${move.from}` : '';
  const quiet = move.piece === 'p' ? move.to : `${piece}${twin} ${move.to}`;
  const text = move.captured ? `${piece}${twin} ${t('say.takes')} ${move.to}` : quiet;
  const promoted = move.promotion ? `, ${t('say.promotes')} ${t(`piece.${move.promotion}` as UiKey)}` : '';
  return text + promoted + tail;
}

/** Viết hoa đầu câu nhưng giữ nguyên tên ô cờ: "e4", "Mã f3". */
export function sentence(template: string, vars: Record<string, string>): string {
  const text = template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
  return /^[a-h][1-8]/.test(text) ? text : text.charAt(0).toUpperCase() + text.slice(1);
}
