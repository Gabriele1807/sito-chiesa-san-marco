"""Cicli di vita: richiesta di preghiera e richiesta di diventare admin."""
from _common import emit, src

PR = "src/lib/mongo/prayer-requests.ts"
emit("13a-stati-preghiera", {
    "schema_version": 3,
    "diagram_type": "lifecycle",
    "meta": {"title": "Ciclo di vita di una richiesta di preghiera"},
    "mainPath": ["inviata", "nuova", "letta", "archiviata", "eliminata"],
    "states": [
        {"id": "inviata", "type": "start", "label": "Inviata", "sublabel": "modulo pubblico", "step": "01", "sources": [src("src/app/api/richieste-preghiera/route.ts"), src(PR, "export function validatePrayerRequest")]},
        {"id": "nuova", "type": "waiting", "label": "Nuova", "sublabel": "da leggere", "step": "02", "sources": [src(PR, "export async function createPrayerRequest")]},
        {"id": "letta", "type": "active", "label": "Letta", "sublabel": "dal superadmin", "step": "03", "sources": [src(PR, "export async function setPrayerRequestState")]},
        {"id": "archiviata", "type": "neutral", "label": "Archiviata", "sublabel": "cancellazione tra 90 gg", "step": "04", "sources": [src(PR, "const ARCHIVE_RETENTION_DAYS"), src(PR, "export async function archiveStalePrayerRequests")]},
        {"id": "eliminata", "type": "success", "label": "Eliminata", "sublabel": "indice TTL deleteAfter", "step": "05", "sources": [src(PR, "deleteAfter: 1")]},
        {"id": "rifiutata", "type": "failure", "label": "Rifiutata", "sublabel": "400 o 429", "sources": [src("src/app/api/richieste-preghiera/route.ts", "consumeActionLimit")]},
        {"id": "cancellata", "type": "neutral", "label": "Eliminata a mano", "sublabel": "DELETE admin", "sources": [src(PR, "export async function deletePrayerRequest")]},
    ],
    "transitions": [
        {"from": "inviata", "to": "nuova", "label": "valida + consenso"},
        {"from": "nuova", "to": "letta", "label": "segna letta"},
        {"from": "letta", "to": "archiviata", "label": "archivia"},
        {"from": "archiviata", "to": "eliminata", "label": "dopo 90 giorni", "variant": "dashed"},
        {"from": "inviata", "to": "rifiutata", "label": "dati o limite", "variant": "security"},
        {"from": "nuova", "to": "archiviata", "label": "cron: dopo 60 gg", "variant": "dashed"},
        {"from": "archiviata", "to": "nuova", "label": "riapri", "note": "annulla deleteAfter"},
        {"from": "letta", "to": "cancellata", "label": "elimina"},
    ],
    "cards": [
        {"dot": "cyan", "title": "Dati raccolti", "items": [
            "Tipo (malati, defunti, famiglia, ringraziamento, altro), intenzione 3-1500 caratteri, nome ed email facoltativi.",
            "Consenso obbligatorio; leggibileInLiturgia dice se può essere letta durante la liturgia.",
        ]},
        {"dot": "amber", "title": "Chi la vede", "items": [
            "Solo il superadmin (/api/admin/richieste-preghiera usa requireSuperAdminSession).",
            "L'archiviazione automatica parte dal cron giornaliero e all'apertura della pagina admin.",
            "«Elimina» è possibile da ogni stato; nel diagramma è mostrato solo da «Letta».",
        ]},
    ],
})

RA = "src/app/api/admin/richieste-admin/route.ts"
emit("13b-stati-richiesta-admin", {
    "schema_version": 3,
    "diagram_type": "lifecycle",
    "meta": {"title": "Ciclo di vita di una richiesta admin"},
    "mainPath": ["none", "pending", "approved"],
    "states": [
        {"id": "none", "type": "start", "label": "none", "sublabel": "utente normale", "step": "01", "sources": [src("src/types/index.ts", "export type AdminRequestStatus")]},
        {"id": "pending", "type": "waiting", "label": "pending", "sublabel": "chiesta in registrazione o profilo", "step": "02", "sources": [src("src/app/api/auth/register/route.ts", "adminRequest: requestAdmin === true"), src("src/app/api/auth/update-profile/route.ts", "const currentStatus: AdminRequestStatus")]},
        {"id": "approved", "type": "success", "label": "approved", "sublabel": "riga in admin_users", "step": "03", "sources": [src(RA, "// ---- Approvazione / Promozione diretta ----"), src("src/app/api/auth/me/route.ts", 'user.adminRequest === "approved"')]},
        {"id": "rejected", "type": "failure", "label": "rejected", "sublabel": "dal superadmin", "sources": [src(RA, 'await updateAdminRequest(userId, "rejected");')]},
    ],
    "transitions": [
        {"from": "none", "to": "pending", "label": "richiedi"},
        {"from": "pending", "to": "approved", "label": "approve", "variant": "security", "note": "crea admin con stessa password"},
        {"from": "pending", "to": "rejected", "label": "reject", "variant": "security"},
        {"from": "approved", "to": "none", "label": "revoke", "variant": "security", "note": "admin_users.attivo = false"},
        {"from": "none", "to": "approved", "label": "promote", "variant": "security"},
        {"from": "rejected", "to": "pending", "label": "nuova richiesta"},
    ],
    "cards": [
        {"dot": "cyan", "title": "Come funziona", "items": [
            "Il superadmin decide in /admin/utenti o /admin/gestione-admin (POST /api/admin/richieste-admin).",
            "All'approvazione l'utente MongoDB riceve una riga in Supabase admin_users con lo stesso username e hash.",
            "Al successivo /api/auth/me l'utente approvato riceve anche il cookie admin_session.",
        ]},
        {"dot": "amber", "title": "Superadmin", "items": [
            "Un admin può chiedere di diventare superadmin: stesso schema con superAdminRequest (/api/admin/richieste-superadmin).",
            "«promote» salta la richiesta: il superadmin promuove direttamente un utente.",
        ]},
    ],
})
