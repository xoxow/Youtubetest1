import type { Series } from "../core/theme";
import type { SceneModule } from "./types";
import { StackSeries } from "./StackScene";
import { DepthSeries } from "./DepthScene";
import { ScaleSeries } from "./ScaleScene";
import { JourneySeries } from "./JourneyScene";

// 시리즈 이름 → 장면. 새 시리즈를 추가할 때만 여기를 고친다.
export const SERIES: Record<Series, SceneModule> = {
  stack: StackSeries,
  scale: ScaleSeries,
  depth: DepthSeries,
  journey: JourneySeries,
};
