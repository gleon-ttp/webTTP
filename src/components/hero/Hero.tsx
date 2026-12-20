"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { TTPMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import type { MarkScene } from "./mark-scene";

const ease = [0.16, 1, 0.3, 1] as const;

const lines = [
  { text: "Le idee", tone: "text-ink" },
  { text: "prendono forma.", tone: "text-ink" },
  { text: "Il digitale", tone: "text-ink-2" },
  { text: "fa il resto.", tone: "text-ink-2" },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!stage || !section) return;

    let scene: MarkScene | null = null;
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    const onPointer = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      scene?.setPointer(x, y);
    };
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      scene?.setScroll(-rect.top / Math.max(rect.height, 1));
    };
    const ro = new ResizeObserver(() => scene?.resize());
    // On phones, pause the 3D once it is mostly off-screen so scrolling the next section stays at full frame rate.
    const minVisible = lowPower ? 0.5 : 0;
    const io = new IntersectionObserver(
      ([entry]) => scene?.setActive(entry.isIntersecting && entry.intersectionRatio >= minVisible),
      { threshold: [0, 0.5] },
    );

    // Load three.js after first paint so it never blocks the headline.
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 600 });
      else setTimeout(cb, 120);
    };

    idle(async () => {
      const { createMarkScene } = await import("./mark-scene");
      if (cancelled) return;
      scene = createMarkScene(stage, { reducedMotion, lowPower, onReady: () => setReady(true) });
      if (!scene) return; // WebGL unavailable: the SVG mark stays.
      ro.observe(stage);
      io.observe(stage);
      onScroll();
    });

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      io.disconnect();
      scene?.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-h)]"
    >
      {/* Light falloff behind the object: one soft source, not a blob. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 72% 42%, rgba(54,120,255,0.13), transparent 70%), radial-gradient(40% 40% at 80% 90%, rgba(54,120,255,0.06), transparent 70%)",
        }}
      />
      {/* Construction grid: the 48-unit module the mark is drawn on. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] [mask-image:radial-gradient(70%_70%_at_70%_45%,black,transparent)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--color-line) 1px, transparent 1px), linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />

      <div className="wrap relative flex flex-1 flex-col">
        {/* 3D stage */}
        <div
          className="pointer-events-none relative mx-auto mt-4 aspect-square w-[min(78vw,26rem)] md:absolute md:right-[calc(var(--gutter)-4vw)] md:top-1/2 md:mt-0 md:w-[min(54vw,52rem)] md:-translate-y-[54%]"
        >
          <div ref={stageRef} className="absolute inset-0" />
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: ready ? 0 : 1, scale: 1 }}
            transition={{ duration: ready ? 0.6 : 1.2, ease }}
            className="absolute inset-[22%] text-surface-2"
          >
            <TTPMark className="h-full w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
          </motion.div>
        </div>

        <div className="relative z-10 mt-auto pb-10 pt-6 md:pb-16 md:pt-24">
          <h1 id="hero-title" className="display text-[clamp(2.7rem,7.4vw,6rem)]">
            {lines.map((l, i) => (
              <span key={l.text} className="line-mask">
                <motion.span
                  className={`block ${l.tone}`}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.09, ease }}
                >
                  {l.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7, ease }}
            className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:gap-16"
          >
            <p className="max-w-[34ch] text-[1.075rem] leading-relaxed text-ink-2 md:text-lg">
              Progettiamo siti web, applicativi e soluzioni intelligenti per trasformare le esigenze delle aziende in
              strumenti concreti.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="#contatti" variant="primary">
                Parliamo del tuo progetto
              </ButtonLink>
              <ButtonLink href="#servizi" variant="ghost">
                Scopri cosa facciamo
              </ButtonLink>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.1 }}
        className="wrap relative z-10"
      >
        <div className="flex items-center justify-between gap-6 border-t border-line py-5 text-sm text-ink-3">
          <p>
            <span className="text-ink">TTP</span> <span aria-hidden>—</span> <span className="text-ink-2">Trust the</span>{" "}
            <span className="text-accent-soft">Process.</span>
          </p>
          <p className="hidden md:block">Studio indipendente di sviluppo digitale</p>
        </div>
      </motion.div>
    </section>
  );
}
