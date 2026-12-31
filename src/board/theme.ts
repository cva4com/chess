/** Mẫu bàn cờ (T8, AC-16): mỗi thư mục trong `themes/` là một mẫu, chỉ gồm dữ liệu. */
import type { UiKey } from '../i18n';

export type View = '2d' | '25d' | '3d';
export const VIEWS: readonly View[] = ['2d', '25d', '3d'];

export interface PieceColors {
  main: string;
  alt: string;
  accent: string;
  pop: string;
}
export interface SceneColors {
  sky: string[];
  near: string;
  mid: string;
  far: string;
}
export interface BoardTheme {
  id: string;
  order: number;
  /** Góc nhìn đẹp nhất của mẫu, gợi ý khi chọn mẫu. */
  view: View;
  square: { light: string; dark: string };
  side: string;
  highlight: string;
  pieces: { set: string; white: string; whiteLine: string; black: string; blackLine: string };
  three: {
    set: string;
    /** `slab`: khối liền có khung; `blocks`: từng ô là một khối gỗ. */
    board: 'slab' | 'blocks';
    roughness: number;
    metalness: number;
    white: PieceColors;
    black: PieceColors;
    frame?: string;
    band?: string;
  };
  sound: { freq: number; type: OscillatorType };
  /** Màu cảnh nền; không có thì dùng cảnh Đấu trường. */
  scene?: { light: SceneColors; dark: SceneColors };
}

const files = import.meta.glob<Omit<BoardTheme, 'id'>>('./themes/*/theme.json', { eager: true, import: 'default' });

export const THEMES: readonly BoardTheme[] = Object.entries(files)
  .map(([path, data]) => ({ id: path.split('/')[2], ...data }))
  .sort((a, b) => a.order - b.order);

export const getTheme = (id: string): BoardTheme => THEMES.find((t) => t.id === id) ?? THEMES[0];
export const themeNameKey = (id: string) => `theme.${id}` as UiKey;

/** Biến CSS cho bàn 2D / 2.5D. */
export function boardVars(t: BoardTheme): Record<string, string> {
  return {
    '--sq-light': t.square.light,
    '--sq-dark': t.square.dark,
    '--sq-side': t.side,
    '--sq-hl': t.highlight,
    '--w-fill': t.pieces.white,
    '--w-line': t.pieces.whiteLine,
    '--b-fill': t.pieces.black,
    '--b-line': t.pieces.blackLine,
  };
}

const SCENE_KEYS = ['--sky', '--near', '--mid', '--far'];
export function applyScene(t: BoardTheme, root: HTMLElement) {
  for (const mode of ['light', 'dark'] as const) {
    const s = t.scene?.[mode];
    const values = s ? [`linear-gradient(${s.sky.join(',')})`, s.near, s.mid, s.far] : [];
    SCENE_KEYS.forEach((key, i) => {
      if (values[i]) root.style.setProperty(`${key}-${mode}`, values[i]);
      else root.style.removeProperty(`${key}-${mode}`);
    });
  }
}
