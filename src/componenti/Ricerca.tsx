"use client";

import { useEffect, useRef, useState } from "react";

const TESTO = "barbiere aperto il lunedì";
/** Una ricerca che si scrive da sola quando arriva a schermo, poi il risultato si accende. */
export function Ricerca() {
  const box = useRef<HTMLDivElement>(null), [n, setN] = useState(TESTO.length), [pronto, setPronto] = useState(true);
  useEffect(() => {
    const el = box.current; if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0; const oss = new IntersectionObserver((v) => {
      if (!v[v.length - 1].isIntersecting) return; oss.disconnect(); let i = 0; setPronto(false);
      const batti = () => { setN(i); if (i++ < TESTO.length) t = window.setTimeout(batti, 45); else t = window.setTimeout(() => setPronto(true), 260); }; batti();
    }, { threshold: 0.45 });
    oss.observe(el); return () => { oss.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div className={pronto ? "ricerca pronto" : "ricerca"} ref={box} data-luce role="img" aria-label={`Esempio di ricerca: ${TESTO}. Primo risultato evidenziato: Barberia Nove, aperti anche il lunedì.`}>
      <div aria-hidden="true">
        <div className="ricerca-barra">{TESTO.slice(0, n)}<i /></div>
        <div className="ricerca-tuo"><span>Barberia Nove</span><b>Aperti anche il lunedì</b></div>
        <div className="ricerca-altro"><i /><i /></div><div className="ricerca-altro"><i /><i /></div>
      </div>
    </div>
  );
}
