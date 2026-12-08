import { formatLengthLabel, parseLengthMeters } from "@/lib/catalog";

const HUMAN_METERS = 1.75;

export function SizeScaleBar({ name, sizeText }: { name: string; sizeText: string }) {
  const meters = parseLengthMeters(sizeText);
  if (meters === null) return null;

  const maxSpan = Math.max(meters, HUMAN_METERS, 2);
  const dinoPct = Math.max(4, Math.min(100, (meters / maxSpan) * 100));
  const humanPct = Math.max(4, Math.min(100, (HUMAN_METERS / maxSpan) * 100));
  const label = formatLengthLabel(meters);

  return (
    <div className="scale-box" aria-label={`${name}体长与成年人参考对比`}>
      <div className="scale-head">
        <span className="scale-label">体长比例参考</span>
        <span className="scale-note">按条目所记约 {label} 对比 1.75 米成年人</span>
      </div>
      <div className="scale-rows">
        <div className="scale-row">
          <span className="scale-name">{name}</span>
          <div className="scale-track">
            <div className="scale-fill scale-fill-dino" style={{ width: `${dinoPct}%` }} />
          </div>
          <span className="scale-val">{label}</span>
        </div>
        <div className="scale-row">
          <span className="scale-name">成年人</span>
          <div className="scale-track">
            <div className="scale-fill scale-fill-human" style={{ width: `${humanPct}%` }} />
          </div>
          <span className="scale-val">1.75 m</span>
        </div>
      </div>
    </div>
  );
}
