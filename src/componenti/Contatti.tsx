"use client";

import { useEffect, useRef, useState } from "react";
import { contatti, DA_CONFERMARE } from "@/contenuti";

const scelte = ["Sito web", "Landing page", "Un consiglio"] as const;
type Scelta = (typeof scelte)[number];
const num = (s: string) => s.replace(/[^\d]/g, "");

/** Il modulo non manda niente a un server: prepara il messaggio e lo apre in WhatsApp o nella posta, pronto da inviare. */
export function Contatti() {
  const [cosa, setCosa] = useState<Scelta>("Sito web"), [nome, setNome] = useState(""), [testo, setTesto] = useState(""), [avviso, setAvviso] = useState(""), modulo = useRef<HTMLFormElement>(null);
  // chi arriva da un pulsante della landing page la trova già scelta
  useEffect(() => { const f = (e: MouseEvent) => { const v = (e.target as HTMLElement).closest?.<HTMLElement>("[data-scelta]")?.dataset.scelta; if (v) setCosa(v as Scelta); }; document.addEventListener("click", f); return () => document.removeEventListener("click", f); }, []);
  const manda = (come: "whatsapp" | "email") => {
    const m = `Ciao${nome.trim() ? `, sono ${nome.trim()}` : ""}. ${cosa === "Un consiglio" ? "Vorrei un consiglio" : `Vorrei un preventivo per ${cosa === "Sito web" ? "un sito web" : "una landing page"}`}.${testo.trim() ? `\n\n${testo.trim()}` : ""}`;
    if (!contatti[come]) return setAvviso(`Il modulo funziona, manca solo ${come === "whatsapp" ? "il numero WhatsApp" : "l'indirizzo email"} a cui scrivere: ${DA_CONFERMARE}.`);
    setAvviso(""); const u = come === "whatsapp" ? `https://wa.me/${num(contatti.whatsapp)}?text=${encodeURIComponent(m)}` : `mailto:${contatti.email}?subject=${encodeURIComponent(cosa === "Un consiglio" ? "Un consiglio" : `Preventivo: ${cosa.toLowerCase()}`)}&body=${encodeURIComponent(m)}`;
    if (come === "whatsapp") window.open(u, "_blank", "noopener"); else location.href = u;
  };
  return (
    <>
      <form className="modulo" ref={modulo} onSubmit={(e) => { e.preventDefault(); manda("whatsapp"); }}>
        <fieldset><legend>Cosa ti serve?</legend><div className="modulo-scelte">{scelte.map((s) => <label key={s}><input type="radio" name="cosa" value={s} checked={cosa === s} onChange={() => setCosa(s)} /><span>{s}</span></label>)}</div></fieldset>
        <label className="modulo-campo">Il tuo nome<input type="text" name="nome" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className="modulo-campo">Raccontami la tua attività<textarea name="messaggio" rows={3} value={testo} onChange={(e) => setTesto(e.target.value)} /></label>
        <div className="modulo-invio"><button type="submit" className="bottone">Invia con WhatsApp</button><button type="button" className="modulo-email" onClick={() => manda("email")}>Invia per email</button></div>
        <p className="modulo-avviso" role="status">{avviso}</p>
      </form>
      <p className="modulo-telefono">Preferisci parlare? {contatti.telefono ? <a href={`tel:${contatti.telefono.replace(/[^\d+]/g, "")}`}>{contatti.telefono}</a> : `Telefono ${DA_CONFERMARE}`}</p>
    </>
  );
}

/** Sempre a portata di dito: compare dopo l'apertura e sparisce quando il modulo è già a schermo. */
export function Scrivimi() {
  const [vista, setVista] = useState(false);
  useEffect(() => {
    const dentro = new Set<Element>(), e = [...document.querySelectorAll(".apertura, .contatti")]; let primo = false;
    const oss = new IntersectionObserver((v) => { v.forEach((x) => (x.isIntersecting ? dentro.add(x.target) : dentro.delete(x.target))); primo = true; setVista(primo && !dentro.size); }, { rootMargin: "-25% 0px" });
    e.forEach((x) => oss.observe(x)); return () => oss.disconnect();
  }, []);
  return <a className={vista ? "bottone scrivimi vista" : "bottone scrivimi"} href="#contatti" tabIndex={vista ? 0 : -1} aria-hidden={!vista}>Chiedi un preventivo</a>;
}
