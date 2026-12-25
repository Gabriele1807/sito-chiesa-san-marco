---
version: 1
slug: "src-app-main-page-tsx"
primary_target: "src/app/(main)/page.tsx"
related_targets: ["src/app/(main)/layout.tsx","src/app/globals.css"]
---

> Contratto storico del primo redesign (rilegatura rossa e oro). Superato: valgono il brief del designer e `DESIGN.md`.

## Scope

The whole public site (shell + every public route), redesign. Home is Persuade-leaning; orari, calendario, eventi and forms are Operate; chi-siamo, preghiere, legal and letture are Read. Admin inherits tokens only (no admin restyling).

Audience: Coptic Orthodox faithful in Milan (phone-first, it/ar), then visitors. Task: find the schedule, today's liturgical day, events, prayers.
Constraints: logic, API, data, liturgical texts and Coptic month names untouched; it/ar with real RTL; Coptic glyph coverage.

## Direction contract

THESIS: the site is the church's liturgical book. The shell is the binding (oxblood leather, gilt stamping); every page inside is the text block (warm white paper, iron-gall ink, red rubrics). It refuses the category default: cream page, rounded cards with icon tiles, an eyebrow over every heading, and orange buttons.

OWN-WORLD:
- Grounds: paper `#F8F6F1`, ink `#1A1512`, rubric cinnabar `#B0281E`, binding oxblood `#4B1419`, gilt `#C9A961` (on the binding only), hairline `#DCD3C4`.
- Type: Alegreya for text and display, Alegreya SC for rubrics, Alegreya Sans for UI, Amiri and Noto Naskh Arabic for Arabic, Noto Sans Coptic as fallback.
- Components: hairline and double rules instead of cards, 2px radii, no diffuse shadows, the gilt cross-flory taken from the seal as the only ornament, and red initials in long text.

STORY: a visitor opens the book and sees whose church this is (the seal, the name). One step in, they find today's Coptic day and the next celebration; from there the schedule, events and prayers are one tap away, in their own language and direction.

FIRST VIEWPORT:
- Home opens on the book cover: an oxblood field with the seal's engraving stamped in gilt line, large, at the inline-end.
- The church name in Alegreya display sits at the inline-start, with the subtitle beneath it.
- Primary action: "Scopri gli orari" as a gilt-bordered button. Secondary: "Esplora gli eventi".
- Below the cover, on paper: today's Coptic date set large as a rubric, and the next celebration.
- Mobile: the seal is smaller, above the title.
- Dock: the binding's spine (oxblood). The active entry is marked in gilt.

FORM: seed: none (pinned), "Sì, copertina e pagina", user answer 2026-12-04: liturgical book, inner pages as the book's paper (warm white, black ink, red rubrics), dock/footer/home cover as dark-red leather binding with the seal stamped in gold.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

The cover: the seal of Saint Mark stamped in gilt on oxblood leather, and on turning the page, the Coptic date in red, as in a Katameros.

## Unresolved

- No photographs of the church exist in the repo; the "chi-siamo" photo slots stay as they are.
