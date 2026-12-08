import type { LucideIcon } from "lucide-react";

/** Riquadro con un numero chiave (etichetta, valore, dettaglio facoltativo). */
export default function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: number | string;
  detail?: string;
  /** Non più mostrata: i riquadri sono numeri. Resta per non toccare i chiamanti. */
  icon?: LucideIcon;
}) {
  return (
    <div className="border-border bg-surface rounded-xl border p-4">
      <p className="text-foreground/60 text-sm">{label}</p>
      <p className="text-foreground mt-2 text-3xl font-medium">
        {typeof value === "number" ? value.toLocaleString("it-IT") : value}
      </p>
      {detail && <p className="text-foreground/60 mt-1 text-xs">{detail}</p>}
    </div>
  );
}
