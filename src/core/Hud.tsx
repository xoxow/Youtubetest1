import React from "react";
import { COLORS, SAFE_ZONE } from "./theme";
import { formatKorean } from "./format";

type Props = {
  value?: number;
  /** 지정하면 숫자 대신 이 글자를 표시 (범위 표기 등) */
  text?: string;
  unit: string;
  label?: string;
  accent: string;
  format?: (v: number) => string;
  /** 보조 수치 한 줄 (예: 깊이 HUD 아래 수압) */
  secondary?: { text: string; unit?: string; label?: string };
  opacity?: number;
  /** 값이 바뀌는 순간 살짝 커지는 효과 (0~1) */
  pulse?: number;
};

/** 화면 상단 고정 수치판. 큰 숫자 + 단위 + 작은 라벨. 모든 시리즈 공통. */
export const Hud: React.FC<Props> = ({ value = 0, text, unit, label, accent, format = (v) => formatKorean(v), secondary, opacity = 1, pulse = 0 }) =>
  opacity <= 0 ? null : (
  <div
    style={{
      position: "absolute",
      top: SAFE_ZONE.top + 40,
      left: 60,
      right: SAFE_ZONE.right,
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      opacity,
    }}
  >
    {/* transform 대신 글자 크기로 강조 (transform 레이어는 헤드리스 캡처에서 갱신이 늦어 프레임이 흔들릴 수 있음) */}
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap", height: 140 }}>
      <span
        style={{
          fontSize: Math.round(132 * (1 + pulse * 0.06)),
          fontWeight: 800,
          lineHeight: 1,
          color: accent,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -2,
          textShadow: "0 6px 24px rgba(0,0,0,0.55)",
        }}
      >
        {text ?? format(value)}
      </span>
      <span style={{ fontSize: 64, fontWeight: 800, color: COLORS.text, textShadow: "0 4px 16px rgba(0,0,0,0.6)" }}>{unit}</span>
    </div>
    {label ? (
      <div style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: COLORS.textDim, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>{label}</div>
    ) : null}
    {secondary ? (
      <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 10, whiteSpace: "nowrap", textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>
        {secondary.label ? <span style={{ fontSize: 36, fontWeight: 700, color: COLORS.textDim }}>{secondary.label}</span> : null}
        <span style={{ fontSize: 56, fontWeight: 800, color: COLORS.text, fontVariantNumeric: "tabular-nums" }}>{secondary.text}</span>
        {secondary.unit ? <span style={{ fontSize: 36, fontWeight: 700, color: COLORS.textDim }}>{secondary.unit}</span> : null}
      </div>
    ) : null}
  </div>
);
