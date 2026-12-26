"use client";

import { useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { scena } from "./scena";

type Visore = { show: (id: string) => void; home: () => void; state: { zoom: number }; paused: boolean };
declare global { interface Window { ttpOggetto?: (c: HTMLCanvasElement, pronto: () => void, errore: (e: unknown) => void) => Visore } }

/** Il logo in metallo da girare. Di base è una foto, che non pesa niente: il 3D si accende quando ci si va sopra, disegna solo mentre lo si muove e poi si riaddormenta. */
export function Oggetto() {
  const c = useRef<HTMLCanvasElement>(null), [pronto, setPronto] = useState(false);
  useEffect(() => {
    const el = c.current; if (!el) return; let v: Visore | undefined, sonno = 0 as unknown as ReturnType<typeof setTimeout>, giu = false;
    const sveglia = () => { if (!v) return; v.paused = false; clearTimeout(sonno); sonno = setTimeout(() => { if (giu) sveglia(); else if (v) v.paused = true; }, 2500); };
    const apri = () => { try { v = window.ttpOggetto?.(el, () => { setPronto(true); sveglia(); }, () => setPronto(false)); v?.show("ttp"); if (v) v.state.zoom = 0.94; /* girandolo in ogni verso ci sta sempre intero */ } catch { setPronto(false); } };
    const lontano = new IntersectionObserver((voci) => { if (!voci[voci.length - 1].isIntersecting) return; lontano.disconnect(); for (const n of ["js/main.js", "js/viewer.js", "vendor/three.js", "vendor/loaders.js"]) { const l = document.createElement("link"); l.rel = "prefetch"; l.as = "script"; l.href = `${base}/oggetto/${n}`; document.head.append(l); } }, { rootMargin: "150% 0px" });
    // con il mouse aspetta che ci si vada sopra; con il dito si prepara quando il logo è in vista. Sempre e solo a pagina ferma
    const dito = matchMedia("(pointer: coarse)").matches; let voluto = false, y = -1, fermo = 0;
    const oss = new IntersectionObserver((voci) => { if (dito) voluto = voci[voci.length - 1].intersectionRatio > 0.6; }, { threshold: [0, 0.6, 0.7] });
    const accendi = () => { oss.disconnect(); if (window.ttpOggetto) return apri(); addEventListener("ttp-oggetto", apri, { once: true }); const s = document.createElement("script"); s.type = "module"; s.src = `${base}/oggetto/js/main.js`; document.head.append(s); };
    const giro = setInterval(() => { fermo = voluto && scena.y === null && scrollY === y ? fermo + 1 : 0; y = scrollY; if (fermo >= 2) { clearInterval(giro); accendi(); } }, 100);
    const entra = () => { voluto = true; sveglia(); }, esce = () => { if (!dito) voluto = false; }, tocca = () => { giu = true; entra(); }, lascia = () => { giu = false; }, scorre = () => { if (v && !giu) v.paused = true; };
    el.addEventListener("pointermove", entra); el.addEventListener("pointerdown", tocca); el.addEventListener("pointerleave", esce); addEventListener("pointerup", lascia); addEventListener("pointercancel", lascia); addEventListener("scroll", scorre, { passive: true });
    lontano.observe(el); oss.observe(el); return () => { clearInterval(giro); clearTimeout(sonno); lontano.disconnect(); oss.disconnect(); removeEventListener("ttp-oggetto", apri); el.removeEventListener("pointermove", entra); el.removeEventListener("pointerdown", tocca); el.removeEventListener("pointerleave", esce); removeEventListener("pointerup", lascia); removeEventListener("pointercancel", lascia); removeEventListener("scroll", scorre); };
  }, []);
  return (
    <div className={pronto ? "oggetto pronto" : "oggetto"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${base}/oggetto/logo.webp`} alt="" width={1200} height={1200} loading="lazy" decoding="async" /><canvas ref={c} aria-label="Logo TTP in metallo, si gira trascinandolo" role="img" />
      <p>Trascinalo per girarlo</p>
    </div>
  );
}
