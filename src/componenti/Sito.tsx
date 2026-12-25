import type { CSSProperties } from "react";
import { base } from "@/contenuti";

export const siti = {
  casa: { nome: "Rovere", titolo: ["Casa,", "fatta a mano"], tasto: "Prenota una visita", menu: ["Mobili", "Cucine", "Bottega"] },
  dolce: { nome: "Granata", titolo: ["Spremuta", "adesso"], tasto: "Ordina", menu: ["Succhi", "Frutta", "Dove"] },
  barbiere: { nome: "Barberia Nove", titolo: ["Siediti", "comodo"], tasto: "Prenota", menu: ["Taglio", "Barba", "Orari"] },
} as const;
export type Stile = keyof typeof siti;

/** Un sito d'esempio, tutto disegnato in base allo spazio che ha: largo diventa da computer, stretto diventa da telefono. */
export function Sito({ stile }: { stile: Stile }) {
  const s = siti[stile];
  return (
    <div className={`sito ${stile}`} style={{ "--l": `url(${base}/siti/${stile}_l.webp)`, "--v": `url(${base}/siti/${stile}_v.webp)` } as CSSProperties}>
      <div className="sito-foto" />
      <div className="sito-testa"><b>{s.nome}</b><span>{s.menu.map((m) => <i key={m}>{m}</i>)}</span></div>
      <div className="sito-corpo"><div className="sito-titolo">{s.titolo.map((t) => <span key={t}>{t}</span>)}</div><div className="sito-tasto">{s.tasto}</div></div>
    </div>
  );
}
