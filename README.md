# PICA — Maison di Orologeria

Web application vetrina dark luxury e dashboard amministrativa `/admin` per **PICA**, progettata per girare su **Vercel (Hobby Free)** e **Cloudflare R2** senza database esterni e con consumo di banda Vercel prossimo allo zero per i media.

## Caratteristiche Principali

- **Identità PICA:** simbolo geometrico ufficiale in SVG vettoriale `<PicaLogo />` con gradiente metallico Champagne Gold e `src/app/icon.svg`.
- **Sfondo WebGL Procedurale:** shader GLSL leggero *Nero Marquina Architettonico* in `Three.js` (lastre quadrate, fughe sottili, venature organiche, riflesso diagonale reattivo a cursore/scroll e micro-alone cromatico del quadrante attivo).
- **Hero 3D — Kinetic Dial Vault:** teca in vetro zaffiro con tilt 3D smorzato e transizione **Dial Morph** a fascio di luce/iris che valorizza l'inquadratura coerente 1:1 dei segnatempo PICA.
- **Galleria 3D Interattiva & Quick-View:** card Apple Liquid Glass con tilt reattivo, riflesso speculare e modale Quick-View con CTA diretta WhatsApp precompilata con il nome esatto dell'orologio.
- **Dashboard `/admin` Protetta:** autenticazione JWT `HttpOnly` (`SameSite=Strict`, confronto password timing-safe, anti-bruteforce), compressione WebP client-side via Canvas, upload diretto Browser → Cloudflare R2 tramite Presigned PUT URLs, CRUD completo, riordino e rimozione automatica delle immagini obsolete.
- **Modalità Fallback Locale:** avvio immediato in locale senza configurare R2 grazie al catalogo dimostrativo curato e storage locale in `.local-storage/`.

## Avvio Locale

```bash
npm install
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000) per la vetrina e [http://localhost:3000/admin](http://localhost:3000/admin) per la dashboard.

## Deploy su Vercel + Cloudflare R2

Segui la guida completa in [`SETUP_R2_VERCEL.md`](./SETUP_R2_VERCEL.md) (Environment Variables, regola CORS JSON esatta per R2 e collegamento Custom Domain).
