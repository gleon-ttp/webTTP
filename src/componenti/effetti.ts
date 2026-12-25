import { scarto } from "./Fulmine";

/** I tre effetti: ognuno prende una frase qualsiasi e la anima, a qualsiasi misura. t = secondi dall'inizio del giro. */
export type Effetto = "fulmine" | "scintille" | "rilievo";
export const effetti: Record<Effetto, string> = { fulmine: "Fulmine", scintille: "Scintille", rilievo: "Rilievo" };
export type Dito = { x: number; y: number; giu: number };
type G = CanvasRenderingContext2D;
type Lettera = { c: string; x: number; y: number; w: number };
type Punto = { x: number; y: number; a: number; r: number; z: number; q: number; dx: number; dy: number };

const lim = (x: number) => Math.min(1, Math.max(0, x)), tr = (t: number, a: number, b: number) => lim((t - a) / (b - a)), fuori = (x: number) => 1 - (1 - x) ** 4, dolce = (x: number) => x * x * (3 - 2 * x);
const caso = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Va a capo da sola nel modo che rende la frase più grande possibile. */
function impagina(g: G, frase: string, W: number, H: number, font: (s: number) => string, alt: number) {
  const parole = frase.split(/\s+/).filter(Boolean); g.font = font(100); const sp = g.measureText(" ").width, larg = parole.map((p) => g.measureText(p).width);
  let ok = { s: 0, righe: [parole] };
  for (const max of [...new Set(larg.flatMap((_, i) => larg.slice(i).map((__, j) => larg.slice(i, i + j + 1).reduce((a, b) => a + b, 0) + sp * j)))]) {
    if (max < Math.max(...larg) - 0.01) continue; const righe: string[][] = [[]]; let w = 0;
    parole.forEach((p, i) => { const n = w ? w + sp + larg[i] : larg[i]; if (w && n > max + 0.01) { righe.push([p]); w = larg[i]; } else { righe[righe.length - 1].push(p); w = n; } });
    const s = Math.min((W / max) * 100, H / (righe.length * alt)); if (s > ok.s) ok = { s, righe };
  }
  return ok;
}

