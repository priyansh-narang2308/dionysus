import {
  AmbientLight,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const { lerp, clamp, damp, smoothstep, degToRad } = MathUtils;

type Vec = [number, number, number];
type Part = { p: Vec; r: Vec };

const QUARTER = Math.PI / 2;
const GAP = 0.54;

/** The logo comes apart into its four tiles, which regroup in these shapes. */
const formations = {
  mark: [
    { p: [-GAP, GAP, 0], r: [0, 0, 0] },
    { p: [GAP, GAP, 0], r: [0, 0, -QUARTER] },
    { p: [GAP, -GAP, 0], r: [0, 0, -QUARTER * 2] },
    { p: [-GAP, -GAP, 0], r: [0, 0, -QUARTER * 3] },
  ],
  burst: [
    { p: [-1.5, 0.7, -0.6], r: [0.9, 0.7, 0.4] },
    { p: [0.7, 1.05, 0.9], r: [-0.7, 0.9, -1.1] },
    { p: [1.5, -0.55, -1.2], r: [0.6, -1, -2.6] },
    { p: [-0.5, -1, 0.7], r: [-1, -0.6, -4.4] },
  ],
  stack: [
    { p: [0, 0, 1.2], r: [0, 0, 0.3] },
    { p: [0, 0, 0.4], r: [0, 0, 0.1 - QUARTER] },
    { p: [0, 0, -0.4], r: [0, 0, -0.1 - QUARTER * 2] },
    { p: [0, 0, -1.2], r: [0, 0, -0.3 - QUARTER * 3] },
  ],
  carousel: [
    { p: [0, 0, 1.15], r: [0, 0, 0] },
    { p: [1.15, 0, 0], r: [0, QUARTER, -QUARTER] },
    { p: [0, 0, -1.15], r: [0, QUARTER * 2, -QUARTER * 2] },
    { p: [-1.15, 0, 0], r: [0, QUARTER * 3, -QUARTER * 3] },
  ],
  helix: [
    { p: [0.35, 1.65, 0], r: [1.2, 0.2, 0] },
    { p: [-0.35, 0.55, 0.3], r: [1.2, 0.7, -QUARTER] },
    { p: [0.35, -0.55, 0], r: [1.2, 1.2, -QUARTER * 2] },
    { p: [-0.35, -1.65, 0.3], r: [1.2, 1.7, -QUARTER * 3] },
  ],
} satisfies Record<string, Part[]>;

type Pose = {
  shape: keyof typeof formations;
  /** Position on screen, -1 to 1 from left to right and bottom to top. */
  at: [number, number];
  /** The same for screens too narrow to have free space beside the text. */
  narrow: [number, number];
  /** Height of the logo as a share of the screen. */
  size: number;
  turn: Vec;
  /** Keeps turning instead of swaying. */
  spin?: boolean;
  /** Stays put on screen. Otherwise it scrolls along with its section, clear of the text. */
  hold?: boolean;
};

/** One per element with a matching data-scene, in page order. */
const poses: Record<string, Pose> = {
  hero: {
    shape: "mark",
    at: [0.54, 0.02],
    narrow: [0.66, -0.36],
    size: 0.5,
    turn: [0.3, -0.6, 0.12],
  },
  example: {
    shape: "burst",
    at: [0.54, 0.02],
    narrow: [0.4, 0.56],
    size: 0.3,
    turn: [0.2, 0.5, 0.3],
  },
  features: {
    shape: "helix",
    at: [0.6, 0.12],
    narrow: [0.55, 0.5],
    size: 0.24,
    turn: [0.1, 1.6, -0.35],
  },
  steps: {
    shape: "stack",
    at: [0.56, 0.06],
    narrow: [0.8, 0.26],
    size: 0.28,
    turn: [-0.95, 3.1, 0.6],
  },
  pricing: {
    shape: "mark",
    at: [0.5, 0.8],
    narrow: [0.5, 0.6],
    size: 0.24,
    turn: [0.5, 5.6, 0.3],
  },
  faq: {
    shape: "carousel",
    at: [-0.6, -0.34],
    narrow: [0, -1.6],
    size: 0.24,
    turn: [0.42, 6.3, 0],
    spin: true,
    hold: true,
  },
  closing: {
    shape: "mark",
    at: [0, 0.52],
    narrow: [0, 0.44],
    size: 0.26,
    turn: [0.22, 5.85, 0.08],
    hold: true,
  },
};

/** Small companions. `depth` sets how fast each one drifts past while scrolling. */
const drifters: {
  kind: "pearl" | "ring" | "pill" | "tile";
  x: number;
  y: number;
  depth: number;
  size: number;
}[] = [
  { kind: "pearl", x: 0.14, y: 0.66, depth: -2, size: 0.2 },
  { kind: "ring", x: 0.97, y: -0.55, depth: 1, size: 0.32 },
  { kind: "pill", x: 0.97, y: 0.72, depth: -1, size: 0.24 },
  { kind: "tile", x: -0.97, y: -1.1, depth: -1, size: 0.3 },
  { kind: "pearl", x: 0.75, y: -1.5, depth: 1.5, size: 0.15 },
  { kind: "ring", x: -0.97, y: -2.3, depth: -2, size: 0.4 },
  { kind: "pearl", x: 0.97, y: -2.9, depth: 0, size: 0.24 },
  { kind: "pill", x: -0.97, y: -3.5, depth: 1, size: 0.22 },
  { kind: "tile", x: 0.97, y: -4.1, depth: -1, size: 0.28 },
  { kind: "ring", x: -0.97, y: -4.4, depth: -2, size: 0.3 },
  { kind: "pearl", x: -0.97, y: -5.2, depth: 1, size: 0.2 },
];

/**
 * Same outline as TILE in components/logo.tsx, one unit wide, but domed like a cushion:
 * curved faces catch the light where flat ones would look like plastic.
 */
function tileGeometry() {
  const RINGS = 40;
  const SIDES = 160;
  const THICKNESS = 0.21;
  const positions: number[] = [];
  const index: number[] = [];

  for (const side of [1, -1]) {
    const start = positions.length / 3;
    for (let ring = 0; ring <= RINGS; ring++) {
      // Closer together near the rim, where the surface bends the most
      const r = Math.sin((ring / RINGS) * QUARTER);
      const z = side * THICKNESS * Math.pow(1 - Math.pow(r, 3.2), 0.5);
      for (let i = 0; i < SIDES; i++) {
        const angle = (i / SIDES) * Math.PI * 2;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        // Two opposite corners are round, the other two almost square
        const n = c * s < 0 ? 2 : 9;
        const edge = 0.5 / Math.pow(Math.abs(c) ** n + Math.abs(s) ** n, 1 / n);
        positions.push(c * edge * r, s * edge * r, z);
      }
    }
    for (let ring = 0; ring < RINGS; ring++) {
      for (let i = 0; i < SIDES; i++) {
        const next = (i + 1) % SIDES;
        const p0 = start + ring * SIDES + i;
        const p1 = start + ring * SIDES + next;
        const q0 = p0 + SIDES;
        const q1 = p1 + SIDES;
        if (side > 0) index.push(p0, q0, q1, p0, q1, p1);
        else index.push(p0, q1, q0, p0, p1, q1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  const smooth = mergeVertices(geometry, 1e-4);
  smooth.computeVertexNormals();
  geometry.dispose();
  return smooth;
}

/** Studio lighting made of a few glowing panels, for the reflections. */
function studioEnvironment(renderer: WebGLRenderer) {
  const room = new Scene();
  const plane = new PlaneGeometry(1, 1);
  const panel = (
    color: string,
    power: number,
    p: Vec,
    w: number,
    h: number,
  ) => {
    const material = new MeshBasicMaterial({
      color: new Color(color).multiplyScalar(power),
      side: DoubleSide,
    });
    const mesh = new Mesh(plane, material);
    mesh.position.set(...p);
    mesh.scale.set(w, h, 1);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
    return material;
  };
  room.background = new Color("#030a1f");
  const materials = [
    panel("#ffffff", 10, [0, 6, 3], 6, 1.2),
    panel("#bfe6ff", 7, [-5, 2, 5], 1.2, 6),
    panel("#3b7bff", 8, [6, -1, 2], 2.4, 6),
    panel("#ffffff", 6, [2.6, 1.4, 7], 0.5, 4),
    panel("#8b6bff", 7, [-2, -6, 3], 7, 1.6),
    panel("#4fd0ff", 5, [0, 1, -7], 8, 3),
  ];
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  plane.dispose();
  materials.forEach((m) => m.dispose());
  return target;
}

const FOV = 28;
const CAMERA_Z = 13;
const VIEW_HEIGHT = 2 * CAMERA_Z * Math.tan(degToRad(FOV / 2));
/** Height of the assembled logo in scene units. */
const MARK_HEIGHT = GAP * 2 + 1;

export function startScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const environment = studioEnvironment(renderer);
  const scene = new Scene();
  scene.environment = environment.texture;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAMERA_Z;

  const key = new DirectionalLight("#ffffff", 1.6);
  key.position.set(3, 5, 6);
  scene.add(key, new AmbientLight("#4a7dff", 0.35));

  const gloss = (color: string) =>
    new MeshPhysicalMaterial({
      color,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 1,
      iridescenceIOR: 1.45,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 420,
    });
  // The logo has its own materials because it fades and the companions do not
  const faces = [gloss("#7cc8ff"), gloss("#1d55ea")];
  faces.forEach((m) => (m.transparent = true));
  const light = gloss("#7cc8ff");
  const deep = gloss("#1d55ea");
  const dark = gloss("#0a1b4d");

  const tile = tileGeometry();
  const logo = new Group();
  const tiles = formations.mark.map((_, i) => {
    const mesh = new Mesh(tile, faces[i % 2]);
    logo.add(mesh);
    return mesh;
  });
  scene.add(logo);

  const shapes: Record<(typeof drifters)[number]["kind"], BufferGeometry> = {
    pearl: new SphereGeometry(0.5, 48, 32),
    ring: new TorusGeometry(0.42, 0.14, 24, 64),
    pill: new CapsuleGeometry(0.26, 0.55, 12, 32),
    tile,
  };
  const small = drifters.map((d, i) => {
    const mesh = new Mesh(shapes[d.kind], [dark, light, deep][i % 3]);
    scene.add(mesh);
    return mesh;
  });

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let aspect = 1;
  let narrow = false;
  let viewport = 1;
  let stops: { y: number; pose: Pose }[] = [];

  const measure = () => {
    viewport = window.innerHeight;
    narrow = window.innerWidth < 1024;
    const { clientWidth: w, clientHeight: h } = canvas;
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, narrow ? 1.25 : 1.5),
    );
    renderer.setSize(w, h, false);

    // Each pose is reached when its element is in the middle of the screen
    const furthest = document.documentElement.scrollHeight - viewport;
    stops = [...document.querySelectorAll<HTMLElement>("[data-scene]")]
      .flatMap((el) => {
        const pose = poses[el.dataset.scene!];
        const box = el.getBoundingClientRect();
        const y = box.top + window.scrollY + box.height / 2 - viewport / 2;
        return pose ? [{ y: clamp(y, 0, furthest), pose }] : [];
      })
      .sort((a, b) => a.y - b.y);
    if (still.matches) render(0, 0);
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  let clock = 0;
  let scroll = still.matches ? 0 : window.scrollY;
  const from = { position: new Vector3(), rotation: new Euler() };

  function render(dt: number, targetScroll: number) {
    clock += dt;
    // Trails the page slightly, which gives the objects some weight
    scroll = dt ? damp(scroll, targetScroll, 7, dt) : targetScroll;
    pointer.x = damp(pointer.x, pointer.tx, 4, dt);
    pointer.y = damp(pointer.y, pointer.ty, 4, dt);

    const next = stops.findIndex((s) => s.y > scroll);
    const b = stops[next === -1 ? stops.length - 1 : next];
    const a = stops[next === -1 ? stops.length - 1 : Math.max(0, next - 1)];
    if (!a || !b) return;
    const t =
      a === b ? 0 : smoothstep((scroll - a.y) / (b.y - a.y), 0.12, 0.88);
    const mix = (from: number, to: number) => lerp(from, to, t);

    const halfHeight = VIEW_HEIGHT / 2;
    const halfWidth = halfHeight * aspect;
    // Distance scrolled past each pose, so the logo travels with its section
    const drift = (stop: typeof a) =>
      stop.pose.hold ? 0 : ((scroll - stop.y) / viewport) * 1.7;
    const pa = narrow ? a.pose.narrow : a.pose.at;
    const pb = narrow ? b.pose.narrow : b.pose.at;
    // Between two poses it swings out to the screen edge and fades, clear of the text
    const crossing = a === b ? 0 : Math.sin(t * Math.PI);
    const away = Math.min(1, crossing * 1.25);
    const side = pa[0] < 0 ? -1 : 1;
    faces.forEach((m) => (m.opacity = 1 - (narrow ? 0.85 : 0.7) * away));
    logo.position.set(
      lerp(mix(pa[0], pb[0]), side * (narrow ? 1.15 : 1.04), away) * halfWidth,
      mix(pa[1] + drift(a), pb[1] + drift(b)) * halfHeight +
        Math.sin(clock * 0.9) * 0.09,
      0,
    );
    logo.scale.setScalar(
      (mix(a.pose.size, b.pose.size) * VIEW_HEIGHT * (narrow ? 0.5 : 1)) /
        MARK_HEIGHT,
    );
    const spin = mix(a.pose.spin ? 1 : 0, b.pose.spin ? 1 : 0);
    logo.rotation.set(
      mix(a.pose.turn[0], b.pose.turn[0]) +
        Math.sin(clock * 0.6) * 0.08 +
        pointer.y * 0.22,
      mix(a.pose.turn[1], b.pose.turn[1]) +
        Math.sin(clock * 0.45) * 0.22 +
        pointer.x * 0.35 +
        spin * ((clock * 0.5) % (Math.PI * 2)),
      mix(a.pose.turn[2], b.pose.turn[2]),
    );

    tiles.forEach((mesh, i) => {
      const x = formations[a.pose.shape][i]!;
      const y = formations[b.pose.shape][i]!;
      from.position.fromArray(x.p);
      mesh.position.fromArray(y.p);
      mesh.position.lerpVectors(from.position, mesh.position, t);
      // An extra push outwards midway, so the tiles never pass through each other
      const push = 1 + crossing * 0.45;
      mesh.position.multiplyScalar(push);
      mesh.position.z += Math.sin(clock * 1.1 + i * 1.7) * 0.05;
      mesh.rotation.set(
        mix(x.r[0], y.r[0]),
        mix(x.r[1], y.r[1]),
        mix(x.r[2], y.r[2]),
      );
    });

    drifters.forEach((d, i) => {
      const mesh = small[i]!;
      const near = CAMERA_Z / (CAMERA_Z - d.depth);
      const speed = 0.75 * near;
      mesh.position.set(
        ((d.x * (narrow ? 1.1 : 1)) / near) * halfWidth +
          Math.sin(clock * 0.4 + i) * 0.1 -
          pointer.x * 0.12 * near,
        ((d.y + (scroll / viewport) * speed * 1.1) / near) * halfHeight +
          Math.sin(clock * 0.7 + i * 2) * 0.12,
        d.depth,
      );
      mesh.rotation.set(
        clock * 0.2 + i + scroll * 0.0012,
        clock * 0.26 + i * 2,
        scroll * 0.0009,
      );
      mesh.scale.setScalar(d.size * (narrow ? 1.1 : 1.6));
      mesh.visible = !narrow || i % 2 === 1;
    });

    renderer.render(scene, camera);
  }

  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    render(dt, window.scrollY);
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (still.matches) return render(0, 0);
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  resize.observe(document.body); // sections move when the FAQ opens
  still.addEventListener("change", sync);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  measure();
  sync();
  canvas.style.opacity = "1";

  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    still.removeEventListener("change", sync);
    window.removeEventListener("pointermove", onPointerMove);
    Object.values(shapes).forEach((g) => g.dispose());
    [...faces, light, deep, dark].forEach((m) => m.dispose());
    environment.dispose();
    renderer.dispose();
  };
}
