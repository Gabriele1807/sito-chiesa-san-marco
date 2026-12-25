"use client";

import { useState, useEffect } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface Celebrazione {
  tipo: string;
  orario: string;
  note?: string;
}

interface Orario {
  giorno: string;
  celebrazioni: Celebrazione[];
}

const giorniSettimana = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];

export default function AdminOrariPage() {
  const [orari, setOrari] = useState<Orario[]>([]);
  const [loading, setLoading] = useState(true);
  const [editGiorno, setEditGiorno] = useState<string | null>(null);
  const [celebrazioni, setCelebrazioni] = useState<Celebrazione[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGiorno, setNewGiorno] = useState("");

  async function fetchData() {
    const res = await adminFetch("/api/admin/orari");
    setOrari(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function startEdit(orario: Orario) {
    setEditGiorno(orario.giorno);
    setCelebrazioni([...orario.celebrazioni.map((c) => ({ ...c }))]);
  }

  function addCelebrazione() {
    setCelebrazioni([...celebrazioni, { tipo: "", orario: "", note: "" }]);
  }

  function removeCelebrazione(idx: number) {
    setCelebrazioni(celebrazioni.filter((_, i) => i !== idx));
  }

  function updateCel(idx: number, field: keyof Celebrazione, value: string) {
    const updated = [...celebrazioni];
    updated[idx] = { ...updated[idx], [field]: value };
    setCelebrazioni(updated);
  }

  async function handleSave() {
    if (!editGiorno) return;
    setSaving(true);
    try {
      const res = await adminFetch("/api/admin/orari", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giorno: editGiorno, celebrazioni }),
      });
      if (!res.ok) throw new Error("Errore server");
      showToast("Orari salvati");
      setEditGiorno(null);
      fetchData();
    } catch {
      showToast("Errore nel salvataggio", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddDay(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch("/api/admin/orari", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giorno: newGiorno, celebrazioni: [{ tipo: "", orario: "" }] }),
      });
      if (!res.ok) throw new Error("Errore server");
      showToast("Giorno aggiunto");
      setShowAddForm(false);
      setNewGiorno("");
      fetchData();
    } catch {
      showToast("Errore", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/orari?giorno=${encodeURIComponent(deleteTarget)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Errore server");
      showToast("Giorno eliminato");
      setDeleteTarget(null);
      fetchData();
    } catch {
      showToast("Errore nell'eliminazione", "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-muted" /></div>;

  const giorniDisponibili = giorniSettimana.filter((g) => !orari.find((o) => o.giorno === g));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="adm-title">Gestione orari</h1>
          <p className="adm-subtitle">{orari.length} giorni configurati</p>
        </div>
        {giorniDisponibili.length > 0 && (
          <button onClick={() => setShowAddForm(true)} className="adm-btn adm-btn-primary">
            <Plus className="w-4 h-4" /> Aggiungi giorno
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleAddDay} className="bg-surface rounded-xl border border-border p-6 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <label htmlFor="adm-orari-giorno" className="adm-label">Giorno</label>
            <select id="adm-orari-giorno" value={newGiorno} onChange={(e) => setNewGiorno(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-border text-sm">
              <option value="">Seleziona...</option>
              {giorniDisponibili.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-gold text-white text-sm font-medium rounded-lg">{saving ? "..." : "Aggiungi"}</button>
          <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 border border-border text-foreground/80 text-sm rounded-lg">Annulla</button>
        </form>
      )}

      <div className="space-y-4">
        {orari.map((orario) => (
          <div key={orario.giorno} className="bg-surface rounded-xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-background border-b border-border">
              <h3 className="font-medium text-foreground">{orario.giorno}</h3>
              <div className="flex gap-1">
                <button aria-label="Modifica" onClick={() => startEdit(orario)} className="adm-btn-icon"><Pencil className="w-4 h-4" /></button>
                <button aria-label="Elimina" onClick={() => setDeleteTarget(orario.giorno)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>

            {editGiorno === orario.giorno ? (
              <div className="p-4 space-y-3">
                {celebrazioni.map((cel, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-start">
                    <input type="text" value={cel.tipo} onChange={(e) => updateCel(idx, "tipo", e.target.value)} placeholder="Tipo celebrazione" aria-label={`Tipo celebrazione, riga ${idx + 1}`} className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-border text-sm" />
                    <input type="text" value={cel.orario} onChange={(e) => updateCel(idx, "orario", e.target.value)} placeholder="08:00 – 11:00" aria-label={`Orario, riga ${idx + 1}`} className="w-full sm:w-40 px-3 py-2 rounded-lg border border-border text-sm" />
                    <input type="text" value={cel.note || ""} onChange={(e) => updateCel(idx, "note", e.target.value)} placeholder="Note" aria-label={`Note, riga ${idx + 1}`} className="w-full sm:w-48 px-3 py-2 rounded-lg border border-border text-sm" />
                    <button aria-label="Elimina" onClick={() => removeCelebrazione(idx)} className="adm-btn-icon is-danger"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
                <div className="flex gap-3">
                  <button onClick={addCelebrazione} className="text-sm text-gold font-medium hover:underline">+ Aggiungi riga</button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">{saving ? "..." : "Salva"}</button>
                  <button onClick={() => setEditGiorno(null)} className="px-3 py-1.5 border border-border text-foreground/80 text-sm rounded-lg">Annulla</button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {orario.celebrazioni.map((cel, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex justify-between">
                    <span className="text-sm text-foreground">{cel.tipo}</span>
                    <div className="text-right">
                      <span className="text-sm text-muted">{cel.orario}</span>
                      {cel.note && <span className="text-xs text-muted ml-2">({cel.note})</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Elimina giorno"
        message={`Sei sicuro di voler eliminare tutti gli orari di "${deleteTarget}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
