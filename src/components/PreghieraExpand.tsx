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
    <div className="mt-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-command text-base text-accent hover:underline transition-colors cursor-pointer"
      >
        {labelRead}
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {expanded && (
        <div className="mt-3 border-t border-border pt-4 animate-fade-in-up">
          <p className="font-text max-w-[68ch] text-foreground whitespace-pre-line">
            {testo}
          </p>
        </div>
      )}
    </div>
  );
}
