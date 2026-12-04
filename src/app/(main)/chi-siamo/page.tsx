import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { BookOpen } from "lucide-react";
import { CopticCross, RuleCross } from "@/components/ornament/Ornament";
import SectionHeading from "@/components/ornament/SectionHeading";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("chiSiamo", "titolo", "intro", "/chi-siamo");
}

type Copy = {
  title: string;
  intro: string;
  missionTitle: string;
  mission: string;
  communityTitle: string;
  community: string;
  institutionTitle: string;
  institutionIntro: string;
  institutionItems: { title: string; body: string }[];
  milanTitle: string;
  milanItems: { title: string; body: string }[];
  notes: string;
  notesTitle: string;
};

const IT_COPY: Copy = {
  title: "Chi siamo",
  intro:
    "La Chiesa Copta Ortodossa di San Marco a Milano appartiene alla Chiesa Copta Ortodossa di Alessandria, una Chiesa apostolica fondata dalla predicazione di San Marco Evangelista in Egitto. La nostra comunità vive la tradizione liturgica, sacramentale e pastorale della Chiesa madre, custodendo la fede ortodossa e servendo i fedeli copti in Lombardia.",
  missionTitle: "La nostra missione",
  mission:
    "Accompagnare la comunità nella preghiera, nei sacramenti, nella formazione e nella vita familiare, offrendo un luogo stabile di culto, ascolto e crescita spirituale per bambini, giovani e adulti.",
  communityTitle: "La nostra comunità",
  community:
    "La chiesa riunisce famiglie, giovani, diaconi e servitori che partecipano alla Divina Liturgia, alla catechesi, ai momenti di fraternità e alle opere di carità in comunione con la diocesi copta ortodossa di Milano.",
  institutionTitle: "Riferimenti ufficiali",
  notesTitle: "Fonti",
  institutionIntro:
    "Le informazioni di questa pagina sono state riallineate ai riferimenti ufficiali della Chiesa Copta Ortodossa e della Diocesi Copta Ortodossa di Milano.",
  institutionItems: [
    {
      title: "La Chiesa Copta Ortodossa",
      body:
        "La Chiesa Copta Ortodossa di Alessandria riconosce San Marco Evangelista come fondatore del trono apostolico di Alessandria e custodisce una continuità ininterrotta di fede, liturgia e vita monastica.",
    },
    {
      title: "Il Papa della Chiesa",
      body:
        "Sua Santità Papa Tawadros II è l'attuale Papa di Alessandria e Patriarca della Sede di San Marco. Sul sito ufficiale della Chiesa Copta Ortodossa è indicato come riferimento del ministero pastorale e della guida della Chiesa nel mondo.",
    },
    {
      title: "Tradizione spirituale",
      body:
        "La tradizione copta mette al centro la Divina Liturgia, la vita sacramentale, il monachesimo, la testimonianza dei martiri e la custodia della fede ortodossa ricevuta dai padri.",
    },
  ],
  milanTitle: "Diocesi di Milano",
  milanItems: [
    {
      title: "Diocesi ufficiale",
      body:
        "Il sito ufficiale `copticorthodox.church` indica la Diocesi di Milano, Italia, come diocesi estera della Chiesa Copta Ortodossa, istituita nel 1986.",
    },
    {
      title: "Vescovo della diocesi",
      body:
        "Le fonti ufficiali della Diocesi Copta Ortodossa di Milano indicano S.E. Anba Antonio come Vescovo della Diocesi Copta Ortodossa di Milano; il sito ufficiale della Chiesa lo presenta come 'Bishop Antonio' per la Diocesi di Milano, Italia.",
    },
    {
      title: "Continuità pastorale",
      body:
        "La diocesi prosegue la missione pastorale già servita da Anba Kirollos e coordina le chiese e le attività pastorali copte del territorio affidato.",
    },
  ],
  notes:
    "Contenuti istituzionali aggiornati in base alle pagine ufficiali `copticorthodox.church` e `diocesicoptamilano.com` disponibili al 27 giugno 2026.",
};

