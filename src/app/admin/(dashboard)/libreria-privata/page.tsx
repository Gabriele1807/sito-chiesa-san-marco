"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Trash2, Download, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface FilePrivato {
  id: string;
  nome: string;
  descrizione: string;
  tipo: string;
  url: string;
  dataCaricamento: string;
}

const tipiFile = ["PDF", "Immagine", "Documento", "Altro"];

export default function AdminLibreriaPrivataPage() {
  const [files, setFiles] = useState<FilePrivato[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: "", descrizione: "", tipo: "PDF", url: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FilePrivato | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchData() {
    const res = await adminFetch("/api/admin/libreria-privata");
    setFiles(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch("/api/admin/libreria-privata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // La data di caricamento la imposta il server.
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Errore server");
      showToast("File caricato");
      setShowForm(false);
      setForm({ nome: "", descrizione: "", tipo: "PDF", url: "" });
      fetchData();
    } catch {
      showToast("Errore nel caricamento", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/libreria-privata?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Errore server");
      showToast("File eliminato");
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
          <h1 className="adm-title">Libreria privata</h1>
          <p className="adm-subtitle">{files.length} file privati — elenco visibile solo agli admin</p>
        </div>
        <button onClick={() => setShowForm(true)} className="adm-btn adm-btn-primary">
          <Plus className="w-4 h-4" /> Carica file
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="adm-card p-6 space-y-4">
          <h3 className="text-lg font-medium text-foreground">Nuovo file privato</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-libreria-privata-nome-titolo" className="adm-label">Nome / Titolo</label>
              <input id="adm-libreria-privata-nome-titolo" type="text" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required placeholder="Nome del file" className="adm-input" />
            </div>
            <div>
              <label htmlFor="adm-libreria-privata-tipo" className="adm-label">Tipo</label>
              <select id="adm-libreria-privata-tipo" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="adm-input">
                {tipiFile.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="adm-libreria-privata-descrizione" className="adm-label">Descrizione (opzionale)</label>
            <textarea id="adm-libreria-privata-descrizione" value={form.descrizione} onChange={(e) => setForm({ ...form, descrizione: e.target.value })} rows={2} placeholder="Breve descrizione" className="adm-input" />
          </div>
          <div>
            <label htmlFor="adm-libreria-privata-url-link-google-drive" className="adm-label">URL / Link Google Drive</label>
            <input id="adm-libreria-privata-url-link-google-drive" type="text" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required placeholder="https://drive.google.com/file/d/.../view" className="adm-input" />
            <p className="adm-hint">Incolla il link di condivisione di Google Drive</p>
            <p className="text-xs text-warning mt-1">
              Il sito protegge solo l&apos;elenco: il file resta su Google Drive. In Drive imposta
              &quot;Accesso limitato&quot; e condividilo solo con gli account degli admin, mai
              &quot;Chiunque abbia il link&quot;.
            </p>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="adm-btn adm-btn-primary">
              {saving ? "Caricando..." : "Carica"}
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
              <th className="text-left px-4 py-3 font-medium text-muted">Tipo</th>
              <th className="text-left px-4 py-3 font-medium text-muted">Data caricamento</th>
              <th className="text-right px-4 py-3 font-medium text-muted">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.id} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-alt">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{f.nome}</p>
                  {f.descrizione && <p className="text-xs text-muted mt-0.5">{f.descrizione}</p>}
                </td>
                <td className="px-4 py-3 text-muted">{f.tipo}</td>
                <td className="px-4 py-3 text-muted">{new Date(f.dataCaricamento).toLocaleDateString("it-IT")}</td>
                <td className="px-4 py-3 text-right">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-muted hover:text-gold transition-colors inline-block"><Download className="w-4 h-4" /></a>
                  <button aria-label="Elimina" onClick={() => setDeleteTarget(f)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {files.length === 0 && <p className="adm-empty border-0">Nessun file privato caricato</p>}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina file"
        message={`Sei sicuro di voler eliminare "${deleteTarget?.nome}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
