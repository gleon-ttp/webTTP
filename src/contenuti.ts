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
  {
    d: "Mi garantisci il primo posto su Google?",
    r: "No, e nessuno può farlo: l'ordine dei risultati lo decide Google. Posso costruire un sito che Google legge bene e che risponde a quello che i tuoi clienti cercano, e poi misurare come va.",
  },
  {
    d: "Dopo quanto si comincia a comparire?",
    r: "Di solito servono settimane, a volte mesi. Dipende da quanti altri si contendono la stessa ricerca nella tua zona. Una landing page collegata a un annuncio a pagamento invece riceve visite da quando l'annuncio parte.",
  },
  {
    d: "Meglio un sito o una landing page?",
    r: "Se vuoi farti trovare per più servizi, un sito. Se hai una sola offerta da spingere, una landing page. Possono anche lavorare insieme.",
  },
  {
    d: "Devo scrivere io i testi?",
    r: "No. Tu mi racconti il tuo lavoro come lo racconteresti a un cliente, io lo trasformo in pagine. Prima di pubblicare rileggi tutto tu.",
  },
  {
    d: "Quanto costa?",
    r: "[DA CONFERMARE] Il preventivo dipende da quante pagine servono e da quali materiali hai già.",
  },
];
