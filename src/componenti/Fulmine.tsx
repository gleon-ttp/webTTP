"use client";

import { useEffect, useRef } from "react";

/** Il fulmine disegnato sopra la pagina. Si accende solo nel viaggio: capo dice chi lo guida, traccia dove passa (coordinate dello schermo). */
type Traccia = { p: [number, number, number][]; forza: number };
export const scena: { capo: string; traccia: Traccia | null; salto: boolean; corre: boolean; y: number | null; su: boolean } = { capo: "", traccia: null, salto: false, corre: false, y: null, su: false };

const caso = (a: number, b: number) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* Rumore spezzato lungo il filo e morbido nel tempo: è quello che lo fa sembrare corrente vera */
const nodo = (n: number, o: number, T: number) => { const i = Math.floor(T), f = T - i, k = f * f * (3 - 2 * f); return (caso(n + o * 9173, i) * (1 - k) + caso(n + o * 9173, i + 1) * k) * 2 - 1; };
const PASSI = [[150, 1], [64, 0.55], [27, 0.3], [11, 0.15]] as const;
const scarto = (s: number, T: number, seme: number) => { let y = 0; PASSI.forEach(([p, a], o) => { const u = s / p, i = Math.floor(u), f = u - i, t = T * (1 + o * 0.6); y += (nodo(i, o + seme, t) * (1 - f) + nodo(i + 1, o + seme, t) * f) * a; }); return y; };

export function Fulmine() {
  const tela = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = tela.current, g = c?.getContext("2d"); if (!c || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let W = 0, H = 0, d = 1, tel = false, ultimo = 0, T = 0, giro = 0, pulito = true;
    const misura = () => { W = innerWidth; H = innerHeight; tel = W < 760; d = Math.min(devicePixelRatio || 1, tel ? 1.75 : 2, Math.sqrt(1.9e6 / (W * H))); c.width = W * d; c.height = H * d; };
    const linea = (p: [number, number][], w: number, a: number) => {
      if (p.length < 2) return; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      for (const [l, col, q] of [[34, "#3f86ff", 0.05], [17, "#4f97ff", 0.1], [8, "#6fb0ff", 0.22], [3.6, "#b5d6ff", 0.6], [1.7, "#ffffff", 1]] as const) { g.lineWidth = l * w; g.strokeStyle = col; g.globalAlpha = q * a; g.stroke(); }
    };
    const passo = (ora: number) => {
      giro = requestAnimationFrame(passo); const t = scena.capo ? scena.traccia : null; if (!t && pulito) return;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); pulito = !t; if (!t) { ultimo = 0; return; }
      const dt = ultimo ? Math.min(0.05, (ora - ultimo) / 1000) : 0.016; ultimo = ora; T += dt * 4.5; g.lineCap = g.lineJoin = "round"; g.globalCompositeOperation = "lighter";
      const q = t.p, somme = [0]; for (let i = 1; i < q.length; i++) somme.push(somme[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      const L = somme[somme.length - 1]; if (L < 20) return; const p: [number, number][] = [], w = tel ? 1.1 : 1.5;
      for (let s = 0, i = 1; ; s = Math.min(L, s + 9)) {
        while (i < q.length - 1 && somme[i] < s) i++; const [ax, ay] = q[i - 1], [bx, by, z] = q[i], l = Math.hypot(bx - ax, by - ay) || 1, k = Math.min(1, Math.max(0, (s - somme[i - 1]) / l)), m = scarto(s, T, 70) * Math.min(tel ? 14 : 24, 9 * z) * Math.min(1, (L - s) / 50 + 0.08);
        p.push([ax + (bx - ax) * k - ((by - ay) / l) * m, ay + (by - ay) * k + ((bx - ax) / l) * m]); if (s >= L) break;
      }
      linea(p, w, t.forza); const [lx, ly] = p[p.length - 1];
      // pochi rami, corti: il filo principale deve restare l'unica cosa da seguire
      const t2 = Math.floor(T * 0.9); for (let n = 1; n * 110 < L; n++) { if (caso(n * 31, t2) > 0.2) continue; const [x, y] = p[Math.min(p.length - 1, Math.round((n * 110) / 9))], lato = caso(n, 7 + t2) < 0.5 ? -1 : 1, l = (tel ? 24 : 44) + caso(n, t2 + 3) * (tel ? 26 : 60), an = 0.5 + caso(n, 5) * 0.8; linea(Array.from({ length: 9 }, (_, k) => [x + (lato * Math.sin(an) * l * k) / 8 + scarto(k * 14 + n * 99, T, 9) * 6 * Math.min(1, k / 3), y + (Math.cos(an) * l * k) / 8]), w * 0.45, t.forza * 0.55); }
      const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 60); gr.addColorStop(0, "#ffffffdd"); gr.addColorStop(0.2, "#a9ceff80"); gr.addColorStop(1, "#4f97ff00"); g.globalAlpha = t.forza; g.fillStyle = gr; g.fillRect(lx - 60, ly - 60, 120, 120);
    };
    misura(); addEventListener("resize", misura); giro = requestAnimationFrame(passo);
    return () => { cancelAnimationFrame(giro); removeEventListener("resize", misura); };
  }, []);
  return <canvas className="fulmine" ref={tela} aria-hidden="true" />;
}
