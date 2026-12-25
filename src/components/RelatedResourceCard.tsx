import Link from "next/link";
import Testo from "@/components/Testo";

interface RelatedResourceCardProps {
  href: string;
  tag: string;
  title: string;
  subtitle?: string;
}

/** Riga di una risorsa collegata (testo o icona), da usare dentro un <ul>. */
export default function RelatedResourceCard({ href, tag, title, subtitle }: RelatedResourceCardProps) {
  return (
    <li className="border-b border-border">
      <Link href={href} className="group block py-3">
        <span className="block text-base text-muted">
          <Testo>{tag}</Testo>
        </span>
        <span className="block font-display text-voce text-foreground underline decoration-border underline-offset-4 [overflow-wrap:anywhere] group-hover:decoration-current">
          <Testo>{title}</Testo>
        </span>
        {subtitle && (
          <span className="line-clamp-2 text-base text-muted">
            <Testo>{subtitle}</Testo>
          </span>
        )}
      </Link>
    </li>
  );
}
