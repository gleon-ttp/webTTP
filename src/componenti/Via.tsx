"use client";

import { useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import { base } from "@/contenuti";
import { blocca, dolce, mix, tratto } from "./scorri";

/** vai: parte la ricerca. torna: si riavvolge. lascia: la scena esce dallo schermo. sfuma: si torna alle due pagine. */
export type Comandi = { vai: (dallAlto: boolean, letto: number, entra: (dt: number) => boolean) => void; salta: () => void; libera: () => void; torna: () => void; lascia: () => void; sfuma: (k: number) => void; attivo: () => boolean };
/** Sito e landing page affiancati, interi su ogni schermo. */
export const coppia = (W: number, w: number) => { const aria = W < 760 ? 14 : 28, z = Math.min(0.86, (W * 0.92 - aria) / (2 * w)); return { z, dx: (w * z + aria) / 2 }; };
/** Dove la giostra ha messo le due pagine affiancate. */
export const posto = { y: 0, z: 0.5, dx: 100 };

const CERCA = "aperto il lunedì", NOME = "La tua attività";
/* Gli altri risultati, senza nomi veri: chi cerca li vede, ma non ci trova la risposta */
const ALTRI = [["Un'altra attività", "Orari non indicati"], ["Un elenco di indirizzi", "Orari da verificare"], ["Un vecchio sito", "Pagina non aggiornata"]];
/* I tempi, in secondi: si scrive, invio, si carica, escono i risultati, il primo si apre a tutto schermo, il negozio si accende */
const SCRIVE = 0.45, INVIO = 1.6, ESCE = 2.4, SCEGLIE = 3.45, APRE = 3.8, ACCENDE = 4.35, FINE = 6.05;
/* A che punto della scrittura arriva ogni lettera: qualche tasto più svelto, una pausa tra le parole */
const TASTI = [0, 0.05, 0.11, 0.15, 0.22, 0.27, 0.38, 0.44, 0.48, 0.6, 0.66, 0.71, 0.78, 0.83, 0.88, 0.97];
/* Le vetrine nell'immagine del negozio, da sinistra: x, y, larghezza, altezza in percentuale */
const vetri = { tel: [[12.1, 50.7, 16.7, 13.7], [29.7, 50.7, 16.7, 13.7], [47.2, 50.7, 16.8, 13.7], [64.8, 50.7, 23, 16.4]], pc: [[30.2, 47, 8.8, 25], [39.3, 47, 8.9, 25], [48.5, 47, 8.9, 25], [57.7, 47, 12, 30]] };
const esce = (x: number) => 1 - (1 - x) ** 3;
/** Un neon che si accende: due colpi a vuoto e poi resta. */
const neon = (x: number) => (x <= 0 ? 0 : x < 0.12 ? 0.8 : x < 0.2 ? 0.1 : x < 0.3 ? 0.9 : x < 0.38 ? 0.35 : 1);

/** Un cliente scrive cosa cerca, tra i risultati esce l'attività, e l'attività si accende. */
export function Via({ comandi }: { comandi: Ref<Comandi> }) {
  const sez = useRef<HTMLDivElement>(null), ric = useRef<HTMLDivElement>(null), q = useRef<Record<string, HTMLElement[]> | null>(null), m = useRef({ t: -1, giro: 0, pausa: 0, entra: null as ((dt: number) => boolean) | null, da: null as [number, number, number, number] | null });
  useImperativeHandle(comandi, () => {
    const s = m.current, giostra = () => sez.current?.closest<HTMLElement>(".giostra") ?? null, ferma = () => { cancelAnimationFrame(s.giro); s.giro = 0; };
    const disegna = (t: number) => {
      const el = sez.current, r = ric.current, palco = el?.parentElement; if (!el || !r || !palco) return;
      const p = (q.current ??= Object.fromEntries(["cerca-titolo", "cerca-riga", "cerca-tasto", "cerca-voce", "insegna", "vetro", "via-accesa", "via-insegna", "via-spenta", "via-testo"].map((n) => [n, [...palco.querySelectorAll<HTMLElement>(`.${n}`)]])));
      const op = (e: HTMLElement, k: number) => { e.style.opacity = String(k); }, W = palco.clientWidth, H = palco.clientHeight;
      // le due pagine si fanno da parte
      const via = dolce(tratto(t, 0, 0.45)); palco.querySelectorAll<HTMLElement>(".sola").forEach((e, i) => { e.style.visibility = via >= 1 ? "hidden" : "visible"; op(e, 1 - via); e.style.transform = `translate3d(${(i ? 1 : -1) * posto.dx * (1 + via * 0.5)}px,${posto.y + via * H * 0.06}px,0) scale(${posto.z * (1 - via * 0.12)})`; });
      const sc = palco.querySelector<HTMLElement>("[data-g=s3]"); if (sc) op(sc, 1 - tratto(t, 0, 0.25));
      // la ricerca
      const c = esce(tratto(t, 0.15, 0.6)), apre = dolce(tratto(t, APRE, APRE + 0.6)); r.style.visibility = apre >= 1 ? "hidden" : "visible"; op(r, 1); r.style.transform = `translate3d(0,${(1 - c) * 60}px,0)`; op(p["cerca-titolo"][0], c); op(p["cerca-riga"][0].parentElement!, c);
      const bat = (t - SCRIVE) / (INVIO - 0.3 - SCRIVE), n = CERCA.slice(0, TASTI.filter((x) => bat > x).length), cerca = t > INVIO && t < ESCE; r.classList.toggle("carica", cerca); r.classList.toggle("inviata", t > INVIO); if (p["cerca-riga"][0].textContent !== n) p["cerca-riga"][0].textContent = n;
      p["cerca-tasto"][0].style.transform = `scale(${1 - 0.22 * Math.sin(Math.PI * tratto(t, INVIO - 0.1, INVIO + 0.16))})`;
      p["cerca-voce"].forEach((e, i) => { const k = esce(tratto(t, INVIO + 0.12 + i * 0.05, INVIO + 0.4 + i * 0.05)), vero = tratto(t, ESCE + i * 0.08, ESCE + 0.2 + i * 0.08), scelta = esce(tratto(t, SCEGLIE, SCEGLIE + 0.25)); op(e, i ? k * (1 - scelta * 0.65) : k); e.style.transform = `translate3d(0,${(1 - k) * 46}px,0) scale(${i ? 1 : 1 + scelta * 0.035})`; op(e.children[0] as HTMLElement, tratto(vero, 0.45, 1)); op(e.children[1] as HTMLElement, 1 - tratto(vero, 0, 0.45)); if (!i) e.style.setProperty("--k", String(scelta)); });
      // il primo risultato diventa la scena
      if (apre <= 0) { el.style.visibility = "hidden"; const a = p["cerca-voce"][0].getBoundingClientRect(), b = palco.getBoundingClientRect(); s.da = [a.top - b.top, b.right - a.right, b.bottom - a.bottom, a.left - b.left]; }
      else { const d = s.da ?? [H * 0.4, W * 0.1, H * 0.4, W * 0.1]; el.style.visibility = "visible"; op(el, tratto(apre, 0, 0.12)); el.style.clipPath = apre >= 1 ? "" : `inset(${d.map((x) => `${x * (1 - apre)}px`).join(" ")} round ${mix(12, 0, apre)}px)`; el.classList.toggle("viva", true); }
      // il negozio si accende: prima l'insegna, poi una vetrina alla volta, infine la luce invade la strada
      const a = t - ACCENDE, i = neon(a / 0.6); p["via-insegna"].forEach((e) => op(e, i)); op(p.insegna[0], i); p.vetro.forEach((e) => op(e, neon((a - 0.45 - Number(e.dataset.i) * 0.13) / 0.32))); p["via-accesa"].forEach((e) => op(e, dolce(tratto(a, 0.85, 1.45))));
      const piena = a >= 1.45 ? "hidden" : ""; for (const n of ["via-spenta", "via-insegna", "vetro"]) p[n].forEach((e) => { e.style.visibility = piena; });
      const f = dolce(tratto(t, FINE - 0.65, FINE - 0.15)); p["via-testo"].forEach((e) => { e.style.visibility = f > 0 ? "visible" : "hidden"; op(e, f); e.style.transform = `translate3d(0,${(1 - f) * 30}px,0)`; });
    };
    let prima = 0, chiusa = false, sicura = 0 as unknown as ReturnType<typeof setTimeout>;
    // mentre la scena va, la pagina sta ferma: niente rotella, dito o tasti, solo "Salta"
    const limiti = () => { const g = giostra()!, a = g.getBoundingClientRect().top + scrollY, l = g.offsetHeight - innerHeight; return [a + l * 0.81, a + l - 1]; };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") salta(); };
    const tieni = () => { const [a, b] = limiti(); if (scrollY < a - 1 || scrollY > b + 1) scrollTo({ top: Math.min(b, Math.max(a, scrollY)), behavior: "instant" }); };
    const chiudi = () => { if (chiusa || !giostra()) return; chiusa = true; giostra()!.classList.add("in-corso"); blocca("via", true); tieni(); addEventListener("keydown", esc); addEventListener("scroll", tieni); sicura = setTimeout(() => salta(), 14000); };
    const apri = () => { if (!chiusa) return; chiusa = false; clearTimeout(sicura); blocca("via", false); removeEventListener("keydown", esc); removeEventListener("scroll", tieni); const g = giostra(); g?.classList.remove("in-corso"); if (g) scrollTo({ top: limiti()[1], behavior: "instant" }); /* la scena è ferma a schermo: da qui un solo gesto porta ai contatti */ };
    const arrivo = () => { s.entra = null; s.pausa = 0; ferma(); s.t = FINE; disegna(FINE); };
    const salta = () => { if (s.t < 0) return; arrivo(); apri(); };
    const passo = (ora: number) => {
      const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016); prima = ora;
      if (s.entra) { if (s.entra(dt)) s.entra = null; } else if (s.pausa > 0) s.pausa -= dt; /* il tempo di leggere */ else { s.t = Math.min(FINE, s.t + dt); disegna(s.t); }
      if (s.t < FINE) s.giro = requestAnimationFrame(passo); else { s.giro = 0; apri(); }
    };
    return {
      attivo: () => s.t >= 0,
      salta, libera: () => { if (chiusa) salta(); },
      vai: (dallAlto, letto, entra) => { if (s.giro || s.t >= 0) return; if (!dallAlto) return arrivo(); /* chi risale dai contatti ritrova il negozio acceso; chi scende rivede sempre la scena */ chiudi(); s.t = 0; s.pausa = Math.max(0.2, 1.5 - letto); s.entra = entra; prima = performance.now(); s.giro = requestAnimationFrame(passo); },
      torna: () => { if (s.t < 0 || chiusa) return; ferma(); s.t = -1; const el = sez.current, r = ric.current; if (el) { el.style.opacity = el.style.visibility = el.style.clipPath = ""; el.classList.remove("viva"); } if (r) r.style.visibility = ""; q.current?.["via-testo"].forEach((e) => { e.style.visibility = "hidden"; }); },
      sfuma: (k) => { const el = sez.current; if (!el || chiusa) return; ferma(); el.style.opacity = String(k); q.current?.["via-testo"].forEach((e) => { e.style.opacity = String(Math.max(0, k * 6 - 5)); }); },
      lascia: () => { if (!chiusa) ferma(); },
    };
  }, []);
  const foto = (n: string, classe: string, alt = "") => <picture className={classe}><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/via/telefono-${n}.webp`} /><img src={`${base}/via/pc-${n}.webp`} alt={alt} loading="lazy" width={1920} height={1080} /></picture>;
  return (
    <>
      <div className="cerca" ref={ric} aria-hidden="true">
        <p className="cerca-titolo">Un cliente ti cerca</p>
        <div className="cerca-barra"><span className="cerca-riga">{CERCA}</span><i className="cerca-tasto"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg><u /></i></div>
        {[[NOME, "Aperto il lunedì"], ...ALTRI].map(([nome, riga], i) => (
          <div className={i ? "cerca-voce" : "cerca-voce prima"} key={nome}>
            <div className="cerca-vero"><i style={i ? undefined : { backgroundImage: `url(${base}/siti/casa_l.webp)` }} /><span><b>{nome}</b>{riga}</span></div>
            <div className="cerca-osso"><i /><span><u /><u /></span></div>
          </div>
        ))}
      </div>
      <div className="via-palco" ref={sez} style={{ "--tel": `url(${base}/via/telefono-accesa.webp)`, "--pc": `url(${base}/via/pc-accesa.webp)` } as CSSProperties}>
        <div className="via-piano">
          {foto("spenta", "via-spenta")}{foto("insegna", "via-insegna")}
          {(["tel", "pc"] as const).map((f) => vetri[f].map(([x, y, w, h], i) => <i key={f + i} className={`vetro ${f}`} data-i={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, backgroundSize: `${1e4 / w}% ${1e4 / h}%`, backgroundPosition: `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%` }} />))}
          {foto("accesa", "via-accesa", "Una via di notte con un solo negozio acceso")}
          <div className="insegna"><b>{NOME}</b></div>
        </div>
        <div className="via-testo via-fine"><h3>E trova te</h3><p>Scrivo pagine che rispondono a chi cerca su Google.</p></div>
      </div>
    </>
  );
}
