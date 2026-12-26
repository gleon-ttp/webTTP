import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ANTEPRIMA, base, sito } from "@/contenuti";
import "./globals.css";

const titoli = localFont({ src: "../caratteri/stack-sans-notch-latin-wght-normal.woff2", weight: "200 700", variable: "--f-titoli", display: "swap" });
const testi = localFont({ src: "../caratteri/stack-sans-text-latin-wght-normal.woff2", weight: "200 700", variable: "--f-testi", display: "swap" });
/* Solo per l'anteprima personalizzabile: si caricano quando servono */
const largo = localFont({ src: "../caratteri/zalando-sans-expanded-latin-wght-normal.woff2", weight: "200 900", variable: "--f-largo", display: "swap", preload: false });
const grazie = localFont({ src: "../caratteri/young-serif-latin-400-normal.woff2", weight: "400", variable: "--f-grazie", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(sito.indirizzo),
  title: { default: sito.titolo, template: "%s | TTP" },
  description: sito.descrizione,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "it_IT", siteName: "TTP", title: sito.titolo, description: sito.descrizione, url: "/" },
  twitter: { card: "summary_large_image" },
  robots: ANTEPRIMA ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0a0d0e", colorScheme: "light" };

/** Prima che la pagina si disegni: decide se far partire il film (una volta per visita, mai con "riduci movimento"). */
const avvio = `(function(){var d=document.documentElement;d.classList.add("js");try{var c=navigator.connection||{};if(location.pathname==="${base}/"&&!location.hash&&!sessionStorage.getItem("ttp-film")&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!c.saveData){d.classList.add("film");window.ttpFilm=fetch("${base}/film/"+(innerWidth/innerHeight<0.8?"telefono":"pc")+".mp4").catch(function(){return null})}}catch(e){}})()`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${titoli.variable} ${testi.variable} ${largo.variable} ${grazie.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: avvio }} />
        <a className="salta" href="#contenuto">Vai al contenuto</a>
        {children}
      </body>
    </html>
  );
}
