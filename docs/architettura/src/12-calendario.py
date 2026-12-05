"""Dataflow: dal momento attuale alla pagina del giorno liturgico copto."""
from _common import emit, src

C = "src/lib/calendario"
nodes = [
    {"id": "orologio", "type": "frontend", "label": "Ora e fuso", "sublabel": "dispositivo o manuale", "stage": 0, "row": 1, "sources": [src("src/components/calendario/useLiveClock.ts"), src("src/components/calendario/CalendarioCopto.tsx", "computeDayState")]},
    {"id": "luogo", "type": "frontend", "label": "Località", "sublabel": "GPS, città, admin", "stage": 0, "row": 0, "sources": [src("src/components/calendario/locations.ts"), src("src/components/calendario/prefs.ts")]},
    {"id": "config_db", "type": "database", "label": "Feste e regole", "sublabel": "calendario_* (MongoDB)", "stage": 1, "row": 2, "sources": [src("src/lib/mongo/calendario.ts", "export const COLLECTIONS")]},
    {"id": "tramonto", "type": "backend", "label": "Tramonto", "sublabel": "sun.ts (o 18:00)", "stage": 1, "row": 0, "sources": [src(f"{C}/sun.ts"), src(f"{C}/service.ts", "export function sunsetForDay")]},
    {"id": "config", "type": "backend", "label": "Configurazione", "sublabel": "cache, timeout 1,5 s", "stage": 2, "row": 2, "sources": [src("src/lib/calendario-data.ts", "export async function getCalendarConfigSafe", "export async function getDayContentSafe")]},
    {"id": "giorno", "type": "backend", "label": "Giorno liturgico", "sublabel": "e civile: computeDayState", "stage": 1, "row": 1, "sources": [src(f"{C}/service.ts", "export function computeDayState", "^}")]},
    {"id": "copto", "type": "backend", "label": "Data copta", "sublabel": "JDN ↔ Anno dei Martiri", "stage": 2, "row": 1, "sources": [src(f"{C}/coptic.ts"), src(f"{C}/jdn.ts")]},
    {"id": "resolver", "type": "backend", "label": "Risolutore", "sublabel": "feste, digiuni, stagioni", "stage": 3, "row": 1, "sources": [src(f"{C}/resolver.ts", "export function resolveLiturgicalDay"), src(f"{C}/easter.ts"), src(f"{C}/rules.ts")]},
    {"id": "chiavi", "type": "backend", "label": "Chiavi contenuto", "sublabel": "MM-GG, E±n, MM-Sn-d", "stage": 3, "row": 2, "sources": [src(f"{C}/content.ts", "export const KEY_PATTERNS")]},
    {"id": "api", "type": "backend", "label": "API giorno", "sublabel": "/api/calendario/giorno", "stage": 4, "row": 2, "sources": [src("src/app/api/calendario/giorno/route.ts"), src("src/components/calendario/useDayContent.ts")]},
    {"id": "pagina", "type": "frontend", "label": "Pagina /calendario", "sublabel": "DayCard + letture", "stage": 4, "row": 1, "sources": [src("src/app/(main)/calendario/page.tsx"), src("src/components/calendario/DayCard.tsx")]},
    {"id": "feste", "type": "frontend", "label": "/calendario/feste", "sublabel": "buildCopticYearCalendar", "stage": 4, "row": 0, "sources": [src(f"{C}/year.ts", "export function buildCopticYearCalendar"), src("src/components/calendario/FesteAnno.tsx")]},
]
flows = [
    {"from": "orologio", "to": "giorno", "label": "istante + fuso", "variant": "emphasis"},
    {"from": "luogo", "to": "tramonto", "label": "lat, lon"},
    {"from": "tramonto", "to": "giorno", "label": "ora tramonto"},
    {"from": "config_db", "to": "config", "label": "documenti"},
    {"from": "giorno", "to": "copto", "label": "JDN liturgico", "variant": "emphasis"},
    {"from": "copto", "to": "resolver", "label": "data copta", "variant": "emphasis"},
    {"from": "config", "to": "resolver", "label": "feste + regole"},
    {"from": "resolver", "to": "chiavi", "label": "giorno risolto"},
    {"from": "chiavi", "to": "api", "label": "fino a 3 chiavi"},
    {"from": "resolver", "to": "pagina", "label": "feste, digiuni", "variant": "emphasis"},
    {"from": "resolver", "to": "feste", "label": "tutto l'anno"},
    {"from": "api", "to": "pagina", "label": "sinassario, letture"},
]
emit("12-calendario", {
    "diagram_type": "dataflow",
    "meta": {"title": "Calendario copto: dal momento al giorno"},
    "stages": [{"label": "Ingressi"}, {"label": "Preparazione"}, {"label": "Conversione"}, {"label": "Risoluzione"}, {"label": "Uscita"}],
    "nodes": nodes,
    "flows": flows,
    "cards": [
        {"dot": "cyan", "title": "Motore puro", "items": [
            "src/lib/calendario è codice puro: nessun DOM, rete o database; gira uguale su server e browser.",
            "Il giorno liturgico inizia al tramonto della sera prima; dopo il tramonto vale già il giorno dopo.",
            "Pasqua copta con computo giuliano (Meeus); confrontata con un algoritmo alternativo su 1-9999.",
        ]},
        {"dot": "emerald", "title": "Resistente ai guasti", "items": [
            "Con MongoDB giù usa DEFAULT_CONFIG: le date si calcolano comunque, i contenuti no.",
            "Un solo timer per il prossimo cambio (tramonto o mezzanotte).",
        ]},
        {"dot": "amber", "title": "Stato", "items": [
            "Natale e i 6 Nassi restano «in verifica» finché l'admin non imposta le regole.",
            "I contenuti del giorno (sinassario, letture) vanno caricati dal pannello: sono vuoti finché non pubblicati.",
        ]},
    ],
})
