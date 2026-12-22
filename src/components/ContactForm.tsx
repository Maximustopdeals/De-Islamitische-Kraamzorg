"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { site } from "@/lib/site";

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

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(
    "idle"
  );
  const [submittedEmail, setSubmittedEmail] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "ok" || status === "error") {
      statusRef.current?.focus();
    }
  }, [status]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const email = String(data.get("email") ?? "").trim();
    const talen = data.getAll("talen").map(String);

    if (talen.length === 0) {
      setStatus("error");
      return;
    }

    setSubmittedEmail(email);
    setStatus("sending");

    const payload = {
      voornaam_meisjesnaam: String(
        data.get("voornaam_meisjesnaam") ?? ""
      ),
      naam_partner: String(data.get("naam_partner") ?? ""),
      straat_huisnummer: String(data.get("straat_huisnummer") ?? ""),
      postcode: String(data.get("postcode") ?? ""),
      woonplaats: String(data.get("woonplaats") ?? ""),
      email,
      mobiel: String(data.get("mobiel") ?? ""),
      uitgerekende_datum: String(data.get("uitgerekende_datum") ?? ""),
      hoeveelste_kind: String(data.get("hoeveelste_kind") ?? ""),
      bevalling: String(data.get("bevalling") ?? ""),
      talen,
      verloskundigepraktijk: String(
        data.get("verloskundigepraktijk") ?? ""
      ),
      zorgverzekeraar: String(data.get("zorgverzekeraar") ?? ""),
      aanvullende_informatie: String(
        data.get("aanvullende_informatie") ?? ""
      ),
      gevonden_via: String(data.get("gevonden_via") ?? ""),
      website: String(data.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__row">
        <div className="field">
          <label htmlFor="voornaam_meisjesnaam">
            Voornaam en meisjesnaam *
          </label>
          <input
            id="voornaam_meisjesnaam"
            name="voornaam_meisjesnaam"
            type="text"
            required
            autoComplete="name"
            placeholder="Vul hier uw voornaam en meisjesnaam in"
          />
        </div>

        <div className="field">
          <label htmlFor="naam_partner">Naam partner *</label>
          <input
            id="naam_partner"
            name="naam_partner"
            type="text"
            required
            placeholder="Vul hier uw voor- en achternaam in"
          />
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="straat_huisnummer">
            Straatnaam en huisnummer *
          </label>
          <input
            id="straat_huisnummer"
            name="straat_huisnummer"
            type="text"
            required
            autoComplete="address-line1"
            placeholder="Bijv. Kerkstraat 1"
          />
        </div>

        <div className="field">
          <label htmlFor="postcode">Postcode *</label>
          <input
            id="postcode"
            name="postcode"
            type="text"
            required
            autoComplete="postal-code"
            placeholder="Bijv. 1234 AB"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="woonplaats">Woonplaats *</label>
        <input
          id="woonplaats"
          name="woonplaats"
          type="text"
          required
          autoComplete="address-level2"
          placeholder="Bijv. Utrecht"
        />
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="email">E-mail *</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Vul hier uw e-mailadres in"
          />
        </div>

        <div className="field">
          <label htmlFor="mobiel">Mobiel *</label>
          <input
            id="mobiel"
            name="mobiel"
            type="tel"
            required
            autoComplete="tel"
            placeholder="Vul hier uw mobiele nummer in"
          />
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="uitgerekende_datum">Uitgerekende datum *</label>
          <input
            id="uitgerekende_datum"
            name="uitgerekende_datum"
            type="date"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="hoeveelste_kind">
            Hoeveelste kind in uw gezin
          </label>
          <input
            id="hoeveelste_kind"
            name="hoeveelste_kind"
            type="text"
            placeholder="Bijv. 1e kind, 2e kind, enz..."
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="bevalling">Bevalling *</label>
        <select id="bevalling" name="bevalling" required defaultValue="">
          <option value="" disabled>
            Selecteer een keuze
          </option>
          {bevallingOpties.map((optie) => (
            <option key={optie} value={optie}>
              {optie}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="field field--checkboxes">
        <legend>Welke talen spreekt u? *</legend>
        <div className="checkbox-group">
          {talenOpties.map((taal, index) => (
            <label key={taal} className="checkbox">
              <input
                type="checkbox"
                name="talen"
                value={taal}
                defaultChecked={index === 0}
              />
              <span>{taal}</span>
            </label>
          ))}
        </div>
        <p className="field__hint">Vink de talen aan die u spreekt.</p>
      </fieldset>

      <div className="form__row">
        <div className="field">
          <label htmlFor="verloskundigepraktijk">
            Verloskundigepraktijk (naam)
          </label>
          <input
            id="verloskundigepraktijk"
            name="verloskundigepraktijk"
            type="text"
          />
        </div>

        <div className="field">
          <label htmlFor="zorgverzekeraar">Zorgverzekeraar</label>
          <input
            id="zorgverzekeraar"
            name="zorgverzekeraar"
            type="text"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="aanvullende_informatie">
          Aanvullende informatie
        </label>
        <textarea
          id="aanvullende_informatie"
          name="aanvullende_informatie"
        />
      </div>

      <div className="field">
        <label htmlFor="gevonden_via">Hoe heeft u mij gevonden? *</label>
        <select
          id="gevonden_via"
          name="gevonden_via"
          required
          defaultValue=""
        >
          <option value="" disabled>
            Selecteer een keuze
          </option>
          {gevondenOpties.map((optie) => (
            <option key={optie} value={optie}>
              {optie}
            </option>
          ))}
        </select>
      </div>

      {/* Honeypot tegen spam */}
      <input
        type="text"
        name="website"
        className="honeypot"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Verzenden..." : "Verstuur aanvraag"}
      </button>

      <p className="form__privacy">
        Uw gegevens worden altijd vertrouwelijk behandeld.
      </p>

      {status === "ok" && (
        <div
          ref={statusRef}
          className="form__status ok"
          role="status"
          aria-live="polite"
          tabIndex={-1}
        >
          <strong>Bedankt voor uw aanmelding!</strong>
          <br />
          We hebben uw gegevens ontvangen
          {submittedEmail ? ` en nemen contact op via ${submittedEmail}` : ""}.
          U hoort zo snel mogelijk van ons.
        </div>
      )}

      {status === "error" && (
        <div
          ref={statusRef}
          className="form__status error"
          role="alert"
          aria-live="assertive"
          tabIndex={-1}
        >
          <strong>Er ging iets mis bij het versturen.</strong>
          <br />
          Controleer uw gegevens en probeer het opnieuw. Lukt het niet? Neem
          direct contact op via{" "}
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            WhatsApp
          </a>
          .
        </div>
      )}
    </form>
  );
}
