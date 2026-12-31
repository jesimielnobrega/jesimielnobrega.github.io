import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SystemId } from '../content';

export interface Place { id: SystemId; name: string; logo: string; tone: string; dark?: boolean }

export interface CityEvents {
  /** O táxi parou junto a um sistema. */
  onArrive: (id: SystemId) => void;
  /** O táxi voltou a andar. */
  onLeave: () => void;
  onTick?: (x: number, z: number, heading: number, kmh: number) => void;
}

/** Ruas: três na vertical e três na horizontal. */
export const VX = [-38, 0, 38];
export const HZ = [-28, 0, 28];
export const HALF = { x: 62, z: 50 };
const ROAD = 9;

/** `at` é o centro do edifício; `stop`, o ponto da rua onde o táxi encosta; `cam`, de onde a câmara o mostra; `eye`, a altura para onde olha. */
export const SITES: Record<SystemId, { at: [number, number]; turn: number; stop: [number, number]; cam: [number, number, number]; eye: number }> = {
  etp: { at: [-19, -40], turn: 0, stop: [-19, -28], cam: [0, 12, -9], eye: 6 },
  ipel: { at: [19, -40], turn: 0, stop: [19, -28], cam: [0, 12, -8], eye: 7 },
  sipe: { at: [-19, -13], turn: 0, stop: [-19, 0], cam: [-1, 12, 18], eye: 5 },
  piga: { at: [19, -13], turn: 0, stop: [19, 0], cam: [1, 12, 18], eye: 5 },
  reprogest: { at: [-19, 15], turn: 0, stop: [-19, 28], cam: [-10, 11, 52], eye: 3 },
  sge: { at: [19, 15], turn: 0, stop: [19, 28], cam: [7, 15, 60], eye: 11 },
  ipil: { at: [51, 0], turn: -Math.PI / 2, stop: [38, 13], cam: [30, 13, 31], eye: 3 },
};

const START = { x: 0, z: 40, heading: Math.PI };

type V2 = [number, number];
const gap = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Encosta um ponto qualquer à rua mais próxima. */
function snap([x, z]: V2): V2 {
  const vx = VX.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  const hz = HZ.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a));
  const cz = Math.max(HZ[0], Math.min(x === 0 && z > HZ[2] ? 44 : HZ[2], z));
  const cx = Math.max(VX[0], Math.min(VX[2], x));
  const v: V2 = [vx, cz], h: V2 = [cx, hz];
  return gap([x, z], v) < gap([x, z], h) ? v : h;
}

/** Dijkstra sobre os cruzamentos, com a partida e o destino acrescentados às ruas onde estão. */
export function route(from: V2, to: V2): V2[] {
  const a = snap(from), b = snap(to);
  const nodes: V2[] = [a, b, ...VX.flatMap((x) => HZ.map((z): V2 => [x, z]))];
  const same = (p: V2, q: V2) => (p[0] === q[0] && VX.includes(p[0])) || (p[1] === q[1] && HZ.includes(p[1]));
  const cost = nodes.map((_, i) => (i ? Infinity : 0)), prev = nodes.map(() => -1), done = new Set<number>();
  for (;;) {
    let u = -1;
    nodes.forEach((_, i) => { if (!done.has(i) && cost[i] < (u < 0 ? Infinity : cost[u])) u = i; });
    if (u < 0 || u === 1) break;
    done.add(u);
    nodes.forEach((n, i) => {
      if (done.has(i) || !same(nodes[u], n)) return;
      const c = cost[u] + gap(nodes[u], n) + 3;
      if (c < cost[i]) { cost[i] = c; prev[i] = u; }
    });
  }
  const path: V2[] = [];
  for (let i = 1; i >= 0; i = prev[i]) path.unshift(nodes[i]);
  return path;
}

export class City {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  /** Árvores que encolhem quando tapam o táxi. */
  private shy: { mesh: THREE.InstancedMesh; i: number; x: number; z: number; turn: number; size: number; s: number }[] = [];
  /** Edifícios em caixa, só para saber em qual se tocou. */
  private hits: THREE.Mesh[] = [];
  /** Todas as peças opacas partilham este material: a cor vai nos vértices. */
  private solid = new THREE.MeshLambertMaterial({ vertexColors: true });
  private camera = new THREE.PerspectiveCamera(42, 1, 0.5, 420);
  private mats = new Map<string, THREE.MeshLambertMaterial>();
  private glass = new THREE.MeshLambertMaterial({ color: '#27324f' });
  private lamp = new THREE.MeshLambertMaterial({ color: '#fff3cf' });
  private sea = new THREE.MeshLambertMaterial({ color: '#1b5fa8', flatShading: true });
  private hemi = new THREE.HemisphereLight('#ffffff', '#6b7fae', 1.6);
  private sun = new THREE.DirectionalLight('#ffffff', 2.4);
  private beam!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private blobs!: THREE.InstancedMesh;
  private tide = { value: 0 };
  private taxi = new THREE.Group();
  private wheels: THREE.Object3D[] = [];
  private pins: { id: SystemId; sprite: THREE.Sprite; y: number }[] = [];
  private rings: { id: SystemId; mesh: THREE.Mesh; x: number; z: number }[] = [];
  private solids: { x: number; z: number; w: number; d: number; id?: SystemId }[] = [];
  private traffic: { g: THREE.Group; path: V2[]; s: number; v: number }[] = [];
  private clouds!: THREE.InstancedMesh;
  private sky: THREE.Vector3[] = [];
  private o = new THREE.Object3D();
  private pos = new THREE.Vector2(START.x, START.z);
  private heading = START.heading;
  private speed = 0;
  private path: V2[] = [];
  private goal?: SystemId;
  private here?: SystemId;
  private driving = false;
  private lookAt = new THREE.Vector3();
  private raf = 0;
  private last = 0;
  private time = 0;
  private spent = 0;
  private count = 0;
  private skip = 0;
  private ratio: number;
  private alive = true;
  private keys = new Set<string>();
  /** Manípulo: x vira, y acelera (-1 a 1). */
  stick = { x: 0, y: 0 };

  constructor(private canvas: HTMLCanvasElement, places: Place[], private ev: CityEvents, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.ratio = Math.min(devicePixelRatio, 1.5);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.shadowMap.enabled = true;
    // As sombras dos edifícios não mudam: calculam-se uma vez e não a cada imagem.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    addEventListener('keydown', this.down);
    addEventListener('keyup', this.up);
    addEventListener('blur', this.clear);
    this.places = places;
  }
  private places: Place[] = [];

