"use client";

import { useEffect, useState } from "react";
import { readQuotePrefill, type QuotePrefill } from "@/lib/quotes";
import { QuoteModal } from "./QuoteModal";

export function LocationQuote({ town }: { town: string }) {
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState<QuotePrefill>({ town });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = readQuotePrefill(params, town);
    setPrefill(next);
    if (params.get("quotes") === "1") setOpen(true);
  }, [town]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
      >
        Get Free Quotes from MCS Installers
      </button>
      {open ? <QuoteModal prefill={prefill} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
