import { TTPMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { MaskLines, Reveal } from "@/components/ui/Reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-line">
      {/* The mark, cropped and oversized, as architecture rather than ornament. */}
      <TTPMark
        accent={false}
        className="pointer-events-none absolute -right-[18vw] top-1/2 -z-10 h-[150%] w-auto -translate-y-1/2 text-surface md:-right-[6vw] md:h-[170%]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "linear-gradient(90deg, var(--color-bg) 30%, rgba(11,13,18,0.6) 70%, rgba(11,13,18,0.2))" }}
      />
      <div className="wrap py-28 md:py-44">
        <h2 id="cta-title" className="display max-w-[16ch] text-[clamp(2.6rem,6.6vw,6rem)]">
          <MaskLines lines={["Hai un'idea?", <span key="2" className="text-ink-2">Diamo forma al</span>, <span key="3" className="text-ink-2">prossimo progetto.</span>]} />
        </h2>
        <Reveal delay={0.2} className="mt-10 flex flex-col gap-8 md:flex-row md:items-center md:gap-14">
          <p className="max-w-[40ch] text-lg leading-relaxed text-ink-2">
            Raccontaci cosa vorresti realizzare. Troviamo insieme la soluzione digitale più adatta alle tue esigenze.
          </p>
          <ButtonLink href="#contatti" className="shrink-0 self-start md:self-auto">
            Parliamo del tuo progetto
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
