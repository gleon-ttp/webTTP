"use client";

import { useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { Marchio } from "./Marchio";

type Visore = { show: (id: string) => void; home: () => void; state: { zoom: number } };
declare global { interface Window { ttpOggetto?: (c: HTMLCanvasElement, pronto: () => void, errore: (e: unknown) => void) => Visore } }

/** Il logo in metallo da girare col dito. Si carica solo quando ci si avvicina; se il 3D non va resta il logo disegnato. */
export function Oggetto() {
  const c = useRef<HTMLCanvasElement>(null), [pronto, setPronto] = useState(false);
  useEffect(() => {
    const el = c.current; if (!el) return; let v: Visore | undefined;
    const apri = () => { try { v = window.ttpOggetto?.(el, () => setPronto(true), () => setPronto(false)); v?.show("ttp"); if (v) v.state.zoom = 0.94; /* girandolo in ogni verso ci sta sempre intero */ } catch { setPronto(false); } };
    const oss = new IntersectionObserver((voci) => { const e = voci[voci.length - 1];
      if (!e.isIntersecting) return; oss.disconnect(); if (window.ttpOggetto) return apri();
      addEventListener("ttp-oggetto", apri, { once: true }); const s = document.createElement("script"); s.type = "module"; s.src = `${base}/oggetto/js/main.js`; document.head.append(s);
    }, { rootMargin: "500px 0px" });
    oss.observe(el); return () => { oss.disconnect(); removeEventListener("ttp-oggetto", apri); };
  }, []);
  return (
    <div className={pronto ? "oggetto pronto" : "oggetto"}>
      <Marchio /><canvas ref={c} aria-label="Logo TTP in metallo, si gira trascinandolo" role="img" />
      {pronto && <p>Giralo con il dito</p>}
    </div>
  );
}
