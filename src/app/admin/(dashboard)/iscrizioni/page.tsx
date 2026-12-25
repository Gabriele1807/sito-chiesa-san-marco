"use client";

import { useState, useEffect, useMemo } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import {
  Loader2,
  Users,
  Search,
  FileText,
  Trash2,
  Pencil,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  Inbox,
  X,
  Save,
  CheckCircle2,
} from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";
import {
  buildRegistrationSummary,
  filterAndSortRegistrations,
  type RegistrationFilterKey,
  type RegistrationSortOption,
} from "./registrations-utils";

interface EventoRiepilogo {
  id: string;
  titolo: string;
  data: string;
  luogo: string;
  referente?: string;
  postiDisponibili?: number;
  iscritti: number;
}

interface Iscrizione {
  _id: string;
  eventoId: string;
  nome: string;
  cognome: string;
  padreNome: string;
  padreCognome: string;
  telefono: string;
  email?: string;
  note?: string;
  ha_pagato: boolean;
  raccoglimento?: "chiesa" | "luogo";
  raccoglimentoPunto?: { label: string; orario: string };
  registrationType?: "self" | "other" | "family";
  familyMembers?: Array<{ role: "madre" | "padre" | "figlio"; fullName: string }>;
  createdAt?: string;
}

interface DettaglioEvento {
  id: string;
  titolo: string;
  data: string;
  luogo: string;
  referente?: string;
  postiDisponibili?: number;
  showRaccoglimento?: boolean;
}

type PdfExportColumnKey =
  | "index"
  | "nome"
  | "cognome"
  | "padreNome"
  | "padreCognome"
  | "raccoglimento"
  | "ha_pagato"
  | "telefono"
  | "email"
  | "note"
  | "createdAt";

const PDF_EXPORT_COLUMNS: Array<{ key: PdfExportColumnKey; label: string }> = [
  { key: "index", label: "#" },
  { key: "nome", label: "Nome" },
  { key: "cognome", label: "Cognome" },
  { key: "padreNome", label: "Nome padre" },
  { key: "padreCognome", label: "Cognome padre" },
  { key: "raccoglimento", label: "Punto raccolta" },
  { key: "ha_pagato", label: "Pagato" },
  { key: "telefono", label: "Telefono" },
  { key: "email", label: "Email" },
  { key: "note", label: "Note" },
  { key: "createdAt", label: "Data iscrizione" },
];

const REGISTRATION_FILTERS: Array<{
  key: RegistrationFilterKey;
  label: string;
  activeClassName: string;
  inactiveClassName: string;
  countClassName: string;
}> = [
  {
    key: "paid",
    label: "Pagati",
    activeClassName: "border-success/30 bg-success/10",
    inactiveClassName: "border-border bg-surface hover:border-success/30",
    countClassName: "text-success",
  },
  {
    key: "unpaid",
    label: "Da saldare",
    activeClassName: "border-warning/30 bg-warning/10",
    inactiveClassName: "border-border bg-surface hover:border-warning/30",
    countClassName: "text-warning",
  },
  {
    key: "chiesa",
    label: "In chiesa",
    activeClassName: "border-primary bg-primary/10",
    inactiveClassName: "border-border bg-surface hover:border-primary/30",
    countClassName: "text-primary",
  },
  {
    key: "luogo",
    label: "Al luogo dell'evento",
    activeClassName: "border-primary bg-primary/10",
    inactiveClassName: "border-border bg-surface hover:border-primary/30",
    countClassName: "text-primary",
  },
];

