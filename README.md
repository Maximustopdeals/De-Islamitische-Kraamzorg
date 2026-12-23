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


## Environment Variables & API Keys – Mandatory Validation

Bij iedere integratie met externe API's (zoals Resend, Stripe, Supabase of andere diensten) moet de configuratie van omgevingsvariabelen expliciet worden gecontroleerd voordat uitgebreid debuggen begint.

### 1. Naam en waarde strikt gescheiden houden

Controleer altijd dat de variabelenaam en de variabelewaarde niet door elkaar zijn gehaald.

**Correct in Vercel:**

- Name: `RESEND_API_KEY`
- Value: `re_...` (uitsluitend de volledige API-key)

**Fout:**

- Value: `RESEND_API_KEY: re_...`
- Value: `RESEND_API_KEY=re_...`

De waarde mag nooit de variabelenaam, een dubbele punt of andere toelichting bevatten.

### 2. Lokale configuratie controleren

In `.env.local` moet de variabele exact deze structuur hebben:

```env
RESEND_API_KEY=re_uw_volledige_api_key
```

Geen dubbele punt, geen extra variabelenaam in de waarde en geen onnodige tekens.

### 3. Vercel-configuratie controleren

Controleer bij API-problemen eerst:

- De exacte naam van de omgevingsvariabele.
- Of de waarde uitsluitend de API-key bevat.
- Of de volledige sleutel is ingevoerd.
- Of de variabele voor de juiste omgeving beschikbaar is (Production, Preview of Development).
- Of na een wijziging een nieuwe deployment is uitgevoerd.

### 4. Veiligheid

- Toon of deel nooit volledige API-keys.
- Plaats API-keys nooit in client-side code.
- Log nooit geheime waarden.
- Controleer sleutels uitsluitend via veilige validatie of een API-test.

### 5. Verplichte eerste diagnose

Wanneer een externe API `401`, `403`, `invalid API key` of een vergelijkbare authenticatiefout retourneert, controleer dan eerst de naam en inhoud van de omgevingsvariabele.

Ga niet direct over tot wijzigingen aan de API-route, e-mailtemplates, DNS-records of frontend wanneer de authenticatieconfiguratie nog niet is uitgesloten.

**Doel:** eerst de eenvoudige configuratiefouten uitsluiten, daarna pas diepgaand technisch debuggen.