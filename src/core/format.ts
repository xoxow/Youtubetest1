// HUD 숫자 표기
import type { HudFormat } from "./episode";

const UNITS = [
  { v: 1e12, s: "조" },
  { v: 1e8, s: "억" },
  { v: 1e4, s: "만" },
] as const;

const comma = (n: number) => n.toLocaleString("en-US");

/**
 * 한국식 큰 수: 1,000,000,000,000 → "1조"
 * depth=1: 가장 큰 단위만 ("759억") — 카운트업 중 HUD가 덜덜 떨리지 않게 기본값.
 * depth=2: 바로 아래 단위까지 ("1조 2,000억")
 */
export const formatKorean = (value: number, depth: 1 | 2 = 1): string => {
  const n = Math.floor(Math.max(0, value));
  for (let i = 0; i < UNITS.length; i++) {
    const { v, s } = UNITS[i];
    if (n >= v) {
      const head = Math.floor(n / v);
      const next = UNITS[i + 1];
      const rest = next ? Math.floor((n % v) / next.v) : n % v;
      if (rest === 0 || depth === 1) return `${comma(head)}${s}`;
      return next ? `${comma(head)}${s} ${comma(rest)}${next.s}` : `${comma(head)}${s} ${comma(rest)}`;
    }
  }
  return comma(n);
};

/** 초 → "9초" / "30분" / "5시간" / "1시간 30분" */
export const formatDuration = (sec: number): string => {
  const s = Math.round(sec);
  if (s < 60) return `${s}초`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}분`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm === 0 ? `${h}시간` : `${h}시간 ${rm}분`;
};

export const formatValue = (v: number, format: HudFormat = "korean", decimals = 0): string => {
  switch (format) {
    case "comma":
      return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    case "decimal":
      return v.toFixed(decimals);
    case "duration":
      return formatDuration(v);
    default:
      return formatKorean(v);
  }
};
