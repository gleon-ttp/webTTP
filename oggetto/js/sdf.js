// Attrezzi per descrivere un oggetto come campo di distanza (SDF): f(x, y, z) < 0 dentro, 0 sulla superficie, > 0 fuori.
// Unità: l'oggetto intero misura circa 4 e sta attorno all'origine. X destra, Y alto, Z verso chi guarda.
const { abs, min, max, hypot, atan2, cos, sin, sqrt, PI, ceil } = Math;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

// Unione, intersezione e sottrazione con raccordo di raggio circa k
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const cut = (a, b, k = 0.02) => smax(a, -b, k); // toglie b da a

// Rilievi e canali da sommare a una quota: larghi w, centrati in c
export const bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
export const groove = (d, w) => Math.exp(-(d * d) / (w * w));

export const sphere = (x, y, z, r) => hypot(x, y, z) - r;
export const box = (x, y, z, w, h, d, r = 0.03) => { // semilati w, h, d e raggio degli spigoli
  const a = abs(x) - w + r, b = abs(y) - h + r, c = abs(z) - d + r;
  return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
};
// Estrusione: d2 è la distanza dal contorno, dz quella dalle due facce; r arrotonda lo spigolo
export function roundedSlab(d2, dz, r) {
  const a = d2 + r, b = dz + r;
  return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r;
}
// Poligono regolare di n lati, dato l'apotema
export function ngon(x, y, n, apothem) {
  const s = (2 * PI) / n, a = atan2(y, x), f = a - Math.round(a / s) * s;
  return hypot(x, y) * cos(f) - apothem;
}

function segments(points, closed, axis = false) { // axis: i lati che stanno sull'asse non sono superficie, se no resterebbe un taglio al centro
  const n = points.length, m = closed ? n : n - 1;
  return (x, y) => {
    let best = 1e9, inside = false;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = points[i], [bx, by] = points[(i + 1) % n];
      if (i < m && !(axis && ax < 1e-6 && bx < 1e-6)) {
        const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = wx - ex * t, dy = wy - ey * t; best = min(best, dx * dx + dy * dy);
      }
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
    return inside ? -sqrt(best) : sqrt(best);
  };
}
// Contorno chiuso qualsiasi, e contorno simmetrico dato come semiprofilo (dall'asse x=0 all'asse x=0)
export const polygon = (points) => segments(points, true);
export function halfPolygon(points) { const f = segments(points, false); return (x, y) => f(abs(x), y); }

// Curva morbida per i punti dati (Catmull-Rom)
export function curve(points, per = 10, closed = false) {
  const n = points.length, out = [], at = (i) => (closed ? points[(i + n) % n] : points[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < per; k++) {
    const t = k / per, p = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(p[1].map((_, c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3)));
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

// Contorno costoso (tanti lati) letto da una griglia con spline cubica: veloce, e la curvatura continua
// evita le sfaccettature nei riflessi. area = [x0, y0, x1, y1], con un margine di almeno 0.5 attorno alla forma.
export function sampled(f, [x0, y0, x1, y1], H = 0.026) {
  const M = 3, W = ceil((x1 - x0) / H) + 2 * M, R = ceil((y1 - y0) / H) + 2 * M;
  let grid = null;
  return (x, y) => {
    if (!grid) { grid = new Float32Array(W * R); for (let j = 0; j < R; j++) for (let i = 0; i < W; i++) grid[j * W + i] = f(x0 + (i - M) * H, y0 + (j - M) * H); }
    const u = clamp(x - x0, 0, x1 - x0) / H + M, v = clamp(y - y0, 0, y1 - y0) / H + M, i = min(u | 0, W - 3), j = min(v | 0, R - 3), a = u - i, b = v - j;
    const a0 = (1 - a) ** 3 / 6, a3 = (a * a * a) / 6, a1 = (3 * a * a * a - 6 * a * a + 4) / 6, a2 = 1 - a0 - a1 - a3;
    const b0 = (1 - b) ** 3 / 6, b3 = (b * b * b) / 6, b1 = (3 * b * b * b - 6 * b * b + 4) / 6, b2 = 1 - b0 - b1 - b3;
    const row = (o) => grid[o - 1] * a0 + grid[o] * a1 + grid[o + 1] * a2 + grid[o + 2] * a3, o = j * W + i;
    return row(o - W) * b0 + row(o) * b1 + row(o + W) * b2 + row(o + 2 * W) * b3;
  };
}

// Solido di rotazione attorno a Y: profilo chiuso [raggio, y]
export function revolve(profile) { const f = segments(profile, true, true); return (x, y, z) => f(hypot(x, z), y); }

// Tubo lungo una linea di punti [x, y, z, raggio]; flat schiaccia la sezione lungo Z (manici, impugnature)
export function tube(points, flat = 1) {
  // I tratti sono raggruppati a otto, ognuno con la sua scatola: si calcolano solo quelli che possono essere i più vicini
  const groups = [];
  for (let i = 0; i < points.length - 1; i += 8) {
    const p = points.slice(i, i + 9), q = p.map(([x, y, z, r]) => [x, y, z / flat, r]); // scatole nello stesso spazio schiacciato in cui si misura
    groups.push({ p, lo: [0, 1, 2].map((k) => min(...q.map((v) => v[k] - v[3]))), hi: [0, 1, 2].map((k) => max(...q.map((v) => v[k] + v[3]))) });
  }
  const away = ({ lo, hi }, x, y, z) => hypot(max(lo[0] - x, x - hi[0], 0), max(lo[1] - y, y - hi[1], 0), max(lo[2] - z, z - hi[2], 0));
  return (x, y, z) => {
    let best = 1e9; const w = z / flat, scale = min(flat, 1);
    for (const g of groups) {
      const out = away(g, x, y, w);
      if (out > 0.35) { best = min(best, out); continue; } // lontano basta la distanza dalla scatola
      if (out > max(best, 0)) continue;
      for (let i = 0; i < g.p.length - 1; i++) {
        const [ax, ay, az, ar] = g.p[i], [bx, by, bz, br] = g.p[i + 1];
        const ex = bx - ax, ey = by - ay, ez = (bz - az) / flat, wx = x - ax, wy = y - ay, wz = w - az / flat;
        const t = clamp((wx * ex + wy * ey + wz * ez) / (ex * ex + ey * ey + ez * ez || 1), 0, 1);
        best = min(best, hypot(wx - ex * t, wy - ey * t, wz - ez * t) - mix(ar, br, t));
      }
    }
    return best * scale;
  };
}
export const rotate = (a, b, angle) => [a * cos(angle) + b * sin(angle), b * cos(angle) - a * sin(angle)];
