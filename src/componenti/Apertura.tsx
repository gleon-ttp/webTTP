"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";
import { avanza, nuova, prepara } from "./motore";

type Stato = "carico" | "corre" | "sfuma" | "chiuso";

/** Il film iniziale, sopra alla pagina che è già tutta lì sotto. Si scarica intero e parte sempre da solo, una volta per visita. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null), barra = useRef<HTMLElement>(null), [stato, setStato] = useState<Stato>("carico");
  const giro = useRef(0), chiudi = useCallback(() => { cancelAnimationFrame(giro.current); try { sessionStorage.setItem("ttp-film", "1"); } catch {} video.current?.pause(); setStato("sfuma"); dispatchEvent(new Event("ttp-arrivo")); /* la scena sotto riparte dalla stessa immagine, senza fermarsi */ setTimeout(() => { document.documentElement.classList.remove("film"); setStato("chiuso"); }, 700); }, []);
  const parti = useCallback(() => {
    const v = video.current; if (!v) return; prepara(v); const c = nuova(); let prima = performance.now(); setStato("corre");
    const passo = (ora: number) => { const dt = Math.min(0.06, (ora - prima) / 1000), lungo = v.duration || 8; prima = ora; if (!document.documentElement.classList.contains("film")) return; if (avanza(v, c, dt, lungo) >= lungo - 0.3 || c.rotto) return chiudi(); giro.current = requestAnimationFrame(passo); };
    cancelAnimationFrame(giro.current); giro.current = requestAnimationFrame(passo);
  }, [chiudi]);
  const carica = useCallback(async () => {
    const v = video.current; if (!v) return; if (v.src) return parti();
    const stop = new AbortController(); let ferma = setTimeout(() => stop.abort(), 9000);
    try {
      const r = await fetch(`${base}/film/${innerWidth / innerHeight < 0.8 ? "telefono" : "pc"}.mp4`, { signal: stop.signal }); if (!r.ok || !r.body) throw new Error("film"); const tot = Number(r.headers.get("content-length")) || 4e6, parti_: BlobPart[] = [], l = r.body.getReader(); let n = 0;
      // si aspetta finché arrivano dati; se la rete si ferma si passa alla pagina
      for (;;) { const { done, value } = await l.read(); if (done) break; parti_.push(value); n += value.length; clearTimeout(ferma); ferma = setTimeout(() => stop.abort(), 6000); if (barra.current) barra.current.style.transform = `scaleX(${Math.min(1, n / tot)})`; }
      clearTimeout(ferma); v.src = URL.createObjectURL(new Blob(parti_, { type: "video/mp4" })); parti();
    } catch { clearTimeout(ferma); chiudi(); }
  }, [parti, chiudi]);
  useEffect(() => {
    const d = document.documentElement, tasto = (e: KeyboardEvent) => { if (e.key === "Escape" && d.classList.contains("film")) chiudi(); };
    if (d.classList.contains("film")) queueMicrotask(() => void carica()); addEventListener("keydown", tasto);
    return () => { removeEventListener("keydown", tasto); };
  }, [carica, chiudi]);
  return (
    <div className={`sipario ${stato}`}>
      <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} onError={() => { if (video.current?.src) chiudi(); }} />
      {stato === "carico" && <span className="sipario-barra" aria-hidden="true"><i ref={barra} /></span>}
      <button type="button" className="sipario-salta" onClick={chiudi}>Salta</button>
    </div>
  );
}
