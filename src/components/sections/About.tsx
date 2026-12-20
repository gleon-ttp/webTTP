import { MARK_P, MARK_T1, MARK_T2, MARK_VIEWBOX } from "@/lib/mark";
import { MaskLines, Reveal } from "@/components/ui/Reveal";

/** TTP = Trust the Process. Each part lights up its piece of the mark. */
const parts = [
  {
    paths: [MARK_T1],
    lead: "Trust",
    rest: ".",
    text: "La fiducia viene prima del codice: un rapporto diretto, scelte spiegate con chiarezza e nessuna promessa che non possiamo mantenere.",
  },
  {
    paths: [MARK_T2, MARK_P],
    lead: "the Process",
    rest: ".",
    text: "Un metodo preciso, dall'ascolto all'evoluzione. Seguirlo con costanza è ciò che trasforma un'idea in uno strumento che funziona davvero.",
  },
];

const principles = [
  { t: "Cura del dettaglio", d: "Dall'interfaccia al codice, ogni parte viene progettata e controllata." },
  { t: "Sviluppo su misura", d: "Partiamo dalle tue esigenze, non da un modello da adattare." },
  { t: "Soluzioni pratiche", d: "Problemi concreti, risposte semplici da usare ogni giorno." },
  { t: "Tecnologia con uno scopo", d: "Ogni funzione esiste perché porta un vantaggio misurabile al lavoro." },
  { t: "Collaborazione diretta", d: "Parli con chi progetta e sviluppa. Tempi e decisioni restano chiari." },
];

function PartGlyph({ paths }: { paths: string[] }) {
  return (
    <svg viewBox={MARK_VIEWBOX} aria-hidden className="h-16 w-16 md:h-20 md:w-20">
      {[MARK_T1, MARK_T2, MARK_P].map((d) => (
        <path
          key={d}
          d={d}
          fill={paths.includes(d) ? (d === MARK_P ? "var(--color-accent)" : "var(--color-ink)") : "var(--color-line)"}
        />
      ))}
    </svg>
  );
}

export function About() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="relative border-t border-line">
      <div className="wrap grid gap-12 pb-20 pt-24 md:grid-cols-12 md:pb-28 md:pt-36">
        <h2 id="studio-title" className="display text-[clamp(2.2rem,4.6vw,4.2rem)] md:col-span-7">
          <MaskLines lines={["Un progetto", "indipendente,", <span key="3" className="text-ink-2">costruito sul dettaglio.</span>]} />
        </h2>
        <div className="space-y-5 text-lg leading-relaxed text-ink-2 md:col-span-4 md:col-start-9 md:pt-3">
          <Reveal>
            <p>
              TTP è un progetto indipendente di sviluppo digitale. Unisce progettazione, sviluppo e attenzione al
              lato pratico del lavoro di tutti i giorni.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <p>
              Ogni progetto segue un rapporto diretto: meno passaggi, decisioni più rapide e una soluzione che
              conosciamo in ogni sua parte.
            </p>
          </Reveal>
        </div>
      </div>

      {/* The name is the method: TTP = Trust the Process. */}
      <div className="wrap">
        <div className="grid gap-6 border-t border-line pt-10 md:grid-cols-12 md:pt-14">
          <Reveal className="md:col-span-5">
            <p className="text-ink-3">Il nome è il metodo</p>
            <p className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">
              <span className="text-ink">T</span>
              <span className="text-ink-2">rust </span>
              <span className="text-ink">t</span>
              <span className="text-ink-2">he </span>
              <span className="text-accent-soft">P</span>
              <span className="text-ink-2">rocess.</span>
            </p>
          </Reveal>
          <Reveal delay={0.08} className="max-w-[46ch] text-lg leading-relaxed text-ink-2 md:col-span-6 md:col-start-7 md:pt-9">
            <p>
              TTP significa <span className="text-ink">Trust the Process</span>: fidati del processo. I risultati
              migliori non arrivano da scorciatoie, ma da un percorso chiaro fatto insieme, un passo alla volta.
            </p>
          </Reveal>
        </div>
        <ol className="mt-12 grid border-t border-line md:grid-cols-2">
          {parts.map((part, i) => (
            <Reveal
              as="li"
              key={part.lead}
              delay={i * 0.08}
              className="border-b border-line py-10 md:border-b-0 md:border-l md:px-10 md:py-14 md:first:border-l-0 md:first:pl-0"
            >
              <PartGlyph paths={part.paths} />
              <p className="display mt-8 text-[clamp(1.9rem,2.8vw,2.6rem)]">
                <span className={i === 1 ? "text-accent-soft" : ""}>{part.lead}</span>
                {part.rest}
              </p>
              <p className="mt-4 max-w-[42ch] leading-relaxed text-ink-2">{part.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>

      <div className="wrap pb-24 pt-8 md:pb-36 md:pt-16">
        <dl className="grid border-t border-line md:grid-cols-12">
          {principles.map((p, i) => (
            <Reveal
              key={p.t}
              delay={i * 0.05}
              className="grid gap-2 border-b border-line py-6 md:col-span-12 md:grid-cols-12 md:items-baseline md:py-7"
            >
              <dt className="text-xl font-semibold tracking-[-0.01em] md:col-span-5 md:text-2xl">{p.t}</dt>
              <dd className="text-ink-2 md:col-span-6 md:col-start-7">{p.d}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
