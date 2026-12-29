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
| @puckeditor/core | 0.24.3 | editor visuale drag & drop (MIT). Ex `@measured/puck`, ora deprecato |
| @phosphor-icons/react | 2.1.10 | icone (import da `@phosphor-icons/react/dist/ssr`) |
| qrcode | 1.5.4 | usato (import dinamico) per i QR PNG |
| qrcode.react | 3.2.0 | **non usato** in nessun file |
| Node (sviluppo locale) | 25.x | |

## Albero dei file

```
app/
  layout.tsx              Layout root: metadata SEO/OpenGraph, JSON-LD MusicGroup, classiFont da lib/font.ts
  globals.css             Design system «Gran Cassa di sera»: contesti .notte/.manifesto, titoli, pulsanti, chip, modulo, menù (indice nel commento iniziale)
  page.tsx                Homepage: <Render> di Puck con la pagina pubblicata (o datiIniziali) — force-dynamic
  not-found.tsx           Pagina 404
  robots.ts               robots.txt (disallow /admin e /api/)
  sitemap.ts              sitemap.xml dinamica (home, galleria, privacy, eventi pubblicati)
  icon.png, apple-icon.png Favicon
  privacy/page.tsx        Informativa privacy (titolare, Vercel e Supabase, log dell'hosting, WhatsApp/email, YouTube dopo il clic, font locali); data «Ultimo aggiornamento» = lastModified in sitemap.ts
  galleria/page.tsx       Elenco eventi pubblicati (card col ritaglio scelto) — force-dynamic
  media/[slug]/page.tsx   Pagina evento (destinazione QR): foto → altri link → video; generateMetadata per anteprime
  media/[slug]/QRShare.tsx  (client) Copia link, condividi, QR scaricabile
  media/[slug]/VideoGrid.tsx (client) Miniature YouTube (griglia o grande) con modale: l'iframe si carica solo dopo il clic
  admin/layout.tsx        metadata noindex per tutto /admin
  admin/page.tsx          (client) Pannello admin: login, CRUD sezioni, QR, impostazioni sito, link all'editor
  admin/editor/page.tsx   (client) Editor visuale Puck; ?modo=naviga = sito a tutta pagina + pannello a destra
  api/auth/route.ts       POST login → cookie admin-token
  api/auth/check/route.ts GET stato login
  api/logout/route.ts     POST cancella cookie
  api/media/route.ts      GET elenco sezioni, POST crea sezione
  api/media/[id]/route.ts PUT modifica, DELETE elimina sezione
  api/settings/route.ts   GET impostazioni, PUT salva impostazioni
  api/upload/route.ts     POST upload immagine nel bucket thumbnails
components/
  Navbar.tsx              (client) Barra in alto (desktop) + menù in basso stile app (telefono); prop nessunaAttiva (404)
  CardEvento.tsx          Card evento della galleria (formato della copertina, tagliando della data); fotoInArrivo; esporta rapportoCopertina (righe giustificate della galleria)
  GranCassa.tsx           Gran cassa col logo (SVG), animata nell'hero
  Tiranti.tsx             Cucitura a V dei tiranti (bordo dei pannelli .manifesto, footer, Divisore)
  ModuloIscrizione.tsx    (client) Modulo età/strumento → messaggio WhatsApp precompilato per un contatto
  Social.tsx              Pulsanti Facebook e Instagram («Seguici»)
  icone.tsx, strumenti.tsx Icone SVG fatte a mano + STRUMENTI (Scuola), ALTRI_STRUMENTI_BANDA, SOLO_LEZIONI
  sezioni/*.tsx           Sezioni della homepage: ognuna esporta Props, xxxDefault e il componente (sono i blocchi dell'editor)
  editor/config.tsx       Config Puck: blocchi, campi, categorie, root = tema; datiIniziali = homepage di partenza
  editor/campi.tsx        (client) Campi personalizzati: colore, immagine (upload JPEG via /api/upload), testo dell'hero col contatore. Niente import da @puckeditor/core
  editor/leggibilita.tsx  (client) Campo «Leggibilità» del tema (createUsePuck): importato SOLO da admin/editor/page.tsx, se no Puck finisce nel bundle della home
  editor/contrasto.ts     Contrasto WCAG fra due colori (server e editor)
  editor/dizionario.ts    Interfaccia dell'editor in italiano
  Footer.tsx              Footer con dati associazione (C.F., sede, email) e social; esporta VOCI del menù (Navbar le importa da qui)
  ImageCropUpload.tsx     (client) Copertina: URL o upload con ritaglio (16:9, 4:3, 1:1, 3:4, 9:16) → /api/upload
  LinkImageUpload.tsx     (client) Anteprima per i link "foto", stesso ritaglio → /api/upload
lib/
  supabase.ts             Client `supabase` (anon) e `supabaseAdmin` (service role, fallback anon)
  auth.ts                 makeToken / verifyToken (sha256 di password + ADMIN_SECRET)
  types.ts                MediaLink, MediaSection, BandinaContact, SiteSettings, defaultSettings
  tema.ts                 Tema (colori, font, scale) → variabili CSS; temaDefault; FONT_DISPONIBILI e FONT_LOCALI
  font.ts                 I 10 font con next/font (serviti dal sito); classiFont su <html> (layout) e nell'anteprima dell'editor
  pagina.ts               getPaginaPubblicata (cache) e getTemaPubblicato, lette da layout e homepage
  pagina-chiavi.ts        CHIAVE_PAGINA / CHIAVE_BOZZA (usate anche nel browser)
  whatsapp.ts             whatsappUrl(phone, message)
  youtube.ts              getYouTubeId (solo host YouTube, ID di 11 caratteri), isYouTube = è un video
public/
  logo-filarmonica-trasparente.png, logo-bandina-trasparente.png  Loghi su fondo trasparente (in uso)
  logo-filarmonica.png, logo-bandina.png   Vecchi JPEG su fondo nero (non più usati)
  og-image.jpg            Immagine OpenGraph di default 1200×630
supabase-schema.sql       Schema DB (vedi sotto: NON è completo)
next.config.mjs           images.remotePatterns: *.supabase.co, *.googleusercontent.com, img.youtube.com (miniature dei video, scaricate dal server)
tailwind.config.ts        Palette e font (vedi Design)
.env.local.example        Modello variabili (solo nomi e segnaposto)
```

