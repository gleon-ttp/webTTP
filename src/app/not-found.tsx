import { Header } from "@/components/Header";
import { TTPMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="contenuto" className="wrap flex min-h-[100svh] flex-col justify-center pt-[var(--header-h)]">
        <TTPMark className="h-14 w-14" />
        <h1 className="display mt-10 text-[clamp(2.6rem,6vw,5.5rem)]">
          Questa pagina <br />
          <span className="text-ink-2">non esiste.</span>
        </h1>
        <p className="mt-6 max-w-[40ch] text-ink-2">Il link potrebbe essere errato o la pagina è stata spostata.</p>
        <div className="mt-10">
          <ButtonLink href="/">Torna alla home</ButtonLink>
        </div>
      </main>
    </>
  );
}
