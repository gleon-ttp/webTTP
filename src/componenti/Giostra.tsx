"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { base } from "@/contenuti";
import { scena } from "./Fulmine";
import { Sito } from "./Sito";
import { coppia, Via, type Comandi } from "./Via";
import { dolce, mix, tratto, useScorri } from "./scorri";

const pagine = [["Il tuo nome", "foto"], ["Chi siamo", "chiara"], ["Cosa facciamo", "foto due"], ["I lavori", "griglia"], ["Domande", "righe"], ["Dove siamo", "foto tre"], ["Contatti", "terra"]] as const;
/** Da qui in poi la scena è completa e va da sola. */
const FINE = 0.8;
const esce = (x: number) => 1 - (1 - x) ** 3;

/** Un sito sono tante pagine: girano attorno alla parola, davanti e dietro. Poi si fondono in una sola, la landing page. Alla fine le due si affiancano: portano tutte e due dallo stesso cliente. */
export function Giostra() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ carte: HTMLElement[]; q: Record<string, HTMLElement> } | null>(null), via = useRef<Comandi>(null), armato = useRef(false), letto = useRef(0), disegnato = useRef(0);
  useEffect(() => {
    // chi tocca una voce del menu va dove ha chiesto, senza essere fermato dal viaggio
    let t = 0 as unknown as ReturnType<typeof setTimeout>; const clic = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.("a[href*='#']"); if (!a) return; via.current?.libera(); if (a.getAttribute("href")!.endsWith("#google")) return; scena.salto = true; clearTimeout(t); let y = -1; const fermo = () => { if (scrollY === y) scena.salto = false; else { y = scrollY; t = setTimeout(fermo, 300); } }; t = setTimeout(fermo, 300); };
    document.addEventListener("click", clic, true); return () => { document.removeEventListener("click", clic, true); clearTimeout(t); };
  }, []);
  const dipingi = useCallback((p: number, W: number, H: number) => {
    const el = sez.current; if (!el) return; disegnato.current = p;
    pezzi.current ??= { carte: [...el.querySelectorAll<HTMLElement>(".carta")], q: Object.fromEntries([...el.querySelectorAll<HTMLElement>("[data-g]")].map((e) => [e.dataset.g, e])) };
    const { carte, q } = pezzi.current, tel = W / H < 0.8, n = carte.length, entra = esce(tratto(p, -0.15, 0.14)), unisci = dolce(tratto(p, 0.36, 0.47)), cresce = esce(tratto(p, 0.47, 0.56)), rot = p * 7.4 + unisci * 2.2, R = W * (tel ? 0.31 : 0.345) * (1 - unisci), P = W * (tel ? 1.05 : 1.25);
    carte.forEach((e, i) => {
      const a = (i / n) * 6.2832 + rot, x = Math.sin(a) * R, z = Math.cos(a) * R, s = (P / (P - z * 0.8)) * mix(tel ? 1 : 0.95, tel ? 1.55 : 1.05, unisci), y = H * (tel ? 0.005 : 0.065) + (z / (W * (tel ? 0.31 : 0.51))) * H * (tel ? 0.2 : 0.19) + Math.sin(a * 2 + p * 9) * H * 0.012 * (1 - unisci) + (1 - entra) * H * (0.9 + i * 0.12) + unisci * H * (tel ? 0.1 : 0.03);
      e.style.transform = `translate3d(${x}px,${y}px,0) perspective(900px) rotateY(${Math.sin(a) * -34 * (1 - unisci)}deg) rotateZ(${Math.sin(a) * 5 * (1 - unisci) + unisci * (1 - cresce) * (i - 3) * 2.4}deg) scale(${s})`;
      e.style.zIndex = String(Math.round(20 + (z / (R || 1)) * 9)); e.style.opacity = unisci > 0.98 && cresce > 0.2 ? "0" : "1"; (e.lastElementChild as HTMLElement).style.opacity = String(mix(0.62, 0, Math.min(1, unisci + tratto(z / (R || 1), -1, 0.7))));
    });
    const scambio = tratto(p, 0.4, 0.44); q.uno.style.transform = `translate3d(0,${-dolce(scambio) * 105}%,0)`; q.due.style.transform = `translate3d(0,${(1 - esce(tratto(p, 0.43, 0.5))) * 130 - dolce(tratto(p, 0.64, 0.69)) * 235}%,0)`;
    q.t1.style.opacity = String(tratto(p, 0.02, 0.1) * (1 - tratto(p, 0.34, 0.38))); q.t2.style.opacity = String(tratto(p, 0.5, 0.55) * (1 - tratto(p, 0.62, 0.66))); q.t3.style.opacity = String(tratto(p, 0.71, 0.76)); q.tre.style.transform = `translate3d(0,${(1 - esce(tratto(p, 0.67, 0.75))) * 130}%,0)`;
    const c = tratto(p, 0.45, 0.47), due = dolce(tratto(p, 0.64, 0.75)), { z, dx } = coppia(W, q.sola.offsetWidth), y = H * mix(0.14, tel ? 0.095 : 0.11, cresce);
    q.sola.style.opacity = String(c); q.sola.style.transform = `translate3d(${dx * due}px,${y}px,0) scale(${mix(mix(0.62, 1, cresce), z, due)})`;
    q.sito.style.visibility = due > 0 ? "visible" : "hidden"; q.sola.style.visibility = c > 0.5 ? "visible" : "hidden"; q.sito.style.opacity = "1"; q.tasto.style.opacity = String(1 - tratto(due, 0, 0.25)); q.tasto.style.visibility = due > 0.25 ? "hidden" : "inherit"; q.sito.style.transform = `translate3d(${mix(-W * 0.95, -dx, due)}px,${y}px,0) scale(${z})`; q.lampo.style.opacity = q.lampo2.style.opacity = "0";
  }, []);
  const disegna = useCallback((vera: number, W: number, H: number) => {
    const v = via.current;
    // sotto 0.8 si scorre; da lì il viaggio va da solo con la pagina ferma, e in coda resta poco margine
    if (vera < 0.78) { armato.current = true; if (vera < 0.74) v?.torna(); } else if (scena.salto) { if (vera >= 1) { armato.current = false; v?.lascia(); } } else if ((vera > 0.8 && vera < 1) || (vera >= 1 && armato.current)) { const sopra = armato.current; armato.current = false;
      // chi scende di corsa vede comunque tutto il passaggio, fino alle due pagine affiancate; poi c'è il tempo di leggere
      let q = Math.min(FINE, disegnato.current); const passo = Math.max(0.3, (FINE - q) / 0.9); v?.vai(sopra, letto.current ? (performance.now() - letto.current) / 1000 : 0, (dt) => { if (q >= FINE) return true; q = Math.min(FINE, q + dt * passo); dipingi(q, W, H); return q >= FINE; }); } else if (vera >= 1) v?.lascia();
    if (v?.attivo()) return; if (vera < 0.74) letto.current = 0; else letto.current ||= performance.now(); dipingi(Math.min(FINE, vera), W, H);
  }, [dipingi]);
  useScorri(sez, disegna);
  return (
    <section className="giostra" ref={sez} aria-labelledby="t-giostra" style={{ "--casa": `url(${base}/siti/casa_l.webp)`, "--sola": `url(${base}/siti/barbiere_l.webp)` } as CSSProperties}>
      <h2 id="t-giostra" className="solo-voce">Sito web o landing page</h2>
      <span id="google" className="giostra-arrivo" />
      <div className="giostra-palco">
        <h3 className="giostra-parola"><span data-g="uno">Sito web</span></h3><h3 className="giostra-parola seconda"><span data-g="due">Landing page</span></h3><p className="giostra-parola terza" aria-hidden="true"><span data-g="tre"><span>Sito web </span><span>o landing page</span></span></p>
        <p className="giostra-nota" data-g="t1">Tante pagine. Racconta tutto di te.</p><p className="giostra-nota" data-g="t2">Una pagina sola. Un solo obiettivo.</p><p className="giostra-nota" data-g="t3">Il traguardo è lo stesso.</p>
        {pagine.map(([t, k]) => <div key={t} className={`carta ${k}`} aria-hidden="true"><b>{t}</b><i /><i /><i /><i /><div className="carta-ombra" /></div>)}
        <Via comandi={via} />
        <button type="button" className="giostra-salta" onClick={() => via.current?.salta()}>Salta</button>
        <div className="sola sitino" data-g="sito" aria-hidden="true"><Sito stile="casa" /><div className="sola-lampo" data-g="lampo2" /></div>
        <div className="sola" data-g="sola" aria-hidden="true"><b>La tua offerta</b><a href="#contatti" tabIndex={-1} data-scelta="Landing page" data-g="tasto">Scrivimi</a><div className="sola-lampo" data-g="lampo" /></div>
      </div>
    </section>
  );
}
