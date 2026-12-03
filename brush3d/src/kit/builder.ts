import * as THREE from 'three';
import type { MaterialKind } from '../renderer/materials';
import type { TreeSpec } from '../renderer/trees';

/** How a painted surface is painted: colour drift (0..1+), brush scale (strokes per metre), stroke angle (radians), rim light. */
export type Paint = readonly [variation: number, brush: number, angle: number, rim: number];

export const PLAIN: Paint = [0, 1, 0, 0];

/** Growable Float32Array buffer: avoids 8-byte JS number[] overhead while building large scenes. */
class FloatBuf {
  data = new Float32Array(256);
  length = 0;
  private grow(need: number) {
    if (need <= this.data.length) return;
    let cap = this.data.length;
    while (cap < need) cap = Math.max(cap + 256, Math.ceil(cap * 1.5));
    const next = new Float32Array(cap);
    next.set(this.data.subarray(0, this.length));
    this.data = next;
  }
  push1(a: number) { this.grow(this.length + 1); this.data[this.length++] = a; }
  push2(a: number, b: number) {
    const n = this.length; this.grow(n + 2);
    this.data[n] = a; this.data[n + 1] = b; this.length = n + 2;
  }
  push3(a: number, b: number, c: number) {
    const n = this.length; this.grow(n + 3);
    this.data[n] = a; this.data[n + 1] = b; this.data[n + 2] = c; this.length = n + 3;
  }
  push4(a: number, b: number, c: number, d: number) {
    const n = this.length; this.grow(n + 4);
    this.data[n] = a; this.data[n + 1] = b; this.data[n + 2] = c; this.data[n + 3] = d; this.length = n + 4;
  }
  slice() { return this.data.slice(0, this.length); }
}

/** Growable Uint32Array buffer for triangle indices. */
class UintBuf {
  data = new Uint32Array(256);
  length = 0;
  private grow(need: number) {
    if (need <= this.data.length) return;
    let cap = this.data.length;
    while (cap < need) cap = Math.max(cap + 256, Math.ceil(cap * 1.5));
    const next = new Uint32Array(cap);
    next.set(this.data.subarray(0, this.length));
    this.data = next;
  }
  push1(a: number) { this.grow(this.length + 1); this.data[this.length++] = a; }
  push3(a: number, b: number, c: number) {
    const n = this.length; this.grow(n + 3);
    this.data[n] = a; this.data[n + 1] = b; this.data[n + 2] = c; this.length = n + 3;
  }
  push6(a: number, b: number, c: number, d: number, e: number, f: number) {
    const n = this.length; this.grow(n + 6);
    this.data[n] = a; this.data[n + 1] = b; this.data[n + 2] = c;
    this.data[n + 3] = d; this.data[n + 4] = e; this.data[n + 5] = f;
    this.length = n + 6;
  }
  view() { return this.data.subarray(0, this.length); }
  slice() { return this.data.slice(0, this.length); }
}

/** Growable Float64Array buffer for positions read back at Float64 precision by markTree/heightsSince before Float32 upload. */
class Float64Buf {
  data = new Float64Array(256);
  length = 0;
  private grow(need: number) {
    if (need <= this.data.length) return;
    let cap = this.data.length;
    while (cap < need) cap = Math.max(cap + 256, Math.ceil(cap * 1.5));
    const next = new Float64Array(cap);
    next.set(this.data.subarray(0, this.length));
    this.data = next;
  }
  push3(a: number, b: number, c: number) {
    const n = this.length; this.grow(n + 3);
    this.data[n] = a; this.data[n + 1] = b; this.data[n + 2] = c; this.length = n + 3;
  }
  toFloat32() { return new Float32Array(this.data.subarray(0, this.length)); }
}

