import { useEffect, type RefObject } from "react";

/** Avanzamento 0-1 di una sezione alta mentre il suo contenuto resta fermo a schermo. Ammorbidito: niente scatti con la rotella. */
export function useScorri(ref: RefObject<HTMLElement | null>, disegna: (p: number, W: number, H: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let p = -1, prima = 0, giro = 0, vicino = false;
    const meta = () => { const r = el.getBoundingClientRect(); return Math.min(1.1, Math.max(-0.2, -r.top / (r.height - innerHeight))); };
    const passo = (t: number) => {
      const m = meta(), dt = Math.min(0.05, (t - prima) / 1000 || 0.016); prima = t;
      p = p < -0.5 ? m : p + (m - p) * (1 - Math.exp(-dt * 7.5));
      if (Math.abs(m - p) < 0.00004) p = m;
      disegna(p, el.clientWidth, innerHeight);
      giro = vicino && p !== m ? requestAnimationFrame(passo) : 0;
    };
    const sveglia = () => { if (vicino && !giro) { prima = performance.now(); giro = requestAnimationFrame(passo); } };
    const oss = new IntersectionObserver((voci) => { const e = voci[voci.length - 1]; vicino = e.isIntersecting; if (vicino) return sveglia(); cancelAnimationFrame(giro); giro = 0; p = meta(); disegna(p, el.clientWidth, innerHeight); }, { rootMargin: "30% 0px" });
    const misura = () => { p = -1; sveglia(); };
    oss.observe(el); addEventListener("scroll", sveglia, { passive: true }); addEventListener("resize", misura); document.fonts?.ready.then(misura);
    return () => { oss.disconnect(); cancelAnimationFrame(giro); removeEventListener("scroll", sveglia); removeEventListener("resize", misura); };
  }, [ref, disegna]);
}

export const tratto = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const dolce = (x: number) => x * x * (3 - 2 * x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
