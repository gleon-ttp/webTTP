"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { base } from "@/contenuti";
import { scena } from "./scena";
import { Sito } from "./Sito";
import { coppia, posto, Via, type Comandi } from "./Via";
import { dolce, mix, tratto, useScorri } from "./scorri";

const pagine = [["Il tuo nome", "foto"], ["Chi siamo", "chiara"], ["Cosa facciamo", "foto due"], ["I lavori", "griglia"], ["Domande", "righe"], ["Dove siamo", "foto tre"], ["Contatti", "terra"]] as const;
/** Da qui in poi la scena è completa e va da sola. */
const FINE = 0.8;
const esce = (x: number) => 1 - (1 - x) ** 3;

/** Un sito sono tante pagine: girano attorno alla parola, davanti e dietro. Poi si fondono in una sola, la landing page. Alla fine le due si affiancano: portano tutte e due dallo stesso cliente. */
export function Giostra() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ carte: HTMLElement[]; q: Record<string, HTMLElement>; zone: { c: number; h: number }[]; chiave: string } | null>(null), via = useRef<Comandi>(null), armato = useRef(false), letto = useRef(0), disegnato = useRef(0), auto = useRef(0), orario = useRef(0);
  useEffect(() => {
    // chi tocca una voce del menu va dove ha chiesto, senza essere fermato dal viaggio
    let t = 0 as unknown as ReturnType<typeof setTimeout>; const clic = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.("a[href*='#']"); if (!a) return; via.current?.libera(); scena.corre = true; scena.salto = !a.getAttribute("href")!.endsWith("#google"); clearTimeout(t); let y = -1; const fermo = () => { if (scrollY === y) scena.salto = scena.corre = false; else { y = scrollY; t = setTimeout(fermo, 300); } }; t = setTimeout(fermo, 300); };
    document.addEventListener("click", clic, true); return () => { document.removeEventListener("click", clic, true); clearTimeout(t); };
  }, []);
  const dipingi = useCallback((p: number, W: number) => {
    const el = sez.current; if (!el) return; disegnato.current = p;
    pezzi.current ??= { carte: [...el.querySelectorAll<HTMLElement>(".carta")], q: Object.fromEntries([...el.querySelectorAll<HTMLElement>("[data-g]")].map((e) => [e.dataset.g, e])), zone: [], chiave: "" };
    const z = pezzi.current, { carte, q } = z, palco = q.s1.parentElement!, H = palco.clientHeight, tel = W / H < 0.8, n = carte.length;
    // ogni scena ha il suo spazio: tra la fine delle scritte e la riga del pulsante. Lì dentro non si copre niente, su qualsiasi schermo
    const chiave = `${W}x${H}x${q.s1.offsetHeight}`; if (z.chiave !== chiave) { z.chiave = chiave; z.zone = [q.s1, q.s2, q.s3].map((e, i) => { const su = e.offsetTop + e.offsetHeight + (tel ? 18 : 24), giu = H - (i === 1 ? (tel ? 18 : 24) : tel ? 104 : 92); /* la landing page ha il suo pulsante: può arrivare fino in fondo */ return { c: (su + giu) / 2 - H / 2, h: giu - su }; }); }
    const [z1, z2, z3] = z.zone, w0 = carte[0].offsetWidth, h0 = carte[0].offsetHeight, wS = q.sola.offsetWidth, hS = q.sola.offsetHeight;
    // da fermo il carosello gira piano; quando si scende accelera, le pagine entrano in fila una sull'altra, il mazzo si volta e dall'altra parte c'è la landing page
    const ora = performance.now(); if (p < 0.47) auto.current += Math.min(0.05, (ora - orario.current) / 1000) * 0.3; orario.current = ora;
    const T = tratto(p, 0.24, 0.59), entra = esce(tratto(p, -0.15, 0.2)), slancio = tratto(T, 0, 0.52), rot = Math.min(p, 0.24) * 5 + auto.current + slancio * slancio * 4.2, R = W * (tel ? 0.31 : 0.345), P = W * (tel ? 1.05 : 1.25);
    const davanti = P / (P - R * 0.8), dietro = P / (P + R * 0.8), alta = h0 * (davanti + dietro) * 0.5, f = Math.min(1, z1.h / (alta * 1.3)), sale = Math.max(0, (z1.h - alta * f) / 2 - 8), giu = h0 * f * (davanti - dietro) * 0.25, zs = Math.min(1, z2.h / hS), mazzo = Math.min(1.5, (hS * zs * 0.8) / h0, (wS * zs * 0.8) / w0);
    const via1 = tratto(T, 0.53, 0.65), volta = via1 ** 2, apre = esce(tratto(T, 0.65, 0.86)), stretto = dolce(tratto(T, 0.42, 0.53)), prof = `perspective(${tel ? 1100 : 1900}px)`;
    carte.forEach((e, i) => {
      const k = dolce(tratto(T, 0.03 + i * 0.03, 0.32 + i * 0.03)), a = (i / n) * 6.2832 + rot, sx = Math.sin(a), cz = Math.cos(a), s = mix((P / (P - cz * R * 0.8)) * f, mazzo, k), y = mix(z1.c - giu + cz * sale, z2.c, k) - Math.sin(Math.PI * k) * H * 0.03 + (1 - entra) * H * (0.9 + i * 0.12);
      e.style.transform = `translate3d(${sx * R * (1 - k)}px,${y}px,0) ${prof} rotateY(${sx * -34 * (1 - k) + volta * 90}deg) rotateZ(${sx * 5 * (1 - k) + k * (1 - stretto) * (i - 3) * 2.6}deg) scale(${s * (1 + volta * 0.06)})`;
      const zi = String(k > 0.5 ? 31 + i : Math.round(20 + cz * 9)); if (e.style.zIndex !== zi) e.style.zIndex = zi; e.style.visibility = via1 >= 1 || (stretto >= 1 && i < n - 1) ? "hidden" : "visible"; (e.lastElementChild as HTMLElement).style.opacity = String(mix(0.55 * (1 - tratto(cz, -1, 0.4)), 0, k));
    });
    q.uno.style.transform = `translate3d(0,${-dolce(tratto(T, 0.5, 0.68)) * 125}%,0)`; q.due.style.transform = `translate3d(0,${(1 - esce(tratto(T, 0.6, 0.86))) * 130 - dolce(tratto(p, 0.61, 0.69)) * 260}%,0)`; q.tre.style.transform = `translate3d(0,${(1 - esce(tratto(p, 0.67, 0.79))) * 130}%,0)`;
    q.t1.style.opacity = String(tratto(p, 0.08, 0.2) * (1 - tratto(T, 0.36, 0.5))); q.t2.style.opacity = String(tratto(T, 0.8, 1) * (1 - tratto(p, 0.6, 0.65))); q.t3.style.opacity = String(tratto(p, 0.73, 0.8));
    const c = via1 >= 1, due = dolce(tratto(p, 0.61, 0.79)), k = coppia(W, wS), zc = Math.min(k.z, z3.h / hS), dx = k.dx - (wS * (k.z - zc)) / 2, y = mix(z2.c, z3.c, due); posto.y = z3.c; posto.z = zc; posto.dx = dx;
    q.s3.style.opacity = ""; q.sola.style.opacity = "1"; q.sola.style.transform = `translate3d(${dx * due}px,${y}px,0) ${prof} rotateY(${(1 - apre) * -90}deg) scale(${mix(mix(0.85, 1, apre) * zs, zc, due)})`;
    q.sito.style.visibility = due > 0 ? "visible" : "hidden"; q.sola.style.visibility = c ? "visible" : "hidden"; q.sito.style.opacity = "1"; q.tasto.style.opacity = String(tratto(T, 0.78, 0.95) * (1 - tratto(due, 0, 0.25))); q.tasto.style.visibility = due > 0.25 ? "hidden" : "inherit"; q.sito.style.transform = `translate3d(${mix(-W * 0.95, -dx, due)}px,${y}px,0) scale(${zc})`; q.lampo.style.opacity = q.lampo2.style.opacity = "0";
  }, []);
  const disegna = useCallback((vera: number, W: number) => {
    const v = via.current;
    // chi torna su vede il negozio sfumare nelle due pagine
    if (scena.su && scena.y !== null && vera >= 0.74 && v?.attivo()) { const k = tratto(vera, 0.8, 0.97); v.sfuma(k); dipingi(Math.min(FINE, vera), W); const { q } = pezzi.current!; q.s3.style.opacity = q.sola.style.opacity = q.sito.style.opacity = String((1 - k) ** 2); return; }
    // sotto 0.8 si scorre; da lì il viaggio va da solo con la pagina ferma, e in coda resta poco margine
    if (vera < 0.78) { armato.current = true; if (vera < 0.74) v?.torna(); } else if (scena.salto) { if (vera >= 1) { armato.current = false; v?.lascia(); } } else if ((vera > 0.8 && vera < 1) || (vera >= 1 && armato.current)) { const sopra = armato.current; armato.current = false;
      // chi scende di corsa vede comunque tutto il passaggio, fino alle due pagine affiancate; poi c'è il tempo di leggere
      let q = Math.min(FINE, disegnato.current); const passo = Math.max(0.3, (FINE - q) / 1.2); v?.vai(sopra, letto.current ? (performance.now() - letto.current) / 1000 : 0, (dt) => { if (q >= FINE) return true; q = Math.min(FINE, q + dt * passo); dipingi(q, W); return q >= FINE; }); } else if (vera >= 1) v?.lascia();
    if (v?.attivo()) return; if (vera < 0.74) letto.current = 0; else letto.current ||= performance.now(); dipingi(Math.min(FINE, vera), W); return vera < 0.47;
  }, [dipingi]);
  useScorri(sez, disegna);
  return (
    <section className="giostra" ref={sez} aria-labelledby="t-giostra" style={{ "--casa": `url(${base}/siti/casa_l.webp)`, "--sola": `url(${base}/siti/barbiere_l.webp)` } as CSSProperties}>
      <h2 id="t-giostra" className="solo-voce">Sito web o landing page</h2>
      <span id="google" className="giostra-arrivo" />
      <div className="giostra-palco">
        <div className="giostra-scritta" data-g="s1"><h3 className="giostra-parola"><span data-g="uno">Sito web</span></h3><p className="giostra-nota" data-g="t1">Tante pagine. Racconta tutto di te.</p></div>
        <div className="giostra-scritta seconda" data-g="s2"><h3 className="giostra-parola"><span data-g="due">Landing page</span></h3><p className="giostra-nota" data-g="t2">Una pagina sola. Un solo obiettivo.</p></div>
        <div className="giostra-scritta terza" data-g="s3" aria-hidden="true"><p className="giostra-parola"><span data-g="tre"><span>Sito web </span><span>o landing page</span></span></p><p className="giostra-nota" data-g="t3">Il traguardo è lo stesso.</p></div>
        {pagine.map(([t, k]) => <div key={t} className={`carta ${k}`} aria-hidden="true"><b>{t}</b><i /><i /><i /><i /><div className="carta-ombra" /></div>)}
        <Via comandi={via} />
        <button type="button" className="giostra-salta" onClick={() => via.current?.salta()}>Salta</button>
        <div className="sola sitino" data-g="sito" aria-hidden="true"><Sito stile="casa" /><div className="sola-lampo" data-g="lampo2" /></div>
        <div className="sola" data-g="sola" aria-hidden="true"><b>La tua offerta</b><a href="#contatti" tabIndex={-1} data-scelta="Landing page" data-g="tasto">Scrivimi</a><div className="sola-lampo" data-g="lampo" /></div>
      </div>
    </section>
  );
}
