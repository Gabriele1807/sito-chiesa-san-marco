"""Workflow: come si decide se una sezione è visibile, «in arrivo» o nascosta."""
from _common import emit, src

SA = "src/lib/section-access.ts"
G = "src/components/SectionVisibilityGate.tsx"
nodes = [
    {"id": "pagina", "lane": "page", "col": 0, "type": "frontend", "label": "Pagina con sezione", "sublabel": "SectionVisibilityGate", "sources": [src(G, "export default async function SectionVisibilityGate")]},
    {"id": "config", "lane": "srv", "col": 1, "type": "database", "label": "Leggi configurazione", "sublabel": "section_visibility", "sources": [src(SA, "const visibility = await getSectionVisibility(sectionId);"), src("src/lib/mongo/visibility.ts", "export async function getSectionVisibility")]},
    {"id": "attiva", "lane": "srv", "col": 2, "type": "security", "label": "Sezione attiva?", "sublabel": "isActive globale", "sources": [src(SA, "if (!visibility.isActive)")]},
    {"id": "ruolo", "lane": "srv", "col": 3, "type": "security", "label": "Ruolo del visitatore", "sublabel": "admin › utente › guest", "sources": [src(SA, "export async function getUserRoleServer", "return validRoles.includes")]},
    {"id": "permesso", "lane": "srv", "col": 4, "type": "security", "label": "roleConfig[ruolo]", "sublabel": "assente = hidden", "sources": [src(SA, "const roleAccess = visibility.roleConfig", "return roleAccess || \"hidden\";")]},
    {"id": "full", "lane": "page", "col": 5, "type": "frontend", "label": "full: contenuto", "sources": [src(G, "return <>{children}</>;")]},
    {"id": "soon", "lane": "out", "col": 5, "type": "frontend", "label": "coming_soon", "sublabel": "ComingSoonPage", "sources": [src(G, 'if (access === "coming_soon")')]},
    {"id": "hidden", "lane": "out", "col": 4, "type": "security", "label": "hidden: accesso negato", "sources": [src(G, 'if (access === "hidden")')]},
    {"id": "fallback", "lane": "fall", "col": 1, "type": "backend", "label": "Nessuna config o errore", "sublabel": "→ full (fail-open)", "sources": [src(SA, "// Se non trovata, assume accesso completo"), src(SA, "// In caso di errore, consenti l'accesso completo")]},
    {"id": "timeout", "lane": "fall", "col": 2, "type": "backend", "label": "Timeout 1,5 s", "sublabel": "→ full", "sources": [src(G, "timer = setTimeout(() => resolve(\"full\"), timeoutMs);")]},
    {"id": "client", "lane": "cli", "col": 0, "type": "frontend", "label": "Sidebar, dock, card", "sublabel": "useSectionAccess", "sources": [src("src/components/useSectionAccess.ts", "export function useSectionAccessResolver"), src("src/components/sidebar/dock-items.ts")]},
    {"id": "pubblica", "lane": "cli", "col": 1, "type": "backend", "label": "/api/public/section-visibility", "sublabel": "stessa logica nel browser", "sources": [src("src/app/api/public/section-visibility/route.ts"), src("src/lib/section-access-client.ts")]},
]
edges = [
    {"from": "pagina", "to": "config", "label": "sectionId", "variant": "emphasis"},
    {"from": "config", "to": "attiva", "variant": "emphasis"},
    {"from": "attiva", "to": "ruolo", "label": "sì", "variant": "emphasis"},
    {"from": "ruolo", "to": "permesso", "variant": "emphasis"},
    {"from": "permesso", "to": "full", "label": "full", "variant": "emphasis"},
    {"from": "permesso", "to": "soon", "label": "coming_soon", "role": "branch"},
    {"from": "permesso", "to": "hidden", "label": "hidden", "variant": "security", "role": "error"},
    {"from": "attiva", "to": "hidden", "label": "no", "variant": "security", "role": "error"},
    {"from": "config", "to": "fallback", "label": "manca / errore", "variant": "dashed", "role": "branch"},
    {"from": "pagina", "to": "timeout", "label": "DB lento", "variant": "dashed", "role": "branch"},
    {"from": "client", "to": "pubblica", "label": "una fetch per pagina", "variant": "default"},
]
emit("10-visibilita-sezioni", {
    "schema_version": 2,
    "diagram_type": "workflow",
    "meta": {"title": "Visibilità delle sezioni per ruolo"},
    "lanes": [
        {"id": "page", "label": "Pagina (server)"},
        {"id": "srv", "label": "getSectionAccess()"},
        {"id": "out", "label": "Esiti limitati", "variant": "exception"},
        {"id": "fall", "label": "Ripieghi", "variant": "exception"},
        {"id": "cli", "label": "Nel browser"},
    ],
    "mainPath": ["pagina", "config", "attiva", "ruolo", "permesso", "full"],
    "nodes": nodes,
    "edges": edges,
    "cards": [
        {"dot": "cyan", "title": "Sezioni configurabili", "items": [
            "orari, calendario, preghiere, video-corsi, icone, libreria, eventi (DEFAULT_SECTIONS in visibility.ts).",
            "Ruoli: guest, credente, madre, padre, ospite_chiesa, prete, admin, superadmin.",
            "Admin: attiva/disattiva; solo superadmin cambia roleConfig (controllato nella PUT).",
        ]},
        {"dot": "amber", "title": "Da sapere", "items": [
            "Fail-open: con il database giù le sezioni restano visibili. È una scelta voluta (commento nel codice), ma va saputa.",
            "Le pagine di dettaglio /icone/[slug] e /libreria/[slug] ora passano da questo controllo (prima no: modifica locale).",
            "La tabella orari della home non controlla la sezione «orari».",
        ]},
    ],
})
