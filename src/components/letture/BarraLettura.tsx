"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cifre } from "@/lib/cifre";
import { ChevronDown, ChevronUp, Minus, Plus } from "lucide-react";
import {
  CORPI,
  CORPO_PREDEFINITO,
  applicaCorpo,
  ascoltaCorpo,
  leggiCorpo,
  salvaCorpo,
} from "./preferenze";

export interface VoceBarra {
  id: string;
  nome: string;
  riferimento: string;
}

type Pannello = "indice" | "testo" | null;

/** Una lettura è «corrente» quando il suo inizio arriva dove la porta un collegamento `#`. */
const arrivata = (el: HTMLElement) =>
  el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).scrollMarginTop) + 8;

/** Apre le letture chiuse di un'ancora: una sola lettura, o tutte quelle di una sezione. */
function apriLetture(id: string) {
  const el = document.getElementById(id);
  const letture = el?.matches("[data-lettura]") ? [el] : (el?.querySelectorAll("[data-lettura]") ?? []);
  for (const l of letture) l.querySelector("details")?.setAttribute("open", "");
}

/**
 * Il segnalibro: mentre si legge resta in fondo allo schermo, a portata di
 * pollice (sopra il dock su telefono). Dice quale lettura si sta seguendo,
 * porta alla precedente o alla successiva, apre l'indice e regola il testo.
 */
