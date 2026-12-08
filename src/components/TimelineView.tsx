"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { parseMaRange, sceneThumbSrc, skeletonThumbSrc, species, thumbSrc } from "@/lib/catalog";

type EpochBand = {
  id: string;
  eon: "元古宙" | "古生代" | "中生代" | "新生代";
  era: string;
  label: string;
  rangeText: string;
  minMa: number;
  maxMa: number;
};

type ExtinctionEvent = {
  id: string;
  afterBandId: string;
  rankLabel: string;
  title: string;
  ageText: string;
  lossRate: string;
  cause: string;
  survivors: string;
};

const BANDS: EpochBand[] = [
  { id: "ediacaran", eon: "元古宙", era: "埃迪卡拉纪", label: "埃迪卡拉纪", rangeText: "635–539 Ma", minMa: 539, maxMa: 640 },
  { id: "cambrian", eon: "古生代", era: "寒武纪", label: "寒武纪", rangeText: "539–485 Ma", minMa: 485, maxMa: 545 },
  { id: "ordovician", eon: "古生代", era: "奥陶纪", label: "奥陶纪", rangeText: "485–444 Ma", minMa: 444, maxMa: 485 },
  { id: "silurian", eon: "古生代", era: "志留纪", label: "志留纪", rangeText: "444–419 Ma", minMa: 419, maxMa: 444 },
  { id: "devonian", eon: "古生代", era: "泥盆纪", label: "泥盆纪", rangeText: "419–359 Ma", minMa: 358, maxMa: 420 },
  { id: "carboniferous", eon: "古生代", era: "石炭纪", label: "石炭纪", rangeText: "359–299 Ma", minMa: 299, maxMa: 359 },
  { id: "permian", eon: "古生代", era: "二叠纪", label: "二叠纪", rangeText: "299–252 Ma", minMa: 252, maxMa: 299 },
  { id: "late-triassic", eon: "中生代", era: "三叠纪", label: "三叠纪", rangeText: "252–201 Ma", minMa: 201, maxMa: 252 },
  { id: "early-jurassic", eon: "中生代", era: "侏罗纪", label: "早侏罗世", rangeText: "201–174 Ma", minMa: 174, maxMa: 201 },
  { id: "mid-jurassic", eon: "中生代", era: "侏罗纪", label: "中侏罗世", rangeText: "174–163 Ma", minMa: 163, maxMa: 174 },
  { id: "late-jurassic", eon: "中生代", era: "侏罗纪", label: "晚侏罗世", rangeText: "163–145 Ma", minMa: 138, maxMa: 163 },
  { id: "early-cretaceous", eon: "中生代", era: "白垩纪", label: "早白垩世", rangeText: "145–100 Ma", minMa: 100, maxMa: 146 },
  { id: "late-cretaceous", eon: "中生代", era: "白垩纪", label: "晚白垩世", rangeText: "100–66 Ma", minMa: 65, maxMa: 100 },
  { id: "paleogene", eon: "新生代", era: "古近纪", label: "古近纪", rangeText: "66–23 Ma", minMa: 23, maxMa: 66 },
  { id: "neogene", eon: "新生代", era: "新近纪", label: "新近纪", rangeText: "23–2.6 Ma", minMa: 2.6, maxMa: 23.5 },
  { id: "quaternary", eon: "新生代", era: "第四纪", label: "第四纪", rangeText: "2.6 Ma–今", minMa: 0, maxMa: 2.6 },
];

