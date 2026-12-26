import { OBJECTS } from './objects.js';
import { mesh } from './mesher.js';

// Ombre di contatto: quanto è chiuso lo spazio davanti a ogni vertice, con tutto l'oggetto montato e col solo pezzo (esploso)
const REACH = [0.035, 0.09, 0.2, 0.42], WEIGHT = [0.2, 0.26, 0.3, 0.24];
function shade({ position: p, normal: n }, f, others) {
  const out = new Float32Array((p.length / 3) * 2);
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
    let all = 0, own = 0;
    for (let k = 0; k < 4; k++) {
      const d = REACH[k], x = p[i] + n[i] * d, y = p[i + 1] + n[i + 1] * d, z = p[i + 2] + n[i + 2] * d;
      const a = f(x, y, z), near = others.reduce((m, g) => Math.min(m, g(x, y, z)), a), free = d * 0.82;
      own += WEIGHT[k] * Math.min(Math.max(1 - a / free, 0), 1); all += WEIGHT[k] * Math.min(Math.max(1 - near / free, 0), 1);
    }
    out[j] = 1 - all; out[j + 1] = 1 - own;
  }
  return out;
}

self.onmessage = ({ data }) => {
  const { [data.part]: me, ...rest } = OBJECTS[data.id].parts, started = performance.now();
  const m = mesh({ smooth: true, ...me }, data.h);
  if (data.kind === 'wire') m.shade = new Float32Array((m.position.length / 3) * 2).fill(1);
  else { delete m.wire; m.shade = shade(m, me.f, Object.values(rest).map((o) => o.f)); }
  const buffers = Object.values(m).map((a) => a.buffer);
  self.postMessage({ ...data, ...m, ms: performance.now() - started }, buffers);
};
