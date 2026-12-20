import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Informativa sul trattamento dei dati personali raccolti dal sito TTP.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <section>
        <h2>Titolare del trattamento</h2>
        <p>[Nome, indirizzo e contatti del titolare da inserire]</p>
      </section>
      <section>
        <h2>Dati raccolti</h2>
        <p>
          Tramite il modulo di contatto vengono raccolti nome, email, eventuale attività o azienda, tipo di progetto e
          il messaggio inviato. [Da verificare e completare.]
        </p>
      </section>
      <section>
        <h2>Finalità e base giuridica</h2>
        <p>[Finalità del trattamento, base giuridica e tempi di conservazione da definire]</p>
      </section>
      <section>
        <h2>Fornitori e destinatari</h2>
        <p>[Elenco dei servizi esterni utilizzati, ad esempio hosting e invio email, da completare]</p>
      </section>
      <section>
        <h2>Diritti dell&apos;interessato</h2>
        <p>[Modalità di esercizio dei diritti previsti dagli artt. 15–22 GDPR da completare]</p>
      </section>
    </LegalPage>
  );
}
