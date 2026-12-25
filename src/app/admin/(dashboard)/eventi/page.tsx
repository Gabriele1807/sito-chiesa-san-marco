"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface Evento {
  id: string;
  slug: string;
  titolo: string;
  data: string;
  dataFine?: string;
  descrizione: string;
  luogo: string;
  referente?: string;
  postiDisponibili?: number;
  immagine?: string;
  showRaccoglimento?: boolean;
  raccoglimento?: Array<{ label: string; orario: string }>;
  paymentDeadline?: string;
}

const emptyForm: Omit<Evento, "id"> = {
  slug: "",
  titolo: "",
  data: "",
  dataFine: "",
  descrizione: "",
  luogo: "",
  referente: "",
  postiDisponibili: undefined,
  immagine: "",
  showRaccoglimento: false,
  raccoglimento: [{ label: "", orario: "" }],
  paymentDeadline: "",
};

/** Il motivo scritto dal server, così chi compila sa che cosa correggere. */
async function motivoDelRifiuto(res: Response): Promise<string> {
  const corpo = (await res.json().catch(() => null)) as { error?: unknown } | null;
  return typeof corpo?.error === "string" ? corpo.error : "Evento non salvato: riprova tra poco.";
}

export default function AdminEventiPage() {
  const [eventi, setEventi] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Evento | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchData() {
    const res = await adminFetch("/api/admin/eventi");
    setEventi(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function openAdd() {
    setEditId(null);
    // Default raccolgimento points: admin only sets the time
    setForm({
      ...emptyForm,
      showRaccoglimento: true,
      raccoglimento: [
        { label: "Davanti alla chiesa", orario: "" },
        { label: "Davanti al luogo dell'evento", orario: "" },
      ],
    });
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(ev: Evento) {
    setEditId(ev.id);
    setForm({
      slug: ev.slug,
      titolo: ev.titolo,
      data: ev.data.slice(0, 16),
      dataFine: ev.dataFine?.slice(0, 16) || "",
      descrizione: ev.descrizione,
      luogo: ev.luogo,
      referente: ev.referente || "",
      postiDisponibili: ev.postiDisponibili,
      immagine: ev.immagine || "",
      showRaccoglimento: Boolean(ev.showRaccoglimento),
      raccoglimento: (ev.raccoglimento && ev.raccoglimento.length > 0 ? ev.raccoglimento : [{ label: "", orario: "" }]).map((point) => ({
        label: point.label || "",
        orario: point.orario || "",
      })),
      paymentDeadline: ev.paymentDeadline?.slice(0, 16) || "",
    });
    setFormError(null);
    setShowForm(true);
  }

  function updateRaccoglimentoPoint(index: number, field: "label" | "orario", value: string) {
    setForm((current) => ({
      ...current,
      raccoglimento: (current.raccoglimento ?? []).map((point, pointIndex) =>
        pointIndex === index ? { ...point, [field]: value } : point
      ),
    }));
  }

  function addRaccoglimentoPoint() {
    setForm((current) => ({
      ...current,
      raccoglimento: [...(current.raccoglimento ?? []), { label: "", orario: "" }],
    }));
  }

  function removeRaccoglimentoPoint(index: number) {
    setForm((current) => ({
      ...current,
      raccoglimento: (current.raccoglimento ?? []).filter((_, pointIndex) => pointIndex !== index),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const slug = form.slug || slugify(form.titolo);
      const currentRaccoglimento = form.raccoglimento ?? [];
      const raccoglimento = form.showRaccoglimento
        ? currentRaccoglimento
            .map((point) => ({ label: point.label.trim(), orario: point.orario.trim() }))
            .filter((point) => point.label || point.orario)
        : [];

      if (form.showRaccoglimento) {
        const hasInvalidPoint = raccoglimento.some((point) => !point.label || !point.orario);
        if (raccoglimento.length === 0) {
          setFormError("Aggiungi almeno un punto di raccolta.");
          return;
        }
        if (hasInvalidPoint) {
          setFormError("Compila nome e orario per ogni punto di raccolta.");
          return;
        }
      }

      const payload = {
        ...form,
        slug,
        referente: form.referente?.trim() || undefined,
        postiDisponibili: form.postiDisponibili ? Number(form.postiDisponibili) : undefined,
        showRaccoglimento: Boolean(form.showRaccoglimento),
        raccoglimento,
        paymentDeadline: form.paymentDeadline?.trim() || undefined,
      };

      if (editId) {
        const res = await adminFetch("/api/admin/eventi", {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...payload }),
        });
        if (!res.ok) return setFormError(await motivoDelRifiuto(res));
        showToast("Evento modificato");
      } else {
        const res = await adminFetch("/api/admin/eventi", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) return setFormError(await motivoDelRifiuto(res));
        showToast("Evento aggiunto");
      }
      setShowForm(false);
      fetchData();
    } catch {
      showToast("Errore nel salvataggio", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/eventi?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Errore server");
      showToast("Eliminato");
      setDeleteTarget(null);
      fetchData();
    } catch {
      showToast("Errore nell'eliminazione", "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-muted" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="adm-title">Gestione eventi</h1>
          <p className="adm-subtitle">{eventi.length} eventi</p>
        </div>
        <button onClick={openAdd} className="adm-btn adm-btn-primary">
          <Plus className="w-4 h-4" /> Aggiungi evento
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">{editId ? "Modifica evento" : "Nuovo evento"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-eventi-titolo" className="adm-label">Titolo</label>
              <input id="adm-eventi-titolo" type="text" value={form.titolo} onChange={(e) => setForm({ ...form, titolo: e.target.value })} required placeholder="Titolo evento" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-eventi-luogo" className="adm-label">Luogo</label>
              <input id="adm-eventi-luogo" type="text" value={form.luogo} onChange={(e) => setForm({ ...form, luogo: e.target.value })} required placeholder="Chiesa di San Marco, Milano" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-eventi-referente-pagamenti" className="adm-label">Referente pagamenti</label>
              <input id="adm-eventi-referente-pagamenti" type="text" value={form.referente ?? ""} onChange={(e) => setForm({ ...form, referente: e.target.value })} placeholder="Nome e cognome del referente" className="adm-input" />
              <p className="adm-hint">Nome e cognome della persona a cui consegnare i pagamenti dell&apos;evento</p>
            </div>
            <div>
              <label htmlFor="adm-eventi-data-inizio" className="adm-label">Data inizio</label>
              <input id="adm-eventi-data-inizio" type="datetime-local" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} required className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-eventi-data-fine" className="adm-label">Data fine (opzionale)</label>
              <input id="adm-eventi-data-fine" type="datetime-local" value={form.dataFine} onChange={(e) => setForm({ ...form, dataFine: e.target.value })} className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-eventi-posti-disponibili" className="adm-label">Posti disponibili</label>
              <input id="adm-eventi-posti-disponibili" type="number" min={1} value={form.postiDisponibili || ""} onChange={(e) => setForm({ ...form, postiDisponibili: e.target.value ? Number(e.target.value) : undefined })} placeholder="Illimitati" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-eventi-immagine" className="adm-label">Immagine (URL)</label>
              <input id="adm-eventi-immagine" type="text" value={form.immagine} onChange={(e) => setForm({ ...form, immagine: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
              <p className="adm-hint">Link Google Drive dell&apos;immagine</p>
            </div>
            <div>
              <label htmlFor="adm-eventi-scadenza-pagamento" className="adm-label">Scadenza pagamento</label>
              <input id="adm-eventi-scadenza-pagamento" type="datetime-local" value={form.paymentDeadline ?? ""} onChange={(e) => setForm({ ...form, paymentDeadline: e.target.value })} className="adm-input" />
              <p className="adm-hint">Mostra un banner pubblico con la scadenza del pagamento.</p>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-background p-4">
            <label className="flex items-center gap-3 text-sm font-medium text-foreground/80">
              <input
                type="checkbox"
                checked={Boolean(form.showRaccoglimento)}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    showRaccoglimento: e.target.checked,
                    raccoglimento:
                      e.target.checked && (current.raccoglimento?.length ?? 0) === 0
                        ? [{ label: "", orario: "" }]
                        : current.raccoglimento ?? [],
                  }))
                }
                className="h-4 w-4 rounded border-border text-gold focus:ring-gold"
              />
              Mostra opzione raccoglimento nel form pubblico
            </label>
            <p className="text-xs text-muted mt-1">Se disattivato, la sezione non appare nell&apos;iscrizione pubblica.</p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h4 className="text-sm font-medium text-foreground">Punti di raccolta</h4>
                <p className="text-xs text-muted">Ogni punto richiede nome e orario nel formato HH:mm.</p>
              </div>
              <button
                type="button"
                onClick={addRaccoglimentoPoint}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs font-medium text-gold"
              >
                <Plus className="w-3.5 h-3.5" /> Aggiungi punto di raccolta
              </button>
            </div>
            <div className="space-y-3">
              {(form.raccoglimento ?? []).map((point, index) => (
                <div key={index} className="rounded-lg border border-border p-3">
                  <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                      <label htmlFor={`adm-eventi-nome-punto-${index}`} className="adm-label">Nome punto</label>
                      <input id={`adm-eventi-nome-punto-${index}`}
                        type="text"
                        value={point.label}
                        onChange={(e) => updateRaccoglimentoPoint(index, "label", e.target.value)}
                        placeholder="Es. Davanti alla chiesa"
                        className="adm-input"
                        // If label matches one of the defaults, admin should only set time
                        disabled={point.label === "Davanti alla chiesa" || point.label === "Davanti al luogo dell'evento"}
                      />
                    </div>
                    <div className="w-36 shrink-0">
                      <label htmlFor={`adm-eventi-orario-di-raccolta-${index}`} className="adm-label">Orario di raccolta</label>
                      <input id={`adm-eventi-orario-di-raccolta-${index}`}
                        type="time"
                        value={point.orario}
                        onChange={(e) => updateRaccoglimentoPoint(index, "orario", e.target.value)}
                        className="adm-input"
                      />
                    </div>
                    {!(point.label === "Davanti alla chiesa" || point.label === "Davanti al luogo dell'evento") && (
                      <button
                        type="button"
                        onClick={() => removeRaccoglimentoPoint(index)}
                        className="mt-6 inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Rimuovi
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
          </div>

          <div>
            <label htmlFor="adm-eventi-descrizione" className="adm-label">Descrizione</label>
            <textarea id="adm-eventi-descrizione" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} rows={3} placeholder="Descrizione dell'evento" className="adm-input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
              {saving ? "Salvando..." : editId ? "Salva modifiche" : "Aggiungi"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="adm-btn adm-btn-secondary">Annulla</button>
          </div>
        </form>
      )}

      <div className="adm-table-wrap">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="bg-background border-b border-border">
              <th className="text-left px-4 py-3 font-medium text-muted">Titolo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Data</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Luogo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Referente</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Posti</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {eventi.map((ev, i) => (
              <tr key={ev.id ?? ev.slug ?? `evento-${i}`} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium text-foreground">{ev.titolo}</td>
                <td className="px-4 py-3 text-muted">{new Date(ev.data).toLocaleDateString("it-IT")}</td>
                <td className="px-4 py-3 text-muted">{ev.luogo}</td>
                <td className="px-4 py-3 text-muted">{ev.referente || "—"}</td>
                <td className="px-4 py-3 text-muted">{ev.postiDisponibili ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  <button aria-label="Modifica" onClick={() => openEdit(ev)} className="adm-btn-icon"><Pencil className="w-4 h-4" /></button>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(ev)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {eventi.length === 0 && <p className="adm-empty border-0">Nessun evento presente</p>}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina evento"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.titolo}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
