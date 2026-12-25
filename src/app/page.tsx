import { Film } from "@/componenti/Apertura";
import { Contatti } from "@/componenti/Contatti";
import { Piede, Testata } from "@/componenti/Cornice";
import { Frasi } from "@/componenti/Frasi";
import { Fulmine } from "@/componenti/Fulmine";
import { Oggetto } from "@/componenti/Oggetto";
import { Ricerca } from "@/componenti/Ricerca";
import { Widget } from "@/componenti/Widget";
import { base, contatti, domande, sito } from "@/contenuti";

const fasi = [
  ["Ascolto", "Cosa fai, chi vuoi raggiungere"],
  ["Cerco", "Le parole che usano i tuoi clienti"],
  ["Disegno", "Una bozza, finché ti riconosci"],
  ["Costruisco", "Veloce e comodo dal telefono"],
  ["Misuro", "Online, poi si guardano i numeri"],
] as const;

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
            <a className="bottone" href="#contatti">Raccontami la tua attività</a>
          </div>
        </section>

        <Frasi />
        <Widget />

        <section className="due" aria-labelledby="t-due" data-filo="0.94,0.01 0.9,0.36 0.17,0.56 0.17,0.98" data-filo-t="0.975,0.02 0.97,0.98">
          <h2 id="t-due" className="solo-voce">Sito web o landing page</h2>
          <div data-luce><h3>Sito web</h3><p>Racconta tutto di te.</p></div>
          <div data-luce><h3>Landing page</h3><p>Punta su una cosa sola.</p></div>
        </section>

        <section className="google" id="google" aria-labelledby="t-google" data-filo="0.2,0.01 0.47,0.2 0.5,0.52 0.485,0.8 0.44,1" data-filo-t="0.975,0.01 0.975,1">
          <div className="google-testo" data-luce><h2 id="t-google">Ti stanno già cercando</h2><p>Scrivo pagine che rispondono alle loro domande, così Google sa quando mostrarti.</p></div>
          <Ricerca />
        </section>

        <section className="metodo" id="metodo" aria-labelledby="t-metodo" data-filo="0.44,0.01 0.43,0.99" data-filo-t="0.975,0.01 0.975,0.99">
          <h2 id="t-metodo" data-luce>Trust the process</h2>
          <ol>{fasi.map(([t, d]) => <li key={t} data-luce><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </section>

        <section className="domande" aria-labelledby="t-domande" data-filo="0.43,0.01 0.4,0.6 0.5,0.99" data-filo-t="0.975,0.05 0.975,0.98">
          <h2 id="t-domande" data-luce>Domande</h2>
          <div data-luce>{domande.map((q) => <details key={q.d}><summary>{q.d}</summary><p>{q.r}</p></details>)}</div>
        </section>

        <section className="contatti" id="contatti" aria-labelledby="t-contatti" data-filo="0.55,0.02 0.72,0.14 0.77,0.3" data-filo-t="0.95,0.01 0.7,0.09">
          <Oggetto />
          <div className="contatti-testo"><h2 id="t-contatti">Tocca a te</h2><p>Dimmi cosa fai. Al resto penso io.</p><Contatti /></div>
        </section>
      </main>
      <Piede />
    </>
  );
}
