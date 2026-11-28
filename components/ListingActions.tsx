"use client";

import { useCallback, useLayoutEffect, useState, type ReactNode } from "react";
import { homeownerEmail, listingsEmail } from "@/lib/site";
import type { Installer } from "@/lib/types";
import { submitWeb3Form } from "@/lib/web3forms";
import { Modal } from "./Modal";
import { UpgradeNowButton } from "./UpgradeNowButton";

const fieldClass =
  "mt-1 w-full rounded-2xl border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-moss focus:ring-2 focus:ring-moss/20";

export function ListingActions({ installer }: { installer: Installer }) {
  const [open, setOpen] = useState<"quote" | "claim" | null>(null);
  const [quoteStatus, setQuoteStatus] = useState<FormStatus>("idle");
  const [claimStatus, setClaimStatus] = useState<FormStatus>("idle");
  const [quoteError, setQuoteError] = useState("");
  const [claimError, setClaimError] = useState("");
  const close = useCallback(() => setOpen(null), []);
  const place = installer.town || installer.regionLabel || "Not listed";

  useLayoutEffect(() => {
    return () => setOpen(null);
  }, []);

  return (
    <>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setOpen("quote")}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-copper px-4 text-sm font-semibold text-white hover:bg-copper-deep"
        >
          Request a Free Quote
        </button>
        <button
          type="button"
          onClick={() => setOpen("claim")}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-gold-line bg-gold-soft px-4 text-sm font-semibold text-gold hover:border-gold"
        >
          Claim or Upgrade This Listing
        </button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-6xl gap-2">
          {installer.phoneHref ? (
            <a
              href={installer.phoneHref}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-moss bg-white text-sm font-semibold text-moss-deep"
            >
              Call
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen("quote")}
            className="inline-flex min-h-12 flex-[1.4] items-center justify-center rounded-full bg-copper text-sm font-semibold text-white"
          >
            Request a Free Quote
          </button>
        </div>
      </div>

      {open === "quote" ? (
        <Modal title={`Request a free quote from ${installer.name}`} onClose={close}>
          {quoteStatus === "sent" ? (
            <Confirmation
              title="Your quote request has been sent."
              body={`Thanks. The request for ${installer.name} in ${place} is in our inbox, and we can reply to the email address you entered.`}
            />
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
                setQuoteError("");
                setQuoteStatus("sending");
                try {
                  await submitWeb3Form({
                    subject: `Free quote request: ${installer.name} (${postcode})`,
                    from_name: name,
                    name,
                    email,
                    phone,
                    postcode,
                    property_type: property,
                    installer: installer.name,
                    town: place,
                    page: window.location.href,
                    notes: notes || "None",
                    message: [
                      `${name} requested a free air source heat pump quote.`,
                      `Installer: ${installer.name}`,
                      `Town: ${place}`,
                      `Postcode: ${postcode}`,
                      `Property: ${property}`,
                      `Phone: ${phone}`,
                      `Email: ${email}`,
                      `Page: ${window.location.href}`,
                      `Notes: ${notes || "None"}`,
                    ].join("\n"),
                  });
                  setQuoteStatus("sent");
                } catch (error) {
                  setQuoteStatus("idle");
                  setQuoteError(
                    error instanceof Error
                      ? error.message
                      : `The request could not be sent. Email ${homeownerEmail} instead.`,
                  );
                }
              }}
            >
              <p className="text-sm leading-6 text-ink-soft">
                Tell us about the property. This sends your details straight to our inbox for{" "}
                {installer.name}.
              </p>
              <Field label="Your name" name="name" autoComplete="name" />
              <Field label="Email" name="email" type="email" autoComplete="email" />
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
              <Field label="Postcode" name="postcode" autoComplete="postal-code" />
              <label className="block text-sm font-semibold text-ink">
                Property
                <select name="home" className={fieldClass} defaultValue="House">
                  <option>House</option>
                  <option>Bungalow</option>
                  <option>Flat</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-ink">
                Anything they should know
                <textarea name="notes" rows={4} className={fieldClass} />
              </label>
              {quoteError ? <p className="text-sm font-semibold text-copper">{quoteError}</p> : null}
              <button
                type="submit"
                disabled={quoteStatus === "sending"}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper text-sm font-semibold text-white hover:bg-copper-deep disabled:opacity-60"
              >
                {quoteStatus === "sending" ? "Sending…" : "Send quote request"}
              </button>
            </form>
          )}
        </Modal>
      ) : null}

      {open === "claim" ? (
        <Modal title="Claim or upgrade this listing" onClose={close}>
          {claimStatus === "sent" ? (
            <Confirmation
              title={`Claim request sent for ${installer.name}.`}
              body="Thanks. Your details are in our inbox. We'll use the email address you entered to confirm you represent this listing. You can upgrade the placement now."
            >
              <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep" />
            </Confirmation>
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
                const role = value(data, "role");
                const notes = value(data, "notes");
                setClaimError("");
                setClaimStatus("sending");
                try {
                  await submitWeb3Form({
                    subject: `Claim or upgrade listing: ${installer.name}`,
                    from_name: name,
                    company_name: installer.name,
                    name,
                    email,
                    phone,
                    listing: installer.name,
                    listing_slug: installer.slug,
                    town: place,
                    role,
                    page: window.location.href,
                    notes: notes || "None",
                    message: [
                      `${name} wants to claim or upgrade ${installer.name}.`,
                      `Company: ${installer.name}`,
                      `Contact: ${name}`,
                      `Email: ${email}`,
                      `Phone: ${phone}`,
                      `Role: ${role}`,
                      `Town: ${place}`,
                      `Listing: ${installer.slug}`,
                      `Page: ${window.location.href}`,
                      `Note: ${notes || "None"}`,
                    ].join("\n"),
                  });
                  setClaimStatus("sent");
                } catch (error) {
                  setClaimStatus("idle");
                  setClaimError(
                    error instanceof Error
                      ? error.message
                      : `The request could not be sent. Email ${listingsEmail} instead.`,
                  );
                }
              }}
            >
              <p className="rounded-2xl bg-gold-soft px-4 py-3 text-sm leading-6 text-gold">
                A featured listing is pinned above standard results wherever this installer appears,
                with a gold Verified &amp; Featured badge.
              </p>
              <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep" />
              <Field label="Your name" name="name" autoComplete="name" />
              <Field label="Work email" name="email" type="email" autoComplete="email" />
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
              <label className="block text-sm font-semibold text-ink">
                Your role
                <select name="role" className={fieldClass} defaultValue="Owner">
                  <option>Owner</option>
                  <option>Director</option>
                  <option>Office manager</option>
                  <option>Marketing</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-ink">
                Note
                <textarea name="notes" rows={3} className={fieldClass} />
              </label>
              {claimError ? <p className="text-sm font-semibold text-copper">{claimError}</p> : null}
              <button
                type="submit"
                disabled={claimStatus === "sending"}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-moss-deep text-sm font-semibold text-white disabled:opacity-60"
              >
                {claimStatus === "sending" ? "Sending…" : "Send claim request"}
              </button>
            </form>
          )}
        </Modal>
      ) : null}
    </>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <input name={name} type={type} autoComplete={autoComplete} required className={fieldClass} />
    </label>
  );
}

function Confirmation({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-2xl bg-moss-soft px-4 py-5">
      <p className="font-serif text-2xl text-moss-deep">{title}</p>
      <p className="text-sm leading-6 text-ink">{body}</p>
      {children}
    </div>
  );
}

function value(data: FormData, key: string): string {
  const field = data.get(key);
  return typeof field === "string" ? field.trim() : "";
}

type FormStatus = "idle" | "sending" | "sent";