export default function BarraLettura({ voci, areaId }: { voci: VoceBarra[]; areaId: string }) {
  const t = useTranslations("letture.barra");
  const tLetture = useTranslations("letture");
  const locale = useLocale();
  const [corrente, setCorrente] = useState(0);
  const [visibile, setVisibile] = useState(false);
  const [pannello, setPannello] = useState<Pannello>(null);
  // Lettura scelta dalla barra: vale finché il lettore non scorre da sé. Serve a fine
  // pagina, dove le ultime letture non possono arrivare in cima.
  const bersaglio = useRef<number | null>(null);
  const barraRef = useRef<HTMLDivElement>(null);
  const indiceRef = useRef<HTMLButtonElement>(null);
  const testoRef = useRef<HTMLButtonElement>(null);

  // --- Lettura corrente e visibilità ---
  useEffect(() => {
    let inAttesa = 0;
    const aggiorna = () => {
      inAttesa = 0;
      const area = document.getElementById(areaId)?.getBoundingClientRect();
      if (!area) return;
      const h = window.innerHeight;
      const inVista = area.top < h * 0.6 && area.bottom > Math.min(h * 0.5, 160);
      setVisibile(inVista);
      if (!inVista) setPannello(null);
      if (bersaglio.current !== null) return setCorrente(bersaglio.current);
      let n = 0;
      voci.forEach((v, i) => {
        const el = document.getElementById(v.id);
        if (el && arrivata(el)) n = i;
      });
      setCorrente(n);
    };
    const pianifica = () => {
      if (!inAttesa) inAttesa = requestAnimationFrame(aggiorna);
    };
    const libera = (e: Event) => {
      // Toccando più volte «successiva» lo scorrimento è ancora in corso: vale il bersaglio.
      if (e.type === "pointerdown" && barraRef.current?.contains(e.target as Node)) return;
      bersaglio.current = null;
    };
    const gesti = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    pianifica();
    gesti.forEach((g) => window.addEventListener(g, libera, { passive: true }));
    window.addEventListener("scroll", pianifica, { passive: true });
    window.addEventListener("resize", pianifica);
    return () => {
      cancelAnimationFrame(inAttesa);
      gesti.forEach((g) => window.removeEventListener(g, libera));
      window.removeEventListener("scroll", pianifica);
      window.removeEventListener("resize", pianifica);
    };
  }, [voci, areaId]);

  // --- I collegamenti a una lettura chiusa la aprono (indice, altra serie, tasto indietro) ---
  useEffect(() => {
    const clic = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (a) apriLetture(a.hash.slice(1));
    };
    const indirizzo = () => apriLetture(location.hash.slice(1));
    // Le letture arrivano chiuse: si apre quella indicata dall'indirizzo, e in stampa tutte.
    let chiuse: HTMLDetailsElement[] = [];
    const stampa = () => {
      chiuse = [...document.querySelectorAll<HTMLDetailsElement>("[data-lettura] details:not([open])")];
      chiuse.forEach((d) => (d.open = true));
    };
    const stampato = () => chiuse.forEach((d) => (d.open = false));
    indirizzo();
    document.addEventListener("click", clic);
    window.addEventListener("hashchange", indirizzo);
    window.addEventListener("beforeprint", stampa);
    window.addEventListener("afterprint", stampato);
    return () => {
      window.removeEventListener("beforeprint", stampa);
      window.removeEventListener("afterprint", stampato);
      document.removeEventListener("click", clic);
      window.removeEventListener("hashchange", indirizzo);
    };
  }, []);

  // --- Pannelli: Esc e tocco fuori li chiudono ---
  useEffect(() => {
    if (!pannello) return;
    const tasto = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPannello(null);
      (pannello === "indice" ? indiceRef : testoRef).current?.focus();
    };
    const fuori = (e: PointerEvent) => {
      if (!barraRef.current?.contains(e.target as Node)) setPannello(null);
    };
    document.addEventListener("keydown", tasto);
    document.addEventListener("pointerdown", fuori);
    return () => {
      document.removeEventListener("keydown", tasto);
      document.removeEventListener("pointerdown", fuori);
    };
  }, [pannello]);

  const vai = useCallback(
    (i: number) => {
      const voce = voci[i];
      const el = voce && document.getElementById(voce.id);
      if (!el) return;
      setPannello(null);
      bersaglio.current = i;
      setCorrente(i);
      apriLetture(voce.id);
      const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: ridotto ? "instant" : "smooth", block: "start" });
      // Il fuoco segue la lettura, per tastiera e lettori di schermo.
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    },
    [voci]
  );

  const voce = voci[corrente];
  if (!voce) return null;
  const posizione = cifre(t("posizione", { n: corrente + 1, tot: voci.length }), locale);
  const bottone =
    "inline-flex h-12 min-w-12 items-center justify-center text-foreground hover:bg-binding-hover hover:text-foreground disabled:text-muted disabled:hover:bg-transparent focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold";

  return (
    <div
      ref={barraRef}
      inert={!visibile}
      className={`border-control/55 binding fixed end-0 bottom-[calc(var(--dock-bottom-height)+env(safe-area-inset-bottom))] z-30 flex flex-col-reverse border-t transition-opacity duration-200 motion-reduce:transition-none print:hidden max-lg:start-0 lg:bottom-0 lg:start-(--dock-width) ${
        visibile ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="mx-auto flex w-full max-w-3xl items-stretch">
        <button
          type="button"
          className={bottone}
          aria-label={t("precedente")}
          disabled={corrente === 0}
          onClick={() => vai(corrente - 1)}
        >
          <ChevronUp className="h-5 w-5" aria-hidden />
        </button>
        <button
          ref={indiceRef}
          type="button"
          aria-expanded={pannello === "indice"}
          aria-controls="letture-indice-barra"
          aria-label={`${t("apri")}: ${voce.nome}, ${posizione}`}
          onClick={() => setPannello((p) => (p === "indice" ? null : "indice"))}
          className={`${bottone} min-w-0 flex-1 gap-2 px-2`}
        >
          <span className="text-foreground truncate font-medium">{voce.nome}</span>
          <span className="text-muted shrink-0 text-sm tabular-nums">
            {posizione}
          </span>
        </button>
        <button
          type="button"
          className={bottone}
          aria-label={t("successiva")}
          disabled={corrente === voci.length - 1}
          onClick={() => vai(corrente + 1)}
        >
          <ChevronDown className="h-5 w-5" aria-hidden />
        </button>
        <button
          ref={testoRef}
          type="button"
          aria-expanded={pannello === "testo"}
          aria-controls="letture-testo-barra"
          aria-label={t("testoLabel")}
          onClick={() => setPannello((p) => (p === "testo" ? null : "testo"))}
          className={`${bottone} border-control/55 border-s px-3 font-display text-lg`}
        >
          <span aria-hidden>
            A<span className="text-sm">a</span>
          </span>
        </button>
      </div>

      {/* Dopo i bottoni per la tastiera, sopra di loro sullo schermo. */}
      {pannello === "indice" && (
        <nav
          id="letture-indice-barra"
          aria-label={tLetture("indice")}
          className="border-control/55 bg-surface max-h-[55vh] overflow-y-auto overscroll-contain border-b"
        >
          <ol className="divide-border mx-auto max-w-3xl divide-y px-3 sm:px-6">
            {voci.map((v, i) => (
              <li key={v.id}>
                <a
                  href={`#${v.id}`}
                  aria-current={i === corrente ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    vai(i);
                  }}
                  className="aria-[current]:text-accent forced-colors:aria-[current]:underline text-foreground hover:text-accent flex min-h-11 items-baseline justify-between gap-4 py-2.5 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-gold"
                >
                  <span className="font-medium">{v.nome}</span>
                  <span className="text-muted min-w-0 truncate text-end text-sm">
                    <bdi>{v.riferimento}</bdi>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {pannello === "testo" && <PannelloTesto />}
    </div>
  );
}

