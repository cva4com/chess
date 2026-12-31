/**
 * Quân cờ 3D dựng bằng hình học cơ bản, tự thiết kế, không dùng file mô hình (T7).
 * Mỗi ô rộng 1 đơn vị, đáy quân nằm ở y = 0, mặt trước của quân Trắng hướng về -z.
 */
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry,
  Group, LatheGeometry, Mesh, Shape, SphereGeometry, SplineCurve, TorusGeometry, TubeGeometry, Vector2, Vector3,
  type Material,
} from 'three'; // prettier-ignore
import type { PieceType } from '../game/game';
import type { PieceColors } from './theme';

type Slot = keyof PieceColors;
export type Materials = Record<Slot, Material>;
type Builder = (add: Adder) => void;
type Adder = (
  geometry: BufferGeometry,
  slot?: Slot,
  at?: [number, number, number],
  turn?: [number, number, number],
) => void;
type Profile = [radius: number, y: number][];

const SEG = 40;
const lathe = (pts: Profile) =>
  new LatheGeometry(
    pts.map(([r, y]) => new Vector2(r, y)),
    SEG,
  );
const smooth = (pts: Profile, n = 40) =>
  new LatheGeometry(new SplineCurve(pts.map(([r, y]) => new Vector2(r, y))).getPoints(n), SEG);
const ball = (r: number) => new SphereGeometry(r, 28, 20);
const tube = (pts: [number, number, number][], r: number) =>
  new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 40, r, 14);

/** Đổi bán kính quanh trục y để tạo khía dọc, khía ngang hoặc hạt nổi. */
function ripple(g: BufferGeometry, f: (angle: number, y: number) => number): BufferGeometry {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = f(Math.atan2(z, x), y);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}

const FOOT: Profile = [[0, 0], [0.33, 0], [0.35, 0.03], [0.35, 0.08], [0.31, 0.11], [0.3, 0.13], [0.25, 0.17]]; // prettier-ignore
const COLLAR = (y: number, r: number): Profile => [[r * 0.62, y], [r, y + 0.02], [r, y + 0.05], [r * 0.6, y + 0.07]]; // prettier-ignore

