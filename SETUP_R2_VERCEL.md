# Guida al Deploy — PICA su Vercel (Hobby Free) + Cloudflare R2

Questa guida spiega passo dopo passo come configurare **Cloudflare R2** e **Vercel** affinché la vetrina **PICA** e la dashboard `/admin` funzionino a **zero database esterni** e con **consumo di banda Vercel prossimo allo zero** per tutte le immagini del catalogo.

---

## Architettura Zero Banda

1. Le fotografie degli orologi vengono **compresse nel browser in WebP** (qualità `0.88`, max `1200px` lato lungo) prima dell'invio.
2. La route `/api/admin/presign` genera un **Presigned PUT URL** valido `60s`. Il browser invia il file WebP **direttamente a Cloudflare R2** (`PUT`): nessun byte di immagine transita mai attraverso le Serverless Functions di Vercel.
3. In `next.config.ts` è impostato `images: { unoptimized: true }`: le immagini della vetrina vengono scaricate direttamente dal dominio pubblico di Cloudflare R2 (`NEXT_PUBLIC_R2_PUBLIC_URL`), evitando l'Image Optimization proxy di Vercel.
4. Tutti i metadati del catalogo e i contatti globali (WhatsApp, Email, Instagram, payoff Hero) risiedono nel file `catalog.json` dentro lo stesso bucket R2. Ogni salvataggio da `/admin` aggiorna `catalog.json` e invoca `revalidatePath('/')`.

---

## 1. Configurazione Bucket Cloudflare R2

### 1.1 Creazione del Bucket
1. Accedi alla dashboard **Cloudflare** → **R2 Object Storage**.
2. Clicca **Create bucket**.
3. Assegna un nome (es. `pica-watch-media`), mantieni location **Automatic** (o **Western Europe (WEUR)**) e conferma.
4. Copia il tuo **Account ID** Cloudflare (visibile nella barra laterale destra della pagina panoramica R2).

### 1.2 Collegare un Dominio / Sottodominio Pubblico a R2 (Consigliato)
Per ottenere caching CDN globale Cloudflare gratuito e URL puliti (es. `https://media.picawatch.it/watches/...`):

1. Apri il bucket `pica-watch-media` → scheda **Settings**.
2. Nella sezione **Public Access → Custom Domains**, clicca **Connect Domain**.
3. Inserisci un sottodominio appartenente a una zona DNS gestita su Cloudflare (es. `media.picawatch.it`) e clicca **Continue** → **Connect Domain**.
4. Cloudflare creerà automaticamente il record DNS e il certificato TLS.
5. Usa `https://media.picawatch.it` (senza slash `/` finale) come valore di `NEXT_PUBLIC_R2_PUBLIC_URL`.

> **Alternativa rapida (senza dominio personalizzato):** nella stessa scheda **Settings → Public Development URL**, puoi abilitare temporaneamente `r2.dev` e copiare l'URL `https://pub-xxxxxxxx.r2.dev` come `NEXT_PUBLIC_R2_PUBLIC_URL`. Per la produzione è sempre preferibile un Custom Domain.

### 1.3 Regola CORS JSON Esatta per Upload Diretto dal Browser (`PUT`)
Nella scheda **Settings → CORS Policy** del bucket R2, clicca **Add CORS policy** e incolla esattamente questo JSON sostituendo `https://tuodominio.it` e `https://pica-watch.vercel.app` con i tuoi domini reali:

```json
[
  {
    "AllowedOrigins": [
      "https://tuodominio.it",
      "https://www.tuodominio.it",
      "https://pica-watch.vercel.app",
      "http://localhost:3000"
    ],
    "AllowedMethods": [
      "PUT",
      "GET",
      "HEAD"
    ],
    "AllowedHeaders": [
      "content-type",
      "Content-Type"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

> **Importante:** assicurati che `AllowedOrigins` corrisponda esattamente allo schema (`https://`) e all'host del sito Vercel senza slash finale.

