"use client";

import { useEffect } from "react";
import { scena } from "./scena";
import { blocca, bloccata, dolce, mix, TASTI } from "./scorri";

type Tappa = { y: number; sec: number; piana?: boolean };

/** Un gesto, una scena: dalla prima schermata fino ai contatti il dito dà il via e la transizione va da sola, con i suoi tempi. Dai contatti in poi la pagina scorre normalmente. */
export function Regia() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = (s: string) => document.querySelector<HTMLElement>(s), ap = q(".apertura"), fr = q(".frasi"), gi = q(".giostra"), co = q(".contatti"); if (!ap || !fr || !gi || !co) return;
    const cima = (e: HTMLElement) => e.getBoundingClientRect().top + scrollY, punto = (e: HTMLElement, p: number) => cima(e) + p * (e.offsetHeight - innerHeight);
    // sec: durata della transizione che porta fin lì
    const tappe = (): Tappa[] => [{ y: 0, sec: 1.1 }, { y: punto(fr, 0.17), sec: 1.25 }, { y: punto(fr, 0.57), sec: 1.3 }, { y: punto(fr, 0.95), sec: 1.3 }, { y: punto(gi, 0.24), sec: 1.5 }, { y: punto(gi, 0.59), sec: 2.5, piana: true }, { y: punto(gi, 0.815), sec: 1.35 }, { y: punto(gi, 1) - 1, sec: 0.9 }, { y: cima(co), sec: 1 }];
    const COPPIA = 6, NEGOZIO = 7, FINE = 8;
    let giro = 0, attesa = 0 as unknown as ReturnType<typeof setTimeout>, prossima: boolean | null = null, finita = 0, rotella = 0, forza = 0, tocco = false, prima = scrollY;
    const ferma = () => !scena.salto && !scena.corre && !document.documentElement.classList.contains("film") && !gi.classList.contains("in-corso");
    const stesso = (a: number, b: number) => [fr, gi].some((e) => { const s = cima(e) - 1, f = punto(e, 1) + 1; return a >= s && a <= f && b >= s && b <= f; });
    const va = (t: Tappa, forte = false) => {
      cancelAnimationFrame(giro); clearTimeout(attesa); const da = scena.y ?? scrollY, resta = stesso(da, t.y), t0 = performance.now(), ms = t.sec * 1000; scena.su = t.y < da; scena.y = da; prossima = null; blocca("regia", true, forte);
      // dentro la stessa scena la pagina è già ferma: si muove solo l'animazione
      if (resta) scrollTo({ top: t.y, behavior: "instant" }); dispatchEvent(new Event("ttp-regia"));
      const passo = (ora: number) => {
        const x = Math.min(1, Math.max(0, (ora - t0) / ms)), k = t.piana ? mix(x, dolce(x), 0.5) : mix(dolce(x), 1 - (1 - x) ** 3, 0.35);
        if (scena.salto || scena.corre) { scena.y = null; giro = 0; blocca("regia", false); return; }
        if (x < 1) { scena.y = mix(da, t.y, k); if (!resta) scrollTo({ top: scena.y, behavior: "instant" }); giro = requestAnimationFrame(passo); return; }
        if (scena.y !== null) { scena.y = null; finita = ora; scrollTo({ top: t.y, behavior: "instant" }); prima = t.y; dispatchEvent(new Event("ttp-regia")); if (prossima !== null) { const g = prossima; blocca("regia", false); giro = 0; chiedi(g); return; } }
        // l'inerzia della rotella si spegne qui, non nella scena dopo
        if (ora - rotella < 120 && ora - finita < 700) { giro = requestAnimationFrame(passo); return; }
        giro = 0; blocca("regia", false);
      };
      giro = requestAnimationFrame(passo);
    };
    const chiedi = (giu: boolean) => {
      if (!ferma()) return; const T = tappe();
      if (scena.y !== null) { if (giu === !scena.su) prossima = giu; else prossima = null; return; }
      const y = scrollY, i = giu ? T.findIndex((t) => t.y > y + 4) : T.findLastIndex((t, j) => t.y < y - 4 && j !== COPPIA); if (i >= 0) va(T[i]);
    };
    // chi arriva a metà strada (barra laterale, ritorno dai contatti, giro dello schermo) viene accompagnato alla scena più vicina
    const assesta = () => { clearTimeout(attesa); attesa = setTimeout(() => { if (scena.corre || scena.salto || tocco) return assesta(); if (!ferma() || scena.y !== null || bloccata()) return; const T = tappe(), y = scrollY; if (y >= T[FINE].y - 2) return; const t = T.filter((_, j) => j !== COPPIA).reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)); if (Math.abs(t.y - y) > 4) va({ ...t, sec: 0.7 }); }, 220); };
    const scorre = () => { const y = scrollY, su = prima; prima = y; if (scena.corre) return assesta(); if (scena.y !== null || !ferma() || bloccata()) return; const T = tappe(); if (su >= T[FINE].y - 8 && y < T[FINE].y - 8) return va({ ...T[NEGOZIO], sec: 0.8 }, true); assesta(); };
    let x0 = 0, y0 = 0, scattato = false;
    const giu = (e: TouchEvent) => { tocco = true; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; scattato = e.touches.length > 1; };
    const muove = (e: TouchEvent) => { if (e.touches.length > 1 || !e.cancelable) return; e.preventDefault(); const dy = y0 - e.touches[0].clientY; if (scattato || Math.abs(dy) < 12 || Math.abs(dy) < Math.abs(x0 - e.touches[0].clientX)) return; scattato = true; chiedi(dy > 0); };
    const su = () => { tocco = false; };
    const rota = (e: WheelEvent) => { if (e.ctrlKey) return; e.preventDefault(); const ora = performance.now(), d = Math.abs(e.deltaY), nuovo = ora - rotella > 120 || d > forza * 1.4 + 4 || (ora - finita > 600 && d >= 40); rotella = ora; forza = d; if (d < 2 || !nuovo || scena.y !== null || bloccata()) return; chiedi(e.deltaY > 0); };
    // nei contatti si scorre liberi: salendo ci si ferma in cima, e solo il gesto dopo riporta al negozio
    let mira = 0; const segna = (e: WheelEvent) => {
      const ora = performance.now(), alto = cima(co), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1); if (e.ctrlKey || scena.y !== null) return void (rotella = ora);
      mira = (ora - rotella < 250 ? mira : scrollY) + d; if (d < 0 && scrollY <= alto + 4) { e.preventDefault(); const nuovo = ora - rotella > 300; rotella = ora; forza = Math.abs(d); if (nuovo && !bloccata()) chiedi(false); return; }
      rotella = ora; forza = Math.abs(d); if (d < 0 && mira <= alto + 4 && !bloccata()) { e.preventDefault(); mira = alto; scrollTo({ top: alto, behavior: "smooth" }); }
    };
    const tasto = (e: KeyboardEvent) => { if (!TASTI.includes(e.key) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input, textarea, button, summary, select")) return; const g = !["ArrowUp", "PageUp"].includes(e.key) && !(e.key === " " && e.shiftKey), y = scrollY, f = tappe()[FINE].y; if (g ? y >= f - 4 : y > f + 4) return; e.preventDefault(); if (!e.repeat) chiedi(g); };
    for (const e of [ap, fr, gi]) { e.addEventListener("touchstart", giu, { passive: true }); e.addEventListener("touchmove", muove, { passive: false }); e.addEventListener("wheel", rota, { passive: false }); }
    co.addEventListener("wheel", segna, { passive: false }); for (const n of ["touchend", "touchcancel"]) addEventListener(n, su, { passive: true }); addEventListener("keydown", tasto); addEventListener("scroll", scorre, { passive: true }); addEventListener("resize", assesta);
    return () => { cancelAnimationFrame(giro); clearTimeout(attesa); scena.y = null; blocca("regia", false); for (const e of [ap, fr, gi]) { e.removeEventListener("touchstart", giu); e.removeEventListener("touchmove", muove); e.removeEventListener("wheel", rota); } co.removeEventListener("wheel", segna); for (const n of ["touchend", "touchcancel"]) removeEventListener(n, su); removeEventListener("keydown", tasto); removeEventListener("scroll", scorre); removeEventListener("resize", assesta); };
  }, []);
  return null;
}
