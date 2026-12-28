# CLAUDE.md — Sito Filarmonica Poirinese

Sito ufficiale della **Filarmonica Poirinese A.P.S.**, banda musicale di Poirino (TO) fondata nel 1810.
Produzione: **https://www.filarmonicapoirinese.it** (sempre con `www`; il dominio nudo fa redirect 307 al www).
Repo: `github.com/delboscosimone/filarmonicapoirinese` — branch `main` = produzione (deploy automatico Vercel a ogni push).

## Stack (versioni installate)

| Pacchetto | Versione | Note |
|---|---|---|
| next | 16.2.4 (Turbopack) | App Router, `params` async |
| react / react-dom | 18.3.1 | |
| typescript | 5.9.3 | `strict: true`, alias `@/*` → root |
| tailwindcss | 3.4.19 | + postcss 8.5, autoprefixer 10.5 |
| @supabase/supabase-js | 2.105.1 | database + storage |
| qrcode | 1.5.4 | usato (import dinamico) per i QR PNG |
| qrcode.react | 3.2.0 | **non usato** in nessun file |
| Node (sviluppo locale) | 25.x | |

## Albero dei file

```
app/
  layout.tsx              Layout root: metadata SEO/OpenGraph, JSON-LD MusicGroup, font Google
  globals.css             Base, bottoni .btn-red/.btn-outline, animazioni, .ornament, .noise
  page.tsx                Homepage (hero, Chi Siamo, Bandina, Attività, Galleria, Contatti WhatsApp) — force-dynamic, legge site_settings
  not-found.tsx           Pagina 404
  robots.ts               robots.txt (disallow /admin e /api/)
  sitemap.ts              sitemap.xml dinamica (home, galleria, eventi pubblicati)
  icon.png, apple-icon.png Favicon
  galleria/page.tsx       Elenco eventi pubblicati (card col ritaglio scelto) — force-dynamic
  media/[slug]/page.tsx   Pagina evento (destinazione QR): foto → altri link → video; generateMetadata per anteprime
  media/[slug]/QRShare.tsx  (client) Copia link, condividi, QR scaricabile
  media/[slug]/VideoGrid.tsx (client) Griglia miniature YouTube con modale
  admin/page.tsx          (client) Pannello admin: login, CRUD sezioni, QR, impostazioni sito
  api/auth/route.ts       POST login → cookie admin-token
  api/auth/check/route.ts GET stato login
  api/logout/route.ts     POST cancella cookie
  api/media/route.ts      GET elenco sezioni, POST crea sezione
  api/media/[id]/route.ts PUT modifica, DELETE elimina sezione
  api/settings/route.ts   GET impostazioni, PUT salva impostazioni
  api/upload/route.ts     POST upload immagine nel bucket thumbnails
components/
  Navbar.tsx              (client) Barra fissa + menu mobile
  Footer.tsx              Footer con dati associazione (C.F., sede, email) e social
  ImageCropUpload.tsx     (client) Copertina: URL o upload con ritaglio (16:9, 4:3, 1:1, 3:4, 9:16) → /api/upload
  LinkImageUpload.tsx     (client) Anteprima per i link "foto", stesso ritaglio → /api/upload
lib/
  supabase.ts             Client `supabase` (anon) e `supabaseAdmin` (service role, fallback anon)
  auth.ts                 makeToken / verifyToken (sha256 di password + ADMIN_SECRET)
  types.ts                MediaLink, MediaSection, BandinaContact, SiteSettings, defaultSettings
public/
  logo-filarmonica.png    Logo (in realtà JPEG su sfondo nero → serve mixBlendMode 'screen')
  logo-bandina.png        Logo Bandina (idem, JPEG)
  og-image.jpg            Immagine OpenGraph di default 1200×630
supabase-schema.sql       Schema DB (vedi sotto: NON è completo)
next.config.mjs           images.remotePatterns: *.supabase.co, *.googleusercontent.com
tailwind.config.ts        Palette e font (vedi Design)
.env.local.example        Modello variabili (solo nomi e segnaposto)
```

## Pagine