const BIG_FIVE_EXTINCTIONS: Record<string, ExtinctionEvent> = {
  ordovician: {
    id: "ext-ordovician",
    afterBandId: "ordovician",
    rankLabel: "第一次大灭绝",
    title: "奥陶纪末生物大灭绝",
    ageText: "约 444 Ma",
    lossRate: "约 85% 海洋物种灭绝",
    cause: "冈瓦纳大陆南移引发大规模冰川期与海平面骤降，随后气候回暖又造成浅海缺氧。",
    survivors: "早期有颌鱼类与部分头足类、三叶虫幸存，在志留纪开启有颌脊椎动物崛起。",
  },
  devonian: {
    id: "ext-devonian",
    afterBandId: "devonian",
    rankLabel: "第二次大灭绝",
    title: "晚泥盆世生物大灭绝",
    ageText: "约 372–359 Ma",
    lossRate: "约 75% 物种灭绝",
    cause: "陆生森林扩张加速风化消耗二氧化碳，引发海洋富营养化缺氧与多期降温事件。",
    survivors: "邓氏鱼等盾皮鱼全军覆没；肉鳍鱼后裔（早期四足类）与软骨鱼类成功度过危机。",
  },
  permian: {
    id: "ext-permian",
    afterBandId: "permian",
    rankLabel: "第三次大灭绝 · 最惨烈",
    title: "二叠纪—三叠纪大灭绝（P-Tr）",
    ageText: "约 252 Ma",
    lossRate: "约 96% 海洋物种、70% 陆生脊椎动物灭绝",
    cause: "西伯利亚暗色岩超级火山持续喷发引发极端温室升温、海洋酸化与大洋硫化氢缺氧。",
    survivors: "三叶虫与板足鲎彻底谢幕；水龙兽等少数兽孔类与主龙类幸存，为三叠纪恐龙时代腾出生态位。",
  },
  "late-triassic": {
    id: "ext-triassic",
    afterBandId: "late-triassic",
    rankLabel: "第四次大灭绝",
    title: "三叠纪末生物大灭绝（Tr-J）",
    ageText: "约 201 Ma",
    lossRate: "约 80% 物种灭绝",
    cause: "盘古大陆裂解引发中大西洋岩浆省巨量火山喷发，导致剧烈气候震荡与海洋酸化。",
    survivors: "多数大型伪鳄类竞争者消失，恐龙借机在侏罗纪全面接管陆地生态主导权。",
  },
  "late-cretaceous": {
    id: "ext-kpg",
    afterBandId: "late-cretaceous",
    rankLabel: "第五次大灭绝 · K-Pg",
    title: "白垩纪—古近纪大灭绝",
    ageText: "约 66 Ma",
    lossRate: "约 75% 物种灭绝",
    cause: "希克苏鲁伯小行星撞击尤卡坦半岛叠加德干暗色岩火山喷发，尘埃遮天导致全球光合作用崩溃。",
    survivors: "非鸟恐龙、翼龙、沧龙与菊石全灭；鸟类（恐龙直系后裔）、鳄类与哺乳动物迎来新生代大辐射。",
  },
};

export function TimelineView() {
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
      <p className="kicker">图鉴 · 时间轴 · 含五次生物大灭绝</p>
      <h1>地球生命地质时间轴</h1>
      <p className="deck">
        跨越元古宙埃迪卡拉纪及显生宙古生代、中生代与新生代全部 13 个地质纪，按百万年前（Ma）年代排列，共 {species.length} 种古生物，并标注显生宙五次大灭绝分界红线。
      </p>

      <div className="tl-controls">
        <div className="facet-options" role="group" aria-label="按代筛选时间轴">
          {["", "元古宙", "古生代", "中生代", "新生代"].map((eon) => (
            <button
              key={eon || "all"}
              type="button"
              className="chip"
              aria-current={activeEon === eon ? "true" : undefined}
              onClick={() => setActiveEon(eon)}
            >
              {eon || "全部时代"}
            </button>
          ))}
        </div>
        <div className="view-switch" role="group" aria-label="切换卡片图版">
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "scene"}
            onClick={() => setCardMedia("scene")}
          >
            生态图
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "plate"}
            onClick={() => setCardMedia("plate")}
          >
            侧视图
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={cardMedia === "skeleton"}
            onClick={() => setCardMedia("skeleton")}
          >
            骨骼图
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
                  <h2>{band.label}</h2>
                  <span className="tl-range">{band.rangeText}</span>
                  <span className="tl-count">{items.length} 种</span>
                </div>
                <ul className="tl-list">
                  {items.map(({ item, ma }) => (
                    <li key={item.id}>
                      <Link className="tl-card" href={`/species/${item.id}`}>
                        <div className="tl-thumb" aria-hidden="true">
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
                        </div>
                        <div className="tl-copy">
                          <span className="tl-ma">
                            {ma.start === ma.end ? `约 ${ma.start} Ma` : `${ma.start}–${ma.end} Ma`}
                          </span>
                          <span className="tl-zh">{item.nameZh}</span>
                          <span className="tl-meta">
                            {item.diet} · {item.distribution}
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
                    <span className="ext-badge">{ext.rankLabel}</span>
                    <strong className="ext-title">{ext.title}</strong>
                    <span className="ext-age">{ext.ageText}</span>
                    <span className="ext-loss">{ext.lossRate}</span>
                    <span className="ext-arrow" aria-hidden="true">
                      {extOpen ? "收起 ▴" : "详情 ▾"}
                    </span>
                  </button>
                  {extOpen ? (
                    <div className="ext-detail">
                      <p>
                        <strong>成因：</strong>
                        {ext.cause}
                      </p>
                      <p>
                        <strong>演化转折与幸存者：</strong>
                        {ext.survivors}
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