### 1.4 Creazione Chiavi API R2 (Principio del Minimo Privilegio)
1. In **R2 Object Storage**, clicca **Manage R2 API Tokens** → **Create API token**.
2. Nome token: `pica-vercel-catalog`.
3. **Permissions:** seleziona **Object Read & Write**.
4. **Specify bucket(s):** seleziona **Apply to specific buckets only** → scegli esclusivamente `pica-watch-media`.
5. Conferma e copia subito i due valori mostrati una sola volta:
   - `Access Key ID` → `R2_ACCESS_KEY_ID`
   - `Secret Access Key` → `R2_SECRET_ACCESS_KEY`

---

## 2. Environment Variables su Vercel

Apri il progetto su **Vercel → Settings → Environment Variables** e aggiungi le seguenti variabili (selezionando **Production** e, se desiderato, **Preview**):

| Variabile | Tipo | Descrizione / Esempio |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD` | Secret (solo server) | Password robusta per l'accesso a `/admin` (es. frase lunga alfanumerica) |
| `JWT_SECRET` | Secret (solo server) | Chiave casuale di almeno 32 caratteri per firmare i cookie HttpOnly JWT |
| `R2_ACCOUNT_ID` | Secret (solo server) | ID account Cloudflare (32 caratteri esadecimali) |
| `R2_ACCESS_KEY_ID` | Secret (solo server) | Access Key ID del token R2 |
| `R2_SECRET_ACCESS_KEY` | Secret (solo server) | Secret Access Key del token R2 |
| `R2_BUCKET_NAME` | Config | Nome esatto del bucket R2 (es. `pica-watch-media`) |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | Public | URL pubblico del bucket senza slash finale (es. `https://media.picawatch.it`) |

### Come generare `JWT_SECRET` in modo sicuro
Da terminale (macOS / Linux / Git Bash):
```bash
openssl rand -base64 48
```
Oppure con Node.js (Windows PowerShell / qualsiasi OS):
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

> **Sicurezza:** nessuna variabile priva del prefisso `NEXT_PUBLIC_` viene mai inclusa nel bundle JavaScript lato client. In produzione su Vercel, se `ADMIN_PASSWORD` o `JWT_SECRET` non sono impostate, `/api/admin/login` risponde in modalità fail-closed (`503`) impedendo qualsiasi accesso non configurato.

---

## 3. Deploy su Vercel (Piano Hobby Free)

1. Importa il repository GitHub `indiedeveloperGPU/pica_watch` su [vercel.com/new](https://vercel.com/new).
2. Framework Preset: **Next.js** (rilevato automaticamente).
3. Inserisci tutte le 7 Environment Variables della tabella precedente.
4. Clicca **Deploy**.

---

## 4. Prima Configurazione Post-Deploy (`/admin`)

1. Apri `https://tuodominio.it/admin` e accedi con la `ADMIN_PASSWORD` configurata.
2. Verifica nel badge in alto a sinistra che lo storage attivo risulti **`Cloudflare R2`**.
3. Apri la scheda **Impostazioni Vetrina** e aggiorna:
   - **Numero WhatsApp** (formato internazionale senza `+`, es. `393331234567`).
   - **Email Concierge** (es. `concierge@picawatch.it`).
   - **Payoff Hero** e **Link Instagram** (opzionale).
4. Clicca **Salva Impostazioni**: verrà creato automaticamente `catalog.json` sul bucket R2 e la vetrina `/` sarà revalidata istantaneamente.
5. Dalla scheda **Catalogo**, carica i tuoi orologi reali 1:1 (convertiti automaticamente in WebP e inviati direttamente a R2).

---

## 5. Sviluppo Locale (Modalità Fallback Automatica)

Se esegui il progetto in locale senza creare `.env.local`:

```bash
npm install
npm run dev
```

- L'app attiva automaticamente la **Modalità Locale Dev**: legge e salva i dati in `.local-storage/catalog.local.json` (ignorato da Git) con 4 orologi dimostrativi pre-caricati in `public/demo/`.
- Password di sviluppo predefinita quando `ADMIN_PASSWORD` non è impostata in locale: `pica-admin-2026` (disabilitata automaticamente su Vercel).
- Per testare R2 anche in locale, copia `.env.example` in `.env.local` e compila le chiavi R2.
