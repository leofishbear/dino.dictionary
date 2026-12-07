import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesPlate } from "@/components/SpeciesPlate";
import {
  INFO_BAR_LABELS,
  aliasParts,
  catalog,
  getSpecies,
  species,
  type Species,
} from "@/lib/catalog";
import { hasPlate, plateSrc } from "@/lib/plates";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return species.map((item) => ({ id: item.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) return { title: "未找到条目" };
  return {
    title: item.nameZh,
    description: `${item.nameZh}，${item.nameSci}。${item.era}。`,
  };
}

function InfoValue({ item, field }: { item: Species; field: string }) {
  switch (field) {
    case "nameSci":
      return (
        <span lang="la" className="latin">
          {item.nameSci}
        </span>
      );
    case "era":
      return (
        <>
          <span>{item.era}</span>
          {item.eraDetail ? <span className="sub">{item.eraDetail}</span> : null}
        </>
      );
    case "size":
      return item.sizeText ? item.sizeText : null;
    case "diet":
      return (
        <>
          <span>{item.diet}</span>
          {item.dietNote ? <span className="sub">{item.dietNote}</span> : null}
        </>
      );
    case "distribution":
      return item.distribution;
    default:
      return null;
  }
}

function AliasLine({ item }: { item: Species }) {
  const { zh, other } = aliasParts(item);
  if (!zh.length && !other.length) return null;
  const chinese = [
    zh.length ? `又称${zh.join("、")}` : "",
    zh.length && other.length ? "，" : "",
  ].join("");
  return (
    <p className="aka">
      {chinese}
      {other.length ? (
        <>
          也写作 <span lang="la">{other.join("、")}</span>
        </>
      ) : null}
    </p>
  );
}

export default async function SpeciesPage({ params }: Props) {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) notFound();

  return (
    <article data-species={item.id}>
      <header>
        <h1>{item.nameZh}</h1>
        <p className="binomial" lang="la">
          {item.nameSci}
        </p>
        <AliasLine item={item} />
      </header>

      <dl className="facts">
        {catalog.page.infoBar.map((field) => (
          <div key={field} data-field={field}>
            <dt>{INFO_BAR_LABELS[field]}</dt>
            <dd>
              <InfoValue item={item} field={field} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="spread">
        <div className="copy">
          <p className="intro">{item.intro}</p>
          <section className="sources" aria-label="来源">
            <h2>来源</h2>
            <ul>
              {item.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noreferrer" target="_blank">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <SpeciesPlate id={item.id} name={item.nameZh} src={plateSrc(item.id)} known={hasPlate(item.id)} />
      </div>
    </article>
  );
}