function normalize(s: string): string {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export default function AdminIscrizioniPage() {
  const [eventi, setEventi] = useState<EventoRiepilogo[]>([]);
  const [loadingEventi, setLoadingEventi] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [evento, setEvento] = useState<DettaglioEvento | null>(null);
  const [iscrizioni, setIscrizioni] = useState<Iscrizione[]>([]);
  const [summary, setSummary] = useState({ totali: 0, pagati: 0, nonPagati: 0 });
  const [loadingDettaglio, setLoadingDettaglio] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<RegistrationSortOption>("createdAtDesc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Stati per Eliminazione
  const [deleteTarget, setDeleteTarget] = useState<Iscrizione | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Stati per Modifica
  const [editTarget, setEditTarget] = useState<Iscrizione | null>(null);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Iscrizione>>({});
  const [paymentSavingId, setPaymentSavingId] = useState<string | null>(null);
  const [paymentSavedId, setPaymentSavedId] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);
  const [showPdfExportModal, setShowPdfExportModal] = useState(false);
  const [selectedPdfColumns, setSelectedPdfColumns] = useState<PdfExportColumnKey[]>(
    PDF_EXPORT_COLUMNS.map((column) => column.key)
  );

  async function fetchEventi() {
    setLoadingEventi(true);
    try {
      const res = await adminFetch("/api/admin/iscrizioni");
      const data = await res.json();
      if (data.success) setEventi(data.eventi);
    } catch {
      showToast("Errore nel caricamento eventi", "error");
    } finally {
      setLoadingEventi(false);
    }
  }

  async function fetchDettaglio(eventoId: string) {
    setLoadingDettaglio(true);
    try {
      const res = await adminFetch(`/api/admin/iscrizioni?eventoId=${encodeURIComponent(eventoId)}`);
      const data = await res.json();
      if (data.success) {
        setEvento(data.evento);
        setIscrizioni(data.iscrizioni);
        setSummary(data.summary ?? buildRegistrationSummary(data.iscrizioni));
      } else {
        showToast(data.error || "Errore nel caricamento", "error");
      }
    } catch {
      showToast("Errore nel caricamento iscrizioni", "error");
    } finally {
      setLoadingDettaglio(false);
    }
  }

  useEffect(() => {
    fetchEventi();
  }, []);

  function openEvento(id: string) {
    setSelectedId(id);
    setSearch("");
    setActiveFilters(new Set());
    setSortBy("createdAtDesc");
    setPage(1);
    fetchDettaglio(id);
  }

  function backToList() {
    setSelectedId(null);
    setEvento(null);
    setIscrizioni([]);
    setSummary({ totali: 0, pagati: 0, nonPagati: 0 });
    setSearch("");
    setActiveFilters(new Set());
    setSortBy("createdAtDesc");
    setPage(1);
    fetchEventi();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/iscrizioni?id=${deleteTarget._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error();
      showToast("Iscrizione eliminata");
      setDeleteTarget(null);
      if (selectedId) fetchDettaglio(selectedId);
    } catch {
      showToast("Errore nell'eliminazione", "error");
    } finally {
      setDeleting(false);
    }
  }

  function openEdit(iscrizione: Iscrizione) {
    setEditTarget(iscrizione);
    setEditForm({ ...iscrizione });
  }

  async function handleUpdate() {
    if (!editTarget || !editTarget._id) return;
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/iscrizioni?id=${editTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error();
      showToast("Iscrizione aggiornata");
      setEditTarget(null);
      if (selectedId) fetchDettaglio(selectedId);
    } catch {
      showToast("Errore nell'aggiornamento", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePaymentToggle(iscrizione: Iscrizione) {
    setPaymentSavingId(iscrizione._id);
    setPaymentSavedId(null);
    const nextValue = !iscrizione.ha_pagato;

    try {
      const res = await adminFetch(`/api/admin/iscrizioni?id=${iscrizione._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ha_pagato: nextValue }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Errore nel salvataggio del pagamento");
      }

      setIscrizioni((current) =>
        current.map((row) =>
          row._id === iscrizione._id ? { ...row, ha_pagato: nextValue } : row
        )
      );
      setEditTarget((current) =>
        current && current._id === iscrizione._id
          ? { ...current, ha_pagato: nextValue }
          : current
      );
      setEditForm((current) =>
        editTarget?._id === iscrizione._id ? { ...current, ha_pagato: nextValue } : current
      );
      setSummary((current) => ({
        ...current,
        pagati: current.pagati + (nextValue ? 1 : -1),
        nonPagati: current.nonPagati + (nextValue ? -1 : 1),
      }));
      setPaymentSavedId(iscrizione._id);
      window.setTimeout(() => {
        setPaymentSavedId((current) => (current === iscrizione._id ? null : current));
      }, 1800);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Errore nel salvataggio del pagamento", "error");
    } finally {
      setPaymentSavingId(null);
    }
  }

  function toggleFilter(filterKey: RegistrationFilterKey) {
    setActiveFilters((current) => {
      const next = new Set(current);
      if (next.has(filterKey)) {
        next.delete(filterKey);
      } else {
        next.add(filterKey);
      }
      return next;
    });
  }

  async function downloadExportFile(url: string, fileName: string) {
    setExporting("pdf");
    try {
      const res = await adminFetch(url);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Errore nell'esportazione");
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition");
      const fileNameMatch = disposition?.match(/filename="([^"]+)"/i);
      anchor.href = objectUrl;
      anchor.download = fileNameMatch?.[1] || fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Errore nell'esportazione", "error");
    } finally {
      setExporting(null);
    }
  }

  async function exportFile() {
    if (!selectedId) return;
    setShowPdfExportModal(true);
  }

  function togglePdfColumn(columnKey: PdfExportColumnKey) {
    setSelectedPdfColumns((current) =>
      current.includes(columnKey)
        ? current.filter((key) => key !== columnKey)
        : [...current, columnKey]
    );
  }

  async function confirmPdfExport() {
    if (!selectedId || selectedPdfColumns.length === 0) return;
    const params = new URLSearchParams({
      eventoId: selectedId,
      format: "pdf",
      columns: selectedPdfColumns.join(","),
    });
    await downloadExportFile(`/api/admin/iscrizioni/export?${params.toString()}`, "pdf");
    setShowPdfExportModal(false);
  }

  // Raggruppamento per famiglia (stesso nome+cognome del padre)
  const famiglie = useMemo(() => {
    const map = new Map<string, string>();
    for (const i of iscrizioni) {
      const key = `${normalize(i.padreNome)}|${normalize(i.padreCognome)}`;
      if (!map.has(key)) map.set(key, `${i.padreNome} ${i.padreCognome}`.trim());
    }
    return map;
  }, [iscrizioni]);

  function familyKeyOf(i: Iscrizione): string {
    return `${normalize(i.padreNome)}|${normalize(i.padreCognome)}`;
  }

  const familyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const i of iscrizioni) {
      const k = familyKeyOf(i);
      counts[k] = (counts[k] ?? 0) + 1;
    }
    return counts;
  }, [iscrizioni]);

  const filtered = useMemo(
    () =>
      filterAndSortRegistrations(iscrizioni, {
        search,
        activeFilters,
        sortBy,
      }),
    [iscrizioni, activeFilters, search, sortBy]
  );

  const filterCardCounts = useMemo(() => {
    const counts: Record<RegistrationFilterKey, number> = {
      paid: 0,
      unpaid: 0,
      chiesa: 0,
      luogo: 0,
    };

    for (const filter of REGISTRATION_FILTERS) {
      const nextFilters = new Set(activeFilters);
      nextFilters.add(filter.key);
      counts[filter.key] = filterAndSortRegistrations(iscrizioni, {
        search,
        activeFilters: nextFilters,
        sortBy,
      }).length;
    }

    return counts;
  }, [activeFilters, iscrizioni, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const paginatedIscrizioni = filtered.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [search, activeFilters, sortBy, selectedId]);

  function formatDate(dateStr?: string) {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("it-IT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ====================== VISTA LISTA EVENTI ======================
  if (!selectedId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="adm-title">Iscrizioni eventi</h1>
          <p className="adm-subtitle">
            Seleziona un evento per vedere la lista delle persone iscritte.
          </p>
        </div>

        {loadingEventi ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-muted" />
          </div>
        ) : eventi.length === 0 ? (
          <div className="bg-surface rounded-xl border border-border p-10 text-center text-muted">
            <Inbox className="w-8 h-8 mx-auto mb-2" />
            Nessun evento presente
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {eventi.map((ev, index) => {
              const limitato = typeof ev.postiDisponibili === "number" && ev.postiDisponibili > 0;
              const rimasti = limitato ? Math.max(0, (ev.postiDisponibili as number) - ev.iscritti) : null;
              return (
                <button
                  key={ev.id ?? `evento-${index}`}
                  onClick={() => openEvento(ev.id)}
                  className="text-left bg-surface rounded-xl border border-border p-5 hover:border-gold hover: transition-colors"
                >
                  <h3 className="font-medium text-foreground">{ev.titolo}</h3>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {new Date(ev.data).toLocaleDateString("it-IT")}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {ev.luogo}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                      <Users className="w-3.5 h-3.5" />
                      {ev.iscritti} iscritti
                    </span>
                    {limitato && (
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                          rimasti === 0 ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
                        }`}
                      >
                        {rimasti === 0 ? "Posti esauriti" : `${rimasti} posti rimasti`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ====================== VISTA DETTAGLIO EVENTO ======================
  return (
    <div className="space-y-6">
      <button
        onClick={backToList}
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-gold transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Tutti gli eventi
      </button>

      {loadingDettaglio ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-muted" />
        </div>
      ) : (
        <>
          {/* Intestazione evento + statistiche */}
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="adm-title">{evento?.titolo}</h1>
              <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {formatDate(evento?.data)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {evento?.luogo}
                </span>
              </div>
              {evento?.referente && (
                <div className="mt-3 inline-flex max-w-xl rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
                  <span className="font-medium">Referente pagamenti:</span>
                  <span className="ml-2">{evento.referente}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => exportFile()}
                disabled={iscrizioni.length === 0 || exporting !== null}
                className="inline-flex items-center gap-2 px-3 py-2 bg-danger text-white text-sm font-medium rounded-lg hover:bg-danger transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
              >
                {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} PDF
              </button>
            </div>
          </div>

          {/* Indicatori */}
          <div className="flex flex-wrap gap-3">
            <div className="bg-surface rounded-xl border border-border px-5 py-3">
              <p className="text-xs text-muted">Iscritti</p>
              <p className="adm-title">{summary.totali}</p>
            </div>
            {REGISTRATION_FILTERS.filter((filter) => {
              if (filter.key === "chiesa" || filter.key === "luogo") {
                return evento?.showRaccoglimento === true;
              }
              return true;
            }).map((filter) => {
              const isActive = activeFilters.has(filter.key);
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => toggleFilter(filter.key)}
                  className={`rounded-xl border px-5 py-3 text-left transition-colors ${
                    isActive ? filter.activeClassName : filter.inactiveClassName
                  }`}
                >
                  <p className="text-xs text-muted">{filter.label}</p>
                  <p className={`text-2xl font-medium ${filter.countClassName}`}>{filterCardCounts[filter.key]}</p>
                </button>
              );
            })}
          </div>

          {/* Ricerca e filtri */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cerca per nome, padre, telefono..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="flex flex-col text-xs font-medium text-muted">
                <span className="mb-1">Ordina per</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as RegistrationSortOption)}
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground/80"
                >
                  <option value="createdAtDesc">Più recenti</option>
                  <option value="createdAtAsc">Meno recenti</option>
                  <option value="nomeAsc">Nome A-Z</option>
                  <option value="nomeDesc">Nome Z-A</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilters(new Set());
                  setSortBy("createdAtDesc");
                }}
                className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:bg-background"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Tabella iscritti */}
          <div className="adm-table-wrap">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-4 py-3 font-medium text-muted">#</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Tipo</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Partecipante</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Padre</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Punto raccolta</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Contatti</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Note</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Pagamento</th>
                  <th className="text-left px-4 py-3 font-medium text-muted">Iscritto il</th>
                  <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedIscrizioni.length > 0 ? (
                  paginatedIscrizioni.map((i, idx) => {
                    const fk = familyKeyOf(i);
                    const isFamily = familyCounts[fk] > 1;
                    return (
                      <tr key={i._id} className="hover:bg-background transition-colors">
                        <td className="px-4 py-3 text-muted">{(page - 1) * limit + idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-1">
                            <span className={`inline-block w-fit rounded-md px-2 py-0.5 text-xs font-medium ${
                              i.registrationType === "family" ? "bg-gold/10 text-gold" :
                              i.registrationType === "other" ? "bg-warning/10 text-warning" :
                              "bg-surface-2 text-foreground/80"
                            }`}>
                              {i.registrationType === "family" ? "Famiglia" :
                               i.registrationType === "other" ? "Altro" : "Individuale"}
                            </span>
                            {i.registrationType === "family" && i.familyMembers && i.familyMembers.length > 0 && (
                              <div className="text-xs text-muted space-y-0.5">
                                {i.familyMembers.map((member, idx) => (
                                  <div key={idx} className="text-muted">
                                    <span className="font-medium text-muted">{member.role}:</span> {member.fullName}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {i.nome} {i.cognome}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          <div className="flex items-center gap-2">
                            <span>
                              {i.padreNome} {i.padreCognome}
                            </span>
                            {isFamily && (
                              <span
                                title="Stessa famiglia di altre iscrizioni"
                                className="px-1.5 py-0.5 rounded bg-gold/10 text-gold text-xs font-medium"
                              >
                                famiglia ×{familyCounts[fk]}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {i.raccoglimentoPunto ? (
                            <div className="text-sm text-foreground/80">
                              <div>{i.raccoglimentoPunto.label}</div>
                              <div className="text-xs text-muted">{i.raccoglimentoPunto.orario}</div>
                            </div>
                          ) : i.raccoglimento === "chiesa" ? (
                            <span className="text-sm text-foreground/80">In chiesa</span>
                          ) : i.raccoglimento === "luogo" ? (
                            <span className="text-sm text-foreground/80">Al luogo</span>
                          ) : (
                            <span className="text-sm text-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          <div className="flex flex-col gap-0.5">
                            <span className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-muted" />
                              {i.telefono}
                            </span>
                            {i.email && (
                              <span className="flex items-center gap-1.5 text-muted">
                                <Mail className="w-3 h-3 text-muted" />
                                {i.email}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted max-w-[200px] truncate" title={i.note}>
                          {i.note || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex min-w-[150px] flex-col gap-1">
                            <label className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80">
                              <input
                                type="checkbox"
                                checked={!!i.ha_pagato}
                                onChange={() => handlePaymentToggle(i)}
                                disabled={paymentSavingId === i._id}
                                aria-label={`Segna pagamento per ${i.nome} ${i.cognome}`}
                                className="h-4 w-4 rounded border-border text-success focus:ring-2 focus:ring-success/30 disabled:cursor-not-allowed disabled:opacity-60"
                              />
                              <span className={i.ha_pagato ? "text-success" : "text-warning"}>
                                {i.ha_pagato ? "Pagato" : "Da saldare"}
                              </span>
                            </label>
                            <div className="min-h-[16px] text-xs">
                              {paymentSavingId === i._id ? (
                                <span className="inline-flex items-center gap-1 text-muted">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Salvataggio...
                                </span>
                              ) : paymentSavedId === i._id ? (
                                <span className="inline-flex items-center gap-1 text-success">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Salvato
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted whitespace-nowrap">{formatDate(i.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <button aria-label="Modifica"
                              onClick={() => openEdit(i)}
                              className="adm-btn-icon"
                              title="Modifica iscrizione"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button aria-label="Elimina"
                              onClick={() => setDeleteTarget(i)}
                              className="adm-btn-icon is-danger"
                              title="Elimina iscrizione"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-muted">
                      {iscrizioni.length === 0
                        ? "Nessuna iscrizione per questo evento"
                        : "Nessun risultato per i filtri selezionati"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 gap-3 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <span>Mostra</span>
                  <select
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setPage(1);
                    }}
                    className="rounded-lg border border-border bg-surface px-2 py-1 text-sm text-foreground/80"
                  >
                    {[10, 20, 50, 100].map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                  <span>di {filtered.length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button aria-label="Pagina precedente"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="adm-btn-icon"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-muted">Pagina {page} di {totalPages}</span>
                  <button aria-label="Pagina successiva"
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="adm-btn-icon"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modal Modifica */}
      {editTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 animate-fade-in">
          <div className="bg-surface rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-surface z-10">
              <h3 className="text-lg font-medium text-foreground">Modifica Iscrizione</h3>
              <button aria-label="Chiudi"
                onClick={() => setEditTarget(null)}
                className="adm-btn-icon"
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {editTarget?.registrationType === "family" && (
                <div className="rounded-xl bg-gold/10 border border-gold/30 p-3">
                  <p className="text-sm text-gold">
                    <span className="font-medium">Iscrizione famigliare</span>
                    <br />
                    <span className="text-xs">I dati dei familiari non possono essere modificati da qui</span>
                  </p>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-iscrizioni-nome" className="adm-label">Nome</label>
                  <input id="adm-iscrizioni-nome"
                    type="text"
                    value={editForm.nome || ""}
                    onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })}
                    disabled={editTarget?.registrationType === "family"}
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none disabled:bg-surface-2 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="adm-iscrizioni-cognome" className="adm-label">Cognome</label>
                  <input id="adm-iscrizioni-cognome"
                    type="text"
                    value={editForm.cognome || ""}
                    onChange={(e) => setEditForm({ ...editForm, cognome: e.target.value })}
                    disabled={editTarget?.registrationType === "family"}
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none disabled:bg-surface-2 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-iscrizioni-nome-padre" className="adm-label">Nome Padre</label>
                  <input id="adm-iscrizioni-nome-padre"
                    type="text"
                    value={editForm.padreNome || ""}
                    onChange={(e) => setEditForm({ ...editForm, padreNome: e.target.value })}
                    disabled={editTarget?.registrationType === "family"}
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none disabled:bg-surface-2 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="adm-iscrizioni-cognome-padre" className="adm-label">Cognome Padre</label>
                  <input id="adm-iscrizioni-cognome-padre"
                    type="text"
                    value={editForm.padreCognome || ""}
                    onChange={(e) => setEditForm({ ...editForm, padreCognome: e.target.value })}
                    disabled={editTarget?.registrationType === "family"}
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none disabled:bg-surface-2 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="adm-iscrizioni-telefono" className="adm-label">Telefono</label>
                <input id="adm-iscrizioni-telefono"
                  type="text"
                  value={editForm.telefono || ""}
                  onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none"
                />
              </div>
              <div>
                <label htmlFor="adm-iscrizioni-email" className="adm-label">Email</label>
                <input id="adm-iscrizioni-email"
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none"
                />
              </div>
              <div>
                <label htmlFor="adm-iscrizioni-note" className="adm-label">Note</label>
                <textarea id="adm-iscrizioni-note"
                  value={editForm.note || ""}
                  onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:border-gold outline-none resize-none"
                />
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
                <input
                  type="checkbox"
                  checked={!!editForm.ha_pagato}
                  onChange={(e) => setEditForm({ ...editForm, ha_pagato: e.target.checked })}
                  className="h-4 w-4 rounded border-border text-success focus:ring-success/30"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">Pagamento ricevuto</p>
                  <p className="text-xs text-muted">Aggiorna lo stato economico dell&apos;iscrizione.</p>
                </div>
              </label>
              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => setEditTarget(null)}
                  className="flex-1 px-4 py-2 border border-border text-muted rounded-lg text-sm font-medium hover:bg-background transition-colors"
                >
                  Annulla
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-gold text-white rounded-lg text-sm font-medium hover:bg-gold-light transition-colors flex items-center justify-center gap-2 disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Salva Modifiche
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPdfExportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 animate-fade-in">
          <div className="bg-surface rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-surface z-10">
              <div>
                <h3 className="text-lg font-medium text-foreground">Esporta PDF</h3>
                <p className="adm-subtitle">Scegli quali colonne includere nel PDF prima di scaricarlo.</p>
              </div>
              <button aria-label="Chiudi"
                onClick={() => setShowPdfExportModal(false)}
                className="adm-btn-icon"
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PDF_EXPORT_COLUMNS.map((column) => {
                  const checked = selectedPdfColumns.includes(column.key);
                  return (
                    <label
                      key={column.key}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                        checked ? "border-gold bg-gold/5" : "border-border hover:bg-background"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePdfColumn(column.key)}
                        className="h-4 w-4 rounded border-border text-gold focus:ring-gold"
                      />
                      <span className="text-sm font-medium text-foreground">{column.label}</span>
                    </label>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background px-4 py-3">
                <p className="text-sm text-muted">
                  Colonne selezionate: <span className="font-medium text-foreground">{selectedPdfColumns.length}</span>
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPdfColumns(PDF_EXPORT_COLUMNS.map((column) => column.key))}
                    className="px-3 py-2 text-sm font-medium text-muted hover:text-foreground"
                  >
                    Seleziona tutto
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPdfColumns([])}
                    className="px-3 py-2 text-sm font-medium text-muted hover:text-foreground"
                  >
                    Deseleziona tutto
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPdfExportModal(false)}
                  className="flex-1 px-4 py-2 border border-border text-muted rounded-lg text-sm font-medium hover:bg-background transition-colors"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  onClick={confirmPdfExport}
                  disabled={selectedPdfColumns.length === 0 || exporting !== null}
                  className="flex-1 px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium hover:bg-danger transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted inline-flex items-center justify-center gap-2"
                >
                  {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  Scarica PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina iscrizione"
        message={`Sei sicuro di voler eliminare l'iscrizione di "${deleteTarget?.nome} ${deleteTarget?.cognome}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
