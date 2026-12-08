"use client";

import { useEffect, useRef, useState } from "react";
import { getSpecies, type Species } from "@/lib/catalog";
import { normalizeForSpeech } from "@/lib/rubyName";

type AmbientKind = "ocean" | "forest" | "ice";

function inferAmbient(item: Species): { kind: AmbientKind; label: string } {
  const c = `${item.clade} ${item.nameZh} ${item.era}`;
  if (
    item.era === "第四纪" &&
    !["鲸", "海牛", "鲨"].some((k) => c.includes(k))
  ) {
    return { kind: "ice", label: "冰原寒风" };
  }
  if (
    ["埃迪卡拉纪", "寒武纪", "奥陶纪", "志留纪"].includes(item.era) ||
    ["鱼龙", "蛇颈龙", "沧龙", "鲸", "鲨", "盾皮", "海牛", "菊石", "房角石", "奇虾", "海蝎"].some(
      (k) => c.includes(k),
    )
  ) {
    return { kind: "ocean", label: "古海潮声" };
  }
  return { kind: "forest", label: "远古林风" };
}

export function SpeciesAudioGuide({ id }: { id: string }) {
  const item = getSpecies(id);
  const [speaking, setSpeaking] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [id]);

  if (!item) return null;
  const ambient = inferAmbient(item);

  function toggleSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const parts = [
      `${item!.nameZh}。`,
      `生存于${item!.era}${item!.eraDetail ? `，${item!.eraDetail}` : ""}。`,
      item!.sizeText ? `体型${item!.sizeText}。` : "",
      `食性为${item!.diet}，化石分布于${item!.distribution}。`,
      item!.intro,
      item!.details.ecology ? `生态习性：${item!.details.ecology}` : "",
    ].filter(Boolean);

    const utter = new SpeechSynthesisUtterance(normalizeForSpeech(parts.join(" ")));
    utter.lang = "zh-CN";
    utter.rate = 0.96;
    const voices = synth.getVoices();
    const zhVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("zh-cn")) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
    if (zhVoice) utter.voice = zhVoice;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  }

  function toggleAmbient() {
    if (ambientOn) {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setAmbientOn(false);
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      if (ambient.kind === "ocean") {
        filter.type = "lowpass";
        filter.frequency.value = 260;
      } else if (ambient.kind === "ice") {
        filter.type = "bandpass";
        filter.frequency.value = 540;
        filter.Q.value = 2.4;
      } else {
        filter.type = "bandpass";
        filter.frequency.value = 380;
        filter.Q.value = 1.1;
      }

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = ambient.kind === "ocean" ? 0.14 : ambient.kind === "ice" ? 0.22 : 0.18;
      lfoGain.gain.value = ambient.kind === "ocean" ? 95 : 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.22;

      noise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);
      noise.start();

      audioCtxRef.current = ctx;
      setAmbientOn(true);
    } catch {
      setAmbientOn(false);
    }
  }

  return (
    <>
      {speechSupported ? (
        <button
          type="button"
          className={`action-btn audio-btn ${speaking ? "is-playing" : ""}`}
          aria-pressed={speaking}
          onClick={toggleSpeech}
        >
          {speaking ? "⏹ 停止导览" : "🔊 语音导览"}
        </button>
      ) : null}
      <button
        type="button"
        className={`action-btn audio-btn ${ambientOn ? "is-playing" : ""}`}
        aria-pressed={ambientOn}
        onClick={toggleAmbient}
        title={`开启${ambient.label}环境白噪音`}
      >
        {ambientOn ? `🔇 关闭${ambient.label}` : `🎧 ${ambient.label}`}
      </button>
    </>
  );
}
