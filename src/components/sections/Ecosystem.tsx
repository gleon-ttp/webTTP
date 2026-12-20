"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";
import { MaskLines, Reveal } from "@/components/ui/Reveal";

type NodeId = "site" | "portal" | "orders" | "dashboard" | "automation" | "ai" | "db";

const nodes: Record<NodeId, { label: string; text: string }> = {
  site: { label: "Sito web", text: "La parte pubblica: presenta l'attività, raccoglie contatti e porta le persone verso gli altri servizi." },
  portal: { label: "Area clienti", text: "Uno spazio riservato dove clienti o collaboratori trovano documenti, richieste e storico." },
  orders: { label: "Ordini e prenotazioni", text: "Ordini online, appuntamenti o richieste: entrano già ordinati, senza passaggi manuali." },
  dashboard: { label: "Gestionale", text: "La dashboard interna per seguire attività, clienti e dati in un unico posto." },
  automation: { label: "Automazioni", text: "Email, notifiche, documenti e aggiornamenti che partono da soli quando succede qualcosa." },
  ai: { label: "Integrazioni AI", text: "Assistenti, classificazione di richieste e analisi di testi, dove portano un vantaggio reale." },
  db: { label: "Database", text: "Il punto in cui le informazioni restano coerenti e disponibili per tutti gli strumenti." },
};

const layers: { name: string; ids: NodeId[] }[] = [
  { name: "Chi usa", ids: ["site", "portal", "orders"] },
  { name: "Chi lavora", ids: ["automation", "dashboard", "ai"] },
  { name: "Dati", ids: ["db"] },
];

const edges: [NodeId, NodeId][] = [
  ["site", "portal"],
  ["portal", "orders"],
  ["site", "dashboard"],
  ["portal", "dashboard"],
  ["orders", "dashboard"],
  ["automation", "dashboard"],
  ["dashboard", "ai"],
  ["automation", "db"],
  ["dashboard", "db"],
  ["ai", "db"],
];

const scenarios: { id: string; label: string; ids: NodeId[] }[] = [
  { id: "all", label: "Tutto collegato", ids: ["site", "portal", "orders", "dashboard", "automation", "ai", "db"] },
  { id: "orders", label: "Ordini online", ids: ["site", "orders", "dashboard", "automation", "db"] },
  { id: "clients", label: "Clienti e appuntamenti", ids: ["site", "portal", "orders", "dashboard", "db"] },
  { id: "internal", label: "Processi interni", ids: ["dashboard", "automation", "ai", "db"] },
];

type Line = { key: string; d: string; on: boolean };

