"use client";

import { useCallback, useEffect, useRef } from "react";
import { base, contatti } from "@/contenuti";
import { scena } from "./Fulmine";
import { dolce, mix, tratto, useScorri } from "./scorri";

type Quadro = { f: [number, number, number][]; i: [number, number, number][] };
type Dati = { n: number; urto: number; q: Quadro[] };
const PRIMA = "La tua attività";

/** La via di notte. I fotogrammi seguono il dito, il fulmine sopra è vivo; alla fine l'insegna si accende con la frase di chi guarda. */
export function Via() {
  const sez = useRef<HTMLElement>(null), tela = useRef<HTMLCanvasElement>(null);
  const m = useRef({ dati: null as Dati | null, blob: [] as (Blob | undefined)[], pronte: new Map<number, ImageBitmap>(), arrivo: new Set<number>(), frase: PRIMA, p: 0, testi: null as HTMLElement[] | null, rifai: () => {} });
  const disegna = useCallback((p: number, W: number, H: number) => {
    const s = m.current, c = tela.current, g = c?.getContext("2d"), D = s.dati; if (!c || !g) return; s.p = p;
    const fasi: [number, number][] = [[-1, 0.3], [0.36, 0.62], [0.86, 2]];
    (s.testi ??= [...sez.current!.querySelectorAll<HTMLElement>(".via-testo")]).forEach((e, i) => { const [a, b] = fasi[i], k = Math.min(dolce(tratto(p, a, a + 0.05)), 1 - dolce(tratto(p, b - 0.05, b))); e.style.opacity = String(k); e.style.transform = `translate3d(0,${(p < (a + b) / 2 ? 1 - k : k - 1) * 46}px,0)`; e.style.visibility = k > 0.01 ? "visible" : "hidden"; });
    const lontano = p < -0.12 || p > 1.02; if (lontano && scena.capo === "via") { scena.capo = ""; scena.righe = scena.traccia = null; }
    if (!D) return;
    const x = Math.max(0, Math.min(1, p / 0.94)) * (D.n - 1), i0 = Math.floor(x), k = x - i0;
    // intorno al punto in cui siamo i fotogrammi restano pronti, gli altri si liberano: poca memoria anche sul telefono
    for (const [i, b] of s.pronte) if (Math.abs(i - x) > 12) { b.close(); s.pronte.delete(i); }
    for (let j = 0; j < 9; j++) for (const i of [i0 + j, i0 - j]) { const b = s.blob[i]; if (b && !s.pronte.has(i) && !s.arrivo.has(i) && s.arrivo.size < 4) { s.arrivo.add(i); createImageBitmap(b).then((q) => { s.arrivo.delete(i); s.pronte.set(i, q); if (Math.abs(i - x) < 2) s.rifai(); }, () => s.arrivo.delete(i)); } }
    let meglio = -1; for (const i of s.pronte.keys()) if (meglio < 0 || Math.abs(i - x) < Math.abs(meglio - x)) meglio = i; if (meglio < 0) return;
    const a = s.pronte.get(i0) ?? s.pronte.get(meglio)!, b = s.pronte.get(i0) && s.pronte.get(i0 + 1), d = c.width / W, sc = Math.max(W / a.width, H / a.height), w = a.width * sc, h = a.height * sc, ox = (W - w) / 2, oy = (H - h) / 2;
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.drawImage(a, ox, oy, w, h); if (b && k > 0.02) { g.globalAlpha = k; g.drawImage(b, ox, oy, w, h); g.globalAlpha = 1; }
    const q0 = D.q[i0], q1 = D.q[Math.min(D.n - 1, i0 + 1)], pt = (u: [number, number, number], v: [number, number, number]) => [ox + mix(u[0], v[0], k) * w, oy + mix(u[1], v[1], k) * h] as const;
    // l'insegna: lettere accese dentro la cornice, nella prospettiva giusta
    const fr = x / (D.n - 1), on = tratto(fr, D.urto + 0.005, D.urto + 0.04) * (fr > D.urto + 0.045 && fr < D.urto + 0.06 ? 0.4 : 1);
    if (on > 0) {
      const [A, B, , C] = q0.i.map((u, j) => pt(u, q1.i[j])), f = getComputedStyle(document.documentElement).getPropertyValue("--f-titoli"), U = 1000, Vv = 169; g.save(); g.transform((B[0] - A[0]) / U, (B[1] - A[1]) / U, (C[0] - A[0]) / Vv, (C[1] - A[1]) / Vv, A[0], A[1]);
      const righe = s.frase.length > 24 ? (() => { const t = s.frase.split(" "); let mig = 1, sc2 = 1e9; for (let i = 1; i < t.length; i++) { const l = Math.max(t.slice(0, i).join(" ").length, t.slice(i).join(" ").length); if (l < sc2) { sc2 = l; mig = i; } } return t.length > 1 ? [t.slice(0, mig).join(" "), t.slice(mig).join(" ")] : [s.frase]; })() : [s.frase];
      g.font = `600 100px ${f}`; const lar = Math.max(...righe.map((t) => g.measureText(t).width)), z = Math.min((U * 0.9 * 100) / lar, righe.length > 1 ? 66 : 118); g.font = `600 ${z}px ${f}`; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = on; g.shadowColor = "#ff6a13"; g.shadowBlur = 26 * d; g.fillStyle = "#fff1e0"; righe.forEach((t, j) => g.fillText(t, U / 2, Vv / 2 + 4 + (j - (righe.length - 1) / 2) * z * 1.06)); g.restore();
    }
    // il fulmine ci precede fino all'insegna
    if (lontano) return;
    const n = Math.min(q0.f.length, q1.f.length), t: [number, number, number][] = []; for (let j = 0; j < n; j++) { const u = q0.f[j], v = q1.f[j], z = mix(u[2], v[2], k); if (z > 0.8) { const [X, Y] = pt(u, v); t.push([X, Y, Math.min(2.2, 9 / z)]); } }
    const forza = 1 - tratto(fr, D.urto + 0.03, D.urto + 0.14); scena.capo = "via"; scena.righe = []; scena.traccia = t.length > 1 && forza > 0.02 ? { p: t, forza } : null; const fine = t[t.length - 1]; scena.luce = [fine?.[0] ?? W / 2, fine?.[1] ?? H / 2, 0];
  }, []);
  useScorri(sez, disegna);
  useEffect(() => {
    const el = sez.current, c = tela.current; if (!el || !c || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const s = m.current; let vivo = true, chiave = ""; s.rifai = () => { if (vivo) disegna(s.p, c.clientWidth, c.clientHeight); };
    const prova = (e: Event) => { s.frase = (e as CustomEvent<string>).detail || PRIMA; disegna(s.p, c.clientWidth, c.clientHeight); }; addEventListener("ttp-frase", prova);
    const misura = () => { const W = c.clientWidth, H = c.clientHeight; if (!W) return; const d = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5); c.width = W * d; c.height = H * d; disegna(s.p, W, H); };
    const carica = async () => {
      const f = innerWidth / innerHeight < 0.8 ? "telefono" : "pc"; if (f === chiave) return; chiave = f; s.blob = []; s.pronte.forEach((b) => b.close()); s.pronte.clear();
      const D: Dati = await (await fetch(`${base}/via/${f}.json`)).json(); if (!vivo || f !== chiave) return; s.dati = D;
      // prima uno ogni otto, poi quelli in mezzo: si può scorrere subito
      const ordine = [8, 4, 2, 1].flatMap((passo, l) => Array.from({ length: Math.ceil(D.n / passo) }, (_, i) => i * passo).filter((i) => !l || i % (passo * 2))); let j = 0;
      const lavora = async () => { while (j < ordine.length && vivo && f === chiave) { const i = ordine[j++]; try { const b = await (await fetch(`${base}/via/${f}/${String(i).padStart(3, "0")}.webp`)).blob(); if (f === chiave) { s.blob[i] = b; if (Math.abs(i - s.p * D.n) < 9) disegna(s.p, c.clientWidth, c.clientHeight); } } catch {} } };
      await Promise.all(Array.from({ length: 6 }, lavora));
    };
    const oss = new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) { misura(); void carica().catch(() => {}); } }, { rootMargin: "250% 0px" }), taglia = new ResizeObserver(() => { misura(); if (chiave) void carica().catch(() => {}); });
    oss.observe(el); taglia.observe(c); return () => { vivo = false; oss.disconnect(); taglia.disconnect(); removeEventListener("ttp-frase", prova); s.pronte.forEach((b) => b.close()); s.pronte.clear(); if (scena.capo === "via") { scena.capo = ""; scena.traccia = null; } };
  }, [disegna]);
  return (
    <section className="via" id="google" ref={sez} aria-labelledby="t-google">
      <div className="via-palco">
        <picture><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/via/telefono-fine.webp`} /><img src={`${base}/via/pc-fine.webp`} alt="Una via di notte con un solo negozio acceso" loading="lazy" width={1280} height={720} /></picture>
        <canvas ref={tela} aria-hidden="true" />
        <div className="via-testo"><h2 id="t-google">Ti stanno cercando</h2><p className="via-cerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>aperto il lunedì</p></div>
        <div className="via-testo"><h3>Fatti trovare</h3><p>Scrivo pagine che rispondono a chi cerca, così Google sa quando mostrarti.</p></div>
        <div className="via-testo via-fine"><h3>Accendi la tua insegna</h3><a className="bottone" href="#contatti">{contatti.whatsapp ? "Scrivimi" : "Parliamone"}</a></div>
      </div>
    </section>
  );
}
