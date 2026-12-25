"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  testo: string;
  labelRead: string;
}

export default function PreghieraExpand({ testo, labelRead }: Props) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();

  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
        className="btn-secondary px-4"
      >
        {labelRead}
        {expanded ? <ChevronUp className="w-4 h-4" aria-hidden /> : <ChevronDown className="w-4 h-4" aria-hidden />}
      </button>
      {expanded && (
        <div id={id} className="foglio mt-4 py-5 sm:px-8 sm:py-7">
          <p dir="auto" className="font-text mx-auto max-w-[66ch] text-foreground whitespace-pre-line [overflow-wrap:anywhere]">
            {testo}
          </p>
        </div>
      )}
    </div>
  );
}