| Route | Tipo | Dati |
|---|---|---|
| `/` | server, `force-dynamic` | `site_settings` (direttore, contatti Bandina) via client anon |
| `/galleria` | server, `force-dynamic` | `media_sections` con `is_published = true`, ordinate per `event_date` desc |
| `/media/[slug]` | server, `force-dynamic` | sezione per slug via client **anon** (vedi Problemi noti) |
| `/admin` | client, statica | tutto via API; nessun link pubblico, protetta solo da password |

## API

Autenticazione admin = cookie `admin-token` (httpOnly, sameSite strict, secure in produzione, 7 giorni) verificato con `verifyToken`.

| Metodo e route | Auth | Input | Output |
|---|---|---|---|
| `POST /api/auth` | no | JSON `{ password }` | 200 `{success}` + cookie · 401 password errata · 503 senza ADMIN_PASSWORD |
| `GET /api/auth/check` | cookie | — | `{ authenticated: boolean }` |
| `POST /api/logout` | no | — | `{success}`, cancella cookie |
| `GET /api/media` | opzionale | — | array `MediaSection`: tutte se admin, solo pubblicate altrimenti |
| `POST /api/media` | sì | JSON sezione (`title`, `slug` obbligatori, slug `^[a-z0-9-]+$`) | 201 sezione · 400 · 409 slug duplicato |
| `PUT /api/media/[id]` | sì | JSON con i campi da cambiare | sezione aggiornata |
| `DELETE /api/media/[id]` | sì | — | `{success}` |
| `GET /api/settings` | no | — | oggetto `{ chiave: valore }` da `site_settings` |
| `PUT /api/settings` | sì | JSON `{ chiave: valore, ... }` (upsert per chiave) | `{success}` |
| `POST /api/upload` | sì | multipart `file` (JPEG già ritagliato dal browser) | `{ url }` pubblico nel bucket `thumbnails` |

## Database (Supabase)

**`media_sections`** — `id uuid pk`, `title text not null`, `slug text unique not null`, `description text`,
`type text check in (foto, video, misto) default misto`, `links jsonb default []` (array di `MediaLink`:
`label`, `url`, `type` foto/video/altro, `preview_url?`, `preview_ratio?`), `thumbnail_url text`,
`thumbnail_ratio text` (es. `16/9`), `video_layout text` (`large`|`grid`), `event_date date`,
`is_published boolean default true`, `created_at`, `updated_at` (trigger `set_updated_at`).
RLS attiva, policy `public_read`: SELECT solo `is_published = true`. Scritture solo via service role.

**`site_settings`** — `key text pk`, `value jsonb`. Chiavi usate: `direttore` (stringa), `bandina_contacts`
(array `{id, name, role, phone, message}`). RLS attiva, policy `public_read_settings`: SELECT per tutti.

**Storage** — bucket pubblico `thumbnails`, file `thumbnail-<timestamp>.jpg`, scritti dal server col service role.

⚠️ `supabase-schema.sql` oggi **non** ricrea tutto: mancano `thumbnail_ratio`, `video_layout` e il bucket
`thumbnails`; trigger e policy non sono rieseguibili. Va completato prima di affidarcisi.

## Variabili d'ambiente (solo nomi — mai i valori nei file tracciati)

| Nome | Dove è usata | Note |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `lib/supabase.ts` | Solo `https://<ref>.supabase.co`, **senza** `/rest/v1`. Obbligatoria anche in build |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `lib/supabase.ts` | Obbligatoria anche in build |
| `SUPABASE_SERVICE_ROLE_KEY` | `lib/supabase.ts` | Solo server. Se manca si ricade in silenzio sulla anon (le scritture falliscono) |
| `ADMIN_PASSWORD` | `lib/auth.ts`, `app/api/auth/route.ts` | Password del pannello |
| `ADMIN_SECRET` | `lib/auth.ts` | Sale del token; ha un fallback scritto nel codice |
| `NEXT_PUBLIC_SITE_URL` | `app/media/[slug]/page.tsx`, `app/admin/page.tsx` | **Con www**. Incorporata in build nel bundle admin |
| `NODE_ENV` | `app/api/auth/route.ts` | Flag `secure` del cookie |

L'URL `https://www.filarmonicapoirinese.it` è anche scritto a mano in `layout.tsx`, `robots.ts` e `sitemap.ts`.
In locale servono tutte in `.env.local` (ignorato da git). Su Vercel: Settings → Environment Variables.