export function crea(tipo: Effetto, g: G, W: number, H: number, frase: string, f: { titoli: string; largo: string }, piccolo: boolean) {
  const parole = frase.split(/\s+/).filter(Boolean), m = Math.min(W, H);
  const font = tipo === "rilievo" ? (s: number) => `900 ${s}px ${f.largo}` : (s: number) => `600 ${s}px ${f.titoli}`;
  const { s, righe } = impagina(g, frase, W * 0.86, H * 0.72, font, 1.06);
  const lettere: Lettera[] = []; g.font = font(s); const alto = righe.length * s * 1.06;
  righe.forEach((r, i) => { const t = r.join(" "), w = g.measureText(t).width; [...t].forEach((c, k) => lettere.push({ c, x: (W - w) / 2 + g.measureText(t.slice(0, k)).width, y: (H - alto) / 2 + (i + 0.8) * s * 1.06, w: g.measureText(c).width })); });
  const vere = lettere.filter((l) => l.c !== " "), scrivi = () => { g.font = font(s); g.textAlign = "left"; vere.forEach((l) => g.fillText(l.c, l.x, l.y)); };
  const saetta = (x0: number, y0: number, x1: number, y1: number, T: number, amp: number, w: number, a: number, seme: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(4, Math.round(L / 8)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; g.beginPath();
    for (let i = 0; i <= n; i++) { const k = i / n, d = scarto(k * L * (300 / m) * 0.8, T, seme) * amp * Math.min(1, k * 8 + 0.1, (1 - k) * 8); g[i ? "lineTo" : "moveTo"](x0 + (x1 - x0) * k + nx * d, y0 + (y1 - y0) * k + ny * d); }
    for (const [l, c, q] of [[16, "#4f97ff", 0.1], [7, "#6fb0ff", 0.25], [3, "#b5d6ff", 0.7], [1.5, "#fff", 1]] as const) { g.lineWidth = l * w; g.strokeStyle = c; g.globalAlpha = a * q; g.stroke(); }
  };

  if (tipo === "fulmine") {
    const via = Math.min(2.4, 0.5 + vere.length * 0.075), giro = via + 4.2, spessore = Math.max(0.5, m / 420), q = piccolo ? 1 : Math.min(2, devicePixelRatio || 1), acceso = document.createElement("canvas"); acceso.width = W * q; acceso.height = H * q; const h = acceso.getContext("2d")!; h.scale(q, q); h.font = font(s); h.fillStyle = "#fff"; h.shadowColor = "#4f97ff"; h.shadowBlur = s * 0.16 * q; vere.forEach((l) => h.fillText(l.c, l.x, l.y));
    return { giro, fermo: via + 1, disegna(t: number, _dt: number, dito: Dito) {
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#070b10"; g.fillRect(0, 0, W, H);
      const via2 = 1 - tr(t, giro - 0.5, giro), testa = ((t - 0.35) / via) * vere.length, cx = W / 2, luce = lim(testa / vere.length) * via2;
      const gr = g.createRadialGradient(cx, H / 2, 0, cx, H / 2, Math.max(W, H) * 0.7); gr.addColorStop(0, "#2358a8"); gr.addColorStop(1, "#070b10"); g.globalAlpha = 0.6 * luce; g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.font = font(s); g.textAlign = "left";
      const passati = testa >= vere.length + 7; if (passati) { g.globalAlpha = via2; g.drawImage(acceso, 0, 0, W, H); if (via2 < 1) { g.globalAlpha = 0.13 * (1 - via2); g.fillStyle = "#9fb4d0"; scrivi(); } }
      else vere.forEach((l, i) => { const k = testa - i, on = k > 0, caldo = on ? Math.exp(-k * 0.45) : 0; g.globalAlpha = on ? 1 : 0.13; g.fillStyle = on ? "#fff" : "#9fb4d0"; if (on) { g.shadowColor = "#4f97ff"; g.shadowBlur = s * (0.16 + caldo * 0.5) * (k < 7 || !piccolo ? 1 : 0); } g.fillText(l.c, l.x, l.y - caldo * s * 0.05); g.shadowBlur = 0; });
      g.globalCompositeOperation = "lighter"; g.lineJoin = "round"; const T = t * 13;
      if (testa > 0 && testa < vere.length + 1.5) { const i = Math.min(vere.length - 1, Math.floor(testa)), l = vere[i], x = l.x + l.w / 2, y = l.y - s * 0.4, a = lim(vere.length + 1.5 - testa); saetta(W * (0.5 + 0.35 * Math.sin(t * 1.3)), -10, x, y, T, m * 0.075, spessore * 1.5, a, 3); saetta(x, y, x + (caso(i) - 0.5) * W * 0.5, H + 10, T, m * 0.06, spessore * 0.7, a * 0.6, 8); const p = vere[Math.max(0, i - 3)]; saetta(p.x, p.y - s * 0.3, x, y, T, m * 0.05, spessore * 0.7, a * 0.8, 12);
        for (let k = 0; k < 16; k++) { const v = (t * 2.2 + caso(k)) % 1, an = caso(k + i * 7) * 6.28, r = v * m * 0.3; g.globalAlpha = (1 - v) * a; g.fillStyle = "#ffb468"; g.fillRect(x + Math.cos(an) * r, y + Math.sin(an) * r + v * v * m * 0.12, 2.4 * spessore, 2.4 * spessore); } }
      else if (testa >= vere.length && via2 > 0.3) { const n = Math.floor(t * 2.2), l = vere[Math.floor(caso(n) * vere.length)], p = vere[Math.floor(caso(n + 50) * vere.length)]; if (l !== p) saetta(l.x + l.w / 2, l.y, p.x + p.w / 2, p.y - s * 0.7, T, m * 0.05, spessore * 0.6, 0.75 * Math.sin(((t * 2.2) % 1) * 3.14), 20); }
      if (dito.giu > 0.03) { // la corrente salta sul dito, dalle lettere più vicine
        saetta(W * 0.5, -10, dito.x, dito.y, T, m * 0.07, spessore * 1.3, dito.giu, 31); const vicine = vere.map((l) => ({ l, d: Math.hypot(l.x + l.w / 2 - dito.x, l.y - s * 0.35 - dito.y) })).sort((a, b) => a.d - b.d).slice(0, 5);
        vicine.forEach(({ l, d }, i) => { if (d > 4) saetta(dito.x, dito.y, l.x + l.w / 2, l.y - s * 0.35, T + i, m * 0.03, spessore * 0.7, dito.giu * 0.85, 40 + i * 7); });
      }
      g.globalAlpha = 1;
    } };
  }

  if (tipo === "scintille") {
    const o = document.createElement("canvas"); o.width = Math.ceil(W); o.height = Math.ceil(H); const h = o.getContext("2d", { willReadFrequently: true })!; h.font = font(s); vere.forEach((l) => h.fillText(l.c, l.x, l.y));
    const px = h.getImageData(0, 0, o.width, o.height).data, tutti: [number, number][] = [], passo = piccolo ? 2 : 3; for (let y = 0; y < o.height; y += passo) for (let x = 0; x < o.width; x += passo) if (px[(y * o.width + x) * 4 + 3] > 128) tutti.push([x, y]);
    const N = Math.min(piccolo ? 900 : W < 600 ? 2600 : 4600, tutti.length), punti: Punto[] = Array.from({ length: N }, (_, i) => { const [x, y] = tutti[Math.floor(caso(i * 1.37 + 9) * tutti.length)]; return { x, y, a: caso(i) * 6.283, r: Math.sqrt(caso(i + 0.5)) * m * 0.52, z: caso(i + 0.25) * 2 - 1, q: caso(i + 0.75), dx: 0, dy: 0 }; });
    const lato = Math.max(piccolo ? 1.2 : 2, Math.min(3.4, Math.sqrt((tutti.length * passo * passo) / Math.max(1, N)) * 0.8)), giro = 7.2;
    return { giro, fermo: 4, disegna(t: number, dt: number, dito: Dito) {
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#0d0705"; g.fillRect(0, 0, W, H); const R = m * 0.24, scoppio = tr(t, giro - 0.9, giro), nasce = tr(t, 0, 0.5);
      const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, m * 0.75); gr.addColorStop(0, "#7a2a06"); gr.addColorStop(1, "#0d0705"); g.globalAlpha = 0.55 * (1 - fuori(tr(t, 0.9, 2.4)) * 0.55); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const unita = tr(t, 2.3, 3) * (1 - tr(t, giro - 0.95, giro - 0.8)) * (1 - dito.giu); g.globalAlpha = unita; g.fillStyle = "#ffd9b0"; scrivi(); g.globalCompositeOperation = "lighter";
      for (const p of punti) {
        const k = dolce(tr(t, 0.9 + p.q * 0.75, 1.75 + p.q * 0.85)), an = p.a + t * (0.9 + p.q * 1.3), gx = W / 2 + Math.cos(an) * p.r * 1.5, gy = H / 2 + Math.sin(an) * p.r * 0.5 + p.z * m * 0.16;
        let x = gx + (p.x - gx) * k, y = gy + (p.y - gy) * k + Math.sin(t * 2.4 + p.x * 0.012) * m * 0.004 * k;
        if (scoppio) { const e = fuori(scoppio) * m * (0.35 + p.q * 0.9); x += Math.cos(p.a) * e; y += Math.sin(p.a) * e; }
        if (dito.giu > 0.01) { const vx = x - dito.x, vy = y - dito.y, d = Math.hypot(vx, vy) || 1; if (d < R) { const q = (1 - d / R) ** 2 * R * 0.9 * dito.giu; p.dx += (vx / d) * q * dt * 9; p.dy += (vy / d) * q * dt * 9; } }
        p.dx *= Math.exp(-dt * 5); p.dy *= Math.exp(-dt * 5); x += p.dx; y += p.dy;
        const lum = 0.45 + 0.55 * Math.sin(t * 5 + p.a * 9) ** 2, moto = 1 - k + scoppio + Math.min(1, Math.hypot(p.dx, p.dy) / 18); g.globalAlpha = nasce * (1 - scoppio) * (0.35 + 0.65 * lum) * (1 - unita * (p.q > 0.86 ? 0.1 : 0.93)); g.fillStyle = p.q > 0.8 ? "#fff3e2" : moto > 0.35 ? "#ff7a26" : "#ffc48a"; const l = lato * (0.7 + p.q * 0.6 + moto * 0.25); g.fillRect(x - l / 2, y - l / 2, l, l);
      }
      g.globalAlpha = 1;
    } };
  }

  // Rilievo: un colore solo. Le parole arrivano addosso una alla volta, poi la frase si compone e prende spessore, come un'insegna vera
  const pezzi = parole.reduce<string[]>((a, p) => { const u = a[a.length - 1]; if (u && u.length < 3) a[a.length - 1] = `${u} ${p}`; else a.push(p); return a; }, []), n = pezzi.length, via = n > 6 ? 0.36 : 0.46, fine = n * via, cade = Math.min(1.1, vere.length * 0.05), giro = fine + cade + 4.6;
  const toni = ["#2b0d00", "#3a1200", "#4a1800", "#5f2001", "#752902", "#8c3203"].map((c) => { const o = document.createElement("canvas"), q = piccolo ? 1 : Math.min(2, devicePixelRatio || 1); o.width = W * q; o.height = H * q; const h = o.getContext("2d")!; h.scale(q, q); h.font = font(s); h.fillStyle = c; vere.forEach((l) => h.fillText(l.c, l.x, l.y)); return o; }), strati = piccolo ? 12 : 38;
  return { giro, fermo: fine + cade + 2, disegna(t: number, dt: number, dito: Dito) {
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#0c0603"; g.fillRect(0, 0, W, H); g.textAlign = "center";
    const al = (k: number) => { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.65); gr.addColorStop(0, "#8a3404"); gr.addColorStop(1, "#0c0603"); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1; };
    if (t < fine + 0.25) {
      const i = Math.min(n - 1, Math.floor(t / via)); al(0.4);
      for (let j = Math.max(0, i - 1); j <= i; j++) {
        const u = (t - j * via) / via, k = lim(u), esce = lim(u - 1), z = u < 1 ? 3.2 - 2.2 * fuori(lim(k * 1.9)) + k * 0.05 : 1.05 * (1 - fuori(esce) * 0.75), a = u < 1 ? lim(k * 5) : 1 - lim(esce * 1.7); if (a <= 0) continue;
        g.font = font(100); const q = Math.min((W * 0.86) / g.measureText(pezzi[j]).width, (H * 0.6) / 78) * 100; g.font = font(q); const prof = fuori(lim(k * 1.4));
        for (let e = piccolo ? 5 : 11; e >= 0; e--) { const zz = z * (1 - e * 0.018 * prof); g.save(); g.translate(W / 2 + Math.sin(t * 2) * e * 1.4, H / 2 + e * q * 0.012); g.scale(zz, zz); g.globalAlpha = a; g.fillStyle = e ? (e > 6 ? "#4a1800" : "#8a3004") : "#ff6a13"; g.fillText(pezzi[j], 0, q * 0.34); g.restore(); }
      }
      return;
    }
    const v = t - fine, giu = fuori(tr(v, cade + 0.1, cade + 0.9)), esce = dolce(tr(t, giro - 0.6, giro)), sp = giu * (1 - esce); al(0.3 + 0.5 * sp);
    // punto di fuga: gira piano, oppure segue il dito
    const fx = W / 2 + Math.sin(t * 0.9) * W * 0.55 * (1 - dito.giu) + (W / 2 - dito.x) * 1.6 * dito.giu, fy = H / 2 + (0.35 + 0.35 * Math.cos(t * 0.7)) * H * (1 - dito.giu) + (H / 2 - dito.y) * 1.6 * dito.giu;
    if (sp > 0) for (let e = strati; e >= 1; e--) { const z = 1 - (e / strati) * 0.1 * sp; g.globalAlpha = 1 - esce; g.drawImage(toni[Math.min(5, Math.floor((1 - e / strati) * 6))], fx * (1 - z), fy * (1 - z), W * z, H * z); }
    g.font = font(s); g.textAlign = "center"; const luce = tr(v, cade + 0.9, cade + 2.3) * 1.5 - 0.25;
    vere.forEach((l, i) => {
      const k = lim((v - (i / vere.length) * cade) / 0.5); if (k <= 0) return; const z = 1 + (1 - fuori(k)) * 2.6, rim = Math.sin(lim((k - 0.55) / 0.45) * 3.14) * 0.07, d = Math.abs((l.x + l.w / 2) / W - luce), b = Math.max(0, 1 - d * 6); g.save(); g.translate(l.x + l.w / 2, l.y - s * 0.35 - Math.abs(rim) * s); g.scale(z + rim, z - rim); g.globalAlpha = lim(k * 3) * (1 - esce); g.fillStyle = b > 0.02 ? `rgb(255,${Math.round(106 + b * 125)},${Math.round(19 + b * 175)})` : "#ff6a13"; g.fillText(l.c, 0, s * 0.35); g.restore();
    });
    g.globalAlpha = 1;
  } };
}
