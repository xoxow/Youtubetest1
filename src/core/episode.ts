// 에피소드 JSON의 형식. 새 영상 = episodes/에 이 형식의 JSON 하나 추가.
import type { Series } from "./theme";

export type Vec3 = [number, number, number];

/**
 * 카메라 지정 방법 2가지
 * - 직접: { pos, lookAt }
 * - 맞춤: { fit: { center, height } } → 높이 height(m)인 물체가 화면의 "물체 영역"(HUD 아래~자막 위)에 꽉 차게 자동 계산
 */
export type CameraSpec = {
  pos?: Vec3;
  lookAt?: Vec3;
  fit?: {
    center: Vec3;
    height: number;
    /** 좌우 회전(도). 0이면 정면(+z 쪽에서 봄) */
    yawDeg?: number;
    /** 내려다보는 각도(도). 양수면 위에서 봄 */
    pitchDeg?: number;
    /** 물체 영역 대비 크기 비율 (기본 1) */
    zoom?: number;
  };
  fov?: number;
};

export type HudFormat = "korean" | "comma" | "decimal" | "duration";

export type Hud2 = {
  value?: number;
  text?: string;
  unit?: string;
  label?: string;
};

export type Stage = {
  atSec: number;
  /** HUD 숫자. 생략하면 이전 값을 유지 */
  value?: number;
  /** 범위 등 숫자 하나로 표현 못 할 때 HUD에 그대로 표시할 글자 (예: "10~30") */
  valueText?: string;
  unit?: string;
  label?: string;
  /** 자막. 줄바꿈은 \n (한 줄 10자 안팎, 최대 2줄) */
  caption?: string;
  /** true면 자막 옆에 "추정" 표시 */
  estimate?: boolean;
  compare?: string | string[];
  camera: CameraSpec;
  sceneParams?: Record<string, number | string | boolean>;
  countMode?: "linear" | "log";
  /** 카운트업 시작 값 (기본: 직전 단계 값). 같은 단위라도 다른 양일 때 지정 (예: 8.8배(하중) → 10배(크기)는 1부터) */
  countFrom?: number;
  hud2?: Hud2;
  sfx?: "tick" | "whoosh" | "boom" | "none";
  /** 이 단계로 넘어가는 시간(초). 기본 1.4초 */
  transitionSec?: number;
};

export type Source = { claim: string; value?: string; url: string };

export type Episode = {
  id: string;
  series: Series;
  title: string;
  durationSec: number;
  hud?: { format?: HudFormat; decimals?: number; unit?: string };
  hook: { caption: string; previewStage: number };
  stages: Stage[];
  climax?: { atSec: number; caption: string; estimate?: boolean; durationSec?: number };
  /** 루프 엔딩 시작 시각(초). 기본 durationSec - 2 */
  endingAtSec?: number;
  sources: Source[];
  estimates: string[];
  /** 계산으로 나온 값의 계산식 (JSON은 주석이 없어 여기에 남긴다) */
  calc?: string[];
};

/** 렌더 전 데이터 검사: 단계 순서·시간 범위·출처 유무 */
export const validateEpisode = (ep: Episode): string[] => {
  const errors: string[] = [];
  if (!ep.sources?.length) errors.push("sources가 비어 있음 (CLAUDE.md §9)");
  let last = -1;
  ep.stages.forEach((s, i) => {
    if (s.atSec <= last) errors.push(`stage ${i + 1}: atSec가 이전 단계보다 빠름`);
    if (s.atSec >= ep.durationSec) errors.push(`stage ${i + 1}: atSec가 영상 길이를 넘음`);
    last = s.atSec;
    if (s.caption && s.caption.split("\n").length > 2) errors.push(`stage ${i + 1}: 자막이 2줄 초과`);
  });
  if (ep.hook.previewStage < 1 || ep.hook.previewStage > ep.stages.length)
    errors.push("hook.previewStage 범위 오류");
  return errors;
};
