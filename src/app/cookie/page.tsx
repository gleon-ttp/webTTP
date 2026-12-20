import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Informazioni sull'uso dei cookie sul sito TTP.",
  alternates: { canonical: "/cookie" },
};

export default function Cookie() {
  return (
    <LegalPage title="Cookie Policy">
      <section>
        <h2>Stato attuale</h2>
        <p>
          Nella versione attuale il sito non installa cookie di profilazione né strumenti di analisi di terze parti.
          [Da verificare e aggiornare se verranno aggiunti analytics, mappe, video incorporati o altri servizi esterni.]
        </p>
      </section>
      <section>
        <h2>Cookie tecnici</h2>
        <p>[Elenco degli eventuali cookie tecnici utilizzati dalla piattaforma di hosting da completare]</p>
      </section>
      <section>
        <h2>Gestione delle preferenze</h2>
        <p>[Modalità di gestione e revoca del consenso da completare]</p>
      </section>
    </LegalPage>
  );
}
