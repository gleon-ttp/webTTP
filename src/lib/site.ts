export const site = {
  name: "TTP",
  statement: "Trust the Process.",
  /** What the three letters stand for. */
  meaning: "Trust the Process",
  description:
    "TTP è uno studio indipendente di sviluppo digitale: siti web, software su misura, integrazioni AI e automazioni per aziende e professionisti.",
  /** Set NEXT_PUBLIC_SITE_URL to the production domain before publishing. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "it_IT",
  /** Copyright year and last content update; bump when the site changes. */
  year: 2026,
  updated: "2026-12-20",
  /**
   * Real contact details are intentionally left empty.
   * Fill these in before publishing: empty values render as "da definire".
   */
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    phone: "",
    location: "",
  },
} as const;

export const nav = [
  { href: "/#servizi", label: "Servizi" },
  { href: "/#approccio", label: "Approccio" },
  { href: "/#studio", label: "Studio" },
] as const;

export const services = [
  { id: "web", label: "Sviluppo web" },
  { id: "software", label: "Software su misura" },
  { id: "ai", label: "AI e automazione" },
] as const;
