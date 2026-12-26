"use client";

import { useCallback, useEffect, useRef } from "react";
import { mix, tratto, useScorri } from "./scorri";
import { Sito } from "./Sito";

/* Molla: arriva, supera di poco e si ferma */
const molla = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x) * (1 - x));

/** Una parola e un sito: mentre si scorre cambiano vestito insieme, due volte. */
export function Frasi() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ q: Record<string, HTMLElement>; lettere: HTMLElement[] } | null>(null);
  useEffect(() => {
    const el = sez.current; if (!el) return;
    const adatta = () => { // la parola occupa la larghezza giusta, intera, su qualsiasi schermo
      const W = el.clientWidth, H = innerHeight; el.querySelectorAll<HTMLElement>("[data-larga]").forEach((e) => { e.style.fontSize = "100px"; e.style.fontSize = `${Math.min((100 * W * Number(e.dataset.larga)) / e.offsetWidth, H * (Math.min(W, H) < 600 && W < H ? 0.215 : 0.15))}px`; });
    };
    adatta(); addEventListener("resize", adatta); document.fonts.ready.then(adatta); const oss = new IntersectionObserver((v) => { if (v[v.length - 1].isIntersecting) adatta(); }); oss.observe(el);
    return () => { removeEventListener("resize", adatta); oss.disconnect(); };
  }, []);

  const disegna = useCallback((p: number, W: number, H: number) => {
    const el = sez.current; if (!el) return;
    pezzi.current ??= { q: Object.fromEntries([...el.querySelectorAll<HTMLElement>("[data-n]")].map((e) => [e.dataset.n, e])), lettere: [...el.querySelectorAll<HTMLElement>(".strato:first-child b")] };
    const { q, lettere } = pezzi.current, tel = W / H < 0.8 && W < 600, sc = tel ? 0.8 : 1, L = tel ? W : W * 0.95, su = 1 - (1 - tratto(p, -0.2, 0.12)) ** 3, y = mix(0.5, tel ? 0.27 : 0.2, su) * H;
    // tende che scorrono una sull'altra: solo spostamenti, niente ridisegni, quindi fluido anche sul telefono
    const a = tratto(p, 0.18, 0.56), b = tratto(p, 0.58, 0.94), xa = a * W, xb = b * W, esce = tratto(p, 0.955, 1.1), fiato = Math.sin(Math.PI * a) + Math.sin(Math.PI * b);
    // mentre cambia vestito lo schermo respira appena. Niente inclinazioni 3D: a tutto schermo costringono il computer a ridisegnare ogni strato
    q.schermo.style.transform = `translate3d(0,${y + esce * H * 0.16}px,0) scale(${mix(sc * 0.8, sc, su) * (1 - fiato * 0.045) * (1 - esce * 0.22)})`; q.schermo.style.opacity = q.parola.style.opacity = String(1 - esce); q.schermo.style.borderRadius = `${(tel ? 26 : 18) / sc}px`;
    lettere.forEach((e, i) => { const k = molla(tratto(p, -0.12 + i * 0.008, 0.12 + i * 0.008)); e.style.transform = `translateY(${(1 - k) * 120}%)`; });
    const tenda = (e: HTMLElement, dx: number, vista: boolean, oltre = 0) => { e.style.visibility = vista ? "" : "hidden"; if (!vista) return; e.style.transform = `translate3d(${dx}px,0,0)`; (e.firstElementChild as HTMLElement).style.transform = `translate3d(${oltre - dx}px,0,0)`; };
    const da = (x: number, k: number) => (k >= 1 ? 0 : Math.min(0, x - W)), oltre = (x: number, k: number) => (k <= 0 ? 0 : Math.max(0, x)), dentro = (x: number) => L / 2 + (x - W / 2) / sc, daS = (x: number, k: number) => (k >= 1 ? 0 : Math.min(0, x - L));
    tenda(q.pa, oltre(xa, a), a < 1); tenda(q.pb, b > 0 ? oltre(xb, b) : da(xa, a), a > 0 && b < 1); tenda(q.pc, da(xb, b), b > 0);
    // la foto che arriva scorre più piano del bordo, quella che esce viene spinta via; le parole salgono per ultime
    tenda(q.sb, daS(dentro(xa), a), a > 0 && b < 1, -(1 - a) * W * 0.24 + b * W * 0.14); tenda(q.sc, daS(dentro(xb), b), b > 0, -(1 - b) * W * 0.24);
    const primo = q.schermo.firstElementChild as HTMLElement; primo.style.transform = `translate3d(${a * W * 0.14}px,0,0)`; primo.style.visibility = a >= 1 ? "hidden" : ""; /* coperto: non serve disegnarlo */
    [[q.sb, a], [q.sc, b]].forEach(([e, k]) => { const c = (e as HTMLElement).querySelector<HTMLElement>(".sito-corpo")!, r = 1 - (1 - tratto(k as number, 0.45, 1)) ** 3; c.style.opacity = String(r); c.style.transform = `translate3d(0,${(1 - r) * 44}px,0)`; });
  }, []);
  useScorri(sez, disegna);

  return (
    <section className="frasi" id="il-tuo-sito" ref={sez} aria-labelledby="t-frasi">
      <h2 id="t-frasi" className="solo-voce">Il tuo sito, personalizzabile</h2>
      <div className="palco" aria-hidden="true">
        <div className="frase" data-n="parola">
          <div className="strato a" data-n="pa"><div><span data-larga="0.91">{[..."Personalizzabile"].map((l, i) => <b key={i}>{l}</b>)}</span></div></div>
          <div className="strato b" data-n="pb"><div><span data-larga="0.91">Personalizzabile</span></div></div>
          <div className="strato c" data-n="pc"><div><span data-larga="0.91">Personalizzabile</span></div></div>
        </div>
        <div className="schermo" data-n="schermo"><Sito stile="casa" /><div className="velo" data-n="sb"><Sito stile="dolce" /></div><div className="velo" data-n="sc"><Sito stile="barbiere" /></div></div>
      </div>
    </section>
  );
}
