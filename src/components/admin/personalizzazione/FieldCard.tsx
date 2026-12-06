"use client";

/**
 * Un campo modificabile di Personalizzazione.
 *
 * Moduli (regole vectorlab "forms"): il pulsante Salva non si disabilita mai
 * prima dell'invio, gli errori compaiono all'uscita dal campo o all'invio e
 * spariscono appena si scrive, il testo di aiuto resta sempre visibile.
 * Il testo arabo è in RTL. Se un testo coincide con il predefinito non viene
 * salvato (nessuna copia identica nel database).
 */
import { useId, useState } from "react";
import { History, Loader2, Lock, RotateCcw, Save } from "lucide-react";
import { adminFetch } from "@/lib/admin/fetch-with-auth-redirect";
import { showToast } from "@/components/admin/AdminToast";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { validateText } from "@/lib/site-content/validate";
import { inputClass, labelClass, primaryButton, readError, secondaryButton } from "@/components/admin/calendario/shared";
import type { FieldView, HistoryEntryView } from "./types";

type Lang = "it" | "ar";
const LANG_LABEL: Record<Lang, string> = { it: "Italiano", ar: "Arabo" };

function when(iso: string) {
  return new Date(iso).toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function preview(v: { it?: string; ar?: string } | null): string {
  if (!v) return "testo predefinito";
  return [v.it !== undefined ? `IT: “${v.it}”` : null, v.ar !== undefined ? `AR: “${v.ar}”` : null]
    .filter(Boolean)
    .join(" · ");
}

export default function FieldCard({ field, onSaved }: { field: FieldView; onSaved: () => void }) {
  const uid = useId();
  const langs: Lang[] = field.bilingual ? ["it", "ar"] : ["it"];
  const [values, setValues] = useState<Record<Lang, string>>({
    it: field.override?.it ?? field.defaults.it,
    ar: field.override?.ar ?? field.defaults.ar,
  });
  const [errors, setErrors] = useState<Partial<Record<Lang, string>>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntryView[] | null>(null);
  const [historyError, setHistoryError] = useState("");
  const readOnly = !field.canEdit;
  const modified = field.override !== null;

  function check(lang: Lang, raw: string): string | undefined {
    if (raw.trim() === "" || raw === field.defaults[lang]) return undefined;
    const res = validateText(field, raw);
    return res.ok ? undefined : res.error;
  }

  function onChange(lang: Lang, raw: string) {
    setValues((v) => ({ ...v, [lang]: raw }));
    // L'errore sparisce subito: si rivaluta all'uscita dal campo.
    setErrors((e) => (e[lang] ? { ...e, [lang]: undefined } : e));
    setFormError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving || readOnly) return;
    const next: Partial<Record<Lang, string>> = {};
    for (const lang of langs) {
      const err = check(lang, values[lang]);
      if (err) next[lang] = err;
    }
    setErrors(next);
    if (Object.keys(next).length) {
      setFormError("Correggi i campi segnati e riprova.");
      return;
    }
    // Un testo uguale al predefinito (o vuoto) non è una modifica.
    const body: { key: string; it?: string; ar?: string } = { key: field.key };
    for (const lang of langs) {
      const v = values[lang].trim();
      if (v !== "" && v !== field.defaults[lang]) body[lang] = v;
    }
    if (body.it === undefined && body.ar === undefined) {
      if (modified) {
        setConfirmReset(true);
      } else {
        setFormError("Nessuna modifica da salvare: il testo è uguale a quello predefinito.");
      }
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await adminFetch("/api/admin/personalizzazione", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; field?: string };
        const msg = data.error || "Salvataggio non riuscito";
        if (data.field === "it" || data.field === "ar") setErrors({ [data.field]: msg });
        else setFormError(msg);
        return;
      }
      showToast("Modifica salvata: è già visibile sul sito");
      setHistory(null);
      onSaved();
    } catch {
      setFormError("Connessione non riuscita. Riprova.");
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/personalizzazione?key=${encodeURIComponent(field.key)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFormError(await readError(res, "Ripristino non riuscito"));
        return;
      }
      showToast("Testo predefinito ripristinato");
      setConfirmReset(false);
      onSaved();
    } catch {
      setFormError("Connessione non riuscita. Riprova.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility() {
    if (saving || readOnly || !field.hideable) return;
    setSaving(true);
    setFormError("");
    try {
      const res = await adminFetch("/api/admin/personalizzazione", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: field.key, hidden: !field.hidden }),
      });
      if (!res.ok) {
        setFormError(await readError(res, "Operazione non riuscita"));
        return;
      }
      showToast(field.hidden ? "Di nuovo visibile sul sito" : "Nascosto dal sito");
      setHistory(null);
      onSaved();
    } catch {
      setFormError("Connessione non riuscita. Riprova.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleHistory() {
    const open = !historyOpen;
    setHistoryOpen(open);
    if (!open || history) return;
    setHistoryError("");
    try {
      const res = await adminFetch(`/api/admin/personalizzazione/storico?key=${encodeURIComponent(field.key)}`);
      if (!res.ok) throw new Error();
      setHistory(((await res.json()) as { entries: HistoryEntryView[] }).entries);
    } catch {
      setHistoryError("Cronologia non disponibile.");
    }
  }

  async function restoreVersion(entry: HistoryEntryView) {
    if (saving) return;
    setSaving(true);
    try {
      const res = entry.before
        ? await adminFetch("/api/admin/personalizzazione", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: field.key, it: entry.before.it, ar: entry.before.ar }),
          })
        : await adminFetch(`/api/admin/personalizzazione?key=${encodeURIComponent(field.key)}`, {
            method: "DELETE",
          });
      if (!res.ok && res.status !== 404) {
        setFormError(await readError(res, "Ripristino non riuscito"));
        return;
      }
      showToast("Versione precedente ripristinata");
      setHistory(null);
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="border-border bg-surface space-y-4 rounded-xl border p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-foreground text-base font-semibold">{field.label}</h3>
          {field.hint && <p className="text-foreground/70 mt-0.5 text-sm">{field.hint}</p>}
        </div>
        <span
          className={
            field.hidden
              ? "bg-danger/10 text-danger rounded-full px-2.5 py-0.5 text-xs font-semibold"
              : modified
                ? "bg-gold/15 text-gold rounded-full px-2.5 py-0.5 text-xs font-semibold"
                : "bg-foreground/5 text-foreground/70 rounded-full px-2.5 py-0.5 text-xs font-medium"
          }
        >
          {field.hidden ? "Nascosto" : modified ? "Modificato" : "Testo predefinito"}
        </span>
      </div>

      {field.hideable && (
        <div className="border-border flex items-center justify-between gap-3 rounded-lg border px-3 py-1">
          <div className="min-w-0 py-1">
            <p id={`${uid}-vis`} className="text-foreground text-sm font-medium">
              Mostra sul sito
            </p>
            <p className="text-foreground/70 text-xs">
              {field.hidden
                ? "Nascosto: i visitatori non lo vedono. Il testo resta salvato."
                : "Visibile ai visitatori."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!field.hidden}
            aria-labelledby={`${uid}-vis`}
            disabled={readOnly || saving}
            onClick={toggleVisibility}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              aria-hidden
              className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${field.hidden ? "bg-foreground/25" : "bg-success"}`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${field.hidden ? "" : "translate-x-5"}`}
              />
            </span>
          </button>
        </div>
      )}

      {readOnly && (
        <p className="text-foreground/70 flex items-center gap-2 text-sm">
          <Lock className="h-4 w-4 shrink-0" aria-hidden />
          Solo un superamministratore può modificare questo dato.
        </p>
      )}

      <div className={field.bilingual ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
        {langs.map((lang) => {
          const id = `${uid}-${lang}`;
          const errId = `${id}-err`;
          const Tag = field.type === "textarea" ? "textarea" : "input";
          return (
            <div key={lang}>
              <label htmlFor={id} className={labelClass}>
                {field.bilingual ? LANG_LABEL[lang] : "Testo (vale per italiano e arabo)"}
              </label>
              <Tag
                id={id}
                {...(Tag === "textarea" ? { rows: 4 } : { type: "text" })}
                value={values[lang]}
                readOnly={readOnly}
                dir={lang === "ar" ? "rtl" : "ltr"}
                lang={lang}
                autoComplete="off"
                onChange={(e) => onChange(lang, e.target.value)}
                onBlur={() => setErrors((er) => ({ ...er, [lang]: check(lang, values[lang]) }))}
                aria-invalid={errors[lang] ? true : undefined}
                aria-describedby={errors[lang] ? errId : undefined}
                className={`${inputClass} max-lg:min-h-11 ${readOnly ? "bg-foreground/5" : ""} ${errors[lang] ? "border-danger" : ""}`}
              />
              <div className="mt-1 flex items-start justify-between gap-3 text-xs">
                <p id={errId} role={errors[lang] ? "alert" : undefined} className="text-danger">
                  {errors[lang]}
                </p>
                <span className={values[lang].length > field.maxLen ? "text-danger shrink-0" : "text-foreground/60 shrink-0"}>
                  {values[lang].length}/{field.maxLen}
                </span>
              </div>
              {modified && field.defaults[lang] !== values[lang] && (
                <p className="text-foreground/60 mt-1 text-xs" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
                  Predefinito: {field.defaults[lang] || "(vuoto)"}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {formError && (
        <p role="alert" className="text-danger text-sm">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {!readOnly && (
          <button type="submit" className={`${primaryButton} max-lg:min-h-11`} aria-busy={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "Salvataggio…" : "Salva"}
          </button>
        )}
        {!readOnly && modified && (
          <button type="button" onClick={() => setConfirmReset(true)} className={`${secondaryButton} max-lg:min-h-11`}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            Ripristina predefinito
          </button>
        )}
        <button type="button" onClick={toggleHistory} aria-expanded={historyOpen} className={`${secondaryButton} max-lg:min-h-11`}>
          <History className="h-4 w-4" aria-hidden />
          Cronologia
        </button>
      </div>

      {historyOpen && (
        <div className="border-border space-y-2 border-t pt-3">
          {historyError && <p className="text-danger text-sm">{historyError}</p>}
          {!history && !historyError && <p className="text-foreground/60 text-sm">Caricamento…</p>}
          {history && history.length === 0 && (
            <p className="text-foreground/70 text-sm">Nessuna modifica registrata per questo campo.</p>
          )}
          {history && history.length > 0 && (
            <ul className="space-y-2">
              {history.map((h) => (
                <li key={`${h.at}-${h.action}`} className="border-border rounded-lg border p-3 text-sm">
                  <p className="text-foreground/70 text-xs">
                    {when(h.at)} · {h.adminUsername} ·{" "}
                    {h.action === "reset"
                      ? "ripristino del predefinito"
                      : h.action === "hide"
                        ? "nascosto dal sito"
                        : h.action === "show"
                          ? "di nuovo visibile sul sito"
                          : "modifica"}
                  </p>
                  {(h.action === "update" || h.action === "reset") && (
                    <>
                      <p className="text-foreground/70 mt-1 break-words">Prima: {preview(h.before)}</p>
                      <p className="text-foreground mt-0.5 break-words">Dopo: {preview(h.after)}</p>
                    </>
                  )}
                  {!readOnly && (h.action === "update" || h.action === "reset") && (
                    <button
                      type="button"
                      onClick={() => restoreVersion(h)}
                      className="text-gold -mx-1 mt-1 inline-flex min-h-11 items-center px-1 text-sm font-semibold underline underline-offset-2 lg:min-h-8"
                    >
                      Torna alla versione “Prima”
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <ConfirmModal
        open={confirmReset}
        title="Ripristinare il testo predefinito?"
        message="La tua modifica verrà tolta e il sito mostrerà di nuovo il testo originale. Resta nella cronologia, quindi puoi tornare indietro."
        confirmLabel="Ripristina"
        loadingLabel="Ripristino…"
        tone="primary"
        loading={saving}
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      />
    </form>
  );
}
