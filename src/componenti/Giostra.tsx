"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { base } from "@/contenuti";
import { scena } from "./Fulmine";
import { Via, type Comandi } from "./Via";
import { dolce, mix, tratto, useScorri } from "./scorri";

const pagine = [["Il tuo nome", "foto"], ["Chi siamo", "chiara"], ["Cosa facciamo", "foto due"], ["I lavori", "griglia"], ["Domande", "righe"], ["Dove siamo", "foto tre"], ["Contatti", "terra"]] as const;
const esce = (x: number) => 1 - (1 - x) ** 3;

/** Un sito sono tante pagine: girano attorno alla parola, davanti e dietro. Poi il fulmine le fonde in una sola: la landing page. */
export function Giostra() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ carte: HTMLElement[]; q: Record<string, HTMLElement> } | null>(null), mia = useRef(false), via = useRef<Comandi>(null), armato = useRef(false);
  useEffect(() => {
    // chi tocca una voce del menu va dove ha chiesto, senza essere fermato dal viaggio
    let t = 0 as unknown as ReturnType<typeof setTimeout>; const clic = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.("a[href*='#']"); if (!a) return; via.current?.libera(); if (a.getAttribute("href")!.endsWith("#google")) return; scena.salto = true; clearTimeout(t); t = setTimeout(() => { scena.salto = false; }, 1800); };
    document.addEventListener("click", clic, true); return () => { document.removeEventListener("click", clic, true); clearTimeout(t); if (mia.current) scena.righe = null; };
  }, []);
  const disegna = useCallback((vera: number, W: number, H: number) => {
    const el = sez.current; if (!el) return; const p = vera, v = via.current;
    // sotto 0.8 si scorre; da lì il viaggio va da solo con la pagina ferma, e in coda resta poco margine
    if (vera < 0.78) { armato.current = true; if (vera < 0.74) v?.torna(); } else if (scena.salto) { if (vera >= 1) { armato.current = false; v?.lascia(); } } else if ((vera > 0.8 && vera < 1) || (vera >= 1 && armato.current)) { if (mia.current) { mia.current = false; scena.righe = null; } armato.current = false; v?.vai(); } else if (vera >= 1) v?.lascia();
    if (v?.attivo()) return;
    pezzi.current ??= { carte: [...el.querySelectorAll<HTMLElement>(".carta")], q: Object.fromEntries([...el.querySelectorAll<HTMLElement>("[data-g]")].map((e) => [e.dataset.g, e])) };
    const { carte, q } = pezzi.current, tel = W / H < 0.8, n = carte.length, entra = esce(tratto(p, -0.15, 0.14)), unisci = dolce(tratto(p, 0.52, 0.66)), cresce = esce(tratto(p, 0.66, 0.8)), rot = p * 7.4 + unisci * 2.2, R = W * (tel ? 0.31 : 0.345) * (1 - unisci), P = W * (tel ? 1.05 : 1.25);
    let davanti = { z: -1e9, x: 0, y: 0, w: 0 };
    carte.forEach((e, i) => {
      const a = (i / n) * 6.2832 + rot, x = Math.sin(a) * R, z = Math.cos(a) * R, s = (P / (P - z * 0.8)) * mix(tel ? 1 : 0.95, tel ? 1.55 : 1.05, unisci), y = H * (tel ? 0.03 : 0.065) + (z / (W * (tel ? 0.31 : 0.51))) * H * (tel ? 0.2 : 0.19) + Math.sin(a * 2 + p * 9) * H * 0.012 * (1 - unisci) + (1 - entra) * H * (0.9 + i * 0.12) + unisci * H * (tel ? 0.1 : 0.03);
      e.style.transform = `translate3d(${x}px,${y}px,0) perspective(900px) rotateY(${Math.sin(a) * -34 * (1 - unisci)}deg) rotateZ(${Math.sin(a) * 5 * (1 - unisci) + unisci * (1 - cresce) * (i - 3) * 2.4}deg) scale(${s})`;
      e.style.zIndex = String(Math.round(20 + (z / (R || 1)) * 9)); e.style.opacity = unisci > 0.98 && cresce > 0.2 ? "0" : "1"; (e.lastElementChild as HTMLElement).style.opacity = String(mix(0.62, 0, Math.min(1, unisci + tratto(z / (R || 1), -1, 0.7)))); if (z > davanti.z) davanti = { z, x, y, w: e.offsetWidth * s };
    });
    const scambio = tratto(p, 0.57, 0.62); q.uno.style.transform = `translate3d(0,${-dolce(scambio) * 105}%,0)`; q.due.style.transform = `translate3d(0,${(1 - esce(tratto(p, 0.6, 0.68))) * 130}%,0)`;
    q.t1.style.opacity = String(tratto(p, 0.02, 0.1) * (1 - tratto(p, 0.5, 0.55))); q.t2.style.opacity = String(tratto(p, 0.7, 0.78));
    const c = tratto(p, 0.635, 0.66); q.sola.style.opacity = String(c); q.sola.style.transform = `translate3d(0,${H * mix(0.14, tel ? 0.13 : 0.11, cresce)}px,0) scale(${mix(0.62, 1, cresce)})`; q.lampo.style.opacity = String(c > 0 ? Math.max(0, 1 - tratto(p, 0.65, 0.74)) * 0.85 : 0);
    if (p > 0.04 && p < 0.99 && !scena.capo) {
      mia.current = true; const cx = W / 2, cy = H / 2;
      scena.righe = p < 0.52 ? [{ da: [W + 10, cy + H * 0.04], a: [cx + davanti.x + davanti.w * 0.42, cy + davanti.y - davanti.w * (tel ? 0.5 : 0.3)], forza: tratto(p, 0.04, 0.1) * (1 - tratto(p, 0.48, 0.52)) }] : [{ da: [W + 10, cy - H * 0.02], a: [cx + (tel ? W * 0.22 : W * 0.12), cy + H * 0.06], forza: tratto(p, 0.55, 0.6) * (1 - tratto(p, 0.7, 0.8)) }];
      scena.luce = p < 0.52 ? [cx + davanti.x, cy + davanti.y, 0.75] : [cx, cy + H * 0.12, 0.9];
    } else if (mia.current) { mia.current = false; scena.righe = null; }
  }, []);
  useScorri(sez, disegna);
  return (
    <section className="giostra" ref={sez} aria-labelledby="t-giostra" style={{ "--casa": `url(${base}/siti/casa_l.webp)`, "--sola": `url(${base}/siti/barbiere_l.webp)` } as CSSProperties}>
      <h2 id="t-giostra" className="solo-voce">Sito web o landing page</h2>
      <span id="google" className="giostra-arrivo" />
      <div className="giostra-palco">
        <h3 className="giostra-parola"><span data-g="uno">Sito web</span></h3><h3 className="giostra-parola seconda"><span data-g="due">Landing page</span></h3>
        <p className="giostra-nota" data-g="t1">Tante pagine. Racconta tutto di te.</p><p className="giostra-nota" data-g="t2">Una pagina sola. Un solo obiettivo.</p>
        {pagine.map(([t, k]) => <div key={t} className={`carta ${k}`} aria-hidden="true"><b>{t}</b><i /><i /><i /><i /><div className="carta-ombra" /></div>)}
        <Via comandi={via} />
        <button type="button" className="giostra-salta" onClick={() => via.current?.salta()}>Salta</button>
        <div className="sola" data-g="sola" aria-hidden="true"><b>La tua offerta</b><span>Scrivimi</span><div className="sola-lampo" data-g="lampo" /></div>
      </div>
    </section>
  );
}
