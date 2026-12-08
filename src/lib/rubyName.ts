/**
 * Rare paleontological character ruby annotations (only annotates uncommon characters,
 * keeping common characters clean) and TTS pronunciation fixes.
 */
export const RARE_CHAR_PINYIN: Record<string, string> = {
  栉: "zhì",
  螈: "yuán",
  鲎: "hòu",
  颌: "hé",
  喙: "huì",
  鳍: "qí",
  棘: "jí",
  铠: "kǎi",
  跖: "zhí",
  貘: "mò",
  麋: "mí",
  鲟: "xún",
  鸮: "xiāo",
  隼: "sǔn",
  獭: "tǎ",
  獾: "huān",
  鼹: "yǎn",
  蜥: "xī",
  蟒: "mǎng",
  蝎: "xiē",
  蠕: "rú",
  蛭: "zhì",
  棱: "léng",
  颅: "lú",
  穹: "qióng",
  剽: "piāo",
  窃: "qiè",
  伶: "líng",
  剽悍: "piāo",
  峨: "é",
  嵋: "méi",
  禄: "lù",
  蜀: "shǔ",
  滇: "diān",
  赣: "gàn",
  粤: "yuè",
  皖: "wǎn",
  鄂: "è",
  陇: "lǒng",
  鄯: "shàn",
  准: "zhǔn",
  噶: "gá",
  尔: "ěr",
};

const ANNOTATE_ONLY = new Set([
  "栉",
  "螈",
  "鲎",
  "颌",
  "喙",
  "鳍",
  "棘",
  "铠",
  "跖",
  "貘",
  "麋",
  "鲟",
  "鸮",
  "隼",
  "獭",
  "獾",
  "鼹",
  "蟒",
  "蝎",
  "蠕",
  "蛭",
  "棱",
  "颅",
  "穹",
  "伶",
  "峨",
  "嵋",
  "鄯",
]);

export type RubySegment = { char: string; pinyin?: string };

export function toRubySegments(nameZh: string): RubySegment[] {
  return Array.from(nameZh).map((char) =>
    ANNOTATE_ONLY.has(char) && RARE_CHAR_PINYIN[char]
      ? { char, pinyin: RARE_CHAR_PINYIN[char] }
      : { char },
  );
}

/** Fix common polyphonic / rare paleontology character misreadings in Web Speech TTS. */
export function normalizeForSpeech(text: string): string {
  return text
    .replace(/恐爪龙/g, "恐找龙")
    .replace(/重爪龙/g, "重找龙")
    .replace(/副龙栉龙/g, "副龙志龙")
    .replace(/板足鲎/g, "板足后")
    .replace(/广翅鲎/g, "广翅后")
    .replace(/全颌鱼/g, "全合鱼")
    .replace(/鱼石螈/g, "鱼石原")
    .replace(/棘螈/g, "极原")
    .replace(/引螈/g, "引原")
    .replace(/锯齿螈/g, "锯齿原")
    .replace(/喙嘴翼龙/g, "会嘴翼龙");
}