/** Accumulates one mesh's vertices with the attributes its material kind reads. */
export class MeshBuilder {
  private pos = new Float64Buf(); private nrm = new FloatBuf(); private col = new FloatBuf(); private paint = new FloatBuf();
  private uv = new FloatBuf(); private extra: FloatBuf | null; private index = new UintBuf();
  /** Each vertex's tree for the wind (its foot's x and z, its height, how much of the crown's movement the vertex takes); zero
   * where it isn't part of one. Wood and leaves only. */
  private tree: FloatBuf | null;
  /**
   * Each vertex's tree, as an index into `trees` (the renderer renumbers them across meshes; see BrushRenderer.add), or -1
   * for none: what a tree is made of, to sway with it and to go with it (BrushRenderer.removeTree).
   */
  private treeId: FloatBuf | null;
  private readonly trees: TreeSpec[] = [];
  /**
   * Each vertex's part (ModelSet, Soil-n-Silo#205): 1 + its index among the set's parts, 0 for none. Inked and planted
   * meshes, and smoke (its puffs' chimney) only.
   */
  private parts: UintBuf | null;
  private anyPart = false;
  /** The part the vertices made from here on are of (see `parts`). */
  part = 0;
  private readonly extraName: string | null;
  private readonly extraSize: number;

  readonly kind: MaterialKind;

  constructor(kind: MaterialKind) {
    this.kind = kind;
    const cards = kind === 'foliage' || kind === 'smoke';
    this.extraName = cards ? 'aCard' : kind === 'grass' ? 'aBlade' : null;
    this.extraSize = cards || kind === 'grass' ? 4 : 0;
    this.extra = this.extraSize > 0 ? new FloatBuf() : null;
    this.tree = kind === 'paint' || kind === 'foliage' ? new FloatBuf() : null;
    this.treeId = this.tree ? new FloatBuf() : null;
    this.parts = kind === 'ink' || kind === 'paint' || kind === 'smoke' ? new UintBuf() : null;
  }

  get vertexCount() { return this.pos.length / 3; }

  vertex(p: THREE.Vector3Like, n: THREE.Vector3Like, c: THREE.Color, paint: Paint, uv: [number, number] = [0, 0], extra: number[] = []) {
    this.pos.push3(p.x, p.y, p.z); this.nrm.push3(n.x, n.y, n.z); this.col.push3(c.r, c.g, c.b);
    this.paint.push4(paint[0], paint[1], paint[2], paint[3]); this.uv.push2(uv[0], uv[1]);
    if (this.extra) this.extra.push4(extra[0] ?? 0, extra[1] ?? 0, extra[2] ?? 0, extra[3] ?? 0);
    this.tree?.push4(0, 0, 0, 0);
    this.treeId?.push1(-1);
    if (this.parts) { this.parts.push1(this.part); if (this.part > 0) this.anyPart = true; }
    return this.vertexCount - 1;
  }

  /**
   * Makes the vertices from 'start' on part of one tree, so they move in the wind with it; 'share' says how much of the
   * top's movement a vertex takes, from its height.
   */
  markTree(start: number, t: TreeSpec, share: (y: number) => number) {
    if (!this.tree || !this.treeId) throw new Error(`a ${this.kind} mesh has no trees`);
    const id = this.trees.push(t) - 1;
    const td = this.tree.data, tid = this.treeId.data, pd = this.pos.data;
    for (let i = start; i < this.vertexCount; i++) {
      td[i * 4] = t.x; td[i * 4 + 1] = t.z; td[i * 4 + 2] = t.height; td[i * 4 + 3] = share(pd[i * 3 + 1]);
      tid[i] = id;
    }
  }

  /** The tree marked last (markTree), if any. */
  get lastTree(): TreeSpec | undefined { return this.trees[this.trees.length - 1]; }

  /**
   * Makes the vertices from `start` on that are part of no tree yet part of `t` without moving them in the wind (the leaves
   * fallen round it): they go with it when it's taken out (BrushRenderer.removeTree).
   */
  own(start: number, t: TreeSpec) {
    if (!this.treeId || start >= this.vertexCount) return;
    let id = this.trees.indexOf(t);
    if (id < 0) id = this.trees.push(t) - 1;
    const tid = this.treeId.data;
    for (let i = start; i < this.vertexCount; i++) if (tid[i] < 0) tid[i] = id;
  }

  /** The heights of the vertices from 'start' on. */
  heightsSince(start: number) {
    const ys: number[] = [], pd = this.pos.data;
    for (let i = start; i < this.vertexCount; i++) ys.push(pd[i * 3 + 1]);
    return ys;
  }

