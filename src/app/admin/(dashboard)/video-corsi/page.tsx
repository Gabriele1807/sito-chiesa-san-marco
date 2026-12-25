"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface VideoCorso {
  id: string;
  titolo: string;
  descrizione: string;
  urlVideo: string;
  categoria: string;
  thumbnail?: string;
}

const categorie = ["Canti liturgici", "Corsi di preghiera", "Meditazioni", "Altro"];

const emptyForm: Omit<VideoCorso, "id"> = {
  titolo: "",
  descrizione: "",
  urlVideo: "",
  categoria: "Canti liturgici",
  thumbnail: "",
};

export default function AdminVideoCorsiPage() {
  const [items, setItems] = useState<VideoCorso[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<VideoCorso | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchData() {
    const res = await adminFetch("/api/admin/video-corsi");
    setItems(await res.json());
    setLoading(false);
  }

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) =>
      item.titolo.toLowerCase().includes(query) ||
      item.descrizione.toLowerCase().includes(query) ||
      item.urlVideo.toLowerCase().includes(query) ||
      item.categoria.toLowerCase().includes(query)
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / limit));
  const paginatedItems = filteredItems.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [search, limit]);

  function openAdd() {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(item: VideoCorso) {
    setEditId(item.id);
    setForm({
      titolo: item.titolo,
      descrizione: item.descrizione,
      urlVideo: item.urlVideo,
      categoria: item.categoria,
      thumbnail: item.thumbnail || "",
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };

      if (editId) {
        const res = await adminFetch("/api/admin/video-corsi", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...payload }),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Video modificato");
      } else {
        const res = await adminFetch("/api/admin/video-corsi", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Video aggiunto");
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
      const res = await adminFetch(`/api/admin/video-corsi?id=${deleteTarget.id}`, { method: "DELETE" });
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="adm-title">Gestione video e corsi</h1>
          <p className="adm-subtitle">{filteredItems.length} contenuti video</p>
        </div>
        <button
          onClick={openAdd}
          className="btn-primary text-sm"
        >
          <Plus className="w-4 h-4" /> Aggiungi video
        </button>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca video..."
            className="w-full pl-3 pr-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-gold-light"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          <span>Mostra</span>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="rounded-lg border border-border bg-surface px-2 py-1 text-sm text-foreground/80"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          <span>di {filteredItems.length}</span>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">{editId ? "Modifica video" : "Nuovo video"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-video-corsi-titolo" className="adm-label">Titolo</label>
              <input id="adm-video-corsi-titolo"
                type="text"
                value={form.titolo}
                onChange={(e) => setForm({ ...form, titolo: e.target.value })}
                required
                placeholder="Titolo video"
                className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background text-foreground"
              />
            </div>
            <div>
              <label htmlFor="adm-video-corsi-categoria" className="adm-label">Categoria</label>
              <select id="adm-video-corsi-categoria"
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background text-foreground"
              >
                {categorie.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="adm-video-corsi-url-video" className="adm-label">URL video</label>
              <input id="adm-video-corsi-url-video"
                type="text"
                value={form.urlVideo}
                onChange={(e) => setForm({ ...form, urlVideo: e.target.value })}
                required
                placeholder="https://www.youtube.com/watch?v=..."
                className="adm-input"
              />
            </div>
            <div>
              <label htmlFor="adm-video-corsi-thumbnail" className="adm-label">Thumbnail (opzionale)</label>
              <input id="adm-video-corsi-thumbnail"
                type="text"
                value={form.thumbnail}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                placeholder="https://..."
                className="adm-input"
              />
            </div>
          </div>
          <div>
            <label htmlFor="adm-video-corsi-descrizione" className="adm-label">Descrizione</label>
            <textarea id="adm-video-corsi-descrizione"
              value={form.descrizione}
              onChange={(e) => setForm({ ...form, descrizione: e.target.value })}
              rows={3}
              placeholder="Descrizione del contenuto video"
              className="adm-input"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary text-sm disabled:border-border disabled:bg-surface-2 disabled:text-muted"
            >
              {saving ? "Salvando..." : editId ? "Salva modifiche" : "Aggiungi"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="adm-btn adm-btn-secondary"
            >
              Annulla
            </button>
          </div>
        </form>
      )}

      <div className="adm-table-wrap">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="bg-surface border-b border-border">
              <th className="text-left px-4 py-3 font-medium text-muted">Titolo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Categoria</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Link</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {paginatedItems.map((item) => (
              <tr key={item.id} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium text-foreground">{item.titolo}</td>
                <td className="px-4 py-3 text-muted">{item.categoria}</td>
                <td className="px-4 py-3 text-muted truncate max-w-[240px]">{item.urlVideo}</td>
                <td className="px-4 py-3 text-right">
                  <button aria-label="Modifica" onClick={() => openEdit(item)} className="adm-btn-icon">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(item)} className="adm-btn-icon is-danger">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {paginatedItems.length === 0 && <p className="text-center py-8 text-muted text-sm">{search ? "Nessun video trovato" : "Nessun video presente"}</p>}
      </div>
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 text-sm text-muted border-t border-border">
          <span>Pagina {page} di {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded-lg border border-border px-3 py-1 disabled:border-border disabled:bg-surface-2 disabled:text-muted"
            >
              Precedente
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="rounded-lg border border-border px-3 py-1 disabled:border-border disabled:bg-surface-2 disabled:text-muted"
            >
              Successiva
            </button>
          </div>
        </div>
      )}

      <p className="adm-meta">
        I contenuti qui modificati vengono pubblicati nella sezione pubblica Preghiere & Testi.
      </p>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina video"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.titolo}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}