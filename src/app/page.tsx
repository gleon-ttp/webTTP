import { Film, Rivedi } from "@/componenti/Apertura";
import { Contatti } from "@/componenti/Contatti";
import { Piede, Testata } from "@/componenti/Cornice";
import { Frasi } from "@/componenti/Frasi";
import { Fulmine } from "@/componenti/Fulmine";
import { Giostra } from "@/componenti/Giostra";
import { Oggetto } from "@/componenti/Oggetto";
import { Widget } from "@/componenti/Widget";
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
      <Testata />
      <main id="contenuto">
        <section className="apertura" data-filo="0.975,0.3 0.96,1" data-filo-t="0.985,0.12 0.98,1">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/film/fine-telefono.webp`} />
            <img src={`${base}/film/fine-pc.webp`} alt="La scritta TTP, enorme, accesa di notte in una piazza bagnata" width={1920} height={1080} fetchPriority="high" />
          </picture>
          <div className="apertura-testo">
            <h1>Siti web e landing page per farti trovare su Google</h1>
            <div className="apertura-azioni"><a className="bottone" href="#contatti">Raccontami la tua attività</a><Rivedi /></div>
          </div>
        </section>

        <Frasi />
        <Widget />

        <Giostra />

        <section className="contatti" id="contatti" aria-labelledby="t-contatti" data-filo="0.52,0.02" data-filo-t="0.975,0.01 0.975,0.6">
          <div className="contatti-testo"><h2 id="t-contatti">Tocca a te</h2><p>Dimmi cosa fai. Al resto penso io.</p><Contatti />
            <div className="domande">{domande.map((q) => <details key={q.d}><summary>{q.d}</summary><p>{q.r}</p></details>)}</div>
          </div>
          <Oggetto />
        </section>
      </main>
      <Piede />
    </>
  );
}
