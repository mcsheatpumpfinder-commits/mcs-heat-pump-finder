"use client";

import { useEffect, useState } from "react";
import { readQuotePrefill, type QuotePrefill } from "@/lib/quotes";
import { QuoteModal } from "./QuoteModal";

const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep";

export function LocationQuote({
  town,
  prefill,
  sticky = true,
}: {
  town: string;
  prefill?: QuotePrefill;
  sticky?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [fromUrl, setFromUrl] = useState<QuotePrefill>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFromUrl(readQuotePrefill(params, town));
    if (params.get("quotes") === "1") setOpen(true);
  }, [town]);

  const resolved: QuotePrefill = {
    ...fromUrl,
    ...prefill,
    town: prefill?.town || fromUrl.town || town,
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClass}>
        Get 3 Free Local Quotes
      </button>
      {sticky ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 shadow-[0_-12px_30px_-24px_rgba(20,36,28,0.8)] backdrop-blur sm:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-4 text-base font-semibold text-white hover:bg-copper-deep"
          >
            Get 3 Free Local Quotes
          </button>
        </div>
      ) : null}
      {open ? <QuoteModal prefill={resolved} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
