import Link from "next/link";
import { TestataSemplice } from "@/componenti/Cornice";

export default function NonTrovata() {
  return (
    <>
      <TestataSemplice />
      <main id="contenuto" className="legale persa">
        <h1>Qui la luce è spenta</h1>
        <p>La pagina che cerchi non esiste, o ha cambiato indirizzo.</p>
        <p><Link className="bottone" href="/">Torna alla pagina iniziale</Link></p>
      </main>
    </>
  );
}
