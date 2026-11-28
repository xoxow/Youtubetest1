import React from "react";
import { COLORS, SAFE_ZONE } from "./theme";
import { formatKorean } from "./format";

type Props = {
  value: number;
  unit: string;
  label?: string;
  accent: string;
  /** 숫자 표기 방식을 바꾸고 싶을 때 (기본: 한국식 조·억·만) */
  format?: (v: number) => string;
};

/** 화면 상단 고정 수치판. 큰 숫자 + 단위 + 작은 라벨. 모든 시리즈 공통. */
export const Hud: React.FC<Props> = ({ value, unit, label, accent, format = formatKorean }) => (
  <div
    style={{
      position: "absolute",
      top: SAFE_ZONE.top + 40,
      left: 60,
      right: SAFE_ZONE.right,
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
    }}
  >
    <div style={{ display: "flex", alignItems: "baseline", gap: 16, whiteSpace: "nowrap" }}>
      <span
        style={{
          fontSize: 132,
          fontWeight: 800,
          lineHeight: 1,
          color: accent,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -2,
          textShadow: "0 6px 24px rgba(0,0,0,0.5)",
        }}
      >
        {format(value)}
      </span>
      <span style={{ fontSize: 64, fontWeight: 800, color: COLORS.text }}>{unit}</span>
    </div>
    {label ? (
      <div style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: COLORS.textDim }}>{label}</div>
    ) : null}
  </div>
);
