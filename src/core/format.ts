// 한국식 큰 수 표기: 1,000,000,000,000 → "1조", 123,400,000,000 → "1,234억"
const UNITS = [
  { v: 1e12, s: "조" },
  { v: 1e8, s: "억" },
  { v: 1e4, s: "만" },
] as const;

const comma = (n: number) => n.toLocaleString("en-US");

/**
 * depth=1: 가장 큰 단위만 ("759억") — 카운트업 중 HUD가 덜덜 떨리지 않게 기본값.
 * depth=2: 바로 아래 단위까지 ("1조 2,000억") — 정지값을 자세히 보여줄 때.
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