## Design

- Colori: nero `#080808` (bg), surface `#111111`, bordi `#222222`, rosso `#B22222`, oro `#C9A84C`,
  crema `#F0EBE0`, muted `#7A6A58`, blu Bandina `#3B82F6`, verde WhatsApp `#25D166`. Sono in `tailwind.config.ts`
  (`bg`, `surface`, `border`, `red`, `gold`, `cream`, `muted`, `blue-band`).
- Font: Playfair Display (titoli), EB Garamond (testo), Cinzel (etichette/UI maiuscole con letter-spacing).
- Loghi sempre con `style={{ mixBlendMode: 'screen' }}` (sono JPEG su fondo nero).
- Stile: quasi tutto inline `style={{...}}` + utility Tailwind; bottoni `.btn-red` / `.btn-outline`;
  ornamenti ♩ ❧ e divisori sottili; bordi quasi squadrati (`radius 2px`).
- Il form admin usa le classi `.admin-label` / `.admin-input` definite in `admin/page.tsx` (style jsx global).

## Errori già risolti — NON reintrodurre

1. `NEXT_PUBLIC_SUPABASE_URL` non deve contenere `/rest/v1`.
2. Nelle route dinamiche `params` è `Promise<{ slug: string }>` (o `{ id }`) e va letto con `await`.
3. L'upload delle immagini passa dal server (`/api/upload`), mai direttamente dal browser a Supabase.
4. `NEXT_PUBLIC_SITE_URL` deve avere il `www`, altrimenti l'anteprima WhatsApp mostra la homepage invece dell'evento.
5. `app/page.tsx` usa `export const dynamic = 'force-dynamic'` per leggere le impostazioni aggiornate.
6. Nelle pagine evento le foto vanno prima dei video; un evento non pubblicato resta raggiungibile dal link
   diretto; la card in galleria segue il formato di ritaglio scelto per la copertina (`thumbnail_ratio`).

## Comandi

```bash
npm install          # dipendenze
npm run dev          # sviluppo su http://localhost:3000 (serve .env.local)
npm run build        # build di produzione: va eseguita dopo ogni modifica
npm run start        # serve la build
npm run typecheck    # tsc --noEmit
```

- ESLint non è configurato (`next lint` non esiste più in Next 16): il controllo è `npm run typecheck` + build.
- Senza `.env.local` la build fallisce con `supabaseUrl is required`. Per una prova senza segreti (dati vuoti):
  `NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x npm run build`.
- `tsconfig.json` è già nella forma che Next 16 scrive da solo: se una build lo modifica di nuovo, va capito perché.
- Deploy: push su `main` → Vercel in produzione. Esito del deploy leggibile da GitHub:
  `gh api repos/delboscosimone/filarmonicapoirinese/deployments` e relativi `statuses`.
- Gli URL `*.vercel.app` sono protetti da login Vercel: la verifica si fa su www.filarmonicapoirinese.it.
- SQL: SQL Editor di Supabase, lo esegue Simone. Variabili: pannello Vercel, le imposta Simone.

## Accessi (stato al 28/12/2026)

- Repo di `delboscosimone`; da questo Mac `gh` è autenticato come `orentait`, collaboratore con permesso push.
- Le CLI `vercel` e `supabase` del Mac sono collegate a Orenta, non a questo progetto: non usarle qui.
- Progetto previsto in futuro sugli account della Filarmonica (GitHub, Vercel, Supabase): aggiornare questa sezione.

## Regole di lavoro

- Rispondere in italiano, in modo diretto.
- Prima di ogni modifica dire in due righe cosa si cambia e in quali file.
- Dopo ogni modifica eseguire `npm run build`: un lavoro con build fallita non è finito.
- Non leggere, stampare o committare `.env.local`; mai chiavi o password in file tracciati.
- Commit piccoli, messaggi chiari in italiano. Push su `main` **solo su richiesta esplicita** (va subito in produzione).
- Se serve SQL su Supabase o una variabile su Vercel: dare lo script o i passaggi pronti e aggiornare `supabase-schema.sql`.
- Aggiornare questo file quando cambiano struttura, schema o convenzioni.
