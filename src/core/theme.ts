// 채널 공통 규격과 색. 모든 시리즈가 이 값을 공유한다.

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/** 유튜브 Shorts UI에 가려지는 영역(px). 핵심 물체·HUD·자막은 이 밖에 둔다. */
export const SAFE_ZONE = {
  bottom: Math.round(VIDEO.height * 0.2), // 하단 약 20%: 제목·설명·음원
  right: 160, // 오른쪽 가장자리: 좋아요·댓글·공유 버튼
  top: 96, // 상단: 검색·메뉴 아이콘
} as const;

export const COLORS = {
  bgTop: "#0b1530",
  bgBottom: "#02060f",
  text: "#ffffff",
  textDim: "rgba(255,255,255,0.72)",
  outline: "rgba(0,0,0,0.85)",
} as const;

export type Series = "stack" | "scale" | "depth" | "journey";

/** 시리즈별 포인트 컬러 1개 (숫자: 골드 / 크기: 그린 / 깊이: 시안 / 여정: 코랄) */
export const ACCENT: Record<Series, string> = {
  stack: "#f5c542",
  scale: "#5ad27a",
  depth: "#3fd6e8",
  journey: "#ff7a6b",
};

export const FONT_FAMILY = "Pretendard";
