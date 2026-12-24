"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Il foglio sul tavolo: ogni pagina interna sta su un unico foglio di
 * pergamena. La home comincia sul tavolo (copertina e sezioni) e mette da sé
 * il foglio sotto, quindi qui riceve solo i margini.
 */
export default function Pagina({ children }: { children: ReactNode }) {
  if (usePathname() === "/") {
    return (
      <div className="mx-auto w-full max-w-[74rem] flex-1 px-2 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">{children}</div>
    );
  }
  return (
    <div className="flex flex-1 flex-col px-2 py-2 sm:px-6 sm:py-6 lg:p-8">
      <div className="foglio mx-auto w-full max-w-[74rem] flex-1 px-4 pt-5 pb-14 sm:px-8 sm:pt-7 sm:pb-20 lg:px-14">
        {children}
      </div>
    </div>
  );
}
