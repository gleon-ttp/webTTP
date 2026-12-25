"use client";

import { useEffect, useRef } from "react";

/**
 * Il fulmine che accompagna lo scorrimento. Un solo disegno, sempre vivo, sopra tutta la pagina:
 * la punta scende con te seguendo i punti data-filo ("x,y x,y" in frazioni del riquadro; data-filo-t per il telefono)
 * e accende gli elementi data-luce quando li raggiunge.
 */
type Riga = { da: [number, number]; a: [number, number]; forza: number };
/** Una sezione può prendere il comando e dire lei dove passa la scarica (coordinate dello schermo). */
type Traccia = { p: [number, number, number][]; forza: number };
/** bordi: i contorni del logo 3D (a pezzi, in coordinate dello schermo) e il punto in cui il fulmine lo colpisce */
export const scena: { capo: string; righe: Riga[] | null; luce: [number, number, number]; traccia: Traccia | null; bordi: { linee: [number, number][][]; colpo: [number, number]; largo: number } | null; carica: number; salto: boolean } = { capo: "", righe: null, luce: [0, 0, 0], traccia: null, bordi: null, carica: 0, salto: false };

const caso = (a: number, b: number) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* Rumore spezzato lungo il filo e morbido nel tempo: è quello che lo fa sembrare corrente vera */
const nodo = (n: number, o: number, T: number) => { const i = Math.floor(T), f = T - i, k = f * f * (3 - 2 * f); return (caso(n + o * 9173, i) * (1 - k) + caso(n + o * 9173, i + 1) * k) * 2 - 1; };
const PASSI = [[150, 1], [64, 0.55], [27, 0.3], [11, 0.15]] as const;
export const scarto = (s: number, T: number, seme: number) => { let y = 0; PASSI.forEach(([p, a], o) => { const u = s / p, i = Math.floor(u), f = u - i; y += (nodo(i, o + seme, T * (1 + o * 0.6)) * (1 - f) + nodo(i + 1, o + seme, T * (1 + o * 0.6)) * f) * a; }); return y; };

