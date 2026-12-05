"""Dataflow: avvisi della comunità e notifiche push."""
from _common import emit, src

A = "src/lib/mongo/announcements.ts"
P = "src/app/api/admin/avvisi/push/route.ts"
nodes = [
    {"id": "admin", "type": "frontend", "label": "Admin › Avvisi", "sublabel": "testo it + ar, livello", "stage": 0, "row": 0, "sources": [src("src/app/admin/(dashboard)/avvisi/page.tsx")]},
    {"id": "btn", "type": "frontend", "label": "Invia notifica", "sublabel": "PushSendButton", "stage": 0, "row": 1, "sources": [src("src/components/admin/PushSendButton.tsx", "/api/admin/avvisi/push")]},
    {"id": "fedele", "type": "frontend", "label": "Attiva notifiche", "sublabel": "PushToggle, /avvisi", "stage": 0, "row": 2, "sources": [src("src/components/pwa/PushToggle.tsx"), src("src/components/pwa/push-client.ts", '"/api/push/subscribe"')]},
    {"id": "crud", "type": "backend", "label": "/api/admin/avvisi", "sublabel": "valida + revalidate", "stage": 1, "row": 0, "sources": [src("src/app/api/admin/avvisi/route.ts"), src(A, "export function validateAvviso")]},
    {"id": "push_api", "type": "backend", "label": "avvisi/push", "sublabel": "/api/admin, solo attivi", "stage": 1, "row": 1, "sources": [src(P, "const avviso = await getAvvisoById(id);", "await markAvvisoPushRun")]},
    {"id": "sub_api", "type": "backend", "label": "/api/push/subscribe", "sublabel": "rate limit IP + azione", "stage": 1, "row": 2, "sources": [src("src/app/api/push/subscribe/route.ts")]},
    {"id": "avvisi", "type": "database", "label": "avvisi", "sublabel": "MongoDB", "stage": 2, "row": 0, "sources": [src(A, 'const COLLECTION = "avvisi"'), src(A, "export async function listPublishedAvvisi")]},
    {"id": "send", "type": "backend", "label": "sendPushToAll", "sublabel": "a lotti, riprendibile", "stage": 2, "row": 1, "sources": [src("src/lib/push/send.ts", "export async function sendPushToAll", "result.remaining =")]},
    {"id": "subs", "type": "database", "label": "push_subscriptions", "sublabel": "endpoint + chiavi", "stage": 2, "row": 2, "sources": [src("src/lib/mongo/push-subscriptions.ts", "export interface PushSubscriptionRecord")]},
    {"id": "cache", "type": "backend", "label": "getActiveAvvisi", "sublabel": "cache 60 s, timeout 1,5 s", "stage": 3, "row": 0, "sources": [src("src/lib/db.ts", "const getPublishedAvvisiCached", "export async function getActiveAvvisi")]},
    {"id": "wp", "type": "external", "label": "Servizio Web Push", "sublabel": "del browser (VAPID)", "stage": 3, "row": 2, "sources": [src("src/lib/push/config.ts", "export function getVapidConfig")]},
    {"id": "pagine", "type": "frontend", "label": "Pagine pubbliche", "sublabel": "banner, home, /avvisi", "stage": 4, "row": 0, "sources": [src("src/app/(main)/layout.tsx", "const urgenti = avvisi"), src("src/components/avvisi/AvvisiHomeSection.tsx")]},
    {"id": "sw", "type": "frontend", "label": "Service worker", "sublabel": "showNotification", "stage": 4, "row": 2, "sources": [src("public/sw.js", 'self.addEventListener("push"', 'self.addEventListener("notificationclick"')]},
]
flows = [
    {"from": "admin", "to": "crud", "label": "avviso", "variant": "emphasis"},
    {"from": "crud", "to": "avvisi", "label": "salva", "variant": "emphasis"},
    {"from": "avvisi", "to": "cache", "label": "pubblicati", "variant": "emphasis"},
    {"from": "cache", "to": "pagine", "label": "attivi ora", "variant": "emphasis"},
    {"from": "btn", "to": "push_api", "label": "id avviso"},
    {"from": "push_api", "to": "send", "label": "testo it/ar"},
    {"from": "subs", "to": "send", "label": "iscrizioni"},
    {"from": "send", "to": "wp", "label": "payload cifrato", "variant": "security"},
    {"from": "wp", "to": "sw", "label": "evento push", "variant": "dashed"},
    {"from": "fedele", "to": "sub_api", "label": "PushSubscription", "variant": "security"},
    {"from": "sub_api", "to": "subs", "label": "upsert"},
]
emit("11-avvisi-push", {
    "diagram_type": "dataflow",
    "meta": {"title": "Avvisi e notifiche push"},
    "stages": [{"label": "Chi agisce"}, {"label": "API"}, {"label": "Dati e invio"}, {"label": "Distribuzione"}, {"label": "Chi riceve"}],
    "nodes": nodes,
    "flows": flows,
    "cards": [
        {"dot": "cyan", "title": "Avvisi", "items": [
            "Livelli info, importante, urgente; gli urgenti diventano un banner in tutte le pagine pubbliche.",
            "inizio/scadenza filtrati a ogni richiesta, anche se la lista è in cache.",
            "Se MongoDB non risponde entro 1,5 s la pagina esce senza bacheca.",
        ]},
        {"dot": "violet", "title": "Notifiche push", "items": [
            "Ogni dispositivo riceve il testo nella sua lingua (locale salvato con l'iscrizione).",
            "L'invio è a lotti con runId: se si ferma per tempo, «riprendi» raggiunge solo i rimanenti.",
            "Endpoint scaduti (404/410) vengono cancellati.",
        ]},
        {"dot": "amber", "title": "Configurazione", "items": [
            "Servono NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (npm run generate-vapid-keys).",
            "Senza chiavi l'invio risponde 503 e /api/admin/push mostra lo stato.",
        ]},
    ],
})