  /** Monta a cidade aos bocados, com uma folga entre cada um, para a página continuar a responder. */
  async build() {
    const rest = () => new Promise<void>((ok) => setTimeout(ok, 16));
    const steps = [
      () => this.ground(), () => this.buildings(), () => this.filler(), () => this.makeTaxi(), () => this.makeTraffic(), () => this.makePins(this.places), () => this.lights(),
      () => this.bake(this.scene, true),
      () => { this.setNight(document.documentElement.classList.contains('dark')); this.reset(); this.camera.position.set(40, 60, 90); this.camera.updateMatrixWorld(); },
    ];
    for (const step of steps) { if (!this.alive) return; step(); await rest(); }
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    this.renderer.shadowMap.needsUpdate = true;
    this.built = true;
  }
  private built = false;

  // Construção

  private mat(color: string, extra: THREE.MeshLambertMaterialParameters = {}) {
    const key = color + JSON.stringify(extra);
    let m = this.mats.get(key);
    if (!m) { m = new THREE.MeshLambertMaterial({ color, ...extra }); this.mats.set(key, m); }
    return m;
  }

  private add(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number, cast = true) {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? this.mat(color) : color);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /** Caixa assente em `y`. */
  private box(p: THREE.Object3D, w: number, h: number, d: number, color: string | THREE.Material, x = 0, y = 0, z = 0, cast = true) {
    return this.add(p, new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, cast);
  }

  private cyl(p: THREE.Object3D, r0: number, r1: number, h: number, color: string | THREE.Material, x = 0, y = 0, z = 0, seg = 16) {
    return this.add(p, new THREE.CylinderGeometry(r0, r1, h, seg), color, x, y + h / 2, z);
  }

