"use client";

import { useState, type ReactNode } from "react";
import { homeownerEmail } from "@/lib/site";
import { quoteDetailRows, type QuotePrefill } from "@/lib/quotes";
import { submitWeb3Form } from "@/lib/web3forms";
import { Modal } from "./Modal";

const fieldClass =
  "mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/20";

const propertyOptions = [
  "Detached",
  "Semi-Detached",
  "Terraced",
  "Bungalow",
  "Flat/Self-Build",
  "House",
  "Other",
];

export function QuoteModal({
  prefill,
  onClose,
}: {
  prefill: QuotePrefill;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const details = quoteDetailRows(prefill);
  const propertyChoices =
    prefill.property && !propertyOptions.includes(prefill.property)
      ? [prefill.property, ...propertyOptions]
      : propertyOptions;
  const propertyDefault = prefill.property ?? "House";
  const place = prefill.town || prefill.postcode || "your area";
  const company = prefill.company?.trim() || "";

  return (
    <Modal title="Get Free Quotes from MCS Installers" onClose={onClose}>
      {status === "sent" ? (
        <div className="space-y-3 rounded-2xl bg-moss-soft px-4 py-5">
          <p className="font-serif text-2xl text-moss-deep">Your quote request has been sent.</p>
          <p className="text-sm leading-6 text-ink">
            Thanks. The request for {company ? `${company} in ${place}` : place} is in our inbox,
            and we can reply to the email address you entered.
          </p>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const name = value(data, "name");
            const email = value(data, "email");
            const phone = value(data, "phone");
            const postcode = value(data, "postcode");
            const property = value(data, "home");
            const notes = value(data, "notes");
            setError("");
            setStatus("sending");
            try {
              await submitWeb3Form({
                subject: company
                  ? `Free quote request: ${company} (${place})`
                  : `Free quote request: ${place} (${postcode || "no postcode"})`,
                from_name: name,
                name,
                email,
                phone,
                postcode,
                property_type: property,
                company: company || "Not given",
                installer: company || "Not given",
                town: prefill.town || "Not given",
                heating: prefill.heating || "Not given",
                nation: prefill.nation || "Not given",
                property_status: prefill.propertyStatus || "Not given",
                grant: prefill.grant || "Not given",
                heat_pump_size: prefill.heatPumpSize || "Not given",
                current_fuel: prefill.currentFuel || "Not given",
                tariff: prefill.tariff || "Not given",
                estimate: prefill.estimate || "Not given",
                home_age: prefill.homeAge || "Not given",
                readiness: prefill.readiness || "Not given",
                selected_installers: prefill.selectedInstallers || "Not given",
                page: window.location.href,
                notes: notes || "None",
                message: [
                  `${name} asked for free quotes from MCS heat pump installers.`,
                  `Installer: ${company || "Not given"}`,
                  `Town: ${prefill.town || "Not given"}`,
                  `Postcode: ${postcode}`,
                  `Country: ${prefill.nation || "Not given"}`,
                  `Property: ${property}`,
                  `Heating: ${prefill.heating || "Not given"}`,
                  `Status: ${prefill.propertyStatus || "Not given"}`,
                  `Grant: ${prefill.grant || "Not given"}`,
                  `Heat pump size: ${prefill.heatPumpSize || "Not given"}`,
                  `Current fuel: ${prefill.currentFuel || "Not given"}`,
                  `Tariff: ${prefill.tariff || "Not given"}`,
                  `Estimate: ${prefill.estimate || "Not given"}`,
                  `Home age: ${prefill.homeAge || "Not given"}`,
                  `Readiness: ${prefill.readiness || "Not given"}`,
                  `Selected installers: ${prefill.selectedInstallers || "Not given"}`,
                  `Phone: ${phone}`,
                  `Email: ${email}`,
                  `Page: ${window.location.href}`,
                  `Notes: ${notes || "None"}`,
                ].join("\n"),
              });
              setStatus("sent");
            } catch (caught) {
              setStatus("idle");
              setError(
                caught instanceof Error
                  ? caught.message
                  : `The request could not be sent. Email ${homeownerEmail} instead.`,
              );
            }
          }}
        >
          <p className="text-sm leading-6 text-ink-soft">
            {company
              ? `Tell us about the property. This sends your details to our inbox for ${company}${prefill.town ? ` in ${prefill.town}` : ""}.`
              : `Tell us about the property. This sends your details to our inbox so we can help you get quotes from MCS installers covering ${place}.`}
          </p>
          {details.length > 0 ? (
            <dl className="grid gap-2 rounded-2xl bg-moss-soft px-4 py-3 text-sm sm:grid-cols-2">
              {details.map((row) => (
                <div key={row.label}>
                  <dt className="font-semibold text-moss-deep">{row.label}</dt>
                  <dd className="text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <Field label="Your name" name="name" autoComplete="name" />
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
          <Field
            label="Postcode"
            name="postcode"
            autoComplete="postal-code"
            defaultValue={prefill.postcode ?? ""}
          />
          <label className="block text-sm font-semibold text-ink">
            Property
            <select name="home" className={fieldClass} defaultValue={propertyDefault}>
              {propertyChoices.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink">
            Anything the installer should know
            <textarea name="notes" rows={4} className={fieldClass} defaultValue={prefill.notes ?? ""} />
          </label>
          {error ? <p className="text-sm font-semibold text-copper">{error}</p> : null}
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper text-sm font-semibold text-white hover:bg-copper-deep disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Send quote request"}
          </button>
        </form>
      )}
    </Modal>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        defaultValue={defaultValue}
        className={fieldClass}
      />
    </label>
  );
}

function value(data: FormData, key: string): string {
  const field = data.get(key);
  return typeof field === "string" ? field.trim() : "";
}

export function QuoteButton({
  prefill,
  className,
  children,
  disabled = false,
}: {
  prefill: QuotePrefill;
  className?: string;
  children?: ReactNode;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
        }
      >
        {children ?? "Get Free Quotes from MCS Installers"}
      </button>
      {open ? <QuoteModal prefill={prefill} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
