"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { MaskLines } from "@/components/ui/Reveal";

const steps = [
  {
    word: "Ascolto",
    title: "Capire prima di costruire.",
    text: "Partiamo dalla tua attività: obiettivi, abitudini di lavoro, problemi da risolvere. Una conversazione diretta vale più di qualsiasi modello predefinito.",
    points: ["Obiettivi e priorità", "Processi attuali", "Vincoli e budget"],
  },
  {
    word: "Progettazione",
    title: "La soluzione più adatta, non la più complicata.",
    text: "Definiamo struttura, esperienza e tecnologie. Scegliamo cosa serve adesso e cosa può aspettare, così il progetto resta chiaro e sostenibile.",
    points: ["Architettura e funzionalità", "Esperienza utente", "Piano di sviluppo"],
  },
  {
    word: "Sviluppo",
    title: "Costruito con cura, verificato a ogni passo.",
    text: "Sviluppiamo con attenzione al dettaglio, alle prestazioni e all'affidabilità. Condividiamo i progressi durante il lavoro, non solo alla fine.",
    points: ["Rilasci progressivi", "Test e controlli", "Prestazioni e accessibilità"],
  },
  {
    word: "Evoluzione",
    title: "Uno strumento che cresce con te.",
    text: "Dopo il lancio la soluzione continua a migliorare: nuove funzioni, integrazioni e automazioni quando l'attività ne ha bisogno.",
    points: ["Manutenzione", "Nuove funzionalità", "Integrazioni future"],
  },
];

export function Approach() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.6", "end 0.6"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="approccio" aria-labelledby="approccio-title" className="relative border-t border-line">
      <div className="wrap pb-10 pt-24 md:pt-36">
        <h2 id="approccio-title" className="display max-w-[18ch] text-[clamp(2.2rem,4.6vw,4.2rem)]">
          <MaskLines lines={["Quattro fasi,", "nessuna scorciatoia."]} />
        </h2>
      </div>

      <div className="wrap grid gap-10 pb-24 md:grid-cols-12 md:pb-40">
        {/* Sticky typographic index: the active phase lights up. */}
        <div className="hidden md:col-span-6 md:block">
          <div className="sticky top-[calc(var(--header-h)+8vh)]">
            <ul aria-hidden className="space-y-1">
              {steps.map((s, i) => (
                <li
                  key={s.word}
                  className={`display flex items-baseline gap-5 text-[clamp(2.6rem,5.2vw,5.4rem)] transition-colors duration-700 ease-[var(--ease-out-expo)] ${
                    i === active ? "text-ink" : i < active ? "text-ink-3/60" : "text-line-2"
                  }`}
                >
                  <span className={`tabular text-sm font-normal tracking-normal transition-colors duration-700 ${i === active ? "text-accent-soft" : ""}`}>
                    0{i + 1}
                  </span>
                  {s.word}
                </li>
              ))}
            </ul>
            <div className="mt-10 h-px w-full max-w-md bg-line">
              <motion.div className="h-full origin-left bg-accent" style={{ scaleX: reduce ? scrollYProgress : progress }} />
            </div>
          </div>
        </div>

        <ol ref={listRef} className="md:col-span-5 md:col-start-8">
          {steps.map((s, i) => (
            <li
              key={s.word}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              className="relative border-t border-line py-12 md:flex md:min-h-[58vh] md:flex-col md:justify-center md:border-t-0 md:py-0"
            >
              <p className="tabular text-sm text-accent-soft">
                0{i + 1}
                <span className="display ml-3 text-[2.4rem] text-ink md:hidden">{s.word}</span>
                <span className="sr-only md:not-sr-only md:ml-3 md:text-ink-3">{s.word}</span>
              </p>
              <h3 className="mt-5 max-w-[22ch] text-2xl font-semibold leading-snug tracking-[-0.01em] md:text-[1.75rem]">
                {s.title}
              </h3>
              <p className="mt-4 max-w-[46ch] leading-relaxed text-ink-2">{s.text}</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-3">
                {s.points.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span aria-hidden className="h-px w-3 bg-ink-3" />
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
