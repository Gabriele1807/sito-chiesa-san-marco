"""Workflow: come il service worker decide cosa servire (rete, cache, offline)."""
from _common import emit, src

SW = "public/sw.js"
nodes = [
    {"id": "req", "lane": "pag", "col": 0, "type": "frontend", "label": "Richiesta GET", "sublabel": "stesso sito", "sources": [src(SW, 'self.addEventListener("fetch"'), src("src/components/pwa/PwaManager.tsx", "serviceWorker")]},
    {"id": "filtro", "lane": "sw", "col": 1, "type": "security", "label": "Esclusioni", "sublabel": "API, admin, RSC", "sources": [src(SW, "BYPASS.test(url.pathname)"), src(SW, 'request.headers.get("RSC") === "1"')]},
    {"id": "nav", "lane": "sw", "col": 2, "type": "backend", "label": "Navigazione", "sublabel": "network-first, 1 copia", "sources": [src(SW, "async function handleNavigation", "return offlineFallback(request);")]},
    {"id": "statici", "lane": "cache", "col": 2, "type": "database", "label": "/_next/static", "sublabel": "cache-first, 250 voci", "sources": [src(SW, "async function cacheFirst")]},
    {"id": "immagini", "lane": "cache", "col": 3, "type": "database", "label": "Immagini e font", "sublabel": "stale-while-revalidate", "sources": [src(SW, "async function staleWhileRevalidate")]},
    {"id": "rete", "lane": "sw", "col": 3, "type": "cloud", "label": "Rete (Vercel)", "sublabel": "risposta aggiornata", "sources": [src(SW, "async function handleNavigation")]},
    {"id": "pagina", "lane": "pag", "col": 4, "type": "frontend", "label": "Pagina mostrata", "sources": [src(SW, "async function handleNavigation")]},
    {"id": "offline", "lane": "cache", "col": 4, "type": "database", "label": "Copia o offline.html", "sublabel": "senza rete", "sources": [src(SW, "async function offlineFallback", "Response.error();"), src("public/offline.html")]},
    {"id": "solo_rete", "lane": "pag", "col": 1, "type": "cloud", "label": "Solo rete", "sublabel": "mai in cache", "sources": [src(SW, "BYPASS.test(url.pathname)")]},
    {"id": "logout", "lane": "evt", "col": 0, "type": "frontend", "label": "Logout", "sublabel": "CLEAR_PAGE_CACHE", "sources": [src(SW, '"CLEAR_PAGE_CACHE"')]},
    {"id": "svuota", "lane": "evt", "col": 1, "type": "database", "label": "Svuota cache pagine", "sources": [src(SW, "caches.delete(PAGE_CACHE)")]},
    {"id": "aggiorna", "lane": "evt", "col": 3, "type": "frontend", "label": "Nuova versione", "sublabel": "«Aggiorna» → SKIP_WAITING", "sources": [src(SW, 'self.addEventListener("message"'), src("src/components/pwa/PwaManager.tsx")]},
]
edges = [
    {"from": "req", "to": "filtro", "variant": "emphasis"},
    {"from": "filtro", "to": "nav", "label": "pagina pubblica", "variant": "emphasis"},
    {"from": "nav", "to": "rete", "variant": "emphasis"},
    {"from": "rete", "to": "pagina", "label": "salva copia", "variant": "emphasis"},
    {"from": "filtro", "to": "solo_rete", "label": "escluso", "role": "branch"},
    {"from": "filtro", "to": "statici", "label": "file con hash", "role": "branch"},
    {"from": "statici", "to": "immagini", "label": "altrimenti", "variant": "dashed", "role": "branch"},
    {"from": "rete", "to": "offline", "label": "rete giù", "variant": "dashed", "role": "error"},
    {"from": "logout", "to": "svuota", "label": "messaggio", "variant": "security"},
]
emit("20-pwa", {
    "schema_version": 2,
    "diagram_type": "workflow",
    "meta": {"title": "PWA: service worker e cache offline"},
    "lanes": [
        {"id": "pag", "label": "Pagina"},
        {"id": "sw", "label": "Service worker"},
        {"id": "cache", "label": "Cache del browser"},
        {"id": "evt", "label": "Eventi", "variant": "exception"},
    ],
    "mainPath": ["req", "filtro", "nav", "rete", "pagina"],
    "nodes": nodes,
    "edges": edges,
    "cards": [
        {"dot": "cyan", "title": "Installazione", "items": [
            "manifest.ts + icone in public/icons; prompt di installazione anticipato (early-install-script) e passi per iOS.",
            "In sviluppo il service worker è disattivato salvo NEXT_PUBLIC_ENABLE_SW_IN_DEV.",
        ]},
        {"dot": "rose", "title": "Privacy", "items": [
            "Pagine personali e API non vengono mai salvate.",
            "Al logout la cache delle pagine viene svuotata: alcune sezioni cambiano in base al ruolo.",
        ]},
        {"dot": "slate", "title": "Lettura", "items": [
            "I nodi di cache (statici, immagini) sono rami: la richiesta va in uno solo dei rami in base al tipo di file.",
            "Cambiando la logica di sw.js va aumentato CACHE_VERSION.",
        ]},
    ],
})
