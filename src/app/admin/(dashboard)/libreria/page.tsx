"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface Libro {
  id: string;
  slug: string;
  titolo: string;
  autore: string;
  tipo: string;
  descrizione: string;
  urlPDF: string;
  copertina: string;
  iconeCorrelate: string[];
}

const tipi = ["Liturgia", "Patristica", "Vangelo", "Catechismo", "Sinassario", "Altro"];

const emptyForm: Omit<Libro, "id"> = {
  slug: "", titolo: "", autore: "", tipo: "Liturgia", descrizione: "",
  urlPDF: "", copertina: "", iconeCorrelate: [],
};

export default function AdminLibreriaPage() {
  const [libri, setLibri] = useState<Libro[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Libro | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchData() {
    const res = await adminFetch("/api/admin/libreria");
    setLibri(await res.json());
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

  function openEdit(libro: Libro) {
    setEditId(libro.id);
    setForm({ slug: libro.slug, titolo: libro.titolo, autore: libro.autore, tipo: libro.tipo, descrizione: libro.descrizione, urlPDF: libro.urlPDF, copertina: libro.copertina, iconeCorrelate: libro.iconeCorrelate });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.slug || slugify(form.titolo);
      const payload = { ...form, slug };

      if (editId) {
        const res = await adminFetch("/api/admin/libreria", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...payload }),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Libro modificato");
      } else {
        const res = await adminFetch("/api/admin/libreria", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Libro aggiunto");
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
      const res = await adminFetch(`/api/admin/libreria?id=${deleteTarget.id}`, { method: "DELETE" });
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
          <h1 className="adm-title">Gestione libreria</h1>
          <p className="adm-subtitle">{libri.length} libri/testi sacri</p>
        </div>
        <button onClick={openAdd} className="adm-btn adm-btn-primary">
          <Plus className="w-4 h-4" /> Aggiungi libro
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">{editId ? "Modifica libro" : "Nuovo libro"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-libreria-titolo" className="adm-label">Titolo</label>
              <input id="adm-libreria-titolo" type="text" value={form.titolo} onChange={(e) => setForm({ ...form, titolo: e.target.value })} required placeholder="Titolo del libro" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-libreria-autore" className="adm-label">Autore</label>
              <input id="adm-libreria-autore" type="text" value={form.autore} onChange={(e) => setForm({ ...form, autore: e.target.value })} required placeholder="Autore" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-libreria-tipo" className="adm-label">Tipo</label>
              <select id="adm-libreria-tipo" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="adm-input">
                {tipi.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="adm-libreria-slug" className="adm-label">Slug</label>
              <input id="adm-libreria-slug" type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Auto-generato dal titolo" className="adm-input" />
            </div>
          </div>
          <div>
            <label htmlFor="adm-libreria-descrizione" className="adm-label">Descrizione</label>
            <textarea id="adm-libreria-descrizione" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} rows={3} placeholder="Descrizione breve" className="adm-input" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-libreria-url-pdf" className="adm-label">URL PDF</label>
              <input id="adm-libreria-url-pdf" type="text" value={form.urlPDF} onChange={(e) => setForm({ ...form, urlPDF: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
              <p className="adm-hint">Link Google Drive del PDF</p>
            </div>
            <div>
              <label htmlFor="adm-libreria-immagine-copertina" className="adm-label">Immagine copertina</label>
              <input id="adm-libreria-immagine-copertina" type="text" value={form.copertina} onChange={(e) => setForm({ ...form, copertina: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
              <p className="adm-hint">Link Google Drive dell&apos;immagine</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
              {saving ? "Salvando..." : editId ? "Salva modifiche" : "Aggiungi"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="adm-btn adm-btn-secondary">
              Annulla
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="adm-table-wrap">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="bg-background border-b border-border">
              <th className="text-left px-4 py-3 font-medium text-muted">Titolo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Tipo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Autore</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {libri.map((libro) => (
              <tr key={libro.id} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium text-foreground">{libro.titolo}</td>
                <td className="px-4 py-3 text-muted">{libro.tipo}</td>
                <td className="px-4 py-3 text-muted">{libro.autore}</td>
                <td className="px-4 py-3 text-right">
                  <button aria-label="Modifica" onClick={() => openEdit(libro)} className="adm-btn-icon"><Pencil className="w-4 h-4" /></button>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(libro)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {libri.length === 0 && <p className="adm-empty border-0">Nessun libro presente</p>}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina libro"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.titolo}"? Questa azione non è reversibile.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
