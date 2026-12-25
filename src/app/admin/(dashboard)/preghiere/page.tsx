"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface Preghiera {
  id: string;
  slug: string;
  titolo: string;
  descrizione: string;
  urlPDF?: string;
  testoInline?: string;
  categoria: string;
}

const categorie = ["Preghiere fondamentali", "Agpeya", "Preghiere liturgiche", "Preghiere mariane", "Altro"];

const emptyForm: Omit<Preghiera, "id"> = {
  slug: "", titolo: "", descrizione: "", urlPDF: "", testoInline: "", categoria: "Preghiere fondamentali",
};

export default function AdminPreghierePage() {
  const [preghiere, setPreghiere] = useState<Preghiera[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Preghiera | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchData() {
    const res = await adminFetch("/api/admin/preghiere");
    setPreghiere(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function openAdd() {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(p: Preghiera) {
    setEditId(p.id);
    setForm({ slug: p.slug, titolo: p.titolo, descrizione: p.descrizione, urlPDF: p.urlPDF || "", testoInline: p.testoInline || "", categoria: p.categoria });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.slug || slugify(form.titolo);
      const payload = { ...form, slug };

      if (editId) {
        const res = await adminFetch("/api/admin/preghiere", {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...payload }),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Preghiera modificata");
      } else {
        const res = await adminFetch("/api/admin/preghiere", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Preghiera aggiunta");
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
      const res = await adminFetch(`/api/admin/preghiere?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Errore server");
      showToast("Eliminata");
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
          <h1 className="adm-title">Gestione preghiere</h1>
          <p className="adm-subtitle">{preghiere.length} preghiere</p>
        </div>
        <button onClick={openAdd} className="adm-btn adm-btn-primary">
          <Plus className="w-4 h-4" /> Aggiungi preghiera
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">{editId ? "Modifica preghiera" : "Nuova preghiera"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-preghiere-titolo" className="adm-label">Titolo</label>
              <input id="adm-preghiere-titolo" type="text" value={form.titolo} onChange={(e) => setForm({ ...form, titolo: e.target.value })} required placeholder="Titolo preghiera" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-preghiere-categoria" className="adm-label">Categoria</label>
              <select id="adm-preghiere-categoria" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="adm-input">
                {categorie.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="adm-preghiere-slug" className="adm-label">Slug</label>
              <input id="adm-preghiere-slug" type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Auto-generato" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-preghiere-url-pdf" className="adm-label">URL PDF (opzionale)</label>
              <input id="adm-preghiere-url-pdf" type="text" value={form.urlPDF} onChange={(e) => setForm({ ...form, urlPDF: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
              <p className="adm-hint">Link Google Drive del PDF</p>
            </div>
          </div>
          <div>
            <label htmlFor="adm-preghiere-descrizione" className="adm-label">Descrizione</label>
            <textarea id="adm-preghiere-descrizione" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} rows={2} placeholder="Breve descrizione" className="adm-input" />
          </div>
          <div>
            <label htmlFor="adm-preghiere-testo-preghiera" className="adm-label">Testo preghiera (opzionale)</label>
            <textarea id="adm-preghiere-testo-preghiera" value={form.testoInline} onChange={(e) => setForm({ ...form, testoInline: e.target.value })} rows={5} placeholder="Testo completo della preghiera" className="adm-input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary text-sm">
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
              <th className="text-left px-4 py-3 font-medium text-muted">Categoria</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Formato</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {preghiere.map((p) => (
              <tr key={p.id} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium text-foreground">{p.titolo}</td>
                <td className="px-4 py-3 text-muted">{p.categoria}</td>
                <td className="px-4 py-3 text-muted">{p.testoInline ? "Testo" : "PDF"}</td>
                <td className="px-4 py-3 text-right">
                  <button aria-label="Modifica" onClick={() => openEdit(p)} className="adm-btn-icon"><Pencil className="w-4 h-4" /></button>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(p)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {preghiere.length === 0 && <p className="adm-empty border-0">Nessuna preghiera presente</p>}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina preghiera"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.titolo}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
