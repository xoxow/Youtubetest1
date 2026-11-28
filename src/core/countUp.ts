import { Easing, interpolate } from "remotion";

type CountUpOptions = {
  frame: number;
  from: number;
  to: number;
  startFrame: number;
  durationFrames: number;
  /** "log": 자릿수가 일정한 속도로 늘어난다 (1 → 1조처럼 범위가 클 때). */
  mode?: "linear" | "log";
};

/** 프레임 번호만으로 계산하는 카운트업 값. 같은 프레임이면 항상 같은 값. */
export const countUp = ({ frame, from, to, startFrame, durationFrames, mode = "linear" }: CountUpOptions) => {
  const t = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  if (t >= 1) return to; // 최종 정지값은 정확히 목표값
  if (mode === "log") {
    const a = Math.log10(Math.max(from, 1));
    const b = Math.log10(Math.max(to, 1));
    return t <= 0 ? from : Math.pow(10, a + (b - a) * t);
  }
  return from + (to - from) * t;
};
