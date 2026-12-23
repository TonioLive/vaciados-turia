// Escena 3D: un espacio lleno que se vacía en el camión al bajar por la página o con el dedo.
import * as THREE from 'three';
import { OBJ, Pieza } from './objetos.js';
import { ESPACIOS } from './espacios.js';

const RAD = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z);
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// azar con semilla: la escena sale igual en cada visita
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function texSuelo(tipo) {
  const r = azar(7);
  return lienzo(1024, 1024, (g, w, h) => {
    if (tipo === 'madera') {
      const n = 14, a = h / n;
      for (let i = 0; i < n; i++) { let x = -r() * 300; while (x < w) { const l = 240 + r() * 220; g.fillStyle = `hsl(${31 + r() * 5} ${46 + r() * 8}% ${63 + r() * 9}%)`; g.fillRect(x, i * a, l, a); g.strokeStyle = 'rgba(120,75,30,.13)'; for (let k = 0; k < 4; k++) { const y = i * a + r() * a; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + 5, x + l * .6, y - 5, x + l, y); g.stroke(); } g.fillStyle = 'rgba(90,55,20,.5)'; g.fillRect(x, i * a, 2, a); x += l; } g.fillStyle = 'rgba(90,55,20,.5)'; g.fillRect(0, i * a, w, 2); }
    } else if (tipo === 'baldosa') {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f4f3ee' : '#c4d6ea'; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(60,80,110,.25)'; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); }
    } else {
      g.fillStyle = tipo === 'moqueta' ? '#8fa9c9' : '#c9ced4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(30,50,80,.07)'; g.fillRect(r() * w, r() * h, 3, 3); }
      if (tipo === 'hormigon') { g.strokeStyle = 'rgba(50,65,85,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }
    }
  });
}
const texSuciedad = (semilla, pared) => { const r = azar(semilla); return lienzo(512, 512, (g, w, h) => {
  g.fillStyle = pared ? 'rgba(150,140,115,.3)' : 'rgba(110,98,80,.28)'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (pared ? 26 : 60); i++) { const x = r() * w, y = r() * h, R = 20 + r() * 80, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(66,54,36,${.1 + r() * .22})`); q.addColorStop(1, 'rgba(66,54,36,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  if (pared) { const q = g.createLinearGradient(0, h * .6, 0, h); q.addColorStop(0, 'rgba(66,54,36,0)'); q.addColorStop(1, 'rgba(66,54,36,.4)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  else for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(45,36,26,${r() * .5})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
}); };

const mat = (o = {}) => new THREE.MeshLambertMaterial(o);
const malla = (g, m, sombra = true) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = sombra; return x; };

/* ---------- La habitación vacía ---------- */
function construyeSala(e) {
  const G = new THREE.Group(), L = e.lado, H = e.alto, m = L / 2, gr = .14, sucios = [], sol = [];
  const blanco = mat({ color: e.chapa ? '#dfe8f3' : '#fbfaf6' }), canto = mat({ color: '#ffffff' });
  const base = malla(new THREE.BoxGeometry(L + gr, .22, L + gr), mat({ color: '#e9eef6' })); base.position.set(-gr / 2, -.112, -gr / 2); G.add(base);
  const suelo = malla(new THREE.PlaneGeometry(L, L), mat({ map: texSuelo(e.suelo) })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = .001; suelo.castShadow = false; G.add(suelo);

  const pared = (hueco) => { // plano con hueco rectangular [x, y, w, h] centrado en x
    const s = new THREE.Shape(); s.moveTo(-m, 0); s.lineTo(m, 0); s.lineTo(m, H); s.lineTo(-m, H); s.closePath();
    if (hueco) { const [x, y, w, h] = hueco, p = new THREE.Path(); p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y + h); p.lineTo(x + w / 2, y + h); p.lineTo(x + w / 2, y); p.closePath(); s.holes.push(p); }
    return s;
  };
  const hv = e.ventana ? [0, .95, Math.min(1.7, L * .36), 1.2] : e.escaparate ? [0, .5, L * .72, 1.75] : null; // en la pared izquierda
  const izq = new THREE.Group(); izq.rotation.y = Math.PI / 2; izq.position.x = -m; G.add(izq);
  const fondo = new THREE.Group(); fondo.position.z = -m; G.add(fondo);
  for (const [g, h, sem] of [[izq, hv, 3], [fondo, null, 11]]) {
    const geo = new THREE.ExtrudeGeometry(pared(h), { depth: gr, bevelEnabled: false }); geo.translate(0, 0, -gr);
    g.add(malla(geo, [blanco, canto]));
    const gs = new THREE.ShapeGeometry(pared(h)), uv = gs.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / L + .5, uv.getY(i) / H);
    const s = malla(gs, mat({ map: texSuciedad(sem, true), transparent: true, depthWrite: false })); s.castShadow = false; s.position.z = .004; s.renderOrder = 1; g.add(s); sucios.push(s.material);
    if (e.chapa) { const p = new Pieza(); for (let x = -m + .13; x < m; x += .26) p.caja(.07, H, .03, x, 0, .012, '#cfdbea', { r: .01 }); g.add(malla(p.fin(), mat({ vertexColors: true }))); }
    else { const p = new Pieza(); p.caja(L, .1, .025, 0, 0, .012, '#ffffff', { r: .005 }); g.add(malla(p.fin(), mat({ vertexColors: true }))); }
  }
  if (hv) {
    const [x, y, w, h] = hv, p = new Pieza(), c = '#ffffff';
    p.caja(w + .14, .07, .2, x, y - .07, 0, c).caja(w + .14, .07, .2, x, y + h, 0, c).caja(.07, h, .2, x - w / 2 - .035, y, 0, c).caja(.07, h, .2, x + w / 2 + .035, y, 0, c);
    p.caja(.05, h, .05, x, y, -.05, c); if (e.ventana) p.caja(w, .045, .05, x, y + h * .62, -.05, c);
    izq.add(malla(p.fin(), mat({ vertexColors: true })));
    const cielo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#6f8fb0' })); cielo.position.set(x, y + h / 2, -.12); izq.add(cielo); G.userData.cielo = cielo.material;
    // mancha de sol en el suelo con la forma de la ventana
    const xs = [[-w / 2 + .03, -.04], [.04, w / 2 - .03]];
    for (const [a, b] of xs) { const z0 = -b, z1 = -a, tz = v => Math.min(v, m - .06), d0 = y * .8, d1 = (y + h) * 1.35, k = .3, g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-m + d0, 0, tz(z0 + d0 * k), -m + d0, 0, tz(z1 + d0 * k), -m + d1, 0, tz(z1 + d1 * k), -m + d1, 0, tz(z0 + d1 * k)], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const q = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); q.position.y = .012; q.renderOrder = 3; G.add(q); sol.push(q.material); }
  }
  if (e.claraboya) { for (const x of [-1.1, .5]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.95, 3.4), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, depthWrite: false })); q.rotation.set(-Math.PI / 2, 0, -.25); q.position.set(x, .012, .2); q.renderOrder = 3; G.add(q); sol.push(q.material); } }
  if (e.puerta) { const p = new Pieza(), x = m - .62; p.caja(.98, 2.12, .06, x, 0, .02, '#ffffff').caja(.84, 2.04, .05, x, 0, .045, '#2467e0').caja(.62, .75, .02, x, 1.12, .07, '#1557d0').caja(.62, .75, .02, x, .2, .07, '#1557d0').bola(.035, x - .33, 1.0, .1, '#e9eef6'); fondo.add(malla(p.fin(), mat({ vertexColors: true }))); }
  if (e.persiana) { const p = new Pieza(), w = Math.min(1.5, L * .42), x = m - w / 2 - .2, h = Math.min(2.4, H - .3); p.caja(w + .16, h + .1, .05, x, 0, .02, '#ffffff'); for (let y = 0; y < h - .05; y += .16) p.caja(w, .15, .06, x, y, .045, '#2467e0', { r: .025 }); p.caja(.3, .04, .05, x, .12, .08, '#e9eef6'); fondo.add(malla(p.fin(), mat({ vertexColors: true }))); }
  const s = malla(new THREE.PlaneGeometry(L, L), mat({ map: texSuciedad(23, false), transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .006; s.castShadow = false; s.renderOrder = 1; G.add(s); sucios.push(s.material);
  G.userData.sucios = sucios; G.userData.sol = sol;
  return G;
}

/* ---------- El camión ---------- */
function construyeCamion() {
  const T = new THREE.Group(), C = new THREE.Group(), p = new Pieza(), A = '#1557d0', B = '#ffffff', N = '#1b2133';
  p.caja(1.5, .16, 4.3, 0, .42, -.05, N); // chasis
  p.caja(1.95, .1, 3.1, 0, .74, -.75, B); // caja abierta
  for (const x of [-.94, .94]) p.caja(.07, .95, 3.1, x, .65, -.75, A);
  p.caja(1.95, .95, .07, 0, .65, -2.27, A).caja(1.95, 1.2, .07, 0, .65, .77, A);
  for (const x of [-.94, .94]) p.caja(.1, .07, 3.16, x, 1.58, -.75, B); p.caja(1.98, .07, .1, 0, 1.58, -2.27, B);
  p.caja(1.85, 1.0, 1.25, 0, .5, 1.62, B, { r: .12 }).caja(1.75, .85, 1.0, 0, 1.3, 1.45, B, { r: .16 }); // cabina
  p.caja(1.5, .55, .04, 0, 1.42, 1.94, '#23324f', { r: .02 }); // luna
  for (const x of [-.875, .875]) p.caja(.03, .48, .62, x, 1.45, 1.45, '#23324f', { r: .012 }).caja(.02, .04, .16, x * 1.065, 1.15, 1.25, N);
  p.caja(1.86, .2, .1, 0, .42, 2.24, A, { r: .04 }).caja(.9, .16, .03, 0, .78, 2.25, N);
  for (const x of [-.68, .68]) p.caja(.3, .17, .04, x, .76, 2.245, '#ffe9a8', { r: .018 }).barra([x * 1.33, 1.35, 1.85], [x * 1.58, 1.4, 1.95], .015, N).caja(.05, .3, .14, x * 1.6, 1.25, 1.95, N);
  T.add(C); C.add(malla(p.fin(), mat({ vertexColors: true })));
  const r = new Pieza(); for (const z of [1.55, -1.45]) for (const x of [-.8, .8]) r.cil(.4, .4, .28, x, .26, z, '#1b1e27', { rz: Math.PI / 2, seg: 28 }).cil(.2, .2, .3, x, .25, z, '#cfd6df', { rz: Math.PI / 2 });
  T.add(malla(r.fin(), mat({ vertexColors: true })));
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .8), mat({ transparent: true })); rot.position.set(.98, 1.12, -.75); rot.rotation.y = Math.PI / 2; C.add(rot);
  const pinta = () => { rot.material.map = lienzo(1160, 320, (g, w, h) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 142px Archivo, Arial, sans-serif'; if ('fontStretch' in g) g.fontStretch = 'expanded'; let s = 142; while (g.measureText('Vaciados Turia').width > w - 70) g.font = `800 ${--s}px Archivo, Arial, sans-serif`; g.fillText('Vaciados Turia', w / 2, h / 2 + 8); }); rot.material.needsUpdate = true; };
  pinta();
  // la carga sube según se llena
  const cg = new Pieza(), a = azar(5), col = ['#c99a63', '#b9553a', '#d9a02f', '#7f9a78', '#eee8dc', '#a86f42', '#2c3038', '#5d86b8', '#b38450'];
  for (let i = 0; i < 26; i++) { const w = .35 + a() * .35; cg.caja(w, .4 + a() * .25, .35 + a() * .3, (a() - .5) * 1.15, -.35 + a() * .2, -.75 + (a() - .5) * 2.4, col[i % 9], { ry: a() * 3, rz: (a() - .5) * .5, r: .03 }); }
  const carga = malla(cg.fin(), mat({ vertexColors: true })); C.add(carga);
  T.userData = { C, carga, pinta };
  return T;
}

/* ---------- Motor ---------- */
export class Escena {
  constructor(canvas, { zona, alCambiar = () => {}, quieto = false, camion = true, azimut } = {}) {
    Object.assign(this, { canvas, zona, alCambiar, quieto, azimut });
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping;
    this.S = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(20, 1, 1, 120);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#8fa6d8', 1.5); this.S.add(this.hemi);
    const s = this.luz = new THREE.DirectionalLight('#ffffff', 2); s.position.set(5.5, 10, 7.5); s.castShadow = true; s.shadow.mapSize.setScalar(innerWidth < 821 ? 1024 : 1536); s.shadow.bias = -.0004; s.shadow.normalBias = .025; s.shadow.radius = 2.5;
    Object.assign(s.shadow.camera, { left: -7.5, right: 8, top: 7.5, bottom: -7.5, near: 1, far: 30 }); s.target.position.set(1, 0, 0); this.S.add(s, s.target);
    const tierra = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#0a2342', opacity: .24 })); tierra.rotation.x = -Math.PI / 2; tierra.position.y = -.225; tierra.receiveShadow = true; this.S.add(tierra);
    if (camion) { this.camion = construyeCamion(); this.S.add(this.camion); }
    this.items = []; this.progreso = 0; this.limpio = 0; this.ida = 0; this.bote = 0; this.vb = 0; this.salas = {};
    this.nitidez = this.rapida = 1; this._fr = []; this.comun = mat({ vertexColors: true }); this.toque = mat({ vertexColors: true, emissive: '#0d2f78' });
    this.rayo = new THREE.Raycaster(); this.visible = true; this._t = 0; this._sobre = null;
    this._bucle = this._bucle.bind(this);
  }
  cargar(nombre) {
    const e = ESPACIOS[nombre]; this.e = e; this.nombre = nombre;
    if (this.sala) this.S.remove(this.sala.G);
    if (!this.salas[nombre]) {
      const G = new THREE.Group(), sala = construyeSala(e), items = [], ids = {}, r = azar(41); G.add(sala);
      for (const [tipo, x, z, giro = 0, o = {}] of e.cosas) {
        const g = OBJ[tipo](...(o.args || [])), m = malla(g, this.comun);
        const s = o.s || 1; m.scale.setScalar(s); m.rotation.order = 'YXZ'; m.rotation.set((o.rx || 0) * RAD, giro * RAD, (o.rz || 0) * RAD); m.position.set(x, o.y || 0, z);
        if (o.rx === 90) { g.computeBoundingBox(); m.position.y += g.boundingBox.max.z * s; m.position.z -= .3; }
        G.add(m); m.updateMatrixWorld();
        const it = { m, tipo, s, p0: m.position.clone(), q0: m.quaternion.clone(), t: 0, quitado: false, mano: false, caja: new THREE.Box3().setFromObject(m), base: ids[o.sobre], hijos: [], alza: 0, ruido: r(), eje: V(r() - .5, r() * .6, r() - .5).normalize(), giro: (r() > .5 ? 1 : -1) * (1.6 + r() * 1.6), fin: V((r() - .5) * .9, 0, -.75 + (r() - .5) * 2) };
        if (o.id) ids[o.id] = it; if (it.base) it.base.hijos.push(it); items.push(it);
      }
      // orden: lo de encima antes que lo de debajo, y de la entrada hacia el fondo
      const nota = it => it.p0.x + it.p0.z + it.ruido * 2.2 - (it.tipo === 'alfombra' ? 50 : 0) - (it.base ? 0 : 0);
      const orden = []; const mete = it => { if (orden.includes(it)) return; it.hijos.forEach(mete); orden.push(it); };
      [...items].sort((a, b) => nota(b) - nota(a)).forEach(mete); orden.forEach((it, i) => it.umbral = (i + .6) / (orden.length + .3));
      this.salas[nombre] = { G, sala, items };
    }
    this.sala = this.salas[nombre]; this.items = this.sala.items; this.S.add(this.sala.G);
    for (const it of this.items) { it.mano = false; it.quitado = false; it.t = 0; it._t = -1; } this.sombra = true;
    if (this.camion) { this.camion.position.x = this.cx = e.lado / 2 + 1.75; this.camion.scale.setScalar(.88); }
    this.setProgreso(this.progreso, true); this.encuadra(); this.despierta();
  }
  get quedan() { return this.items.filter(i => !i.quitado).length; }
  setProgreso(p) { this.progreso = p; for (const it of this.items) it.quitado = it.mano || p >= it.umbral; this._avisa(); }
  quitar(it, dir) { if (it.quitado) return; const f = i => { i.hijos.forEach(f); if (!i.quitado) { i.mano = i.quitado = true; i.dir = dir; } }; f(it); this._avisa(); }
  llenar() { for (const it of this.items) { it.mano = false; it.dir = null; } this.setProgreso(this.progreso); }
  _avisa() { const q = this.quedan; if (q !== this._q || this._n !== this.nombre) { this._q = q; this._n = this.nombre; this.alCambiar(q, this.items.length); } this.despierta(); }
  /* Encaja sala y camión en el hueco que deja el texto */
  encuadra() {
    const c = this.canvas, W = c.clientWidth, H = c.clientHeight; if (!W || !H || !this.e) return;
    this._tamano();
    const b = c.getBoundingClientRect(), z = this.zona ? this.zona.getBoundingClientRect() : b;
    const r = { x0: z.left - b.left, y0: z.top - b.top, x1: z.right - b.left, y1: z.bottom - b.top };
    const alto = W < 821, az = (this.azimut ?? (alto ? 52 : 38)) * RAD, el = (alto ? 35 : 30) * RAD;
    const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), m = this.e.lado / 2, h = this.e.alto;
    const sala = [[-m - .16, -.24, m + .02], [m + .02, -.24, m + .02], [m + .02, -.24, -m], [-m - .16, h, m + .02], [-m - .16, h, -m - .16], [m + .02, h, -m - .16]].map(p => V(...p)), todo = [...sala];
    if (this.camion) for (const x of [this.cx - .95, this.cx + .95]) for (const z of [-3, 1.2]) for (const y of [0, 1.7]) todo.push(V(x, y, z));
    const encaja = pts => {
      const o = V(0, 0, 0); pts.forEach(p => o.add(p)); o.divideScalar(pts.length); let d = 30, cx = 0, cy = 0;
      for (let i = 0; i < 7; i++) {
        this.cam.position.copy(o).addScaledVector(dir, d); this.cam.lookAt(o); this.cam.updateMatrixWorld();
        let a = 1e9, b = -1e9, c = 1e9, f = -1e9; for (const p of pts) { const q = p.clone().project(this.cam), X = (q.x + 1) / 2 * W, Y = (1 - q.y) / 2 * H; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); f = Math.max(f, Y); }
        cx = (a + b) / 2; cy = (c + f) / 2; if (i < 6) d *= Math.max((b - a) / (r.x1 - r.x0), (f - c) / (r.y1 - r.y0));
      }
      return { pos: this.cam.position.clone(), dx: cx - (r.x0 + r.x1) / 2, dy: cy - (r.y0 + r.y1) / 2 };
    };
    this.cam.aspect = W / H; this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    this.planos = { W, H, todo: encaja(todo), sala: encaja(sala) }; this._camara(); this.despierta();
  }
  /* Con el camión se ve todo; cuando se marcha, la cámara se acerca a la sala vacía */
  _camara() {
    const q = this.planos; if (!q) return; const k = suave(.45, 1, this.ida), a = q.todo, b = q.sala;
    this.cam.position.lerpVectors(a.pos, b.pos, k); this.cam.setViewOffset(q.W, q.H, a.dx + (b.dx - a.dx) * k, a.dy + (b.dy - a.dy) * k, q.W, q.H); this.cam.updateMatrixWorld();
  }
  /* Qué objeto hay bajo el dedo */
  bajo(cx, cy, margen = .06) {
    const b = this.canvas.getBoundingClientRect(); this.rayo.setFromCamera(new THREE.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), this.cam);
    let mejor = null, dm = 1e9; const q = V(0, 0, 0), k = new THREE.Box3();
    for (const it of this.items) { if (it.quitado || it.t > .02) continue; k.copy(it.caja).expandByScalar(margen); if (this.rayo.ray.intersectBox(k, q)) { const d = q.distanceTo(this.cam.position); if (d < dm) { dm = d; mejor = it; } } }
    return mejor;
  }
  resalta(it) { if (it !== this._sobre) { this._sobre = it; this.despierta(); } }
  despierta() { if (!this._raf && this.visible && !this.manual) { this._t = performance.now(); this._raf = requestAnimationFrame(this._bucle); } }
  _bucle(t) {
    this._raf = 0; const ms = t - this._t, dt = Math.min(.05, ms / 1000); this._t = t;
    const sigue = this.paso(dt), mueve = sigue && this.sombra; if (mueve) { this._nitida(this.rapida); this._mide(ms); } else this._fr.length = 0;
    if (!sigue && this.nitidez < 1) { clearTimeout(this._fino); this._fino = setTimeout(() => { if (!this._raf && this.visible) { this._nitida(1); this.pinta(); } }, 220); }
    this.pinta(!sigue); if (sigue && this.visible && !this._raf) this._raf = requestAnimationFrame(this._bucle);
  }
  // Las sombras solo se recalculan si algo se ha movido, y en fotogramas alternos mientras se mueve
  pinta(todo = true) { this._n2 = (this._n2 || 0) + 1; if (this.sombra && (todo || this._n2 % 2)) { this.R.shadowMap.needsUpdate = true; this.sombra = false; } this.R.render(this.S, this.cam); }
  // Si el equipo no llega a unos 45 fotogramas por segundo, baja la resolución por pasos
  _mide(ms) {
    if (ms < 2 || ms > 400) return; const f = this._fr; f.push(ms); if (f.length < 14) return;
    const med = f.sort((a, b) => a - b)[7]; f.length = 0; if (med < 22 || this.rapida <= .5) return;
    this.rapida = Math.max(.5, this.rapida * (med > 45 ? .65 : .82)); this._nitida(this.rapida);
  }
  // En movimiento, la resolución que aguante el equipo; en reposo, siempre nítida
  _nitida(v) { if (v === this.nitidez) return; this.nitidez = v; this._tamano(); }
  _tamano() { const c = this.canvas; this.R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6) * this.nitidez); this.R.setSize(c.clientWidth, c.clientHeight, false); }
  // Deja lista otra sala mientras no pasa nada, para que el cambio sea inmediato
  prepara(nombre) { if (this.salas[nombre]) return; const a = this.nombre, p = this.progreso, ts = this.items.map(i => [i.mano, i.quitado, i.t]); this.cargar(nombre); this.R.compile(this.S, this.cam); this.cargar(a); this.items.forEach((i, k) => { [i.mano, i.quitado, i.t] = ts[k]; }); this.setProgreso(p); }
  paso(dt) {
    let sigue = false, dentro = 0; const n = this.items.length || 1, vel = this.quieto ? 1e3 : 1;
    for (const it of this.items) {
      const meta = it.quitado ? 1 : 0;
      if (it.t !== meta) { const antes = it.t; it.t = lim(it.t + (meta ? 1 : -1.6) * dt * vel / .95); sigue = true; if (it.t === 1 && antes < 1) this.vb -= .5; }
      const al = it === this._sobre && !it.quitado ? 1 : 0; if (Math.abs(it.alza - al) > .01) { it.alza += (al - it.alza) * Math.min(1, dt * 14); sigue = true; } else it.alza = al;
      it.m.material = al ? this.toque : this.comun;
      dentro += it.t; if (it.t !== it._t || it.alza !== it._a) { it._t = it.t; it._a = it.alza; this._coloca(it); this.sombra = true; }
    }
    const f = dentro / n, L = suave(.72, 1, f); if (Math.abs(L - this.limpio) > .002) { this.limpio += (L - this.limpio) * Math.min(1, dt * 5 * vel); sigue = true; } else this.limpio = L;
    const k = this.limpio, u = this.sala.sala.userData; u.sucios.forEach(m => { m.opacity = 1 - k; m.visible = k < .995; }); u.sol.forEach(m => m.opacity = k * .62); u.cielo?.color.set('#7f93ab').lerp(new THREE.Color('#bfe4ff'), k);
    this.luz.intensity = 1.95 + k * .55; this.hemi.intensity = 1.85 + k * .55; this.luz.color.set('#e6ecff').lerp(new THREE.Color('#fff4dc'), k);
    if (this.camion) {
      const c = this.camion, { C, carga } = c.userData; carga.position.y = .3 + 1.05 * Math.min(1, f * 1.1); carga.visible = f > .04;
      this.vb += (-this.bote * 160 - this.vb * 9) * dt; this.vb = lim(this.vb, -1.4, 1.4); this.bote = lim(this.bote + this.vb * dt, -.09, .09); if (Math.abs(this.bote) + Math.abs(this.vb) > .003) sigue = true; else this.bote = this.vb = 0; C.position.y = this.quieto ? 0 : this.bote;
      const fuera = f > .999 ? 1 : 0; if (this.ida !== fuera) { this.ida = lim(this.ida + (fuera ? .55 : -1.8) * dt * vel); this._camara(); sigue = this.sombra = true; }
      const x = Math.max(0, this.ida - .18) / .82; c.position.z = -.9 + 14 * x * x; c.visible = this.ida < 1; C.rotation.x = this.ida > .18 && this.ida < 1 ? -.02 : 0;
    }
        return sigue;
  }
  _coloca(it) {
    const { m, p0, t } = it; if (t >= 1) { m.visible = false; return; } m.visible = true;
    if (t <= 0) { m.position.copy(p0); m.position.y += it.alza * .07; m.quaternion.copy(it.q0); m.scale.setScalar(it.s); return; }
    const e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, f = V(this.cx + it.fin.x * .85, 1.05, it.fin.z - .9), alto = Math.max(3.1, p0.y + 1.6);
    const a = p0.clone(); a.y = alto; if (it.dir) { a.x += it.dir * .8; a.z -= it.dir * .8; } const b = f.clone(); b.y = alto + .6; b.x -= .4; const u = 1 - e;
    m.position.set(0, 0, 0).addScaledVector(p0, u ** 3).addScaledVector(a, 3 * u * u * e).addScaledVector(b, 3 * u * e * e).addScaledVector(f, e ** 3);
    m.quaternion.setFromAxisAngle(it.eje, it.giro * e).multiply(it.q0); m.scale.setScalar(it.s * (1 - .62 * suave(.35, .95, e)) * (1 - suave(.93, 1, t) * .6));
  }
  ver(si) { this.visible = si; if (si) this.despierta(); }
}
