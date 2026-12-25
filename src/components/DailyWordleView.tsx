"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ERA_CHRONOLOGY,
  distributionRegions,
  formatLengthLabel,
  orderedSpecies,
  parseLengthMeters,
  speciesGroup,
  thumbSrc,
  type Species,
} from "@/lib/catalog";
import {
  displayDiet,
  displayEra,
  displayGroup,
  displayName,
  displayRegion,
  useLang,
} from "@/lib/i18n";

const MAX_GUESSES = 6;
const STORAGE_KEY = "dino-wordle-v1";

type CellStatus = "exact" | "close" | "miss";
type DirHint = "up" | "down" | null;

type EvaluatedGuess = {
  guess: Species;
  era: { status: CellStatus; dir: DirHint };
  group: { status: CellStatus };
  diet: { status: CellStatus };
  length: { status: CellStatus; dir: DirHint; guessM: number | null };
  region: { status: CellStatus; label: string };
  isWin: boolean;
};

type SavedDaily = {
  dateKey: string;
  guessIds: string[];
  streak: number;
  lastWinDate: string;
};

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashDate(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function eraIndex(era: string): number {
  const idx = (ERA_CHRONOLOGY as readonly string[]).indexOf(era);
  return idx >= 0 ? idx : 0;
}

function dietTokens(diet: string): string[] {
  return diet
    .split(/[\/、，,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function evaluateGuess(guess: Species, target: Species, lang: "zh" | "en"): EvaluatedGuess {
  const gEra = eraIndex(guess.era);
  const tEra = eraIndex(target.era);
  const eraDiff = tEra - gEra;
  const eraStatus: CellStatus = eraDiff === 0 ? "exact" : Math.abs(eraDiff) <= 1 ? "close" : "miss";
  const eraDir: DirHint = eraDiff > 0 ? "up" : eraDiff < 0 ? "down" : null;

  const gGroup = speciesGroup(guess.clade, guess.nameZh);
  const tGroup = speciesGroup(target.clade, target.nameZh);
  const groupStatus: CellStatus = gGroup === tGroup ? "exact" : "miss";

  const gDiet = dietTokens(guess.diet);
  const tDiet = new Set(dietTokens(target.diet));
  const dietStatus: CellStatus =
    guess.diet === target.diet
      ? "exact"
      : gDiet.some((d) => tDiet.has(d))
        ? "close"
        : "miss";

  const gM = parseLengthMeters(guess.sizeText);
  const tM = parseLengthMeters(target.sizeText);
  let lengthStatus: CellStatus = "miss";
  let lengthDir: DirHint = null;
  if (gM !== null && tM !== null) {
    const ratio = Math.abs(gM - tM) / Math.max(tM, 0.1);
    if (ratio <= 0.12) {
      lengthStatus = "exact";
    } else {
      lengthStatus = ratio <= 0.35 ? "close" : "miss";
      lengthDir = tM > gM ? "up" : "down";
    }
  } else if (gM === null && tM === null) {
    lengthStatus = "exact";
  }

  const gRegs = distributionRegions(guess.distribution);
  const tRegs = new Set(distributionRegions(target.distribution));
  const shared = gRegs.filter((r) => tRegs.has(r));
  const regionStatus: CellStatus =
    gRegs.length > 0 && gRegs.length === tRegs.size && shared.length === gRegs.length
      ? "exact"
      : shared.length > 0
        ? "close"
        : "miss";

  const regLabel =
    gRegs.length > 0
      ? gRegs
          .slice(0, 2)
          .map((r) => displayRegion(r, lang))
          .join(" / ")
      : guess.distribution;

  return {
    guess,
    era: { status: eraStatus, dir: eraDir },
    group: { status: groupStatus },
    diet: { status: dietStatus },
    length: { status: lengthStatus, dir: lengthDir, guessM: gM },
    region: { status: regionStatus, label: regLabel },
    isWin: guess.id === target.id,
  };
}

function cellEmoji(status: CellStatus): string {
  if (status === "exact") return "🟩";
  if (status === "close") return "🟨";
  return "⬜";
}

export function DailyWordleView() {
  const { lang, isEn } = useLang();
  const [dateKey, setDateKey] = useState<string>("2026-01-01");
  const [mode, setMode] = useState<"daily" | "practice">("daily");
  const [practiceIdx, setPracticeIdx] = useState<number>(0);
  const [dailyGuessIds, setDailyGuessIds] = useState<string[]>([]);
  const [practiceGuessIds, setPracticeGuessIds] = useState<string[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [lastWinDate, setLastWinDate] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const dk = todayKey();
    setDateKey(dk);
    setPracticeIdx(Math.floor(Math.random() * orderedSpecies.length));
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedDaily;
        if (typeof parsed.streak === "number") setStreak(parsed.streak);
        if (typeof parsed.lastWinDate === "string") setLastWinDate(parsed.lastWinDate);
        if (parsed.dateKey === dk && Array.isArray(parsed.guessIds)) {
          setDailyGuessIds(parsed.guessIds);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const target = useMemo(() => {
    if (mode === "daily") {
      const idx = hashDate(dateKey) % orderedSpecies.length;
      return orderedSpecies[idx];
    }
    return orderedSpecies[practiceIdx % orderedSpecies.length];
  }, [mode, dateKey, practiceIdx]);

  const activeGuessIds = mode === "daily" ? dailyGuessIds : practiceGuessIds;
  const guessedSet = useMemo(() => new Set(activeGuessIds), [activeGuessIds]);

  const rows = useMemo(() => {
    return activeGuessIds
      .map((id) => orderedSpecies.find((s) => s.id === id))
      .filter((s): s is Species => Boolean(s))
      .map((g) => evaluateGuess(g, target, lang));
  }, [activeGuessIds, target, lang]);

  const won = rows.some((r) => r.isWin);
  const lost = !won && rows.length >= MAX_GUESSES;
  const finished = won || lost;

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: Species[] = [];
    for (const s of orderedSpecies) {
      if (guessedSet.has(s.id)) continue;
      const enName = displayName(s, "en").toLowerCase();
      if (
        s.nameZh.toLowerCase().includes(q) ||
        s.nameSci.toLowerCase().includes(q) ||
        enName.includes(q) ||
        s.aliases.some((a) => a.toLowerCase().includes(q))
      ) {
        out.push(s);
        if (out.length >= 8) break;
      }
    }
    return out;
  }, [query, guessedSet]);

  function submitGuess(sp: Species) {
    if (finished || guessedSet.has(sp.id)) return;
    const nextIds = [...activeGuessIds, sp.id];
    setQuery("");
    setDropdownOpen(false);
    setCopied(false);

    if (mode === "daily") {
      setDailyGuessIds(nextIds);
      let nextStreak = streak;
      let nextLastWin = lastWinDate;
      if (sp.id === target.id && lastWinDate !== dateKey) {
        nextStreak = streak + 1;
        nextLastWin = dateKey;
        setStreak(nextStreak);
        setLastWinDate(nextLastWin);
      }
      try {
        const payload: SavedDaily = {
          dateKey,
          guessIds: nextIds,
          streak: nextStreak,
          lastWinDate: nextLastWin,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // ignore storage errors
      }
    } else {
      setPracticeGuessIds(nextIds);
    }
  }

  function startNewPractice() {
    setMode("practice");
    setPracticeIdx(Math.floor(Math.random() * orderedSpecies.length));
    setPracticeGuessIds([]);
    setQuery("");
    setCopied(false);
  }

  async function copyShareText() {
    const header =
      mode === "daily"
        ? isEn
          ? `Dino Wordle ${dateKey} · ${won ? rows.length : "X"}/${MAX_GUESSES}`
          : `每日古生物猜谜 ${dateKey} · ${won ? rows.length : "X"}/${MAX_GUESSES}`
        : isEn
          ? `Dino Wordle (Practice) · ${won ? rows.length : "X"}/${MAX_GUESSES}`
          : `古生物猜谜（练习模式）· ${won ? rows.length : "X"}/${MAX_GUESSES}`;

    const grid = rows
      .map((r) =>
        [
          cellEmoji(r.era.status),
          cellEmoji(r.group.status),
          cellEmoji(r.diet.status),
          cellEmoji(r.length.status),
          cellEmoji(r.region.status),
        ].join(""),
      )
      .join("\n");

    const text = `${header}\n${grid}\nhttps://dinosaur-encyclopedia.pages.dev/daily`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <main className="wordle-page">
      <header className="wordle-hero">
        <div>
          <p className="kicker">{isEn ? "DAILY CHALLENGE · DINO WORDLE" : "每日挑战 · 古生物猜谜"}</p>
          <h1>{isEn ? "Daily Prehistoric Wordle" : "每日古生物猜谜"}</h1>
          <p className="deck">
            {isEn
              ? `Guess today's hidden species from all ${orderedSpecies.length} entries in ${MAX_GUESSES} tries. Green = exact match, yellow = close/overlap, arrows show later/earlier period or larger/smaller size.`
              : `在 ${MAX_GUESSES} 次机会内猜出今日隐藏古生物（全库 ${orderedSpecies.length} 种）。绿色＝完全命中，黄色＝相邻或部分重合，箭头提示时代更晚/更早或体型更大/更小。`}
          </p>
        </div>

        <div className="wordle-mode-bar">
          <div className="view-switch" role="group" aria-label={isEn ? "Game mode" : "切换模式"}>
            <button
              type="button"
              className="view-btn"
              aria-pressed={mode === "daily"}
              onClick={() => setMode("daily")}
            >
              {isEn ? `Daily (${dateKey})` : `今日题目（${dateKey}）`}
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={mode === "practice"}
              onClick={() => {
                if (mode !== "practice") setMode("practice");
                else startNewPractice();
              }}
            >
              {isEn ? "Practice Mode" : "无限练习"}
            </button>
          </div>
          {streak > 0 ? (
            <span className="wordle-streak">
              {isEn ? `Daily Streak: ${streak}` : `每日连胜：${streak} 天`}
            </span>
          ) : null}
        </div>
      </header>

      {!finished ? (
        <div className="wordle-input-wrap">
          <input
            ref={inputRef}
            type="search"
            className="wordle-input"
            value={query}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setDropdownOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && suggestions.length > 0) {
                e.preventDefault();
                submitGuess(suggestions[0]);
              }
            }}
            placeholder={
              isEn
                ? `Guess ${rows.length + 1} / ${MAX_GUESSES}: Type Chinese, English, or scientific name...`
                : `第 ${rows.length + 1} / ${MAX_GUESSES} 次猜测：输入中文名、别名或拉丁学名...`
            }
            autoComplete="off"
          />
          {dropdownOpen && suggestions.length > 0 ? (
            <ul className="wordle-suggestions" role="listbox">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="wordle-suggestion-btn"
                    onClick={() => submitGuess(s)}
                  >
                    <img src={thumbSrc(s.id)} alt="" width={64} height={36} loading="lazy" />
                    <span className="wordle-sug-copy">
                      <strong>{displayName(s, lang)}</strong>
                      <em lang="la">{s.nameSci}</em>
                    </span>
                    <span className="wordle-sug-era">{displayEra(s.era, lang)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <section className={`wordle-result ${won ? "is-win" : "is-loss"}`}>
          <img
            src={`/plates/${target.id}.jpg`}
            alt={displayName(target, lang)}
            className="wordle-result-img"
            width={480}
            height={270}
          />
          <div className="wordle-result-body">
            <p className="wordle-result-eyebrow">
              {won
                ? isEn
                  ? `SOLVED IN ${rows.length} / ${MAX_GUESSES} TRIES!`
                  : `恭喜！第 ${rows.length} / ${MAX_GUESSES} 次猜中`
                : isEn
                  ? "OUT OF TRIES — TODAY'S SPECIMEN WAS:"
                  : "次数用尽 — 本轮答案是："}
            </p>
            <h2>
              {displayName(target, lang)}{" "}
              <em lang="la">{target.nameSci}</em>
            </h2>
            <p className="wordle-result-meta">
              {displayEra(target.era, lang)} · {displayGroup(speciesGroup(target.clade, target.nameZh), lang)} ·{" "}
              {displayDiet(target.diet, lang)}
              {target.sizeText ? ` · ${target.sizeText}` : ""}
            </p>
            <div className="wordle-result-actions">
              <button type="button" className="btn-primary" onClick={copyShareText}>
                {copied
                  ? isEn
                    ? "✓ Copied Share Grid!"
                    : "✓ 已复制战绩方块！"
                  : isEn
                    ? "Copy Result Grid"
                    : "复制战绩分享"}
              </button>
              <Link className="btn-secondary" href={`/species/${target.id}`}>
                {isEn ? "Open Species Entry →" : "查看物种词条 →"}
              </Link>
              <button type="button" className="btn-secondary" onClick={startNewPractice}>
                {isEn ? "Play Random Practice ↻" : "再来一局随机练习 ↻"}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="wordle-legend">
        <span><i className="wl-dot is-exact" /> {isEn ? "Exact match" : "完全命中"}</span>
        <span><i className="wl-dot is-close" /> {isEn ? "Adjacent era / similar size / overlapping region" : "相邻时代 / 接近体型 / 部分重合"}</span>
        <span><i className="wl-dot is-miss" /> {isEn ? "No match" : "未命中"}</span>
      </div>

      <div className="wordle-table-wrap">
        <table className="wordle-table">
          <thead>
            <tr>
              <th>{isEn ? "Species" : "猜测物种"}</th>
              <th>{isEn ? "Period" : "地质年代"}</th>
              <th>{isEn ? "Group" : "演化类群"}</th>
              <th>{isEn ? "Diet" : "食性"}</th>
              <th>{isEn ? "Length" : "参考体长"}</th>
              <th>{isEn ? "Region" : "化石分布"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="wordle-empty">
                  {isEn
                    ? "Type any dinosaur or prehistoric creature above to start your first clue!"
                    : "在上方输入任意古生物名称（例如：暴龙、三角龙、奇虾、猛犸象）开始第一轮线索排查。"}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.guess.id}>
                  <td className="wordle-cell-species">
                    <img src={thumbSrc(r.guess.id)} alt="" width={56} height={32} />
                    <div>
                      <strong>{displayName(r.guess, lang)}</strong>
                      <small lang="la">{r.guess.nameSci}</small>
                    </div>
                  </td>
                  <td className={`wordle-cell is-${r.era.status}`}>
                    {displayEra(r.guess.era, lang)}
                    {r.era.dir === "up" ? (isEn ? " ↑ Later" : " ↑ 更晚") : null}
                    {r.era.dir === "down" ? (isEn ? " ↓ Earlier" : " ↓ 更早") : null}
                  </td>
                  <td className={`wordle-cell is-${r.group.status}`}>
                    {displayGroup(speciesGroup(r.guess.clade, r.guess.nameZh), lang)}
                  </td>
                  <td className={`wordle-cell is-${r.diet.status}`}>
                    {displayDiet(r.guess.diet, lang)}
                  </td>
                  <td className={`wordle-cell is-${r.length.status}`}>
                    {r.length.guessM !== null ? formatLengthLabel(r.length.guessM) : "—"}
                    {r.length.dir === "up" ? " ↑" : null}
                    {r.length.dir === "down" ? " ↓" : null}
                  </td>
                  <td className={`wordle-cell is-${r.region.status}`}>
                    {r.region.label}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
