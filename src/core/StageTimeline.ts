// 단계 데이터 + 프레임 번호 → 그 프레임의 상태. 순수 함수라 같은 프레임이면 항상 같은 결과.
import { Easing, interpolate } from "remotion";
import type { Episode, Stage } from "./episode";

export type Phase = "hook" | "stages" | "ending";

export type TimelineState = {
  phase: Phase;
  /** 현재 단계 번호(0부터). 훅에서는 미리보기 단계 */
  index: number;
  stage: Stage;
  prev: Stage;
  /** prev → stage 전환 진행도 (이징 적용, 0~1) */
  t: number;
  /** 이징 없는 진행도 */
  rawT: number;
  /** 현재 단계 시작 후 경과 초 */
  localSec: number;
  /** 현재 단계가 시작된 프레임 */
  startFrame: number;
  sec: number;
};

const DEFAULT_TRANSITION = 1.4;
const ease = Easing.inOut(Easing.cubic);

export const endingAt = (ep: Episode) => ep.endingAtSec ?? ep.durationSec - 2;

export const stageIndexAt = (ep: Episode, sec: number) => {
  let idx = -1;
  for (let i = 0; i < ep.stages.length; i++) if (sec >= ep.stages[i].atSec) idx = i;
  return idx;
};

export const computeState = (ep: Episode, frame: number, fps: number): TimelineState => {
  const sec = frame / fps;
  const preview = ep.stages[ep.hook.previewStage - 1];
  const previewIdx = ep.hook.previewStage - 1;
  const idx = stageIndexAt(ep, sec);

  // 훅: 최종 결과(미리보기 단계)를 먼저 보여준다
  if (idx < 0) {
    return { phase: "hook", index: previewIdx, stage: preview, prev: preview, t: 1, rawT: 1, localSec: sec, startFrame: 0, sec };
  }

  // 루프 엔딩: 마지막 단계 → 훅 장면으로 되돌아가 첫 프레임과 이어지게
  const endSec = endingAt(ep);
  if (sec >= endSec) {
    const last = ep.stages[ep.stages.length - 1];
    const dur = ep.durationSec - endSec;
    const rawT = interpolate(sec, [endSec, endSec + dur * 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { phase: "ending", index: previewIdx, stage: preview, prev: last, t: ease(rawT), rawT, localSec: sec - endSec, startFrame: Math.round(endSec * fps), sec };
  }

  const stage = ep.stages[idx];
  // 첫 단계는 훅에서 "컷"으로 전환 (전환 없이 바로)
  const prev = idx === 0 ? stage : ep.stages[idx - 1];
  const tr = stage.transitionSec ?? DEFAULT_TRANSITION;
  const rawT = idx === 0 ? 1 : interpolate(sec, [stage.atSec, stage.atSec + tr], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { phase: "stages", index: idx, stage, prev, t: ease(rawT), rawT, localSec: sec - stage.atSec, startFrame: Math.round(stage.atSec * fps), sec };
};

/** 숫자 보간. log=true면 자릿수 공간에서 보간 (크기가 수천 배 바뀔 때 자연스럽게) */
export const mix = (a: number, b: number, t: number, log = false) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  if (log && a > 0 && b > 0) return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);
  return a + (b - a) * t;
};

/** 직전 단계 값을 이어받는 값 찾기 (value를 생략한 단계는 이전 값 유지) */
export const resolvedValue = (ep: Episode, stageIdx: number): number | undefined => {
  for (let i = stageIdx; i >= 0; i--) if (ep.stages[i].value !== undefined) return ep.stages[i].value;
  return undefined;
};

/** sceneParams 숫자 하나를 prev→stage로 보간. 단계에 없으면 이전 단계 값을 이어받는다. */
export const sceneParam = (ep: Episode, state: TimelineState, key: string, fallback: number, log = false) => {
  const find = (s: Stage) => {
    const i = ep.stages.indexOf(s);
    for (let k = i; k >= 0; k--) {
      const v = ep.stages[k].sceneParams?.[key];
      if (typeof v === "number") return v;
    }
    return fallback;
  };
  return mix(find(state.prev), find(state.stage), state.t, log);
};

/** 현재 단계까지 등장한 비교 대상(compare) 목록과 각 불투명도 */
export const compareOpacity = (state: TimelineState, name: string) => {
  const has = (s: Stage) => (Array.isArray(s.compare) ? s.compare : s.compare ? [s.compare] : []).includes(name);
  const a = has(state.prev) ? 1 : 0;
  const b = has(state.stage) ? 1 : 0;
  return mix(a, b, state.t);
};
