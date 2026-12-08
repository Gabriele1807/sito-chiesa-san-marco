"use client";

import { usePathname } from "next/navigation";
import { adminTitleFor } from "./admin-nav";

export default function AdminTopbarTitle() {
  const pathname = usePathname();

  return (
    <span className="text-sm font-medium text-foreground">
      {adminTitleFor(pathname)}
    </span>
  );
}
