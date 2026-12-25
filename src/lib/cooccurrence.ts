import {
  distributionRegions,
  getSpecies,
  orderedSpecies,
  parseMaRange,
  speciesGroup,
  type Species,
} from "./catalog";
import { EXHIBITIONS } from "./exhibitions";

export type CooccurringNeighbor = {
  species: Species;
  formationZh?: string;
  formationEn?: string;
  relationZh: string;
  relationEn: string;
  sharedRegions: string[];
  score: number;
};

type FormationInfo = {
  titleZh: string;
  titleEn: string;
  ids: Set<string>;
};

const FORMATIONS: FormationInfo[] = EXHIBITIONS.map((ex) => {
  const ids = new Set<string>();
  for (const role of ex.roles) {
    for (const id of role.ids) ids.add(id);
  }
  return { titleZh: ex.titleZh, titleEn: ex.titleEn, ids };
});

function inferRelation(target: Species, neighbor: Species): { zh: string; en: string } {
  const tDiet = target.diet;
  const nDiet = neighbor.diet;
  const tGroup = speciesGroup(target.clade, target.nameZh);
  const nGroup = speciesGroup(neighbor.clade, neighbor.nameZh);

  if (tDiet.includes("肉食") && nDiet.includes("植食")) {
    return { zh: "同期植食邻居", en: "Contemporary Herbivore" };
  }
  if (tDiet.includes("植食") && nDiet.includes("肉食")) {
    return { zh: "同期掠食者", en: "Contemporary Predator" };
  }
  if (tDiet.includes("肉食") && nDiet.includes("肉食")) {
    return { zh: "同期竞争捕食者", en: "Co-occurring Predator" };
  }
  if (tGroup === nGroup && nGroup.includes("海生")) {
    return { zh: "同海域生物", en: "Co-occurring Marine" };
  }
  if (nGroup === "翼龙类" || nGroup === "早期鸟类与近鸟类") {
    return { zh: "同期空中邻居", en: "Aerial Contemporary" };
  }
  return { zh: "同时代共生物种", en: "Contemporary Fauna" };
}

/**
 * Compute up to `limit` contemporary / co-occurring ecological neighbors for a species.
 * Prioritizes shared curated fossil formations, then overlapping Ma timeframe + shared fossil regions,
 * while encouraging ecological guild diversity (e.g., predators paired with contemporary herbivores).
 */
export function cooccurringSpecies(id: string, limit = 6): CooccurringNeighbor[] {
  const target = getSpecies(id);
  if (!target) return [];

  const targetRegions = new Set(distributionRegions(target.distribution));
  const targetMa = parseMaRange(target.eraDetail);
  const targetFormations = FORMATIONS.filter((f) => f.ids.has(target.id));

  const scored: CooccurringNeighbor[] = [];

  for (const cand of orderedSpecies) {
    if (cand.id === target.id) continue;

    // Check shared curated formation first
    const sharedFormation = targetFormations.find((f) => f.ids.has(cand.id));

    // Must be in the same geological era OR share a curated formation
    if (!sharedFormation && cand.era !== target.era) continue;

    const candMa = parseMaRange(cand.eraDetail);
    const overlapStart = Math.min(targetMa.start, candMa.start);
    const overlapEnd = Math.max(targetMa.end, candMa.end);
    const timeOverlap = overlapStart >= overlapEnd - 4; // within 4 Ma tolerance
    const maDist = Math.abs(targetMa.mid - candMa.mid);

    const sharedRegions = distributionRegions(cand.distribution).filter((r) =>
      targetRegions.has(r),
    );

    if (!sharedFormation && sharedRegions.length === 0 && !timeOverlap) continue;

    let score = 0;
    if (sharedFormation) score += 20;
    if (cand.era === target.era) score += 6;
    if (timeOverlap) score += 8;
    else if (maDist <= 12) score += 4;
    else if (maDist <= 25) score += 1;

    score += Math.min(sharedRegions.length, 3) * 5;

    // Reward complementary ecological roles (predator <-> herbivore) for richer food-web links
    const complementary =
      (target.diet.includes("肉食") && cand.diet.includes("植食")) ||
      (target.diet.includes("植食") && cand.diet.includes("肉食"));
    if (complementary) score += 4;

    if (score < 10) continue;

    const rel = inferRelation(target, cand);
    scored.push({
      species: cand,
      formationZh: sharedFormation?.titleZh,
      formationEn: sharedFormation?.titleEn,
      relationZh: rel.zh,
      relationEn: rel.en,
      sharedRegions,
      score,
    });
  }

  scored.sort((a, b) => b.score - a.score || a.species.id.localeCompare(b.species.id));

  // Lightly diversify by group so we don't return 6 identical-guild neighbors when diverse ones exist
  const picked: CooccurringNeighbor[] = [];
  const groupCount = new Map<string, number>();

  for (const item of scored) {
    if (picked.length >= limit) break;
    const grp = speciesGroup(item.species.clade, item.species.nameZh);
    const cnt = groupCount.get(grp) ?? 0;
    if (cnt >= 2 && scored.length > limit + 2) continue;
    groupCount.set(grp, cnt + 1);
    picked.push(item);
  }

  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((p) => p.species.id));
    for (const item of scored) {
      if (picked.length >= limit) break;
      if (pickedIds.has(item.species.id)) continue;
      pickedIds.add(item.species.id);
      picked.push(item);
    }
  }

  return picked;
}
