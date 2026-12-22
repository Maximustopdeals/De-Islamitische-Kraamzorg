# De Islamitische Kraamzorg

Website van De Islamitische Kraamzorg, gebouwd met Next.js 16, React en TypeScript.

## Technologie

- Next.js 16 met App Router
- React 19
- TypeScript
- CSS met een eigen designsysteem
- Playfair Display en Inter via `next/font`
- `next/image` voor afbeeldingen
- Resend voor transactionele e-mail

## Pagina's

| Route | Inhoud |
|---|---|
| `/` | Home |
| `/kraamzorg` | Diensten, werkwijze, kosten en veelgestelde vragen |
| `/over-ons` | Over Nadia, missie en werkwijze |
| `/reviews` | Reviews en Google Reviews-widget |
| `/contact` | Contactformulier, telefoon, e-mail en WhatsApp |
| `/utrecht` | Werkgebied Utrecht en omgeving |
| `/gorinchem` | Werkgebied Gorinchem en omgeving |
| `/utrecht-2` | Oude URL |

## Projectstructuur

```text
src/
├── app/
│   ├── api/
│   │   └── contact/
│   │       └── route.ts
│   ├── contact/
│   ├── gorinchem/
│   ├── kraamzorg/
│   ├── over-ons/
│   ├── reviews/
│   ├── utrecht/
│   ├── utrecht-2/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
└── lib/
    └── site.ts

public/
scripts/
```

## Contactformulier en e-mail

Het contactformulier verstuurt aanvragen via de eigen Next.js API-route:

`src/app/api/contact/route.ts`

Resend verzorgt de transactionele e-mail:

- Interne aanmelding naar `info@deislamitischekraamzorg.nl`.
- Automatische ontvangstbevestiging naar de aanvrager.

De Resend API-key wordt server-side opgeslagen in de omgevingsvariabele:

`RESEND_API_KEY`

Plaats deze variabele lokaal in `.env.local` en configureer deze voor de productieomgeving in Vercel.

De API-key mag nooit in de clientcode of Git-repository worden opgenomen.

## Ontwikkeling

Installeer de afhankelijkheden:

```bash
npm install
```

Start de ontwikkelserver:

```bash
npm run dev
```

Open vervolgens:

`http://localhost:3000`

## Controles en productiebuild

Voer vóór een deployment de volgende controles uit:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

De productiebuild genereert de statische export in `out/` en werkt vervolgens `dist/` bij via het post-buildscript.

## Deployment

De website wordt via GitHub en Vercel gedeployed.

Controleer na iedere deployment:

- De belangrijkste pagina's.
- Het contactformulier.
- De interne en automatische e-mailverzending.
- De sitemap en robots.txt.
- De mobiele weergave.
