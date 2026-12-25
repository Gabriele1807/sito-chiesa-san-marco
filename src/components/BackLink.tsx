import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface BackLinkProps {
  href: string;
  label: string;
}

export default function BackLink({ href, label }: BackLinkProps) {
  return (
    <Link href={href} className="btn-link min-h-11">
      <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
      {label}
    </Link>
  );
}
