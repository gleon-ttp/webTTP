"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { base, contatti } from "@/contenuti";
import { scena } from "./Fulmine";
import { avanza, nuova, prepara } from "./motore";
import { dolce, mix, tratto } from "./scorri";

type Quadro = { f: [number, number, number][]; i: [number, number, number][] };
type Dati = { n: number; urto: number; s: number[]; q: Quadro[] };
const PRIMA = "La tua attività";
/** vai: la landing page si carica e parte il viaggio. torna: si riavvolge. lascia: la scena esce dallo schermo. */
export type Comandi = { vai: () => void; salta: () => void; libera: () => void; torna: () => void; lascia: () => void; attivo: () => boolean };
const CARICA = 0.95;

/** Dalla landing page all'attività: la pagina si carica, lancia la scintilla e la scintilla percorre la via da sola, fino ad accendere l'insegna con la frase di chi guarda. */
export function Via({ comandi }: { comandi: Ref<Comandi> }) {
  const sez = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null), film = useRef<HTMLVideoElement>(null);
  const m = useRef({ dati: null as Dati | null, pronto: false, istante: 0, frase: PRIMA, p: 0, testi: null as HTMLElement[] | null, rifai: () => {}, t: -1, giro: 0, attesa: 0, origine: null as [number, number] | null, su: 0 });
  const disegna = useCallback((p: number, W: number, H: number) => {
    const s = m.current, c = tela.current, v = film.current, g = c?.getContext("2d"), D = s.dati; if (!c || !g || !v) return; s.p = p;
    const fasi: [number, number][] = [[0.03, 0.56], [0.74, 2]];
    (s.testi ??= [...sez.current!.querySelectorAll<HTMLElement>(".via-testo")]).forEach((e, i) => { const [a, b] = fasi[i], k = Math.min(dolce(tratto(p, a, a + 0.05)), 1 - dolce(tratto(p, b - 0.05, b))); e.style.opacity = String(k); e.style.transform = `translate3d(0,${(p < (a + b) / 2 ? 1 - k : k - 1) * 46}px,0)`; e.style.visibility = k > 0.01 ? "visible" : "hidden"; });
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
    if (s.t < CARICA) return;
    const n = Math.min(q0.f.length, q1.f.length), t: [number, number, number][] = []; for (let j = 0; j < n; j++) { const u = q0.f[j], v = q1.f[j], z = mix(u[2], v[2], k); if (z > 0.8) { const [X, Y] = pt(u, v); t.push([X, Y, Math.min(2.2, 9 / z)]); } }
    const forza = 1 - tratto(fr, D.urto + 0.03, D.urto + 0.14);
    // la scarica esce sempre dalla landing page: del percorso resta solo il tratto davanti a noi
    if (s.origine && t.length > 1) { let L = 0; for (let j = 1; j < t.length; j++) L += Math.hypot(t[j][0] - t[j - 1][0], t[j][1] - t[j - 1][1]); let togli = L * mix(0.95, 0.72, tratto(fr, 0.4, 0.6)); while (t.length > 2) { const l = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]); if (l > togli) { const q = togli / l; t[0] = [mix(t[0][0], t[1][0], q), mix(t[0][1], t[1][1], q), t[0][2]]; break; } togli -= l; t.shift(); } t[0] = [...s.origine, 1.6]; }
    t.forEach((q) => { q[1] += s.su; }); scena.capo = "via"; scena.righe = []; scena.traccia = t.length > 1 && forza > 0.02 ? { p: t, forza } : null; const fine = t[t.length - 1]; scena.luce = [fine?.[0] ?? W / 2, fine?.[1] ?? H / 2, 0];
  }, []);
  const carta = useCallback((t: number, W: number, H: number) => {
    const s = m.current, el = sez.current, e = el?.parentElement?.querySelector<HTMLElement>(".sola"), lampo = e?.lastElementChild as HTMLElement | undefined; if (!el || !e || !lampo) return;
    const tel = W / H < 0.8, w = e.offsetWidth, h = e.offsetHeight, v = t - CARICA, giu = dolce(tratto(v, -0.08, 0.5)), via = dolce(tratto(v, 2.15, 2.6)), y0 = H * (tel ? 0.13 : 0.11), trema = t < CARICA ? tratto(t, 0.25, CARICA) * 2.2 : 0;
    const z = mix(1 + 0.05 * dolce(tratto(t, 0, CARICA)), tel ? 0.62 : 0.5, giu), y = mix(y0, H / 2 - h * z * (tel ? 0.3 : 0.22), giu) + via * H * 0.5, x = Math.sin(t * 71) * trema;
    e.style.opacity = via > 0.99 ? "0" : "1"; e.style.transform = `translate3d(${x}px,${y + Math.cos(t * 83) * trema}px,0) perspective(1000px) rotateX(${giu * 24}deg) scale(${z})`;
    const nota = el.parentElement!.querySelector<HTMLElement>("[data-g=t2]"); if (nota) nota.style.opacity = String(1 - tratto(t, 0, 0.2));
    lampo.style.opacity = String(t < CARICA ? tratto(t, 0.6, CARICA) ** 2 * 0.8 : Math.max(0, 0.8 - tratto(v, 0, 0.3)));
    const cx = W / 2, cy = H / 2 + y; s.origine = [cx, cy - (h * z) / 2 + 6];
    el.style.opacity = String(dolce(tratto(v, 0, 0.22))); el.style.visibility = v > 0 ? "visible" : "hidden"; el.parentElement!.classList.toggle("in-viaggio", v > 0.24);
    if (v > 0) return;
    // la carica corre lungo il bordo della pagina, parte dal pulsante e si chiude in alto
    const l = cx - (w * z) / 2, d = cx + (w * z) / 2, a = cy - (h * z) / 2, b = cy + (h * z) / 2, giro: [number, number][] = [[mix(l, d, 0.3), b], [l, b], [l, a], [d, a], [d, b], [mix(l, d, 0.3), b]]; let resta = dolce(tratto(t, 0, 0.72)) * 2 * (d - l + b - a); const p: [number, number, number][] = [[giro[0][0], giro[0][1] + s.su, 0.7]];
    for (let i = 1; i < giro.length && resta > 0; i++) { const [x0, y1] = giro[i - 1], [x1, y2] = giro[i], q = Math.hypot(x1 - x0, y2 - y1), k = Math.min(1, resta / q); p.push([mix(x0, x1, k), mix(y1, y2, k) + s.su, 0.7]); resta -= q; }
    scena.capo = "via"; scena.righe = []; scena.traccia = p.length > 1 ? { p, forza: 1 } : null; scena.luce = [cx, cy + s.su, tratto(t, 0, CARICA)];
  }, []);
  useImperativeHandle(comandi, () => {
    const s = m.current, molla = () => { if (scena.capo === "via") { scena.capo = ""; scena.righe = scena.traccia = null; } }, ferma = () => { cancelAnimationFrame(s.giro); s.giro = 0; };
    let prima = 0, corsa = nuova(), ultimo = 0, visto = false, chiusa = false, sicura = 0 as unknown as ReturnType<typeof setTimeout>;
    // mentre il viaggio va, la pagina sta ferma: niente rotella, dito o tasti, solo "Salta"
    const giostra = () => sez.current?.closest<HTMLElement>(".giostra") ?? null, limiti = () => { const g = giostra()!, a = g.getBoundingClientRect().top + scrollY, l = g.offsetHeight - innerHeight; return [a + l * 0.81, a + l - 1]; };
    const no = (e: Event) => { if (e.cancelable) e.preventDefault(); }, tasti = (e: KeyboardEvent) => { if (e.key === "Escape") salta(); else if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) && !(e.key === " " && (e.target as HTMLElement).tagName === "BUTTON")) e.preventDefault(); };
    const tieni = () => { const [a, b] = limiti(); if (scrollY < a - 1 || scrollY > b + 1) scrollTo({ top: Math.min(b, Math.max(a, scrollY)), behavior: "instant" }); };
    const chiudi = () => { if (chiusa || !giostra()) return; chiusa = true; giostra()!.classList.add("in-corso"); if (matchMedia("(pointer: coarse)").matches) document.documentElement.style.overflow = "hidden"; tieni(); addEventListener("wheel", no, { passive: false }); addEventListener("touchmove", no, { passive: false }); addEventListener("keydown", tasti); addEventListener("scroll", tieni); sicura = setTimeout(() => salta(), 12000); };
    const apri = () => { if (!chiusa) return; chiusa = false; clearTimeout(sicura); document.documentElement.style.overflow = ""; removeEventListener("wheel", no); removeEventListener("touchmove", no); removeEventListener("keydown", tasti); removeEventListener("scroll", tieni); const g = giostra(); g?.classList.remove("in-corso"); if (g) scrollTo({ top: limiti()[1], behavior: "instant" }); /* la scena è ferma a schermo: da qui un solo gesto porta ai contatti */ };
    const arrivo = () => { const v = film.current, c = tela.current; if (!v || !c) return; ferma(); v.pause(); const l = v.duration || 3.4; if (v.readyState) v.currentTime = l; sez.current?.classList.toggle("ferma", !v.readyState); s.istante = l; s.t = CARICA + l; ultimo = 4; visto = true; s.su = 0; carta(s.t, c.clientWidth, c.clientHeight); disegna(1, c.clientWidth, c.clientHeight); scena.capo = "via"; scena.righe = []; scena.traccia = null; scena.luce = [0, 0, 0]; };
    const salta = () => { if (s.t < 0) return; arrivo(); apri(); };
    const passo = (ora: number) => {
      const el = sez.current, c = tela.current, v = film.current; if (!el || !c || !v) return; const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016), W = c.clientWidth, H = c.clientHeight, lungo = v.duration || 3.4; prima = ora; s.su = el.getBoundingClientRect().top;
      if (s.t < CARICA) { s.t = s.pronto || s.t + dt < CARICA - 0.03 ? s.t + dt : s.t; if (!s.pronto && s.t > CARICA - 0.05) s.attesa += dt; }
      else {
        s.istante = avanza(v, corsa, dt, lungo); if (corsa.rotto) s.attesa = 99; s.t = CARICA + 0.001 + s.istante;
      }
      // rete ferma o avvio bloccato dal telefono: resta l'immagine finale
      const fermo = s.attesa > 4.5 && s.t >= CARICA - 0.06; if (fermo) { s.istante = lungo; s.t = CARICA + lungo; } el.classList.toggle("ferma", fermo);
      carta(s.t, W, H); disegna(s.t < CARICA ? 0 : s.istante / lungo, W, H); ultimo = s.istante >= lungo - 0.01 ? ultimo + 1 : 0;
      s.giro = ultimo < 4 ? requestAnimationFrame(passo) : 0; if (!s.giro) visto = true; if (s.istante > lungo * 0.8) apri();
    };
    return {
      attivo: () => s.t >= 0,
      salta, libera: () => { if (chiusa) salta(); },
      vai: () => { if (s.giro) return; if (visto && s.t < 0) { giostra()?.classList.add("arrivata"); arrivo(); return; } if (s.t < 0) chiudi(); if (s.t < 0) { s.t = 0; s.attesa = s.attesa > 90 && !s.pronto ? 99 : 0; s.istante = 0; corsa = nuova(); ultimo = 0; } else if (ultimo >= 4) { scena.capo = "via"; scena.righe = []; scena.traccia = null; return; } else if (corsa.chiesto && !corsa.aMano && film.current?.paused && !film.current.ended) film.current.play().catch(() => { corsa.aMano = true; }); prima = performance.now(); s.giro = requestAnimationFrame(passo); },
      torna: () => { if (s.t < 0 || chiusa) return; giostra()?.classList.remove("arrivata"); ferma(); film.current?.pause(); s.t = -1; s.origine = null; s.testi?.forEach((e) => { e.style.visibility = "hidden"; }); molla(); const el = sez.current; if (el) { el.style.opacity = el.style.visibility = ""; el.parentElement?.classList.remove("in-viaggio"); } },
      lascia: () => { if (chiusa) return; ferma(); film.current?.pause(); molla(); },
    };
  }, [carta, disegna]);
  useEffect(() => {
    const el = sez.current, c = tela.current; if (!el || !c || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const s = m.current; let vivo = true, chiave = ""; s.rifai = () => { if (vivo) disegna(s.p, c.clientWidth, c.clientHeight); };
    const prova = (e: Event) => { s.frase = (e as CustomEvent<string>).detail || PRIMA; disegna(s.p, c.clientWidth, c.clientHeight); }; addEventListener("ttp-frase", prova);
    const misura = () => { const W = c.clientWidth, H = c.clientHeight; if (!W) return; const d = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5); c.width = W * d; c.height = H * d; disegna(s.p, W, H); };
    const v = film.current!; prepara(v);
    const carica = async () => {
      const f = innerWidth / innerHeight < 0.8 ? "telefono" : "pc"; if (f === chiave) return; chiave = f; s.pronto = false;
      const film_ = fetch(`${base}/via/${f}.mp4`); film_.catch(() => {}); const D = (await (await fetch(`${base}/via/${f}.json`)).json()) as Dati; if (!vivo || f !== chiave) return; s.dati = D; // i dati prima: l'insegna si accende anche se il video non arriva
      const r = await film_; if (!r.ok) throw new Error("via"); const b = await r.blob(); if (!vivo || f !== chiave) return;
      if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(new Blob([b], { type: "video/mp4" })); v.load(); const pronto = () => { if (s.pronto) return; s.pronto = true; s.rifai(); }; v.addEventListener("loadedmetadata", pronto, { once: true }); v.addEventListener("loadeddata", pronto, { once: true });
    };
    const oss = new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) { misura(); void carica().catch(() => { s.attesa = 99; }); } }, { rootMargin: "250% 0px" }), taglia = new ResizeObserver(() => { misura(); if (chiave) void carica().catch(() => {}); });
    oss.observe(el); taglia.observe(c);
    // si scarica dal primo scorrimento: quando si arriva alla landing page deve essere già qui
    const presto = () => { misura(); void carica().catch(() => { s.attesa = 99; }); }; addEventListener("scroll", presto, { once: true, passive: true }); return () => { vivo = false; removeEventListener("scroll", presto); document.documentElement.style.overflow = ""; oss.disconnect(); taglia.disconnect(); removeEventListener("ttp-frase", prova); if (scena.capo === "via") { scena.capo = ""; scena.traccia = null; } };
  }, [disegna]);
  return (
    <div className="via-palco" ref={sez}>
        <picture><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/via/telefono-fine.webp`} /><img src={`${base}/via/pc-fine.webp`} alt="Una via di notte con un solo negozio acceso" loading="lazy" width={1280} height={720} /></picture>
        <video ref={film} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={tela} aria-hidden="true" />
        <div className="via-testo"><h3>Un cliente ti cerca</h3><p className="via-cerca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>aperto il lunedì</p></div>
        <div className="via-testo via-fine"><h3>E trova te</h3><p>Scrivo pagine che rispondono a chi cerca su Google.</p><a className="bottone" href="#contatti">{contatti.whatsapp ? "Scrivimi" : "Parliamone"}</a></div>
    </div>
  );
}