  tri(a: number, b: number, c: number) { this.index.push3(a, b, c); }
  quad(a: number, b: number, c: number, d: number) { this.index.push6(a, b, c, a, c, d); }

  /** Appends a three.js geometry (indexed or not), transformed, in one colour. */
  addGeometry(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, c: THREE.Color, paint: Paint) {
    const g = geo.index ? geo : geo;
    const p = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv');
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    const v = new THREE.Vector3(), w = new THREE.Vector3();
    const base = this.vertexCount;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      w.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.vertex(v, w, c, paint, uv ? [uv.getX(i), uv.getY(i)] : [0, 0]);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.index.push1(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.index.push1(base + i);
  }

  /** Whether any vertex is of a part. */
  get hasParts() { return this.anyPart; }

  /**
   * The mesh. `slots` gives each part's slot in the renderer's parts (Parts.add, by the index the vertices carry): the
   * mesh's vertices then carry their part's slot + 1 (aPart) and its geometry the slots it draws (userData.parts, held by
   * the renderer while it's added). Without it the parts are drawn where they rest, as part of the mesh.
   */
  build(slots?: readonly number[]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos.toFloat32(), 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm.slice(), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col.slice(), 3));
    g.setAttribute('aPaint', new THREE.Float32BufferAttribute(this.paint.slice(), 4));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv.slice(), 2));
    if (this.extraName && this.extra) g.setAttribute(this.extraName, new THREE.Float32BufferAttribute(this.extra.slice(), this.extraSize));
    if (this.tree) g.setAttribute('aTree', new THREE.Float32BufferAttribute(this.tree.slice(), 4));
    if (this.treeId) { g.setAttribute('aTreeId', new THREE.Float32BufferAttribute(this.treeId.slice(), 1)); g.userData.trees = this.trees; }
    if (slots && this.parts && this.hasParts) {
      const used = new Set<number>(), src = this.parts.view(), out = new Float32Array(src.length);
      for (let i = 0; i < src.length; i++) {
        const p = src[i];
        if (!p) continue;
        used.add(slots[p - 1]);
        out[i] = slots[p - 1] + 1;
      }
      g.setAttribute('aPart', new THREE.Float32BufferAttribute(out, 1));
      g.userData.parts = used;
    }
    if (this.vertexCount > 65535) g.setIndex(new THREE.Uint32BufferAttribute(this.index.slice(), 1));
    else g.setIndex(new THREE.Uint16BufferAttribute(new Uint16Array(this.index.view()), 1));
    return g;
  }
}

/** A seeded random number generator (mulberry32), so scenes are the same every load. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D simplex noise for building scenes, in [-1, 1].
const GRAD = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
const PERM = (() => {
  const r = rng(1337), p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return [...p, ...p];
})();
export function noise2(x: number, y: number) {
  const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
  const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s);
  const t = (i + j) * G2, x0 = x - (i - t), y0 = y - (j - t);
  const [i1, j1] = x0 > y0 ? [1, 0] : [0, 1];
  const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
  const ii = i & 255, jj = j & 255;
  const corner = (gx: number, gy: number, h: number) => {
    let t0 = 0.5 - gx * gx - gy * gy;
    if (t0 < 0) return 0;
    const g = GRAD[h % 8];
    t0 *= t0;
    return t0 * t0 * (g[0] * gx + g[1] * gy);
  };
  return 70 * (corner(x0, y0, PERM[ii + PERM[jj]]) + corner(x1, y1, PERM[ii + i1 + PERM[jj + j1]]) + corner(x2, y2, PERM[ii + 1 + PERM[jj + 1]]));
}

export const srgb = (hex: number) => new THREE.Color(hex);

/** One leafy dab: a camera-facing card the foliage material shapes into a brush mark. */
export function addDab(b: MeshBuilder, p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, size: number, seed: number, paint: Paint) {
  const i0 = b.vertex(p, n, c, paint, [0, 0], [-1, -1, size, seed]);
  b.vertex(p, n, c, paint, [0, 0], [1, -1, size, seed]);
  b.vertex(p, n, c, paint, [0, 0], [1, 1, size, seed]);
  b.vertex(p, n, c, paint, [0, 0], [-1, 1, size, seed]);
  b.quad(i0, i0 + 1, i0 + 2, i0 + 3);
}
