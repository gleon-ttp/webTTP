import { Film } from "@/componenti/Apertura";
import { Contatti } from "@/componenti/Contatti";
import { Piede, Testata } from "@/componenti/Cornice";
import { Filo } from "@/componenti/Filo";
import { Oggetto } from "@/componenti/Oggetto";
import { Prova } from "@/componenti/Prova";
import { TuoSito } from "@/componenti/TuoSito";
import { base, contatti, domande, sito } from "@/contenuti";

const fasi = [
  ["Ti ascolto", "Mi racconti cosa fai, per chi, e quali lavori vuoi ricevere più spesso."],
  ["Guardo cosa cercano", "Controllo con quali parole le persone cercano il tuo servizio e chi trovano oggi."],
  ["Scrivo e disegno", "Testi e aspetto nascono insieme. Vedi una bozza e la cambiamo finché ti riconosci."],
  ["Costruisco", "Pagine leggere, comode dal telefono, che si aprono in fretta anche con poca linea."],
  ["Pubblico e misuro", "Il sito va online quando dici tu. Poi si guardano i numeri e si corregge."],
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
      <Testata />
      <main id="contenuto">
        <section className="apertura">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/film/fine-telefono.webp`} />
            <img src={`${base}/film/fine-pc.webp`} alt="La scritta TTP, enorme, accesa di notte in una piazza bagnata" width={2560} height={1440} fetchPriority="high" />
          </picture>
          <div className="apertura-testo">
            <h1>Siti web e landing page per farti trovare su Google</h1>
            <div>
              <p>Li progetto, li scrivo e li costruisco io, partendo da quello che i tuoi clienti stanno già cercando.</p>
              <a className="bottone" href="#contatti">Raccontami la tua attività</a>
            </div>
          </div>
        </section>

        <TuoSito />
        <Prova />

        <section className="bivio" aria-labelledby="t-bivio">
          <Filo pc="78,-2 74,12 88,24 #b-titolo@1.04,0.55 #b-sito@0.62,-0.5; #b-titolo@1.04,0.55 90,52 #b-landing@0.86,-0.45" telefono="88,-1 95,16 90,30 #b-sito@0.72,-0.35; 90,30 97,48 96,60 #b-landing@0.9,-0.35" />
          <h2 id="t-bivio"><span id="b-titolo">Il sito racconta tutto. La landing page fa una cosa sola.</span></h2>
          <div className="bivio-due">
            <div><h3 id="b-sito"><span>Sito web</span></h3><p>Chi sei, cosa fai, dove ti trovano e quando. Una pagina per ogni servizio, così ogni servizio può comparire quando qualcuno lo cerca.</p></div>
            <div><h3 id="b-landing"><span>Landing page</span></h3><p>Una pagina per una sola offerta: un servizio, una promozione, un evento. Un messaggio e un pulsante, senza altre strade.</p></div>
          </div>
        </section>

        <section className="google" id="google" aria-labelledby="t-google">
          <Filo seme={77} pc="90,-3 80,14 #g-tuo@1.16,-1.7 #g-tuo@1.09,-0.4 #g-tuo@1.0,0.5" telefono="96,-1 97,20 97,38 #g-tuo@0.97,0.2" />
          <h2 id="t-google">Google mostra chi gli spiega bene cosa fa</h2>
          <div className="google-due">
            <figure className="ricerca">
              <div className="ricerca-barra">parrucchiere aperto il lunedì verona</div>
              <div className="ricerca-altro"><i /><i /><i /></div>
              <div className="ricerca-tuo" id="g-tuo"><span>Salone Mirella, Verona</span><b>Aperti anche il lunedì: taglio e colore</b><p>Il lunedì lavoriamo dalle 9 alle 18, su appuntamento. Prezzi, indirizzo e come prenotare.</p></div>
              <div className="ricerca-altro"><i /><i /><i /></div>
              <figcaption>Ricerca di esempio, attività inventata</figcaption>
            </figure>
            <div className="google-perche">
              <p>Chi cerca così sa già cosa vuole. Se nessuna tua pagina parla del lunedì, Google non può saperlo.</p>
              <p>Per questo parto dalle domande dei clienti e preparo una pagina che risponde a ognuna, con parole normali.</p>
              <ul>
                <li>Un titolo chiaro per ogni servizio</li>
                <li>La zona dove lavori, scritta dove serve</li>
                <li>Pagine che si aprono in fretta dal telefono</li>
                <li>Orari e contatti che Google sa leggere</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="misura" aria-labelledby="t-misura">
          <h2 id="t-misura">Tre numeri per capire se funziona</h2>
          <ol>
            <li><b>Quante volte compari</b><p>In quali ricerche Google mostra il tuo sito, e in che posizione.</p></li>
            <li><b>Quanti entrano</b><p>Quante persone aprono il sito, e da quale pagina.</p></li>
            <li><b>Quanti ti chiamano</b><p>Quanti toccano il telefono, WhatsApp o l&apos;email.</p></li>
          </ol>
        </section>

        <section className="metodo" id="metodo" aria-labelledby="t-metodo">
          <Filo seme={123} pc="62,-2 46,7 #m-0@-0.06,0.5 #m-1@-0.06,0.5 #m-2@-0.06,0.5 #m-3@-0.06,0.5 #m-4@-0.06,0.5" telefono="#m-0@-0.24,-0.42 #m-0@-0.09,0.2 #m-1@-0.09,0.2 #m-2@-0.09,0.2 #m-3@-0.09,0.2 #m-4@-0.09,0.2" />
          <div className="metodo-titolo"><h2 id="t-metodo">Trust the process</h2><p>Fidati del percorso. Sono cinque passi, e in ognuno sai a che punto siamo.</p></div>
          <ol>{fasi.map(([t, d], i) => <li key={t} id={`m-${i}`}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </section>

        <section className="domande" aria-labelledby="t-domande">
          <h2 id="t-domande">Prima di scrivermi</h2>
          <div>{domande.map((q) => <details key={q.d}><summary>{q.d}</summary><p>{q.r}</p></details>)}</div>
        </section>

        <section className="contatti" id="contatti" aria-labelledby="t-contatti">
          <Filo seme={311} pc="60,-3 72,10 66,20 74,34" telefono="80,-1 94,6 74,13" />
          <Oggetto />
          <div className="contatti-testo">
            <h2 id="t-contatti">Raccontami la tua attività</h2>
            <p>Bastano due righe: cosa fai, dove lavori, cosa vorresti che i clienti trovassero.</p>
            <Contatti />
          </div>
        </section>
      </main>
      <Piede />
    </>
  );
}
