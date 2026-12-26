import { useEffect, type RefObject } from "react";
import { scena } from "./Fulmine";

/* La pagina si ferma finché almeno una scena lo chiede */
const chi = new Set<string>(), no = (e: Event) => { if (e.cancelable) e.preventDefault(); };
const TASTI = [" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp"], tasti = (e: KeyboardEvent) => { if ([...TASTI, "Home", "End"].includes(e.key) && !(e.key === " " && (e.target as HTMLElement).tagName === "BUTTON")) e.preventDefault(); };
export function blocca(nome: string, si: boolean) {
  const prima = chi.size; if (si) chi.add(nome); else chi.delete(nome); if (!prima === !chi.size) return;
  document.documentElement.style.overflow = chi.size && matchMedia("(pointer: coarse)").matches ? "hidden" : "";
  if (chi.size) { addEventListener("wheel", no, { passive: false }); addEventListener("touchmove", no, { passive: false }); addEventListener("keydown", tasti); } else { removeEventListener("wheel", no); removeEventListener("touchmove", no); removeEventListener("keydown", tasti); }
}

/** velocita: quanta scena al massimo si vede in un secondo. fermate: punti che chi scende non può saltare, con il tempo per leggerli. */
export type Regia = { nome: string; velocita: number; fermate: readonly (readonly [punto: number, secondi: number])[] };

/** Avanzamento 0-1 di una sezione alta mentre il suo contenuto resta fermo a schermo. Ammorbidito: niente scatti con la rotella. */
export function useScorri(ref: RefObject<HTMLElement | null>, disegna: (p: number, W: number, H: number) => void, regia: Regia) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let p = -1, prima = 0, giro = 0, vicino = false, ultimaY = scrollY, gesto = -1e9, sosta: { punto: number; resta: number; da: number } | null = null;
    const lungo = () => el.offsetHeight - innerHeight, cima = () => el.getBoundingClientRect().top + scrollY;
    const meta = () => Math.min(1.1, Math.max(-0.2, (scrollY - cima()) / lungo())), libero = () => scena.salto || scena.corre;
    const lascia = () => { if (sosta) { sosta = null; blocca(regia.nome, false); } };
    const passo = (t: number) => {
      const m = meta(), dt = Math.min(0.05, (t - prima) / 1000 || 0.016); prima = t;
      const d = (m - p) * (1 - Math.exp(-dt * 7.5)); p = p < -0.5 ? m : p + (libero() ? d : Math.max(-2 * regia.velocita * dt, Math.min(regia.velocita * dt, d)));
      if (Math.abs(m - p) < 0.00004) p = m;
      if (sosta) { if (Math.abs(Math.min(1.1, sosta.punto) - p) < 0.012) sosta.resta -= dt; if (sosta.resta <= 0 || t - sosta.da > 4500 || libero()) lascia(); }
      disegna(p, el.clientWidth, innerHeight);
      giro = vicino && (sosta || p !== m) ? requestAnimationFrame(passo) : 0;
    };
    const sveglia = () => { if (vicino && !giro) { prima = performance.now(); giro = requestAnimationFrame(passo); } };
    // chi scende di slancio trova ogni scena: la pagina aspetta che sia arrivata e che si sia potuta leggere
    const scorre = () => {
      const y = scrollY, su = ultimaY; ultimaY = y;
      if (sosta) { const f = cima() + sosta.punto * lungo(); if (Math.abs(y - f) > 1) scrollTo({ top: f, behavior: "instant" }); ultimaY = f; }
      else if (y > su && !libero() && performance.now() - gesto < 6000) {
        const a = cima(), l = lungo(), f = regia.fermate.find(([q]) => su < a + q * l - 1 && y >= a + q * l - 1);
        if (f) { sosta = { punto: f[0], resta: f[1], da: performance.now() }; blocca(regia.nome, true); ultimaY = a + f[0] * l; scrollTo({ top: ultimaY, behavior: "instant" }); vicino = true; }
      }
      sveglia();
    };
    const mano = () => { gesto = performance.now(); }, tasto = (e: KeyboardEvent) => { gesto = TASTI.includes(e.key) ? performance.now() : -1e9; };
    const oss = new IntersectionObserver((voci) => { const e = voci[voci.length - 1]; vicino = e.isIntersecting || !!sosta; if (vicino) return sveglia(); cancelAnimationFrame(giro); giro = 0; p = meta(); disegna(p, el.clientWidth, innerHeight); }, { rootMargin: "30% 0px" });
    oss.observe(el); addEventListener("scroll", scorre, { passive: true }); addEventListener("resize", sveglia); document.fonts?.ready.then(sveglia);
    addEventListener("wheel", mano, { passive: true }); addEventListener("touchstart", mano, { passive: true }); addEventListener("touchend", mano, { passive: true }); addEventListener("keydown", tasto);
    return () => { lascia(); oss.disconnect(); cancelAnimationFrame(giro); removeEventListener("scroll", scorre); removeEventListener("resize", sveglia); removeEventListener("wheel", mano); removeEventListener("touchstart", mano); removeEventListener("touchend", mano); removeEventListener("keydown", tasto); };
  }, [ref, disegna, regia]);
}

export const tratto = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const dolce = (x: number) => x * x * (3 - 2 * x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
