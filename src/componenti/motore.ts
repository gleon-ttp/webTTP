/** Fa andare un video da solo anche dove il telefono blocca l'avvio (risparmio energetico): se play() non parte, si avanza a mano, fotogramma per fotogramma. */
export type Corsa = { chiesto: boolean; aMano: boolean; istante: number; fermoDa: number; rotto: boolean };
export const nuova = (): Corsa => ({ chiesto: false, aMano: false, istante: 0, fermoDa: 0, rotto: false });

export function prepara(v: HTMLVideoElement) {
  // Safari fa partire da soli solo i video che hanno questi attributi scritti davvero nella pagina
  v.muted = v.defaultMuted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
}

/** Da chiamare a ogni fotogramma: restituisce il secondo a cui è arrivato il video. */
export function avanza(v: HTMLVideoElement, c: Corsa, dt: number, lungo: number) {
  if (!c.chiesto) { c.chiesto = true; v.currentTime = 0; v.play().catch(() => { c.aMano = true; }); return 0; }
  if (c.aMano) {
    // se nemmeno così arriva un'immagine, si rinuncia
    if (v.readyState < 2) { c.fermoDa += dt; if (c.fermoDa > 2) c.rotto = true; } else { c.fermoDa = 0; c.istante = Math.min(lungo, c.istante + dt * v.playbackRate); }
    if (!v.seeking) v.currentTime = Math.min(c.istante + 0.001, lungo - 0.02);
    return c.istante;
  }
  if (v.ended) return (c.istante = lungo);
  const ora = v.currentTime; c.fermoDa = ora > c.istante - 0.3 && ora > 0 && !v.paused ? 0 : c.fermoDa + dt; if (c.fermoDa > 0.7) { c.aMano = true; c.fermoDa = 0; }
  // si segue l'orologio del video, addolcito tra un fotogramma e l'altro
  return (c.istante = Math.min(lungo, Math.abs(ora - c.istante) > 0.12 ? ora : c.istante + dt * v.playbackRate + (ora - c.istante) * 0.12));
}
