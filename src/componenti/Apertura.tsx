"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";

type Stato = "carico" | "corre" | "tocca" | "sfuma" | "chiuso";

/** Il film iniziale, sopra alla pagina che è già tutta lì sotto. Si scarica intero e poi parte; se il telefono blocca l'avvio compare un pulsante, e dall'apertura si può sempre rivedere. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null), barra = useRef<HTMLElement>(null), [stato, setStato] = useState<Stato>("carico");
  const chiudi = useCallback(() => { try { sessionStorage.setItem("ttp-film", "1"); } catch {} video.current?.pause(); setStato("sfuma"); setTimeout(() => { document.documentElement.classList.remove("film"); setStato("chiuso"); }, 700); }, []);
  const parti = useCallback(() => {
    const v = video.current; if (!v) return;
    // Safari fa partire da soli solo i video che hanno questi attributi scritti davvero nella pagina
    v.muted = v.defaultMuted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.currentTime = 0; v.play().then(() => setStato("corre"), () => setStato("tocca"));
  }, []);
  const carica = useCallback(async () => {
    const v = video.current; if (!v) return; if (v.src) return parti();
    setStato("carico"); const stop = new AbortController(); let ferma = setTimeout(() => stop.abort(), 9000);
    try {
      const r = await fetch(`${base}/film/${innerWidth / innerHeight < 0.8 ? "telefono" : "pc"}.mp4`, { signal: stop.signal }); if (!r.ok || !r.body) throw new Error("film"); const tot = Number(r.headers.get("content-length")) || 4e6, parti_: BlobPart[] = [], l = r.body.getReader(); let n = 0;
      // si aspetta finché arrivano dati; se la rete si ferma si passa alla pagina
      for (;;) { const { done, value } = await l.read(); if (done) break; parti_.push(value); n += value.length; clearTimeout(ferma); ferma = setTimeout(() => stop.abort(), 6000); if (barra.current) barra.current.style.transform = `scaleX(${Math.min(1, n / tot)})`; }
      clearTimeout(ferma); v.src = URL.createObjectURL(new Blob(parti_, { type: "video/mp4" })); parti();
    } catch { clearTimeout(ferma); chiudi(); }
  }, [parti, chiudi]);
  useEffect(() => {
    const d = document.documentElement, rivedi = () => { scrollTo(0, 0); d.classList.add("film"); void carica(); }, tasto = (e: KeyboardEvent) => { if (e.key === "Escape" && d.classList.contains("film")) chiudi(); };
    if (d.classList.contains("film")) queueMicrotask(() => void carica()); addEventListener("ttp-film", rivedi); addEventListener("keydown", tasto);
    return () => { removeEventListener("ttp-film", rivedi); removeEventListener("keydown", tasto); };
  }, [carica, chiudi]);
  return (
    <div className={`sipario ${stato}`}>
      <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} onEnded={chiudi} onError={() => { if (video.current?.src) chiudi(); }} />
      {stato === "carico" && <span className="sipario-barra" aria-hidden="true"><i ref={barra} /></span>}
      {stato === "tocca" && <button type="button" className="sipario-via" onClick={parti}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>Guarda il film</button>}
      <button type="button" className="sipario-salta" onClick={chiudi}>Salta</button>
    </div>
  );
}

export function Rivedi() { return <button type="button" className="rivedi" onClick={() => dispatchEvent(new Event("ttp-film"))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>Guarda il film</button>; }
