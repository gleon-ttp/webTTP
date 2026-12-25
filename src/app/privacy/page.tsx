import type { Metadata } from "next";
import { Piede, TestataSemplice } from "@/componenti/Cornice";
import { contatti, DA_CONFERMARE } from "@/contenuti";

export const metadata: Metadata = { title: "Privacy", description: "Come vengono trattati i dati di chi visita il sito TTP.", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <>
      <TestataSemplice />
      <main id="contenuto" className="legale">
        <h1>Privacy</h1>
        <h2>Chi tratta i dati</h2>
        <p>{contatti.nome || `Nome e indirizzo del titolare ${DA_CONFERMARE}`}. Per qualsiasi richiesta: {contatti.email || `email ${DA_CONFERMARE}`}.</p>
        <h2>Quali dati raccoglie questo sito</h2>
        <p>Il modulo dei contatti non invia dati a un server: prepara il messaggio e lo apre nel tuo WhatsApp o nella tua posta, e sei tu a mandarlo. Se scrivi con WhatsApp, email o telefono, ricevo quello che decidi di mandarmi e lo uso per risponderti.</p>
        <h2>Chi ospita il sito</h2>
        <p>Il fornitore di hosting può registrare dati tecnici come indirizzo IP e orario della visita. Fornitore: {DA_CONFERMARE}.</p>
        <h2>Per quanto tempo e con quali diritti</h2>
        <p>Tempi di conservazione: {DA_CONFERMARE}. Puoi chiedere di vedere, correggere o cancellare i tuoi dati, e puoi rivolgerti al Garante per la protezione dei dati personali.</p>
        <p>Testo da far controllare prima della pubblicazione.</p>
      </main>
      <Piede />
    </>
  );
}