export function Ecosystem() {
  const [scenario, setScenario] = useState(scenarios[0]);
  const [focus, setFocus] = useState<NodeId>("dashboard");
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const boardRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Partial<Record<NodeId, HTMLElement | null>>>({});
  const reduce = useReducedMotion();

  const isOn = useCallback((id: NodeId) => scenario.ids.includes(id), [scenario]);

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const b = board.getBoundingClientRect();
    setSize({ w: b.width, h: b.height });
    const box = (id: NodeId) => {
      const r = nodeRefs.current[id]!.getBoundingClientRect();
      return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    };
    setLines(
      edges.map(([a, c]) => {
        const A = box(a);
        const C = box(c);
        let d: string;
        if (Math.abs(A.y - C.y) < 4) {
          // Same row: connect facing edges.
          const [l, r] = A.x < C.x ? [A, C] : [C, A];
          const y = l.y + l.h / 2;
          d = `M${l.x + l.w} ${y} H${r.x}`;
        } else {
          const [t, u] = A.y < C.y ? [A, C] : [C, A];
          const x1 = t.x + t.w / 2;
          const y1 = t.y + t.h;
          const x2 = u.x + u.w / 2;
          const y2 = u.y;
          const my = (y1 + y2) / 2;
          d = `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
        }
        return { key: `${a}-${c}`, d, on: isOn(a) && isOn(c) };
      }),
    );
  }, [isOn]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (boardRef.current) ro.observe(boardRef.current);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <section aria-labelledby="ecosistema-title" className="relative overflow-hidden border-t border-line bg-surface">
      <div className="wrap grid gap-12 py-24 md:grid-cols-12 md:py-36">
        <div className="md:col-span-4">
          <h2 id="ecosistema-title" className="display text-[clamp(2.2rem,4.2vw,3.9rem)]">
            <MaskLines lines={["Strumenti", "che parlano", "tra loro."]} />
          </h2>
          <Reveal delay={0.1} className="mt-8 max-w-[40ch] leading-relaxed text-ink-2">
            <p>
              Sito, gestionale, ordini, automazioni e AI possono diventare un unico sistema: i dati entrano una volta
              sola e arrivano dove servono. Ogni progetto usa solo i componenti di cui ha bisogno.
            </p>
          </Reveal>

          <Reveal delay={0.15} className="mt-10">
            <fieldset>
              <legend className="mb-3 text-sm text-ink-3">Esempi di configurazione</legend>
              <div className="flex flex-wrap gap-2">
                {scenarios.map((s) => (
                  <label
                    key={s.id}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                      scenario.id === s.id ? "border-ink bg-ink text-bg" : "border-line-2 text-ink-2 hover:border-ink-3 hover:text-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="scenario"
                      value={s.id}
                      checked={scenario.id === s.id}
                      onChange={() => setScenario(s)}
                      className="sr-only"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </Reveal>

          <div className="mt-10 min-h-[7.5rem] border-t border-line pt-6" aria-live="polite">
            <p className="font-semibold">{nodes[focus].label}</p>
            <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-ink-2">{nodes[focus].text}</p>
            {!isOn(focus) && <p className="mt-2 text-sm text-ink-3">Non incluso in questo esempio.</p>}
          </div>
        </div>

        <Reveal className="md:col-span-7 md:col-start-6" y={40}>
          <div ref={boardRef} className="relative">
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
            >
              {lines.map((l) => (
                <g key={l.key}>
                  <path d={l.d} fill="none" stroke="var(--color-line-2)" strokeWidth="1" opacity={l.on ? 0.9 : 0.35} />
                  {l.on && (
                    <path
                      d={l.d}
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeWidth="1.5"
                      className={reduce ? "" : "flow"}
                    />
                  )}
                </g>
              ))}
            </svg>

            <div className="relative flex flex-col gap-14 md:gap-20">
              {layers.map((layer) => (
                <div key={layer.name}>
                  <p className="mb-3 text-xs text-ink-3">{layer.name}</p>
                  <ul
                    className={`grid gap-3 sm:gap-6 ${
                      layer.ids.length === 1 ? "grid-cols-1 sm:mx-auto sm:w-1/3" : "grid-cols-3"
                    }`}
                  >
                    {layer.ids.map((id) => {
                      const on = isOn(id);
                      return (
                        <li key={id}>
                          <motion.button
                            type="button"
                            ref={(el) => {
                              nodeRefs.current[id] = el;
                            }}
                            onMouseEnter={() => setFocus(id)}
                            onFocus={() => setFocus(id)}
                            onClick={() => setFocus(id)}
                            aria-pressed={focus === id}
                            animate={{ opacity: on ? 1 : 0.4 }}
                            transition={{ duration: 0.5 }}
                            className={`relative flex min-h-[4.75rem] w-full flex-col justify-between rounded-md border bg-bg px-3 py-3 text-left text-[0.8rem] font-semibold leading-tight transition-colors duration-300 sm:min-h-[5.5rem] sm:px-4 sm:text-[0.95rem] ${
                              on ? "border-line-2" : "border-line border-dashed"
                            } ${focus === id ? "!border-accent" : "hover:border-ink-3"}`}
                          >
                            <span
                              aria-hidden
                              className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${on ? "bg-accent" : "bg-line-2"}`}
                            />
                            <span className="mt-3">{nodes[id].label}</span>
                          </motion.button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
