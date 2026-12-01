"use client";

import { useEffect, useState } from "react";

export function useAreaQuery(): string {
  const [area, setArea] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("area")?.trim() ?? "";
    if (value) setArea(value);
  }, []);

  return area;
}
