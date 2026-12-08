import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Library,
  Image as ImageIcon,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  Clock,
  Youtube,
  FolderLock,
  Megaphone,
  PenLine,
  BarChart3,
  Plus,
  Users,
  UsersRound,
  Eye,
  Lock,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth/session";
import { getEventi, getOrari } from "@/lib/mongo/content";

// Map day index (0=Sun) to Italian day names used in orari
const giorniMap: Record<number, string> = {
  0: "Domenica",
  1: "Lunedì",
  2: "Martedì",
  3: "Mercoledì",
  4: "Giovedì",
  5: "Venerdì",
  6: "Sabato",
};

interface AreaLink {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

interface AreaGroup {
  title: string;
  links: AreaLink[];
}

export default async function AdminDashboardPage() {
  const adminUser = await getAdminSession();
  const isSuperAdmin = adminUser?.ruolo === "superadmin";

  const [eventiAll, orari] = await Promise.all([getEventi(), getOrari()]);
  const now = new Date();
  const eventiFuturi = eventiAll
    .filter((e) => new Date(e.data) > now)
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  // Today's schedule
  const oggi = giorniMap[now.getDay()];
  const orarioOggi = orari.find((o) => o.giorno === oggi);
  const celebrazioniOggi = (orarioOggi?.celebrazioni ?? []).filter((c) => c.orario || c.tipo);
  const primaCelebrazione = celebrazioniOggi[0]?.orario;

  const quickActions = [
    { label: "Nuovo evento", href: "/admin/eventi" },
    { label: "Nuovo libro / PDF", href: "/admin/libreria" },
    { label: "Nuova preghiera", href: "/admin/preghiere" },
    { label: "Nuovo video / corso", href: "/admin/video-corsi" },
  ];

  const groups: AreaGroup[] = [
    {
      title: "Contenuti",
      links: [
        {
          label: "Gestione libreria",
          description: "Libri, PDF e contenuti spirituali pubblici",
          href: "/admin/libreria",
          icon: Library,
        },
        {
          label: "Gestione icone",
          description: "Schede icone, QR code e contenuti collegati",
          href: "/admin/icone",
          icon: ImageIcon,
        },
        {
          label: "Gestione preghiere",
          description: "Testi, PDF e contenuti delle preghiere",
          href: "/admin/preghiere",
          icon: BookOpen,
        },
        {
          label: "Video e corsi",
          description: "Contenuti video separati dalle preghiere",
          href: "/admin/video-corsi",
          icon: Youtube,
        },
        {
          label: "Libreria privata",
          description: "Documenti riservati ad accesso protetto",
          href: "/admin/libreria-privata",
          icon: FolderLock,
        },
      ],
    },
    {
      title: "Vita della chiesa",
      links: [
        {
          label: "Gestione orari",
          description: "Celebrazioni e programma liturgico settimanale",
          href: "/admin/orari",
          icon: Clock,
        },
        {
          label: "Gestione eventi",
          description: "Eventi, date, capienza e pubblicazione",
          href: "/admin/eventi",
          icon: CalendarDays,
        },
        {
          label: "Iscrizioni eventi",
          description: "Partecipanti, export e controllo registrazioni",
          href: "/admin/iscrizioni",
          icon: ClipboardList,
        },
        {
          label: "Avvisi e notifiche",
          description: "Comunicazioni brevi e notifiche push",
          href: "/admin/avvisi",
          icon: Megaphone,
        },
        {
          label: "Calendario liturgico",
          description: "Contenuti, feste fisse e regole del calendario",
          href: "/admin/calendario",
          icon: CalendarRange,
        },
      ],
    },
    {
      title: "Sito e accessi",
      links: [
        {
          label: "Gestione sezioni",
          description: "Visibilità e permessi delle sezioni del sito",
          href: "/admin/gestione-sezioni",
          icon: Eye,
        },
        {
          label: "Personalizzazione",
          description: "Testi, contatti e dati dell’ente",
          href: "/admin/personalizzazione",
          icon: PenLine,
        },
        {
          label: "Statistiche",
          description: "Numeri aggregati su utenti e iscrizioni",
          href: "/admin/statistiche",
          icon: BarChart3,
        },
        ...(isSuperAdmin
          ? [
              {
                label: "Gestione utenti",
                description: "Anagrafica, ruoli comunitari e stato account",
                href: "/admin/utenti",
                icon: UsersRound,
              },
              {
                label: "Gestione admin",
                description: "Amministratori attivi e ruoli del pannello",
                href: "/admin/gestione-admin",
                icon: Users,
              },
              {
                label: "Gestione permessi",
                description: "Permessi avanzati e configurazioni superadmin",
                href: "/admin/gestione-permessi",
                icon: Lock,
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="adm-title">Oggi, {oggi.toLowerCase()}</h1>
          <p className="adm-subtitle">
            {primaCelebrazione
              ? `Prima celebrazione alle ${primaCelebrazione}`
              : "Nessuna celebrazione programmata"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => (
            <Link
              key={action.href}
              href={action.href}
              className={`adm-btn ${index === 0 ? "adm-btn-primary" : "adm-btn-secondary"}`}
            >
              <Plus className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {action.label}
            </Link>
          ))}
        </div>
      </header>

      {/* Una sola griglia a tre colonne per tutta la pagina: i bordi coincidono. */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="adm-card flex flex-col lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <h2 className="text-base font-medium text-foreground">Prossimi eventi</h2>
            <Link href="/admin/eventi" className="text-sm font-medium text-gold hover:underline">
              Vedi tutto
            </Link>
          </div>
          {eventiFuturi.length === 0 ? (
            <p className="flex flex-1 items-center justify-center px-5 py-12 text-sm text-foreground/60">
              Nessun evento imminente
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {eventiFuturi.slice(0, 4).map((evento, index) => {
                const data = new Date(evento.data);
                return (
                  <li key={evento.id ?? evento.slug ?? `evento-${index}`}>
                    <Link
                      href="/admin/eventi"
                      className="flex items-center gap-4 px-5 py-3 transition-colors duration-150 hover:bg-surface-alt"
                    >
                      <time
                        dateTime={evento.data}
                        className="flex w-10 shrink-0 flex-col items-center leading-tight"
                      >
                        <span className="text-lg font-medium text-foreground">{data.getDate()}</span>
                        <span className="text-xs text-foreground/60">
                          {data.toLocaleDateString("it-IT", { month: "short" })}
                        </span>
                      </time>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{evento.titolo}</p>
                        <p className="adm-meta mt-0.5 truncate">{evento.luogo}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="adm-card flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <h2 className="text-base font-medium text-foreground">Celebrazioni di oggi</h2>
            <Link href="/admin/orari" className="text-sm font-medium text-gold hover:underline">
              Gestisci
            </Link>
          </div>
          {celebrazioniOggi.length === 0 ? (
            <p className="flex flex-1 items-center justify-center px-5 py-12 text-sm text-foreground/60">
              Nessuna celebrazione oggi
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {celebrazioniOggi.map((cel, i) => (
                <li key={i} className="flex items-baseline gap-4 px-5 py-3">
                  <span className="w-20 shrink-0 text-sm font-medium text-foreground">{cel.orario}</span>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{cel.tipo}</p>
                    {cel.note && <p className="adm-meta mt-0.5">{cel.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="aree-di-lavoro" className="space-y-4">
        <h2 id="aree-di-lavoro" className="text-base font-medium text-foreground">
          Aree di lavoro
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title} className="adm-card">
              <h3 className="border-b border-border px-5 py-3 text-sm font-medium text-foreground/70">
                {group.title}
              </h3>
              <ul className="divide-y divide-border">
                {group.links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="flex items-start gap-3 px-5 py-3 transition-colors duration-150 hover:bg-surface-alt"
                      >
                        <Icon
                          className="mt-0.5 size-4 shrink-0 text-foreground/60"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{link.label}</p>
                          <p className="adm-meta mt-0.5 truncate">{link.description}</p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
