"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { base, contatti } from "@/contenuti";
import { scena } from "./Fulmine";
import { dolce, mix, tratto } from "./scorri";

type Quadro = { f: [number, number, number][]; i: [number, number, number][] };
type Dati = { n: number; urto: number; q: Quadro[] };
const PRIMA = "La tua attività";
/** vai: la landing page si carica e parte il viaggio. torna: si riavvolge. lascia: la scena esce dallo schermo. */
export type Comandi = { vai: () => void; torna: () => void; lascia: () => void; attivo: () => boolean };
const CARICA = 1.5, VIAGGIO = 6.4, INIZIO = 0.07;

/** Dalla landing page all'attività: la pagina si carica, lancia la scintilla e la scintilla percorre la via da sola, fino ad accendere l'insegna con la frase di chi guarda. */
export function Via({ comandi }: { comandi: Ref<Comandi> }) {
  const sez = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null);
  const m = useRef({ dati: null as Dati | null, blob: [] as (Blob | undefined)[], pronte: new Map<number, ImageBitmap>(), arrivo: new Set<number>(), frase: PRIMA, p: 0, testi: null as HTMLElement[] | null, rifai: () => {}, t: -1, giro: 0, attesa: 0, origine: null as [number, number] | null, su: 0 });
  const disegna = useCallback((p: number, W: number, H: number) => {
    const s = m.current, c = tela.current, g = c?.getContext("2d"), D = s.dati; if (!c || !g) return; s.p = p;
    const fasi: [number, number][] = [[0.1, 0.56], [0.8, 2]];
    (s.testi ??= [...sez.current!.querySelectorAll<HTMLElement>(".via-testo")]).forEach((e, i) => { const [a, b] = fasi[i], k = Math.min(dolce(tratto(p, a, a + 0.05)), 1 - dolce(tratto(p, b - 0.05, b))); e.style.opacity = String(k); e.style.transform = `translate3d(0,${(p < (a + b) / 2 ? 1 - k : k - 1) * 46}px,0)`; e.style.visibility = k > 0.01 ? "visible" : "hidden"; });
    if (!D) return;
    const x = Math.max(0, Math.min(1, p)) * (D.n - 1), i0 = Math.floor(x), k = x - i0;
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
    if (s.t < CARICA) return;
    const n = Math.min(q0.f.length, q1.f.length), t: [number, number, number][] = []; for (let j = 0; j < n; j++) { const u = q0.f[j], v = q1.f[j], z = mix(u[2], v[2], k); if (z > 0.8) { const [X, Y] = pt(u, v); t.push([X, Y, Math.min(2.2, 9 / z)]); } }
    const forza = 1 - tratto(fr, D.urto + 0.03, D.urto + 0.14);
    // la scarica esce sempre dalla landing page: del percorso resta solo il tratto davanti a noi
    if (s.origine && t.length > 1) { let L = 0; for (let j = 1; j < t.length; j++) L += Math.hypot(t[j][0] - t[j - 1][0], t[j][1] - t[j - 1][1]); let togli = L * mix(0.9, 0.7, tratto(fr, 0.25, 0.5)); while (t.length > 2) { const l = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]); if (l > togli) { const q = togli / l; t[0] = [mix(t[0][0], t[1][0], q), mix(t[0][1], t[1][1], q), t[0][2]]; break; } togli -= l; t.shift(); } t[0] = [...s.origine, 1.6]; }
    t.forEach((q) => { q[1] += s.su; }); scena.capo = "via"; scena.righe = []; scena.traccia = t.length > 1 && forza > 0.02 ? { p: t, forza } : null; const fine = t[t.length - 1]; scena.luce = [fine?.[0] ?? W / 2, fine?.[1] ?? H / 2, 0];
  }, []);
  const carta = useCallback((t: number, W: number, H: number) => {
    const s = m.current, el = sez.current, e = el?.parentElement?.querySelector<HTMLElement>(".sola"), lampo = e?.lastElementChild as HTMLElement | undefined; if (!el || !e || !lampo) return;
    const tel = W / H < 0.8, w = e.offsetWidth, h = e.offsetHeight, v = t - CARICA, giu = dolce(tratto(v, -0.1, 0.9)), via = dolce(tratto(v, 4.1, 4.9)), y0 = H * (tel ? 0.13 : 0.11), trema = t < CARICA ? tratto(t, 0.4, CARICA) * 2.2 : 0;
    const z = mix(1 + 0.05 * dolce(tratto(t, 0, CARICA)), tel ? 0.62 : 0.5, giu), y = mix(y0, H / 2 - h * z * (tel ? 0.3 : 0.22), giu) + via * H * 0.5, x = Math.sin(t * 71) * trema;
    e.style.opacity = via > 0.99 ? "0" : "1"; e.style.transform = `translate3d(${x}px,${y + Math.cos(t * 83) * trema}px,0) perspective(1000px) rotateX(${giu * 24}deg) scale(${z})`;
    const nota = el.parentElement!.querySelector<HTMLElement>("[data-g=t2]"); if (nota) nota.style.opacity = String(1 - tratto(t, 0.2, 0.9));
    lampo.style.opacity = String(t < CARICA ? tratto(t, 0.9, CARICA) ** 2 * 0.8 : Math.max(0, 0.8 - tratto(v, 0, 0.5)));
    const cx = W / 2, cy = H / 2 + y; s.origine = [cx, cy - (h * z) / 2 + 6];
    el.style.clipPath = v <= 0 ? "circle(0px at 50% 50%)" : v > 0.9 ? "none" : `circle(${dolce(tratto(v, 0, 0.9)) * Math.hypot(W, H)}px at ${cx}px ${cy}px)`; el.style.visibility = v > 0 ? "visible" : "hidden";
    if (v > 0) return;
    // la carica corre lungo il bordo della pagina, parte dal pulsante e si chiude in alto
    const l = cx - (w * z) / 2, d = cx + (w * z) / 2, a = cy - (h * z) / 2, b = cy + (h * z) / 2, giro: [number, number][] = [[mix(l, d, 0.3), b], [l, b], [l, a], [d, a], [d, b], [mix(l, d, 0.3), b]]; let resta = dolce(tratto(t, 0, 1.05)) * 2 * (d - l + b - a); const p: [number, number, number][] = [[giro[0][0], giro[0][1] + s.su, 0.7]];
    for (let i = 1; i < giro.length && resta > 0; i++) { const [x0, y1] = giro[i - 1], [x1, y2] = giro[i], q = Math.hypot(x1 - x0, y2 - y1), k = Math.min(1, resta / q); p.push([mix(x0, x1, k), mix(y1, y2, k) + s.su, 0.7]); resta -= q; }
    scena.capo = "via"; scena.righe = []; scena.traccia = p.length > 1 ? { p, forza: 1 } : null; scena.luce = [cx, cy + s.su, tratto(t, 0, CARICA)];
  }, []);
  useImperativeHandle(comandi, () => {
    const s = m.current, molla = () => { if (scena.capo === "via") { scena.capo = ""; scena.righe = scena.traccia = null; } }, ferma = () => { cancelAnimationFrame(s.giro); s.giro = 0; };
    let prima = 0;
    const passo = (ora: number) => {
      const el = sez.current, c = tela.current; if (!el || !c) return; const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016), W = c.clientWidth, H = c.clientHeight; prima = ora; s.su = el.getBoundingClientRect().top;
      // si parte solo con abbastanza fotogrammi in mano; se la rete non arriva, resta l'immagine finale
      const pronti = s.blob.filter(Boolean).length, basta = pronti >= 24 && s.pronte.size > 0; if (s.t < CARICA - 0.02 || basta || s.attesa > 7) s.t += dt; else s.attesa += dt; el.classList.toggle("ferma", s.attesa > 7 && !basta);
      carta(s.t, W, H); const v = tratto(s.t - CARICA, 0, VIAGGIO); disegna(s.t < CARICA ? INIZIO : mix(INIZIO, 1, v < 0.12 ? (v * v) / 0.24 / 0.86 : v > 0.8 ? 1 - ((1 - v) * (1 - v)) / 0.4 / 0.86 : (v - 0.06) / 0.86), W, H);
      s.giro = s.t < CARICA + VIAGGIO + 0.1 ? requestAnimationFrame(passo) : 0;
    };
    return {
      attivo: () => s.t >= 0,
      vai: () => { if (s.giro) return; if (s.t < 0) { s.t = 0; s.attesa = 0; } else if (s.t >= CARICA + VIAGGIO) return; prima = performance.now(); s.giro = requestAnimationFrame(passo); },
      torna: () => { if (s.t < 0) return; ferma(); s.t = -1; s.origine = null; molla(); const el = sez.current; if (el) { el.style.clipPath = ""; el.style.visibility = ""; } },
      lascia: () => { ferma(); molla(); },
    };
  }, [carta, disegna]);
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
    <div className="via-palco" ref={sez}>
        <picture><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/via/telefono-fine.webp`} /><img src={`${base}/via/pc-fine.webp`} alt="Una via di notte con un solo negozio acceso" loading="lazy" width={1280} height={720} /></picture>
        <canvas ref={tela} aria-hidden="true" />
        <div className="via-testo"><h3>Un cliente ti cerca</h3><p className="via-cerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>aperto il lunedì</p></div>
        <div className="via-testo via-fine"><h3>E trova te</h3><p>Scrivo pagine che rispondono a chi cerca su Google.</p><a className="bottone" href="#contatti">{contatti.whatsapp ? "Scrivimi" : "Parliamone"}</a></div>
    </div>
  );
}
