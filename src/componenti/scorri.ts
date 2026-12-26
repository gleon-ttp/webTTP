import { useEffect, type RefObject } from "react";
import { scena } from "./scena";

/* La pagina si ferma finché almeno una scena lo chiede */
const chi = new Map<string, boolean>(), no = (e: Event) => { if (e.cancelable) e.preventDefault(); };
export const TASTI = [" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp"], tasti = (e: KeyboardEvent) => { if ([...TASTI, "Home", "End"].includes(e.key) && !(e.key === " " && (e.target as HTMLElement).tagName === "BUTTON")) e.preventDefault(); };
export const bloccata = () => chi.size > 0;
/** forte: spegne anche lo slancio già partito sul telefono */
export function blocca(nome: string, si: boolean, forte = true) {
  const prima = chi.size; if (si) chi.set(nome, forte); else chi.delete(nome);
  if (nome === "regia") document.documentElement.classList.toggle("in-moto", si);
  document.documentElement.style.overflow = [...chi.values()].some(Boolean) && matchMedia("(pointer: coarse)").matches ? "hidden" : ""; if (!prima === !chi.size) return;
  if (chi.size) { addEventListener("wheel", no, { passive: false }); addEventListener("touchmove", no, { passive: false }); addEventListener("keydown", tasti); } else { removeEventListener("wheel", no); removeEventListener("touchmove", no); removeEventListener("keydown", tasti); }
}

/** Avanzamento 0-1 di una sezione alta mentre il suo contenuto resta fermo a schermo. Quando guida la regia segue i suoi tempi, altrimenti si ammorbidisce da solo. Se disegna restituisce true la scena continua a vivere anche da ferma. */
export function useScorri(ref: RefObject<HTMLElement | null>, disegna: (p: number, W: number, H: number) => boolean | void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let p = -1, prima = 0, giro = 0, vicino = false;
    const meta = () => Math.min(1.1, Math.max(-0.2, ((scena.y ?? scrollY) - (el.getBoundingClientRect().top + scrollY)) / (el.offsetHeight - innerHeight)));
    const passo = (t: number) => {
      const m = meta(), dt = Math.min(0.05, (t - prima) / 1000 || 0.016); prima = t;
      p = p < -0.5 || scena.y !== null ? m : p + (m - p) * (1 - Math.exp(-dt * 7.5));
      if (Math.abs(m - p) < 0.00004) p = m;
      const viva = disegna(p, el.clientWidth, innerHeight);
      giro = vicino && (viva || scena.y !== null || p !== m) ? requestAnimationFrame(passo) : 0;
    };
    const sveglia = () => { if (vicino && !giro) { prima = performance.now(); giro = requestAnimationFrame(passo); } };
    const oss = new IntersectionObserver((voci) => { vicino = voci[voci.length - 1].isIntersecting; if (vicino) return sveglia(); cancelAnimationFrame(giro); giro = 0; p = meta(); disegna(p, el.clientWidth, innerHeight); }, { rootMargin: "30% 0px" });
    oss.observe(el); addEventListener("scroll", sveglia, { passive: true }); addEventListener("resize", sveglia); addEventListener("ttp-regia", sveglia); document.fonts?.ready.then(sveglia);
    return () => { oss.disconnect(); cancelAnimationFrame(giro); removeEventListener("scroll", sveglia); removeEventListener("resize", sveglia); removeEventListener("ttp-regia", sveglia); };
  }, [ref, disegna]);
}

export const tratto = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const dolce = (x: number) => x * x * (3 - 2 * x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
