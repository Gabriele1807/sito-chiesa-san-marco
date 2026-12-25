"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface Icona {
  id: string;
  slug: string;
  nome: string;
  nomeSanto: string;
  descrizione: string;
  descrizioneEstesa: string;
  posizione: string;
  categoria: string;
  immagini: string[];
  tecnica: string;
  autore: string;
  anno: string;
  testiCorrelati: string[];
  iconeCorrelate: string[];
}

const categorie = ["Santi", "Vergine Maria", "Angeli", "Profeti", "Padri della Chiesa", "Altro"];

const emptyForm: Omit<Icona, "id"> = {
  slug: "", nome: "", nomeSanto: "", descrizione: "", descrizioneEstesa: "",
  posizione: "", categoria: "Santi", immagini: [], tecnica: "", autore: "", anno: "",
  testiCorrelati: [], iconeCorrelate: [],
};

export default function AdminIconePage() {
  const [icone, setIcone] = useState<Icona[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Icona | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [immaginiStr, setImmaginiStr] = useState("");

  async function fetchData() {
    const res = await adminFetch("/api/admin/icone");
    setIcone(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function openAdd() {
    setEditId(null);
    setForm(emptyForm);
    setImmaginiStr("");
    setShowForm(true);
  }

  function openEdit(icona: Icona) {
    setEditId(icona.id);
    setForm({ ...icona });
    setImmaginiStr(icona.immagini.join(", "));
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.slug || slugify(form.nomeSanto);
      const immagini = immaginiStr.split(",").map((s) => s.trim()).filter(Boolean);
      const payload = { ...form, slug, immagini };

      if (editId) {
        const res = await adminFetch("/api/admin/icone", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, ...payload }),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Icona modificata");
      } else {
        const res = await adminFetch("/api/admin/icone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Errore server");
        showToast("Icona aggiunta");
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
      const res = await adminFetch(`/api/admin/icone?id=${deleteTarget.id}`, { method: "DELETE" });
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
          <h1 className="adm-title">Gestione icone</h1>
          <p className="adm-subtitle">{icone.length} icone nella galleria</p>
        </div>
        <button onClick={openAdd} className="adm-btn adm-btn-primary">
          <Plus className="w-4 h-4" /> Aggiungi icona
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">{editId ? "Modifica icona" : "Nuova icona"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-icone-nome-santo-a" className="adm-label">Nome Santo/a</label>
              <input id="adm-icone-nome-santo-a" type="text" value={form.nomeSanto} onChange={(e) => setForm({ ...form, nomeSanto: e.target.value, nome: `Icona di ${e.target.value}` })} required placeholder="San Marco Evangelista" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-slug" className="adm-label">Slug</label>
              <input id="adm-icone-slug" type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Auto-generato" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-posizione-in-chiesa" className="adm-label">Posizione in chiesa</label>
              <input id="adm-icone-posizione-in-chiesa" type="text" value={form.posizione} onChange={(e) => setForm({ ...form, posizione: e.target.value })} placeholder="Altare principale" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-categoria" className="adm-label">Categoria</label>
              <select id="adm-icone-categoria" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="adm-input">
                {categorie.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="adm-icone-tecnica" className="adm-label">Tecnica</label>
              <input id="adm-icone-tecnica" type="text" value={form.tecnica} onChange={(e) => setForm({ ...form, tecnica: e.target.value })} placeholder="Tempera su legno" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-autore" className="adm-label">Autore</label>
              <input id="adm-icone-autore" type="text" value={form.autore} onChange={(e) => setForm({ ...form, autore: e.target.value })} placeholder="Iconografo copto" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-anno" className="adm-label">Anno</label>
              <input id="adm-icone-anno" type="text" value={form.anno} onChange={(e) => setForm({ ...form, anno: e.target.value })} placeholder="2024" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-icone-immagini" className="adm-label">Immagini (URLs separati da virgola)</label>
              <input id="adm-icone-immagini" type="text" value={immaginiStr} onChange={(e) => setImmaginiStr(e.target.value)} placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
              <p className="adm-hint">Incolla il link di condivisione di Google Drive</p>
            </div>
          </div>
          <div>
            <label htmlFor="adm-icone-descrizione-breve" className="adm-label">Descrizione breve</label>
            <textarea id="adm-icone-descrizione-breve" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} rows={2} placeholder="Breve descrizione" className="adm-input" />
          </div>
          <div>
            <label htmlFor="adm-icone-storia-completa" className="adm-label">Storia completa</label>
            <textarea id="adm-icone-storia-completa" value={form.descrizioneEstesa} onChange={(e) => setForm({ ...form, descrizioneEstesa: e.target.value })} rows={5} placeholder="Testo completo della storia dell'icona" className="adm-input" />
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
              <th className="text-left px-4 py-3 font-medium text-muted">Nome</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Posizione</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Categoria</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {icone.map((icona) => (
              <tr key={icona.id} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium text-foreground">{icona.nomeSanto}</td>
                <td className="px-4 py-3 text-muted">{icona.posizione}</td>
                <td className="px-4 py-3 text-muted">{icona.categoria}</td>
                <td className="px-4 py-3 text-right">
                  <button aria-label="Modifica" onClick={() => openEdit(icona)} className="adm-btn-icon"><Pencil className="w-4 h-4" /></button>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(icona)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {icone.length === 0 && <p className="adm-empty border-0">Nessuna icona presente</p>}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina icona"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.nomeSanto}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
