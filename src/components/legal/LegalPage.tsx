import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenuto" className="wrap pb-28 pt-[calc(var(--header-h)+5rem)]">
        <Link href="/" className="link-draw text-sm text-ink-3 hover:text-ink">
          ← Torna alla home
        </Link>
        <h1 className="display mt-8 text-[clamp(2.4rem,5vw,4.5rem)]">{title}</h1>
        <div className="mt-6 max-w-[68ch] rounded-md border border-line-2 p-5 text-sm leading-relaxed text-ink-2">
          <strong className="text-ink">Testo da completare prima della pubblicazione.</strong> Questa pagina è un segnaposto:
          il contenuto definitivo va redatto con i dati reali del titolare del trattamento, preferibilmente con il
          supporto di un consulente legale.
        </div>
        <div className="mt-12 max-w-[68ch] space-y-8 leading-relaxed text-ink-2 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
