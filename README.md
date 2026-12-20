# TTP — sito web

**TTP — Trust the Process.**
Sito di TTP, studio indipendente di sviluppo digitale: siti web, software su misura, AI e automazione.

## Avvio locale

Requisiti: Node.js 20.9+ (testato con Node 22).

```bash
npm install
cp .env.example .env.local   # facoltativo: vedi "Configurazione"
npm run dev                  # http://localhost:3000
```

Produzione:

```bash
npm run build
npm start
```

## Anteprima su GitHub Pages

```bash
npm run build:pages   # export statico in ./out, servito da /webTTP/
```

La pubblicazione è automatica: a ogni merge (o push) su `main` il workflow
`.github/workflows/deploy-pages.yml` ricostruisce il sito e aggiorna il branch `gh-pages`,
che GitHub Pages serve su https://gleon-ttp.github.io/webTTP/ (Settings → Pages → "Deploy from a branch",
branch `gh-pages`, cartella `/ (root)`). Si può anche avviare a mano dalla scheda Actions.

Nella versione statica non c'è server: il modulo contatti valida i dati ma avvisa che l'invio non è attivo.
Per l'invio reale serve un hosting con Node (es. Vercel) e le variabili descritte sotto.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 (token di colore in `src/app/globals.css`)
- Motion (ex Framer Motion) per reveal, menu e storytelling allo scroll
- Three.js per il monogramma 3D in hero, caricato in lazy dopo il primo paint
- Font: Archivo (asse di larghezza, titoli) + Manrope (testi), self-hosted via `next/font`

## Struttura

```
src/
  app/                 layout, pagina, privacy, cookie, 404, API, sitemap, robots, icone, OG image
  components/
    brand/Logo.tsx     monogramma TTP (SVG) e lockup
    hero/              hero + scena Three.js (mark-scene.ts)
    sections/          Intro, Servizi, Ecosistema, Approccio, Studio, CTA, Contatti
    ui/                pulsanti e animazioni di reveal
  lib/
    mark.ts            geometria del marchio, unica fonte per logo, favicon, OG e 3D
    site.ts            configurazione e segnaposto dei contatti
    contact.ts         validazione del modulo (condivisa client/server)
```

## Il marchio

TTP significa **Trust the Process**. Due T e una P costruite su un'unica linea superiore: un taglio
obliquo separa la prima T ("Trust") dal resto; la seconda T e la P condividono la stessa asta e formano
un'unica struttura ("the Process"), con la curva della P nel colore accento.
La geometria è in `src/lib/mark.ts` su una griglia di 48 unità con tratto 7: usare sempre quella.

Colori: fondo `#0B0D12`, superficie `#151922`, testo `#F5F7FA` / `#A7AFBD`, accento `#3678FF`.

## Configurazione

| Variabile | Obbligatoria | Uso |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | sì, in produzione | URL canonici, sitemap, robots, Open Graph |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | email mostrata nella sezione contatti |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | per inviare il modulo | consegna email tramite Resend |

Senza le variabili Resend il modulo valida i dati ma **non invia nulla**: l'API risponde 503
e il visitatore vede un messaggio esplicito. Per usare un altro servizio, modificare
`src/app/api/contact/route.ts`.

## Prima della pubblicazione

- Email, telefono e sede: `src/lib/site.ts` (oggi mostrano "da definire").
- Testi di Privacy Policy e Cookie Policy: `src/app/privacy` e `src/app/cookie` (oggi segnaposto).
- Dati legali dell'attività (ragione sociale, P.IVA) se richiesti: non sono stati inseriti.
- Dominio in `NEXT_PUBLIC_SITE_URL` e configurazione dell'invio del modulo.
