"use client";

import { useState, useEffect, useCallback } from "react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import {
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  Pencil,
  ToggleLeft,
  ToggleRight,
  X,
  Loader2,
  AlertTriangle,
  Clock,
  Check,
  XCircle,
} from "lucide-react";
import { showToast } from "@/components/admin/AdminToast";

interface AdminUser {
  id: string;
  username: string;
  email: string | null;
  nome: string;
  cognome: string;
  ruolo: "superadmin" | "admin";
  attivo: boolean;
  ultimo_accesso: string | null;
  created_at: string;
}

interface FormData {
  username: string;
  email: string;
  password: string;
  nome: string;
  cognome: string;
  ruolo: "superadmin" | "admin";
}

const emptyForm: FormData = {
  username: "",
  email: "",
  password: "",
  nome: "",
  cognome: "",
  ruolo: "admin",
};

export default function GestioneAdminPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // Richieste admin pendenti
  const [pendingRequests, setPendingRequests] = useState<Array<{
    _id: string;
    username: string;
    email: string;
    nome: string;
    cognome: string;
    role: string;
    ageGroup: string;
    adminRequest: string;
    adminRequestDate?: string;
    createdAt: string;
  }>>([]);
  const [pendingSuperAdminRequests, setPendingSuperAdminRequests] = useState<Array<{
    _id: string;
    username: string;
    email: string;
    nome: string;
    cognome: string;
    superAdminRequest?: string;
    superAdminRequestDate?: string;
  }>>([]);
  const [processingRequest, setProcessingRequest] = useState<string | null>(null);

  const fetchAdmins = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/users");
      const data = await res.json();
      if (data.success) {
        setAdmins(data.data);
      } else {
        setError(data.error || "Errore nel caricamento");
      }
    } catch {
      setError("Errore di connessione");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPendingRequests = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/richieste-admin");
      const data = await res.json();
      if (data.success) {
        setPendingRequests(data.data);
      }
    } catch {
      // silently fail - non-critical
    }
  }, []);

  const fetchPendingSuperAdminRequests = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/richieste-superadmin");
      const data = await res.json();
      if (data.success) {
        setPendingSuperAdminRequests(data.data);
      }
    } catch {
      // silently fail - non-critical
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
    fetchPendingRequests();
    fetchPendingSuperAdminRequests();
  }, [fetchAdmins, fetchPendingRequests, fetchPendingSuperAdminRequests]);

  async function handleApproveRequest(userId: string) {
    setProcessingRequest(userId);
    try {
      const res = await adminFetch("/api/admin/richieste-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "approve", ruolo: "admin" }),
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchPendingRequests(), fetchAdmins()]);
      } else {
        showToast(data.error || "Errore nell'approvazione", "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setProcessingRequest(null);
    }
  }

  async function handleRejectRequest(userId: string) {
    setProcessingRequest(userId);
    try {
      const res = await adminFetch("/api/admin/richieste-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "reject" }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchPendingRequests();
      } else {
        showToast(data.error || "Errore nel rifiuto", "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setProcessingRequest(null);
    }
  }

  async function handleApproveSuperAdminRequest(userId: string) {
    setProcessingRequest(userId);
    try {
      const res = await adminFetch("/api/admin/richieste-superadmin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "approve" }),
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchPendingSuperAdminRequests(), fetchAdmins()]);
      } else {
        showToast(data.error || "Errore nell'approvazione richiesta superadmin", "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setProcessingRequest(null);
    }
  }

  async function handleRejectSuperAdminRequest(userId: string) {
    setProcessingRequest(userId);
    try {
      const res = await adminFetch("/api/admin/richieste-superadmin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "reject" }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchPendingSuperAdminRequests();
      } else {
        showToast(data.error || "Errore nel rifiuto richiesta superadmin", "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setProcessingRequest(null);
    }
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(admin: AdminUser) {
    setEditingId(admin.id);
    setForm({
      username: admin.username,
      email: admin.email || "",
      password: "", // non precompilare
      nome: admin.nome,
      cognome: admin.cognome,
      ruolo: admin.ruolo,
    });
    setFormError("");
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      if (editingId) {
        // Modifica
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const body: Record<string, any> = {
          email: form.email,
          nome: form.nome,
          cognome: form.cognome,
          ruolo: form.ruolo,
        };
        if (form.password) body.password = form.password;

        const res = await adminFetch(`/api/admin/users/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!data.success) {
          setFormError(data.error);
          return;
        }
      } else {
        // Creazione
        const res = await adminFetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!data.success) {
          setFormError(data.error);
          return;
        }
      }

      setShowForm(false);
      setEditingId(null);
      await fetchAdmins();
    } catch {
      setFormError("Errore di connessione");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(id: string) {
    setTogglingId(id);
    try {
      const res = await adminFetch(`/api/admin/users/${id}/toggle`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (data.success) {
        await fetchAdmins();
      } else {
        showToast(data.error, "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await adminFetch(`/api/admin/users/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setConfirmDelete(null);
        await fetchAdmins();
      } else {
        showToast(data.error, "error");
      }
    } catch {
      showToast("Errore di connessione", "error");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gold-light" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger/10 border border-danger/30 rounded-xl p-6 text-center">
        <AlertTriangle className="w-8 h-8 text-danger mx-auto mb-2" />
        <p className="text-danger font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="adm-title">Gestione amministratori</h1>
          <p className="adm-subtitle">
            {admins.length} amministrator{admins.length === 1 ? "e" : "i"} registrat{admins.length === 1 ? "o" : "i"}
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="btn-primary text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuovo admin
        </button>
      </div>

      {/* Admin list */}
      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-background border-b border-border">
                <th className="text-left text-xs font-medium text-muted px-5 py-3">Admin</th>
                <th className="text-left text-xs font-medium text-muted px-5 py-3">Username</th>
                <th className="text-left text-xs font-medium text-muted px-5 py-3">Ruolo</th>
                <th className="text-left text-xs font-medium text-muted px-5 py-3">Stato</th>
                <th className="text-left text-xs font-medium text-muted px-5 py-3">Ultimo accesso</th>
                <th className="text-right text-xs font-medium text-muted px-5 py-3">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-background transition-colors">
                  {/* Nome con avatar iniziali */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-medium ${
                          admin.ruolo === "superadmin" ? "bg-accent" : "bg-primary"
                        }`}
                      >
                        {admin.nome[0]}{admin.cognome[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{admin.nome} {admin.cognome}</p>
                        {admin.email && (
                          <p className="text-xs text-muted">{admin.email}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Username */}
                  <td className="px-5 py-4">
                    <span className="text-sm text-muted font-mono">{admin.username}</span>
                  </td>

                  {/* Ruolo badge */}
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80"
                    >
                      {admin.ruolo === "superadmin" ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <Shield className="w-3 h-3" />
                      )}
                      {admin.ruolo === "superadmin" ? "Super admin" : "Admin"}
                    </span>
                  </td>

                  {/* Stato */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        admin.attivo
                          ? "text-success"
                          : "text-danger"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${admin.attivo ? "bg-success" : "bg-danger"}`} />
                      {admin.attivo ? "Attivo" : "Disattivato"}
                    </span>
                  </td>

                  {/* Ultimo accesso */}
                  <td className="px-5 py-4 text-sm text-muted">
                    {admin.ultimo_accesso
                      ? new Date(admin.ultimo_accesso).toLocaleString("it-IT", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Mai"}
                  </td>

                  {/* Azioni */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {/* Toggle attivo/disattivo */}
                      <button
                        onClick={() => handleToggle(admin.id)}
                        disabled={togglingId === admin.id}
                        className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                        title={admin.attivo ? "Disattiva" : "Attiva"}
                      >
                        {togglingId === admin.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : admin.attivo ? (
                          <ToggleRight className="w-4 h-4 text-success" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-danger" />
                        )}
                      </button>

                      {/* Modifica */}
                      <button aria-label="Modifica"
                        onClick={() => openEditForm(admin)}
                        className="adm-btn-icon"
                        title="Modifica"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {/* Elimina */}
                      {confirmDelete === admin.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(admin.id)}
                            disabled={deletingId === admin.id}
                            className="px-2 py-1 text-xs font-medium text-white bg-danger rounded hover:bg-danger disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                          >
                            {deletingId === admin.id ? "..." : "Conferma"}
                          </button>
                          <button aria-label="Chiudi"
                            onClick={() => setConfirmDelete(null)}
                            className="adm-btn-icon"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button aria-label="Elimina"
                          onClick={() => setConfirmDelete(admin.id)}
                          className="adm-btn-icon is-danger"
                          title="Elimina"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal form crea/modifica */}

      {/* Richieste admin pendenti */}
      {pendingRequests.length > 0 && (
        <div className="bg-surface rounded-xl border border-border overflow-hidden">
          <div className="px-5 py-4 bg-accent/10 border-b border-accent/20 flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-medium text-foreground">
              Richieste Admin Pendenti ({pendingRequests.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {pendingRequests.map((req) => (
              <div key={req._id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-medium shrink-0">
                    {req.nome?.[0] ?? "?"}{req.cognome?.[0] ?? ""}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {req.nome} {req.cognome}
                    </p>
                    <p className="text-xs text-muted truncate">{req.email} · @{req.username}</p>
                    <p className="text-xs text-muted mt-0.5">
                      Ruolo: <span className="font-medium">{req.role}</span> · Età: {req.ageGroup}
                      {req.adminRequestDate && (
                        <> · Richiesta il {new Date(req.adminRequestDate).toLocaleDateString("it-IT")}</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRejectRequest(req._id)}
                    disabled={processingRequest === req._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-danger border border-danger/30 rounded-lg hover:bg-danger/10 transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                  >
                    {processingRequest === req._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    Rifiuta
                  </button>
                  <button
                    onClick={() => handleApproveRequest(req._id)}
                    disabled={processingRequest === req._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-success rounded-lg hover:bg-success transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                  >
                    {processingRequest === req._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    Approva
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingSuperAdminRequests.length > 0 && (
        <div className="bg-surface rounded-xl border border-gold/30 overflow-hidden">
          <div className="px-5 py-4 bg-gold/10 border-b border-gold/30 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gold" />
            <h2 className="text-lg font-medium text-foreground">
              Richieste super admin in attesa ({pendingSuperAdminRequests.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {pendingSuperAdminRequests.map((req) => (
              <div key={req._id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-gold/10 flex items-center justify-center text-gold text-xs font-medium shrink-0">
                    {req.nome?.[0] ?? "?"}{req.cognome?.[0] ?? ""}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {req.nome} {req.cognome}
                    </p>
                    <p className="text-xs text-muted truncate">{req.email} · @{req.username}</p>
                    <p className="text-xs text-muted mt-0.5">
                      Richiede promozione a superadmin
                      {req.superAdminRequestDate && (
                        <> · Richiesta il {new Date(req.superAdminRequestDate).toLocaleDateString("it-IT")}</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRejectSuperAdminRequest(req._id)}
                    disabled={processingRequest === req._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-danger border border-danger/30 rounded-lg hover:bg-danger/10 transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                  >
                    {processingRequest === req._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    Rifiuta
                  </button>
                  <button
                    onClick={() => handleApproveSuperAdminRequest(req._id)}
                    disabled={processingRequest === req._id}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-gold rounded-lg hover:bg-gold-light transition-colors disabled:border-border disabled:bg-surface-2 disabled:text-muted"
                  >
                    {processingRequest === req._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    Approva
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-surface rounded-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h3 className="text-lg font-medium text-foreground">
                {editingId ? "Modifica admin" : "Nuovo admin"}
              </h3>
              <button aria-label="Chiudi"
                onClick={() => setShowForm(false)}
                className="adm-btn-icon"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-gestione-admin-nome" className="adm-label">
                    Nome *
                  </label>
                  <input id="adm-gestione-admin-nome"
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold"
                  />
                </div>
                <div>
                  <label htmlFor="adm-gestione-admin-cognome" className="adm-label">
                    Cognome *
                  </label>
                  <input id="adm-gestione-admin-cognome"
                    type="text"
                    value={form.cognome}
                    onChange={(e) => setForm({ ...form, cognome: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-light/50 focus:border-gold-light"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adm-gestione-admin-username" className="adm-label">
                  Username *
                </label>
                <input id="adm-gestione-admin-username"
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  disabled={!!editingId}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold disabled:bg-surface-2 disabled:text-muted"
                />
              </div>

              <div>
                <label htmlFor="adm-gestione-admin-email" className="adm-label">
                  Email
                </label>
                <input id="adm-gestione-admin-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-light/50 focus:border-gold-light"
                />
              </div>

              <div>
                <label htmlFor="adm-gestione-admin-password" className="adm-label">
                  Password {editingId ? "(lascia vuoto per non modificare)" : "*"}
                </label>
                <input id="adm-gestione-admin-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingId}
                  minLength={8}
                  placeholder={editingId ? "••••••••" : "Min. 8 caratteri"}
                  title="Almeno 8 caratteri con maiuscola, minuscola, numero e carattere speciale"
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-light/50 focus:border-gold-light"
                />
              </div>

              <div>
                <label htmlFor="adm-gestione-admin-ruolo" className="adm-label">
                  Ruolo *
                </label>
                <select id="adm-gestione-admin-ruolo"
                  value={form.ruolo}
                  onChange={(e) => setForm({ ...form, ruolo: e.target.value as "superadmin" | "admin" })}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-light/50 focus:border-gold-light"
                >
                  <option value="admin">Admin (gestione contenuti)</option>
                  <option value="superadmin">Super admin (accesso completo)</option>
                </select>
              </div>

              {formError && (
                <div className="bg-danger/10 border border-danger/30 rounded-lg px-3 py-2 text-danger text-sm">
                  {formError}
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2.5 border border-border rounded-lg text-sm font-medium text-muted hover:bg-background transition-colors"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 text-sm"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? "Salva modifiche" : "Crea admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
