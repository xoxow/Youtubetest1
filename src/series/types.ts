import type React from "react";
import type { Episode } from "../core/episode";
import type { TimelineState } from "../core/StageTimeline";
import type { CameraState } from "../core/CameraRig";
import type { Marker } from "../core/Labels";

export type SceneProps = {
  ep: Episode;
  state: TimelineState;
  frame: number;
  fps: number;
  cam: CameraState;
  accent: string;
};

/** 시리즈 장면 = 3D 장면 + (선택) 이름표 + (선택) 배경색 */
export type SceneModule = {
  Scene: React.FC<SceneProps>;
  markers?: (p: SceneProps) => Marker[];
  /** CSS 배경을 장면이 직접 정할 때 (깊이 시리즈: 깊어질수록 어두워짐) */
  background?: (p: SceneProps) => string | undefined;
};