const AR_COPY: Copy = {
  title: "من نحن",
  intro:
    "كنيسة القديس مرقس القبطية الأرثوذكسية في ميلانو تنتمي إلى الكنيسة القبطية الأرثوذكسية بالإسكندرية، وهي كنيسة رسولية تأسست بكرازة القديس مرقس الإنجيلي في مصر. تعيش جماعتنا في لومبارديا التقليد الليتورجي والأسراري والرعوي للكنيسة الأم وتحفظ الإيمان الأرثوذكسي في حياة الصلاة والخدمة.",
  missionTitle: "رسالتنا",
  mission:
    "مرافقة المؤمنين في الصلاة والأسرار والتنشئة الكنسية والحياة العائلية، وتوفير بيت ثابت للعبادة والإصغاء والنمو الروحي للأطفال والشباب والكبار.",
  communityTitle: "جماعتنا",
  community:
    "تضم الرعية عائلات وشباباً وشمامسة وخداماً يشاركون في القداس الإلهي والتعليم الكنسي وأعمال المحبة في شركة كاملة مع إيبارشية ميلانو القبطية الأرثوذكسية.",
  institutionTitle: "المراجع الرسمية",
  notesTitle: "المصادر",
  institutionIntro:
    "تمت إعادة ضبط هذه الصفحة اعتماداً على المعلومات الرسمية المنشورة من الكنيسة القبطية الأرثوذكسية ومن إيبارشية ميلانو القبطية الأرثوذكسية.",
  institutionItems: [
    {
      title: "الكنيسة القبطية الأرثوذكسية",
      body:
        "تعترف الكنيسة القبطية الأرثوذكسية بالإسكندرية بالقديس مرقس الإنجيلي مؤسساً للكرسي الرسولي المرقسي وتحفظ استمرارية الإيمان والليتورجيا والحياة الرهبانية عبر القرون.",
    },
    {
      title: "بابا الكنيسة",
      body:
        "قداسة البابا تواضروس الثاني هو البابا الحالي للإسكندرية وبطريرك الكرازة المرقسية، ويقدمه الموقع الرسمي للكنيسة القبطية الأرثوذكسية مرجعاً للقيادة والرعاية الكنسية في العالم.",
    },
    {
      title: "التراث الروحي",
      body:
        "يقوم التراث القبطي على القداس الإلهي والحياة الأسرارية والرهبنة وشهادة الشهداء وحفظ الإيمان الأرثوذكسي الذي تسلمناه من الآباء.",
    },
  ],
  milanTitle: "إيبارشية ميلانو",
  milanItems: [
    {
      title: "الإيبارشية الرسمية",
      body:
        "يذكر الموقع الرسمي `copticorthodox.church` إيبارشية ميلانو بإيطاليا ضمن الإيبارشيات الخارجية للكنيسة القبطية الأرثوذكسية، مع تاريخ تأسيس يعود إلى سنة 1986.",
    },
    {
      title: "أسقف الإيبارشية",
      body:
        "تشير المصادر الرسمية لإيبارشية ميلانو القبطية الأرثوذكسية إلى نيافة الأنبا أنطونيو كأسقف الإيبارشية، بينما يقدمه الموقع الرسمي للكنيسة باسم 'Bishop Antonio' لإيبارشية ميلانو في إيطاليا.",
    },
    {
      title: "الاستمرارية الرعوية",
      body:
        "تواصل الإيبارشية الخدمة الرعوية التي ازدهرت سابقاً مع الأنبا كيرلس وتنسق الكنائس والأنشطة الروحية والخدمية في الإقليم الموكول إليها.",
    },
  ],
  notes:
    "تم تحديث المعلومات المؤسسية بالرجوع إلى الصفحات الرسمية `copticorthodox.church` و `diocesicoptamilano.com` المتاحة بتاريخ 27 يونيو 2026.",
};

export default async function ChiSiamoPage() {
  const locale = await getLocale();
  const copy = locale === "ar" ? AR_COPY : IT_COPY;

  const pillars = [
    { title: copy.missionTitle, body: copy.mission },
    { title: copy.communityTitle, body: copy.community },
  ];

  const institutionLists = [
    { title: copy.institutionTitle, items: copy.institutionItems },
    { title: copy.milanTitle, items: copy.milanItems },
  ];

  return (
    <article className="mx-auto max-w-5xl space-y-14">
      {/* Apertura del capitolo: titolo e testo con il capolettera rosso */}
      <div className="max-w-3xl">
        <SectionHeading as="h1" title={copy.title} />
        <p className="initial font-text mt-6 max-w-[50ch] rtl:max-w-[62ch] text-pretty text-[1.125rem] leading-[1.75] text-foreground/90 sm:text-[1.1875rem]">
          {copy.intro}
        </p>
      </div>

      <div className="grid gap-x-12 gap-y-8 border-y border-foreground/15 py-8 md:grid-cols-2">
        {pillars.map((pillar) => (
          <section key={pillar.title}>
            <h2 className="flex items-center gap-2.5 font-display text-[1.375rem] font-medium text-foreground">
              <CopticCross className="h-4 w-4 shrink-0 text-accent" />
              {pillar.title}
            </h2>
            <p className="font-text mt-3 text-[1.0625rem] leading-[1.7] text-foreground/80">{pillar.body}</p>
          </section>
        ))}
      </div>

      <section className="space-y-8">
        <SectionHeading
          title={copy.institutionTitle}
          description={copy.institutionIntro}
        />

        <div className="grid gap-x-12 gap-y-10 xl:grid-cols-2">
          {institutionLists.map((section) => (
            <section key={section.title}>
              <h3 className="rubric text-base">{section.title}</h3>
              <dl className="mt-3 divide-y divide-foreground/10 border-y border-foreground/10">
                {section.items.map((item) => (
                  <div key={item.title} className="py-4">
                    <dt className="font-display text-lg text-foreground">{item.title}</dt>
                    <dd className="font-text mt-1 text-pretty text-[1rem] leading-[1.7] text-foreground/75">{item.body}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </section>

      <RuleCross className="text-foreground/15" />

      <aside className="flex items-start gap-3 text-foreground/70">
        <BookOpen className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
        <div>
          <h2 className="font-display text-lg text-foreground">{copy.notesTitle}</h2>
          <p className="mt-0.5 text-[0.9375rem] leading-relaxed">{copy.notes}</p>
        </div>
      </aside>
    </article>
  );
}

