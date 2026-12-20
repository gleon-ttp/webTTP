"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

const ease = [0.16, 1, 0.3, 1] as const;
const view = { once: true, margin: "0px 0px -15% 0px" } as const;

/** 01 — Web: three frames (desktop, tablet, phone) composing one layout. */
export function WebVisual() {
  const reduce = useReducedMotion();
  const block = (delay: number) => ({
    initial: reduce ? false : ({ scaleX: 0 } as const),
    whileInView: { scaleX: 1 },
    viewport: view,
    transition: { duration: 1, delay, ease },
    style: { transformOrigin: "left" },
  });
  return (
    <svg viewBox="0 0 520 380" className="h-auto w-full" role="img" aria-label="Illustrazione: lo stesso sito su desktop, tablet e smartphone">
      <g fill="none" stroke="var(--color-line-2)" strokeWidth="1">
        <rect x="0.5" y="20.5" width="400" height="280" rx="6" fill="var(--color-bg)" />
        <line x1="0.5" y1="44.5" x2="400.5" y2="44.5" />
        <circle cx="16" cy="32.5" r="3" /><circle cx="28" cy="32.5" r="3" /><circle cx="40" cy="32.5" r="3" />
      </g>
      <motion.rect {...block(0.1)} x="28" y="72" width="210" height="22" rx="2" fill="var(--color-ink)" />
      <motion.rect {...block(0.18)} x="28" y="102" width="150" height="22" rx="2" fill="var(--color-ink)" />
      <motion.rect {...block(0.26)} x="28" y="140" width="190" height="6" rx="1" fill="var(--color-ink-3)" />
      <motion.rect {...block(0.3)} x="28" y="154" width="160" height="6" rx="1" fill="var(--color-ink-3)" />
      <motion.rect {...block(0.38)} x="28" y="182" width="92" height="26" rx="13" fill="var(--color-accent)" />
      <motion.rect {...block(0.2)} x="262" y="72" width="112" height="136" rx="3" fill="var(--color-surface-2)" />
      <motion.rect {...block(0.45)} x="28" y="236" width="104" height="44" rx="2" fill="var(--color-surface)" />
      <motion.rect {...block(0.5)} x="146" y="236" width="104" height="44" rx="2" fill="var(--color-surface)" />
      <motion.rect {...block(0.55)} x="264" y="236" width="110" height="44" rx="2" fill="var(--color-surface)" />

      <motion.g
        initial={reduce ? false : { y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={view}
        transition={{ duration: 1.2, delay: 0.35, ease }}
      >
        <rect x="330.5" y="120.5" width="150" height="210" rx="8" fill="var(--color-bg-2)" stroke="var(--color-line-2)" />
        <rect x="346" y="150" width="96" height="12" rx="2" fill="var(--color-ink)" />
        <rect x="346" y="168" width="70" height="12" rx="2" fill="var(--color-ink)" />
        <rect x="346" y="192" width="118" height="70" rx="3" fill="var(--color-surface-2)" />
        <rect x="346" y="276" width="60" height="18" rx="9" fill="var(--color-accent)" />
      </motion.g>
      <motion.g
        initial={reduce ? false : { y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={view}
        transition={{ duration: 1.2, delay: 0.5, ease }}
      >
        <rect x="440.5" y="200.5" width="76" height="150" rx="12" fill="var(--color-bg)" stroke="var(--color-ink-3)" />
        <rect x="452" y="224" width="46" height="8" rx="2" fill="var(--color-ink)" />
        <rect x="452" y="238" width="34" height="8" rx="2" fill="var(--color-ink)" />
        <rect x="452" y="256" width="52" height="40" rx="3" fill="var(--color-surface-2)" />
        <rect x="452" y="306" width="30" height="12" rx="6" fill="var(--color-accent)" />
      </motion.g>
    </svg>
  );
}

/** 02 — Software: a working table whose rows settle into place. */
export function SoftwareVisual() {
  const reduce = useReducedMotion();
  const rows = [
    { w: 120, s: "ok" },
    { w: 90, s: "wait" },
    { w: 140, s: "ok" },
    { w: 70, s: "busy" },
    { w: 110, s: "ok" },
  ];
  const tone = { ok: "var(--color-ink-3)", wait: "var(--color-ink-2)", busy: "var(--color-accent)" } as const;
  return (
    <svg viewBox="0 0 520 380" className="h-auto w-full" role="img" aria-label="Illustrazione: una piattaforma gestionale con elenco e stato delle attività">
      <rect x="0.5" y="0.5" width="519" height="379" rx="6" fill="var(--color-bg)" stroke="var(--color-line-2)" />
      <rect x="0.5" y="0.5" width="120" height="379" fill="var(--color-bg-2)" stroke="var(--color-line-2)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="20" y={34 + i * 30} width={i === 1 ? 70 : 56 + (i % 2) * 14} height="8" rx="2" fill={i === 1 ? "var(--color-ink)" : "var(--color-ink-3)"} />
      ))}
      <rect x="146" y="30" width="130" height="14" rx="2" fill="var(--color-ink)" />
      <rect x="418" y="26" width="78" height="24" rx="12" fill="var(--color-accent)" />
      <line x1="146" y1="78.5" x2="496" y2="78.5" stroke="var(--color-line-2)" />
      {rows.map((r, i) => (
        <motion.g
          key={i}
          initial={reduce ? false : { opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={view}
          transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease }}
        >
          <rect x="146" y={98 + i * 52} width="20" height="20" rx="4" fill="var(--color-surface-2)" />
          <rect x="180" y={104 + i * 52} width={r.w} height="8" rx="2" fill="var(--color-ink-2)" />
          <rect x="340" y={104 + i * 52} width="56" height="8" rx="2" fill="var(--color-line-2)" />
          <rect x="420" y={100 + i * 52} width="76" height="16" rx="8" fill="none" stroke={tone[r.s as keyof typeof tone]} />
          <circle cx="432" cy={108 + i * 52} r="3" fill={tone[r.s as keyof typeof tone]} />
          <line x1="146" y1={130.5 + i * 52} x2="496" y2={130.5 + i * 52} stroke="var(--color-line)" />
        </motion.g>
      ))}
    </svg>
  );
}

/** 03 — AI & automation: an event travels through a workflow. */
export function AutomationVisual() {
  const reduce = useReducedMotion();
  const nodes = [
    { x: 40, label: "Richiesta" },
    { x: 290, label: "Analisi AI" },
    { x: 540, label: "Gestionale" },
    { x: 790, label: "Notifica" },
  ];
  const path = "M150 90 H290 M400 90 H540 M650 90 H790";
  return (
    <svg viewBox="0 0 940 200" className="h-auto w-full" role="img" aria-label="Illustrazione: un flusso automatico da una richiesta, all'analisi AI, al gestionale, fino alla notifica">
      <path d={path} stroke="var(--color-line-2)" strokeWidth="1" fill="none" />
      <path d={path} stroke="var(--color-accent)" strokeWidth="1.5" fill="none" className={reduce ? "" : "flow"} />
      {/* Branch: the AI step writes back to the record. */}
      <path d="M345 125 V160 H595 V125" stroke="var(--color-line-2)" fill="none" strokeDasharray="3 5" />
      {!reduce && (
        <circle r="4" fill="#fff">
          <animateMotion dur="4s" repeatCount="indefinite" path="M150 90 H790" keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
        </circle>
      )}
      {nodes.map((n, i) => (
        <motion.g
          key={n.label}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={view}
          transition={{ duration: 0.9, delay: i * 0.14, ease }}
        >
          <rect
            x={n.x + 0.5}
            y="55.5"
            width="110"
            height="70"
            rx="6"
            fill={i === 1 ? "var(--color-accent)" : "var(--color-bg)"}
            stroke={i === 1 ? "var(--color-accent)" : "var(--color-line-2)"}
          />
          <text
            x={n.x + 55}
            y="95"
            textAnchor="middle"
            fontSize="14"
            fontFamily="var(--font-sans)"
            fontWeight="600"
            fill={i === 1 ? "#fff" : "var(--color-ink)"}
          >
            {n.label}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}

/** Vertical version of the workflow for narrow screens. */
export function AutomationVisualVertical() {
  const reduce = useReducedMotion();
  const labels = ["Richiesta", "Analisi AI", "Gestionale", "Notifica"];
  const path = "M120 70 V110 M120 180 V220 M120 290 V330";
  return (
    <svg viewBox="0 0 240 402" className="mx-auto h-auto w-full max-w-[17rem]" role="img" aria-label="Illustrazione: un flusso automatico da una richiesta, all'analisi AI, al gestionale, fino alla notifica">
      <path d={path} stroke="var(--color-line-2)" fill="none" />
      <path d={path} stroke="var(--color-accent)" strokeWidth="1.5" fill="none" className={reduce ? "" : "flow"} />
      {!reduce && (
        <circle r="4" fill="#fff">
          <animateMotion dur="4s" repeatCount="indefinite" path="M120 70 V330" />
        </circle>
      )}
      {labels.map((l, i) => (
        <motion.g
          key={l}
          initial={reduce ? false : { opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={view}
          transition={{ duration: 0.9, delay: i * 0.12, ease }}
        >
          <rect
            x="40.5"
            y={i * 110 + 0.5}
            width="159"
            height="70"
            rx="6"
            fill={i === 1 ? "var(--color-accent)" : "var(--color-bg)"}
            stroke={i === 1 ? "var(--color-accent)" : "var(--color-line-2)"}
          />
          <text x="120" y={i * 110 + 40} textAnchor="middle" fontSize="15" fontFamily="var(--font-sans)" fontWeight="600" fill={i === 1 ? "#fff" : "var(--color-ink)"}>
            {l}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}
