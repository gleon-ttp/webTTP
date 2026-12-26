"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { avanza, nuova, prepara } from "./motore";

type Stato = "carico" | "corre" | "sfuma" | "chiuso";

/** Il film iniziale, sopra alla pagina che è già tutta lì sotto. Si apre subito sulla Terra, un'immagine leggerissima che è il primo fotogramma, e il video parte da lì appena è arrivato tutto: nessuna barra, e a metà non si può fermare. Una volta per visita. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null), [stato, setStato] = useState<Stato>("carico"), nato = useRef(0);
  const giro = useRef(0), finito = useRef(false), chiudi = useCallback(() => { if (finito.current) return; finito.current = true; cancelAnimationFrame(giro.current); try { sessionStorage.setItem("ttp-film", "1"); } catch {} video.current?.pause(); setStato("sfuma"); dispatchEvent(new Event("ttp-arrivo")); /* la scena sotto riparte dalla stessa immagine, senza fermarsi */ setTimeout(() => { document.documentElement.classList.remove("film"); setStato("chiuso"); }, 700); }, []);
  const parti = useCallback(() => {
    const v = video.current; if (!v || finito.current) return; const c = nuova(); let prima = performance.now();
    const passo = (ora: number) => { const dt = Math.min(0.06, (ora - prima) / 1000), lungo = v.duration || 5; prima = ora; if (finito.current) return; if (avanza(v, c, dt, lungo) >= lungo - 0.3 || c.rotto) return chiudi(); if (c.istante > 0) setStato("corre"); giro.current = requestAnimationFrame(passo); };
    // la Terra si accende dal nero: il film aspetta almeno che si veda
    cancelAnimationFrame(giro.current); setTimeout(() => { prima = performance.now(); giro.current = requestAnimationFrame(passo); }, Math.max(0, 700 - (performance.now() - nato.current)));
  }, [chiudi]);
  const carica = useCallback(async () => {
    const v = video.current; if (!v || v.src) return; nato.current = performance.now(); prepara(v); const stop = new AbortController(); let ferma = setTimeout(() => stop.abort(), 6000);
    try {
      // lo scaricamento è già partito in cima alla pagina (vedi layout); si aspetta che ci sia tutto, così a metà non si può fermare
      const pronto = (window as { ttpFilm?: Promise<Response | null> }).ttpFilm, r = (pronto && (await Promise.race([pronto, new Promise<null>((si) => setTimeout(() => si(null), 6000))]))) || (await fetch(`${base}/film/${innerWidth / innerHeight < 0.8 ? "telefono" : "pc"}.mp4`, { signal: stop.signal }));
      if (!r.ok || !r.body) throw new Error("film"); const pezzi: BlobPart[] = [], l = r.body.getReader(); stop.signal.addEventListener("abort", () => void l.cancel().catch(() => {}));
      for (;;) { const { done, value } = await l.read(); if (done) break; pezzi.push(value); clearTimeout(ferma); ferma = setTimeout(() => stop.abort(), 5000); }
      clearTimeout(ferma); if (stop.signal.aborted) throw new Error("rete"); if (finito.current) return; v.onerror = chiudi; v.src = URL.createObjectURL(new Blob(pezzi, { type: "video/mp4" })); v.load(); parti();
    } catch { clearTimeout(ferma); chiudi(); }
  }, [parti, chiudi]);
  useEffect(() => {
    const d = document.documentElement, tasto = (e: KeyboardEvent) => { if (e.key === "Escape" && d.classList.contains("film")) chiudi(); };
    if (d.classList.contains("film")) queueMicrotask(() => void carica()); addEventListener("keydown", tasto);
    return () => { removeEventListener("keydown", tasto); };
  }, [carica, chiudi]);
  return (
    <div className={`sipario ${stato}`}>
      <picture><source media="(max-aspect-ratio: 4/5)" srcSet={`${base}/film/inizio-telefono.webp`} /><img src={`${base}/film/inizio-pc.webp`} alt="" width={1920} height={1080} fetchPriority="high" /></picture>
      <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <button type="button" className="sipario-salta" onClick={chiudi}>Salta</button>
    </div>
  );
}
