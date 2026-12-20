export const projectTypes = [
  "Sito web",
  "Software su misura",
  "AI e automazione",
  "Ecosistema digitale",
  "Non lo so ancora",
] as const;

export type ContactPayload = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  message: string;
  consent: boolean;
  /** Honeypot: must stay empty. */
  website?: string;
};

export type ContactErrors = Partial<Record<"name" | "email" | "projectType" | "message" | "consent", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(p: Partial<ContactPayload>): ContactErrors {
  const e: ContactErrors = {};
  const name = (p.name ?? "").trim();
  const email = (p.email ?? "").trim();
  const message = (p.message ?? "").trim();
  if (name.length < 2) e.name = "Inserisci il tuo nome.";
  else if (name.length > 120) e.name = "Il nome è troppo lungo.";
  if (!email) e.email = "Inserisci la tua email.";
  else if (!EMAIL.test(email)) e.email = "Controlla l'indirizzo email: sembra incompleto.";
  if (!p.projectType || !projectTypes.includes(p.projectType as (typeof projectTypes)[number]))
    e.projectType = "Scegli il tipo di progetto, anche indicativo.";
  if (message.length < 20) e.message = "Scrivi almeno qualche riga (minimo 20 caratteri).";
  else if (message.length > 4000) e.message = "Il messaggio supera i 4000 caratteri.";
  if (!p.consent) e.consent = "Serve il consenso per poterti rispondere.";
  return e;
}
