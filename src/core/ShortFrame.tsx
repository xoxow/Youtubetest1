import React from "react";
import { AbsoluteFill, getRemotionEnvironment } from "remotion";
import { COLORS, SAFE_ZONE, FONT_FAMILY } from "./theme";
import { loadFonts } from "./fonts";

loadFonts();

type Props = {
  accent: string;
  children: React.ReactNode;
  /** 지정하지 않으면 Studio 미리보기에서만 켜지고 렌더 시엔 꺼진다. */
  showSafeZone?: boolean;
  /** 배경 CSS를 장면이 직접 정할 때 */
  background?: string;
};

/** 1080×1920 캔버스: 남색 그라데이션 배경 + (개발용) 세이프존 가이드. */
export const ShortFrame: React.FC<Props> = ({ accent, children, showSafeZone, background }) => {
  const guide = showSafeZone ?? !getRemotionEnvironment().isRendering;
  return (
    <AbsoluteFill
      style={{
        background: background ?? `radial-gradient(120% 70% at 50% 30%, ${COLORS.bgTop} 0%, ${COLORS.bgBottom} 100%)`,
        fontFamily: FONT_FAMILY,
        color: COLORS.text,
        overflow: "hidden",
      }}
    >
      {/* 포인트 컬러를 아주 옅게 깔아 시리즈 구분 */}
      <AbsoluteFill
        style={{ background: `radial-gradient(60% 35% at 50% 12%, ${accent}14 0%, transparent 100%)` }}
      />
      {children}
      {guide ? <SafeZoneGuide /> : null}
    </AbsoluteFill>
  );
};

const hatch = "repeating-linear-gradient(45deg, rgba(255,60,60,0.28) 0 12px, rgba(255,60,60,0.10) 12px 24px)";

const SafeZoneGuide: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE_ZONE.top, background: hatch }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: SAFE_ZONE.bottom, background: hatch }} />
    <div
      style={{
        position: "absolute",
        right: 0,
        top: SAFE_ZONE.top,
        bottom: SAFE_ZONE.bottom,
        width: SAFE_ZONE.right,
        background: hatch,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 24,
        bottom: SAFE_ZONE.bottom + 12,
        fontSize: 28,
        color: "rgba(255,120,120,0.95)",
        fontWeight: 700,
      }}
    >
      SAFE ZONE GUIDE (렌더 시 꺼짐)
    </div>
  </AbsoluteFill>
);
