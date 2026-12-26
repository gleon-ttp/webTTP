"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { base } from "@/contenuti";
import { scena } from "./Fulmine";
import { avanza, nuova, prepara } from "./motore";
import { blocca, dolce, mix, tratto } from "./scorri";

type Quadro = { f: [number, number, number][]; i: [number, number, number][] };
type Dati = { n: number; urto: number; s: number[]; q: Quadro[] };
const PRIMA = "La tua attività";
/** vai: la landing page si carica e parte il viaggio. torna: si riavvolge. lascia: la scena esce dallo schermo. */
export type Comandi = { vai: (dallAlto: boolean, letto: number, entra: (dt: number) => boolean) => void; salta: () => void; libera: () => void; torna: () => void; lascia: () => void; sfuma: (k: number) => void; attivo: () => boolean };
/** Le due pagine si caricano, poi la via resta ferma con la ricerca da leggere, e solo dopo parte il fulmine. */
const CARICA = 1.05, PARTE = CARICA + 2.7, PASSO = 0.85, CERCA = "aperto il lunedì";
/** Dove la giostra ha messo le due pagine affiancate. */
export const posto = { y: 0, z: 0.5, dx: 100 };
/** Sito e landing page affiancati, interi su ogni schermo. */
export const coppia = (W: number, w: number) => { const aria = W < 760 ? 14 : 28, z = Math.min(0.86, (W * 0.92 - aria) / (2 * w)); return { z, dx: (w * z + aria) / 2 }; };

