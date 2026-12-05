"""Sequenza: cron giornaliero di Vercel (promemoria eventi + archiviazione preghiere)."""
from _common import emit, src, seq_messages

CR = "src/app/api/cron/event-reminders/route.ts"
RM = "src/lib/events/reminders.ts"
RG = "src/lib/mongo/registrations.ts"
participants = [
    {"id": "vercel", "type": "cloud", "label": "Vercel Cron", "sublabel": "0 16 * * * (UTC)", "sources": [src("vercel.json", '"crons"', '"schedule"')]},
    {"id": "route", "type": "backend", "label": "cron/event-reminders", "sublabel": "maxDuration 60 s", "sources": [src(CR, "function authorized", "^}"), src(CR, "export async function GET", "^}")]},
    {"id": "job", "type": "backend", "label": "runEventReminders", "sublabel": "eventi di domani", "sources": [src(RM, "export async function runEventReminders", "^}")]},
    {"id": "db", "type": "database", "label": "MongoDB", "sublabel": "eventi, iscrizioni", "sources": [src(RG, "export async function getIscrizioniWithoutReminder"), src(RG, "export async function claimIscrizioneReminder")]},
    {"id": "mail", "type": "external", "label": "Brevo / Resend", "sublabel": "categoria events", "sources": [src("src/lib/events/registration-emails.ts", "export async function sendRegistrationReminder")]},
]
items = [
    ("SEG", "Autorizzazione"),
    ("vercel", "route", "GET + Authorization: Bearer", "security", "Senza CRON_SECRET risponde 503; confronto a tempo costante."),
    ("route", "job", "runEventReminders()", "emphasis"),
    ("SEG", "Promemoria"),
    ("job", "db", "eventi con data = domani (Roma)", "default", "Le date sono testi «AAAA-MM-GGTHH:mm» in ora italiana."),
    ("db", "job", "eventi", "return"),
    ("job", "db", "iscrizioni senza reminderSentAt", "default"),
    ("job", "db", "prenota: imposta reminderSentAt", "security", "updateOne atomico: due esecuzioni non inviano due volte."),
    ("job", "mail", "email promemoria", "dashed", "Solo all'email dell'account; senza email: contata e saltata."),
    ("mail", "job", "esito", "return", "Se fallisce: reminderSentAt rimosso, si riprova domani."),
    ("job", "route", "date, inviati, falliti, senza email", "return"),
    ("SEG", "Pulizia"),
    ("route", "db", "archivia preghiere > 60 giorni", "dashed", "Un errore qui non fa fallire il cron."),
    ("route", "vercel", "200 JSON riepilogo", "return"),
]
msgs, segs, _ = seq_messages(items)
emit("14-cron", {
    "diagram_type": "sequence",
    "meta": {"title": "Cron giornaliero: promemoria e pulizia"},
    "participants": participants,
    "segments": segs,
    "messages": msgs,
    "cards": [
        {"dot": "cyan", "title": "Quando", "items": [
            "Ogni giorno alle 16:00 UTC = 17:00 in inverno e 18:00 in estate a Milano.",
            "Il promemoria riguarda gli eventi che iniziano domani; un evento di più giorni ne riceve uno solo.",
        ]},
        {"dot": "amber", "title": "Da sapere", "items": [
            "Il cron di Vercel funziona solo sul deploy di produzione.",
            "Se l'invio supera i 60 s, le iscrizioni rimaste non ricevono il promemoria: il giorno dopo il cron cerca già gli eventi successivi (dedotto dal codice).",
        ]},
    ],
})
