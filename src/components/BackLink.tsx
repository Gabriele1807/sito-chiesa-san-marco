import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface BackLinkProps {
  href: string;
  label: string;
}

export default function BackLink({ href, label }: BackLinkProps) {
  return (
    <div className="mb-4">
      <Link
        href={href}
        className="-my-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-accent transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        {label}
      </Link>
    </div>
  );
}
