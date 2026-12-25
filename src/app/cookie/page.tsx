import type { Metadata } from "next";
import { Piede, TestataSemplice } from "@/componenti/Cornice";

export const metadata: Metadata = { title: "Cookie", description: "Quali cookie usa il sito TTP.", alternates: { canonical: "/cookie/" } };

export default function Cookie() {
  return (
    <>
      <TestataSemplice />
      <main id="contenuto" className="legale">
        <h1>Cookie</h1>
        <p>Questo sito non usa cookie di profilazione e non carica strumenti di altre aziende. Per questo non vedi un banner.</p>
        <p>Il browser ricorda solo che hai già visto il film iniziale, così non riparte a ogni pagina. L&apos;informazione si cancella quando chiudi la scheda.</p>
        <p>Se in futuro aggiungo strumenti di misura che usano cookie, questa pagina cambia e ti viene chiesto il consenso prima.</p>
      </main>
      <Piede />
    </>
  );
}
