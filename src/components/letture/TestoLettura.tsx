import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { formuleLettura, numeroLettera, type Formula } from "@/lib/letture/formule";
import { cifre } from "@/lib/cifre";
import { capitoloVersetto, numeriRiferimento, riferimentoLettura } from "@/lib/letture/riferimenti";
import {
  daVerificare,
  numerazioneFonte,
  type Brano,
  type Lettura,
  type Lingua,
  type Riferimento,
  type Salmo,
} from "@/lib/letture/tipi";

/**
 * Il testo segue la lingua dell'interfaccia: Bibbia di Gerusalemme in italiano,
 * Katamares e Van Dyck in arabo. 20/32 in italiano e 32/48 in arabo, che è vocalizzato e
 * vuole un corpo più grande. La dimensione è scelta dal lettore (variabile `--letture-corpo`).
 */
const TESTO = "text-foreground";
const CARATTERE = {
  it: "font-(family-name:--font-display) text-[length:var(--letture-corpo,1.25rem)] leading-[1.6]",
  ar: "font-(family-name:--font-arabic-display) text-[length:calc(var(--letture-corpo,1.25rem)*1.6)] leading-[1.5]",
};

const useLingua = (): Lingua => (useLocale() === "ar" ? "ar" : "it");

function Numero({ children }: { children: string | number }) {
  // Nascosto ai lettori di schermo: letti in mezzo alla frase disturbano l'ascolto.
  return (
    <span
      aria-hidden
      className="text-accent me-[0.25em] align-[0.35em] font-sans text-[max(0.9375rem,0.62em)] leading-none tabular-nums select-none"
    >
      {children}
    </span>
  );
}

