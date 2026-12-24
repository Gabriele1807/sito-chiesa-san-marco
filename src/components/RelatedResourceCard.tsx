import Link from "next/link";

interface RelatedResourceCardProps {
  href: string;
  tag: string;
  tagColor: "primary" | "accent";
  title: string;
  subtitle?: string;
}

export default function RelatedResourceCard({ href, tag, tagColor, title, subtitle }: RelatedResourceCardProps) {
  const hoverColor = tagColor === "primary" ? "group-hover:text-accent" : "group-hover:text-accent";

  return (
    <Link href={href} className="group block rounded-command">
      <div className="card-hover bg-surface rounded-command p-5 border border-border">
        <span className="rubric text-sm">
          {tag}
        </span>
        <h4 className={`font-display text-foreground mt-1 text-lg font-medium ${hoverColor} transition-colors`}>
          {title}
        </h4>
        {subtitle && (
          <p className="text-sm text-muted mt-1 line-clamp-2">{subtitle}</p>
        )}
      </div>
    </Link>
  );
}
