"use client";

import { useState } from "react";

const mestieri = {
  falegname: { voce: "Falegnameria", nome: "Falegnameria Rovere", titolo: "Mobili pensati per casa tua", sotto: "Cucine, scale e porte, dal disegno al montaggio.", servizi: ["Cucine", "Scale", "Porte"], tasto: "Chiedi un preventivo", offerta: "La tua cucina su misura, a partire dal disegno" },
  parrucchiere: { voce: "Parrucchiere", nome: "Salone Mirella", titolo: "Il taglio giusto, spiegato prima", sotto: "Taglio, colore e trattamenti, su appuntamento.", servizi: ["Taglio", "Colore", "Trattamenti"], tasto: "Prenota", offerta: "Prenota la tua prima consulenza colore" },
  pizzeria: { voce: "Pizzeria", nome: "Pizzeria Al Forno", titolo: "Stasera la pizza la facciamo noi", sotto: "Al tavolo o da portare via, fino a tardi.", servizi: ["Menu", "Asporto", "Dove siamo"], tasto: "Ordina", offerta: "Il venerdì ordini in anticipo e salti la fila" },
  studio: { voce: "Studio professionale", nome: "Studio Bassani", titolo: "Le tue pratiche in ordine, senza rincorse", sotto: "Consulenza per privati e piccole imprese.", servizi: ["Privati", "Imprese", "Scadenze"], tasto: "Fissa un incontro", offerta: "Apri la tua attività sapendo cosa ti aspetta" },
} as const;
const caratteri = { deciso: "Deciso", caldo: "Caldo", essenziale: "Essenziale" } as const;
const colori = { bosco: "Bosco", mattone: "Mattone", mare: "Mare", notte: "Notte" } as const;
type M = keyof typeof mestieri; type F = keyof typeof caratteri; type C = keyof typeof colori; type T = "sito" | "landing";

function Scelta<K extends string>({ titolo, nome, voci, valore, cambia }: { titolo: string; nome: string; voci: Record<K, string>; valore: K; cambia: (k: K) => void }) {
  return (
    <fieldset className="scelta">
      <legend>{titolo}</legend>
      {(Object.keys(voci) as K[]).map((k) => (
        <label key={k} data-colore={nome === "colore" ? k : undefined}>
          <input type="radio" name={nome} checked={valore === k} onChange={() => cambia(k)} /><span>{voci[k]}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Prova() {
  const [nome, setNome] = useState(""), [m, setM] = useState<M>("falegname"), [f, setF] = useState<F>("deciso"), [c, setC] = useState<C>("bosco"), [t, setT] = useState<T>("sito");
  const d = mestieri[m], insegna = nome.trim() || d.nome;
  const manda = () => window.dispatchEvent(new CustomEvent("ttp-prova", { detail: { nome: nome.trim(), mestiere: d.voce, tipo: t === "sito" ? "un sito web" : "una landing page", stile: `${caratteri[f].toLowerCase()}, colore ${colori[c].toLowerCase()}` } }));

  return (
    <section className="prova" aria-labelledby="t-prova">
      <div className="prova-testo">
        <h2 id="t-prova">Provalo con il tuo nome</h2>
        <p>Questa è una bozza finta, per giocare. Il tuo sito vero nasce da zero: forma, colori, parole e pagine le decidiamo insieme.</p>
        <div className="comandi">
          <label className="campo"><span>Come si chiama la tua attività</span><input type="text" value={nome} maxLength={28} autoComplete="organization" placeholder={d.nome} onChange={(e) => setNome(e.target.value)} /></label>
          <label className="campo"><span>Cosa fai</span>
            <select value={m} onChange={(e) => setM(e.target.value as M)}>{(Object.keys(mestieri) as M[]).map((k) => <option key={k} value={k}>{mestieri[k].voce}</option>)}</select>
          </label>
          <Scelta titolo="Cosa ti serve" nome="tipo" voci={{ sito: "Sito web", landing: "Landing page" }} valore={t} cambia={setT} />
          <Scelta titolo="Carattere" nome="carattere" voci={caratteri} valore={f} cambia={setF} />
          <Scelta titolo="Colore" nome="colore" voci={colori} valore={c} cambia={setC} />
        </div>
        <a className="bottone" href="#contatti" onClick={manda}>Parliamo di questo</a>
      </div>
      <div className="finto" data-f={f} data-c={c} data-t={t} role="img" aria-label={`Esempio di ${t === "sito" ? "sito web" : "landing page"} per ${insegna}, stile ${caratteri[f]}, colore ${colori[c]}`}>
        <div className="finto-dentro" key={`${f}${t}${m}`} aria-hidden="true">
          <div className="finto-testa"><b>{insegna}</b>{t === "sito" && <span>{d.servizi.map((s) => <i key={s}>{s}</i>)}</span>}</div>
          <div className="finto-corpo">
            <div className="finto-forma"><span>{insegna.slice(0, 1)}</span></div>
            <div className="finto-titolo">{t === "sito" ? d.titolo : d.offerta}</div>
            <div className="finto-sotto">{d.sotto}</div>
            <div className="finto-tasto">{d.tasto}</div>
          </div>
          {t === "sito" && <div className="finto-voci">{d.servizi.map((s) => <div key={s}>{s}</div>)}</div>}
        </div>
      </div>
    </section>
  );
}
