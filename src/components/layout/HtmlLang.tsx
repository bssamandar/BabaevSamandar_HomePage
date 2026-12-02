"use client";

import { useEffect } from "react";

/** Keeps <html lang> in sync when navigating between languages on the client. */
export function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
