import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { AutomationVisual, AutomationVisualVertical, SoftwareVisual, WebVisual } from "./ServiceVisuals";

const services = [
  {
    id: "web",
    n: "01",
    title: ["Sviluppo", "web"],
    lead: "Siti progettati per comunicare un marchio, attrarre clienti e creare esperienze digitali efficaci.",
    items: ["Siti aziendali e landing page", "E-commerce e cataloghi", "Esperienze interattive", "SEO tecnica e prestazioni"],
  },
  {
    id: "software",
    n: "02",
    title: ["Software", "su misura"],
    lead: "Applicazioni web, piattaforme gestionali e strumenti digitali sviluppati intorno ai processi e alle necessità operative di ogni attività.",
    items: ["Web app e aree riservate", "Gestionali e dashboard", "Sistemi di ordini e prenotazioni", "Database e integrazioni"],
  },
  {
    id: "ai",
    n: "03",
    title: ["AI e", "automazione"],
    lead: "Integrazioni intelligenti e flussi automatici che riducono le attività ripetitive, collegano i sistemi e rendono il lavoro più efficiente.",
    items: ["Assistenti e chatbot", "Analisi di testi e documenti", "Flussi di lavoro automatici", "Collegamento tra servizi"],
  },
];

function ItemList({ items }: { items: string[] }) {
  return (
    <ul className="mt-8 border-t border-line text-[0.95rem] text-ink-2">
      {items.map((it) => (
        <li key={it} className="flex items-center gap-3 border-b border-line py-3">
          <span aria-hidden className="h-1 w-1 bg-accent" />
          {it}
        </li>
      ))}
    </ul>
  );
}

function Heading({ n, title }: { n: string; title: string[] }) {
  return (
    <div className="flex items-start gap-5">
      <span className="tabular mt-2 text-sm text-accent-soft md:mt-4">{n}</span>
      <h3 className="display text-[clamp(2.6rem,6.4vw,6rem)]">
        <MaskLines lines={title} />
      </h3>
    </div>
  );
}

export function Services() {
  const [web, software, ai] = services;
  return (
    <section id="servizi" aria-labelledby="servizi-title" className="relative border-t border-line">
      <div className="wrap flex flex-col justify-between gap-8 pb-16 pt-24 md:flex-row md:items-end md:pb-24 md:pt-36">
        <h2 id="servizi-title" className="display text-[clamp(2.2rem,4.6vw,4.2rem)]">
          <MaskLines lines={["Tre competenze,", "un solo metodo."]} />
        </h2>
        <Reveal className="max-w-[38ch] text-ink-2 md:pb-2">
          <p>
            Lavoriamo su tre fronti che spesso si incontrano nello stesso progetto. Ognuno parte da quello che serve
            davvero alla tua attività.
          </p>
        </Reveal>
      </div>

      {/* 01 — text left, browser composition right */}
      <article id="servizio-web" className="wrap grid items-center gap-12 border-t border-line py-20 md:grid-cols-12 md:py-32">
        <div className="md:col-span-5">
          <Heading n={web.n} title={web.title} />
          <Reveal delay={0.1} className="mt-8 max-w-[44ch] text-lg leading-relaxed text-ink-2">
            <p>{web.lead}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <ItemList items={web.items} />
          </Reveal>
        </div>
        <Reveal className="md:col-span-6 md:col-start-7" y={40}>
          <WebVisual />
        </Reveal>
      </article>

      {/* 02 — inverted on a raised surface, the visual bleeds off the left edge */}
      <article id="servizio-software" className="relative overflow-hidden border-t border-line bg-surface/50 py-20 md:py-32">
        <div className="wrap grid items-center gap-12 md:grid-cols-12">
          <Reveal className="order-2 md:order-1 md:col-span-7 md:-ml-[8vw]" y={40}>
            <SoftwareVisual />
          </Reveal>
          <div className="order-1 md:order-2 md:col-span-5">
            <Heading n={software.n} title={software.title} />
            <Reveal delay={0.1} className="mt-8 max-w-[44ch] text-lg leading-relaxed text-ink-2">
              <p>{software.lead}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <ItemList items={software.items} />
            </Reveal>
          </div>
        </div>
      </article>

      {/* 03 — full-width: heading and text side by side, workflow running underneath */}
      <article id="servizio-ai" className="wrap border-t border-line py-20 md:py-32">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Heading n={ai.n} title={ai.title} />
          </div>
          <div className="md:col-span-5 md:col-start-8 md:pt-4">
            <Reveal className="text-lg leading-relaxed text-ink-2">
              <p>{ai.lead}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <ItemList items={ai.items} />
            </Reveal>
          </div>
        </div>
        <Reveal className="mt-16 md:mt-20" y={30}>
          <div className="hidden md:block">
            <AutomationVisual />
          </div>
          <div className="md:hidden">
            <AutomationVisualVertical />
          </div>
        </Reveal>
      </article>
    </section>
  );
}
