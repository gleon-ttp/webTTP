import Link from "next/link";
import { contatti, DA_CONFERMARE } from "@/contenuti";
import { Marchio } from "./Marchio";

const voci = [
  ["/#il-tuo-sito", "Il tuo sito"],
  ["/#google", "Farsi trovare"],
  ["/#metodo", "Come lavoro"],
] as const;

export function Testata() {
  return (
    <header className="testata">
      <Link href="/" className="testata-marchio" aria-label="TTP, pagina iniziale"><Marchio /></Link>
      <nav aria-label="Principale">
        {voci.map(([h, t]) => <a key={h} href={h.startsWith("/#") ? h.slice(1) : h}>{t}</a>)}
      </nav>
      <a className="testata-contatti" href="#contatti">Contatti</a>
    </header>
  );
}

export function TestataSemplice() {
  return (
    <header className="testata">
      <Link href="/" className="testata-marchio" aria-label="TTP, pagina iniziale"><Marchio /></Link>
      <Link className="testata-contatti" href="/">Torna al sito</Link>
    </header>
  );
}

export function Piede() {
  return (
    <footer className="piede">
      <Marchio />
      <p>Trust the process</p>
      <p>P. IVA {contatti.partitaIva || DA_CONFERMARE}</p>
      <details>
        <summary>Crediti</summary>
        <p>Il film è una ricostruzione 3D e la città è inventata. Contiene dati Copernicus Sentinel modificati 2026, luci notturne VIIRS (Earth Observation Group, World Bank), rilievo Terrain Tiles, mappe © OpenStreetMap contributors e Overture Maps Foundation. Caratteri con licenza SIL OFL.</p>
      </details>
      <nav aria-label="Note legali"><Link href="/privacy/">Privacy</Link><Link href="/cookie/">Cookie</Link></nav>
    </footer>
  );
}
