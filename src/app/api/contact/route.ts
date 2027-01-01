import { NextResponse } from "next/server";
import { Resend } from "resend";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_FROM = `${site.name} <info@deislamitischekraamzorg.nl>`;
const EMAIL_TO = site.email;

const BRAND = {
  primary: "#53372c",
  primaryDark: "#7a5545",
  secondary: "#f38d92",
  accent: "#febcbf",
  white: "#ffffff",
  lightBg: "#fef8f5",
  headerBg: "#fdf0f0",
  border: "#f1e5e1",
  text: "#4a4a4a",
};

const talenOpties = ["Nederlands", "Engels", "Arabisch", "Berbers", "Turks"];

const bevallingOpties = [
  "Thuisbevalling",
  "Ziekenhuis (poliklinisch)",
  "Ziekenhuis (klinisch)",
  "Geplande keizersnede",
  "Nog niet bekend",
];

const gevondenOpties = [
  "Google",
  "Facebook",
  "LinkedIn",
  "Familie en/of vrienden",
  "Anders",
];

interface ContactPayload {
  voornaam_meisjesnaam?: unknown;
  naam_partner?: unknown;
  straat_huisnummer?: unknown;
  postcode?: unknown;
  woonplaats?: unknown;
  email?: unknown;
  mobiel?: unknown;
  uitgerekende_datum?: unknown;
  hoeveelste_kind?: unknown;
  bevalling?: unknown;
  talen?: unknown;
  verloskundigepraktijk?: unknown;
  zorgverzekeraar?: unknown;
  aanvullende_informatie?: unknown;
  gevonden_via?: unknown;
  website?: unknown;
}

