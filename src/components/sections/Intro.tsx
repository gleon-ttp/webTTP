"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";

const text =
  "Ogni attività ha esigenze diverse. Per questo non partiamo da soluzioni preconfezionate: analizziamo le necessità, progettiamo gli strumenti e sviluppiamo esperienze digitali costruite intorno agli obiettivi reali.";

/** Share of the scroll range over which a single word lights up. Wide = soft, overlapping wave. */
const WINDOW = 0.42;
const DIM = 0.2;

function Word({
  word,
  progress,
  start,
  still,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  still: boolean;
}) {
  // Eased curve inside the window so each word glides in instead of switching on.
  const opacity = useTransform(progress, [start, start + WINDOW * 0.5, start + WINDOW], [DIM, DIM + (1 - DIM) * 0.62, 1]);
  return (
    <motion.span style={still ? undefined : { opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

export function Intro() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  // Phones deliver scroll positions in uneven steps; a light spring interpolates every frame.
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4, restDelta: 0.0005 });
  const words = text.split(" ");
  const span = 1 - WINDOW;

  return (
    <section aria-labelledby="intro-title" className="wrap py-28 md:py-44">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <Reveal>
            <h2 id="intro-title" className="max-w-[16ch] text-ink-2">
              Su misura, <br className="hidden md:block" />
              dal primo giorno.
            </h2>
          </Reveal>
        </div>
        <p
          ref={ref}
          className="display text-[clamp(1.75rem,3.9vw,3.6rem)] !leading-[1.08] !tracking-[-0.03em] [font-stretch:104%] md:col-span-9"
        >
          {/* Same markup on server and client; reduced motion just keeps every word lit. */}
          {words.map((w, i) => (
            <Word
              key={i}
              word={w}
              still={!!reduce}
              progress={progress}
              start={(i / Math.max(words.length - 1, 1)) * span}
            />
          ))}
        </p>
      </div>
    </section>
  );
}
