/**
 * Bàn cờ 3D (T7): xoay và phóng to được. File này kéo theo Three.js nên chỉ được `import()` khi người xem chọn 3D.
 * Chỉ vẽ lại khi có thay đổi, để đỡ tốn pin.
 */
import {
  AmbientLight, BoxGeometry, CircleGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Raycaster, RingGeometry,
  Scene, ShadowMaterial, Vector2, Vector3, WebGLRenderer, type Object3D,
} from 'three'; // prettier-ignore
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { parsePlacement, SQUARES, type PieceType, type Square } from '../game/game';
import { buildPiece, type Materials } from './pieces3d';
import { EMPTY_STATE, glides, type BoardState } from './state';
import type { BoardTheme } from './theme';

const GLIDE_MS = 320;
const TOP = 0; // mặt bàn ở y = 0
const SLAB = 0.42;
const CLICK_SLOP = 6;

const CORNERS = [-4.4, 4.4].flatMap((x) => [-4.4, 4.4].flatMap((z) => [-SLAB, 1.3].map((y) => new Vector3(x, y, z))));

const pos = (s: Square) => new Vector3(s.charCodeAt(0) - 97 - 3.5, TOP, 4.5 - Number(s[1]));

export class Board3D {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(34, 1, 0.1, 60);
  private controls: OrbitControls;
  private board = new Group();
  private pieces = new Group();
  private marks = new Group();
  private templates = new Map<string, Group>();
  private state = EMPTY_STATE;
  private theme: BoardTheme | null = null;
  private cursor: Square | null = null;
  private motion: { piece: Object3D; from: Vector3; to: Vector3; hop: number }[] = [];
  private motionStart = 0;
  private frame = 0;
  /** Người xem đã tự xoay hoặc phóng: giữ góc nhìn của họ khi khung đổi kích thước. */
  private touched = false;
  private watcher: ResizeObserver;

  constructor(
    private host: HTMLElement,
    private onPick: (square: Square) => void,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;
    pmrem.dispose();
    const sun = new DirectionalLight('#fff4e0', 1.9);
    sun.position.set(-5, 9, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.radius = 4;
    sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 22 });
    this.scene.add(sun, new AmbientLight('#ffffff', 0.25), this.board, this.pieces, this.marks);

