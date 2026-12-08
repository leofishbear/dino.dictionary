"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { orderedSpecies, speciesGroup, type Species } from "@/lib/catalog";

type Question = {
  target: Species;
  options: Species[];
};

type QuizMedia = "scene" | "plate" | "skeleton";
const BEST_STREAK_KEY = "paleo-quiz-best-streak";

function makeQuestion(excludeId?: string): Question {
  const pool = excludeId ? orderedSpecies.filter((s) => s.id !== excludeId) : orderedSpecies;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const sameGroup = orderedSpecies.filter(
    (s) => s.id !== target.id && speciesGroup(s.clade, s.nameZh) === speciesGroup(target.clade, target.nameZh),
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
  return { target, options };
}

export function QuizView() {
  const [q, setQ] = useState<Question | null>(null);
  const [media, setMedia] = useState<QuizMedia>("scene");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const nextQuestion = useCallback((prevId?: string) => {
    setQ(makeQuestion(prevId));
    setPickedId(null);
    setShowHint(false);
  }, []);

  useEffect(() => {
    nextQuestion();
    try {
      const saved = Number(window.localStorage.getItem(BEST_STREAK_KEY) || "0");
      if (Number.isFinite(saved) && saved > 0) setBestStreak(saved);
    } catch {
      // ignore storage errors
    }
  }, [nextQuestion]);

  const answered = pickedId !== null;

  const handlePick = useCallback(
    (id: string) => {
      if (!q || answered) return;
      setPickedId(id);
      setTotal((t) => t + 1);
      if (id === q.target.id) {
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
    [q, answered],
  );

  useEffect(() => {
    if (!q) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!answered && ["1", "2", "3", "4"].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) handlePick(opt.id);
      } else if (answered && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        nextQuestion(q.target.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [q, answered, handlePick, nextQuestion]);

  if (!q) return null;

  const isCorrect = pickedId === q.target.id;

  return (
    <article>
      <p className="kicker">图鉴 · 测验</p>
      <h1>看图猜古生物</h1>
      <p className="deck">
        从 {orderedSpecies.length} 种古生物图版中随机抽题，可自由切换「猜生态图」「猜侧视图」或「猜骨骼图」，支持键盘 1–4 键作答与回车切题。
      </p>

      <div className="quiz-stats">
        <span>答对：{score} / {total}</span>
        <span>连胜：{streak}</span>
        {bestStreak > 0 ? <span>最高连胜：{bestStreak}</span> : null}
        <div className="view-switch" role="group" aria-label="切换题目图版模式">
          <button
            type="button"
            className="view-btn"
            aria-pressed={media === "scene"}
            onClick={() => setMedia("scene")}
          >
            猜生态图
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={media === "plate"}
            onClick={() => setMedia("plate")}
          >
            猜侧视图
          </button>
          <button
            type="button"
            className="view-btn"
            aria-pressed={media === "skeleton"}
            onClick={() => setMedia("skeleton")}
          >
            猜骨骼图
          </button>
        </div>
        <button type="button" className="quick-btn" onClick={() => setShowHint(true)} disabled={showHint || answered}>
          {showHint ? `${q.target.era} · ${q.target.diet} · ${q.target.distribution}` : "显示时代与分布提示"}
        </button>
      </div>

      <div className="quiz-stage">
        <div className="quiz-plate">
          <img
            src={media === "scene" ? `/scenes/${q.target.id}.jpg` : media === "skeleton" ? `/skeletons/${q.target.id}.jpg` : `/plates/${q.target.id}.jpg`}
            width={1280}
            height={720}
            alt="待辨认的古生物图版"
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
                  {opt.nameZh}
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
              <strong>{isCorrect ? "答对了！" : `正确答案是：${q.target.nameZh}`}</strong>
              {" — "}
              {q.target.era} · {q.target.diet} · {q.target.distribution}
              {q.target.sizeText ? ` · ${q.target.sizeText}` : ""}
            </p>
            <div className="quiz-feedback-actions">
              <Link className="btn-secondary" href={`/species/${q.target.id}`}>
                查看词条详情
              </Link>
              <button type="button" className="btn-primary" onClick={() => nextQuestion(q.target.id)}>
                下一题（Enter）→
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
