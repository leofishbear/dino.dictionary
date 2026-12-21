"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { parseMaRange, sceneThumbSrc, skeletonThumbSrc, species, thumbSrc } from "@/lib/catalog";
import {
  displayDiet,
  displayDistribution,
  displayName,
  useLang,
} from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";

type EpochBand = {
  id: string;
  eon: "元古宙" | "古生代" | "中生代" | "新生代";
  era: string;
  labelZh: string;
  labelEn: string;
  rangeTextZh: string;
  rangeTextEn: string;
  minMa: number;
  maxMa: number;
};

type ExtinctionEvent = {
  id: string;
  afterBandId: string;
  rankLabelZh: string;
  rankLabelEn: string;
  titleZh: string;
  titleEn: string;
  ageTextZh: string;
  ageTextEn: string;
  lossRateZh: string;
  lossRateEn: string;
  causeZh: string;
  causeEn: string;
  survivorsZh: string;
  survivorsEn: string;
};

const EON_EN: Record<string, string> = {
  "": "All Eons & Eras",
  元古宙: "Proterozoic",
  古生代: "Paleozoic",
  中生代: "Mesozoic",
  新生代: "Cenozoic",
};

const BANDS: EpochBand[] = [
  { id: "ediacaran", eon: "元古宙", era: "埃迪卡拉纪", labelZh: "埃迪卡拉纪", labelEn: "Ediacaran", rangeTextZh: "635–539 Ma", rangeTextEn: "635–539 Ma", minMa: 539, maxMa: 640 },
  { id: "cambrian", eon: "古生代", era: "寒武纪", labelZh: "寒武纪", labelEn: "Cambrian", rangeTextZh: "539–485 Ma", rangeTextEn: "539–485 Ma", minMa: 485, maxMa: 545 },
  { id: "ordovician", eon: "古生代", era: "奥陶纪", labelZh: "奥陶纪", labelEn: "Ordovician", rangeTextZh: "485–444 Ma", rangeTextEn: "485–444 Ma", minMa: 444, maxMa: 485 },
  { id: "silurian", eon: "古生代", era: "志留纪", labelZh: "志留纪", labelEn: "Silurian", rangeTextZh: "444–419 Ma", rangeTextEn: "444–419 Ma", minMa: 419, maxMa: 444 },
  { id: "devonian", eon: "古生代", era: "泥盆纪", labelZh: "泥盆纪", labelEn: "Devonian", rangeTextZh: "419–359 Ma", rangeTextEn: "419–359 Ma", minMa: 358, maxMa: 420 },
  { id: "carboniferous", eon: "古生代", era: "石炭纪", labelZh: "石炭纪", labelEn: "Carboniferous", rangeTextZh: "359–299 Ma", rangeTextEn: "359–299 Ma", minMa: 299, maxMa: 359 },
  { id: "permian", eon: "古生代", era: "二叠纪", labelZh: "二叠纪", labelEn: "Permian", rangeTextZh: "299–252 Ma", rangeTextEn: "299–252 Ma", minMa: 252, maxMa: 299 },
  { id: "late-triassic", eon: "中生代", era: "三叠纪", labelZh: "三叠纪", labelEn: "Triassic", rangeTextZh: "252–201 Ma", rangeTextEn: "252–201 Ma", minMa: 201, maxMa: 252 },
  { id: "early-jurassic", eon: "中生代", era: "侏罗纪", labelZh: "早侏罗世", labelEn: "Early Jurassic", rangeTextZh: "201–174 Ma", rangeTextEn: "201–174 Ma", minMa: 174, maxMa: 201 },
  { id: "mid-jurassic", eon: "中生代", era: "侏罗纪", labelZh: "中侏罗世", labelEn: "Middle Jurassic", rangeTextZh: "174–163 Ma", rangeTextEn: "174–163 Ma", minMa: 163, maxMa: 174 },
  { id: "late-jurassic", eon: "中生代", era: "侏罗纪", labelZh: "晚侏罗世", labelEn: "Late Jurassic", rangeTextZh: "163–145 Ma", rangeTextEn: "163–145 Ma", minMa: 138, maxMa: 163 },
  { id: "early-cretaceous", eon: "中生代", era: "白垩纪", labelZh: "早白垩世", labelEn: "Early Cretaceous", rangeTextZh: "145–100 Ma", rangeTextEn: "145–100 Ma", minMa: 100, maxMa: 146 },
  { id: "late-cretaceous", eon: "中生代", era: "白垩纪", labelZh: "晚白垩世", labelEn: "Late Cretaceous", rangeTextZh: "100–66 Ma", rangeTextEn: "100–66 Ma", minMa: 65, maxMa: 100 },
  { id: "paleogene", eon: "新生代", era: "古近纪", labelZh: "古近纪", labelEn: "Paleogene", rangeTextZh: "66–23 Ma", rangeTextEn: "66–23 Ma", minMa: 23, maxMa: 66 },
  { id: "neogene", eon: "新生代", era: "新近纪", labelZh: "新近纪", labelEn: "Neogene", rangeTextZh: "23–2.6 Ma", rangeTextEn: "23–2.6 Ma", minMa: 2.6, maxMa: 23.5 },
  { id: "quaternary", eon: "新生代", era: "第四纪", labelZh: "第四纪", labelEn: "Quaternary", rangeTextZh: "2.6 Ma–今", rangeTextEn: "2.6 Ma–Present", minMa: 0, maxMa: 2.6 },
];