/** Dalla landing page all'attività: la pagina si carica, lancia la scintilla e la scintilla percorre la via da sola, fino ad accendere l'insegna con la frase di chi guarda. */
export function Via({ comandi }: { comandi: Ref<Comandi> }) {
  const sez = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null), film = useRef<HTMLVideoElement>(null);
  const m = useRef({ dati: null as Dati | null, pronto: false, istante: 0, frase: PRIMA, p: 0, testi: null as HTMLElement[] | null, scrive: null as HTMLElement | null, rifai: () => {}, t: -1, giro: 0, attesa: 0, pausa: 0, entra: null as ((dt: number) => boolean) | null, origine: null as [number, number] | null, su: 0 });
  const disegna = useCallback((p: number, W: number, H: number) => {
    const s = m.current, c = tela.current, v = film.current, g = c?.getContext("2d"), D = s.dati; if (!c || !g || !v) return; s.p = p;
    const fasi: [number, number, number][] = [[s.t, CARICA + 0.25, PARTE - 0.1], [p, 0.9, 9]];
    (s.testi ??= [...sez.current!.querySelectorAll<HTMLElement>(".via-testo")]).forEach((e, i) => { const [x, a, b] = fasi[i], k = Math.min(dolce(tratto(x, a, a + (i ? 0.07 : 0.35))), 1 - dolce(tratto(x, b, b + 0.3))); e.style.opacity = String(k); e.style.transform = `translate3d(0,${(x < b ? 1 - k : k - 1) * 40}px,0)`; e.style.visibility = k > 0.01 ? "visible" : "hidden"; });
    if (s.scrive ??= sez.current!.querySelector<HTMLElement>(".via-scrive")) { const n = String(Math.round(tratto(s.t, CARICA + 0.6, CARICA + 1.4) * CERCA.length)); if (s.scrive.dataset.n !== n) { s.scrive.dataset.n = n; s.scrive.textContent = CERCA.slice(0, Number(n)); } }
    if (!D) return;
    // il video scorre da solo; qui sopra si disegnano solo l'insegna e il percorso della scarica, sullo stesso fotogramma
    const x = Math.max(0, Math.min(1, p)) * (D.n - 1), i0 = Math.floor(x), k = x - i0, d = c.width / W, vw = v.videoWidth || (W / H < 0.8 ? 720 : 1440), vh = v.videoHeight || (W / H < 0.8 ? 1440 : 810), sc = Math.max(W / vw, H / vh), w = vw * sc, h = vh * sc, ox = (W - w) / 2, oy = (H - h) / 2;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const q0 = D.q[i0], q1 = D.q[Math.min(D.n - 1, i0 + 1)], pt = (u: [number, number, number], v: [number, number, number]) => [ox + mix(u[0], v[0], k) * w, oy + mix(u[1], v[1], k) * h] as const;
    // l'insegna: lettere accese dentro la cornice, nella prospettiva giusta
    const fr = mix(D.s[i0], D.s[Math.min(D.n - 1, i0 + 1)], k), on = tratto(fr, D.urto + 0.005, D.urto + 0.04) * (fr > D.urto + 0.045 && fr < D.urto + 0.06 ? 0.4 : 1);
    if (on > 0) {
      const [A, B, , C] = q0.i.map((u, j) => pt(u, q1.i[j])), f = getComputedStyle(document.documentElement).getPropertyValue("--f-titoli"), U = 1000, Vv = 169; g.save(); g.transform((B[0] - A[0]) / U, (B[1] - A[1]) / U, (C[0] - A[0]) / Vv, (C[1] - A[1]) / Vv, A[0], A[1]);
      const righe = s.frase.length > 24 ? (() => { const t = s.frase.split(" "); let mig = 1, sc2 = 1e9; for (let i = 1; i < t.length; i++) { const l = Math.max(t.slice(0, i).join(" ").length, t.slice(i).join(" ").length); if (l < sc2) { sc2 = l; mig = i; } } return t.length > 1 ? [t.slice(0, mig).join(" "), t.slice(mig).join(" ")] : [s.frase]; })() : [s.frase];
      g.font = `600 100px ${f}`; const lar = Math.max(...righe.map((t) => g.measureText(t).width)), z = Math.min((U * 0.9 * 100) / lar, righe.length > 1 ? 66 : 118); g.font = `600 ${z}px ${f}`; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = on; g.shadowColor = "#ff6a13"; g.shadowBlur = 26 * d; g.fillStyle = "#fff1e0"; righe.forEach((t, j) => g.fillText(t, U / 2, Vv / 2 + 4 + (j - (righe.length - 1) / 2) * z * 1.06)); g.restore();
    }
    // il fulmine ci precede fino all'insegna
    if (s.t < CARICA) return; if (s.t < PARTE) { scena.capo = "via"; scena.traccia = null; return; }
    const n = Math.min(q0.f.length, q1.f.length), t: [number, number, number][] = []; for (let j = 0; j < n; j++) { const u = q0.f[j], v = q1.f[j], z = mix(u[2], v[2], k); if (z > 0.8) { const [X, Y] = pt(u, v); t.push([X, Y, Math.min(2.2, 9 / z)]); } }
    const forza = Math.min(1 - tratto(fr, D.urto + 0.03, D.urto + 0.14), tratto(s.t, PARTE, PARTE + 0.12));
    // la scarica esce sempre dalla landing page: del percorso resta solo il tratto davanti a noi
    if (s.origine && t.length > 1) { let L = 0; for (let j = 1; j < t.length; j++) L += Math.hypot(t[j][0] - t[j - 1][0], t[j][1] - t[j - 1][1]); let togli = L * mix(0.95, 0.72, tratto(fr, 0.4, 0.6)); while (t.length > 2) { const l = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]); if (l > togli) { const q = togli / l; t[0] = [mix(t[0][0], t[1][0], q), mix(t[0][1], t[1][1], q), t[0][2]]; break; } togli -= l; t.shift(); } t[0] = [...s.origine, 1.6]; }
    t.forEach((q) => { q[1] += s.su; }); scena.capo = "via"; scena.traccia = t.length > 1 && forza > 0.02 ? { p: t, forza } : null;
  }, []);
  const carta = useCallback((t: number, W: number, H: number) => {
    const s = m.current, el = sez.current, palco = el?.parentElement; if (!el || !palco) return; const pagine = [...palco.querySelectorAll<HTMLElement>(".sola")], w = pagine[0].offsetWidth, h = pagine[0].offsetHeight;
    // quando la scossa parte, le due pagine diventano luce e spariscono: nella via resta solo il fulmine
    const v = t - CARICA, via = tratto(v, 0, 0.26), y = posto.y, trema = t < CARICA ? tratto(t, 0.25, CARICA) * 2.2 : 0, z = posto.z * (1 + 0.03 * dolce(tratto(t, 0, CARICA)) - 0.3 * dolce(via)), dx = posto.dx * (1 - 0.5 * dolce(via));
    pagine.forEach((e, i) => { e.style.visibility = via >= 1 ? "hidden" : "visible"; e.style.opacity = String(1 - via ** 2); e.style.transform = `translate3d(${(i ? dx : -dx) + Math.sin(t * 71 + i * 2) * trema}px,${y + Math.cos(t * 83 + i) * trema}px,0) scale(${z})`; (e.lastElementChild as HTMLElement).style.opacity = String(Math.min(1, tratto(t, 0.6, CARICA) ** 2 * 0.8 + via)); });
    const nota = palco.querySelector<HTMLElement>("[data-g=t3]"); if (nota) nota.style.opacity = String(1 - tratto(t, 0, 0.2));
    const cx = W / 2, cy = H / 2 + y, a = cy - (h * z) / 2, b = cy + (h * z) / 2, mw = (w * z) / 2; s.origine = [cx, mix(cy, H + 30, dolce(tratto(v, 0, 0.3)))];
    el.style.opacity = String(dolce(tratto(v, 0, 0.22))); el.style.visibility = v > 0 ? "visible" : "hidden"; palco.classList.toggle("in-viaggio", v > 0.24);
    if (v > 0) return;
    // la stessa carica fa il giro del sito, passa alla landing page e fa il giro anche di quella
    const [l0, l1, r0, r1] = [cx - dx - mw, cx - dx + mw, cx + dx - mw, cx + dx + mw], giro: [number, number][] = [[l1, b], [l0, b], [l0, a], [l1, a], [l1, b], [r0, b], [r0, a], [r1, a], [r1, b], [r0, b]]; let resta = dolce(tratto(t, 0, 0.78)) * (4 * (l1 - l0 + b - a) + r0 - l1); const p: [number, number, number][] = [[giro[0][0], giro[0][1] + s.su, 0.6]];
    for (let i = 1; i < giro.length && resta > 0; i++) { const [x0, y1] = giro[i - 1], [x1, y2] = giro[i], q = Math.hypot(x1 - x0, y2 - y1), f = Math.min(1, resta / q); p.push([mix(x0, x1, f), mix(y1, y2, f) + s.su, 0.6]); resta -= q; }
    scena.capo = "via"; scena.traccia = p.length > 1 ? { p, forza: 1 } : null;
  }, []);
  useImperativeHandle(comandi, () => {
    const s = m.current, molla = () => { if (scena.capo === "via") { scena.capo = ""; scena.traccia = null; } }, ferma = () => { cancelAnimationFrame(s.giro); s.giro = 0; };
    let prima = 0, corsa = nuova(), ultimo = 0, chiusa = false, sicura = 0 as unknown as ReturnType<typeof setTimeout>;
    // mentre il viaggio va, la pagina sta ferma: niente rotella, dito o tasti, solo "Salta"
    const giostra = () => sez.current?.closest<HTMLElement>(".giostra") ?? null, limiti = () => { const g = giostra()!, a = g.getBoundingClientRect().top + scrollY, l = g.offsetHeight - innerHeight; return [a + l * 0.81, a + l - 1]; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") salta(); };
    const tieni = () => { const [a, b] = limiti(); if (scrollY < a - 1 || scrollY > b + 1) scrollTo({ top: Math.min(b, Math.max(a, scrollY)), behavior: "instant" }); };
    const chiudi = () => { if (chiusa || !giostra()) return; chiusa = true; giostra()!.classList.add("in-corso"); blocca("via", true); tieni(); addEventListener("keydown", esc); addEventListener("scroll", tieni); sicura = setTimeout(() => salta(), 18000); };
    const apri = () => { if (!chiusa) return; chiusa = false; clearTimeout(sicura); blocca("via", false); removeEventListener("keydown", esc); removeEventListener("scroll", tieni); const g = giostra(); g?.classList.remove("in-corso"); if (g) scrollTo({ top: limiti()[1], behavior: "instant" }); /* la scena è ferma a schermo: da qui un solo gesto porta ai contatti */ };
    const arrivo = () => { s.entra = null; s.pausa = 0; const v = film.current, c = tela.current; if (!v || !c) return; ferma(); v.pause(); const l = v.duration || 3.4; if (v.readyState) v.currentTime = l; sez.current?.classList.toggle("ferma", !v.readyState); s.istante = l; s.t = PARTE + l; ultimo = 4; s.su = 0; carta(s.t, c.clientWidth, c.clientHeight); disegna(1, c.clientWidth, c.clientHeight); scena.capo = "via"; scena.traccia = null; };
    const salta = () => { if (s.t < 0) return; arrivo(); apri(); };
    const passo = (ora: number) => {
      const el = sez.current, c = tela.current, v = film.current; if (!el || !c || !v) return; const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016), W = c.clientWidth, H = c.clientHeight, lungo = v.duration || 3.4; prima = ora; s.su = el.getBoundingClientRect().top;
      if (s.entra) { if (s.entra(dt)) s.entra = null; s.giro = requestAnimationFrame(passo); return; }
      if (s.pausa > 0) s.pausa -= dt; // il tempo di leggere
      else if (s.t < PARTE) { giostra()?.classList.add("in-carica"); if (s.pronto || s.t + dt < PARTE - 0.03) s.t += dt; else s.attesa += dt; }
      else {
        s.istante = avanza(v, corsa, dt, lungo); if (corsa.rotto) s.attesa = 99; s.t = PARTE + 0.001 + s.istante;
      }
      // rete ferma o avvio bloccato dal telefono: resta l'immagine finale
      const fermo = s.attesa > 4.5 && s.t >= PARTE - 0.06; if (fermo) { s.istante = lungo; s.t = PARTE + lungo; } el.classList.toggle("ferma", fermo);
      carta(s.t, W, H); disegna(s.t < PARTE ? 0 : s.istante / lungo, W, H); ultimo = s.istante >= lungo - 0.01 ? ultimo + 1 : 0;
      s.giro = ultimo < 4 ? requestAnimationFrame(passo) : 0; if (s.istante >= lungo - 0.01) apri();
    };
    return {
      attivo: () => s.t >= 0,
      salta, libera: () => { if (chiusa) salta(); },
      vai: (dallAlto, letto, entra) => { if (s.giro) return; if (!dallAlto && s.t < 0) { arrivo(); return; } /* chi risale dai contatti ritrova il negozio acceso; chi scende rivede sempre il viaggio */ if (s.t < 0) { chiudi(); s.t = 0; s.pausa = Math.max(0.25, 1.9 - letto); s.entra = entra; s.attesa = s.attesa > 90 && !s.pronto ? 99 : 0; s.istante = 0; corsa = nuova(); if (film.current?.readyState) film.current.currentTime = 0; ultimo = 0; } else if (ultimo >= 4) { scena.capo = "via"; scena.traccia = null; return; } else if (corsa.chiesto && !corsa.aMano && film.current?.paused && !film.current.ended) film.current.play().catch(() => { corsa.aMano = true; }); prima = performance.now(); s.giro = requestAnimationFrame(passo); },
      torna: () => { if (s.t < 0 || chiusa) return; giostra()?.classList.remove("in-carica"); ferma(); film.current?.pause(); s.t = -1; s.origine = null; s.testi?.forEach((e) => { e.style.visibility = "hidden"; }); molla(); const el = sez.current; if (el) { el.style.opacity = el.style.visibility = ""; el.parentElement?.classList.remove("in-viaggio"); } },
      sfuma: (k) => { const el = sez.current; if (!el || chiusa) return; ferma(); molla(); el.style.opacity = String(k); el.parentElement?.classList.remove("in-viaggio"); giostra()?.classList.remove("in-carica"); s.testi?.forEach((e) => { e.style.opacity = String(Math.max(0, k * 6 - 5)); }); },
      lascia: () => { if (chiusa) return; ferma(); film.current?.pause(); molla(); },
    };
  }, [carta, disegna]);
  useEffect(() => {
    const el = sez.current, c = tela.current; if (!el || !c || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const s = m.current; let vivo = true, chiave = ""; s.rifai = () => { if (vivo) disegna(s.p, c.clientWidth, c.clientHeight); };
    const misura = () => { const W = c.clientWidth, H = c.clientHeight; if (!W) return; const d = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5); c.width = W * d; c.height = H * d; disegna(s.p, W, H); };
    const v = film.current!; prepara(v);
    const carica = async () => {
      const f = innerWidth / innerHeight < 0.8 ? "telefono" : "pc"; if (f === chiave) return; chiave = f; s.pronto = false; v.poster = `${base}/via/${f}-inizio.webp`;
      const film_ = fetch(`${base}/via/${f}.mp4`); film_.catch(() => {}); const D = (await (await fetch(`${base}/via/${f}.json`)).json()) as Dati; if (!vivo || f !== chiave) return; s.dati = D; // i dati prima: l'insegna si accende anche se il video non arriva
      const r = await film_; if (!r.ok) throw new Error("via"); const b = await r.blob(); if (!vivo || f !== chiave) return;
      if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(new Blob([b], { type: "video/mp4" })); v.load(); v.defaultPlaybackRate = v.playbackRate = PASSO; const pronto = () => { if (s.pronto) return; s.pronto = true; s.rifai(); }; v.addEventListener("loadedmetadata", pronto, { once: true }); v.addEventListener("loadeddata", pronto, { once: true });
    };
    const oss = new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) { misura(); void carica().catch(() => { s.attesa = 99; }); } }, { rootMargin: "250% 0px" }), taglia = new ResizeObserver(() => { misura(); if (chiave) void carica().catch(() => {}); });
    oss.observe(el); taglia.observe(c);
    // si scarica dal primo scorrimento: quando si arriva alla landing page deve essere già qui
    const presto = () => { misura(); void carica().catch(() => { s.attesa = 99; }); }; addEventListener("scroll", presto, { once: true, passive: true }); return () => { vivo = false; removeEventListener("scroll", presto); blocca("via", false); oss.disconnect(); taglia.disconnect(); if (scena.capo === "via") { scena.capo = ""; scena.traccia = null; } };
  }, [disegna]);
  return (
    <div className="via-palco" ref={sez}>
        <picture><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/via/telefono-fine.webp`} /><img src={`${base}/via/pc-fine.webp`} alt="Una via di notte con un solo negozio acceso" loading="lazy" width={1280} height={720} /></picture>
        <video ref={film} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={tela} aria-hidden="true" />
        <div className="via-testo"><h3>Un cliente ti cerca</h3><p className="via-cerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg><span className="via-riga"><span aria-hidden="true">{CERCA}</span><span className="via-scrive">{CERCA}</span></span></p></div>
        <div className="via-testo via-fine"><h3>E trova te</h3><p>Scrivo pagine che rispondono a chi cerca su Google.</p></div>
    </div>
  );
}
