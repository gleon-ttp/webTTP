"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";

const text =
  "Ogni attività ha esigenze diverse. Per questo non partiamo da soluzioni preconfezionate: analizziamo le necessità, progettiamo gli strumenti e sviluppiamo esperienze digitali costruite intorno agli obiettivi reali.";

function Word({
  word,
  progress,
  range,
  still,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={still ? undefined : { opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

export function Intro() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");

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
              progress={scrollYProgress}
              range={[i / words.length, Math.min((i + 3) / words.length, 1)]}
            />
          ))}
        </p>
      </div>
    </section>
  );
}