const BIG_FIVE_EXTINCTIONS: Record<string, ExtinctionEvent> = {
  ordovician: {
    id: "ext-ordovician",
    afterBandId: "ordovician",
    rankLabelZh: "第一次大灭绝",
    rankLabelEn: "1st Mass Extinction",
    titleZh: "奥陶纪末生物大灭绝",
    titleEn: "End-Ordovician Extinction",
    ageTextZh: "约 444 Ma",
    ageTextEn: "~444 Ma",
    lossRateZh: "约 85% 海洋物种灭绝",
    lossRateEn: "~85% of marine species lost",
    causeZh: "冈瓦纳大陆南移引发大规模冰川期与海平面骤降，随后气候回暖又造成浅海缺氧。",
    causeEn: "Gondwana's drift over the South Pole triggered severe glaciation and falling sea levels, followed by rapid warming and marine anoxia.",
    survivorsZh: "早期有颌鱼类与部分头足类、三叶虫幸存，在志留纪开启有颌脊椎动物崛起。",
    survivorsEn: "Early jawed fishes, some cephalopods, and trilobites survived, paving the way for jawed vertebrates in the Silurian.",
  },
  devonian: {
    id: "ext-devonian",
    afterBandId: "devonian",
    rankLabelZh: "第二次大灭绝",
    rankLabelEn: "2nd Mass Extinction",
    titleZh: "晚泥盆世生物大灭绝",
    titleEn: "Late Devonian Extinction",
    ageTextZh: "约 372–359 Ma",
    ageTextEn: "~372–359 Ma",
    lossRateZh: "约 75% 物种灭绝",
    lossRateEn: "~75% of species lost",
    causeZh: "陆生森林扩张加速风化消耗二氧化碳，引发海洋富营养化缺氧与多期降温事件。",
    causeEn: "Expansion of terrestrial forests drew down atmospheric CO₂, driving nutrient runoff, marine anoxia, and repeated cooling pulses.",
    survivorsZh: "邓氏鱼等盾皮鱼全军覆没；肉鳍鱼后裔（早期四足类）与软骨鱼类成功度过危机。",
    survivorsEn: "Placoderms like Dunkleosteus vanished; lobe-finned descendants (early tetrapods) and cartilaginous fishes endured.",
  },
  permian: {
    id: "ext-permian",
    afterBandId: "permian",
    rankLabelZh: "第三次大灭绝 · 最惨烈",
    rankLabelEn: "3rd Mass Extinction · The Great Dying",
    titleZh: "二叠纪—三叠纪大灭绝（P-Tr）",
    titleEn: "Permian–Triassic Extinction (P–Tr)",
    ageTextZh: "约 252 Ma",
    ageTextEn: "~252 Ma",
    lossRateZh: "约 96% 海洋物种、70% 陆生脊椎动物灭绝",
    lossRateEn: "~96% marine & ~70% terrestrial vertebrates lost",
    causeZh: "西伯利亚暗色岩超级火山持续喷发引发极端温室升温、海洋酸化与大洋硫化氢缺氧。",
    causeEn: "Massive Siberian Traps volcanism triggered extreme greenhouse warming, ocean acidification, and widespread sulfidic anoxia.",
    survivorsZh: "三叶虫与板足鲎彻底谢幕；水龙兽等少数兽孔类与主龙类幸存，为三叠纪恐龙时代腾出生态位。",
    survivorsEn: "Trilobites and eurypterids went extinct; hardy therapsids like Lystrosaurus and archosaurs survived, opening the Mesozoic.",
  },
  "late-triassic": {
    id: "ext-triassic",
    afterBandId: "late-triassic",
    rankLabelZh: "第四次大灭绝",
    rankLabelEn: "4th Mass Extinction",
    titleZh: "三叠纪末生物大灭绝（Tr-J）",
    titleEn: "End-Triassic Extinction (Tr–J)",
    ageTextZh: "约 201 Ma",
    ageTextEn: "~201 Ma",
    lossRateZh: "约 80% 物种灭绝",
    lossRateEn: "~80% of species lost",
    causeZh: "盘古大陆裂解引发中大西洋岩浆省巨量火山喷发，导致剧烈气候震荡与海洋酸化。",
    causeEn: "Central Atlantic Magmatic Province eruptions during Pangaea's breakup caused sharp climate swings and ocean acidification.",
    survivorsZh: "多数大型伪鳄类竞争者消失，恐龙借机在侏罗纪全面接管陆地生态主导权。",
    survivorsEn: "Most large pseudosuchian rivals disappeared, enabling dinosaurs to dominate terrestrial ecosystems throughout the Jurassic.",
  },
  "late-cretaceous": {
    id: "ext-kpg",
    afterBandId: "late-cretaceous",
    rankLabelZh: "第五次大灭绝 · K-Pg",
    rankLabelEn: "5th Mass Extinction · K–Pg",
    titleZh: "白垩纪—古近纪大灭绝",
    titleEn: "Cretaceous–Paleogene Extinction",
    ageTextZh: "约 66 Ma",
    ageTextEn: "~66 Ma",
    lossRateZh: "约 75% 物种灭绝",
    lossRateEn: "~75% of species lost",
    causeZh: "希克苏鲁伯小行星撞击尤卡坦半岛叠加德干暗色岩火山喷发，尘埃遮天导致全球光合作用崩溃。",
    causeEn: "The Chicxulub asteroid impact combined with Deccan Traps volcanism plunged Earth into an impact winter, collapsing photosynthesis.",
    survivorsZh: "非鸟恐龙、翼龙、沧龙与菊石全灭；鸟类（恐龙直系后裔）、鳄类与哺乳动物迎来新生代大辐射。",
    survivorsEn: "Non-avian dinosaurs, pterosaurs, mosasaurs, and ammonites perished; birds, crocodylians, and mammals radiated in the Cenozoic.",
  },
};

