"use client";

import { useCallback, useEffect, useRef } from "react";
import { scena } from "./Fulmine";
import { dolce, mix, tratto, useScorri } from "./scorri";
import { Sito } from "./Sito";

const fuori = (x: number) => 1 - (1 - x) ** 3;
/* Molla: arriva, supera di poco e si ferma */
const molla = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x) * (1 - x));

/** Tre frasi, una alla volta, e un sito che si accende, cambia vestito e infine riempie lo schermo. */
export function Frasi() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ q: Record<string, HTMLElement>; lett: HTMLElement[]; lett2: HTMLElement[]; par: HTMLElement[] } | null>(null);
  useEffect(() => {
    const el = sez.current; if (!el) return;
    const adatta = () => { // ogni frase occupa la larghezza giusta, intera, su qualsiasi schermo
      const W = el.clientWidth, H = innerHeight; el.querySelectorAll<HTMLElement>("[data-larga]").forEach((e) => { e.style.fontSize = "100px"; const w = e.getBoundingClientRect().width || e.offsetWidth; e.style.fontSize = `${Math.min((100 * W * Number(e.dataset.larga)) / e.offsetWidth, H * 0.215, w ? 1e4 : 100)}px`; });
    };
    adatta(); addEventListener("resize", adatta); document.fonts.ready.then(adatta); const oss = new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) adatta(); }); oss.observe(el);
    return () => { removeEventListener("resize", adatta); oss.disconnect(); scena.righe = null; };
  }, []);

  const disegna = useCallback((p: number, W: number, H: number) => {
    const el = sez.current; if (!el) return;
    if (!pezzi.current) { const t = (s: string) => [...el.querySelectorAll<HTMLElement>(s)]; pezzi.current = { q: Object.fromEntries(t("[data-n]").map((e) => [e.dataset.n, e])), lett: t("[data-n=uno] b"), lett2: t("[data-n=due] .strato:first-child b"), par: t("[data-n=tre] b") }; }
    const { q, lett, par } = pezzi.current, tel = W / H < 0.8, s0 = tel ? 0.8 : 0.72, y0 = tel ? 0.27 : 0.33;

    // schermo: nasce sdraiato e spento, si alza e si accende, alla fine riempie tutto
    const su = fuori(tratto(p, 0.02, 0.17)), acc = tratto(p, 0.1, 0.13), pieno = dolce(tratto(p, 0.75, 0.88));
    const sc = mix(mix(s0 * 0.86, s0, su), 1, pieno), y = mix(mix(0.46, y0, su), 0, pieno) * H, rx = mix(52, 0, su) + Math.sin(tratto(p, 0.17, 0.75) * 6.28) * 2.2 * (1 - pieno), ry = Math.sin(tratto(p, 0.12, 0.75) * 9) * (tel ? 2.5 : 4) * (1 - pieno);
    q.schermo.style.transform = `translate3d(0,${y}px,0) perspective(${Math.max(W, H) * 1.3}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`;
    q.schermo.style.borderRadius = `${mix(tel ? 26 : 18, 0, pieno) / sc}px`;
    q.buio.style.opacity = String(acc < 1 ? 0.9 - acc * 0.9 + (acc > 0.35 && acc < 0.6 ? 0.5 : 0) : 0);

    // 1. "Il tuo sito": le lettere si accendono una a una, colpite dal fulmine
    const n = lett.length, u1 = tratto(p, 0.26, 0.31);
    lett.forEach((e, i) => { const k = tratto(p, 0.015 + (i / n) * 0.085, 0.03 + (i / n) * 0.085), on = k > 0.65 || (k > 0.2 && k < 0.4); e.classList.toggle("on", on); e.style.transform = `translateY(${-fuori(tratto(u1, (i / n) * 0.4, 0.6 + (i / n) * 0.4)) * 130}%)`; });
    q.uno.style.visibility = u1 >= 1 ? "hidden" : "visible";

    // 2. "Personalizzabile": arriva intera; il fulmine passa due volte e cambia insieme carattere e sito
    const e2 = tratto(p, 0.29, 0.355), u2 = tratto(p, 0.73, 0.78), a = tratto(p, 0.39, 0.52), b = tratto(p, 0.57, 0.7);
    q.due.style.visibility = e2 > 0 && u2 < 1 ? "visible" : "hidden";
    pezzi.current.lett2.forEach((e, i) => { const k = molla(tratto(e2, i * 0.028, 0.58 + i * 0.028)); e.style.transform = `translateY(${(1 - k) * 120}%) rotate(${(1 - k) * 14}deg)`; });
    q.due.style.transform = `translateY(${-dolce(u2) * 40}%) scale(${1 + dolce(u2) * 0.25})`; q.due.style.opacity = String(1 - u2);
    const xa = mix(-0.04, 1.04, dolce(a)) * W, xb = mix(-0.04, 1.04, dolce(b)) * W;
    // tende che scorrono una sull'altra: solo spostamenti, niente ridisegni, quindi fluido anche sul telefono
    const tenda = (e: HTMLElement, dx: number, vista: boolean) => { e.style.visibility = vista ? "" : "hidden"; if (!vista) return; e.style.transform = `translate3d(${dx}px,0,0)`; (e.firstElementChild as HTMLElement).style.transform = `translate3d(${-dx}px,0,0)`; };
    const da = (x: number, k: number) => (k >= 1 ? 0 : Math.min(0, x - W)), oltre = (x: number, k: number) => (k <= 0 ? 0 : Math.max(0, x));
    tenda(q.pa, oltre(xa, a), a < 1); tenda(q.pb, b > 0 ? oltre(xb, b) : da(xa, a), a > 0 && b < 1); tenda(q.pc, da(xb, b), b > 0);
    const dentro = (x: number) => W / 2 + (x - W / 2) / sc; tenda(q.sb, da(dentro(xa), a), a > 0 && b < 1); tenda(q.sc, da(dentro(xb), b), b > 0);
    const x = a > 0 && a < 1 ? xa : b > 0 && b < 1 ? xb : -1; q.lama.style.opacity = x < 0 ? "0" : "1"; q.lama.style.transform = `translateX(${x}px)`;

    // 3. "Come lo vuoi tu": il sito è diventato tutto lo schermo e la frase è il suo titolo
    q.sc.style.setProperty("--testi", String(1 - tratto(p, 0.75, 0.8)));
    par.forEach((e, i) => { const k = molla(tratto(p, 0.83 + i * 0.022, 0.91 + i * 0.022)); e.style.transform = `translateY(${(1 - k) * 115}%)`; });
    q.tre.style.visibility = p > 0.82 ? "visible" : "hidden";

    // il fulmine segue la scena
    const dentroSez = p > -0.02 && p < 1;
    if (!dentroSez) { scena.righe = null; return; }
    const righe: { da: [number, number]; a: [number, number]; forza: number }[] = [], cx = W * mix(0.12, 0.88, tratto(p, 0.015, 0.1));
    if (p < 0.105) righe.push({ da: [W * (tel ? 0.94 : 0.8), -10], a: [cx, H * (tel ? 0.13 : 0.15)], forza: 1 });
    if (p >= 0.1 && p < 0.2) righe.push({ da: [W * (tel ? 0.97 : 0.9), -10], a: [W * (tel ? 0.9 : 0.82), y + 8], forza: 1 - tratto(p, 0.15, 0.2) });
    if (x >= 0) righe.push({ da: [x, -10], a: [x, H + 10], forza: 1 });
    scena.righe = righe; scena.luce = x >= 0 ? [x, H * 0.5, 1] : p < 0.2 ? [righe[0]?.a[0] ?? W / 2, righe[0]?.a[1] ?? H * 0.3, 0.9] : [W / 2, H * 0.6, 0.35];
  }, []);
  useScorri(sez, disegna);

  const lettere = (t: string) => [...t].map((l, i) => (l === " " ? " " : <b key={i}>{l}</b>));
  return (
    <section className="frasi" id="il-tuo-sito" ref={sez} aria-labelledby="t-frasi">
      <h2 id="t-frasi" className="solo-voce">Il tuo sito, personalizzabile, come lo vuoi tu</h2>
      <div className="palco" aria-hidden="true">
        <div className="frase uno" data-n="uno"><span data-larga="0.88">{lettere("Il tuo sito")}</span></div>
        <div className="frase due" data-n="due">
          <div className="strato a" data-n="pa"><div><span data-larga="0.91">{lettere("Personalizzabile")}</span></div></div>
          <div className="strato b" data-n="pb"><div><span data-larga="0.91">Personalizzabile</span></div></div>
          <div className="strato c" data-n="pc"><div><span data-larga="0.91">Personalizzabile</span></div></div>
        </div>
        <div className="schermo" data-n="schermo">
          <Sito stile="casa" /><div className="velo" data-n="sb"><Sito stile="dolce" /></div><div className="velo" data-n="sc"><Sito stile="barbiere" /></div><div className="buio" data-n="buio" />
        </div>
        <div className="lama" data-n="lama" />
        <div className="frase tre" data-n="tre"><span><b>Come lo</b></span><span><b>vuoi tu</b></span></div>
      </div>
    </section>
  );
}
