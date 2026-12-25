"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ERA_CHRONOLOGY,
  formatLengthLabel,
  orderedSpecies,
  parseLengthMeters,
  parseMaRange,
  speciesGroup,
  type Species,
} from "@/lib/catalog";
import {
  displayDiet,
  displayDistribution,
  displayEra,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";

type QuizMode = "identify" | "skeleton" | "size" | "era";
type QuizMedia = "scene" | "plate" | "skeleton";

type IdentifyQuestion = {
  kind: "identify";
  target: Species;
  options: Species[];
};

type SizeQuestion = {
  kind: "size";
  pair: [Species, Species];
  winnerId: string;
  lengths: [number, number];
};

type EraQuestion = {
  kind: "era";
  askEarliest: boolean;
  choices: Species[];
  winnerId: string;
};

type AnyQuestion = IdentifyQuestion | SizeQuestion | EraQuestion;

const BEST_STREAK_KEY = "paleo-quiz-best-streak";

const PLATED_POOL = orderedSpecies.filter((s) => hasGeneratedPlate(s.id));
const SIZED_POOL = PLATED_POOL.filter((s) => {
  const m = parseLengthMeters(s.sizeText);
  return m !== null && m > 0;
});

function makeIdentifyQuestion(excludeId?: string): IdentifyQuestion {
  const pool = excludeId ? PLATED_POOL.filter((s) => s.id !== excludeId) : PLATED_POOL;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const sameGroup = orderedSpecies.filter(
    (s) =>
      s.id !== target.id &&
      speciesGroup(s.clade, s.nameZh) === speciesGroup(target.clade, target.nameZh),
  );
  const distractors: Species[] = [];
  const candidates = [...sameGroup, ...orderedSpecies.filter((s) => s.id !== target.id)];
  const used = new Set([target.id]);
  while (distractors.length < 3 && candidates.length > 0) {
    const idx = Math.floor(Math.random() * Math.min(candidates.length, 18));
    const pick = candidates.splice(idx, 1)[0];
    if (pick && !used.has(pick.id)) {
      used.add(pick.id);
      distractors.push(pick);
    }
  }
  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { kind: "identify", target, options };
}

function makeSizeQuestion(): SizeQuestion {
  for (let attempt = 0; attempt < 40; attempt++) {
    const a = SIZED_POOL[Math.floor(Math.random() * SIZED_POOL.length)];
    const b = SIZED_POOL[Math.floor(Math.random() * SIZED_POOL.length)];
    if (!a || !b || a.id === b.id) continue;
    const la = parseLengthMeters(a.sizeText) ?? 0;
    const lb = parseLengthMeters(b.sizeText) ?? 0;
    const ratio = Math.max(la, lb) / Math.max(Math.min(la, lb), 0.05);
    // Keep it interesting: clearly different (>18% difference) but not always 100x obvious
    if (ratio >= 1.18 && ratio <= 4.5) {
      return {
        kind: "size",
        pair: [a, b],
        winnerId: la >= lb ? a.id : b.id,
        lengths: [la, lb],
      };
    }
  }
  const a = SIZED_POOL[0];
  const b = SIZED_POOL[SIZED_POOL.length - 1];
  const la = parseLengthMeters(a.sizeText) ?? 1;
  const lb = parseLengthMeters(b.sizeText) ?? 2;
  return { kind: "size", pair: [a, b], winnerId: la >= lb ? a.id : b.id, lengths: [la, lb] };
}

function makeEraQuestion(): EraQuestion {
  const usedEras = new Set<string>();
  const picked: Species[] = [];
  let guard = 0;
  while (picked.length < 3 && guard < 120) {
    guard++;
    const cand = PLATED_POOL[Math.floor(Math.random() * PLATED_POOL.length)];
    if (!cand || usedEras.has(cand.era)) continue;
    usedEras.add(cand.era);
    picked.push(cand);
  }
  const askEarliest = Math.random() < 0.5;
  const sorted = [...picked].sort((x, y) => {
    const ix = (ERA_CHRONOLOGY as readonly string[]).indexOf(x.era);
    const iy = (ERA_CHRONOLOGY as readonly string[]).indexOf(y.era);
    return ix - iy;
  });
  const winner = askEarliest ? sorted[0] : sorted[sorted.length - 1];
  return {
    kind: "era",
    askEarliest,
    choices: picked.sort(() => Math.random() - 0.5),
    winnerId: winner.id,
  };
}

export function QuizView() {
  const { lang, isEn } = useLang();
  const [quizMode, setQuizMode] = useState<QuizMode>("identify");
  const [q, setQ] = useState<AnyQuestion | null>(null);
  const [media, setMedia] = useState<QuizMedia>("scene");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const buildForMode = useCallback((mode: QuizMode, prevId?: string): AnyQuestion => {
    if (mode === "size") return makeSizeQuestion();
    if (mode === "era") return makeEraQuestion();
    return makeIdentifyQuestion(prevId);
  }, []);

  const nextQuestion = useCallback(
    (modeOverride?: QuizMode, prevId?: string) => {
      const m = modeOverride ?? quizMode;
      setQ(buildForMode(m, prevId));
      setPickedId(null);
      setShowHint(false);
    },
    [quizMode, buildForMode],
  );

  useEffect(() => {
    setQ(makeIdentifyQuestion());
    try {
      const saved = Number(window.localStorage.getItem(BEST_STREAK_KEY) || "0");
      if (Number.isFinite(saved) && saved > 0) setBestStreak(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const answered = pickedId !== null;
  const correctId = q
    ? q.kind === "identify"
      ? q.target.id
      : q.winnerId
    : "";

  const handlePick = useCallback(
    (id: string) => {
      if (!q || answered) return;
      setPickedId(id);
      setTotal((t) => t + 1);
      if (id === correctId) {
        setScore((s) => s + 1);
        setStreak((st) => {
          const next = st + 1;
          setBestStreak((best) => {
            const updated = Math.max(best, next);
            try {
              window.localStorage.setItem(BEST_STREAK_KEY, String(updated));
            } catch {
              // ignore
            }
            return updated;
          });
          return next;
        });
      } else {
        setStreak(0);
      }
    },
    [q, answered, correctId],
  );

  const switchMode = (m: QuizMode) => {
    setQuizMode(m);
    if (m === "skeleton") setMedia("skeleton");
    else if (m === "identify" && media === "skeleton") setMedia("scene");
    nextQuestion(m);
  };

  useEffect(() => {
    if (!q) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!answered && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (q.kind === "identify" && q.options[idx]) handlePick(q.options[idx].id);
        else if (q.kind === "size" && q.pair[idx]) handlePick(q.pair[idx].id);
        else if (q.kind === "era" && q.choices[idx]) handlePick(q.choices[idx].id);
      } else if (answered && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        nextQuestion(quizMode, q.kind === "identify" ? q.target.id : undefined);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [q, answered, handlePick, nextQuestion, quizMode]);

  if (!q) return null;

  const isCorrect = pickedId === correctId;
  const activeMedia: QuizMedia = quizMode === "skeleton" ? "skeleton" : media;

  return (
    <article>
      <div className="quiz-top-row">
        <div>
          <p className="kicker">{isEn ? "ATLAS · QUIZ ARENA" : "图鉴 · 多题型挑战馆"}</p>
          <h1>{isEn ? "Prehistoric Species Quiz" : "古生物博物挑战"}</h1>
        </div>
        <Link className="btn-secondary quiz-daily-cta" href="/daily">
          {isEn ? "🎯 Play Daily Dino Wordle →" : "🎯 去玩「每日古生物猜谜」→"}
        </Link>
      </div>

      <p className="deck">
        {isEn
          ? `Four challenge modes across all ${orderedSpecies.length} species: Plate/Scene ID, Skeleton ID, Size Duel, and Geological Era Showdown. Press keys 1–4 to answer, Enter for next.`
          : `覆盖全库 ${orderedSpecies.length} 种古生物的 4 大题型：看图鉴识物种、看骨骼猜真身、体型比拼与年代先后对决。支持键盘 1–4 键作答，回车切题。`}
      </p>

      <div className="quiz-mode-tabs" role="tablist" aria-label={isEn ? "Quiz modes" : "选择题型"}>
        {(
          [
            ["identify", "🖼️ 看图鉴/生态猜真身", "🖼️ Plate & Scene ID"],
            ["skeleton", "🦴 看骨骼猜真身", "🦴 Skeleton ID"],
            ["size", "📏 体型比拼（谁更长）", "📏 Size Duel"],
            ["era", "⏳ 地质年代对决", "⏳ Era Showdown"],
          ] as const
        ).map(([m, zh, en]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={quizMode === m}
            className={`quiz-mode-tab ${quizMode === m ? "is-active" : ""}`}
            onClick={() => switchMode(m)}
          >
            {isEn ? en : zh}
          </button>
        ))}
      </div>

      <div className="quiz-stats">
        <span>{isEn ? `Score: ${score} / ${total}` : `答对：${score} / ${total}`}</span>
        <span>{isEn ? `Streak: ${streak}` : `连胜：${streak}`}</span>
        {bestStreak > 0 ? (
          <span>{isEn ? `Best: ${bestStreak}` : `最高连胜：${bestStreak}`}</span>
        ) : null}

        {quizMode === "identify" ? (
          <div className="view-switch" role="group" aria-label={isEn ? "Quiz plate mode" : "切换题目图版"}>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "scene"}
              onClick={() => setMedia("scene")}
            >
              {isEn ? "Scene" : "生态图"}
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "plate"}
              onClick={() => setMedia("plate")}
            >
              {isEn ? "Plate" : "侧视图"}
            </button>
          </div>
        ) : null}

        {q.kind === "identify" ? (
          <button
            type="button"
            className="quick-btn"
            onClick={() => setShowHint(true)}
            disabled={showHint || answered}
          >
            {showHint
              ? `${displayEra(q.target.era, lang)} · ${displayDiet(q.target.diet, lang)} · ${displayDistribution(q.target, lang)}`
              : isEn
                ? "Show Period & Region Hint"
                : "显示时代与分布提示"}
          </button>
        ) : null}
      </div>

      {q.kind === "identify" ? (
        <div className="quiz-stage">
          <div className="quiz-plate">
            <img
              src={
                activeMedia === "scene"
                  ? `/scenes/${q.target.id}.jpg`
                  : activeMedia === "skeleton"
                    ? `/skeletons/${q.target.id}.jpg`
                    : `/plates/${q.target.id}.jpg`
              }
              width={1280}
              height={720}
              alt={isEn ? "Prehistoric species to identify" : "待辨认的古生物图版"}
            />
          </div>

          <div className="quiz-options">
            {q.options.map((opt, idx) => {
              let stateClass = "";
              if (answered) {
                if (opt.id === q.target.id) stateClass = "quiz-opt-correct";
                else if (opt.id === pickedId) stateClass = "quiz-opt-wrong";
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`quiz-opt ${stateClass}`}
                  disabled={answered}
                  onClick={() => handlePick(opt.id)}
                >
                  <span className="quiz-opt-zh">
                    <span className="quiz-opt-key">{idx + 1}</span>
                    {displayName(opt, lang)}
                  </span>
                  <span className="quiz-opt-sci" lang="la">
                    {opt.nameSci}
                  </span>
                </button>
              );
            })}
          </div>

          {answered ? (
            <div className="quiz-feedback">
              <p>
                <strong>
                  {isCorrect
                    ? isEn
                      ? "Correct!"
                      : "答对了！"
                    : isEn
                      ? `Correct answer: ${displayName(q.target, lang)}`
                      : `正确答案是：${q.target.nameZh}`}
                </strong>
                {" — "}
                {displayEra(q.target.era, lang)} · {displayDiet(q.target.diet, lang)} ·{" "}
                {displayDistribution(q.target, lang)}
                {displaySizeText(q.target, lang) ? ` · ${displaySizeText(q.target, lang)}` : ""}
              </p>
              <div className="quiz-feedback-actions">
                <Link className="btn-secondary" href={`/species/${q.target.id}`}>
                  {isEn ? "View Species Entry" : "查看词条详情"}
                </Link>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => nextQuestion(quizMode, q.target.id)}
                >
                  {isEn ? "Next Question (Enter) →" : "下一题（Enter）→"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {q.kind === "size" ? (
        <div className="quiz-stage">
          <h2 className="quiz-prompt-title">
            {isEn
              ? "Which prehistoric creature had the greater body length / wingspan?"
              : "以下两种古生物中，哪一种的参考体长（或翼展）更长？"}
          </h2>
          <div className="quiz-duel-grid">
            {q.pair.map((sp, idx) => {
              let stateClass = "";
              if (answered) {
                if (sp.id === q.winnerId) stateClass = "quiz-opt-correct";
                else if (sp.id === pickedId) stateClass = "quiz-opt-wrong";
              }
              return (
                <button
                  key={sp.id}
                  type="button"
                  className={`quiz-duel-card ${stateClass}`}
                  disabled={answered}
                  onClick={() => handlePick(sp.id)}
                >
                  <img src={`/plates/${sp.id}.jpg`} alt={displayName(sp, lang)} width={640} height={360} />
                  <div className="quiz-duel-body">
                    <span className="quiz-opt-zh">
                      <span className="quiz-opt-key">{idx + 1}</span>
                      {displayName(sp, lang)}
                    </span>
                    <span className="quiz-opt-sci" lang="la">
                      {sp.nameSci}
                    </span>
                    <span className="quiz-duel-meta">
                      {displayEra(sp.era, lang)} · {displayDiet(sp.diet, lang)}
                    </span>
                    {answered ? (
                      <strong className="quiz-reveal-badge">
                        {formatLengthLabel(q.lengths[idx])}
                      </strong>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
          {answered ? (
            <div className="quiz-feedback">
              <p>
                <strong>
                  {isCorrect
                    ? isEn
                      ? "Spot on!"
                      : "判断准确！"
                    : isEn
                      ? "Not quite!"
                      : "差了一点！"}
                </strong>{" "}
                {displayName(q.pair[0], lang)} ({formatLengthLabel(q.lengths[0])}) vs{" "}
                {displayName(q.pair[1], lang)} ({formatLengthLabel(q.lengths[1])})
              </p>
              <div className="quiz-feedback-actions">
                <button type="button" className="btn-primary" onClick={() => nextQuestion("size")}>
                  {isEn ? "Next Duel (Enter) →" : "下一组比拼（Enter）→"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {q.kind === "era" ? (
        <div className="quiz-stage">
          <h2 className="quiz-prompt-title">
            {q.askEarliest
              ? isEn
                ? "Which of these 3 species lived EARLIEST in Earth history?"
                : "以下 3 种古生物中，哪一种生活的地质年代【最早】？"
              : isEn
                ? "Which of these 3 species lived LATEST (closest to today)?"
                : "以下 3 种古生物中，哪一种生活的地质年代【最晚 / 离现代最近】？"}
          </h2>
          <div className="quiz-era-grid">
            {q.choices.map((sp, idx) => {
              let stateClass = "";
              if (answered) {
                if (sp.id === q.winnerId) stateClass = "quiz-opt-correct";
                else if (sp.id === pickedId) stateClass = "quiz-opt-wrong";
              }
              const ma = parseMaRange(sp.eraDetail);
              return (
                <button
                  key={sp.id}
                  type="button"
                  className={`quiz-duel-card ${stateClass}`}
                  disabled={answered}
                  onClick={() => handlePick(sp.id)}
                >
                  <img src={`/plates/${sp.id}.jpg`} alt={displayName(sp, lang)} width={480} height={270} />
                  <div className="quiz-duel-body">
                    <span className="quiz-opt-zh">
                      <span className="quiz-opt-key">{idx + 1}</span>
                      {displayName(sp, lang)}
                    </span>
                    <span className="quiz-opt-sci" lang="la">
                      {sp.nameSci}
                    </span>
                    {answered ? (
                      <strong className="quiz-reveal-badge">
                        {displayEra(sp.era, lang)} · ~{Math.round(ma.mid)} Ma
                      </strong>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
          {answered ? (
            <div className="quiz-feedback">
              <p>
                <strong>
                  {isCorrect
                    ? isEn
                      ? "Correct chronology!"
                      : "年代判断完全正确！"
                    : isEn
                      ? "Chronology revealed above!"
                      : "正确地质年代已揭晓！"}
                </strong>
              </p>
              <div className="quiz-feedback-actions">
                <button type="button" className="btn-primary" onClick={() => nextQuestion("era")}>
                  {isEn ? "Next Era Round (Enter) →" : "下一轮年代对决（Enter）→"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
