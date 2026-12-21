"use client";

import { useEffect, useRef, useState } from "react";
import { getSpecies, type Species } from "@/lib/catalog";
import {
  displayDetails,
  displayDiet,
  displayDistribution,
  displayEra,
  displayEraDetail,
  displayIntro,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { normalizeForSpeech } from "@/lib/rubyName";

type AmbientKind = "ocean" | "forest" | "ice";

function inferAmbient(item: Species): { kind: AmbientKind; labelZh: string; labelEn: string } {
  const c = `${item.clade} ${item.nameZh} ${item.era}`;
  if (item.era === "第四纪" && !["鲸", "海牛", "鲨"].some((k) => c.includes(k))) {
    return { kind: "ice", labelZh: "冰原寒风", labelEn: "Ice Wind" };
  }
  if (
    ["埃迪卡拉纪", "寒武纪", "奥陶纪", "志留纪"].includes(item.era) ||
    ["鱼龙", "蛇颈龙", "沧龙", "鲸", "鲨", "盾皮", "海牛", "菊石", "房角石", "奇虾", "海蝎"].some(
      (k) => c.includes(k),
    )
  ) {
    return { kind: "ocean", labelZh: "古海潮声", labelEn: "Ancient Sea" };
  }
  return { kind: "forest", labelZh: "远古林风", labelEn: "Primeval Wind" };
}

export function SpeciesAudioGuide({ id }: { id: string }) {
  const { lang, isEn } = useLang();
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
  }, [id, lang]);

  if (!item) return null;
  const ambient = inferAmbient(item);
  const ambientLabel = isEn ? ambient.labelEn : ambient.labelZh;

  function toggleSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();

    let text: string;
    if (isEn) {
      const name = displayName(item!, "en");
      const era = displayEra(item!.era, "en");
      const eraDetail = displayEraDetail(item!, "en");
      const size = displaySizeText(item!, "en");
      const diet = displayDiet(item!.diet, "en");
      const dist = displayDistribution(item!, "en");
      const intro = displayIntro(item!, "en");
      const details = displayDetails(item!, "en");
      const parts = [
        `${name}.`,
        `Lived during the ${era}${eraDetail ? `, ${eraDetail}` : ""}.`,
        size ? `Size: ${size}.` : "",
        `Diet: ${diet}. Fossils found in ${dist}.`,
        intro,
        details.ecology ? `Ecology: ${details.ecology}` : "",
      ].filter(Boolean);
      text = parts.join(" ");
    } else {
      const parts = [
        `${item!.nameZh}。`,
        `生存于${item!.era}${item!.eraDetail ? `，${item!.eraDetail}` : ""}。`,
        item!.sizeText ? `体型${item!.sizeText}。` : "",
        `食性为${item!.diet}，化石分布于${item!.distribution}。`,
        item!.intro,
        item!.details.ecology ? `生态习性：${item!.details.ecology}` : "",
      ].filter(Boolean);
      text = normalizeForSpeech(parts.join(" "));
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isEn ? "en-US" : "zh-CN";
    utter.rate = isEn ? 0.98 : 0.96;
    const voices = synth.getVoices();
    const targetVoice = isEn
      ? voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
        voices.find((v) => v.lang.toLowerCase().startsWith("en"))
      : voices.find((v) => v.lang.toLowerCase().startsWith("zh-cn")) ??
        voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
    if (targetVoice) utter.voice = targetVoice;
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
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
          {speaking
            ? isEn
              ? "⏹ Stop Audio"
              : "⏹ 停止导览"
            : isEn
              ? "🔊 Audio Guide"
              : "🔊 语音导览"}
        </button>
      ) : null}
      <button
        type="button"
        className={`action-btn audio-btn ${ambientOn ? "is-playing" : ""}`}
        aria-pressed={ambientOn}
        onClick={toggleAmbient}
        title={isEn ? `Toggle ${ambientLabel} ambient sound` : `开启${ambient.labelZh}环境白噪音`}
      >
        {ambientOn
          ? isEn
            ? `🔇 Mute ${ambientLabel}`
            : `🔇 关闭${ambient.labelZh}`
          : `🎧 ${ambientLabel}`}
      </button>
    </>
  );
}
