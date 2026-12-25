import Testo from "@/components/Testo";
import Link from "next/link";
import { AlertTriangle, BellRing, Info, ArrowUpRight } from "lucide-react";
import type { AvvisoLevel } from "@/lib/mongo/announcements";

export interface AvvisoView {
  id: string;
  titolo: string;
  messaggio: string;
  livello: AvvisoLevel;
  link?: string;
  /** Testi già formattati nella lingua del visitatore. */
  levelLabel: string;
  meta?: string;
  linkLabel: string;
}

const LEVEL_STYLES: Record<AvvisoLevel, { box: string; badge: string; Icon: typeof Info }> = {
  urgente: {
    box: "border-danger bg-velo-danger",
    badge: "text-danger",
    Icon: AlertTriangle,
  },
  importante: {
    box: "border-accent bg-velo-minio",
    badge: "text-accent",
    Icon: BellRing,
  },
  info: { box: "border-control bg-surface", badge: "text-foreground", Icon: Info },
};

export function AvvisoLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** Scheda di un avviso: stessa resa in home e nella pagina /avvisi. */
export default function AvvisoItem({ avviso }: { avviso: AvvisoView }) {
  const style = LEVEL_STYLES[avviso.livello];
  const { Icon } = style;

  return (
    <article className={`rounded-page border-s-4 p-4 ${style.box}`}>
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${style.badge}`}
          aria-hidden
        />
        <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span
              className={`text-base font-bold ${style.badge}`}
            >
              {avviso.levelLabel}
            </span>
            {avviso.meta && <span className="text-muted text-sm">{avviso.meta}</span>}
          </div>
          <h3 className="font-display text-foreground text-voce">
            <Testo>{avviso.titolo}</Testo>
          </h3>
          <p className="text-foreground text-base whitespace-pre-line">
            <Testo>{avviso.messaggio}</Testo>
          </p>
          {avviso.link && (
            <AvvisoLink
              href={avviso.link}
              className="btn-link min-h-11"
            >
              {avviso.linkLabel}
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            </AvvisoLink>
          )}
        </div>
      </div>
    </article>
  );
}
