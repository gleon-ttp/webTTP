"use client";

import { useEffect, useRef, useState } from "react";
import { base } from "@/contenuti";

/** Il film iniziale. Sta sopra alla pagina, che è già tutta lì sotto; si salta con un tocco e non riparte nella stessa visita. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null), [fine, setFine] = useState(false), [via, setVia] = useState(false);
  useEffect(() => {
    const d = document.documentElement, v = video.current; if (!d.classList.contains("film") || !v) return;
    const lato = innerWidth / innerHeight < 0.8 ? "telefono" : "pc";
    let chiuso = false; const chiudi = () => { if (chiuso) return; chiuso = true; try { sessionStorage.setItem("ttp-film", "1"); } catch {} setFine(true); setTimeout(() => { d.classList.remove("film"); setVia(true); }, 700); };
    v.src = `${base}/film/${lato}.mp4`; v.play().catch(chiudi); const attesa = setTimeout(() => { if (v.currentTime === 0) chiudi(); }, 5000);
    v.addEventListener("ended", chiudi); v.addEventListener("error", chiudi);
    const tocco = () => chiudi(); addEventListener("keydown", tocco); addEventListener("wheel", tocco, { passive: true }); addEventListener("touchmove", tocco, { passive: true }); addEventListener("ttp-salta", tocco);
    return () => { clearTimeout(attesa); removeEventListener("keydown", tocco); removeEventListener("wheel", tocco); removeEventListener("touchmove", tocco); removeEventListener("ttp-salta", tocco); };
  }, []);
  if (via) return null;
  return (
    <div className={fine ? "sipario via" : "sipario"} onClick={() => dispatchEvent(new Event("ttp-salta"))}>
      <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <button type="button">Salta</button>
    </div>
  );
}
