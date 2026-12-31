"use client";

import { useState } from "react";

const btnClass =
  "inline-flex rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5";

export function RecipeShareButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const payload = {
      title: name,
      text: `${name} on BiteBasket`,
      url,
    };

    try {
      if (typeof navigator.share === "function") {
        await navigator.share(payload);
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className={btnClass} onClick={share}>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