function PannelloTesto() {
  const t = useTranslations("letture.barra");
  const locale = useLocale();
  const corpo = useCorpo();
  const { attivo, disponibile, cambia } = useSchermoAcceso();
  const passo =
    "btn-secondary min-h-11 min-w-11 px-0 aria-disabled:border-dashed aria-disabled:border-border aria-disabled:text-muted inline-flex items-center justify-center";
  return (
    <div
      id="letture-testo-barra"
      role="group"
      aria-label={t("testoLabel")}
      className="border-control/55 bg-surface border-b"
    >
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className={passo}
            aria-label={t("piccolo")}
            aria-disabled={corpo === 0}
            onClick={() => corpo > 0 && cambiaCorpo(corpo - 1)}
          >
            <Minus className="h-4 w-4" aria-hidden />
          </button>
          <span className="text-muted text-sm tabular-nums" aria-live="polite">
            {cifre(t("dimensione", { n: corpo + 1, tot: CORPI.length }), locale)}
          </span>
          <button
            type="button"
            className={passo}
            aria-label={t("grande")}
            aria-disabled={corpo === CORPI.length - 1}
            onClick={() => corpo < CORPI.length - 1 && cambiaCorpo(corpo + 1)}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>
        {disponibile && (
          <label className="text-foreground flex min-h-11 cursor-pointer items-center gap-2.5 text-base">
            <input
              type="checkbox"
              checked={attivo}
              onChange={(e) => cambia(e.target.checked)}
              className="accent-accent h-5 w-5"
            />
            {t("schermo")}
          </label>
        )}
      </div>
    </div>
  );
}

function useCorpo() {
  return useSyncExternalStore(ascoltaCorpo, leggiCorpo, () => CORPO_PREDEFINITO);
}

/** Cambia la dimensione tenendo in cima allo schermo le parole che si stavano leggendo. */
function cambiaCorpo(n: number) {
  const RIGA = 100;
  const el = [...document.querySelectorAll<HTMLElement>("#letture-area p, #letture-area summary")]
    // Il testo delle letture chiuse non ha posizione.
    .filter((x) => x.checkVisibility?.() !== false)
    .filter((x) => x.getBoundingClientRect().top <= RIGA)
    .at(-1);
  const prima = el?.getBoundingClientRect();
  salvaCorpo(n);
  if (!el || !prima) return;
  const dopo = el.getBoundingClientRect();
  const letto = Math.min(1, (RIGA - prima.top) / (prima.height || 1));
  const oltre = Math.max(0, RIGA - prima.bottom);
  window.scrollBy({ top: dopo.top + letto * dopo.height + oltre - RIGA, behavior: "instant" });
}

/**
 * Applica la dimensione salvata arrivando da un'altra pagina del sito. Al primo
 * caricamento ci pensa CORPO_SCRIPT, prima che il testo appaia.
 */
export function CorpoTesto() {
  useLayoutEffect(() => applicaCorpo(leggiCorpo()), []);
  return null;
}

// Il blocco dello schermo sta fuori dal componente: chiudere il pannello non lo toglie.
let blocco: WakeLockSentinel | null = null;
let richiesto = false;
const inAscolto = new Set<() => void>();
const avvisa = () => inAscolto.forEach((f) => f());

async function bloccaSchermo() {
  try {
    const nuovo = await navigator.wakeLock.request("screen");
    // Nel frattempo può essere stato tolto il segno, o essere già arrivato un altro blocco.
    if (!richiesto || (blocco && !blocco.released)) return void nuovo.release();
    blocco = nuovo;
  } catch {
    richiesto = false; // batteria scarica o permesso negato
  }
  avvisa();
}

function useSchermoAcceso() {
  const attivo = useSyncExternalStore(
    (f) => {
      inAscolto.add(f);
      return () => void inAscolto.delete(f);
    },
    () => richiesto,
    () => false
  );
  const disponibile = useSyncExternalStore(
    () => () => undefined,
    () => "wakeLock" in navigator,
    () => false
  );
  const cambia = (si: boolean) => {
    richiesto = si;
    avvisa();
    if (si) void bloccaSchermo();
    else {
      void blocco?.release();
      blocco = null;
    }
  };
  return { attivo, disponibile, cambia };
}

/** Rilascia lo schermo uscendo dalle letture e lo riprende tornando alla scheda. */
export function SchermoAcceso() {
  useEffect(() => {
    const torna = () => {
      if (richiesto && document.visibilityState === "visible") void bloccaSchermo();
    };
    document.addEventListener("visibilitychange", torna);
    return () => {
      document.removeEventListener("visibilitychange", torna);
      richiesto = false;
      void blocco?.release();
      blocco = null;
    };
  }, []);
  return null;
}