## Pagine

| Route | Tipo | Dati |
|---|---|---|
| `/` | server, `force-dynamic` | `site_settings.pagina_home` (Puck) + direttore, contatti, ultimi 3 eventi |
| `/galleria` | server, `force-dynamic` | `media_sections` con `is_published = true`, ordinate per `event_date` desc |
| `/media/[slug]` | server, `force-dynamic` | sezione per slug via `supabaseAdmin` (anche non pubblicata, con noindex) |
| `/admin` | client, statica | tutto via API; nessun link pubblico, protetta solo da password, noindex |
| `/admin/editor` | client, statica | editor visuale; dati da `/api/settings` e `/api/media`, salva con `PUT /api/settings` |

Il layout legge il tema pubblicato (`pagina_home.root.props`) e lo applica come variabili CSS su `<html>`: vale per tutte le pagine.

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
| `GET /api/settings` | no (admin vede anche le chiavi `*_bozza`) | — | oggetto `{ chiave: valore }` da `site_settings` |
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
(array `{id, name, role, phone, message}`), `pagina_home` (dati Puck pubblicati: `root.props` = tema, `content` = blocchi),
`pagina_home_bozza` (bozza salvata in automatico dall'editor). RLS attiva, policy `public_read_settings`: SELECT per tutti
(quindi la bozza è leggibile con la chiave anon anche se l'API la nasconde: non metterci dati riservati).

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

## Design («Gran Cassa di sera»)

- Specifica e indice delle classi: commento iniziale di `app/globals.css`. Colori di partenza (`temaDefault` in `lib/tema.ts`):
  notte `#171A2E`, portico `#262A45`, calce `#F3F1EC`, rosso `#C2362A`, ottone `#E8B84A`, fumo `#ABAABF`, azzurro Bandina `#3DAEEC`,
  verde WhatsApp `#1A7F45` (fisso).
- **Colori e font passano da variabili CSS** (`--c-sfondo`, `--c-superficie`, `--c-crema`, `--c-rosso`, `--c-oro`, `--c-muted`,
  `--c-blu` come terne RGB; `--f-titoli`, `--f-testo`, `--scala-titoli`, `--dim-testo`, `--raggio`), modificabili dall'editor.
  Nel codice usare `rgb(var(--c-oro))`, `var(--f-titoli)` o le classi Tailwind (`bg`, `surface`, `red`, `gold`, `cream`,
  `muted`, `blue-band`, `border`, `font-display`, `font-body`), mai gli esadecimali scritti a mano. `border` = calce al 14%
  (non c'è più un colore dei bordi nel tema).
- Contesti: `.notte` (default) e `.manifesto` (pannello chiaro, scambia i colori da solo); `--t-*` sono gli alias fissi.
- `versioneTema: 2` nel tema: i temi senza versione salvati coi vecchi default (Playfair, EB Garamond, 6px…) prendono i nuovi una
  volta sola, poi le scelte dell'editor restano.
- Spazi: `.sezione` usa `--passo`; due sezioni notte di fila si dividono con un filetto invece del doppio spazio.
  `--alt-header` (barra in alto) e `--alt-menu` (menù in basso del telefono) guidano padding e `scroll-padding`.
- Font: Big Shoulders (titoli, cifre grandi ≥ 22px) e Atkinson Hyperlegible Next (testo), più gli 8 a scelta dell'editor, tutti in
  `lib/font.ts` (next/font, mai Google dal browser). Lo zero di Atkinson è barrato e non si toglie con le feature OpenType: anni e mesi
  si scrivono in Big Shoulders (`font-display`); lo zero barrato resta solo in codice fiscale e CAP.
- Loghi: PNG trasparenti, niente più `mixBlendMode`.
- Niente emoji: icone Phosphor o le SVG di `components/icone.tsx`; le icone decorative hanno `aria-hidden`.
- Testi informali, in seconda persona; `**grassetto**` nei testi lunghi tramite `Paragrafi`.
- Menù in basso sul telefono con margine sotto per la barra del browser (`.bottom-nav`); sotto i 500px di altezza diventa compatto
  e la barra in alto scorre via.
- Il form admin usa le classi `.admin-label` / `.admin-input` definite in `admin/page.tsx` (style jsx global).

## Editor visuale (Puck)

- `/admin/editor`: blocchi a sinistra (Sezioni pronte, Struttura, Testi, Elementi), pagina al centro con PC/tablet/telefono
  e cornice del dispositivo, impostazioni a destra. Senza nessun blocco selezionato il pannello destro è «Stile del sito».
- La bozza si salva da sola in `pagina_home_bozza` (1,5 s dopo l'ultima modifica); **Pubblica** scrive `pagina_home` e il sito
  cambia subito (pagine dinamiche). «Scarta modifiche» rimette la bozza uguale alla pagina pubblicata.
- Per aggiungere un blocco: componente in `components/sezioni/` (Props + default) e voce in `components/editor/config.tsx`.
  Se si cambiano le props di un blocco esistente, le pagine già salvate hanno i vecchi nomi: mantenere compatibilità.
- I dati veri (eventi, contatti, direttore) e il tema (`tema`, per il contrasto della Sezione a colore scelto) arrivano ai blocchi
  via `metadata` (`DatiSito`), sia nell'editor sia nella homepage.
- Nell'editor l'anteprima è un iframe ma il codice gira nella finestra principale: la Navbar non vede lo scroll dell'iframe.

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
