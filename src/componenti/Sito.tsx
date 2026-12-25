import type { CSSProperties } from "react";
import { base } from "@/contenuti";

export const siti = {
  casa: { titolo: ["Il tuo sito,", "eccolo qui"], tasto: "Contattaci" },
  dolce: { titolo: ["Con i tuoi", "colori"], tasto: "Scrivici" },
  barbiere: { titolo: ["Con le tue", "foto"], tasto: "Chiamaci" },
} as const;
const menu = ["Chi siamo", "Cosa facciamo", "Contatti"];
export type Stile = keyof typeof siti;

/** Un sito d'esempio, tutto disegnato in base allo spazio che ha: largo diventa da computer, stretto diventa da telefono. */
export function Sito({ stile }: { stile: Stile }) {
  const s = siti[stile];
  return (
    <div className={`sito ${stile}`} style={{ "--l": `url(${base}/siti/${stile}_l.webp)`, "--v": `url(${base}/siti/${stile}_v.webp)` } as CSSProperties}>
      <div className="sito-foto" />
      <div className="sito-testa"><b>Il tuo nome</b><span>{menu.map((m) => <i key={m}>{m}</i>)}</span></div>
      <div className="sito-corpo"><div className="sito-titolo">{s.titolo.map((t) => <span key={t}>{t}</span>)}</div><a className="sito-tasto" href="#contatti" tabIndex={-1} data-scelta="Sito web">{s.tasto}</a></div>
    </div>
  );
}