export function TimelineView() {
  const { lang, isEn } = useLang();
  const [activeEon, setActiveEon] = useState<string>("");
  const [cardMedia, setCardMedia] = useState<"scene" | "plate" | "skeleton">("scene");
  const [openExtId, setOpenExtId] = useState<string | null>("ext-kpg");

  const banded = useMemo(() => {
    const withMa = species.map((item) => ({
      item,
      ma: parseMaRange(item.eraDetail),
    }));

    return BANDS.filter((b) => !activeEon || b.eon === activeEon)
      .map((band) => {
        const items = withMa
          .filter(({ item, ma }) => {
            if (item.era !== band.era) return false;
            if (band.era === "侏罗纪" || band.era === "白垩纪") {
              return ma.mid >= band.minMa && ma.mid < band.maxMa;
            }
            return true;
          })
          .sort((a, b) => b.ma.mid - a.ma.mid);
        return { band, items };
      })
      .filter(({ items }) => items.length > 0);
  }, [activeEon]);

  return (
    <article>
      <p className="kicker">
        {isEn
          ? "ATLAS · GEOLOGIC TIMELINE · BIG FIVE EXTINCTIONS"
          : "图鉴 · 时间轴 · 含五次生物大灭绝"}
      </p>
      <h1>{isEn ? "Geologic Timeline of Life" : "地球生命地质时间轴"}</h1>
      <p className="deck">
        {isEn
          ? `Spanning all 13 geological periods from the Ediacaran to the Quaternary, ordered in millions of years ago (Ma) across ${species.length} species, marked with the Big Five mass extinction boundaries.`
          : `跨越元古宙埃迪卡拉纪及显生宙古生代、中生代与新生代全部 13 个地质纪，按百万年前（Ma）年代排列，共 ${species.length} 种古生物，并标注显生宙五次大灭绝分界红线。`}
      </p>

      <div className="tl-controls">
        <div className="facet-options" role="group" aria-label={isEn ? "Filter by era" : "按代筛选时间轴"}>
          {["", "元古宙", "古生代", "中生代", "新生代"].map((eon) => (
            <button
              key={eon || "all"}
              type="button"
              className="chip"
              aria-current={activeEon === eon ? "true" : undefined}
              onClick={() => setActiveEon(eon)}
            >
              {isEn ? EON_EN[eon] : eon || "全部时代"}
            </button>
          ))}
        </div>
        <div className="view-switch" role="group" aria-label={isEn ? "Card artwork mode" : "切换卡片图版"}>
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "scene"}
            onClick={() => setCardMedia("scene")}
          >
            {isEn ? "Scene" : "生态图"}
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "plate"}
            onClick={() => setCardMedia("plate")}
          >
            {isEn ? "Plate" : "侧视图"}
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "skeleton"}
            onClick={() => setCardMedia("skeleton")}
          >
            {isEn ? "Skeleton" : "骨骼图"}
          </button>
        </div>
      </div>

      <div className="timeline-stack">
        {banded.map(({ band, items }) => {
          const ext = BIG_FIVE_EXTINCTIONS[band.id];
          const extOpen = ext ? openExtId === ext.id : false;
          return (
            <Fragment key={band.id}>
              <section className="tl-band" data-era={band.era}>
                <div className="tl-head">
                  <span className="tl-dot" aria-hidden="true" />
                  <h2>{isEn ? band.labelEn : band.labelZh}</h2>
                  <span className="tl-range">{isEn ? band.rangeTextEn : band.rangeTextZh}</span>
                  <span className="tl-count">
                    {isEn ? `${items.length} species` : `${items.length} 种`}
                  </span>
                </div>
                <ul className="tl-list">
                  {items.map(({ item, ma }) => (
                    <li key={item.id}>
                      <Link className="tl-card" href={`/species/${item.id}`}>
                        <div className="tl-thumb" aria-hidden="true">
                          {hasGeneratedPlate(item.id) ? (
                            <img
                              src={
                                cardMedia === "scene"
                                  ? sceneThumbSrc(item.id)
                                  : cardMedia === "skeleton"
                                    ? skeletonThumbSrc(item.id)
                                    : thumbSrc(item.id)
                              }
                              alt=""
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <SpecimenPlaceholder variant="compact" nameZh={displayName(item, lang)} />
                          )}
                        </div>
                        <div className="tl-copy">
                          <span className="tl-ma">
                            {ma.start === ma.end
                              ? isEn
                                ? `~${ma.start} Ma`
                                : `约 ${ma.start} Ma`
                              : `${ma.start}–${ma.end} Ma`}
                          </span>
                          <span className="tl-zh">{displayName(item, lang)}</span>
                          <span className="tl-meta">
                            {displayDiet(item.diet, lang)} · {displayDistribution(item, lang)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              {ext ? (
                <div className={`ext-divider ${extOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="ext-trigger"
                    aria-expanded={extOpen}
                    onClick={() => setOpenExtId(extOpen ? null : ext.id)}
                  >
                    <span className="ext-badge">{isEn ? ext.rankLabelEn : ext.rankLabelZh}</span>
                    <strong className="ext-title">{isEn ? ext.titleEn : ext.titleZh}</strong>
                    <span className="ext-age">{isEn ? ext.ageTextEn : ext.ageTextZh}</span>
                    <span className="ext-loss">{isEn ? ext.lossRateEn : ext.lossRateZh}</span>
                    <span className="ext-arrow" aria-hidden="true">
                      {extOpen ? (isEn ? "Hide ▴" : "收起 ▴") : isEn ? "Details ▾" : "详情 ▾"}
                    </span>
                  </button>
                  {extOpen ? (
                    <div className="ext-detail">
                      <p>
                        <strong>{isEn ? "Causes: " : "成因："}</strong>
                        {isEn ? ext.causeEn : ext.causeZh}
                      </p>
                      <p>
                        <strong>{isEn ? "Survivors & Turn: " : "演化转折与幸存者："}</strong>
                        {isEn ? ext.survivorsEn : ext.survivorsZh}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Fragment>
          );
        })}
      </div>
    </article>
  );
}
