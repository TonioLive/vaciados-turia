// Catálogo de objetos 3D. Todo se modela por código: no hay modelos ni licencias externas.
// Medidas en metros. Cada objeto se apoya en y=0 y mira hacia +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export class Pieza {
  constructor() { this.partes = []; }
  _add(g, x, y, z, color, o = {}) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
    g.applyMatrix4(m);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.partes.push(g);
    return this;
  }
  caja(w, h, d, x, y, z, color, o = {}) {
    const r = Math.min(o.r ?? 0.02, w / 2.1, h / 2.1, d / 2.1);
    // el redondeo solo se nota en piezas blandas: el resto son cajas simples, mucho más ligeras
    return this._add(r > .025 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, color, o);
  }
  cil(r1, r2, h, x, y, z, color, o = {}) {
    return this._add(new THREE.CylinderGeometry(r1, r2, h, o.seg || (Math.max(r1, r2) < .06 ? 8 : 20)), x, y + h / 2, z, color, o);
  }
  bola(r, x, y, z, color, o = {}) { return this._add(new THREE.SphereGeometry(r, r < .06 ? 8 : 16, r < .06 ? 6 : 10), x, y, z, color, o); }
  aro(R, r, x, y, z, color, o = {}) { return this._add(new THREE.TorusGeometry(R, r, r < .03 ? 5 : 9, 24), x, y, z, color, o); }
  // barra entre dos puntos
  barra(a, b, r, color) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const g = new THREE.CylinderGeometry(r, r, d.length(), r < .01 ? 4 : 7);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    const c = A.add(B).multiplyScalar(0.5);
    return this._add(g, c.x, c.y, c.z, color);
  }
  fin() { return mergeGeometries(this.partes); }
}

const MAD = '#a86f42', MADO = '#7a4a2b', MADC = '#d3a26c', CART = '#c99a63', CARTO = '#b38450', CINTA = '#ead9b5';
const MET = '#8d97a3', METO = '#4a525d', NEGRO = '#23262d', HUESO = '#eee8dc', BLANCO = '#f6f5f2';
const MOST = '#d9a02f', TEJA = '#b9553a', SALVIA = '#7f9a78', ROSA = '#d49a90', AZ = '#5d86b8', VINO = '#7d3340';

const p = f => (...a) => { const b = new Pieza(); f(b, ...a); return b.fin(); };

