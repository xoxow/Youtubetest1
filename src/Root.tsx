import React from "react";
import { Composition } from "remotion";
import { HelloShort } from "./compositions/HelloShort";
import { VIDEO } from "./core/theme";

export const RemotionRoot: React.FC = () => (
  <>
    {/* 1단계 확인용 5초 테스트 영상 */}
    <Composition
      id="HelloShort"
      component={HelloShort}
      durationInFrames={5 * VIDEO.fps}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  </>
);
