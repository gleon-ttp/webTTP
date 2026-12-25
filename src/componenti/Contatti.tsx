"use client";

import { useEffect, useState } from "react";
import { contatti, DA_CONFERMARE } from "@/contenuti";

type D = { nome: string; mestiere: string; tipo: string; stile: string };
export function Contatti() {
  const [p, setP] = useState<D | null>(null);
  useEffect(() => { const f = (e: Event) => setP((e as CustomEvent<D>).detail); addEventListener("ttp-prova", f); return () => removeEventListener("ttp-prova", f); }, []);
  const testo = p ? `Ciao, ${p.nome ? `la mia attività si chiama ${p.nome} (${p.mestiere.toLowerCase()})` : `ho un'attività: ${p.mestiere.toLowerCase()}`}. Vorrei ${p.tipo}, stile ${p.stile}.` : "Ciao, vorrei parlarti della mia attività. Mi occupo di ";
  const num = (s: string) => s.replace(/[^\d+]/g, ""), righe = [
    ["WhatsApp", contatti.whatsapp, `https://wa.me/${num(contatti.whatsapp).replace("+", "")}?text=${encodeURIComponent(testo)}`],
    ["Telefono", contatti.telefono, `tel:${num(contatti.telefono)}`],
    ["Email", contatti.email, `mailto:${contatti.email}?subject=${encodeURIComponent("Il mio sito")}&body=${encodeURIComponent(testo)}`],
  ];
  return (
    <div className="recapiti">
      {p && <p className="recapiti-prova" aria-live="polite">Il messaggio è già pronto: {testo}</p>}
      <dl>
        {righe.map(([n, v, h]) => <div key={n}><dt>{n}</dt><dd>{v ? <a href={h}>{v}</a> : DA_CONFERMARE}</dd></div>)}
        <div><dt>Dove lavoro</dt><dd>{contatti.zona || DA_CONFERMARE}</dd></div>
      </dl>
    </div>
  );
}