const classic: Record<PieceType, Builder> = {
  p: (add) => {
    add(lathe([...FOOT, [0.16, 0.25], [0.12, 0.38], ...COLLAR(0.44, 0.19), [0, 0.52]]));
    add(ball(0.17), 'main', [0, 0.62, 0]);
  },
  r: (add) => {
    add(lathe([...FOOT, [0.21, 0.28], [0.19, 0.55], [0.27, 0.62], [0.27, 0.78], [0.2, 0.78], [0.2, 0.72], [0, 0.72]]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(
        new BoxGeometry(0.1, 0.1, 0.09),
        'main',
        [Math.cos(a) * 0.225, 0.82, Math.sin(a) * 0.225],
        [0, -a + Math.PI / 2, 0],
      );
    }
  },
  n: (add) => {
    add(lathe([...FOOT, [0.24, 0.2], [0, 0.22]]));
    const s = new Shape();
    s.moveTo(-0.2, 0.18);
    s.bezierCurveTo(-0.22, 0.42, 0.0, 0.46, 0.0, 0.62);
    s.bezierCurveTo(-0.08, 0.55, -0.17, 0.54, -0.25, 0.49);
    s.lineTo(-0.32, 0.57);
    s.bezierCurveTo(-0.28, 0.72, -0.18, 0.82, -0.07, 0.87);
    s.lineTo(-0.04, 0.98);
    s.lineTo(0.05, 0.9);
    s.bezierCurveTo(0.26, 0.84, 0.3, 0.5, 0.22, 0.18);
    const g = new ExtrudeGeometry(s, {
      depth: 0.12,
      bevelSize: 0.05,
      bevelThickness: 0.06,
      bevelSegments: 5,
      curveSegments: 16,
    });
    // Mõm ngựa hướng về đối phương (-z).
    add(g.translate(0, 0, -0.06), 'main', [0, 0, 0], [0, -Math.PI / 2, 0]);
  },
  b: (add) => {
    add(lathe([...FOOT, [0.16, 0.28], [0.12, 0.5], ...COLLAR(0.56, 0.2)]));
    add(
      smooth([
        [0.09, 0.62],
        [0.18, 0.74],
        [0.15, 0.88],
        [0.04, 0.99],
        [0, 1],
      ]),
    );
    add(ball(0.05), 'main', [0, 1.02, 0]);
  },
  q: (add) => {
    add(
      lathe([
        ...FOOT,
        [0.18, 0.3],
        [0.13, 0.62],
        ...COLLAR(0.72, 0.21),
        [0.13, 0.82],
        [0.24, 1.04],
        [0.18, 1.02],
        [0, 1.08],
      ]),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(ball(0.04), 'main', [Math.cos(a) * 0.23, 1.06, Math.sin(a) * 0.23]);
    }
    add(ball(0.06), 'main', [0, 1.12, 0]);
  },
  k: (add) => {
    add(
      lathe([
        ...FOOT,
        [0.19, 0.3],
        [0.14, 0.68],
        ...COLLAR(0.8, 0.23),
        [0.14, 0.9],
        [0.22, 1.12],
        [0.17, 1.17],
        [0, 1.2],
      ]),
    );
    add(new BoxGeometry(0.06, 0.24, 0.06), 'main', [0, 1.3, 0]);
    add(new BoxGeometry(0.18, 0.06, 0.06), 'main', [0, 1.32, 0]);
  },
};

const shapes: Record<PieceType, Builder> = {
  p: (add) => {
    add(
      lathe([
        [0, 0],
        [0.2, 0],
        [0.21, 0.03],
        [0.14, 0.16],
        [0, 0.16],
      ]),
    );
    add(ball(0.26), 'main', [0, 0.36, 0]);
  },
  r: (add) => add(new BoxGeometry(0.6, 0.6, 0.6), 'main', [0, 0.3, 0]),
  n: (add) => {
    // Cổ uốn từ đế lên, hai bên là các vòng xoắn nhỏ dần.
    const s = new Shape();
    s.moveTo(-0.24, 0);
    s.bezierCurveTo(-0.06, 0.14, -0.1, 0.24, -0.2, 0.42);
    s.bezierCurveTo(-0.32, 0.82, 0.16, 1.0, 0.24, 0.6);
    s.bezierCurveTo(0.28, 0.4, 0.2, 0.2, 0.28, 0);
    s.closePath();
    const layers: [scale: number, half: number][] = [
      [1, 0.09],
      [0.95, 0.15],
      [0.9, 0.2],
    ];
    for (const [k, half] of layers) {
      const g = new ExtrudeGeometry(s, { depth: half * 2, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 24 });
      add(g.translate(0, 0, -half).scale(k, k, 1), 'main', [0, 0, 0], [0, -Math.PI / 2, 0]);
    }
    for (const [r, half] of [
      [0.18, 0.24],
      [0.115, 0.28],
      [0.06, 0.32],
    ] as const)
      add(new CylinderGeometry(r, r, half * 2, 36), 'main', [0, 0.62, -0.01], [0, 0, Math.PI / 2]);
  },
  b: (add) => {
    add(
      smooth([
        [0.001, 0],
        [0.2, 0.01],
        [0.29, 0.2],
        [0.24, 0.42],
        [0.1, 0.66],
        [0.075, 0.88],
      ]),
    );
    add(
      lathe([
        [0.075, 0.86],
        [0.15, 0.94],
        [0.15, 0.99],
        [0, 0.99],
      ]),
    );
  },
  q: (add) =>
    add(
      lathe([
        [0, 0],
        [0.31, 0],
        [0.32, 0.03],
        [0.012, 1.2],
        [0, 1.21],
      ]),
    ),
  k: (add) => {
    // Tách đỉnh dùng chung để bốn mặt kim tự tháp phẳng và có cạnh sắc.
    const g = new ConeGeometry(0.42, 1.36, 4).toNonIndexed();
    g.computeVertexNormals();
    add(g, 'main', [0, 0.68, 0], [0, Math.PI / 4, 0]);
  },
};

const PLINTH: Profile = [
  [0, 0],
  [0.29, 0],
  [0.31, 0.03],
  [0.29, 0.07],
  [0, 0.07],
];
const pedestal = (add: Adder, stem: Slot, height: number) => {
  add(lathe(PLINTH), stem);
  add(
    smooth([
      [0.001, 0.06],
      [0.24, 0.1],
      [0.29, 0.2],
      [0.24, 0.31],
      [0.12, 0.36],
    ]),
    stem === 'main' ? 'alt' : 'main',
  );
  add(new TorusGeometry(0.15, 0.025, 12, SEG), 'accent', [0, 0.37, 0], [Math.PI / 2, 0, 0]);
  const g = smooth([
    [0.15, 0.36],
    [0.085, 0.55],
    [0.06, height * 0.62],
    [0.09, height * 0.84],
    [0.2, height],
  ]);
  add(
    ripple(g, (a, y) => 1 + 0.07 * Math.sin(a * 9) * (stem === 'main' ? 1 : Math.sin(y * 60))),
    stem,
  );
  add(
    lathe([
      [0, height],
      [0.26, height],
      [0.28, height + 0.025],
      [0.26, height + 0.05],
      [0, height + 0.05],
    ]),
    'accent',
  );
  add(new CylinderGeometry(0.23, 0.23, 0.02, SEG), 'pop', [0, height + 0.055, 0]);
};

const garden: Record<PieceType, Builder> = {
  p: (add) => {
    add(
      lathe([
        [0, 0],
        [0.23, 0],
        [0.25, 0.02],
        [0.23, 0.05],
        [0, 0.05],
      ]),
      'pop',
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      add(tube([[Math.cos(a) * 0.17, 0.04, Math.sin(a) * 0.17], [Math.cos(a) * 0.13, 0.14, Math.sin(a) * 0.13], [Math.cos(a) * 0.06, 0.24, Math.sin(a) * 0.06]], 0.025)); // prettier-ignore
    }
    add(new ConeGeometry(0.1, 0.16, 24), 'accent', [0, 0.13, 0]);
    add(
      ripple(new SphereGeometry(0.19, 32, 48), (_, y) => 1 + 0.06 * Math.sin(y * 75)),
      'main',
      [0, 0.4, 0],
    );
    add(new TorusGeometry(0.075, 0.045, 14, 28), 'accent', [0, 0.67, 0]);
  },
  r: (add) => {
    add(lathe([[0, 0], [0.27, 0], [0.29, 0.03], [0.25, 0.08], [0.19, 0.1], [0.19, 0.74], [0.17, 0.79], [0.12, 0.8], [0.1, 0.74], [0, 0.74]])); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      add(new CapsuleGeometry(0.055, 0.24, 6, 16), 'main', [c * 0.24, 0.76, s * 0.24]);
      add(ball(0.05), 'main', [c * 0.2, 0.62, s * 0.2]);
    }
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      add(new CapsuleGeometry(0.012, 0.05, 3, 8), 'accent', [
        Math.cos(a) * 0.192,
        0.16 + (i / 14) * 0.44,
        Math.sin(a) * 0.192,
      ]);
    }
  },
  n: (add) => {
    add(
      lathe([
        [0, 0],
        [0.27, 0],
        [0.28, 0.02],
        [0.27, 0.04],
        [0, 0.04],
      ]),
      'pop',
    );
    for (const [x, z] of [
      [-0.1, -0.13],
      [0.1, -0.13],
      [-0.1, 0.12],
      [0.1, 0.12],
    ] as const) {
      add(
        tube(
          [
            [x * 1.25, 0.04, z * 1.2],
            [x * 1.1, 0.16, z * 1.05],
            [x * 0.8, 0.3, z * 0.8],
          ],
          0.035,
        ),
      );
      add(ball(0.045), 'accent', [x * 1.25, 0.06, z * 1.2]);
    }
    add(new SphereGeometry(0.19, 28, 20).scale(0.85, 0.95, 1.15), 'main', [0, 0.4, 0]);
    // Cổ cong hình dấu hỏi, đầu cúi về phía đối phương.
    add(tube([[0, 0.45, 0.08], [0, 0.66, 0.16], [0, 0.86, 0.1], [0, 0.94, -0.05], [0, 0.86, -0.17], [0, 0.76, -0.17]], 0.07)); // prettier-ignore
    add(
      tube(
        [
          [0, 0.52, 0.02],
          [0, 0.66, 0.08],
          [0, 0.8, 0.03],
          [0, 0.86, -0.05],
        ],
        0.035,
      ),
      'accent',
    );
    add(ball(0.075), 'main', [0, 0.76, -0.17]);
    add(new ConeGeometry(0.035, 0.09, 14), 'pop', [0, 0.72, -0.24], [-2, 0, 0]);
    add(
      tube(
        [
          [0, 0.42, 0.2],
          [0, 0.5, 0.28],
          [0, 0.6, 0.25],
        ],
        0.025,
      ),
    );
  },
  b: (add) => {
    add(lathe(PLINTH), 'pop');
    add(new SphereGeometry(0.24, 28, 20).scale(1, 0.5, 1), 'main', [0, 0.18, 0]);
    add(new ConeGeometry(0.05, 0.13, 16), 'pop', [0, 0.18, -0.27], [-Math.PI / 2, 0, 0]);
    add(new TorusGeometry(0.1, 0.03, 12, SEG), 'accent', [0, 0.31, 0], [Math.PI / 2, 0, 0]);
    const bud = new LatheGeometry(
      new SplineCurve([
        new Vector2(0.06, 0.32),
        new Vector2(0.15, 0.55),
        new Vector2(0.13, 0.82),
        new Vector2(0.03, 1.06),
      ]).getPoints(36),
      96,
    );
    add(
      ripple(bud, (a) => 1 + 0.09 * Math.cos(a * 12)),
      'alt',
    );
    add(ball(0.035), 'accent', [0, 1.08, 0]);
  },
  q: (add) => {
    pedestal(add, 'main', 1.08);
    // Chú chim đậu trên đĩa hoa.
    add(new SphereGeometry(0.07, 18, 14).scale(0.85, 0.9, 1.3), 'pop', [0, 1.2, 0]);
    add(ball(0.045), 'pop', [0, 1.28, -0.07]);
    add(new ConeGeometry(0.018, 0.05, 10), 'accent', [0, 1.28, -0.13], [-Math.PI / 2, 0, 0]);
  },
  k: (add) => {
    pedestal(add, 'alt', 1.2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(new ConeGeometry(0.035, 0.15, 12), 'pop', [Math.cos(a) * 0.17, 1.33, Math.sin(a) * 0.17]);
    }
    add(ball(0.09), 'accent', [0, 1.34, 0]);
    add(new CapsuleGeometry(0.02, 0.1, 4, 10), 'pop', [0, 1.46, 0]);
    add(new CapsuleGeometry(0.02, 0.06, 4, 10), 'pop', [0, 1.47, 0], [0, 0, Math.PI / 2]);
  },
};

const SETS: Record<string, Record<PieceType, Builder>> = { classic, shapes, garden };

/** Một quân mẫu; nhân bản bằng `clone()` nên hình học và vật liệu dùng chung. */
export function buildPiece(set: string, type: PieceType, materials: Materials): Group {
  const group = new Group();
  (SETS[set] ?? classic)[type]((geometry, slot = 'main', at = [0, 0, 0], turn = [0, 0, 0]) => {
    const mesh = new Mesh(geometry, materials[slot]);
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}