export function Fulmine() {
  const tela = useRef<HTMLCanvasElement>(null), alone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = tela.current, al = alone.current, g = c?.getContext("2d"); if (!c || !al || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let W = 0, H = 0, d = 1, tel = false, punti: [number, number][] = [], luci: { e: HTMLElement; y: number }[] = [], ultimo = 0, T = 0, punta = -1, en = 0, eta = 0, calma = 0, sy = scrollY, giro = 0;
    let scintille: { x: number; y: number; u: number; v: number; t: number }[] = [];
    const misura = () => {
      W = innerWidth; H = innerHeight; tel = W < 760; d = Math.min(devicePixelRatio || 1, W < 760 ? 1.75 : 2, Math.sqrt(1.9e6 / (W * H))); c.width = W * d; c.height = H * d; punti = [];
      document.querySelectorAll<HTMLElement>("[data-filo]").forEach((e) => { const r = e.getBoundingClientRect(); ((W <= 900 && e.dataset.filoT) || e.dataset.filo || "").trim().split(/\s+/).forEach((t) => { const [x, y] = t.split(",").map(Number), Y = r.top + scrollY + r.height * y; if (!punti.length || Y > punti[punti.length - 1][1] + 2) punti.push([r.left + r.width * x, Y]); }); });
      luci = [...document.querySelectorAll<HTMLElement>("[data-luce]")].map((e) => { const r = e.getBoundingClientRect(); return { e, y: r.top + scrollY + Math.min(r.height * 0.4, 130) }; });
    };
    const xDi = (y: number) => { const n = punti.length; if (!n) return 0; if (y <= punti[0][1]) return punti[0][0]; for (let i = 1; i < n; i++) if (y <= punti[i][1]) { const [x0, y0] = punti[i - 1], [x1, y1] = punti[i], k = (y - y0) / (y1 - y0); return x0 + (x1 - x0) * k * k * (3 - 2 * k); } return punti[n - 1][0]; };
    const linea = (p: [number, number][], w: number, a: number) => {
      if (p.length < 2) return; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      for (const [l, col, q] of [[34, "#3f86ff", 0.05], [17, "#4f97ff", 0.1], [8, "#6fb0ff", 0.22], [3.6, "#b5d6ff", 0.6], [1.7, "#ffffff", 1]] as const) { g.lineWidth = l * w; g.strokeStyle = col; g.globalAlpha = q * a; g.stroke(); }
    };
    const scarica = (f: (s: number) => [number, number], L: number, nor: (s: number) => [number, number], amp: number | ((s: number) => number), w: number, a: number, seme: number, s0: number) => {
      const p: [number, number][] = [], passo = 9;
      for (let s = 0; ; s = Math.min(L, s + passo)) { const [x, y] = f(s), [nx, ny] = nor(s), m = scarto(s + s0, T, seme) * (typeof amp === "number" ? amp : amp(s)) * Math.min(1, (L - s) / 50 + 0.08); p.push([x + nx * m, y + ny * m]); if (s >= L) break; }
      linea(p, w, a);
      const t2 = Math.floor(T * 0.9);
      for (let n = Math.ceil(s0 / 74); n * 74 < s0 + L; n++) {
        const q = caso(n * 31 + seme, t2); if (q > 0.24 + en * 0.42) continue; const i = Math.min(p.length - 1, Math.round((n * 74 - s0) / passo)), [x, y] = p[Math.max(0, i)], lato = caso(n, 7 + t2) < 0.5 ? -1 : 1, l = (tel ? 26 : 44) + caso(n, t2 + 3) * (tel ? 40 : 100) * (0.5 + en), an = 0.5 + caso(n, 5) * 0.8, b: [number, number][] = [];
        for (let k = 0; k <= 9; k++) { const r = (l * k) / 9; b.push([x + lato * Math.sin(an) * r + scarto(k * 14 + n * 99, T, seme + 9) * 9 * Math.min(1, k / 3), y + Math.cos(an) * r]); }
        linea(b.slice(0, 6), w * 0.55, a * 0.7); linea(b.slice(5), w * 0.34, a * 0.45);
      }
      return p[p.length - 1];
    };
    const passo = (ora: number) => {
      giro = requestAnimationFrame(passo); if (document.hidden || document.documentElement.classList.contains("film")) return;
      const dt = Math.max(0.001, Math.min(0.05, (ora - ultimo) / 1000 || 0.016)), v = Math.abs(scrollY - sy) / dt; ultimo = ora; sy = scrollY;
      en += (Math.min(1, v / 1400) - en) * (1 - Math.exp(-dt * (v > 60 ? 12 : 2.6))); T += dt * (1.5 + en * 15);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round"; g.globalCompositeOperation = "lighter";
      const fine = document.documentElement.scrollHeight - H, k = fine > 0 ? sy / fine : 0, meta = sy + H * (0.62 + 0.3 * Math.max(0, (k - 0.9) / 0.1));
      punta = punta < 0 ? meta : punta + (meta - punta) * (1 - Math.exp(-dt * 7));
      let lx = 0, ly = 0, lf = 0;
      if (scena.capo) {
        const t = scena.traccia; if (t) {
          const q = t.p, somme = [0]; for (let i = 1; i < q.length; i++) somme.push(somme[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const L = somme[somme.length - 1], in_ = (s: number) => { let i = 1; while (i < q.length - 1 && somme[i] < s) i++; const k = Math.min(1, Math.max(0, (s - somme[i - 1]) / (somme[i] - somme[i - 1] || 1))); return [i, k] as const; };
          if (L > 20) { en = Math.max(en, 0.3); [lx, ly] = scarica((s) => { const [i, k] = in_(s); return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k]; }, L, (s) => { const [i] = in_(s), dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }, (s) => { const [i] = in_(s); return Math.min(tel ? 20 : 34, 13 * q[i][2]); }, tel ? 1.1 : 1.5, t.forza, 70, 0);
            const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 60); gr.addColorStop(0, "#ffffffdd"); gr.addColorStop(0.2, "#a9ceff80"); gr.addColorStop(1, "#4f97ff00"); g.globalAlpha = t.forza; g.fillStyle = gr; g.fillRect(lx - 60, ly - 60, 120, 120);
            if (scintille.length < 60) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, r = 60 + Math.random() * 240; scintille.push({ x: lx, y: ly + sy, u: Math.cos(a) * r, v: Math.sin(a) * r - 60, t: 0.2 + Math.random() * 0.4 }); } }
        }
      } else if (scena.righe) {
        scena.righe.forEach((r, i) => { const dx = r.a[0] - r.da[0], dy = r.a[1] - r.da[1], L = Math.hypot(dx, dy); if (L < 4 || r.forza < 0.02) return; en = Math.max(en, 0.35); scarica((s) => [r.da[0] + (dx * s) / L, r.da[1] + (dy * s) / L], L, () => [-dy / L, dx / L], tel ? 13 : 24, tel ? 1.05 : 1.5, r.forza, 40 + i * 20, 0); });
        [lx, ly, lf] = scena.luce;
      } else if (punti.length) {
        const y0 = Math.max(punti[0][1], sy - 40), y1 = Math.min(punta, punti[punti.length - 1][1]);
        if (y1 - y0 > 6 && y0 < sy + H) {
          const amp = tel ? 9 : 30, q = scarica((s) => [xDi(y0 + s), y0 + s - sy], y1 - y0, () => [1, 0], amp, (tel ? 0.85 : 1.15) * (1 + en * 0.35), (0.85 + en * 0.15) * (1 - calma), 0, y0); [lx, ly] = q; lf = (0.75 + en * 0.25) * (1 - calma);
          if (en > 0.12 && calma < 0.3 && scintille.length < 90) for (let i = 0; i < 1 + en * 4; i++) { const a = Math.random() * 6.28, r = 60 + Math.random() * 260; scintille.push({ x: lx, y: ly + sy, u: Math.cos(a) * r, v: Math.sin(a) * r - 60, t: 0.25 + Math.random() * 0.45 }); }
          const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 46); gr.addColorStop(0, "#ffffffcc"); gr.addColorStop(0.18, "#a9ceff80"); gr.addColorStop(1, "#4f97ff00"); g.globalAlpha = (0.6 + en * 0.4) * (1 - calma); g.fillStyle = gr; g.fillRect(lx - 46, ly - 46, 92, 92);
        }
      }
      // in fondo: il fulmine tocca il logo, la corrente corre una volta su tutti i bordi e si spegne; riparte solo se il logo esce dallo schermo e torna
      const bo = scena.bordi, arrivato = !!bo && !scena.capo && !scena.righe && punti.length > 0 && punta >= punti[punti.length - 1][1] - 2;
      if (!bo) eta = 0; else if (arrivato || eta > 0) eta += dt;
      const resta = 1 - Math.min(1, Math.max(0, (eta - 2) / 0.9)), corre = Math.min(1, eta / 1.1); scena.carica = corre * resta; calma += ((arrivato && eta > 2 ? 1 : 0) - calma) * (1 - Math.exp(-dt * 4));
      if (bo && scena.carica > 0) {
        const [cx, cy] = bo.colpo, R = corre * bo.largo * 1.15, dl = Math.hypot(cx - lx, cy - ly); if (arrivato && dl > 6 && lf > 0) { const x0 = lx, y0 = ly; scarica((s) => [x0 + ((cx - x0) * s) / dl, y0 + ((cy - y0) * s) / dl], dl, () => [-(cy - y0) / dl, (cx - x0) / dl], 7, tel ? 0.95 : 1.3, resta, 5, 0); }
        const T0 = T; T = T0 + ora * 0.007; bo.linee.forEach((l, n) => {
          let pezzo: [number, number][] = [], s = 0; const via = () => { linea(pezzo, tel ? 0.62 : 0.9, 0.95 * resta); pezzo = []; };
          for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1); for (let u = i === 1 ? 0 : 5; u <= L; u += 5) { const x = ax + ((bx - ax) * u) / (L || 1), y = ay + ((by - ay) * u) / (L || 1); if (Math.hypot(x - cx, y - cy) < R) { const m2 = scarto((s + u) * 1.5 + n * 700, T, 90) * (tel ? 2.6 : 4.2); pezzo.push([x + nx * m2, y + ny * m2]); } else if (pezzo.length) via(); } s += L; }
          via();
          const k = Math.floor(ora / 160) + n * 13; if (caso(k, 3) < 0.5 && l.length > 1) { const [x, y] = l[Math.floor(caso(k, 4) * l.length)]; if (Math.hypot(x - cx, y - cy) < R) { const an = caso(k, 6) * 6.28, r = (tel ? 24 : 46) * (0.5 + caso(k, 7)); linea(Array.from({ length: 7 }, (_, i) => [x + (Math.cos(an) * r * i) / 6 + scarto(i * 12 + n * 50, T, 95) * 5 * (i / 6), y + (Math.sin(an) * r * i) / 6 + scarto(i * 12 + n * 50, T, 97) * 5 * (i / 6)]), 0.45, 0.8 * resta); } }
        }); T = T0;
        if (corre < 1 && scintille.length < 140) for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, r = 120 + Math.random() * 380; scintille.push({ x: cx, y: cy + sy, u: Math.cos(a) * r, v: Math.sin(a) * r - 120, t: 0.4 + Math.random() * 0.6 }); }
        lx = lx + (cx - lx) * scena.carica; ly = ly + (cy + bo.largo * 0.2 - ly) * scena.carica; lf = Math.max(lf, scena.carica);
      }
      scintille = scintille.filter((s) => { s.t -= dt; s.x += s.u * dt; s.y += s.v * dt; s.v += 620 * dt; if (s.t <= 0) return false; g.globalAlpha = Math.min(1, s.t * 4); g.strokeStyle = "#ffb468"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(s.x, s.y - sy); g.lineTo(s.x - s.u * 0.022, s.y - sy - s.v * 0.022); g.stroke(); return true; });
      al.style.transform = `translate3d(${lx}px,${ly}px,0) translate(-50%,-50%)`; al.style.opacity = String(lf);
      for (const l of luci) { const on = punta > l.y; if (on !== l.e.classList.contains("on")) l.e.classList.toggle("on", on); }
    };
    misura(); const oss = new ResizeObserver(misura); oss.observe(document.body); addEventListener("resize", misura); document.fonts.ready.then(misura); giro = requestAnimationFrame(passo);
    return () => { cancelAnimationFrame(giro); oss.disconnect(); removeEventListener("resize", misura); };
  }, []);
  return <><div className="alone" ref={alone} aria-hidden="true" /><canvas className="fulmine" ref={tela} aria-hidden="true" /></>;
}