    const ground = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -SLAB - 0.001;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, {
      enablePan: false, minDistance: 9, minPolarAngle: 0.05, maxPolarAngle: 1.35, rotateSpeed: 0.8,
    }); // prettier-ignore
    this.controls.target.set(0, 0, 0.1);
    this.controls.addEventListener('start', () => (this.touched = true));
    this.controls.addEventListener('change', () => this.invalidate());

    let down: [number, number] | null = null;
    canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
    canvas.addEventListener('pointerup', (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < CLICK_SLOP) this.pick(e);
      down = null;
    });
    this.watcher = new ResizeObserver(() => this.resize());
    this.watcher.observe(host);
    this.resetCamera();
  }

  setTheme(theme: BoardTheme) {
    this.theme = theme;
    const three = theme.three;
    this.clear(this.board);
    this.clear(this.pieces);
    for (const g of this.templates.values()) this.clear(g);
    this.templates.clear();

    const finish = { roughness: three.roughness, metalness: three.metalness };
    const light = new MeshStandardMaterial({ color: theme.square.light, ...finish });
    const dark = new MeshStandardMaterial({ color: theme.square.dark, ...finish });
    const blocks = three.board === 'blocks';
    const depth = blocks ? SLAB : 0.08;
    const tile = new BoxGeometry(blocks ? 0.995 : 1, depth, blocks ? 0.995 : 1);
    SQUARES.forEach((s, i) => {
      const m = new Mesh(tile, (i + Math.floor(i / 8)) % 2 ? dark : light);
      m.position.copy(pos(s)).setY(-depth / 2);
      m.receiveShadow = true;
      this.board.add(m);
    });
    if (!blocks) {
      const frame = new MeshStandardMaterial({ color: three.frame ?? theme.side, ...finish });
      const slab = new Mesh(new RoundedBoxGeometry(8.7, SLAB - 0.02, 8.7, 5, 0.14), frame);
      slab.position.y = -SLAB / 2 - 0.01;
      slab.receiveShadow = true;
      slab.castShadow = true;
      this.board.add(slab);
      if (three.band) {
        const band = new Mesh(
          new BoxGeometry(8.72, 0.07, 8.72),
          new MeshStandardMaterial({ color: three.band, ...finish }),
        );
        band.position.y = -SLAB / 2;
        this.board.add(band);
      }
    }

    for (const color of ['w', 'b'] as const) {
      const colors = color === 'w' ? three.white : three.black;
      const materials = Object.fromEntries(
        Object.entries(colors).map(([slot, c]) => [slot, new MeshStandardMaterial({ color: c, ...finish })]),
      ) as unknown as Materials;
      for (const type of 'pnbrqk') {
        const g = buildPiece(three.set, type as PieceType, materials);
        // Quân Đen quay mặt về phía Trắng.
        if (color === 'b') g.rotation.y = Math.PI;
        this.templates.set(color + type, g);
      }
    }
    this.placePieces();
    this.drawMarks();
    this.invalidate();
  }

  render(next: BoardState, animate = true) {
    const prev = this.state;
    this.state = next;
    if (prev.flipped !== next.flipped) this.resetCamera();
    if (prev.fen !== next.fen) {
      this.placePieces();
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.startMotion(prev.fen, next.fen);
    }
    this.drawMarks();
    this.invalidate();
  }

  setCursor(square: Square | null) {
    this.cursor = square;
    this.drawMarks();
    this.invalidate();
  }

  /** Vẽ ngay một khung hình (dùng khi đo và kiểm thử). */
  draw() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.watcher.disconnect();
    this.controls.dispose();
    this.clear(this.board);
    this.clear(this.marks);
    for (const g of this.templates.values()) this.clear(g);
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private placePieces() {
    this.motion = [];
    this.pieces.clear();
    for (const [square, code] of parsePlacement(this.state.fen)) {
      const template = this.templates.get(code);
      if (!template) continue;
      const piece = template.clone();
      piece.position.copy(pos(square));
      piece.userData.square = square;
      this.pieces.add(piece);
    }
  }

  private startMotion(before: string, after: string) {
    this.motion = glides(before, after).flatMap(({ from, to }) => {
      const piece = this.pieces.children.find((p) => p.userData.square === to);
      if (!piece) return [];
      piece.position.copy(pos(from));
      const knight = parsePlacement(after).get(to)![1] === 'n';
      return [{ piece, from: pos(from), to: pos(to), hop: knight ? 0.9 : 0.12 }];
    });
    this.motionStart = performance.now();
  }

  private drawMarks() {
    this.clear(this.marks);
    const s = this.state;
    const color = this.theme?.highlight ?? '#0f8b8d';
    const flat = (
      g: PlaneGeometry | CircleGeometry | RingGeometry,
      square: Square,
      c: string,
      opacity: number,
      lift = 1,
    ) => {
      const m = new Mesh(g, new MeshBasicMaterial({ color: c, opacity, transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.copy(pos(square)).setY(0.004 * lift);
      m.renderOrder = lift;
      this.marks.add(m);
    };
    const outline = (square: Square, c: string, lift: number) => {
      const ring = new RingGeometry(0.6, 0.7, 4);
      ring.rotateZ(Math.PI / 4);
      flat(ring, square, c, 1, lift);
    };
    if (s.last) for (const q of [s.last.from, s.last.to]) flat(new PlaneGeometry(1, 1), q, color, 0.5);
    if (s.selected) flat(new PlaneGeometry(1, 1), s.selected, color, 0.75, 2);
    if (s.check) flat(new CircleGeometry(0.5, 32), s.check, '#e02020', 0.8, 2);
    if (s.hint) for (const q of [s.hint.from, s.hint.to]) outline(q, '#ffd23f', 3);
    if (this.cursor) outline(this.cursor, '#ffffff', 4);
    const taken = parsePlacement(s.fen);
    for (const q of s.targets) {
      if (taken.has(q)) flat(new RingGeometry(0.4, 0.48, 36), q, color, 1, 3);
      else flat(new CircleGeometry(0.14, 24), q, color, 0.95, 3);
    }
  }

  private pick(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(
      new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      this.camera,
    );
    const hit = ray.intersectObjects(this.pieces.children, true)[0];
    let node: Object3D | null = hit?.object ?? null;
    while (node && !node.userData.square) node = node.parent;
    // Bấm trúng quân thì lấy ô của quân đó, nếu không thì lấy điểm trên mặt bàn.
    if (node) return this.onPick(node.userData.square as Square);
    const p = ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), new Vector3());
    if (!p) return;
    const [file, rank] = [Math.floor(p.x + 4), Math.floor(4 - p.z)];
    if (file >= 0 && file < 8 && rank >= 0 && rank < 8) this.onPick(`${'abcdefgh'[file]}${rank + 1}` as Square);
  }

  private resetCamera() {
    const side = this.state.flipped ? -1 : 1;
    this.touched = false;
    this.camera.position.set(0, 8.8, 11.6 * side);
    this.fit();
    this.invalidate();
  }

  /** Lùi máy quay tới khi cả bàn lẫn quân cao nhất nằm trọn trong khung. */
  private fit() {
    const direction = this.camera.position.clone().sub(this.controls.target).normalize();
    for (let distance = 11; distance < 30; distance += 0.25) {
      this.camera.position.copy(this.controls.target).addScaledVector(direction, distance);
      this.controls.maxDistance = distance * 1.3;
      this.controls.update();
      this.camera.updateMatrixWorld();
      const inside = CORNERS.every((c) => {
        const p = c.clone().project(this.camera);
        return Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.98;
      });
      if (inside) return;
    }
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (!this.touched) this.fit();
    this.draw();
  }

  private invalidate() {
    if (this.frame) return;
    this.frame = requestAnimationFrame((now) => {
      this.frame = 0;
      if (this.motion.length) {
        const t = Math.min(1, Math.max(0, (now - this.motionStart) / GLIDE_MS));
        const k = 1 - (1 - t) ** 3;
        for (const m of this.motion) {
          m.piece.position.lerpVectors(m.from, m.to, k);
          m.piece.position.y += Math.sin(Math.PI * k) * m.hop;
        }
        if (t < 1) this.invalidate();
        else this.motion = [];
      }
      this.draw();
    });
  }

  private clear(group: Group) {
    group.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat()) m.dispose();
    });
    group.clear();
  }
}