function TestoBrano({ brano, capolettera }: { brano: Brano; capolettera?: boolean }) {
  const lingua = useLingua();
  // Un paragrafo per capitolo, così il cambio di capitolo si vede.
  const capitoli = new Map<number, Brano["versetti"]>();
  for (const v of brano.versetti) capitoli.set(v.c, [...(capitoli.get(v.c) ?? []), v]);
  const piuCapitoli = capitoli.size > 1;

  return (
    <div className={`${TESTO} ${CARATTERE[lingua]}`}>
      {[...capitoli].map(([c, versetti], i) => (
        <p key={c} className={`${i > 0 ? "mt-4" : ""} ${capolettera && i === 0 ? "initial" : ""}`}>
          {versetti.map(({ v, testo }, j) => (
            <Fragment key={v}>
              {/* Il capolettera dev'essere la prima lettera del paragrafo. */}
              {!(capolettera && i === 0 && j === 0) && (
                <Numero>
                  {piuCapitoli && j === 0 ? capitoloVersetto(c, v, lingua) : cifre(v, lingua)}
                </Numero>
              )}
              {testo.split("\n").map((riga, k) => (
                <Fragment key={k}>
                  {k > 0 && <br />}
                  {riga}
                </Fragment>
              ))}{" "}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

function TestoSalmo({ salmo }: { salmo: Salmo }) {
  const classe = `${TESTO} ${CARATTERE[useLingua()]}`;
  if (salmo.testo) return <p className={classe}>{salmo.testo}</p>;
  return (
    <div className={`${classe} space-y-3`}>
      {salmo.parti.map((parte, i) => (
        <p key={i}>
          {parte.righe.map(({ v, testo }, j) => (
            <span key={j} className="grid grid-cols-[1.6em_1fr]">
              <span>{parte.righe[j - 1]?.v !== v && <Numero>{v}</Numero>}</span>
              <span className="ps-[1em] -indent-[1em]">{testo} </span>
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

export function useNomeRiferimento() {
  const t = useTranslations("letture.libri");
  const locale = useLocale();
  return (rif: Riferimento) => `${t(rif.libro)} ${numeriRiferimento(rif, locale)}`;
}

/** Formula recitata prima o dopo la lettura: distinta dal testo biblico, con la stessa dimensione. */
function TestoFormula({ formula, dopo }: { formula: Formula; dopo?: boolean }) {
  const t = useTranslations("letture.formule");
  const lingua = useLingua();
  const { chiave, libro } = formula;
  return (
    <p
      data-formula
      className={`text-accent whitespace-pre-line ${CARATTERE[lingua]} ${dopo ? "mt-4" : "mb-4"}`}
    >
      {t(chiave, { nome: libro ? t(`nomi.${libro}`) : "", numero: numeroLettera(libro ?? "") })}
    </p>
  );
}

/** Avvertenze sul testo: numerazione, versetti letti in parte, versetti assenti nel PDF. */
function NoteLettura({ lettura }: { lettura: Lettura }) {
  const t = useTranslations("letture");
  const locale = useLocale();
  const elenca = (n: (number | string)[]) =>
    new Intl.ListFormat(locale).format(n.map((x) => cifre(x, locale)));
  const righe: string[] = [];
  if (lettura.salmo) {
    const { greci } = lettura.salmo;
    if (greci.length === 1) righe.push(t("salmoGreco", { n: cifre(greci[0], locale) }));
    if (greci.length > 1) {
      righe.push(t("salmiGreci", { tot: greci.length, n: elenca(greci) }));
    }
    const conCapitolo = lettura.salmo.parti.length > 1;
    const parziali = lettura.salmo.parti.flatMap((p) =>
      p.parziali.map((v) => (conCapitolo ? capitoloVersetto(p.numero, v, locale) : String(v)))
    );
    if (parziali.length) {
      // «38,22; 22,8»: la virgola è già dentro il riferimento.
      const elenco = conCapitolo
        ? parziali.join(locale === "ar" ? "؛ " : "; ")
        : elenca(parziali);
      righe.push(t("parziali", { n: parziali.length, elenco }));
    }
  }
  for (const n of lettura.brano?.note ?? []) {
    righe.push(t(`note.${n.tipo}`, {
        v: capitoloVersetto(n.c, n.v, locale),
        in: capitoloVersetto(n.c, n.in ?? "", locale),
      }));
  }
  const nota = lettura.salmo?.nota;
  if (!righe.length && !nota) return null;
  return (
    <p className="text-muted mt-3 text-sm leading-relaxed">
      {righe.map((r) => (r.endsWith(".") ? r : `${r}.`)).join(" ")}
      {nota && (
        <span lang="it" dir="ltr" className="mt-1 block">
          {nota}
        </span>
      )}
    </p>
  );
}

function Verifica({ lettura }: { lettura: Lettura }) {
  const t = useTranslations("letture.verifica");
  const nome = useNomeRiferimento();
  if (!daVerificare(lettura)) return null;
  const { altra, salmo, unaFonte, soloRif } = lettura;
  return (
    <details className="group border-border mt-5 border-y py-1 text-base">
      <summary className="[-webkit-tap-highlight-color:transparent] flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
        <span className="rubric">{t("titolo")}</span>
        {altra && (
          <span className="text-muted ms-auto text-end text-sm">
            {t("altra")}: <bdi>{nome(altra.rif)}</bdi>
            {numerazioneFonte(altra.rif, altra.salmo) && ` (${t("numerazioneFonte")})`}
          </span>
        )}
        <span aria-hidden className="text-accent text-lg leading-none group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="text-foreground space-y-3 pb-3 leading-relaxed">
        {altra && <p>{t("riferimento")}</p>}
        {unaFonte && <p>{t("unaFonte")}</p>}
        {soloRif && (
          <p>
            {t("soloRif")}
            {numerazioneFonte(soloRif) && ` (${t("numerazioneFonte")})`}
          </p>
        )}
        {salmo?.dubbio && (
          <p>
            {t("taglio")}{" "}
            {salmo.dubbio.nota && (
              <span lang="it" dir="ltr">
                {salmo.dubbio.nota}
              </span>
            )}
          </p>
        )}
        {altra && (altra.brano || altra.salmo) && (
          <div className="border-border border-t pt-3">
            <p className="text-foreground mb-2 font-medium">
              <bdi>{nome(altra.rif)}</bdi>
            </p>
            {/* Se cambia il libro cambia anche l'annuncio. */}
            {altra.brano && altra.rif.libro !== riferimentoLettura(lettura).libro && (
              <TestoFormula
                formula={formuleLettura({ id: lettura.id, tipo: lettura.tipo, brano: altra.brano }).prima}
              />
            )}
            {altra.brano && <TestoBrano brano={altra.brano} />}
            {altra.salmo && <TestoSalmo salmo={altra.salmo} />}
          </div>
        )}
        {altra && !altra.brano && !altra.salmo && <p>{t("soloRif")}</p>}
      </div>
    </details>
  );
}

/**
 * Una lettura: nome, riferimento e freccia sulla stessa riga; sotto, il testo con
 * le sue formule. È chiusa all'arrivo e si apre toccando la riga.
 */
export default function TestoLettura({
  lettura,
  livello = 3,
}: {
  lettura: Lettura;
  livello?: 3 | 4;
}) {
  const t = useTranslations("letture");
  const nome = useNomeRiferimento();
  const lingua = useLingua();
  const Titolo = livello === 3 ? "h3" : "h4";
  // Niente capolettera in arabo (lo stile non c'è e sparirebbe il primo numero) o se il testo si apre con il trattino di un dialogo.
  const versetti = lettura.brano?.versetti ?? [];
  const lunga = lingua === "it" && versetti.length >= 6 && !versetti[0].testo.startsWith("-");
  const { prima, dopo } = formuleLettura(lettura);
  return (
    <article
      id={lettura.id}
      aria-labelledby={`${lettura.id}-t`}
      data-lettura
      className="scroll-mt-20 pt-2"
    >
      <details className="group/lettura">
        <summary className="[-webkit-tap-highlight-color:transparent] hover:text-accent flex min-h-12 cursor-pointer list-none items-center gap-3 py-1.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <Titolo id={`${lettura.id}-t`} className="font-display group-open/lettura:text-accent text-voce underline decoration-control decoration-1 underline-offset-4 group-hover/lettura:decoration-current">
              {t(`tipiEstesi.${lettura.tipo}`)}
            </Titolo>
            <span className="leader max-sm:hidden" aria-hidden />
            <span className="text-base max-sm:w-full">
              <bdi>{nome(riferimentoLettura(lettura))}</bdi>
            </span>
          </span>
          <ChevronDown
            className="text-accent h-5 w-5 shrink-0 transition-transform duration-200 group-open/lettura:rotate-180 motion-reduce:transition-none"
            aria-hidden
          />
        </summary>
        <div className="mx-auto max-w-[calc(var(--letture-corpo,1.25rem)*30)] rtl:max-w-[calc(var(--letture-corpo,1.25rem)*36)] pt-2 pb-4">
          <TestoFormula formula={prima} />
          {lettura.salmo && <TestoSalmo salmo={lettura.salmo} />}
          {lettura.brano && <TestoBrano brano={lettura.brano} capolettera={lunga} />}
          {lettura.soloRif && (
            <p className="text-muted text-base">{t("verifica.soloRif")}</p>
          )}
          {dopo && <TestoFormula formula={dopo} dopo />}
          <NoteLettura lettura={lettura} />
          <Verifica lettura={lettura} />
        </div>
      </details>
    </article>
  );
}
