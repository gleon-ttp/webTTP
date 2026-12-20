import Link from "next/link";
import { TTPLogo } from "@/components/brand/Logo";
import { nav, services, site } from "@/lib/site";

function Placeholder({ value, label }: { value: string; label: string }) {
  return (
    <li>
      <span className="text-ink-3">{label}: </span>
      {value ? <span className="text-ink-2">{value}</span> : <span className="text-ink-3">da definire</span>}
    </li>
  );
}

export function Footer() {
  const year = site.year;
  return (
    <footer className="border-t border-line">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12 md:py-20">
        <div className="col-span-2 md:col-span-4">
          <Link href="/" aria-label="TTP, torna all'inizio" className="inline-block">
            <TTPLogo />
          </Link>
          <p className="mt-6 max-w-[30ch] text-ink-2">
            Studio indipendente di sviluppo digitale. <span className="text-ink">{site.statement}</span>
          </p>
        </div>

        <nav aria-label="Pagine" className="md:col-span-2 md:col-start-6">
          <p className="text-sm text-ink-3">Navigazione</p>
          <ul className="mt-4 space-y-2.5">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-draw text-ink-2 hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/#contatti" className="link-draw text-ink-2 hover:text-ink">
                Contatti
              </Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-2">
          <p className="text-sm text-ink-3">Servizi</p>
          <ul className="mt-4 space-y-2.5">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/#servizio-${s.id}`} className="link-draw text-ink-2 hover:text-ink">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-3">
          <p className="text-sm text-ink-3">Contatti</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <Placeholder label="Email" value={site.contact.email} />
            <Placeholder label="Telefono" value={site.contact.phone} />
            <Placeholder label="Sede" value={site.contact.location} />
          </ul>
        </div>
      </div>

      <div className="wrap flex flex-col gap-4 border-t border-line py-6 text-sm text-ink-3 md:flex-row md:items-center md:justify-between">
        <p>© {year} TTP. Tutti i diritti riservati.</p>
        <ul className="flex gap-6">
          <li>
            <Link href="/privacy" className="link-draw hover:text-ink">
              Privacy Policy
            </Link>
          </li>
          <li>
            <Link href="/cookie" className="link-draw hover:text-ink">
              Cookie Policy
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
