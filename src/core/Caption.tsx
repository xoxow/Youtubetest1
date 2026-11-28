import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SAFE_ZONE } from "./theme";

type Props = {
  text: string;
  /** 자막이 나타나는 프레임 (등장 애니메이션 기준점) */
  startFrame: number;
  /** true면 자막 옆에 작게 "추정" 표시 (CLAUDE.md §9) */
  estimate?: boolean;
  /** 화면 위에서부터의 세로 위치(px). 기본은 세이프존 위쪽. */
  top?: number;
  /** 강조 자막 (클라이맥스): 포인트 컬러 테두리 */
  accent?: string;
};

const ENTER = 8; // 등장에 걸리는 프레임 수

/** 큰 자막: 한 줄 10자 안팎, 최대 2줄. 외곽선 + 반투명 배경. */
export const Caption: React.FC<Props> = ({ text, startFrame, estimate = false, top, accent }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [startFrame, startFrame + ENTER], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });
  if (frame < startFrame) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: SAFE_ZONE.right,
        top: top ?? 1920 - SAFE_ZONE.bottom - 360,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(1, t * 1.5),
        // transform 대신 위치 이동만 (결정적 캡처를 위해 별도 합성 레이어를 만들지 않는다)
        marginTop: Math.round((1 - t) * 30),
      }}
    >
      <div
        style={{
          position: "relative",
          maxWidth: "100%",
          padding: "18px 34px",
          borderRadius: 28,
          background: "rgba(0,0,0,0.42)",
          border: accent ? `5px solid ${accent}` : "none",
          fontSize: 92,
          fontWeight: 800,
          lineHeight: 1.18,
          textAlign: "center",
          wordBreak: "keep-all",
          whiteSpace: "pre-line",
          color: COLORS.text,
          WebkitTextStroke: `10px ${COLORS.outline}`,
          paintOrder: "stroke fill",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {text}
        {estimate ? (
          <span
            style={{
              marginLeft: 14,
              fontSize: 34,
              fontWeight: 700,
              verticalAlign: "super",
              WebkitTextStroke: "0px transparent",
              color: COLORS.textDim,
            }}
          >
            추정
          </span>
        ) : null}
      </div>
    </div>
  );
};
