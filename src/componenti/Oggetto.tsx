"use client";

import { useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { scena } from "./Fulmine";
import { Marchio } from "./Marchio";

type Visore = { show: (id: string) => void; home: () => void; edges: () => [number, number][][]; glow: (k: number) => void; state: { zoom: number } };
declare global { interface Window { ttpOggetto?: (c: HTMLCanvasElement, pronto: () => void, errore: (e: unknown) => void) => Visore } }

/** Il logo in metallo da girare col dito. Si carica solo quando ci si avvicina; se il 3D non va resta il logo disegnato. */
export function Oggetto() {
  const c = useRef<HTMLCanvasElement>(null), [pronto, setPronto] = useState(false);
  useEffect(() => {
    const el = c.current; if (!el) return; let giro = 0, vicino = false, v: Visore | undefined, ok = false;
    // finché è a schermo, passa al fulmine i bordi del logo così come sono girati in questo momento
    const passo = () => {
      giro = requestAnimationFrame(passo); if (!v || !ok) return; const r = el.getBoundingClientRect(), linee = v.edges().map((l) => l.map(([x, y]) => [x + r.left, y + r.top] as [number, number])); if (!linee.length) return;
      const alto = linee[1]?.reduce((a, b) => (b[1] < a[1] ? b : a)) ?? [r.left + r.width / 2, r.top], xs = linee.flat().map((p) => p[0]); scena.bordi = { linee, colpo: alto, largo: Math.max(...xs) - Math.min(...xs) }; v.glow(scena.carica * (0.85 + 0.15 * Math.sin(performance.now() / 70)));
    };
    const vista = new IntersectionObserver((e) => { vicino = e[e.length - 1].isIntersecting; cancelAnimationFrame(giro); if (vicino) giro = requestAnimationFrame(passo); else scena.bordi = null; }); vista.observe(el);
    const apri = () => { try { v = window.ttpOggetto?.(el, () => { ok = true; setPronto(true); }, () => { ok = false; setPronto(false); }); v?.show("ttp"); if (v) v.state.zoom = 0.94; /* girandolo in ogni verso ci sta sempre intero */ } catch { setPronto(false); } };
    const oss = new IntersectionObserver((voci) => { const e = voci[voci.length - 1];
      if (!e.isIntersecting) return; oss.disconnect(); if (window.ttpOggetto) return apri();
      addEventListener("ttp-oggetto", apri, { once: true }); const s = document.createElement("script"); s.type = "module"; s.src = `${base}/oggetto/js/main.js`; document.head.append(s);
    }, { rootMargin: "500px 0px" });
    oss.observe(el); return () => { cancelAnimationFrame(giro); scena.bordi = null; vista.disconnect(); oss.disconnect(); removeEventListener("ttp-oggetto", apri); };
  }, []);
  return (
    <div className={pronto ? "oggetto pronto" : "oggetto"} data-filo="0.5,0.05" data-filo-t="0.5,0.03">
      <Marchio /><canvas ref={c} aria-label="Logo TTP in metallo, si gira trascinandolo" role="img" />
      {pronto && <p>Giralo con il dito</p>}
    </div>
  );
}
