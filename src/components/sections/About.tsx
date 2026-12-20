import { MARK_P, MARK_T1, MARK_T2, MARK_VIEWBOX } from "@/lib/mark";
import { MaskLines, Reveal } from "@/components/ui/Reveal";

const letters = [
  { path: MARK_T1, word: "Technology", text: "La tecnologia è il mezzo, mai il fine. La scegliamo perché risolve un problema, non perché è di moda." },
  { path: MARK_T2, word: "Tailored", text: "Ogni soluzione nasce dalle esigenze di chi la userà. Niente pacchetti identici per attività diverse." },
  { path: MARK_P, word: "Progress", text: "Strumenti pensati per crescere: si migliorano e si ampliano insieme all'attività." },
];

const principles = [
  { t: "Cura del dettaglio", d: "Dall'interfaccia al codice, ogni parte viene progettata e controllata." },
  { t: "Sviluppo su misura", d: "Partiamo dalle tue esigenze, non da un modello da adattare." },
  { t: "Soluzioni pratiche", d: "Problemi concreti, risposte semplici da usare ogni giorno." },
  { t: "Tecnologia con uno scopo", d: "Ogni funzione esiste perché porta un vantaggio misurabile al lavoro." },
  { t: "Collaborazione diretta", d: "Parli con chi progetta e sviluppa. Tempi e decisioni restano chiari." },
];

function LetterGlyph({ path, index }: { path: string; index: number }) {
  return (
    <svg viewBox={MARK_VIEWBOX} aria-hidden className="h-16 w-16 md:h-20 md:w-20">
      {[MARK_T1, MARK_T2, MARK_P].map((d, i) => (
        <path
          key={i}
          d={d}
          fill={d === path ? (index === 2 ? "var(--color-accent)" : "var(--color-ink)") : "var(--color-line)"}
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

      {/* The three letters of the mark, read as three commitments. */}
      <div className="wrap">
        <ol className="grid border-t border-line md:grid-cols-3">
          {letters.map((l, i) => (
            <Reveal
              as="li"
              key={l.word}
              delay={i * 0.08}
              className="border-b border-line py-10 md:border-b-0 md:border-l md:px-8 md:py-14 md:first:border-l-0 md:first:pl-0"
            >
              <LetterGlyph path={l.path} index={i} />
              <p className="display mt-8 text-[clamp(1.9rem,2.8vw,2.6rem)]">
                <span className={i === 2 ? "text-accent-soft" : ""}>{l.word[0]}</span>
                {l.word.slice(1)}.
              </p>
              <p className="mt-4 max-w-[34ch] leading-relaxed text-ink-2">{l.text}</p>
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
