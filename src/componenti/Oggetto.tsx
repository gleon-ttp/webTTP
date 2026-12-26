"use client";

import { useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { Marchio } from "./Marchio";
import { scena } from "./scena";

type Visore = { show: (id: string) => void; home: () => void; state: { zoom: number }; paused: boolean };
declare global { interface Window { ttpOggetto?: (c: HTMLCanvasElement, pronto: () => void, errore: (e: unknown) => void) => Visore } }

/** Il logo in metallo da girare col dito. Si carica solo quando ci si avvicina; se il 3D non va resta il logo disegnato. */
export function Oggetto() {
  const c = useRef<HTMLCanvasElement>(null), [pronto, setPronto] = useState(false);
  useEffect(() => {
    const el = c.current; if (!el) return; let v: Visore | undefined;
    const apri = () => { try { v = window.ttpOggetto?.(el, () => setPronto(true), () => setPronto(false)); v?.show("ttp"); if (v) v.state.zoom = 0.94; /* girandolo in ogni verso ci sta sempre intero */ } catch { setPronto(false); } };
    // i file arrivano con calma quando ci si avvicina, ma il 3D si accende solo quando la pagina è ferma: accenderlo in corsa la farebbe andare a scatti
    let vicino = false, y = -1, fermo = 0;
    const lontano = new IntersectionObserver((voci) => { if (!voci[voci.length - 1].isIntersecting) return; lontano.disconnect(); for (const n of ["js/main.js", "js/viewer.js", "vendor/three.js", "vendor/loaders.js"]) { const l = document.createElement("link"); l.rel = "prefetch"; l.as = "script"; l.href = `${base}/oggetto/${n}`; document.head.append(l); } }, { rootMargin: "300% 0px" });
    const oss = new IntersectionObserver((voci) => { vicino = voci[voci.length - 1].isIntersecting; }, { rootMargin: "300px 0px" });
    const accendi = () => { oss.disconnect(); if (window.ttpOggetto) return apri(); addEventListener("ttp-oggetto", apri, { once: true }); const s = document.createElement("script"); s.type = "module"; s.src = `${base}/oggetto/js/main.js`; document.head.append(s); };
    const giro = setInterval(() => { fermo = vicino && scena.y === null && scrollY === y ? fermo + 1 : 0; y = scrollY; if (fermo >= 3) { clearInterval(giro); accendi(); } }, 120);
    const pausa = () => { if (v) v.paused = scena.y !== null; }; addEventListener("ttp-regia", pausa);
    lontano.observe(el); oss.observe(el); return () => { clearInterval(giro); lontano.disconnect(); oss.disconnect(); removeEventListener("ttp-oggetto", apri); removeEventListener("ttp-regia", pausa); };
  }, []);
  return (
    <div className={pronto ? "oggetto pronto" : "oggetto"}>
      <Marchio /><canvas ref={c} aria-label="Logo TTP in metallo, si gira trascinandolo" role="img" />
      {pronto && <p>Giralo con il dito</p>}
    </div>
  );
}
