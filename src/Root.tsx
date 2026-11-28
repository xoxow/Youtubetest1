import React from "react";
import { Composition } from "remotion";
import { HelloShort } from "./compositions/HelloShort";
import { EpisodeVideo, type EpisodeVideoProps } from "./core/EpisodeVideo";
import { validateEpisode, type Episode } from "./core/episode";
import { VIDEO } from "./core/theme";
import { EPISODES } from "./episodes";

export const RemotionRoot: React.FC = () => (
  <>
    {/* 1단계 확인용 5초 테스트 영상 */}
    <Composition id="HelloShort" component={HelloShort} durationInFrames={5 * VIDEO.fps} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />

    {/* 에피소드: src/episodes/*.json 마다 Composition 하나 (id = JSON의 id) */}
    {EPISODES.map((ep: Episode) => {
      const errors = validateEpisode(ep);
      if (errors.length) throw new Error(`[${ep.id}] ${errors.join(" / ")}`);
      return (
        <Composition
          key={ep.id}
          id={ep.id}
          component={EpisodeVideo as React.FC<Record<string, unknown>>}
          durationInFrames={Math.round(ep.durationSec * VIDEO.fps)}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
          defaultProps={{ episode: ep, audio: true } satisfies EpisodeVideoProps}
        />
      );
    })}
  </>
);
