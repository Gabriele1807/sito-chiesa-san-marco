"use client";

import { MouseEvent } from "react";
import { ChevronDown } from "lucide-react";

export default function ScrollDownHint({ targetId = "quick-access" }: { targetId?: string }) {
  function handleClick(e: MouseEvent) {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <button onClick={handleClick} aria-label="Scroll to next section" className="flex h-11 w-11 items-center justify-center rounded-full border border-foreground/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
      <ChevronDown className="h-4 w-4 text-accent animate-scroll-hint" />
    </button>
  );
}
