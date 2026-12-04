"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  testo: string;
  labelRead: string;
}

export default function PreghieraExpand({ testo, labelRead }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="-my-1.5 inline-flex min-h-10 items-center gap-1.5 rounded text-sm font-medium text-accent hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
      >
        {labelRead}
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {expanded && (
        <div className="mt-3 border-t border-foreground/10 pt-4 animate-fade-in-up">
          <p className="font-text max-w-[68ch] text-[1.0625rem] leading-[1.75] text-foreground/90 whitespace-pre-line">
            {testo}
          </p>
        </div>
      )}
    </div>
  );
}
