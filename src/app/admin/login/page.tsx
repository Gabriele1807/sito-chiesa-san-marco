"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { AlertTriangle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    if (searchParams.get("session") === "expired") {
      setSessionExpired(true);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSessionExpired(false);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, rememberMe }),
      });

      const data = await res.json();

      if (data.success) {
        // Salva info admin nel localStorage per la sidebar
        if (data.user) {
          localStorage.setItem("admin_info", JSON.stringify(data.user));
        }
        router.push("/profilo");
      } else {
        let msg = data.error || "Credenziali non valide";
        if (data.remaining !== undefined && data.remaining > 0) {
          msg += ` (${data.remaining} tentativi rimasti)`;
        }
        setError(msg);
      }
    } catch {
      setError("Errore di connessione");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <Image
          src="/logo-san-marco.png"
          alt="Logo Chiesa Copta San Marco"
          width={64}
          height={63}
          priority
        />
        <h1 className="adm-title mt-4">Pannello admin</h1>
        <p className="adm-subtitle">Chiesa di San Marco – Milano</p>
      </div>

      {/* Sessione scaduta */}
      {sessionExpired && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3"
        >
          <AlertTriangle className="size-4 shrink-0 text-warning" strokeWidth={1.5} aria-hidden="true" />
          <p className="text-sm text-foreground">
            La sessione è scaduta. Effettua nuovamente l&apos;accesso.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="adm-card space-y-4 p-6">
        <div>
          <label htmlFor="username" className="adm-label">
            Nome utente
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="adm-input"
          />
        </div>

        <div>
          <label htmlFor="password" className="adm-label">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="adm-input"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="rememberMe"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="size-4 rounded border-foreground/30 accent-gold"
          />
          <label htmlFor="rememberMe" className="cursor-pointer text-sm text-foreground/70 select-none">
            Ricordami per 7 giorni
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="adm-btn adm-btn-primary w-full">
          {loading ? "Accesso in corso" : "Accedi"}
        </button>
      </form>
    </div>
  );
}
