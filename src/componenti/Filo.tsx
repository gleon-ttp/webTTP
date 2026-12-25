"use client";

import { useEffect, useRef } from "react";

/* Il filo elettrico della pagina: stesso disegno della saetta del film. Si accende seguendo lo scorrimento e poi resta fermo. */
type P = [number, number];
const caso = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function spezza(a: P, b: P, r: () => number, amp: number, min: number): P[] {
  let p = [a, b];
  for (let l = Math.hypot(b[0] - a[0], b[1] - a[1]); l > min; l /= 2, amp *= 0.54) {
    const q: P[] = [p[0]];
    for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, k = (r() + r() - 1) * amp; q.push([(A[0] + B[0]) / 2 - (dy / L) * k, (A[1] + B[1]) / 2 + (dx / L) * k], B); }
    p = q;
  }
  return p;
}
function disegna(c: HTMLCanvasElement, percorsi: P[][], seme: number, W: number, H: number) {
  const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(9e6 / (W * H))); c.width = W * d; c.height = H * d;
  const g = c.getContext("2d"); if (!g) return;
  g.scale(d, d); g.lineJoin = g.lineCap = "round"; g.globalCompositeOperation = "lighter"; const r = caso(seme);
  const tr = (p: P[], w: number, col: string, a: number) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.lineWidth = w; g.strokeStyle = col; g.globalAlpha = a; g.stroke(); };
  const luce = (p: P[], k: number) => { for (const [w, a] of [[46, 0.022], [28, 0.035], [15, 0.07], [8, 0.14], [4.4, 0.3]]) tr(p, w * k, "#4f97ff", a); tr(p, 2 * k, "#cfe4ff", 0.9); tr(p, k, "#fff", 1); };
  for (const Q of percorsi) {
    let p: P[] = []; for (let i = 1; i < Q.length; i++) p = p.concat(spezza(Q[i - 1], Q[i], r, Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]) * 0.13, 5));
    luce(p, 1);
    for (let i = 8; i < p.length - 4; i += (8 + r() * 40) | 0) {
      const a = Math.atan2(p[i + 3][1] - p[i][1], p[i + 3][0] - p[i][0]) + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.7), l = 20 + r() * r() * (W < 700 ? 60 : 120), b = spezza(p[i], [p[i][0] + Math.cos(a) * l, p[i][1] + Math.sin(a) * l], r, l * 0.2, 5), n = b.length;
      for (let k = 0; k < 3; k++) luce(b.slice(((n * k) / 3) | 0, (((n * (k + 1)) / 3) | 0) + 1), 0.5 - 0.14 * k);
    }
    const f = p[p.length - 1];
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, l = 6 + r() * r() * 64, q: P = [f[0] + Math.cos(a) * l, f[1] + Math.sin(a) * l + l * l * 0.004], t = 2 + r() * 7; tr([q, [q[0] + Math.cos(a) * t, q[1] + Math.sin(a) * t + 1]], 1.3, "#ffb468", 0.9 * (1 - l / 95)); }
  }
}

/** Punti: "x%,y%" della sezione, oppure "#id@x,y" cioè un punto del riquadro di un elemento (0-1, anche fuori). Percorsi separati da ";". */
export function Filo({ pc, telefono, seme = 41 }: { pc: string; telefono: string; seme?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, sez = el?.parentElement; if (!el || !sez) return;
    const [a, b] = [...el.querySelectorAll("canvas")], fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, fatto = false, vivo = false, max = 0, ferma = 0, giro = 0;
    const leggi = (t: string): P[][] => t.split(";").map((l) => l.trim().split(/\s+/).map((v): P => {
      const [sel, xy] = v.includes("@") ? v.split("@") : ["", v], [x, y] = xy.split(",").map(parseFloat); if (!sel) return [(x / 100) * W, (y / 100) * H];
      const e = sez.querySelector(sel); if (!e) return [0, 0]; const r = e.getBoundingClientRect(), s = sez.getBoundingClientRect(); return [r.left - s.left + r.width * x, r.top - s.top + r.height * y];
    }));
    const prepara = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; const q = leggi(innerWidth < 760 ? telefono : pc); disegna(a, q, seme, W, H); if (!fermo) disegna(b, q, seme + 977, W, H); fatto = true; };
    const passo = () => {
      giro = 0; if (!fatto) return; const y = innerHeight * 0.7 - el.getBoundingClientRect().top; if (!fermo && y > max) { max = y; const cp = `inset(0 0 ${Math.max(0, H - max)}px 0)`; a.style.clipPath = b.style.clipPath = cp; }
      if (fermo || max > H + 200) { b.style.opacity = "0"; return; }
      const alt = Math.floor(performance.now() / 260) % 2; a.style.opacity = alt ? "0.25" : "1"; b.style.opacity = alt ? "0.9" : "0";
      clearTimeout(ferma); ferma = window.setTimeout(() => { a.style.opacity = "1"; b.style.opacity = "0"; }, 180);
    };
    const muovi = () => { if (vivo && !giro) giro = requestAnimationFrame(passo); };
    if (!fermo) a.style.clipPath = b.style.clipPath = "inset(0 0 100% 0)";
    const oss = new IntersectionObserver((voci) => { const e = voci[voci.length - 1]; vivo = e.isIntersecting; if (vivo && !fatto) prepara(); muovi(); }, { rootMargin: "60% 0px" });
    let lar = 0; const mis = new ResizeObserver(() => { if (fatto && (el.clientWidth !== lar || el.clientHeight !== H)) { prepara(); muovi(); } lar = el.clientWidth; });
    document.fonts.ready.then(() => { oss.observe(el); mis.observe(el); }); addEventListener("scroll", muovi, { passive: true });
    return () => { oss.disconnect(); mis.disconnect(); cancelAnimationFrame(giro); clearTimeout(ferma); removeEventListener("scroll", muovi); };
  }, [pc, telefono, seme]);
  return <div className="filo" ref={box} aria-hidden="true"><canvas /><canvas /></div>;
}
