# PICA — Maison di Orologeria

Web application vetrina dark luxury e dashboard amministrativa `/admin` per **PICA**, progettata per **Vercel (Hobby Free)** + **Cloudflare R2** senza database esterni e con consumo di banda Vercel prossimo allo zero per i media.

## Architettura SoC (Separation of Concerns)

Il codice è suddiviso per responsabilità così ogni modifica futura è rapida e isolata:

```text
src/
├── content/                 # Tutti i testi editoriali e percorsi asset statici (zero JSX)
│   ├── home.ts              # Hero, Maison, Eleganza, Dettaglio, Banner, Special Edition
│   ├── collezione.ts        # Intestazione /collezione, sezioni Classica/Special, Spedizione & Garanzia
│   ├── chi-siamo.ts         # Storia completa di Angelo Pica (/chi-siamo)
│   └── contacts.ts          # Sezione Contatti e testi Concierge WhatsApp
├── hooks/                   # Logica interattiva e animazioni riutilizzabili
│   ├── useSmoothScroll.ts   # Lenis + ScrollTrigger sync
│   ├── usePointerTilt.ts    # Tilt 3D smorzato + riflesso vetro zaffiro
│   └── useScrollReveal.ts   # Rivelazioni GSAP ScrollTrigger con reduced-motion
├── services/                # Client HTTP tipizzati per API amministrative
│   └── admin-api.ts
├── lib/                     # Infrastruttura server, storage R2, auth JWT e validazione Zod
│   ├── auth.ts              # Timing-safe password, rate limiter, cookie JWT HttpOnly
│   ├── storage.ts           # Adapter Cloudflare R2 + Fallback locale dev
│   ├── validation.ts        # Schemi Zod e helper URL WhatsApp/prezzi
│   ├── default-catalog.ts   # Catalogo ufficiale iniziale (10 orologi + contatti)
│   ├── image-compression.ts # Compressione WebP client-side via Canvas + PUT progress
│   └── revalidation.ts      # Invalidazione centralizzata ISR (/, /collezione, /chi-siamo, /admin)
├── types/
│   └── catalog.ts           # Contratti TypeScript del dominio
├── components/
│   ├── brand/               # PicaLogo (SVG 3 poligoni), MicroIntro
│   ├── effects/             # MarbleBackground + marble-shader.ts (GLSL)
│   ├── layout/              # PageShell, Navbar, ConciergeFooter
│   ├── pages/               # Compositori leggeri per /, /collezione, /chi-siamo
│   ├── sections/
│   │   ├── home/            # HeroDialVault, Maison, Elegance, CraftDetails, CollectionBanner, SpecialEdition
│   │   ├── collezione/      # GallerySection, WatchCard, QuickViewModal, ShippingWarrantySection
│   │   └── chi-siamo/       # ChiSiamoStory
│   └── admin/               # AdminLogin, AdminDashboard, AdminWatchList, AdminSettingsForm,
│                            # WatchEditorModal, WatchImageUploader, DeleteConfirmModal
└── app/                     # Next.js App Router (pagine SSR/ISR e route API)
```

### Guida rapida alle modifiche future
- **Cambiare un testo o un titolo:** modifica esclusivamente il file corrispondente in `src/content/`.
- **Cambiare catalogo iniziale / prezzi / link PayPal / contatti:** modifica `src/lib/default-catalog.ts` oppure agisci direttamente live dalla dashboard `/admin`.
- **Cambiare shader marmo o animazioni 3D:** intervieni solo in `src/components/effects/` o `src/hooks/`.
- **Cambiare stile di una singola sezione:** apri il singolo file in `src/components/sections/<pagina>/`.

## Avvio Locale

```bash
npm install
npm run dev
```

- Vetrina: [http://localhost:3000](http://localhost:3000)
- Collezione: [http://localhost:3000/collezione](http://localhost:3000/collezione)
- Chi Siamo: [http://localhost:3000/chi-siamo](http://localhost:3000/chi-siamo)
- Dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

## Deploy su Vercel + Cloudflare R2

Segui la guida completa in [`SETUP_R2_VERCEL.md`](./SETUP_R2_VERCEL.md).
