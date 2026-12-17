export type EraSealInfo = {
  short: string;
  color: string;
  darkColor: string;
  sub: string;
};

const ERA_SEAL_MAP: Record<string, EraSealInfo> = {
  埃迪卡拉纪: { short: "埃迪", color: "#9c6b4e", darkColor: "#d69f7e", sub: "博物" },
  寒武纪: { short: "寒武", color: "#4d7860", darkColor: "#7ab596", sub: "博物" },
  奥陶纪: { short: "奥陶", color: "#1d7a66", darkColor: "#53b8a2", sub: "博物" },
  志留纪: { short: "志留", color: "#4b8c7c", darkColor: "#7ec4b2", sub: "博物" },
  泥盆纪: { short: "泥盆", color: "#9c6f34", darkColor: "#d9a760", sub: "博物" },
  石炭纪: { short: "石炭", color: "#447378", darkColor: "#78aeb3", sub: "博物" },
  二叠纪: { short: "二叠", color: "#b3432d", darkColor: "#e37b66", sub: "博物" },
  三叠纪: { short: "三叠", color: "#763f7b", darkColor: "#b87bbd", sub: "博物" },
  侏罗纪: { short: "侏罗", color: "#2b6f94", darkColor: "#63aed6", sub: "博物" },
  白垩纪: { short: "白垩", color: "#577a38", darkColor: "#92bd6c", sub: "博物" },
  古近纪: { short: "古近", color: "#b86b35", darkColor: "#e69c65", sub: "博物" },
  新近纪: { short: "新近", color: "#b58b28", darkColor: "#e3bc56", sub: "博物" },
  第四纪: { short: "第四", color: "#8c7a4b", darkColor: "#ccb881", sub: "博物" },
};

const FALLBACK_SEAL: EraSealInfo = {
  short: "古生",
  color: "#8f3d2c",
  darkColor: "#d4a359",
  sub: "博物",
};

export function getEraSeal(era: string): EraSealInfo {
  return ERA_SEAL_MAP[era] ?? FALLBACK_SEAL;
}
