/**
 * Tutto quello che si cambia spesso sta qui.
 * Un campo vuoto compare sul sito come "[DA CONFERMARE]".
 */
export const contatti = {
  nome: "",
  /** Con prefisso, per esempio "+39 333 0000000" */
  telefono: "",
  whatsapp: "",
  email: "",
  /** Per esempio "Veneto e tutta Italia, anche a distanza" */
  zona: "",
  partitaIva: "",
};

/** true = i motori di ricerca non vedono il sito. Mettere false solo il giorno della pubblicazione. */
export const ANTEPRIMA = true;

export const sito = {
  nome: "TTP",
  motto: "Trust the process",
  titolo: "Siti web e landing page per farti trovare su Google | TTP",
  descrizione:
    "Progetto, scrivo e costruisco siti web e landing page per attività locali, partendo da quello che i tuoi clienti cercano su Google.",
  indirizzo: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  aggiornato: "2026-12-25",
};

export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const DA_CONFERMARE = "[DA CONFERMARE]";

export const domande = [
  { d: "Mi porti primo su Google?", r: "Nessuno può garantirlo: decide Google. Io costruisco pagine che Google legge bene, poi misuriamo insieme come vanno." },
  { d: "Dopo quanto si vede qualcosa?", r: "Di solito settimane, a volte mesi. Dipende da quanti si contendono la stessa ricerca nella tua zona." },
  { d: "Devo scrivere io i testi?", r: "No. Mi racconti il tuo lavoro come a un cliente e li scrivo io. Prima di pubblicare rileggi tutto tu." },
  { d: "Quanto costa?", r: "[DA CONFERMARE]" },
];
