// Visore di oggetti 3D: rotazione col dito, tocco elastico, zoom, sezione, esploso, scansione a puntini, reticolo, giostra.
// Uso: const v = new Viewer(canvas, opzioni); v.show('id'); poi si cambia v.state (vedi sotto). Nessun testo e nessun colore di pagina qui dentro.
import * as THREE from '../vendor/three.js';
import { OBJECTS } from './objects.js';
import { MATERIALS } from './materials.js';
import { startMeshing } from './source.js';
import { occlude, apart } from './shade.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { abs, min, max, exp, hypot, sin, cos, tan, PI } = Math;
const clamp = (v, a, b) => min(max(v, a), b);
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const about = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
const turnOf = (a) => Math.atan2(sin(a), cos(a));
const FOV = 28, HALF = tan((FOV * PI) / 360), OPEN = 99;

// Luci da studio: pannelli morbidi che danno riflessi lunghi e puliti. Sono la metà del realismo.
function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x4d4f54);
  for (const [w, h, x, y, z, power] of [[9, 3, 0, 8, 4, 20], [2, 8, -9, 2, 4, 13], [1.4, 7, 9, 1, 3, 9], [7, 1.2, 0, 3, -9, 12], [12, 12, 0, -9, 0, 0.12]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, 0.03, 0.1, 100, { size: 256 }).texture;
  pm.dispose(); return tex;
}

// Grana calcolata nel materiale: resta nitida a qualsiasi ingrandimento, senza immagini, e sfuma da lontano per non sfarfallare
function grain(material, scale, amount) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vObj; uniform mat3 normalMatrix;
      float h3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 p = vObj * ${scale.toFixed(1)}; float e = .35, c = n3(p);
        float fade = 1. - smoothstep(.25, .9, length(fwidth(p)));
        vec3 g = vec3(n3(p+vec3(e,0,0))-c, n3(p+vec3(0,e,0))-c, n3(p+vec3(0,0,e))-c);
        normal = normalize(normal - normalMatrix * g * ${amount.toFixed(3)} * fade); }`);
  };
  return material;
}

// Strisce zebrate: mostrano se le superfici scorrono bene. Utili anche a chi modella, per trovare ammaccature.
const zebra = (clippingPlanes) => new THREE.ShaderMaterial({ clipping: true, clippingPlanes,
  vertexShader: `#include <clipping_planes_pars_vertex>
    varying vec3 vN; varying vec3 vP;
    void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vP = mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
    }`,
  fragmentShader: `#include <clipping_planes_pars_fragment>
    varying vec3 vN; varying vec3 vP;
    void main() {
      #include <clipping_planes_fragment>
      vec3 r = reflect(normalize(vP), normalize(vN)); float s = (atan(r.y, r.z + 1.6) + r.x * 0.12) * 6.0, w = fwidth(s);
      gl_FragColor = vec4(mix(vec3(0.012), vec3(0.88), smoothstep(0.0, w * 1.5 + 0.001, abs(fract(s) - 0.5) * 2.0 - 0.5)), 1.0);
      #include <colorspace_fragment>
    }` });

// Puntini che da sparsi si ricompongono: join va da 0 a 1
function scattered(material, uniforms) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 fly; uniform float join; uniform float clock;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float away = 1.0 - smoothstep(0.0, 1.0, clamp((join - fly.w * 0.25) / 0.75, 0.0, 1.0)), turnBy = away * -2.6;
      transformed += fly.xyz * away + away * 0.09 * sin(clock * vec3(0.9, 1.1, 0.8) + fly.wzy * 9.0);
      transformed.xz = mat2(cos(turnBy), sin(turnBy), -sin(turnBy), cos(turnBy)) * transformed.xz;`);
  };
  return material;
}

// Punti uniformi sulla superficie, qualunque sia la finezza della mesh
function scatter({ position: p, index }, count) {
  const areas = new Float32Array(index.length / 3), out = new Float32Array(count * 3), at = (i, k) => p[index[i] * 3 + k];
  let sum = 0;
  for (let i = 0; i < areas.length; i++) {
    const t = i * 3, u = [0, 1, 2].map((k) => at(t + 1, k) - at(t, k)), v = [0, 1, 2].map((k) => at(t + 2, k) - at(t, k));
    areas[i] = sum += hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
  }
  for (let n = 0, i = 0; n < count; n++) {
    const want = ((n + Math.random()) / count) * sum;
    while (i < areas.length - 1 && areas[i] < want) i++;
    let a = Math.random(), b = Math.random();
    if (a + b > 1) { a = 1 - a; b = 1 - b; }
    for (let k = 0; k < 3; k++) out[n * 3 + k] = at(i * 3, k) * (1 - a - b) + at(i * 3 + 1, k) * a + at(i * 3 + 2, k) * b + (Math.random() - 0.5) * 0.012;
  }
  return out;
}

