"use client";

import { useLinkStatus } from "next/link";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";

/** Freccia di «Giorno prima/dopo»: gira finché il giorno nuovo non è arrivato. */
export default function IconaGiorno({ verso }: { verso: "prima" | "dopo" }) {
  const { pending } = useLinkStatus();
  const Icona = verso === "prima" ? ChevronLeft : ChevronRight;
  return pending ? (
    <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden data-attesa />
  ) : (
    <Icona className="h-4 w-4 rtl:rotate-180" aria-hidden />
  );
}
