# Il sito di TTP

Siti web e landing page. Sito statico in Next.js, senza database e senza server.

## Cambiare le cose
- **Contatti, domande, testi per Google**: `src/contenuti.ts`. Un contatto vuoto compare come `[DA CONFERMARE]`.
- **Testi della pagina**: `src/app/page.tsx`
- **Scritte giganti "Il tuo sito"**: `src/componenti/TuoSito.tsx`
- **Prova personalizzabile**: `src/componenti/Prova.tsx`
- **Colori e spazi**: `src/app/globals.css`
- **Film iniziale**: `public/film/pc.mp4` e `telefono.mp4`, con l'ultima immagine in `fine-pc.webp` e `fine-telefono.webp`

## Provarlo
```
npm ci
npm run dev      # http://localhost:3000
npm run build    # crea il sito in ./out
```

## Pubblicarlo
Vedi `GO_LIVE.md`. Finché `ANTEPRIMA` è `true` i motori di ricerca non lo mostrano.

## Materiali
- Caratteri: Stack Sans Notch, Stack Sans Text, Zalando Sans Expanded, Young Serif. Licenza SIL OFL 1.1.
- 3D: three.js, licenza MIT (`public/oggetto/vendor/LICENSE-three.txt`).
- Le attività negli esempi sono inventate.