function geometry(m) {
  const g = new THREE.BufferGeometry(), n = m.position.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(m.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3));
  g.setAttribute('shade', new THREE.BufferAttribute(m.shade || new Float32Array(n * 2).fill(1), 2));
  if (m.uv) g.setAttribute('uv', new THREE.BufferAttribute(m.uv, 2));
  g.setIndex(new THREE.BufferAttribute(m.index, 1)); g.computeBoundingSphere();
  return g;
}

export class Viewer {
  // opzioni: background (colore dietro al reticolo, uguale alla pagina), dots (puntini, reticolo, facce di sezione), touch ('none' o 'pan-y'),
  //          wheel (true = la rotella ingrandisce; false = solo con Ctrl/pizzico), onready, onfront(id), onpick(id), onerror(err)
  constructor(canvas, o = {}) {
    this.o = { background: 0xe9ecef, dots: 0x2417f2, touch: 'none', wheel: false, ...o };
    this.canvas = canvas; this.small = matchMedia('(max-width: 860px)').matches; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Tutto quello che la pagina può cambiare in ogni momento
    this.state = { mode: 'solid', section: 0, explode: 0, zoom: 1, reveal: null, inset: { top: 0, right: 0, bottom: 0, left: 0 } };
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.debug.checkShaderErrors = false; r.localClippingEnabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    this.scene = new THREE.Scene(); this.scene.environment = studio(r);
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 5, 6); this.scene.add(key);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 90);
    Object.assign(this, { user: new THREE.Quaternion(), spin: V(), goal: null, ray: new THREE.Raycaster(), touched: false, time: 0, fresh: true, inbox: [], press: null });
    this.now = { dist: 14, ox: 0, oy: 0, explode: 0, zoom: 1 };
    Object.assign(this, { rest: 0, pace: 16, count: 0, quality: 1, idle: 16, slow: 0, trial: null, locked: false });
    this.planes = {}; for (const n of ['solid', 'points', 'wire']) this.planes[n] = new THREE.Plane(V(0, 1, 0), OPEN);
    this.fly = { join: { value: 1 }, clock: { value: 0 } };
    this.ring = { on: false, rot: 0, target: 0, speed: 0, auto: !this.reduced, wait: 0 };

    const { solid, points, wire } = this.planes, dots = this.o.dots, flat = { toneMapped: false };
    this.mats = {
      cap: new THREE.MeshBasicMaterial({ color: dots, side: THREE.BackSide, clippingPlanes: [solid], ...flat }),
      zebra: zebra([solid]),
      wire: new THREE.LineBasicMaterial({ color: dots, transparent: true, opacity: 0.75, clippingPlanes: [wire], ...flat }),
      hidden: new THREE.MeshBasicMaterial({ color: this.o.background, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2, clippingPlanes: [wire], ...flat }),
      points: scattered(new THREE.PointsMaterial({ color: dots, size: this.small ? 0.024 : 0.018, transparent: true, clippingPlanes: [points], ...flat }), this.fly),
    };
    this.skins = {}; this.models = {}; this.ids = Object.keys(OBJECTS);
    for (const id of this.ids) {
      const def = OBJECTS[id]; def.size ??= 4.7; // i modelli da file vengono portati a questa misura
      const m = this.models[id] = { id, def, turn: new THREE.Group(), parts: {}, layers: { solid: [], caps: [], wire: [], points: [] }, size: 0.0001, count: def.parts ? Object.keys(def.parts).length : 1e9, swim: { rot: 0, at: V(), v: V(), turn: V(), w: V() } };
      m.turn.visible = false; this.scene.add(m.turn);
    }
    this.model = this.models[this.ids[0]];
    this.warmUp();
    const fail = (e) => this.o.onerror?.(e);
    this.source = startMeshing(this.small, (m) => this.inbox.push(m), fail);
    const files = this.ids.filter((id) => OBJECTS[id].file);
    if (files.length) import('./files.js').then((f) => Promise.all(files.map((id) => f.load(id, OBJECTS[id], this)))).catch(fail);
    this.gestures();
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize();
    // Fuori dallo schermo non si disegna niente: batteria e scorrimento ringraziano
    new IntersectionObserver((es) => { this.seen = es[es.length - 1].isIntersecting; }).observe(canvas); this.seen = true;
    let before = performance.now();
    r.setAnimationLoop((t) => { const ms = max(t - before, 1); before = t; if (this.seen && !this.paused && !this.brewing) this.frame(ms); });
  }

  // Materiale di un pezzo, uno solo per ogni descrizione
  skin(mat) {
    const key = typeof mat === 'string' ? mat : JSON.stringify(mat);
    if (this.skins[key]) return this.skins[key];
    const def = typeof mat === 'string' ? MATERIALS[mat] : mat;
    if (!def) throw new Error(`Materiale sconosciuto: ${mat}`);
    const { grain: g, ...rest } = def, Kind = rest.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new Kind({ clippingPlanes: [this.planes.solid], dithering: true, ...rest });
    if (g) grain(m, ...g);
    return this.skins[key] = occlude(m, key);
  }

  // Compila i materiali su un triangolo minuscolo prima che si veda qualcosa: se no il primo giro va a scatti
  warmUp() {
    const g = geometry({ position: new Float32Array([0, 0, 0, 0.01, 0, 0, 0, 0.01, 0]), normal: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), index: new Uint32Array([0, 1, 2]) }), box = new THREE.Group();
    for (const id of this.ids) for (const p of Object.values(OBJECTS[id].parts || {})) box.add(new THREE.Mesh(g, this.skin(p.mat)));
    this.scene.add(box); this.camera.position.set(0, 0, 15); this.renderer.render(this.scene, this.camera);
    box.removeFromParent(); g.dispose();
  }

  // --- comandi per la pagina
  show(id) { // mostra un oggetto da solo
    this.model = this.models[id]; this.ring.on = false;
    this.user.identity(); this.spin.set(0, 0, 0); this.goal = null; this.touched = false;
    Object.assign(this, { quality: 1, pace: 16, idle: 16, count: 0, slow: 0, trial: null }); this.sharp = clamp(devicePixelRatio, 1.5, 2.5);
    this.source.request(id);
  }
  carousel(on = true) { const r = this.ring; r.on = on; if (on) { r.target = r.rot = this.ids.indexOf(this.model.id); r.speed = 0; this.front = null; } }
  step(n) { this.ring.auto = false; this.ring.target = Math.round(this.ring.target) + n; }
  look(x, y, z = 0) { this.goal = euler(x, y, z); this.spin.set(0, 0, 0); this.touched = true; } // vista precisa, in radianti
  home() { this.goal = 'home'; this.spin.set(0, 0, 0); this.state.zoom = 1; }
  zoomBy(k) { this.state.zoom = clamp(this.state.zoom * k, 0.6, 6); }
  ready(id = this.model.id) { const m = this.models[id]; return Object.keys(m.parts).length >= m.count; }
  finished(id = this.model.id) { const m = this.models[id]; return this.ready(id) && Object.values(m.parts).every((p) => p.fine); }
  // Corrente sul logo: accende il materiale da dentro (0-1)
  glow(k) { for (const p of Object.values(this.model.parts)) { const m = p.skin?.userData.mat; if (!m) continue; m.emissive.copy(m.color); m.emissiveIntensity = k * (m.color.b > 0.5 ? 0.42 : 0.7); } }
  // Contorni visibili del logo in pixel del canvas: davanti, dietro e spigoli, ricavati dal disegno del marchio
  edges() {
    const M = this.model, P = Object.values(M.parts); if (!P.length) return [];
    if (!this.box) { const b = this.box = new THREE.Box3(); for (const p of P) { p.skin.geometry.computeBoundingBox(); b.union(p.skin.geometry.boundingBox); } }
    const { min: a, max: z } = this.box, k = (z.x - a.x) / 108, arc = (cx, cy, r, f, t, n) => Array.from({ length: n + 1 }, (_, i) => [cx + r * cos(f + ((t - f) * i) / n), cy + r * sin(f + ((t - f) * i) / n)]);
    const T = (o) => [[0, 0], [34, 0], [34, 11], [22.5, 11], [22.5, 48], [11.5, 48], [11.5, 11], [0, 11]].map(([x, y]) => [x + o, y]);
    this.shapes ??= [T(0), T(37), [[75, 0], ...arc(92, 16, 16, -PI / 2, PI / 2, 18), [86, 32], [75, 48]], arc(92, 16, 5.5, 0, -2 * PI, 18).slice(0, -1)];
    const g = P[0].group; g.updateWorldMatrix(true, false); const eye = g.worldToLocal(this.camera.position.clone()), at = (x, y, d) => { const p = V(a.x + x * k, z.y - y * k, d).applyMatrix4(g.matrixWorld).project(this.camera); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h]; }, out = [];
    for (const s of this.shapes) {
      const n = s.length, side = s.map(([x, y], i) => { const [u, v] = s[(i + 1) % n], nx = v - y, ny = -(u - x); return nx * (eye.x - (a.x + x * k)) - ny * (eye.y - (z.y - y * k)) > 0; });
      for (const [d, face] of [[z.z, eye.z > z.z], [a.z, eye.z < a.z]]) { let run = null; for (let i = 0; i < n; i++) { if (face || side[i]) { run ??= [at(...s[i], d)]; run.push(at(...s[(i + 1) % n], d)); } else if (run) { out.push(run); run = null; } } if (run) out.push(run); }
      for (let i = 0; i < n; i++) { const p = s[(i + n - 1) % n], c = s[i], q = s[(i + 1) % n], turn = abs(turnOf(Math.atan2(q[1] - c[1], q[0] - c[0]) - Math.atan2(c[1] - p[1], c[0] - p[0]))); if (turn > 0.5 && (side[i] || side[(i + n - 1) % n])) out.push([at(...c, z.z), at(...c, a.z)]); }
    }
    return out;
  }
  // Punto dell'oggetto in pixel del canvas, per le etichette HTML
  project(part, x, y, z) { const p = V(x, y, z); this.model.parts[part].group.localToWorld(p); p.project(this.camera); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h]; }

  // --- arrivo delle mesh
  receive(d) {
    const M = this.models[d.id], def = d.def || M.def.parts[d.part];
    const P = M.parts[d.part] ??= (() => { const group = new THREE.Group(); M.turn.add(group); return { group, move: V(...(def.move || [0, 0, 0])), fine: false }; })();
    const add = (o, layer) => { o.visible = layer === 'solid'; P.group.add(o); M.layers[layer].push(o); return o; };
    if (d.kind === 'wire') {
      const g = geometry(d), lines = new THREE.BufferGeometry().setAttribute('position', d.lines ? new THREE.BufferAttribute(d.lines, 3) : g.getAttribute('position'));
      if (!d.lines) lines.setIndex(new THREE.BufferAttribute(d.wire, 1));
      add(new THREE.LineSegments(lines, this.mats.wire), 'wire'); add(new THREE.Mesh(g, this.mats.hidden), 'wire');
      return;
    }
    if (P.skin) { // la mesh fine prende il posto della bozza, senza che si noti
      if (d.kind !== 'fine') return;
      const g = geometry(d), old = P.skin.geometry; P.skin.geometry = P.cap.geometry = g; P.fine = true; old.dispose(); return;
    }
    const g = geometry(d), mat = d.material || this.skin(def.mat);
    P.fine = d.kind === 'fine'; P.skin = add(new THREE.Mesh(g, mat), 'solid'); P.skin.userData.mat = mat; P.cap = add(new THREE.Mesh(g, this.mats.cap), 'caps');
    const at = scatter(d, def.points || 4000), fly = new Float32Array((at.length / 3) * 4), rnd = () => (Math.random() - 0.5) * 1.5;
    for (let i = 0, j = 0; i < at.length; i += 3, j += 4) {
      const l = hypot(at[i], at[i + 1], at[i + 2]) || 1, far = 0.25 + 1.5 * Math.random() ** 2;
      fly.set([(at[i] / l) * far + rnd(), (at[i + 1] / l) * far + rnd(), (at[i + 2] / l) * far + rnd(), Math.random()], j);
    }
    const cloud = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3)).setAttribute('fly', new THREE.BufferAttribute(fly, 4));
    add(new THREE.Points(cloud, this.mats.points), 'points').frustumCulled = false;
    if (this.ready(d.id)) { // i materiali si compilano in disparte, senza fermare la pagina
      this.brewing = true; const go = () => { this.brewing = false; this.fresh = true; M.size = 1; this.frame(16); this.o.onready?.(d.id); };
      this.renderer.compileAsync(this.scene, this.camera).then(go, go);
    }
  }

  resize() {
    const w = this.w = max(this.canvas.clientWidth, 1), h = this.h = max(this.canvas.clientHeight, 1);
    this.ratio = clamp(devicePixelRatio, 1.25, 2); // in movimento
    this.sharp = clamp(devicePixelRatio, 1.5, 2.5); // a scena ferma: è questo che toglie la sgranatura
    this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fresh = true;
  }

  // In movimento, se il dispositivo fatica, cala la definizione; da fermo torna piena
  adapt(ms, moving) {
    this.rest = moving ? 0 : this.rest + ms;
    if (moving && ms < 200) {
      this.pace += (ms - this.pace) * 0.12; this.count++;
      if (this.trial && this.count > 24) { // se calare non ha aiutato (30 fps fissi in risparmio energetico) si torna su e basta
        if (this.pace > this.trial * 0.9) { this.quality = 1; this.locked = true; }
        this.trial = null; this.count = 0;
      } else if (!this.trial && !this.locked && this.count > 20 && this.pace > 21 && this.quality > 0.7) { this.trial = this.pace; this.quality -= 0.125; this.count = 0; }
    }
    if (!moving && this.rest > 400 && ms < 200) {
      this.idle += (ms - this.idle) * 0.1;
      if (++this.slow > 20 && this.idle > 26 && !this.locked && this.sharp > this.ratio) { this.sharp = max(this.ratio, this.sharp - 0.5); this.slow = 0; this.idle = 16; }
    }
    const want = this.rest > 180 ? this.sharp : max(this.ratio * this.quality, 1);
    if (abs(want - this.renderer.getPixelRatio()) > 0.01) this.renderer.setPixelRatio(want);
  }

  // --- gesti
  gestures() {
    const c = this.canvas, on = (t, f, o) => c.addEventListener(t, f, o), fingers = new Map();
    let pinch = 0, last = 0, tap = 0, down = null, swipe = null;
    c.style.touchAction = this.o.touch; c.style.userSelect = c.style.webkitUserSelect = 'none'; c.style.cursor = 'grab';
    const at = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    // Safari non sempre rispetta touch-action: senza questi, la pagina scorre o si ingrandisce mentre si gira l'oggetto
    if (this.o.touch === 'none') {
      on('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
      let end = 0; on('touchend', (e) => { if (e.timeStamp - end < 400 && e.cancelable) e.preventDefault(); end = e.timeStamp; }, { passive: false });
      for (const t of ['gesturestart', 'gesturechange', 'dblclick']) on(t, (e) => e.preventDefault());
    }
    on('pointerdown', (e) => {
      if (e.button) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing';
      const [x, y] = at(e); last = e.timeStamp; pinch = 0; down = { x, y, t: e.timeStamp };
      this.press = { x, y, power: 1 };
      if (this.ring.on) { const r = this.ring; r.auto = false; r.speed = 0; swipe = { x, last: x, from: r.rot, way: null }; return; }
      if (fingers.size === 1) this.grab(x, y); else { this.hold = down = null; }
    });
    on('pointermove', (e) => {
      const [x, y] = at(e), ms = max(e.timeStamp - last, 1);
      if (!fingers.has(e.pointerId)) { if (e.pointerType === 'mouse') this.press = { x, y, power: 0.3 }; return; }
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.press) Object.assign(this.press, { x, y, power: 1 });
      if (this.ring.on && swipe) {
        const r = this.ring, wide = min(this.w * 0.72, 560);
        if (!swipe.way && down && hypot(x - down.x, y - down.y) > 9) swipe.way = abs(x - down.x) > abs(y - down.y) ? 'x' : 'y';
        if (swipe.way === 'x') { r.rot = swipe.from - (x - swipe.x) / wide; r.target = Math.round(r.rot); r.speed += ((-(x - swipe.last) / wide) * (1000 / ms) - r.speed) * min(1, ms / 40); }
        swipe.last = x; last = e.timeStamp; return;
      }
      if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoomBy(d / pinch); pinch = d; return; }
      if (down && hypot(x - down.x, y - down.y) > 8) down = null;
      this.drag(x, y, e.timeStamp - last); last = e.timeStamp;
    });
    const end = (e) => {
      if (!fingers.delete(e.pointerId) || fingers.size) return;
      c.style.cursor = 'grab'; this.press = null;
      const [x] = at(e), quick = down && e.type === 'pointerup' && e.timeStamp - down.t < 500;
      if (this.ring.on && swipe) {
        const r = this.ring, { way, from } = swipe, dx = x - swipe.x; swipe = null;
        if (way === 'x') {
          if (e.timeStamp - last > 80) r.speed = 0;
          r.target = down && e.timeStamp - down.t < 350 && abs(dx) > 24 ? Math.round(from) - Math.sign(dx) : clamp(Math.round(r.rot + clamp(r.speed * 0.25, -0.6, 0.6)), Math.round(from) - 1, Math.round(from) + 1);
        } else if (!way && quick) { const side = x / this.w - 0.5; if (abs(side) < 0.28) this.o.onpick?.(this.frontId()); else this.step(side < 0 ? -1 : 1); }
        return;
      }
      this.hold = null;
      if (e.timeStamp - last > 80 || pinch) this.spin.set(0, 0, 0); // chi si ferma prima di alzare il dito non vuole il lancio
      if (quick) { if (e.timeStamp - tap < 450) { this.home(); tap = 0; } else tap = e.timeStamp; } // doppio tocco: torna dritto
    };
    on('pointerup', end); on('pointercancel', end); on('pointerleave', () => { if (!fingers.size) this.press = null; });
    on('wheel', (e) => { if (this.ring.on || !(e.ctrlKey || this.o.wheel)) return; e.preventDefault(); this.zoomBy(exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); }, { passive: false });
    if (!c.hasAttribute('tabindex')) c.tabIndex = 0;
    on('keydown', (e) => {
      const t = { ArrowLeft: [0, -0.18], ArrowRight: [0, 0.18], ArrowUp: [-0.18, 0], ArrowDown: [0.18, 0] }[e.key];
      if (this.ring.on) { if (t?.[1]) this.step(Math.sign(t[1])); else if (e.key === 'Enter') this.o.onpick?.(this.frontId()); else return; }
      else if (t) { this.goal = null; this.touched = true; this.rotate(V(t[0], t[1], 0)); }
      else if (e.key === '+' || e.key === '=') this.zoomBy(1.15); else if (e.key === '-') this.zoomBy(0.87); else if (e.key === '0') this.home(); else return;
      e.preventDefault();
    });
  }

  // Angolo e distanza dal centro sul piano dell'oggetto com'era all'inizio del gesto (serve solo con spin: true)
  polar(x, y, frame) {
    const axis = V(0, 0, 1).applyQuaternion(frame), side = Math.sign(axis.z) || 1;
    this.ray.setFromCamera({ x: (x / this.w) * 2 - 1, y: 1 - (y / this.h) * 2 }, this.camera);
    const { origin: o, direction: d } = this.ray.ray, slope = d.dot(axis), flat = abs(slope) > 0.35;
    const p = d.clone().multiplyScalar(flat ? -o.dot(axis) / slope : -o.z / d.z).add(o);
    if (flat) p.applyQuaternion(frame.clone().invert());
    return { rho: hypot(p.x, p.y) / (this.model.def.size * 0.43), angle: Math.atan2(p.y, p.x) * (flat ? 1 : side) };
  }
  grab(x, y) {
    this.spin.set(0, 0, 0); this.goal = null; const frame = this.model.turn.quaternion.clone();
    this.hold = { x, y, frame, mark: [x, y], heading: null, bend: 0, swept: 0, path: 0, steer: false, off: null, last: this.polar(x, y, frame) };
  }
  // L'oggetto segue il dito in ogni direzione, senza limiti e senza assi bloccati: si ruota sempre rispetto allo schermo
  drag(x, y, ms) {
    const g = this.hold; if (!g) return;
    this.touched = true;
    const dx = x - g.x, dy = y - g.y, radius = max(60, (this.model.def.size * 0.43 * this.h) / (2 * HALF * this.now.dist)), k = 1.3 / radius;
    g.x = x; g.y = y; g.path += hypot(dx, dy);
    let turned = 0;
    if (this.model.def.spin) { // se il dito disegna un arco attorno al centro, l'oggetto gira sul suo asse come un volante
      const now = this.polar(x, y, g.frame); turned = turnOf(now.angle - g.last.angle) * clamp((min(now.rho, g.last.rho) - 0.1) / 0.25, 0, 1);
      g.last = now; g.swept += turned;
      const mx = x - g.mark[0], my = y - g.mark[1];
      if (hypot(mx, my) > 10) { const h = Math.atan2(-my, mx); if (g.heading !== null) g.bend += turnOf(h - g.heading); g.heading = h; g.mark = [x, y]; }
      const match = (g.bend * (V(0, 0, 1).applyQuaternion(g.frame).z < 0 ? -1 : 1)) / (g.swept || 1);
      if (!g.steer && g.path < radius * 2 && abs(g.bend) > 0.5 && abs(g.swept) > 0.5 && match > 0.5 && match < 1.9) {
        g.steer = true; g.off = g.frame.clone().multiply(about(g.swept)).invert().multiply(this.model.turn.quaternion); this.spin.set(0, 0, 0);
      }
    }
    const move = g.steer ? V(0, 0, turned) : V(dy * k, dx * k, 0);
    if (!g.steer) this.rotate(move);
    this.spin.lerp(move.multiplyScalar(1000 / max(ms, 8)).clampLength(0, 4.5), min(1, ms / 50));
  }
  rotate(d) { // x e y rispetto allo schermo, z attorno all'asse dell'oggetto
    const a = hypot(d.x, d.y), base = this.base();
    if (a) this.user.premultiply(new THREE.Quaternion().setFromAxisAngle(V(d.x / a, d.y / a, 0), a));
    if (d.z) this.user.multiply(base).multiply(about(d.z)).multiply(base.clone().invert());
    this.user.normalize();
  }
  base() { const [x, y, z] = this.model.def.tilt || [0, 0, 0]; return euler(x, y + (this.reduced || this.touched ? 0 : sin(this.time * 0.5) * 0.09), z); }
  frontId() { const n = this.ids.length; return this.ids[((Math.round(this.ring.target) % n) + n) % n]; }

  // --- tocco elastico: l'oggetto è sospeso, chi lo preme lo spinge via e lo inclina, poi torna ondeggiando.
  // Molla poco smorzata (circa due oscillazioni); a passi fissi, così è uguale a 60 e a 120 Hz.
  float(s, home, radius, unit, dt, strength, speed = 0) {
    const at = V(), turn = V(-abs(speed) * 0.05, speed * 0.3, speed * 0.13).clampLength(0, 0.55), t = this.press;
    if (t) {
      const dx = (t.x - this.w / 2) * unit - home.x, dy = (this.h / 2 - t.y) * unit - home.y, far = hypot(dx, dy) / radius, power = t.power * exp(-far * far * 0.45) * strength;
      const px = clamp(dx / radius, -1, 1), py = clamp(dy / radius, -1, 1);
      at.set(-px * 0.16, -py * 0.16, -0.5).multiplyScalar(radius * power); turn.x -= py * 0.42 * power; turn.y += px * 0.5 * power; turn.z -= px * py * 0.12 * power;
    }
    const steps = Math.ceil(dt / 0.017), d = dt / steps;
    for (let i = 0; i < steps; i++) {
      s.v.addScaledVector(at.clone().sub(s.at), 20 * d).multiplyScalar(exp(-2 * d)); s.at.addScaledVector(s.v, d);
      s.w.addScaledVector(turn.clone().sub(s.turn), 17 * d).multiplyScalar(exp(-1.7 * d)); s.turn.addScaledVector(s.w, d);
    }
  }

  frame(ms) {
    const dt = min(ms / 1000, 0.05), v = this.state, n = this.now, k = this.reduced || this.fresh ? 1e4 : 5, { w, h } = this, i = v.inset;
    this.time += dt; if (this.inbox.length) { this.receive(this.inbox.shift()); if (this.brewing) return; } // una mesh per fotogramma: tutte insieme si vedrebbe uno scatto
    const W = max(w - i.left - i.right, 40), H = max(h - i.top - i.bottom, 40), ring = this.ring;
    n.ox = damp(n.ox, (i.left - i.right) / 2, k, dt); n.oy = damp(n.oy, (i.top - i.bottom) / 2, k, dt);
    if (ring.on) this.spinRing(dt);
    n.zoom = damp(n.zoom, ring.on ? 1 : v.zoom, max(k, 12), dt);
    // Lo spazio libero (inset) decide la grandezza: l'oggetto ci sta intero e girandolo non esce mai
    const dist = ring.on ? 15 : (this.model.def.size / 0.94 * h) / (2 * HALF * min(W, H)) / n.zoom * (1 + n.explode * this.reachOut(this.model));
    n.dist = damp(n.dist, dist, n.zoom !== 1 && !ring.on ? 1e4 : k, dt);
    this.camera.position.set(0, 0, n.dist); this.camera.setViewOffset(w, h, -n.ox, -n.oy, w, h);
    this.camera.far = n.dist + 20; this.camera.near = max(n.dist - 8, 0.1); this.camera.updateProjectionMatrix();
    const unit = (2 * HALF * n.dist) / h;

    for (const [j, id] of this.ids.entries()) {
      const m = this.models[id], mine = m === this.model, s = m.swim;
      let size = mine ? 1 : 0;
      if (ring.on) size = this.place(m, j, W * unit, H * unit, unit, dt, k);
      else if (mine) {
        const strength = this.reduced ? 0 : this.hold ? 0.12 : 0.3; // da solo e trascinato si muove meno, se no sfugge al dito
        this.float(s, V(n.ox * unit, -n.oy * unit), m.def.size / 2, unit, dt, strength / max(n.zoom, 1));
        m.turn.position.copy(s.at);
        this.pose(m, dt, k);
        m.turn.quaternion.copy(euler(s.turn.x, s.turn.y, s.turn.z)).multiply(this.user).multiply(this.base());
      }
      m.size = this.ready(id) ? damp(m.size, size, max(k, 7), dt) : 0.0001;
      m.turn.scale.setScalar(max(m.size, 0.0001)); m.turn.visible = m.size > 0.015; m.turn.updateMatrixWorld(true);
    }
    n.explode = damp(n.explode, ring.on ? 0 : v.explode, k * 1.3, dt); apart.value = min(n.explode * 2, 1);
    for (const id of this.ids) for (const P of Object.values(this.models[id].parts)) P.group.position.copy(P.move).multiplyScalar(id === this.model.id ? n.explode : 0);
    this.paint();
    const s = this.model.swim, calm = s.v.lengthSq() + s.w.lengthSq() < 0.002;
    this.adapt(ms, !!this.hold || this.spin.lengthSq() > 0.01 || abs(n.explode - v.explode) > 0.01 || (ring.on && (abs(ring.rot - ring.target) > 0.01 || !calm)));
    this.renderer.render(this.scene, this.camera); this.fresh = false;
  }

  // Nell'esploso ci si allontana quanto basta perché i pezzi restino in vista
  reachOut(m) { return min(max(0, ...Object.values(m.parts).map((p) => p.move.length())) / m.def.size * 1.5, 0.6); }

  pose(m, dt, k) {
    const g = this.hold, base = this.base();
    if (g?.steer) { g.off.slerp(new THREE.Quaternion(), 1 - exp(-14 * dt)); this.user.copy(g.frame).multiply(about(g.swept)).multiply(g.off).multiply(base.clone().invert()).normalize(); }
    else if (this.goal) {
      const to = this.goal === 'home' ? new THREE.Quaternion() : this.goal.clone().multiply(base.clone().invert());
      this.user.slerp(to, 1 - exp(-k * 1.6 * dt)); if (this.user.angleTo(to) < 0.002) { this.user.copy(to); this.goal = null; }
    }
    if (!g && this.spin.lengthSq() > 0.0004 && !this.reduced) { this.rotate(this.spin.clone().multiplyScalar(dt)); this.spin.multiplyScalar(exp(-5 * dt)); }
  }

  // --- giostra: gli oggetti sospesi in cerchio, quello scelto davanti
  spinRing(dt) {
    const r = this.ring;
    if (r.auto && (r.wait += dt) > 4.2) { r.wait = 0; r.target++; }
    if (!this.press || this.press.power < 1) {
      if (this.reduced) r.rot = r.target;
      else { const a = r.auto ? 2.3 : 6, gap = r.rot - r.target, e = exp(-a * dt), j = (r.speed + a * gap) * dt; r.speed = (r.speed - a * j) * e; r.rot = r.target + (gap + j) * e; }
    }
    const id = this.frontId();
    if (id !== this.front) { this.front = id; this.model = this.models[id]; this.o.onfront?.(id); }
    if (!this.press && abs(r.rot - r.target) < 0.02 && this.ids.every((q) => !this.models[q].def.parts || this.ready(q))) this.source.request(id);
  }
  place(m, j, W, H, unit, dt, k) {
    const s = m.swim, r = this.ring, n = this.ids.length, part = (PI * 2) / n, low0 = n === 1 ? -1 : cos(Math.floor(n / 2) * part), ahead = cos((j - s.rot) * part);
    s.rot = this.reduced || s.rot === undefined ? r.rot : damp(s.rot, r.rot, 9 + 5 * ahead, dt); // chi sta dietro arriva un po' dopo
    const g = (j - s.rot) * part, near = clamp((cos(g) - low0) / (1 - low0), 0, 1);
    const front = min(W * 0.77, H * 0.72), behind = min(front * 0.5, W * 0.4), wide = min(W / 2 - behind / 2, front * 1.25), low = -H / 2 + front / 2 + H * 0.02, high = min(H / 2 - behind / 2, low + front * 0.75);
    const bob = this.reduced ? 0 : (sin(this.time * 0.9 + j * 2.1) * 0.03 + sin(this.time * 0.53 + j * 4) * 0.022) * front;
    const side = n === 2 ? sin(g) * 0.5 + (1 - near) : sin(g) / (n === 3 ? 0.866 : 1); // con due oggetti quello dietro si sposta di lato, se no resta nascosto
    m.turn.position.set(this.now.ox * unit + side * wide, -this.now.oy * unit + high + (low - high) * near + bob, (near - 1) * 3);
    if (!this.reduced) { this.float(s, m.turn.position, (behind + (front - behind) * near) / 2, unit, dt, 1, r.speed); m.turn.position.add(s.at); }
    const [x, y, z] = m.def.tilt || [0, 0, 0], lull = this.reduced ? 0 : sin(this.time * 0.55 + j * 2.1) * 0.3;
    m.turn.quaternion.slerp(euler(x + s.turn.x, y + lull - sin(g) * 0.12 + s.turn.y, z + s.turn.z), 1 - exp(-max(k, 8) * dt));
    return (behind + (front - behind) * near) / m.def.size;
  }

  // --- quale livello si vede e dove passa il taglio
  section(plane, nx, ny, nz, c) { plane.normal.set(nx, ny, nz); plane.constant = c; plane.applyMatrix4(this.model.turn.matrixWorld); }
  paint() {
    const { state: v, model: M, ring } = this, half = M.def.size / 2, layer = v.mode === 'zebra' || v.mode === 'solid' ? 'solid' : v.mode;
    let A = ring.on ? 'solid' : layer, B = null, y = 0; this.fly.join.value = 1; this.fly.clock.value = this.time;
    if (v.reveal !== null && !ring.on) { // racconto della scansione: puntini sparsi, oggetto a puntini, reticolo, superficie
      const t = v.reveal; this.fly.join.value = this.reduced ? 1 : clamp(t / 0.42, 0, 1); A = 'solid';
      for (const [a, b, from, to] of [[0.5, 0.66, 'points', 'wire'], [0.76, 0.94, 'wire', 'solid']]) {
        if (t < a) { A = from; break; }
        if (t < b) { A = from; B = to; y = half * (1 - 2 * ((t - a) / (b - a))); break; }
      }
    }
    for (const name in this.planes) { // sopra il taglio il livello che entra, sotto quello che esce
      const side = name === A ? -1 : 1;
      if (B && (name === A || name === B)) this.section(this.planes[name], 0, side, 0, -side * y); else this.planes[name].set(V(0, 1, 0), OPEN);
    }
    const cutting = !ring.on && v.section > 0;
    if (cutting) for (const name in this.planes) this.section(this.planes[name], -1, 0, 0, half * (1 - v.section));
    for (const id of this.ids) {
      const L = this.models[id].layers, mine = id === M.id;
      for (const l of ['solid', 'points', 'wire']) for (const o of L[l]) o.visible = mine ? l === A || l === B : l === 'solid';
      for (const o of L.caps) o.visible = mine && (cutting || !!B) && (A === 'solid' || B === 'solid');
      for (const o of L.solid) if (o.userData.mat) o.material = mine && v.mode === 'zebra' && !ring.on ? this.mats.zebra : o.userData.mat;
    }
  }
}
