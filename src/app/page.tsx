import { Film } from "@/componenti/Apertura";
import { Contatti, Scrivimi } from "@/componenti/Contatti";
import { Piede, Testata } from "@/componenti/Cornice";
import { Frasi } from "@/componenti/Frasi";
import { Fulmine } from "@/componenti/Fulmine";
import { Giostra } from "@/componenti/Giostra";
import { Oggetto } from "@/componenti/Oggetto";
import { Regia } from "@/componenti/Regia";
import { Scritta } from "@/componenti/Scritta";
import { base, contatti, domande, sito } from "@/contenuti";

const dati = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "ProfessionalService", "@id": `${sito.indirizzo}/#ttp`, name: sito.nome, slogan: sito.motto, url: sito.indirizzo, description: sito.descrizione, ...(contatti.telefono ? { telephone: contatti.telefono } : {}), ...(contatti.email ? { email: contatti.email } : {}) },
    { "@type": "WebSite", url: sito.indirizzo, name: sito.nome, inLanguage: "it" },
    { "@type": "FAQPage", mainEntity: domande.filter((q) => !q.r.includes("[")).map((q) => ({ "@type": "Question", name: q.d, acceptedAnswer: { "@type": "Answer", text: q.r } })) },
  ],
};

export default function Pagina() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati) }} />
      <Film />
      <Fulmine />
      <Regia />
      <Testata />
      <main id="contenuto">
        <section className="apertura">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/film/fine-telefono.webp`} />
            <img src={`${base}/film/fine-pc.webp`} alt="La scritta TTP, enorme, accesa di notte in una piazza bagnata" width={1920} height={1080} fetchPriority="high" />
          </picture>
          <Scritta />
          <div className="apertura-testo">
            <h1>Siti web e landing page per farti trovare su Google</h1>
            <a className="bottone" href="#contatti">Raccontami la tua attività</a>
          </div>
        </section>

        <Frasi />

        <Giostra />

        <section className="contatti" id="contatti" aria-labelledby="t-contatti">
          <div className="contatti-testo"><h2 id="t-contatti">Tocca a te</h2><p>Dimmi cosa fai. Al resto penso io.</p><Contatti />
            <div className="domande">{domande.map((q) => <details key={q.d}><summary>{q.d}</summary><p>{q.r}</p></details>)}</div>
          </div>
          <Oggetto />
        </section>
      </main>
      <Scrivimi />
      <Piede />
    </>
  );
}
