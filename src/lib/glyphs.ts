import * as THREE from "three";

/* ──────────────────────────────────────────────────────────────────────
 *  Bold geometric glyph library — thick "mass" letterforms.
 *  Each letter is authored as chunky polygon strokes on a cap-height
 *  grid (baseline y=0, cap height H). Curved letters use squared
 *  geometric approximations for the Anton/Impact aesthetic.
 *
 *  Every polygon is extruded into a beveled 3D stroke so words render
 *  as real architectural block letterforms.
 * ──────────────────────────────────────────────────────────────────── */

export const H = 2.4;
export const LETTER_GAP = 0.3;

export type Poly = [number, number][];
export interface Glyph {
  w: number;
  polys: Poly[];
}

export const GLYPHS: Record<string, Glyph> = {
  A: {
    w: 1.65,
    polys: [
      // left leg
      [[0, 0], [0.55, 0], [1.0, 2.4], [0.58, 2.4]],
      // right leg
      [[1.65, 0], [1.1, 0], [0.65, 2.4], [1.07, 2.4]],
      // crossbar
      [[0.3, 0.85], [1.35, 0.85], [1.35, 1.3], [0.3, 1.3]],
    ],
  },
  C: {
    w: 1.7,
    polys: [
      // top bar
      [[0, 1.92], [1.7, 1.92], [1.7, 2.4], [0, 2.4]],
      // bottom bar
      [[0, 0], [1.7, 0], [1.7, 0.52], [0, 0.52]],
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // top-right nub
      [[1.18, 1.72], [1.7, 1.72], [1.7, 2.4], [1.18, 2.4]],
      // bottom-right nub
      [[1.18, 0], [1.7, 0], [1.7, 0.68], [1.18, 0.68]],
    ],
  },
  E: {
    w: 1.4,
    polys: [
      // vertical
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // top bar
      [[0, 1.92], [1.4, 1.92], [1.4, 2.4], [0, 2.4]],
      // mid bar
      [[0, 1.0], [1.15, 1.0], [1.15, 1.48], [0, 1.48]],
      // bottom bar
      [[0, 0], [1.4, 0], [1.4, 0.48], [0, 0.48]],
    ],
  },
  F: {
    w: 1.35,
    polys: [
      // vertical
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // top bar
      [[0, 1.92], [1.35, 1.92], [1.35, 2.4], [0, 2.4]],
      // mid bar
      [[0, 1.0], [1.1, 1.0], [1.1, 1.48], [0, 1.48]],
    ],
  },
  G: {
    w: 1.8,
    polys: [
      // top bar
      [[0, 1.92], [1.8, 1.92], [1.8, 2.4], [0, 2.4]],
      // bottom bar
      [[0, 0], [1.8, 0], [1.8, 0.52], [0, 0.52]],
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // right bottom
      [[1.28, 0], [1.8, 0], [1.8, 1.15], [1.28, 1.15]],
      // mid shelf
      [[0.9, 0.88], [1.8, 0.88], [1.8, 1.36], [0.9, 1.36]],
    ],
  },
  H: {
    w: 1.65,
    polys: [
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // right stem
      [[1.13, 0], [1.65, 0], [1.65, 2.4], [1.13, 2.4]],
      // crossbar
      [[0, 0.96], [1.65, 0.96], [1.65, 1.46], [0, 1.46]],
    ],
  },
  I: {
    w: 0.55,
    polys: [
      [[0, 0], [0.55, 0], [0.55, 2.4], [0, 2.4]],
    ],
  },
  J: {
    w: 1.35,
    polys: [
      // right stem
      [[0.82, 0.35], [1.35, 0.35], [1.35, 2.4], [0.82, 2.4]],
      // bottom curve
      [[0, 0], [1.35, 0], [1.35, 0.52], [0, 0.52]],
      // left nub
      [[0, 0], [0.52, 0], [0.52, 0.98], [0, 0.98]],
    ],
  },
  L: {
    w: 1.35,
    polys: [
      // vertical
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // bottom bar
      [[0, 0], [1.35, 0], [1.35, 0.52], [0, 0.52]],
    ],
  },
  M: {
    w: 1.95,
    polys: [
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // right stem
      [[1.43, 0], [1.95, 0], [1.95, 2.4], [1.43, 2.4]],
      // left diagonal
      [[0, 2.4], [0.58, 2.4], [1.12, 0.62], [0.78, 0.62]],
      // right diagonal
      [[1.95, 2.4], [1.37, 2.4], [0.83, 0.62], [1.17, 0.62]],
    ],
  },
  N: {
    w: 1.65,
    polys: [
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // right stem
      [[1.13, 0], [1.65, 0], [1.65, 2.4], [1.13, 2.4]],
      // diagonal
      [[0, 2.4], [0.58, 2.4], [1.65, 0], [1.07, 0]],
    ],
  },
  O: {
    w: 1.75,
    polys: [
      // top
      [[0, 1.92], [1.75, 1.92], [1.75, 2.4], [0, 2.4]],
      // bottom
      [[0, 0], [1.75, 0], [1.75, 0.52], [0, 0.52]],
      // left
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // right
      [[1.23, 0], [1.75, 0], [1.75, 2.4], [1.23, 2.4]],
    ],
  },
  P: {
    w: 1.55,
    polys: [
      // vertical
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // top bar
      [[0, 1.92], [1.55, 1.92], [1.55, 2.4], [0, 2.4]],
      // right vertical (bowl)
      [[1.02, 1.15], [1.55, 1.15], [1.55, 2.4], [1.02, 2.4]],
      // mid bar (bowl bottom)
      [[0, 1.15], [1.55, 1.15], [1.55, 1.65], [0, 1.65]],
    ],
  },
  R: {
    w: 1.6,
    polys: [
      // vertical
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // top bar
      [[0.52, 1.95], [1.2, 1.95], [1.2, 2.4], [0.52, 2.4]],
      // bowl right
      [[1.08, 1.35], [1.6, 1.35], [1.6, 2.0], [1.08, 2.0]],
      // bowl mid
      [[0.52, 1.15], [1.25, 1.15], [1.25, 1.62], [0.52, 1.62]],
      // leg
      [[0.62, 1.48], [1.05, 1.48], [1.6, 0], [1.18, 0]],
    ],
  },
  S: {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // upper-left stem
      [[0, 1.2], [0.52, 1.2], [0.52, 2.4], [0, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      // lower-right stem
      [[1.08, 0], [1.6, 0], [1.6, 1.2], [1.08, 1.2]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
    ],
  },
  T: {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // stem
      [[0.54, 0], [1.06, 0], [1.06, 1.92], [0.54, 1.92]],
    ],
  },
  U: {
    w: 1.55,
    polys: [
      // left stem
      [[0, 0.42], [0.52, 0.42], [0.52, 2.4], [0, 2.4]],
      // right stem
      [[1.03, 0.42], [1.55, 0.42], [1.55, 2.4], [1.03, 2.4]],
      // bottom
      [[0, 0], [1.55, 0], [1.55, 0.58], [0, 0.58]],
    ],
  },
  Y: {
    w: 1.55,
    polys: [
      // left diagonal
      [[0, 2.4], [0.52, 2.4], [1.02, 1.22], [0.62, 1.22]],
      // right diagonal
      [[1.55, 2.4], [1.03, 2.4], [0.53, 1.22], [0.93, 1.22]],
      // stem
      [[0.52, 0], [1.03, 0], [1.03, 1.32], [0.52, 1.32]],
    ],
  },
  K: {
    w: 1.6,
    polys: [
      // left stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // upper arm (junction → top-right)
      [[0.5, 1.1], [1.0, 1.1], [1.6, 2.4], [1.1, 2.4]],
      // lower leg (junction → bottom-right)
      [[0.5, 1.3], [1.0, 1.3], [1.6, 0], [1.1, 0]],
    ],
  },

  // ── Digits — chunky slab numerals on the same cap-height grid ──
  "0": {
    w: 1.6,
    polys: [
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      [[0, 0], [1.6, 0], [1.6, 0.52], [0, 0.52]],
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      [[1.08, 0], [1.6, 0], [1.6, 2.4], [1.08, 2.4]],
    ],
  },
  "1": {
    w: 1.35,
    polys: [
      // stem
      [[0.5, 0], [1.02, 0], [1.02, 2.4], [0.5, 2.4]],
      // base
      [[0.15, 0], [1.35, 0], [1.35, 0.5], [0.15, 0.5]],
      // top flag
      [[0, 1.75], [0.5, 2.0], [0.5, 2.4], [0, 2.15]],
    ],
  },
  "2": {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // upper-right stem
      [[1.08, 0.96], [1.6, 0.96], [1.6, 2.4], [1.08, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      // lower-left stem
      [[0, 0], [0.52, 0], [0.52, 1.2], [0, 1.2]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
    ],
  },
  "3": {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // mid bar
      [[0.5, 0.96], [1.6, 0.96], [1.6, 1.44], [0.5, 1.44]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
      // right stem
      [[1.08, 0], [1.6, 0], [1.6, 2.4], [1.08, 2.4]],
    ],
  },
  "4": {
    w: 1.6,
    polys: [
      // upper-left stem
      [[0, 0.96], [0.52, 0.96], [0.52, 2.4], [0, 2.4]],
      // right full stem
      [[1.08, 0], [1.6, 0], [1.6, 2.4], [1.08, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
    ],
  },
  "5": {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // upper-left stem
      [[0, 0.96], [0.52, 0.96], [0.52, 2.4], [0, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      // lower-right stem
      [[1.08, 0], [1.6, 0], [1.6, 1.2], [1.08, 1.2]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
    ],
  },
  "6": {
    w: 1.6,
    polys: [
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // left full stem
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      // lower-right stem
      [[1.08, 0], [1.6, 0], [1.6, 1.2], [1.08, 1.2]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
    ],
  },
  "7": {
    w: 1.6,
    polys: [
      // top bar
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // slanted leg
      [[1.08, 1.92], [1.6, 1.92], [0.75, 0], [0.25, 0]],
    ],
  },
  "8": {
    w: 1.6,
    polys: [
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      [[0, 0], [1.6, 0], [1.6, 0.52], [0, 0.52]],
      [[0, 0], [0.52, 0], [0.52, 2.4], [0, 2.4]],
      [[1.08, 0], [1.6, 0], [1.6, 2.4], [1.08, 2.4]],
    ],
  },
  "9": {
    w: 1.6,
    polys: [
      [[0, 1.92], [1.6, 1.92], [1.6, 2.4], [0, 2.4]],
      // upper-left stem
      [[0, 0.96], [0.52, 0.96], [0.52, 2.4], [0, 2.4]],
      // mid bar
      [[0, 0.96], [1.6, 0.96], [1.6, 1.44], [0, 1.44]],
      // right full stem
      [[1.08, 0], [1.6, 0], [1.6, 2.4], [1.08, 2.4]],
      // bottom bar
      [[0, 0], [1.6, 0], [1.6, 0.48], [0, 0.48]],
    ],
  },
};

export function shapeFromPoly(poly: Poly): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) s.lineTo(poly[i][0], poly[i][1]);
  s.closePath();
  return s;
}

/** Build a single bevelled 3D letter, centred on its own vertical midline.
 *  `material` may be a single material or a [face, side] pair — ExtrudeGeometry
 *  assigns group 0 to the front/back caps and group 1 to the extruded walls,
 *  which is what makes letters read as solid milled blocks. */
export function buildLetter(
  char: string,
  material: THREE.Material | THREE.Material[],
  depth: number,
) {
  const glyph = GLYPHS[char];
  const group = new THREE.Group();
  if (!glyph) return { group, width: 1.2 };
  for (const poly of glyph.polys) {
    const geo = new THREE.ExtrudeGeometry(shapeFromPoly(poly), {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.07,
      bevelSegments: 5,
      curveSegments: 2,
    });
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.y = -H / 2;
    group.add(mesh);
  }
  return { group, width: glyph.w };
}

/** Build a centred single-line word with one material (or a [face, side] pair). */
export function buildWord(
  text: string,
  material: THREE.Material | THREE.Material[],
  depth: number,
) {
  const word = new THREE.Group();
  const letters: THREE.Group[] = [];
  let x = 0;
  for (const ch of text) {
    const { group, width } = buildLetter(ch, material, depth);
    group.position.x = x;
    word.add(group);
    letters.push(group);
    x += width + LETTER_GAP;
  }
  const total = x - LETTER_GAP;
  word.children.forEach((c) => (c.position.x -= total / 2));
  return { word, width: total, letters };
}