  private windows(p: THREE.Object3D, cols: number, rows: number, w: number, h: number, stepX: number, stepY: number, x: number, y: number, z: number, ry = 0) {
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h), this.glass, cols * rows);
    const g = new THREE.Object3D(), m = new THREE.Matrix4();
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) mesh.setMatrixAt(c * rows + r, m.makeTranslation((c - (cols - 1) / 2) * stepX, r * stepY, 0));
    g.add(mesh);
    g.position.set(x, y, z);
    g.rotation.y = ry;
    p.add(g);
  }

  private ground() {
    const s = this.scene;
    const shape = new THREE.Shape(), X = HALF.x, Z = HALF.z, r = 16;
    shape.moveTo(-X + r, -Z); shape.lineTo(X - r, -Z); shape.quadraticCurveTo(X, -Z, X, -Z + r);
    shape.lineTo(X, Z - r); shape.quadraticCurveTo(X, Z, X - r, Z); shape.lineTo(-X + r, Z);
    shape.quadraticCurveTo(-X, Z, -X, Z - r); shape.lineTo(-X, -Z + r); shape.quadraticCurveTo(-X, -Z, -X + r, -Z);
    const slab = (scale: number, y: number, depth: number, color: string) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
      const m = new THREE.Mesh(g, this.mat(color));
      m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.set(scale, scale, 1); m.receiveShadow = true;
      s.add(m);
    };
    slab(1.07, -0.5, 2, '#ecd29a');
    slab(1, 0, 1.4, '#7fb27a');
    const strip = (w: number, d: number, x: number, z: number, y: number, color: string) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.mat(color));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; s.add(m);
    };
    const wide = VX[2] * 2 + ROAD, deep = HZ[2] * 2 + ROAD, walk = 2.6;
    for (const z of HZ) strip(wide + walk * 2, ROAD + walk * 2, 0, z, 0.02, '#c9cbd3');
    for (const x of VX) strip(ROAD + walk * 2, deep + walk * 2, x, 0, 0.03, '#c9cbd3');
    strip(ROAD + walk * 2, 18, 0, 40, 0.03, '#c9cbd3');
    for (const z of HZ) strip(wide, ROAD, 0, z, 0.05, '#3a3f4d');
    for (const x of VX) strip(ROAD, deep, x, 0, 0.06, '#3a3f4d');
    strip(ROAD + 8, 16, 0, 39, 0.055, '#3a3f4d');
    const dash: [number, number, boolean][] = [];
    for (const z of HZ) for (let x = VX[0] + 8; x < VX[2] - 5; x += 5) if (VX.every((v) => Math.abs(v - x) > 7)) dash.push([x, z, true]);
    for (const x of VX) for (let z = HZ[0] + 8; z < HZ[2] - 5; z += 5) if (HZ.every((v) => Math.abs(v - z) > 7)) dash.push([x, z, false]);
    const lines = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.4, 0.28), this.mat('#f4f5f8'), dash.length);
    const o = new THREE.Object3D();
    dash.forEach(([x, z, h], i) => { o.position.set(x, 0.085, z); o.rotation.set(-Math.PI / 2, 0, h ? 0 : Math.PI / 2); o.updateMatrix(); lines.setMatrixAt(i, o.matrix); });
    s.add(lines);
    const zebra: [number, number, boolean][] = [];
    for (const x of VX) for (const z of HZ) for (const e of [-1, 1]) for (let k = -3; k <= 3; k++) {
      if (Math.abs(x + e * 6.4) < VX[2] + 1) zebra.push([x + e * 6.4, z + k * 1.15, true]);
      if (Math.abs(z + e * 6.4) < HZ[2] + 1) zebra.push([x + k * 1.15, z + e * 6.4, false]);
    }
    const zeb = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.2, 0.6), this.mat('#f4f5f8'), zebra.length);
    zebra.forEach(([x, z, h], i) => { o.position.set(x, 0.09, z); o.rotation.set(-Math.PI / 2, 0, h ? 0 : Math.PI / 2); o.updateMatrix(); zeb.setMatrixAt(i, o.matrix); });
    s.add(zeb);
    // As ondas são calculadas na placa gráfica.
    this.sea.onBeforeCompile = (sh) => {
      sh.uniforms.tide = this.tide;
      sh.vertexShader = 'uniform float tide;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(position.x * .09 + tide) * .35 + cos(position.y * .11 + tide * .8) * .35;');
    };
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 520, 44, 44), this.sea);
    sea.rotation.x = -Math.PI / 2; sea.position.y = -1.9; sea.userData.live = true;
    s.add(sea);
  }

  private site(id: SystemId, w: number, d: number) {
    const { at, turn } = SITES[id], g = new THREE.Group();
    g.position.set(at[0], 0, at[1]); g.rotation.y = turn; g.userData.id = id;
    this.scene.add(g);
    const side = Math.abs(Math.sin(turn)) > 0.5;
    this.solids.push({ x: at[0], z: at[1], w: side ? d : w, d: side ? w : d, id });
    const tall = { ipel: 17, sge: 26, sipe: 15, piga: 15, etp: 14 }[id as string] ?? 10;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(side ? d : w, tall, side ? w : d)); hit.position.set(at[0], tall / 2, at[1]); hit.userData.id = id; hit.updateMatrixWorld(); this.hits.push(hit);
    return g;
  }

  private buildings() {
    // Acesso ETP: um ministério, com escadaria, colunas e frontão
    let g = this.site('etp', 24, 12);
    for (let i = 0; i < 3; i++) this.box(g, 24 - i * 0.9, 0.5, 13 - i * 1.4, '#e8e2d6', 0, i * 0.5, 0);
    this.box(g, 19, 7.5, 7.5, '#f6efe2', 0, 1.5, -1);
    for (let i = 0; i < 6; i++) this.cyl(g, 0.55, 0.65, 7, '#ffffff', -7.5 + i * 3, 1.5, 4, 12);
    this.box(g, 20.5, 1.1, 11, '#f08a1c', 0, 9, 0);
    const tri = new THREE.Shape([new THREE.Vector2(-10.2, 0), new THREE.Vector2(10.2, 0), new THREE.Vector2(0, 4)]);
    const ped = this.add(g, new THREE.ExtrudeGeometry(tri, { depth: 10, bevelEnabled: false }), '#fff8ec', 0, 10.1, -5);
    ped.castShadow = true;
    this.windows(g, 5, 2, 1.5, 2, 3, 3.1, 0, 4, 2.8);
    this.box(g, 0.18, 8, 0.18, '#d5d9e2', 11, 1.5, 4);
    this.box(g, 3.4, 1, 0.08, '#d3202c', 12.7, 8.4, 4); this.box(g, 3.4, 1, 0.08, '#15151a', 12.7, 7.4, 4);

    // IPEL: torres em degraus, como um gráfico de barras
    g = this.site('ipel', 22, 12);
    this.box(g, 22, 0.8, 11, '#dfe6f2', 0, 0, 0);
    [5, 8, 11.5, 15].forEach((h, i) => {
      this.box(g, 4.4, h, 7.5, i % 2 ? '#5f93d6' : '#cfe0f7', -7.6 + i * 5, 0.8, 0);
      this.windows(g, 2, Math.floor(h / 2.4), 1.2, 1.3, 1.9, 2.3, -7.6 + i * 5, 2.4, 3.78);
      this.box(g, 4.7, 0.5, 7.8, '#2f5fa8', -7.6 + i * 5, h + 0.8, 0);
    });

    // SIPE: gabinete provincial, com cúpula
    g = this.site('sipe', 22, 11);
    this.box(g, 22, 0.7, 11.5, '#dfe6f2', 0, 0, 0);
    for (const x of [-7.5, 7.5]) { this.box(g, 7, 6, 8, '#eef3ff', x, 0.7, 0); this.box(g, 7.5, 0.6, 8.5, '#2b57c4', x, 6.7, 0); this.windows(g, 3, 2, 1.2, 1.5, 2, 2.4, x, 2.6, 4.04); }
    this.box(g, 9, 8, 9.5, '#ffffff', 0, 0.7, 0);
    this.windows(g, 3, 2, 1.4, 2, 2.6, 3, 0, 3, 4.78);
    this.cyl(g, 3.8, 4.1, 2, '#e9eefb', 0, 8.7, 0, 24);
    this.add(g, new THREE.SphereGeometry(3.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#4d86f5', 0, 10.7, 0);
    this.cyl(g, 0.12, 0.3, 2.4, '#ffd166', 0, 14.2, 0, 8);

    // PIGA: escola em U, com torre do relógio e pátio
    g = this.site('piga', 24, 13);
    this.box(g, 24, 5.5, 5, '#fdf6ff', 0, 0, -4); this.box(g, 24.6, 0.7, 5.6, '#6a56d8', 0, 5.5, -4);
    for (const x of [-9.7, 9.7]) { this.box(g, 4.6, 5.5, 8, '#fdf6ff', x, 0, 2); this.box(g, 5.2, 0.7, 8.6, '#6a56d8', x, 5.5, 2); this.windows(g, 2, 2, 1.1, 1.3, 1.9, 2.4, x, 1.8, 6.04); }
    this.windows(g, 5, 2, 1.5, 1.4, 2.6, 2.5, 0, 1.7, -1.46);
    this.box(g, 4, 11, 4, '#ffffff', 0, 0, -3); this.add(g, new THREE.ConeGeometry(3.4, 3.4, 4), '#6a56d8', 0, 12.7, -3).rotation.y = Math.PI / 4;
    const face = this.cyl(g, 1.25, 1.25, 0.2, '#23264a', 0, 8.6, -0.92, 24); face.rotation.x = Math.PI / 2;
    this.box(g, 0.16, 0.95, 0.1, '#ffffff', 0, 8.7, -0.75); this.box(g, 0.7, 0.16, 0.1, '#ffffff', 0.3, 8.6, -0.75);
    this.box(g, 13.5, 0.12, 6.5, '#e79a6b', 0, 0, 2.6, false);
    for (const x of [-5.4, 5.4]) { this.cyl(g, 0.1, 0.1, 3.4, '#8f96aa', x, 0, 2.6, 8); this.box(g, 0.15, 1.2, 1.8, '#ffffff', x, 2.6, 2.6); }

    // SGE: torre de escritórios
    g = this.site('sge', 18, 13);
    this.box(g, 18, 3.4, 12, '#e6f1f6', 0, 0, 0); this.windows(g, 6, 1, 2, 1.8, 2.7, 1, 0, 1.6, 6.04);
    this.box(g, 9.5, 22, 8, '#0f6e93', -1.5, 3.4, -0.5); this.windows(g, 4, 8, 1.5, 1.6, 2.1, 2.5, -1.5, 6, 3.54); this.windows(g, 3, 8, 1.6, 1.6, 2.3, 2.5, 3.29, 6, -0.5, Math.PI / 2); this.windows(g, 3, 8, 1.6, 1.6, 2.3, 2.5, -6.29, 6, -0.5, -Math.PI / 2);
    this.box(g, 4.6, 14, 6, '#17a5d0', 5.4, 3.4, -0.8); this.windows(g, 2, 5, 1.2, 1.5, 1.9, 2.4, 5.4, 5.6, 2.24);
    this.box(g, 10, 0.7, 8.5, '#ff9c1a', -1.5, 25.4, -0.5); this.cyl(g, 0.1, 0.1, 4, '#d5d9e2', -1.5, 26, -0.5, 6);

    // REPROGEST: a loja da esquina, com toldo às cores da impressão
    g = this.site('reprogest', 18, 12);
    this.box(g, 17, 6.4, 9, '#fff7fb', 0, 0, -1); this.box(g, 17.8, 0.8, 9.8, '#1c1c24', 0, 6.4, -1);
    this.windows(g, 1, 1, 9.5, 3, 1, 1, -2, 2.1, 3.54); this.box(g, 2.6, 4, 0.2, '#ee2a92', 5.6, 0, 3.6);
    ['#00a7e1', '#ee2a92', '#ffd21c', '#1c1c24', '#00a7e1', '#ee2a92', '#ffd21c'].forEach((c, i) => { const a = this.box(g, 2.3, 0.22, 3.4, c, -6.9 + i * 2.3, 4.1, 5); a.rotation.x = 0.28; });
    for (let i = 0; i < 9; i++) this.box(g, 3.4, 0.28, 2.5, i % 2 ? '#ffffff' : '#e7e9f2', 4 + (i % 3) * 0.1, 7.2 + i * 0.29, -1).rotation.y = (i % 4) * 0.09;
    this.box(g, 4, 2, 2.6, '#4a5068', -4, 7.2, -1.5); this.box(g, 3.2, 0.3, 1.6, '#00a7e1', -4, 9.2, -1.5);

    // IPIL: oficina com telhado em serra e chaminé
    g = this.site('ipil', 24, 12);
    this.box(g, 22, 6, 9.5, '#c96a3a', 0, 0, 0); this.windows(g, 6, 1, 2.2, 2.4, 3.3, 1, 0, 3.4, 4.79);
    const saw = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(5.5, 0), new THREE.Vector2(0, 3.2)]);
    for (let i = 0; i < 4; i++) this.add(g, new THREE.ExtrudeGeometry(saw, { depth: 9.5, bevelEnabled: false }), i % 2 ? '#f0d9c8' : '#ffe9da', -11 + i * 5.5, 6, -4.75);
    this.cyl(g, 0.9, 1.2, 12, '#8d4a28', 9, 0, -3, 14); this.cyl(g, 1.1, 1.1, 0.8, '#ffffff', 9, 10.4, -3, 14);
    const gear = new THREE.Group(); gear.position.set(-6.5, 3.4, 5.2); g.add(gear);
    const wheel = this.cyl(gear, 1.7, 1.7, 0.5, '#ffb02e', 0, -0.25, 0, 20); wheel.rotation.x = Math.PI / 2; wheel.position.y = 0;
    for (let i = 0; i < 8; i++) { const t = this.box(gear, 0.7, 0.8, 0.5, '#ffb02e'); const a = (i / 8) * Math.PI * 2; t.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); t.rotation.z = a + Math.PI / 2; }
    gear.userData.spin = 0.5; gear.userData.live = true; this.bake(gear); this.spinners.push(gear);
  }
  private spinners: THREE.Object3D[] = [];

  private filler() {
    const house = (x: number, z: number, c: string, roof: string, h = 4, w = 7, d = 6) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); this.scene.add(g);
      this.box(g, w, h, d, c); this.box(g, w + 0.6, 0.5, d + 0.6, roof, 0, h, 0);
      this.windows(g, 2, Math.max(1, Math.floor(h / 3)), 1.3, 1.3, 2.8, 2.6, 0, 2, d / 2 + 0.03);
      this.solids.push({ x, z, w, d });
    };
    ([[-53, -27, '#ffd9a8', '#c2562f', 5], [-53, -15, '#bfe3d6', '#2f7d6b', 4], [-53, -2, '#ffe9b8', '#d08a2a', 7], [-53, 11, '#f6c6c0', '#a8403c', 4], [-53, 25, '#cfe0f7', '#3d63a8', 6],
      [-45, 41, '#ffe9b8', '#c2562f', 4], [-32, 42, '#d9d2f5', '#6a56d8', 6], [32, 42, '#bfe3d6', '#2f7d6b', 5], [46, 40, '#ffd9a8', '#a8403c', 4], [53, 24, '#f6c6c0', '#c2562f', 6], [53, -26, '#cfe0f7', '#3d63a8', 5]] as const)
      .forEach(([x, z, c, r, h]) => house(x, z, c, r, h));

    const trunk: V2[] = [], palm: V2[] = [];
    for (let x = -50; x <= 50; x += 9) { palm.push([x, -47.8]); if (Math.abs(x) > 28) palm.push([x, 47.4]); }
    for (const x of [-7.8, 7.8]) for (const z of [-20, -8, 8, 20]) trunk.push([x, z]);
    trunk.push([-31, -8], [-31, 8], [31, -8], [31, 20], [-31, 20], [-44.5, -34], [44.5, 14], [45, -16], [-46, 33], [-45, -8], [-45, 4]);
    const round = new THREE.IcosahedronGeometry(2, 0), leaf = new THREE.ConeGeometry(0.7, 4.2, 4);
    leaf.rotateX(Math.PI / 2); leaf.translate(0, 0, 2); leaf.scale(1, 0.25, 1);
    ['#3f9a5b', '#58b368', '#2f8250'].forEach((c, v) => {
      const g = new THREE.Group();
      this.cyl(g, 0.28, 0.38, 2.6, '#7a5638', 0, 0, 0, 7);
      this.add(g, round, this.mat(c, { flatShading: true }), 0, 3.9, 0);
      this.plant(g, trunk.flatMap(([x, z], i) => (i % 3 === v ? [[x, z, i, 0.84 + ((i * 37) % 10) / 24]] : [])));
    });
    const p = new THREE.Group();
    this.cyl(p, 0.2, 0.36, 6, '#8c6a45', 0, 0, 0, 6).rotation.z = 0.06;
    for (let k = 0; k < 7; k++) { const l = this.add(p, leaf, '#4aa564', -0.35, 6, 0); l.rotation.set(0.35, (k / 7) * Math.PI * 2, 0, 'YXZ'); }
    this.plant(p, palm.map(([x, z], i) => [x, z, i * 1.3, 1]));
    // Um imbondeiro na rotunda da paragem
    const b = new THREE.Group();
    this.cyl(b, 1.1, 2, 6, '#a08066', 0, 0, 0, 9);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, r = this.cyl(b, 0.2, 0.5, 3.6, '#a08066', Math.cos(a) * 1.5, 5.3, Math.sin(a) * 1.5, 6); r.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); this.add(b, round, this.mat('#6fae5c', { flatShading: true }), Math.cos(a) * 3.1, 8.6, Math.sin(a) * 3.1).scale.set(0.75, 0.42, 0.75); }
    this.plant(b, [[-9.5, 36, 0, 1]]);
    this.solids.push({ x: -9.5, z: 36, w: 3.4, d: 3.4 });

    for (const x of VX) for (const z of [-14, 14]) { this.cyl(this.scene, 0.1, 0.14, 5.4, '#5b6278', x + 6, 0, z, 6); this.box(this.scene, 1.6, 0.18, 0.4, '#5b6278', x + 5.3, 5.3, z); this.add(this.scene, new THREE.SphereGeometry(0.34, 10, 8), this.lamp, x + 4.7, 5.2, z, false); }
    // Paragem de táxis
    this.box(this.scene, 6, 0.3, 2.6, '#2f6fd6', 9.8, 3.4, 37); for (const x of [7.2, 12.4]) this.box(this.scene, 0.2, 3.4, 0.2, '#e8ecf6', x, 0, 37.8); this.box(this.scene, 4.6, 0.5, 0.9, '#ffffff', 9.8, 0.6, 37.6);
    this.solids.push({ x: 9.8, z: 37.4, w: 6, d: 2.6 });

    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) this.add(c, round, this.mat('#ffffff', { flatShading: true }), k * 3 - 4, (k % 2) * 0.8, (k % 3) - 1, false).scale.set(1.4, 0.8, 1.1);
    this.bake(c);
    this.clouds = new THREE.InstancedMesh((c.children[0] as THREE.Mesh).geometry, this.solid, 6);
    this.clouds.frustumCulled = false; this.clouds.userData.live = true; this.scene.add(this.clouds);
    for (let i = 0; i < 6; i++) this.sky.push(new THREE.Vector3(-90 + i * 34, 38 + (i % 3) * 5, -60 + ((i * 53) % 90)));
  }

  /** Repete a mesma árvore em vários sítios com um só desenho. */
  private plant(g: THREE.Group, at: number[][]) {
    this.bake(g);
    const mesh = new THREE.InstancedMesh((g.children[0] as THREE.Mesh).geometry, this.solid, at.length);
    mesh.castShadow = mesh.receiveShadow = true; mesh.userData.live = true;
    this.scene.add(mesh);
    at.forEach(([x, z, turn, size], i) => { const t = { mesh, i, x, z, turn, size, s: 1 }; this.shy.push(t); this.stand(t); });
  }

  private stand(t: { mesh: THREE.InstancedMesh; i: number; x: number; z: number; turn: number; size: number; s: number }) {
    const o = this.o; o.position.set(t.x, 0, t.z); o.rotation.set(0, t.turn, 0); o.scale.setScalar(Math.max(0.0001, t.size * t.s)); o.updateMatrix();
    t.mesh.setMatrixAt(t.i, o.matrix); t.mesh.instanceMatrix.needsUpdate = true;
  }

  /**
   * Junta as peças de um grupo numa só malha por material. A cidade tem centenas de caixas,
   * e cada malha separada custa um pedido de desenho em cada imagem.
   */
  private bake(root: THREE.Object3D, shadows = false) {
    root.updateMatrixWorld(true);
    const back = new THREE.Matrix4().copy(root.matrixWorld).invert(), at = new THREE.Matrix4(), one = new THREE.Matrix4();
    const lots = new Map<string, { mat: THREE.Material; cast: boolean; geos: THREE.BufferGeometry[] }>(), old: THREE.Mesh[] = [];
    const visit = (n: THREE.Object3D) => {
      if (n !== root && n.userData.live) return;
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        const src = m.material as THREE.MeshLambertMaterial, own = src === this.glass || src === this.lamp, cast = shadows && m.castShadow && !own;
        const key = src === this.glass ? 'glass' : src === this.lamp ? 'lamp' : cast ? 'cast' : 'flat';
        if (!lots.has(key)) lots.set(key, { mat: own ? src : this.solid, cast, geos: [] });
        const many = (m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh) : undefined;
        for (let i = 0; i < (many?.count ?? 1); i++) {
          at.multiplyMatrices(back, m.matrixWorld);
          if (many) { many.getMatrixAt(i, one); at.multiply(one); }
          const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
          for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
          g.applyMatrix4(at);
          if (src.flatShading) g.computeVertexNormals();
          if (!own) {
            const c = new Float32Array(g.attributes.position.count * 3);
            for (let k = 0; k < c.length; k += 3) { c[k] = src.color.r; c[k + 1] = src.color.g; c[k + 2] = src.color.b; }
            g.setAttribute('color', new THREE.BufferAttribute(c, 3));
          }
          lots.get(key)!.geos.push(g);
        }
        old.push(m);
      }
      n.children.forEach(visit);
    };
    visit(root);
    old.forEach((m) => { m.removeFromParent(); m.geometry.dispose(); });
    lots.forEach(({ mat, cast, geos }) => {
      const m = new THREE.Mesh(mergeGeometries(geos), mat);
      m.castShadow = cast; m.receiveShadow = true; m.userData.live = true;
      geos.forEach((g) => g.dispose()); root.add(m);
    });
  }

  /** Um Hiace azul e branco. */
  private van(g: THREE.Group, low: string, high: string) {
    this.box(g, 2.5, 1.15, 5.6, low, 0, 0.55, 0);
    this.box(g, 2.5, 0.25, 5.6, high, 0, 1.7, 0);
    this.box(g, 2.36, 0.95, 5, this.glass, 0, 1.9, -0.12);
    this.box(g, 2.44, 0.3, 5.1, high, 0, 2.82, -0.12);
    for (const z of [-1.7, 0, 1.6]) this.box(g, 2.42, 0.95, 0.24, high, 0, 1.9, z);
    this.box(g, 2.56, 0.3, 0.2, '#d9dee9', 0, 0.55, 2.8); this.box(g, 2.56, 0.3, 0.2, '#d9dee9', 0, 0.55, -2.8);
    for (const x of [-0.85, 0.85]) { this.box(g, 0.5, 0.32, 0.1, this.lamp, x, 1.15, 2.81, false); this.box(g, 0.4, 0.32, 0.1, '#e5383b', x, 1.15, -2.81, false); }
    const tyre = new THREE.CylinderGeometry(0.52, 0.52, 0.4, 14); tyre.rotateZ(Math.PI / 2);
    const out: THREE.Object3D[] = [];
    for (const x of [-1.15, 1.15]) for (const z of [-1.75, 1.75]) { const w = this.add(g, tyre, '#1b1d26', x, 0.52, z); this.box(w, 0.44, 0.34, 0.34, '#c8cedb', 0, -0.17, 0, false); out.push(this.pivot(g, w)); }
    return out;
  }

  /** Passa uma peça que roda para um grupo próprio, para o resto se poder juntar. */
  private pivot(parent: THREE.Object3D, w: THREE.Mesh) {
    const g = new THREE.Group(); g.position.copy(w.position); w.position.set(0, 0, 0); g.add(w); parent.add(g);
    const keep = g.position.clone(); g.position.set(0, 0, 0); this.bake(g); g.position.copy(keep); g.userData.live = true;
    return g;
  }

  private makeTaxi() {
    this.wheels = this.van(this.taxi, '#1f6fe0', '#ffffff');
    this.box(this.taxi, 1.5, 0.42, 0.7, '#ffd21c', 0, 3.12, 0.9);
    this.bake(this.taxi); this.taxi.userData.live = true;
    this.taxi.scale.setScalar(1.15);
    this.scene.add(this.taxi);
    // A luz dos faróis é uma mancha no chão: um foco a sério custaria luz em cada ponto do ecrã.
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d')!, l = x.createRadialGradient(64, 256, 8, 64, 236, 236);
    l.addColorStop(0, 'rgba(255,236,190,.95)'); l.addColorStop(0.35, 'rgba(255,232,180,.42)'); l.addColorStop(1, 'rgba(255,228,170,0)');
    x.fillStyle = l; x.beginPath(); x.moveTo(40, 256); x.lineTo(88, 256); x.lineTo(128, 0); x.lineTo(0, 0); x.fill();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(9, 15); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI);
    this.beam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }));
    this.beam.position.set(0, 0.12, 10); this.beam.userData.live = true; this.taxi.add(this.beam);
    // Sombra dos carros
    const d = document.createElement('canvas'); d.width = d.height = 64;
    const y = d.getContext('2d')!, r = y.createRadialGradient(32, 32, 12, 32, 32, 32);
    r.addColorStop(0, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = r; y.fillRect(0, 0, 64, 64);
    const floor = new THREE.PlaneGeometry(4.6, 8.4); floor.rotateX(-Math.PI / 2);
    this.blobs = new THREE.InstancedMesh(floor, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(d), transparent: true, depthWrite: false }), 6);
    this.blobs.frustumCulled = false; this.blobs.userData.live = true; this.scene.add(this.blobs);
  }

  private blob(i: number, g: THREE.Object3D, k: number) {
    const o = this.o; o.position.set(g.position.x - 0.35, 0.1, g.position.z - 0.35); o.rotation.set(0, g.rotation.y, 0); o.scale.setScalar(k); o.updateMatrix(); this.blobs.setMatrixAt(i, o.matrix);
  }

  private makeTraffic() {
    const loops: V2[][] = [[[-40, -30], [40, -30], [40, 30], [-40, 30]], [[-2, -26], [-2, 26], [-36, 26], [-36, -26]], [[36, 2], [2, 2], [2, 26], [36, 26]]];
    ([['#e5533d', 0, 0], ['#f2b632', 0, 0.35], ['#ffffff', 1, 0.2], ['#3fae7a', 2, 0.5], ['#8a7bf0', 0, 0.7]] as const).forEach(([c, l, s]) => {
      const g = new THREE.Group();
      this.box(g, 2.1, 0.9, 4.3, c, 0, 0.45, 0); this.box(g, 1.9, 0.8, 2.3, this.glass, 0, 1.35, -0.2); this.box(g, 1.94, 0.14, 2.2, c, 0, 2.12, -0.2);
      const t = new THREE.CylinderGeometry(0.45, 0.45, 0.35, 12); t.rotateZ(Math.PI / 2);
      for (const x of [-1, 1]) for (const z of [-1.35, 1.35]) this.add(g, t, '#1b1d26', x, 0.45, z);
      for (const x of [-0.7, 0.7]) this.box(g, 0.4, 0.25, 0.1, this.lamp, x, 0.8, 2.16, false);
      this.bake(g); g.userData.live = true; this.scene.add(g); this.traffic.push({ g, path: loops[l], s, v: 7 + s * 4 });
    });
  }

  private makePins(places: Place[]) {
    const ringGeo = new THREE.RingGeometry(2.6, 3.3, 40); ringGeo.rotateX(-Math.PI / 2);
    places.forEach((p) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 300;
      const x = c.getContext('2d')!, tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = new Image();
      const draw = () => {
        x.clearRect(0, 0, 512, 300);
        x.font = '700 58px "Space Grotesk Variable", sans-serif';
        const label = p.name.replace('Portal do ', '');
        const w = Math.max(190, x.measureText(label).width + 60), l = 256 - w / 2;
        x.fillStyle = p.tone; x.beginPath(); x.moveTo(232, 262); x.lineTo(280, 262); x.lineTo(256, 298); x.fill();
        x.beginPath(); x.roundRect(l, 0, w, 266, 40); x.fill();
        x.fillStyle = p.dark ? '#0c0c0f' : '#fff'; x.beginPath(); x.roundRect(256 - 74, 14, 148, 148, 30); x.fill();
        if (img.complete && img.width) { const s = Math.min(116 / img.width, 116 / img.height); x.drawImage(img, 256 - (img.width * s) / 2, 88 - (img.height * s) / 2, img.width * s, img.height * s); }
        x.fillStyle = '#0a0d1a'; x.textAlign = 'center'; x.fillText(label, 256, 230);
        tex.needsUpdate = true;
        if (this.still) this.frame(0);
      };
      img.onload = draw; img.src = `./assets/logos/${p.logo}`;
      document.fonts?.ready.then(draw);
      draw();
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false, fog: false }));
      const { at, stop } = SITES[p.id], y = { etp: 20, ipel: 22, sipe: 21, piga: 20, sge: 33, reprogest: 16, ipil: 18 }[p.id as string] ?? 18;
      sprite.position.set(at[0], y, at[1]); sprite.scale.set(13, 7.6, 1); sprite.renderOrder = 5; sprite.userData.id = p.id;
      sprite.userData.live = true; this.scene.add(sprite); this.pins.push({ id: p.id, sprite, y });
      const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: p.tone, transparent: true, opacity: 0.9, toneMapped: false }));
      mesh.position.set(stop[0], 0.12, stop[1]); mesh.userData.live = true; this.scene.add(mesh); this.rings.push({ id: p.id, mesh, x: stop[0], z: stop[1] });
    });
  }

  private lights() {
    this.sun.position.set(46, 70, 38); this.sun.castShadow = true;
    const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.bias = -0.0006; s.normalBias = 0.05;
    Object.assign(s.camera, { left: -76, right: 76, top: 72, bottom: -72, near: 10, far: 190 });
    this.scene.add(this.hemi, this.sun);
  }

  // Comandos

  setNight(night: boolean) {
    const sky = night ? '#0b1030' : '#a9dcff';
    this.scene.background = new THREE.Color(sky);
    this.scene.fog = new THREE.Fog(sky, 130, 290);
    this.hemi.color.set(night ? '#7f95ff' : '#ffffff'); this.hemi.groundColor.set(night ? '#1c2350' : '#8fa886'); this.hemi.intensity = night ? 1.15 : 2.5;
    this.sun.color.set(night ? '#9db2ff' : '#fff2d8'); this.sun.intensity = night ? 1.1 : 2.7;
    this.glass.color.set(night ? '#ffcf7a' : '#3b5f8f'); this.glass.emissive.set(night ? '#ffb648' : '#000000'); this.glass.emissiveIntensity = night ? 0.95 : 0;
    this.lamp.emissive.set(night ? '#ffe6a3' : '#000000'); this.lamp.emissiveIntensity = night ? 2.4 : 0;
    this.sea.color.set(night ? '#132a6b' : '#2b8fd0');
    this.beam.visible = night;
    if (this.still) this.frame(0);
  }

  size() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 58 : 42;
    this.camera.updateProjectionMatrix();
    this.frame(0);
  }

  drive(on: boolean) { this.driving = on; if (!on) { this.clear(); this.path = []; this.goal = undefined; } if (this.still && on) this.start(true); }

  reset() { this.pos.set(START.x, START.z); this.heading = START.heading; this.speed = 0; this.path = []; this.here = undefined; this.goal = undefined; this.place(); }

  goTo(id: SystemId) {
    if (this.here === id && Math.abs(this.speed) < 1) { this.ev.onArrive(id); return; }
    this.goal = id;
    this.path = route([this.pos.x, this.pos.y], SITES[id].stop);
    if (this.path.length > 1 && gap(this.path[0], [this.pos.x, this.pos.y]) < 5) this.path.shift();
  }

  /** O que está debaixo do dedo: um letreiro ou um edifício. */
  hit(clientX: number, clientY: number): SystemId | undefined {
    const r = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const pin = ray.intersectObjects(this.pins.map((p) => p.sprite))[0];
    if (pin) return pin.object.userData.id;
    const hit = ray.intersectObjects(this.hits)[0];
    if (hit) return hit.object.userData.id;
    return undefined;
  }

  // Ciclo

  start(force = false) { if ((this.still && !force) || this.raf || !this.alive) return; this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    // Enquanto é só cenário, uma imagem em cada duas chega; a conduzir, usa todas.
    if (!this.driving && (this.skip ^= 1)) return;
    const dt = (now - this.last) / 1000; this.last = now;
    if (dt < 0.25) { this.spent += dt; this.count++; }
    // Placas lentas: baixa a resolução antes de baixar a fluidez.
    if (this.count >= 40) {
      const mean = this.spent / this.count; this.spent = this.count = 0;
      if (mean > (this.driving ? 0.021 : 0.042) && this.ratio > 0.6) { this.ratio = Math.max(0.6, this.ratio * 0.8); this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight, false); }
    }
    this.frame(Math.min(dt, 0.05));
  };

  private down = (e: KeyboardEvent) => {
    if (!this.driving || (e.target as HTMLElement)?.closest?.('input,[role=listbox],[role=combobox]')) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { e.preventDefault(); this.keys.add(k); }
  };
  private up = (e: KeyboardEvent) => { this.keys.delete(e.key.toLowerCase()); };
  private clear = () => { this.keys.clear(); this.stick = { x: 0, y: 0 }; };

  private move(dt: number) {
    const k = (...n: string[]) => (n.some((x) => this.keys.has(x)) ? 1 : 0);
    let gas = k('arrowup', 'w') - k('arrowdown', 's') + this.stick.y, steer = k('arrowleft', 'a') - k('arrowright', 'd') - this.stick.x;
    if (Math.abs(gas) > 0.15 || Math.abs(steer) > 0.3) { this.path = []; this.goal = undefined; }
    let top = 24;
    if (this.path.length) {
      const [tx, tz] = this.path[0], d = gap([tx, tz], [this.pos.x, this.pos.y]), end = this.path.length === 1;
      if (d < (end ? 1.6 : 4.6)) { this.path.shift(); if (end) { this.speed *= 0.2; gas = 0; } }
      else {
        const want = Math.atan2(tx - this.pos.x, tz - this.pos.y), off = Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading));
        steer = Math.max(-1, Math.min(1, off * 2.6));
        top = Math.abs(off) > 0.5 ? 7 : end ? Math.max(4, Math.min(20, d * 1.3)) : Math.max(9, Math.min(21, d * 1.6));
        gas = this.speed < top ? 1 : -0.7;
      }
    }
    gas = Math.max(-1, Math.min(1, gas)); steer = Math.max(-1, Math.min(1, steer));
    this.speed += gas * (gas * this.speed < 0 ? 44 : 22) * dt;
    if (Math.abs(gas) < 0.1) this.speed *= Math.exp(-2.4 * dt);
    this.speed = Math.max(-8, Math.min(24, this.speed));
    if (Math.abs(this.speed) < 0.05) this.speed = 0;
    const grip = Math.min(1, Math.abs(this.speed) / 7) * Math.sign(this.speed);
    this.heading += steer * 2.5 * grip * dt;
    this.pos.x += Math.sin(this.heading) * this.speed * dt;
    this.pos.y += Math.cos(this.heading) * this.speed * dt;
    for (const s of this.solids) {
      const dx = this.pos.x - s.x, dz = this.pos.y - s.z, ox = s.w / 2 + 1.7 - Math.abs(dx), oz = s.d / 2 + 1.7 - Math.abs(dz);
      if (ox > 0 && oz > 0) { if (ox < oz) this.pos.x += Math.sign(dx) * ox; else this.pos.y += Math.sign(dz) * oz; this.speed *= 0.86; }
    }
    this.pos.x = Math.max(-HALF.x + 3, Math.min(HALF.x - 3, this.pos.x)); this.pos.y = Math.max(-HALF.z + 3, Math.min(HALF.z - 3, this.pos.y));
    this.taxi.rotation.z = -steer * grip * 0.05; this.taxi.rotation.x = -gas * 0.018;
    this.wheels.forEach((w, i) => { w.rotation.order = 'YXZ'; w.rotation.x += (this.speed * dt) / 0.6; w.rotation.y = i % 2 ? steer * 0.4 : 0; });
    const near = this.rings.find((r) => gap([r.x, r.z], [this.pos.x, this.pos.y]) < 4.4);
    if (this.here && near?.id !== this.here) { this.here = undefined; this.ev.onLeave(); }
    if (near && near.id !== this.here && Math.abs(this.speed) < 4.5 && !(this.goal && this.goal !== near.id)) { this.here = near.id; this.goal = undefined; this.path = []; this.speed *= 0.3; this.ev.onArrive(near.id); }
  }

  private place() { this.taxi.position.set(this.pos.x, 0.05, this.pos.y); this.taxi.rotation.y = this.heading; this.taxi.rotation.order = 'YXZ'; }

  private frame(dt: number) {
    if (!this.built) return;
    this.time += dt;
    const t = this.time;
    if (this.driving) this.move(dt);
    this.place();
    for (const c of this.traffic) {
      const p = c.path, len = p.reduce((s, a, i) => s + gap(a, p[(i + 1) % p.length]), 0);
      c.s = (c.s + (c.v * dt) / len) % 1;
      let d = c.s * len;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], l = gap(a, b);
        if (d <= l) {
          c.g.position.set(a[0] + ((b[0] - a[0]) * d) / l, 0.05, a[1] + ((b[1] - a[1]) * d) / l);
          const want = Math.atan2(b[0] - a[0], b[1] - a[1]), off = Math.atan2(Math.sin(want - c.g.rotation.y), Math.cos(want - c.g.rotation.y));
          c.g.rotation.y += dt ? off * Math.min(1, dt * 7) : off;
          break;
        }
        d -= l;
      }
    }
    this.pins.forEach((p, i) => { p.sprite.position.y = p.y + Math.sin(t * 1.6 + i) * 0.5; const far = this.camera.position.distanceTo(p.sprite.position), s = Math.max(6.4, Math.min(17, far * 0.15)); p.sprite.scale.set(s, s * 0.586, 1); });
    this.rings.forEach((r, i) => { const k = 1 + Math.sin(t * 3 + i) * 0.09 + (r.id === this.goal ? 0.25 : 0); r.mesh.scale.set(k, 1, k); });
    this.spinners.forEach((s) => { s.rotation.z += dt * s.userData.spin; });
    this.sky.forEach((c, i) => { c.x += dt * (1 + i * 0.15); if (c.x > 120) c.x = -120; this.o.position.copy(c); this.o.rotation.set(0, 0, 0); this.o.scale.setScalar(1); this.o.updateMatrix(); this.clouds.setMatrixAt(i, this.o.matrix); });
    this.clouds.instanceMatrix.needsUpdate = true;
    this.blob(5, this.taxi, 1.1); this.traffic.forEach((c, i) => this.blob(i, c.g, 0.82)); this.blobs.instanceMatrix.needsUpdate = true;
    this.tide.value = t;

    const cam = this.camera, tall = cam.aspect < 1;
    if (this.driving) {
      const back = tall ? 25 : 21, up = tall ? 21 : 13.5, show = this.here && Math.abs(this.speed) < 1 ? SITES[this.here] : undefined;
      const want = show ? new THREE.Vector3(...show.cam) : new THREE.Vector3(this.pos.x - Math.sin(this.heading) * back, up, this.pos.y - Math.cos(this.heading) * back);
      // No telefone o cartão tapa a parte de baixo, por isso a câmara recua e olha mais para baixo.
      if (show && tall) want.add(new THREE.Vector3((show.cam[0] - show.at[0]) * 0.55, 9, (show.cam[2] - show.at[1]) * 0.55));
      const look = show ? new THREE.Vector3((show.at[0] * 2 + show.stop[0]) / 3, show.eye - (tall ? 7 : 3), (show.at[1] * 2 + show.stop[1]) / 3) : new THREE.Vector3(this.pos.x + Math.sin(this.heading) * 7, 3.6, this.pos.y + Math.cos(this.heading) * 7);
      const f = dt ? 1 - Math.exp(-dt * (show ? 1.8 : 2.7)) : 0;
      cam.position.lerp(want, f); this.lookAt.lerp(look, dt ? 1 - Math.exp(-dt * 4) : 0);
      this.ev.onTick?.(this.pos.x, this.pos.y, this.heading, Math.abs(this.speed) * 2.4);
    } else {
      const a = 0.55 + Math.sin(t * 0.12) * 0.55, r = tall ? 150 : 112;
      cam.position.set(Math.sin(a) * r, tall ? 96 : 60, Math.cos(a) * r); this.lookAt.set(0, 2, tall ? 2 : 4);
    }
    const ax = cam.position.x, az = cam.position.z, dx = this.pos.x - ax, dz = this.pos.y - az, len = dx * dx + dz * dz || 1;
    for (const o of this.shy) {
      const k = Math.min(1, ((o.x - ax) * dx + (o.z - az) * dz) / len), on = Math.max(0, k);
      const hide = this.driving && k < 0.93 && Math.hypot(o.x - ax - dx * on, o.z - az - dz * on) < (o.s < 0.99 ? 7.5 : 6);
      const goal = hide ? 0 : 1;
      if (o.s === goal) continue;
      o.s += (goal - o.s) * (dt ? 1 - Math.exp(-dt * 7) : 1);
      if (Math.abs(goal - o.s) < 0.01) o.s = goal;
      this.stand(o);
    }
    cam.lookAt(this.lookAt);
    this.renderer.render(this.scene, cam);
  }

  dispose() {
    this.alive = false; this.stop();
    removeEventListener('keydown', this.down); removeEventListener('keyup', this.up); removeEventListener('blur', this.clear);
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); });
    this.mats.forEach((m) => m.dispose()); [this.solid, this.glass, this.lamp, this.sea].forEach((m) => m.dispose()); this.renderer.dispose();
  }
}
