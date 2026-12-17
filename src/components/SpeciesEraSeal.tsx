import type { CSSProperties } from "react";
import { getEraSeal } from "@/lib/eraSeal";

export function SpeciesEraSeal({ era, catalogNo }: { era: string; catalogNo: string }) {
  const seal = getEraSeal(era);
  const chars = Array.from(seal.short);
  const subChars = Array.from(seal.sub);

  return (
    <div
      className="era-seal"
      style={
        {
          "--seal-color": seal.color,
          "--seal-color-dark": seal.darkColor,
        } as CSSProperties
      }
      title={`${era} · 馆藏编号 No.${catalogNo}`}
      aria-label={`${era}博物印章`}
    >
      <span className="era-seal-inner">
        <span className="era-seal-col" aria-hidden="true">
          <span>{subChars[0]}</span>
          <span>{subChars[1]}</span>
        </span>
        <span className="era-seal-col" aria-hidden="true">
          <span>{chars[0]}</span>
          <span>{chars[1]}</span>
        </span>
      </span>
    </div>
  );
}
