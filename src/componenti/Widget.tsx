"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { crea, effetti, type Dito, type Effetto } from "./effetti";

const ESEMPIO = "Sono Mario Rossi e vendo gelato", nomi = Object.keys(effetti) as Effetto[];

function Tela({ tipo, frase, piccolo = false }: { tipo: Effetto; frase: string; piccolo?: boolean }) {
  const tela = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = tela.current, g = c?.getContext("2d"); if (!c || !g) return;
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches, stile = getComputedStyle(document.documentElement), f = { titoli: stile.getPropertyValue("--f-titoli"), largo: stile.getPropertyValue("--f-largo") };
    const dito: Dito = { x: 0, y: 0, giu: 0 }; let meta = 0, t = 0, prima = 0, giro = 0, vivo = true, scena: ReturnType<typeof crea> | null = null;
    const passo = (ora: number) => { giro = requestAnimationFrame(passo); if (!scena || (piccolo && ora - prima < 48)) return; const dt = Math.max(0, Math.min(0.06, (ora - prima) / 1000 || 0)); prima = ora; dito.giu += (meta - dito.giu) * (1 - Math.exp(-dt * 8)); t += dt; if (t >= scena.giro) t = 0; scena.disegna(t, dt, dito); };
    const misura = async () => {
      const W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; const d = Math.min(devicePixelRatio || 1, piccolo ? 1.5 : 2); await Promise.all([document.fonts.load(`600 40px ${f.titoli}`), document.fonts.load(`900 40px ${f.largo}`)]).catch(() => {}); if (!vivo) return;
      c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); scena = crea(tipo, g, W, H, frase, f, piccolo); scena.disegna(fermo ? scena.fermo : t, 0, dito);
    };
    const muovi = (e: globalThis.PointerEvent) => { const r = c.getBoundingClientRect(); dito.x = e.clientX - r.left; dito.y = e.clientY - r.top; meta = 1; }, via = () => { meta = 0; };
    const vista = new IntersectionObserver((v) => { cancelAnimationFrame(giro); if (v[v.length - 1].isIntersecting && !fermo) { prima = performance.now(); giro = requestAnimationFrame(passo); } }), taglia = new ResizeObserver(() => void misura());
    vista.observe(c); taglia.observe(c); if (!piccolo) { c.addEventListener("pointermove", muovi); c.addEventListener("pointerdown", muovi); for (const n of ["pointerleave", "pointerup", "pointercancel"]) c.addEventListener(n, via); }
    return () => { vivo = false; cancelAnimationFrame(giro); vista.disconnect(); taglia.disconnect(); c.removeEventListener("pointermove", muovi); c.removeEventListener("pointerdown", muovi); for (const n of ["pointerleave", "pointerup", "pointercancel"]) c.removeEventListener(n, via); };
  }, [tipo, frase, piccolo]);
  return <canvas ref={tela} aria-hidden="true" />;
}

/** Scrivi una frase, porta un effetto dentro il sito: la frase si anima. Si trascina, oppure basta toccarlo. */
export function Widget() {
  const [testo, setTesto] = useState(""), [frase, setFrase] = useState(ESEMPIO), [tipo, setTipo] = useState<Effetto>("fulmine"), [sopra, setSopra] = useState(false), sito = useRef<HTMLDivElement>(null), presa = useRef<{ x: number; y: number; mosso: boolean } | null>(null);
  useEffect(() => { const t = setTimeout(() => { setFrase(testo.trim() || ESEMPIO); dispatchEvent(new CustomEvent("ttp-frase", { detail: testo.trim() })); }, 350); return () => clearTimeout(t); }, [testo]);
  const metti = (k: Effetto, da: DOMRect) => {
    const el = sito.current; if (!el) return; setTipo(k); const a = el.getBoundingClientRect(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ transform: `translate(${da.left - a.left}px,${da.top - a.top}px) scale(${da.width / a.width},${da.height / a.height})` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" });
  };
  const dentro = (e: PointerEvent) => { const r = sito.current!.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
  const giu = (e: PointerEvent<HTMLButtonElement>) => { presa.current = { x: e.clientX, y: e.clientY, mosso: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const muovi = (e: PointerEvent<HTMLButtonElement>) => { const p = presa.current; if (!p) return; const x = e.clientX - p.x, y = e.clientY - p.y; if (!p.mosso && Math.hypot(x, y) < 8) return; p.mosso = true; e.currentTarget.style.transform = `translate(${x}px,${y}px) rotate(${Math.max(-7, Math.min(7, x * 0.04))}deg) scale(1.08)`; e.currentTarget.classList.add("preso"); setSopra(dentro(e)); };
  const su = (k: Effetto) => (e: PointerEvent<HTMLButtonElement>) => { const p = presa.current, b = e.currentTarget; if (p?.mosso && e.type === "pointerup" && dentro(e)) metti(k, b.getBoundingClientRect()); b.style.transform = ""; b.classList.remove("preso"); setSopra(false); setTimeout(() => { presa.current = null; }, 0); };
  const manda = () => window.dispatchEvent(new CustomEvent("ttp-prova", { detail: { frase: testo.trim(), effetto: effetti[tipo] } }));
  return (
    <section className="widget" id="prova" aria-labelledby="t-widget" data-filo="0.99,0.02 0.99,0.98" data-filo-t="0.985,0.01 0.985,0.99">
      <h2 id="t-widget" data-luce>Scrivi una frase. Guardala partire.</h2>
      <label className="widget-frase" data-luce><span className="solo-voce">La tua frase</span><input type="text" value={testo} maxLength={60} enterKeyHint="done" placeholder={ESEMPIO} onChange={(e) => setTesto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /></label>
      <div className="widget-banco" data-luce>
        <div className={sopra ? "widget-sito sopra" : "widget-sito"} ref={sito} role="img" aria-label={`Effetto ${effetti[tipo]} con la frase: ${frase}`}><Tela key={tipo} tipo={tipo} frase={frase} /></div>
        <div className="widget-scelte" role="group" aria-label="Effetti: trascinane uno nel sito, o toccalo">
          {nomi.map((k) => <button key={k} type="button" aria-pressed={tipo === k} onPointerDown={giu} onPointerMove={muovi} onPointerUp={su(k)} onPointerCancel={su(k)} onClick={(e) => { if (!presa.current?.mosso) metti(k, e.currentTarget.getBoundingClientRect()); }}><Tela tipo={k} frase={frase} piccolo /><span>{effetti[k]}</span></button>)}
        </div>
      </div>
      <a className="bottone" href="#contatti" onClick={manda}>Lo voglio nel mio sito</a>
    </section>
  );
}
