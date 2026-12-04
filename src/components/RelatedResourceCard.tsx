import Link from "next/link";

interface RelatedResourceCardProps {
  href: string;
  tag: string;
  tagColor: "primary" | "accent";
  title: string;
  subtitle?: string;
}

export default function RelatedResourceCard({ href, tag, tagColor, title, subtitle }: RelatedResourceCardProps) {
  const hoverColor = tagColor === "primary" ? "group-hover:text-primary" : "group-hover:text-accent";
  const tagColorClass = tagColor === "primary" ? "text-primary" : "text-accent";

  return (
    <Link href={href} className="group block rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2">
      <div className="card-hover bg-surface rounded-[2px] p-5 border border-border">
        <span className={`text-sm font-medium ${tagColorClass}`}>
          {tag}
        </span>
        <h4 className={`font-bold text-foreground mt-1 ${hoverColor} transition-colors`}>
          {title}
        </h4>
        {subtitle && (
          <p className="text-sm text-foreground/60 mt-1 line-clamp-2">{subtitle}</p>
        )}
      </div>
    </Link>
  );
}
