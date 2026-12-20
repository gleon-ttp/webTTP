"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { projectTypes, validateContact, type ContactErrors, type ContactPayload } from "@/lib/contact";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "not_configured" | "error";

const empty: ContactPayload = { name: "", email: "", company: "", projectType: "", message: "", consent: false, website: "" };

const fieldBase =
  "peer w-full border-0 border-b bg-transparent px-0 pb-3 pt-7 text-lg text-ink outline-none transition-colors duration-300 placeholder:text-transparent focus:border-accent";

function Field({
  id,
  label,
  error,
  optional,
  textarea,
  ...props
}: {
  id: keyof ContactPayload;
  label: string;
  error?: string;
  optional?: boolean;
} & (
  | ({ textarea?: false } & React.InputHTMLAttributes<HTMLInputElement>)
  | ({ textarea: true } & React.TextareaHTMLAttributes<HTMLTextAreaElement>)
)) {
  const describedBy = error ? `${id}-error` : undefined;
  const cls = `${fieldBase} ${error ? "border-danger" : "border-line-2"}`;
  return (
    <div className="relative">
      {textarea ? (
        <textarea
          id={id}
          name={id}
          rows={5}
          placeholder={label}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${cls} resize-y`}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={id}
          name={id}
          placeholder={label}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cls}
          {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-1 text-sm text-ink-3 transition-all duration-300 ease-[var(--ease-out-expo)] peer-placeholder-shown:top-7 peer-placeholder-shown:text-lg peer-focus:top-1 peer-focus:text-sm peer-focus:text-accent-soft"
      >
        {label}
        {optional && <span className="ml-2 text-ink-3">(facoltativo)</span>}
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const [data, setData] = useState<ContactPayload>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) => {
    const next = { ...data, [k]: v };
    setData(next);
    // Always revalidate: errors are only displayed for touched fields, and stale ones must not linger.
    setErrors(validateContact(next));
  };
  const blur = (k: keyof ContactPayload) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateContact(data));
  };
  const shown = (k: keyof ContactErrors) => (touched[k] ? errors[k] : undefined);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = validateContact(data);
    setErrors(v);
    setTouched({ name: true, email: true, projectType: true, message: true, consent: true });
    if (Object.keys(v).length) {
      const first = Object.keys(v)[0];
      const el = formRef.current?.querySelector<HTMLElement>(
        first === "projectType" ? 'input[name="projectType"]' : `[name="${first}"]`,
      );
      el?.focus();
      return;
    }
    // Static builds (e.g. GitHub Pages preview) have no server: say so instead of pretending to send.
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") {
      setStatus("not_configured");
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { code?: string; errors?: ContactErrors };
      if (res.ok && json.code === "ok") {
        setStatus("sent");
        setData(empty);
        setTouched({});
      } else if (json.code === "not_configured") setStatus("not_configured");
      else if (json.code === "invalid" && json.errors) {
        setErrors(json.errors);
        setStatus("idle");
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  return (
    <section id="contatti" aria-labelledby="contatti-title" className="relative border-t border-line bg-bg-2">
      <div className="wrap grid gap-16 py-24 md:grid-cols-12 md:py-36">
        <div className="md:col-span-4">
          <h2 id="contatti-title" className="display text-[clamp(2.2rem,4.2vw,3.8rem)]">
            <MaskLines lines={["Scrivici."]} />
          </h2>
          <Reveal delay={0.1} className="mt-8 max-w-[36ch] space-y-5 leading-relaxed text-ink-2">
            <p>Bastano poche righe: cosa fai, cosa vorresti migliorare e, se lo sai già, che tipo di strumento hai in mente.</p>
            <p>Leggiamo ogni richiesta e ti ricontattiamo per approfondire. La prima conversazione non ti impegna in nulla.</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-10 border-t border-line pt-6 text-sm">
            <p className="text-ink-3">Email diretta</p>
            {site.contact.email ? (
              <a href={`mailto:${site.contact.email}`} className="link-draw mt-1 inline-block text-lg text-ink">
                {site.contact.email}
              </a>
            ) : (
              <p className="mt-1 text-lg text-ink-2">Da definire</p>
            )}
          </Reveal>
        </div>

        <form
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          aria-describedby="form-note"
          className="md:col-span-7 md:col-start-6"
        >
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <Field
              id="name"
              label="Nome e cognome"
              autoComplete="name"
              value={data.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => blur("name")}
              error={shown("name")}
              required
            />
            <Field
              id="email"
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={data.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={() => blur("email")}
              error={shown("email")}
              required
            />
            <div className="sm:col-span-2">
              <Field
                id="company"
                label="Attività o azienda"
                optional
                autoComplete="organization"
                value={data.company}
                onChange={(e) => set("company", e.target.value)}
              />
            </div>
          </div>

          <fieldset
            className="mt-12"
            aria-describedby={shown("projectType") ? "projectType-error" : undefined}
            aria-invalid={!!shown("projectType")}
          >
            <legend className="mb-4 text-sm text-ink-3">Tipo di progetto</legend>
            <div className="flex flex-wrap gap-2">
              {projectTypes.map((t) => (
                <label
                  key={t}
                  className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                    data.projectType === t
                      ? "border-accent bg-accent text-white"
                      : "border-line-2 text-ink-2 hover:border-ink-3 hover:text-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="projectType"
                    value={t}
                    checked={data.projectType === t}
                    onChange={() => {
                      setTouched((x) => ({ ...x, projectType: true }));
                      set("projectType", t);
                    }}
                    className="sr-only"
                  />
                  {t}
                </label>
              ))}
            </div>
            {shown("projectType") && (
              <p id="projectType-error" className="mt-3 text-sm text-danger">
                {shown("projectType")}
              </p>
            )}
          </fieldset>

          <div className="mt-10">
            <Field
              id="message"
              textarea
              label="Il tuo progetto"
              value={data.message}
              onChange={(e) => set("message", e.target.value)}
              onBlur={() => blur("message")}
              error={shown("message")}
              required
            />
          </div>

          {/* Honeypot */}
          <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="website">Lascia vuoto questo campo</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={data.website}
              onChange={(e) => set("website", e.target.value)}
            />
          </div>

          <div className="mt-8">
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-2">
              <input
                type="checkbox"
                name="consent"
                checked={data.consent}
                onChange={(e) => {
                  setTouched((x) => ({ ...x, consent: true }));
                  set("consent", e.target.checked);
                }}
                aria-invalid={!!shown("consent")}
                aria-describedby={shown("consent") ? "consent-error" : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-accent)]"
              />
              <span>
                Ho letto l&apos;
                <Link href="/privacy" className="text-ink underline">
                  informativa privacy
                </Link>{" "}
                e acconsento all&apos;uso dei dati per ricevere una risposta.
              </span>
            </label>
            {shown("consent") && (
              <p id="consent-error" className="mt-2 text-sm text-danger">
                {shown("consent")}
              </p>
            )}
          </div>

          <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <Button type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
              {status === "sending" ? "Invio in corso…" : "Invia la richiesta"}
            </Button>
            <p id="form-note" className="text-sm text-ink-3">
              Tutti i campi sono obbligatori, tranne l&apos;azienda.
            </p>
          </div>

          <div ref={statusRef} tabIndex={-1} aria-live="polite" className="mt-8 outline-none">
            <AnimatePresence mode="wait">
              {status !== "idle" && status !== "sending" && (
                <motion.div
                  key={status}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`rounded-md border p-5 text-sm leading-relaxed ${
                    status === "sent" ? "border-ok/40 text-ink" : "border-line-2 text-ink-2"
                  }`}
                >
                  {status === "sent" && (
                    <p>
                      <strong className="text-ok">Richiesta inviata.</strong> Grazie, ti ricontatteremo all&apos;indirizzo
                      che hai indicato.
                    </p>
                  )}
                  {status === "not_configured" && (
                    <p>
                      <strong className="text-ink">Il messaggio non è stato inviato.</strong> L&apos;invio del modulo non
                      è ancora attivo su questo sito. I tuoi dati sono rimasti nei campi: puoi riprovare più tardi.
                    </p>
                  )}
                  {status === "error" && (
                    <p>
                      <strong className="text-danger">Invio non riuscito.</strong> Controlla la connessione e riprova:
                      i dati sono ancora nel modulo.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </section>
  );
}