interface ValidatedContact {
  voornaam_meisjesnaam: string;
  naam_partner: string;
  straat_huisnummer: string;
  postcode: string;
  woonplaats: string;
  email: string;
  mobiel: string;
  uitgerekende_datum: string;
  hoeveelste_kind: string;
  bevalling: string;
  talen: string[];
  verloskundigepraktijk: string;
  zorgverzekeraar: string;
  aanvullende_informatie: string;
  gevonden_via: string;
}

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isObject(value: unknown): value is ContactPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validatePayload(
  payload: ContactPayload
): ValidatedContact | null {
  const voornaam_meisjesnaam = getString(payload.voornaam_meisjesnaam);
  const naam_partner = getString(payload.naam_partner);
  const straat_huisnummer = getString(payload.straat_huisnummer);
  const postcode = getString(payload.postcode);
  const woonplaats = getString(payload.woonplaats);
  const email = getString(payload.email).toLowerCase();
  const mobiel = getString(payload.mobiel);
  const uitgerekende_datum = getString(payload.uitgerekende_datum);
  const hoeveelste_kind = getString(payload.hoeveelste_kind);
  const bevalling = getString(payload.bevalling);
  const verloskundigepraktijk = getString(payload.verloskundigepraktijk);
  const zorgverzekeraar = getString(payload.zorgverzekeraar);
  const aanvullende_informatie = getString(payload.aanvullende_informatie);
  const gevonden_via = getString(payload.gevonden_via);

  const talen = Array.isArray(payload.talen)
    ? payload.talen.filter(
        (taal): taal is string =>
          typeof taal === "string" && talenOpties.includes(taal)
      )
    : [];

  const dateIsValid = (() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(uitgerekende_datum)) {
      return false;
    }

    const date = new Date(`${uitgerekende_datum}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === uitgerekende_datum
    );
  })();

  const requiredValues = [
    voornaam_meisjesnaam,
    naam_partner,
    straat_huisnummer,
    postcode,
    woonplaats,
    email,
    mobiel,
    uitgerekende_datum,
    bevalling,
    gevonden_via,
  ];

  if (
    requiredValues.some((value) => !value) ||
    !isValidEmail(email) ||
    !dateIsValid ||
    !bevallingOpties.includes(bevalling) ||
    !gevondenOpties.includes(gevonden_via) ||
    talen.length === 0 ||
    talen.length !== new Set(talen).size
  ) {
    return null;
  }

  const fieldLimits: Array<[string, number]> = [
    [voornaam_meisjesnaam, 150],
    [naam_partner, 150],
    [straat_huisnummer, 200],
    [postcode, 20],
    [woonplaats, 100],
    [email, 254],
    [mobiel, 40],
    [hoeveelste_kind, 100],
    [verloskundigepraktijk, 150],
    [zorgverzekeraar, 150],
    [aanvullende_informatie, 5000],
  ];

  if (fieldLimits.some(([value, max]) => value.length > max)) {
    return null;
  }

  return {
    voornaam_meisjesnaam,
    naam_partner,
    straat_huisnummer,
    postcode,
    woonplaats,
    email,
    mobiel,
    uitgerekende_datum,
    hoeveelste_kind,
    bevalling,
    talen,
    verloskundigepraktijk,
    zorgverzekeraar,
    aanvullende_informatie,
    gevonden_via,
  };
}

function createAdminEmail(contact: ValidatedContact) {
  const fields: Array<[string, string]> = [
    ["Naam aanvrager", contact.voornaam_meisjesnaam],
    ["Naam partner", contact.naam_partner],
    ["Straat en huisnummer", contact.straat_huisnummer],
    ["Postcode", contact.postcode],
    ["Woonplaats", contact.woonplaats],
    ["E-mailadres", contact.email],
    ["Mobiel nummer", contact.mobiel],
    ["Uitgerekende datum", contact.uitgerekende_datum],
    ["Hoeveelste kind", contact.hoeveelste_kind || "Niet ingevuld"],
    ["Bevalling", contact.bevalling],
    ["Gesproken talen", contact.talen.join(", ")],
    [
      "Verloskundigepraktijk",
      contact.verloskundigepraktijk || "Niet ingevuld",
    ],
    ["Zorgverzekeraar", contact.zorgverzekeraar || "Niet ingevuld"],
    [
      "Aanvullende informatie",
      contact.aanvullende_informatie || "Niet ingevuld",
    ],
    ["Gevonden via", contact.gevonden_via],
  ];

  // Ieder veld krijgt een eigen verticale rij:
  // label boven de waarde, beide links uitgelijnd.
  const rows = fields
    .map(
      ([label, value]) => `
        <tr>
          <td
            align="left"
            style="
              padding:17px 18px 16px;
              border-bottom:1px solid ${BRAND.border};
              text-align:left;
              vertical-align:top;
            "
          >
            <p
              style="
                margin:0 0 7px;
                color:${BRAND.primaryDark};
                font-size:12px;
                line-height:1.5;
                font-weight:bold;
                letter-spacing:0.3px;
                text-align:left;
              "
            >
              ${escapeHtml(label)}
            </p>
            <p
              style="
                margin:0;
                color:${BRAND.text};
                font-size:14px;
                line-height:1.7;
                text-align:left;
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                word-wrap:break-word;
                word-break:break-word;
              "
            >
              ${escapeHtml(value)}
            </p>
          </td>
        </tr>
      `
    )
    .join("");

  // De tekstversie volgt dezelfde verticale structuur.
  const text = fields
    .map(([label, value]) => `${label}\n${value}`)
    .join("\n\n");

  const html = `
    <!doctype html>
    <html lang="nl">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Nieuwe kraamzorgaanmelding</title>
      </head>
      <body style="margin:0;padding:32px 16px;background-color:${BRAND.lightBg};font-family:Arial,Helvetica,sans-serif;color:${BRAND.text};">
        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          style="
            max-width:680px;
            margin:0 auto;
            background:${BRAND.white};
            border:1px solid ${BRAND.border};
            border-radius:16px;
            overflow:hidden;
          "
        >
          <tr>
            <td style="padding:34px 36px;background-color:${BRAND.primary};color:${BRAND.white};">
              <p style="margin:0 0 12px;color:${BRAND.accent};font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">
                ${escapeHtml(site.name)}
              </p>
              <h1 style="margin:0;font-size:25px;line-height:1.35;font-weight:normal;color:${BRAND.white};">
                Nieuwe kraamzorgaanmelding
              </h1>
              <p style="margin:12px 0 0;color:${BRAND.headerBg};font-size:14px;line-height:1.6;">
                Er is een nieuwe aanvraag via de website ontvangen.
              </p>
              <div style="width:52px;height:3px;margin-top:22px;background-color:${BRAND.secondary};"></div>
            </td>
          </tr>

          <tr>
            <td style="padding:28px 36px 12px;">
              <p style="margin:0;color:${BRAND.text};font-size:14px;line-height:1.7;">
                Hieronder vindt u de gegevens die via het aanmeldformulier zijn ingevuld.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:12px 24px 28px;">
              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="width:100%;border-collapse:collapse;table-layout:fixed;"
              >
                ${rows}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 36px;background-color:${BRAND.headerBg};border-top:1px solid ${BRAND.border};">
              <p style="margin:0;color:${BRAND.primaryDark};font-size:12px;line-height:1.7;">
                Dit bericht is automatisch verzonden via
                <a href="${escapeHtml(site.url)}" style="color:${BRAND.primaryDark};text-decoration:underline;">
                  ${escapeHtml(site.url)}
                </a>.
              </p>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return { html, text };
}

function createConfirmationEmail(contact: ValidatedContact) {
  const firstName =
    contact.voornaam_meisjesnaam.split(/\s+/)[0] || "dame";

  const subject = "Wij hebben uw kraamzorgaanvraag ontvangen";

  const text = `
Salaam ${firstName},

Bedankt voor uw aanvraag bij ${site.name}.

Uw aanmelding is goed bij ons binnengekomen. We nemen zo snel mogelijk persoonlijk contact met u op.

Heeft u in de tussentijd een vraag? Dan kunt u contact met ons opnemen via ${site.phone} of ${site.email}.

Met vriendelijke groet,

${site.name}
${site.url}
${site.phone}
${site.email}
  `.trim();

  const html = `
    <!doctype html>
    <html lang="nl">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${escapeHtml(subject)}</title>
      </head>
      <body style="margin:0;padding:32px 16px;background-color:${BRAND.lightBg};font-family:Arial,Helvetica,sans-serif;color:${BRAND.text};">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:${BRAND.white};border:1px solid ${BRAND.border};border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:34px 36px;background-color:${BRAND.primary};color:${BRAND.white};">
              <p style="margin:0 0 12px;color:${BRAND.accent};font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">
                ${escapeHtml(site.name)}
              </p>
              <h1 style="margin:0;font-size:25px;line-height:1.4;font-weight:normal;color:${BRAND.white};">
                Bedankt voor uw aanvraag
              </h1>
              <div style="width:52px;height:3px;margin-top:22px;background-color:${BRAND.secondary};"></div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:${BRAND.primary};">
                Salaam ${escapeHtml(firstName)},
              </p>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:${BRAND.text};">
                Hartelijk dank voor uw aanvraag bij ${escapeHtml(site.name)}.
                Uw aanmelding is goed bij ons binnengekomen.
              </p>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:${BRAND.text};">
                Ik neem zo snel mogelijk persoonlijk contact met u op.
                U hoeft uw aanvraag niet opnieuw te versturen.
              </p>
              <p style="margin:24px 0 0;font-size:14px;line-height:1.8;color:${BRAND.text};">
                Heeft u in de tussentijd een vraag? U kunt mij bereiken via
                <a href="tel:${escapeHtml(site.phoneIntl)}" style="color:${BRAND.primaryDark};font-weight:bold;text-decoration:underline;">
                  ${escapeHtml(site.phone)}
                </a>
                of
                <a href="mailto:${escapeHtml(site.email)}" style="color:${BRAND.primaryDark};font-weight:bold;text-decoration:underline;">
                  ${escapeHtml(site.email)}
                </a>.
              </p>
              <p style="margin:28px 0 0;font-size:14px;line-height:1.8;color:${BRAND.text};">
                Met vriendelijke groet,<br>
                <strong style="color:${BRAND.primary};">${escapeHtml(site.name)}</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px;background-color:${BRAND.headerBg};border-top:1px solid ${BRAND.border};">
              <p style="margin:0;font-size:12px;line-height:1.7;color:${BRAND.primaryDark};">
                <a href="${escapeHtml(site.url)}" style="color:${BRAND.primaryDark};text-decoration:underline;">
                  ${escapeHtml(site.url)}
                </a>
                <br>
                ${escapeHtml(site.phone)} ·
                <a href="mailto:${escapeHtml(site.email)}" style="color:${BRAND.primaryDark};text-decoration:underline;">
                  ${escapeHtml(site.email)}
                </a>
              </p>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return { subject, html, text };
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.error("CONTACT API: RESEND_API_KEY ontbreekt.");

      return NextResponse.json(
        { error: "De e-mailservice is momenteel niet beschikbaar." },
        { status: 503 }
      );
    }

    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      console.error("CONTACT API: Ongeldige JSON ontvangen.");

      return NextResponse.json(
        { error: "Ongeldige aanvraag." },
        { status: 400 }
      );
    }

    if (!isObject(payload)) {
      console.error("CONTACT API: De aanvraag bevat geen geldig object.");

      return NextResponse.json(
        { error: "Ongeldige formuliergegevens." },
        { status: 400 }
      );
    }

    // Honeypot: bots krijgen geen informatie over de spambeveiliging.
    if (getString(payload.website)) {
      return NextResponse.json({ success: true });
    }

    const contact = validatePayload(payload);

    if (!contact) {
      console.error("CONTACT API: Formuliervalidatie mislukt.");

      return NextResponse.json(
        { error: "Controleer de ingevulde gegevens en probeer het opnieuw." },
        { status: 400 }
      );
    }

    if (!EMAIL_TO) {
      console.error("CONTACT API: Ontvanger ontbreekt in site.email.");

      return NextResponse.json(
        { error: "De e-mailservice is momenteel niet beschikbaar." },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);

    const adminEmail = createAdminEmail(contact);
    const confirmationEmail = createConfirmationEmail(contact);

    // Stap 1: interne aanvraagmail.
    const adminResult = await resend.emails.send({
      from: EMAIL_FROM,
      to: [EMAIL_TO],
      replyTo: contact.email,
      subject: "Nieuwe kraamzorgaanmelding via de website",
      html: adminEmail.html,
      text: adminEmail.text,
    });

    if (adminResult.error) {
      console.error(
        "CONTACT API: Interne aanvraagmail mislukt.",
        JSON.stringify(adminResult.error)
      );

      return NextResponse.json(
        { error: "Uw aanvraag kon momenteel niet worden verzonden." },
        { status: 502 }
      );
    }

    console.info(
      "CONTACT API: Interne aanvraagmail geaccepteerd door Resend.",
      { emailId: adminResult.data?.id }
    );

    // Stap 2: bevestigingsmail aan de aanvrager.
    const confirmationResult = await resend.emails.send({
      from: EMAIL_FROM,
      to: [contact.email],
      subject: confirmationEmail.subject,
      html: confirmationEmail.html,
      text: confirmationEmail.text,
    });

    if (confirmationResult.error) {
      console.error(
        "CONTACT API: Bevestigingsmail mislukt.",
        JSON.stringify(confirmationResult.error)
      );

      // De interne aanvraag is al succesvol verzonden.
      // Een fout met de bevestigingsmail mag dit niet ongedaan maken.
    } else {
      console.info(
        "CONTACT API: Bevestigingsmail geaccepteerd door Resend.",
        { emailId: confirmationResult.data?.id }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("CONTACT API: Onverwachte serverfout.", error);

    return NextResponse.json(
      { error: "Er is een fout opgetreden bij het verzenden." },
      { status: 500 }
    );
  }
}