export const OBJ = {
  sofa: p((b, c = TEJA) => {
    b.caja(1.9, .28, .85, 0, .12, 0, c, { r: .07 }).caja(1.9, .62, .24, 0, .2, -.32, c, { r: .1 });
    b.caja(.22, .5, .85, -.86, .12, 0, c, { r: .09 }).caja(.22, .5, .85, .86, .12, 0, c, { r: .09 });
    b.caja(.72, .17, .6, -.37, .38, .1, c, { r: .07 }).caja(.72, .17, .6, .37, .38, .1, c, { r: .07 });
    b.caja(.4, .36, .13, -.5, .53, -.12, MOST, { r: .06, rx: -.3, rz: .15 });
    for (const x of [-.8, .8]) for (const z of [-.32, .32]) b.cil(.03, .02, .13, x, 0, z, MADO);
  }),
  sillon: p((b, c = SALVIA) => {
    b.caja(.85, .3, .8, 0, .12, 0, c, { r: .08 }).caja(.85, .72, .22, 0, .2, -.3, c, { r: .1 });
    b.caja(.18, .48, .78, -.36, .12, 0, c, { r: .08 }).caja(.18, .48, .78, .36, .12, 0, c, { r: .08 });
    b.caja(.5, .16, .56, 0, .4, .08, c, { r: .06 });
    for (const x of [-.32, .32]) for (const z of [-.28, .28]) b.cil(.03, .02, .13, x, 0, z, MADO);
  }),
  armario: p(b => {
    b.caja(1.4, 2.05, .58, 0, .06, 0, MAD).caja(1.46, .08, .64, 0, 2.09, 0, MADO).caja(1.34, .08, .52, 0, 0, 0, MADO);
    for (const x of [-.345, .345]) {
      b.caja(.65, 1.45, .03, x, .58, .295, MADC).caja(.47, 1.2, .02, x, .7, .312, MAD);
      b.caja(.65, .36, .03, x, .16, .295, MADC).bola(.025, x, .34, .325, MOST);
    }
    b.caja(.025, .16, .03, -.05, 1.2, .325, MOST).caja(.025, .16, .03, .05, 1.2, .325, MOST);
  }),
  libreria: p(b => {
    b.caja(.04, 1.8, .3, -.45, 0, 0, MADO).caja(.04, 1.8, .3, .45, 0, 0, MADO).caja(.9, 1.8, .02, 0, 0, -.14, MADO);
    const col = [TEJA, AZ, MOST, SALVIA, HUESO, VINO, METO]; let k = 0;
    for (let f = 0; f < 5; f++) {
      const y = .04 + f * .43; b.caja(.9, .035, .3, 0, y, 0, MAD);
      if (f === 4) break;
      let x = -.41;
      while (x < .3) { const w = .04 + ((k * 7) % 5) * .011, h = .22 + ((k * 5) % 6) * .02; b.caja(w, h, .2, x + w / 2, y + .035, .01, col[k++ % 7], { r: .005 }); x += w + .004; if (k % 11 === 0) x += .12; }
    }
  }),
  nevera: p((b, c = HUESO) => {
    b.caja(.7, 1.72, .66, 0, .04, 0, c, { r: .05 }).caja(.67, .015, .02, 0, 1.2, .33, METO);
    b.caja(.035, .3, .05, -.27, 1.27, .35, MET).caja(.035, .45, .05, -.27, .7, .35, MET);
    b.caja(.1, .12, .01, .1, 1.45, .335, MOST, { rz: .1 }).caja(.09, .09, .01, .2, 1.0, .335, TEJA, { rz: -.15 }).caja(.6, .05, .6, 0, 0, 0, NEGRO);
  }),
  lavadora: p(b => {
    b.caja(.6, .85, .58, 0, 0, 0, BLANCO, { r: .03 }).caja(.56, .12, .02, 0, .7, .29, '#d5d9dd');
    b.aro(.18, .03, 0, .37, .3, MET).cil(.17, .17, .02, 0, .36, .295, '#33475a', { rx: Math.PI / 2 });
    b.cil(.035, .035, .03, .2, .745, .31, METO, { rx: Math.PI / 2 }).caja(.16, .05, .01, -.16, .735, .302, METO);
  }),
  micro: p(b => {
    b.caja(.5, .3, .36, 0, 0, 0, MET, { r: .02 }).caja(.32, .22, .01, -.07, .04, .182, NEGRO).caja(.09, .22, .01, .17, .04, .182, METO);
  }),
  mueblebajo: p(b => {
    b.caja(1.3, .42, .42, 0, .08, 0, MADO).caja(.6, .3, .02, -.32, .14, .215, MAD).caja(.6, .3, .02, .32, .14, .215, MAD);
    for (const x of [-.58, .58]) b.caja(.05, .09, .36, x, 0, 0, NEGRO);
  }),
  tele: p(b => {
    b.caja(.72, .56, .3, 0, 0, .06, NEGRO, { r: .04 }).caja(.5, .42, .28, 0, .05, -.18, '#31353d', { r: .08 });
    b.caja(.52, .42, .02, -.06, .08, .212, '#5c7480', { r: .01 }).cil(.025, .025, .02, .28, .38, .215, MET, { rx: 1.57 }).cil(.025, .025, .02, .28, .28, .215, MET, { rx: 1.57 });
    b.barra([0, .55, 0], [-.22, .95, 0], .007, MET).barra([0, .55, 0], [.2, .92, 0], .007, MET);
  }),
  mesa: p((b, c = MADC) => {
    b.caja(1.15, .05, .75, 0, .7, 0, c);
    for (const x of [-.5, .5]) for (const z of [-.3, .3]) b.caja(.06, .7, .06, x, 0, z, MAD);
    b.caja(1, .08, .03, 0, .62, .3, MAD).caja(1, .08, .03, 0, .62, -.3, MAD);
  }),
  mesita: p(b => {
    b.cil(.42, .42, .04, 0, .38, 0, MADO, { seg: 36 }); for (let i = 0; i < 3; i++) { const a = i * 2.09; b.barra([Math.cos(a) * .3, 0, Math.sin(a) * .3], [Math.cos(a) * .22, .38, Math.sin(a) * .22], .02, MAD); }
  }),
  silla: p((b, c = MAD) => {
    b.caja(.42, .04, .42, 0, .43, 0, c); for (const x of [-.18, .18]) { b.caja(.04, .43, .04, x, 0, .18, c).caja(.04, .9, .04, x, 0, -.18, c); }
    b.caja(.36, .1, .025, 0, .76, -.18, c).caja(.36, .07, .025, 0, .6, -.18, c);
  }),
  sillareves: p((b, c = MAD) => {
    b.caja(.42, .04, .42, 0, 0, 0, c); for (const x of [-.18, .18]) { b.caja(.04, .43, .04, x, .04, .18, c).caja(.04, .43, .04, x, .04, -.18, c); }
  }),
  lampara: p(b => {
    b.cil(.16, .18, .03, 0, 0, 0, NEGRO).cil(.014, .014, 1.4, 0, .02, 0, NEGRO).cil(.13, .24, .3, 0, 1.36, 0, '#efd9a7', { seg: 28 });
  }),
  flexo: p(b => { b.cil(.09, .1, .03, 0, 0, 0, TEJA).barra([0, .03, 0], [-.1, .3, 0], .01, MET).barra([-.1, .3, 0], [.08, .5, 0], .01, MET).cil(.04, .1, .12, .11, .4, 0, TEJA, { rz: .5 }); }),
  caja: p((b, w = .5, h = .4, d = .42) => {
    b.caja(w, h, d, 0, 0, 0, CART, { r: .012 }).caja(.07, .006, d * 1.003, 0, h - .003, 0, CINTA, { r: .001 }).caja(.07, .1, .006, 0, h - .1, d / 2, CINTA, { r: .001 });
    b.caja(w * .3, h * .2, .004, w * .24, h * .14, d / 2, CARTO, { r: .001 }).caja(.004, h * .2, d * .3, w / 2, h * .14, 0, CARTO, { r: .001 });
  }),
  cajaabierta: p((b, w = .52, h = .36, d = .44) => {
    b.caja(w, .02, d, 0, 0, 0, CARTO).caja(.015, h, d, -w / 2, 0, 0, CART).caja(.015, h, d, w / 2, 0, 0, CART).caja(w, h, .015, 0, 0, -d / 2, CART).caja(w, h, .015, 0, 0, d / 2, CART);
    b.caja(.18, .012, d, w / 2 + .07, h - .05, 0, CART, { rz: -.6 }).caja(.18, .012, d, -w / 2 - .07, h - .05, 0, CART, { rz: .6 });
    b.bola(.11, -.1, h - .02, .03, TEJA).cil(.05, .06, .25, .1, h - .1, .06, AZ, { rz: .3 }).caja(.18, .24, .05, .06, h - .1, -.1, HUESO, { rz: -.3 }).caja(.14, .2, .04, -.1, h - .06, -.12, MOST, { rz: .2 });
  }),
  bolsa: p((b, c = '#2c3038', s = 1) => {
    b.bola(.27 * s, 0, .22 * s, 0, c, { sy: .85 }).bola(.2 * s, .1 * s, .17 * s, .08 * s, c, { sy: .85 }).bola(.2 * s, -.1 * s, .16 * s, .05 * s, c, { sy: .8 });
    b.cil(.09 * s, .035 * s, .1 * s, 0, .43 * s, 0, c, { seg: 9 }).cil(.04 * s, .1 * s, .06 * s, 0, .4 * s, 0, c, { seg: 9 });
  }),
  colchon: p(b => {
    b.caja(1.35, 1.85, .2, 0, 0, 0, '#e9e2d2', { r: .08 }).caja(1.37, 1.87, .02, 0, -.01, .05, AZ, { r: .01 }).caja(1.37, 1.87, .02, 0, -.01, -.05, AZ, { r: .01 });
    for (const x of [-.4, 0, .4]) for (const y of [.35, .8, 1.25, 1.6]) b.bola(.022, x, y, .1, '#c9bfa8');
  }),
  alfombra: p(b => { b.caja(2.3, .02, 1.6, 0, 0, 0, VINO, { r: .01 }).caja(2.1, .022, 1.4, 0, .001, 0, HUESO, { r: .01 }).caja(2.02, .024, 1.32, 0, .001, 0, '#96505a', { r: .01 }).cil(.42, .42, .027, 0, 0, 0, MOST, { seg: 6 }); }),
  alfombrarollo: p((b, c = AZ) => { b.cil(.13, .13, 1.7, 0, 0, 0, c).cil(.1, .1, 1.705, 0, 0, 0, HUESO).cil(.05, .05, 1.71, 0, 0, 0, c).aro(.133, .012, 0, .4, 0, CINTA, { rx: 1.57 }).aro(.133, .012, 0, 1.3, 0, CINTA, { rx: 1.57 }); }),
  bici: p((b, c = '#c8452f') => {
    for (const x of [-.52, .52]) { b.aro(.31, .025, x, .34, 0, NEGRO).cil(.03, .03, .08, x, .3, 0, MET, { rx: 1.57 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; b.barra([x - Math.cos(a) * .3, .34 - Math.sin(a) * .3, 0], [x + Math.cos(a) * .3, .34 + Math.sin(a) * .3, 0], .004, MET); } }
    const R = .02; b.barra([-.52, .34, 0], [-.05, .32, 0], R, c).barra([-.05, .32, 0], [-.2, .78, 0], R, c).barra([-.2, .74, 0], [.36, .8, 0], R, c).barra([-.05, .32, 0], [.38, .74, 0], R, c).barra([-.52, .34, 0], [-.19, .72, 0], .014, c).barra([.52, .34, 0], [.34, .92, 0], R, c);
    b.caja(.26, .06, .12, -.22, .8, 0, NEGRO, { r: .03 }).barra([.33, .94, -.25], [.33, .94, .25], .016, NEGRO).cil(.09, .09, .02, -.05, .31, .03, MET, { rx: 1.57 });
  }),
  maleta: p((b, c = '#3f7a78') => { b.caja(.55, .7, .24, 0, .05, 0, c, { r: .05 }); for (const x of [-.15, 0, .15]) b.caja(.03, .56, .25, x, .12, 0, '#356866', { r: .01 }); b.caja(.2, .03, .04, 0, .8, 0, NEGRO).barra([-.09, .72, 0], [-.09, .82, 0], .01, MET).barra([.09, .72, 0], [.09, .82, 0], .01, MET); for (const x of [-.2, .2]) b.bola(.035, x, .035, 0, NEGRO); }),
  planta: p(b => { b.cil(.19, .14, .3, 0, 0, 0, TEJA).cil(.17, .17, .02, 0, .285, 0, '#4b382b'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .14 + (i % 3) * .08, h = .55 + (i % 4) * .16; b.barra([0, .3, 0], [Math.cos(a) * r, h, Math.sin(a) * r], .009, '#6b7a45').bola(.12, Math.cos(a) * (r + .06), h, Math.sin(a) * (r + .06), i % 3 ? '#8a9a4f' : '#a99a55', { sy: .25, rz: Math.cos(a) * -.6, rx: Math.sin(a) * .6 }); } }),
  cuadro: p((b, w = .6, h = .45, c = SALVIA) => { b.caja(w, h, .04, 0, 0, 0, MADO, { r: .008 }).caja(w - .09, h - .09, .01, 0, .045, .02, HUESO).caja(w - .19, h - .19, .01, 0, .095, .024, c).bola(.05, w * .12, h * .6, .025, MOST, { sz: .2 }); }),
  ventilador: p(b => { b.cil(.17, .19, .04, 0, 0, 0, BLANCO).cil(.018, .018, .8, 0, .03, 0, BLANCO).bola(.08, 0, .95, -.04, BLANCO).aro(.23, .012, 0, .95, .06, MET); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; b.barra([-Math.cos(a) * .23, .95 - Math.sin(a) * .23, .07], [Math.cos(a) * .23, .95 + Math.sin(a) * .23, .07], .004, MET); } for (let i = 0; i < 3; i++) { const a = i * 2.09; b.bola(.1, Math.cos(a) * .1, .95 + Math.sin(a) * .1, .03, AZ, { sz: .12 }); } }),
  guitarra: p(b => { b.bola(.2, 0, .2, 0, MOST, { sz: .25 }).bola(.15, 0, .43, 0, MOST, { sz: .32 }).cil(.05, .05, .02, 0, .36, .045, NEGRO, { rx: 1.57 }).caja(.055, .6, .03, 0, .5, .02, MADO).caja(.09, .15, .025, 0, 1.08, .02, NEGRO); }),
  banera: p(b => { b.caja(1.5, .5, .7, 0, .06, 0, BLANCO, { r: .12 }).caja(1.32, .02, .52, 0, .555, 0, '#b9c6cd', { r: .01 }).caja(1.56, .05, .76, 0, .52, 0, BLANCO, { r: .024 }).caja(1.3, .03, .5, 0, .55, 0, '#a9b8c0'); b.barra([.6, .55, 0], [.6, .74, 0], .02, MET).barra([.6, .74, 0], [.48, .72, 0], .02, MET); }),
  comoda: p((b, c = '#c9b08a') => { b.caja(.95, .82, .45, 0, .06, 0, c).caja(1, .04, .5, 0, .87, 0, MADO); for (let i = 0; i < 3; i++) { const y = .1 + i * .26; b.caja(.87, .23, .02, 0, y, .23, HUESO).bola(.022, -.22, y + .12, .25, MADO).bola(.022, .22, y + .12, .25, MADO); } }),
  cama: p(b => { b.caja(1.05, .25, 1.9, 0, .15, 0, MADO).caja(1, .2, 1.8, 0, .36, .02, HUESO, { r: .07 }).caja(1.05, 1.05, .07, 0, 0, -.96, MADO, { r: .03 }).caja(1.05, .55, .07, 0, 0, .96, MADO, { r: .03 }).caja(1.04, .1, 1.15, 0, .5, .32, ROSA, { r: .05 }).caja(.7, .13, .36, 0, .54, -.65, BLANCO, { r: .06 }); }),
  reloj: p(b => { b.caja(.42, .3, .3, 0, 0, 0, MADO).caja(.32, 1.05, .22, 0, .3, 0, MAD).caja(.44, .42, .3, 0, 1.33, 0, MADO).caja(.5, .06, .34, 0, 1.75, 0, MAD).cil(.15, .15, .02, 0, 1.53, .15, HUESO, { rx: 1.57 }).caja(.012, .1, .01, 0, 1.54, .165, NEGRO).caja(.07, .012, .01, .03, 1.535, .165, NEGRO).caja(.2, .8, .01, 0, .42, .112, NEGRO).cil(.055, .055, .015, 0, .52, .12, MOST, { rx: 1.57 }); }),
  maquinacoser: p(b => { b.caja(.8, .05, .42, 0, .7, 0, MAD); for (const x of [-.32, .32]) b.barra([x, 0, -.17], [x, .7, .1], .018, NEGRO).barra([x, 0, .17], [x, .7, -.1], .018, NEGRO); b.barra([-.32, .1, 0], [.32, .1, 0], .015, NEGRO).caja(.42, .05, .16, 0, .75, 0, NEGRO).caja(.09, .24, .1, .15, .79, 0, NEGRO).caja(.38, .08, .09, 0, .98, 0, NEGRO).caja(.07, .2, .08, -.15, .82, 0, NEGRO).cil(.07, .07, .03, .22, .94, 0, MOST, { rz: 1.57 }); }),

  // Nave e industria
  estanteria: p((b, w = 1.7, h = 2.3) => {
    for (const x of [-w / 2, w / 2]) for (const z of [-.28, .28]) b.caja(.06, h, .06, x, 0, z, '#34639e');
    const col = [CART, CARTO, AZ, CART, MOST, CARTO, TEJA, CART]; let k = 0;
    for (let f = 0; f < 3; f++) { const y = .18 + f * (h - .3) / 2.6; b.caja(w, .07, .05, 0, y, .28, '#e07b2c').caja(w, .07, .05, 0, y, -.28, '#e07b2c').caja(w, .02, .55, 0, y + .06, 0, MET);
      let x = -w / 2 + .08; while (x < w / 2 - .32) { const a = .26 + (k * 3 % 4) * .06, al = .24 + (k * 5 % 4) * .08; b.caja(a, al, .42, x + a / 2, y + .08, 0, col[k++ % 8]); x += a + .03; } }
  }),
  palet: p((b, n = 2, c = CART) => {
    for (const z of [-.35, 0, .35]) b.caja(.9, .08, .1, 0, .02, z, MAD); for (const x of [-.4, -.2, 0, .2, .4]) b.caja(.13, .025, .85, x, .1, 0, MADC); for (const x of [-.4, 0, .4]) b.caja(.1, .02, .85, x, 0, 0, MAD);
    for (let i = 0; i < n; i++) for (const x of [-.215, .215]) for (const z of [-.2, .2]) b.caja(.415, .3, .385, x, .127 + i * .305, z, (i + (x > 0) + (z > 0)) % 2 ? c : CARTO, { r: .012 });
  }),
  sacos: p(b => { for (const z of [-.35, 0, .35]) b.caja(.9, .08, .1, 0, .02, z, MAD); for (const x of [-.4, -.2, 0, .2, .4]) b.caja(.13, .025, .85, x, .1, 0, MADC); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) i % 2 ? b.caja(.42, .14, .82, s * .215, .125 + i * .125, 0, i > 2 ? '#c9c4b8' : '#bdb7a9', { r: .06 }) : b.caja(.84, .14, .4, 0, .125 + i * .125, s * .205, '#cdc8bd', { r: .06 }); }),
  bidon: p((b, c = '#2f6db0') => { b.cil(.27, .27, .82, 0, 0, 0, c, { seg: 28 }); for (const y of [.02, .28, .55, .81]) b.aro(.27, .016, 0, y, 0, c, { rx: 1.57 }); b.cil(.24, .24, .01, 0, .815, 0, METO).cil(.035, .035, .03, .13, .82, 0, MET); }),
  ruedas: p((b, n = 4) => { for (let i = 0; i < n; i++) b.aro(.24, .11, (i % 2) * .03, .1 + i * .19, (i % 3) * .02, NEGRO, { rx: 1.57 }); }),
  carretilla: p(b => {
    b.caja(.75, .4, 1.0, 0, .2, -.15, '#e8a51c', { r: .06 }).caja(.75, .42, .35, 0, .4, -.55, '#e8a51c', { r: .08 }).caja(.36, .1, .36, 0, .62, -.12, NEGRO, { r: .04 }).caja(.36, .36, .08, 0, .68, -.33, NEGRO, { r: .04 });
    for (const x of [-.32, .32]) { b.caja(.05, 1.1, .05, x, .6, .28, NEGRO).caja(.05, 1.0, .05, x, .7, -.55, NEGRO).caja(.06, 1.75, .07, x * .8, .1, .46, METO).caja(.09, .035, .8, x * .55, .08, .9, MET); b.cil(.2, .2, .16, x, .12, .2, NEGRO, { rz: 1.57 }).cil(.17, .17, .16, x, .09, -.52, NEGRO, { rz: 1.57 }); }
    b.caja(.75, .05, .92, 0, 1.68, -.13, NEGRO).caja(.6, .28, .04, 0, .12, .51, METO).caja(.55, .05, .06, 0, 1.8, .46, METO).aro(.11, .014, 0, .92, .12, NEGRO, { rx: .9 });
  }),
  bobina: p((b, c = TEJA) => { for (const z of [-.24, .24]) b.cil(.48, .48, .05, 0, .455, z, MADC, { rx: 1.57, seg: 30 }).cil(.1, .1, .06, 0, .45, z, MADO, { rx: 1.57 }); b.cil(.33, .33, .42, 0, .27, 0, c, { rx: 1.57, seg: 30 }); for (const z of [-.15, -.05, .05, .15]) b.aro(.33, .03, 0, .48, z, c); }),
  banco: p(b => {
    b.caja(1.5, .07, .6, 0, .78, 0, MADC); for (const x of [-.68, .68]) for (const z of [-.24, .24]) b.caja(.07, .78, .07, x, 0, z, '#34639e'); b.caja(1.35, .03, .5, 0, .22, 0, MET);
    b.caja(.42, .24, .26, -.4, .25, 0, '#c43d2c', { r: .03 }).caja(.2, .13, .16, .5, .85, .15, '#3d6fa8').caja(.2, .13, .05, .5, .87, .28, METO).barra([.5, .9, .3], [.5, .9, .44], .015, MET); b.cil(.05, .05, .15, -.5, .85, -.1, SALVIA).cil(.05, .05, .15, -.36, .85, -.14, TEJA).caja(.3, .04, .06, -.1, .85, .1, METO, { ry: .4 });
  }),
  torno: p(b => { b.caja(1.6, .55, .55, 0, 0, 0, '#4f7a5e', { r: .03 }).caja(1.6, .12, .4, 0, .6, 0, MET).caja(.45, .5, .5, -.56, .62, 0, '#5f8f70', { r: .05 }).cil(.17, .17, .12, -.27, .82, 0, METO, { rz: 1.57 }).caja(.25, .24, .34, .55, .7, 0, '#5f8f70', { r: .04 }).cil(.05, .05, .7, .1, .55, 0, MET, { rz: 1.57 }).caja(.25, .16, .45, .15, .7, .05, METO); for (const x of [.0, .3]) b.aro(.08, .012, x, .74, .3, NEGRO); b.caja(.14, .16, .01, -.55, .85, .255, MOST).bola(.025, -.68, 1.02, .255, '#d3392b'); }),
  escalera: p((b, h = 2.3) => { b.barra([-.2, 0, 0], [-.2, h, 0], .025, '#d8dde2').barra([.2, 0, 0], [.2, h, 0], .025, '#d8dde2'); for (let y = .2; y < h; y += .28) b.barra([-.2, y, 0], [.2, y, 0], .017, MET); }),
  tubos: p(b => { const c = [MET, '#b9c1c9', MET, '#c77a4a', '#b9c1c9', MET, '#c77a4a']; [[-.12, 0], [0, 0], [.12, 0], [-.06, .1], [.06, .1], [0, .2]].forEach(([x, y], i) => b.cil(.055, .055, 2.1, x, y + .055 - 1.05, 0, c[i], { rx: 1.57 })); for (const z of [-.6, .6]) b.aro(.16, .012, 0, .12, z, NEGRO); }),
  jaula: p((b, c = MADC) => { b.caja(.72, .6, .62, 0, .03, 0, c); for (const y of [.03, .3, .56]) b.caja(.76, .08, .66, 0, y, 0, MAD); for (const x of [-.35, .35]) for (const z of [-.3, .3]) b.caja(.08, .64, .08, x, 0, z, MAD); }),
  cono: p(b => { b.caja(.32, .03, .32, 0, 0, 0, '#e2602a').cil(.03, .12, .48, 0, .03, 0, '#e2602a').cil(.062, .088, .13, 0, .2, 0, BLANCO); }),
  chapas: p(b => { for (let i = 0; i < 4; i++) b.caja(1.1 - i * .08, 1.45 - i * .1, .025, i * .03, 0, i * .04, i % 2 ? '#a9b2bb' : '#8a6a55', { r: .004 }); }),
  carro: p(b => { b.caja(.62, .3, .8, 0, .32, 0, '#3b7d4f', { r: .1 }).caja(.52, .02, .68, 0, .615, 0, '#8f7a62').aro(.15, .055, 0, .2, .5, NEGRO, { ry: 1.57 }); for (const x of [-.25, .25]) b.barra([x, .32, .4], [x, .5, -.95], .02, METO).barra([x, .3, -.3], [x, 0, -.4], .018, METO); b.bola(.25, 0, .58, 0, '#8f7a62', { sy: .5 }); }),

  andamio: p(b => { for (const x of [-.8, .8]) { for (const z of [-.35, .35]) b.barra([x, 0, z], [x, 2.35, z], .028, '#e07b2c'); for (const y of [.5, 1.2, 1.9]) b.barra([x, y, -.35], [x, y, .35], .02, MET); } for (const z of [-.35, .35]) b.barra([-.8, .25, z], [.8, 1.2, z], .018, MET).barra([-.8, 2.3, z], [.8, 2.3, z], .02, MET); for (const y of [1.2]) for (const z of [-.22, 0, .22]) b.caja(1.7, .045, .2, 0, y, z, MADC); b.cil(.13, .11, .24, -.4, 1.25, 0, '#1557d0').cil(.115, .115, .01, -.4, 1.485, 0, BLANCO); }),
  valla: p(b => { for (const x of [-.6, .6]) b.caja(.06, .95, .06, x, 0, 0, METO).caja(.08, .05, .5, x, 0, 0, METO); for (const y of [.45, .75]) for (let i = 0; i < 8; i++) b.caja(.18, .18, .035, -.63 + i * .18, y, .04, i % 2 ? BLANCO : '#ffc93c'); }),
  hormigonera: p(b => { b.cil(.3, .42, .3, 0, .75, 0, '#e07b2c', { rx: .5 }).cil(.42, .3, .35, 0, .47, -.15, '#e07b2c', { rx: .5 }).cil(.22, .22, .02, 0, 1.03, .09, NEGRO, { rx: .5 }); for (const x of [-.42, .42]) b.barra([x, 0, .35], [x, .75, 0], .03, METO).barra([x, 0, -.4], [x, .75, 0], .03, METO); b.barra([-.42, .7, 0], [.42, .7, 0], .03, METO).caja(.22, .35, .3, .56, .45, 0, '#1557d0', { r: .04 }); for (const x of [-.45, .45]) b.cil(.16, .16, .07, x, .12, -.4, NEGRO, { rz: 1.57 }); }),

  // Local y oficina
  escritorio: p((b, c = '#e4e0d8') => { b.caja(1.3, .04, .65, 0, .71, 0, c); for (const x of [-.6, .6]) b.caja(.05, .71, .6, x, 0, 0, METO); b.caja(.36, .55, .5, .38, .14, 0, MET).caja(.32, .15, .01, .38, .5, .255, '#b9c1c9').caja(.32, .15, .01, .38, .33, .255, '#b9c1c9').caja(1.1, .3, .02, 0, .38, -.28, METO); }),
  monitor: p(b => { b.caja(.22, .015, .16, 0, 0, 0, NEGRO).caja(.04, .14, .03, 0, .01, -.02, NEGRO).caja(.54, .34, .035, 0, .13, 0, NEGRO, { r: .012 }).caja(.5, .29, .005, 0, .155, .018, '#567590'); }),
  sillaoficina: p((b, c = AZ) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; b.barra([0, .1, 0], [Math.cos(a) * .27, .06, Math.sin(a) * .27], .02, NEGRO).bola(.035, Math.cos(a) * .28, .035, Math.sin(a) * .28, NEGRO); } b.cil(.025, .025, .35, 0, .08, 0, MET).caja(.48, .09, .46, 0, .42, 0, c, { r: .04 }).caja(.44, .55, .08, 0, .58, -.23, c, { r: .04 }); for (const x of [-.26, .26]) b.caja(.05, .03, .28, x, .65, 0, NEGRO); }),
  archivador: p((b, c = '#9aa6b2') => { b.caja(.46, 1.32, .58, 0, 0, 0, c, { r: .015 }); for (let i = 0; i < 4; i++) b.caja(.42, .29, .015, 0, .03 + i * .32, .29, '#b3bdc7').caja(.12, .025, .03, 0, .23 + i * .32, .305, METO).caja(.12, .05, .004, 0, .14 + i * .32, .3, BLANCO); }),
  impresora: p(b => { b.caja(.55, .75, .5, 0, 0, 0, '#d5d9dd', { r: .03 }).caja(.58, .2, .53, 0, .76, 0, METO, { r: .03 }).caja(.4, .03, .3, 0, .97, 0, NEGRO).caja(.42, .02, .2, 0, .6, .3, BLANCO); for (const y of [.08, .3]) b.caja(.48, .19, .01, 0, y, .252, '#b9c1c9'); }),
  mostrador: p(b => { b.caja(1.8, .95, .5, 0, 0, 0, '#3e6b8f').caja(1.9, .06, .6, 0, .95, 0, MADC); for (let i = -4; i <= 4; i++) b.caja(.03, .85, .02, i * .2, .05, .25, '#345c7c'); b.caja(.34, .12, .32, .5, 1.01, 0, NEGRO).caja(.3, .22, .03, .5, 1.12, -.08, METO, { rx: -.3 }); }),
  perchero: p(b => { for (const x of [-.6, .6]) b.barra([x, .05, 0], [x, 1.45, 0], .02, MET).barra([x, .05, -.22], [x, .05, .22], .02, MET); b.barra([-.6, 1.45, 0], [.6, 1.45, 0], .02, MET); const c = [TEJA, AZ, HUESO, MOST, SALVIA, VINO, ROSA, METO]; c.forEach((k, i) => b.caja(.06, .7 + (i % 3) * .08, .4, -.46 + i * .13, .66 - (i % 3) * .08, 0, k, { r: .028 })); }),
  gondola: p((b, w = 1.2) => { b.caja(w, 1.45, .05, 0, .1, -.2, HUESO).caja(w, .1, .48, 0, 0, 0, MET); const c = [TEJA, MOST, AZ, SALVIA, ROSA, HUESO]; let k = 0; for (let f = 0; f < 4; f++) { const y = .1 + f * .37; b.caja(w, .025, .4, 0, y, 0, BLANCO); for (let x = -w / 2 + .09; x < w / 2 - .05; x += .15) { k++; if (k % 7 === 0) continue; k % 3 ? b.caja(.11, .2, .2, x, y + .025, .04, c[(f * 2 + (k >> 2)) % 6]) : b.cil(.05, .05, .19, x, y + .025, .05, c[(f + k) % 6]); } } }),
  maniqui: p(b => { b.cil(.17, .18, .03, 0, 0, 0, MET).cil(.015, .015, .8, 0, .02, 0, MET).cil(.12, .19, .3, 0, .82, 0, TEJA, { sz: .65 }).cil(.2, .12, .3, 0, 1.12, 0, TEJA, { sz: .6 }).bola(.2, 0, 1.42, 0, TEJA, { sy: .35, sz: .6 }).cil(.045, .055, .16, 0, 1.45, 0, HUESO).cil(.055, .055, .02, 0, 1.6, 0, MADO); }),
};
