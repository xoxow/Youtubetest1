// 에피소드 JSON 하나 → 영상 하나. 모든 시리즈가 이 틀을 공유한다.
import React from "react";
import { Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import type { Episode } from "./episode";
import { ShortFrame } from "./ShortFrame";
import { Hud } from "./Hud";
import { Caption } from "./Caption";
import { Labels } from "./Labels";
import { CameraRig, cameraAt } from "./CameraRig";
import { computeState, endingAt, mix } from "./StageTimeline";
import { countUp } from "./countUp";
import { formatValue } from "./format";
import { ACCENT } from "./theme";
import { SERIES } from "../series";

export type EpisodeVideoProps = { episode: Episode; safeZone?: boolean; audio?: boolean };

type CaptionCue = { atSec: number; text: string; estimate?: boolean; climax?: boolean };

const captionCues = (ep: Episode): CaptionCue[] => {
  const cues: CaptionCue[] = [{ atSec: 0, text: ep.hook.caption }];
  ep.stages.forEach((s) => s.caption && cues.push({ atSec: s.atSec, text: s.caption, estimate: s.estimate }));
  if (ep.climax) cues.push({ atSec: ep.climax.atSec, text: ep.climax.caption, estimate: ep.climax.estimate, climax: true });
  cues.push({ atSec: endingAt(ep), text: ep.hook.caption });
  return cues.sort((a, b) => a.atSec - b.atSec);
};

export const EpisodeVideo: React.FC<EpisodeVideoProps> = ({ episode: ep, safeZone, audio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const accent = ACCENT[ep.series];
  const mod = SERIES[ep.series];
  const state = computeState(ep, frame, fps);
  const cam = cameraAt(ep, state, frame, durationInFrames);
  const sceneProps = { ep, state, frame, fps, cam, accent };

  // ---- HUD ----
  const fmt = ep.hud?.format ?? "korean";
  const decimals = ep.hud?.decimals ?? 0;
  const idx = state.phase === "stages" ? state.index : -1;
  const stage = state.stage;
  // value가 없는 단계는 직전 값·단위·표시 글자를 그대로 이어받는다
  const hudSource = (i: number) => {
    for (let k = i; k >= 0; k--) if (ep.stages[k].value !== undefined) return ep.stages[k];
    return undefined;
  };
  const src = idx >= 0 ? hudSource(idx) : undefined;
  const prevSrc = idx > 0 ? hudSource(idx - 1) : undefined;
  const unitOf = (s?: typeof stage) => s?.unit ?? ep.hud?.unit ?? "";
  const tr = stage.transitionSec ?? 1.4;
  // 같은 단위일 때만 카운트업. 단위가 바뀌면(mm → 배 → %) 새 값으로 바로 바뀐다
  const sameUnit = prevSrc !== undefined && unitOf(prevSrc) === unitOf(src);
  // 범위·글자 표시("10~30", "밤 8시")는 카운트업하지 않는다. "약 9" 같은 단일 숫자만 카운트업 후 글자로 바뀜
  const textIsNumber = !src?.valueText || /^약 [\d,.]+$/.test(src.valueText);
  const counting = src !== undefined && src === stage && (idx === 0 || sameUnit) && textIsNumber;
  const value =
    src?.value === undefined
      ? 0
      : counting
        ? countUp({
            frame,
            from: stage.countFrom ?? (idx === 0 ? 0 : prevSrc?.value ?? 0),
            to: src.value,
            startFrame: state.startFrame,
            durationFrames: Math.round(tr * fps),
            mode: stage.countMode ?? (fmt === "korean" ? "log" : "linear"),
          })
        : src.value;
  const hudOpacity = state.phase === "stages" ? 1 : 0;
  const pulse = state.phase === "stages" && src === stage ? interpolate(state.localSec, [tr - 0.05, tr + 0.1, tr + 0.4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const unit = unitOf(src ?? stage);
  const countDone = !counting || state.rawT >= 0.999;
  const valueTextNow = countDone ? src?.valueText : undefined;

  let secondary: { text: string; unit?: string; label?: string } | undefined;
  if (state.phase === "stages" && stage.hud2) {
    const h = stage.hud2;
    const prevH = idx > 0 ? ep.stages[idx - 1].hud2 : undefined;
    // 이전·현재 모두 숫자면 카운트업, 아니면 글자를 바로 표시
    const counting = h.value !== undefined && prevH?.value !== undefined && prevH.value !== h.value && state.rawT < 0.999;
    const text = counting ? Math.round(mix(prevH!.value!, h.value!, state.t, true)).toLocaleString("en-US") : h.text ?? (h.value !== undefined ? h.value.toLocaleString("en-US") : "");
    secondary = { text, unit: h.unit, label: h.label };
  }

  // ---- 자막 ----
  const cues = captionCues(ep);
  const sec = frame / fps;
  let cue = cues[0];
  for (const c of cues) if (sec >= c.atSec) cue = c;

  const bg = mod.background?.(sceneProps);

  return (
    <ShortFrame accent={accent} showSafeZone={safeZone} background={bg}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: cam.fov, position: cam.pos.toArray(), near: cam.near, far: cam.far }}
        gl={{ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }}
        style={{ position: "absolute", inset: 0 }}
        // 결정적 렌더링: three.js는 그리는 순서를 물체 id(생성 순서)로 정렬하는데,
        // 병렬 렌더 탭마다 생성 이력이 달라 순서가 바뀐다 → 정렬을 끄고 장면 트리 순서대로 그린다
        onCreated={({ gl }) => {
          gl.sortObjects = false;
        }}
      >
        <CameraRig cam={cam} />
        <mod.Scene {...sceneProps} />
      </ThreeCanvas>

      {/* 비네트: 화면 가장자리를 살짝 어둡게 (영상 느낌) */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />

      {mod.markers ? <Labels cam={cam} markers={mod.markers(sceneProps)} /> : null}

      <Hud
        value={value}
        text={valueTextNow}
        unit={unit}
        label={stage.label}
        accent={accent}
        format={(v) => formatValue(v, fmt, decimals)}
        secondary={secondary}
        opacity={hudOpacity}
        pulse={pulse}
      />

      <Caption
        key={`${cue.atSec}-${cue.text}`}
        text={cue.text}
        startFrame={Math.round(cue.atSec * fps)}
        estimate={cue.estimate}
        accent={cue.climax ? accent : undefined}
      />

      {audio ? <SoundTrack ep={ep} durationInFrames={durationInFrames} fps={fps} /> : null}
    </ShortFrame>
  );
};

/** BGM + 단계 전환 효과음. 오디오는 scripts/make-audio.sh로 합성한 파일(저작권 문제 없음). */
const SoundTrack: React.FC<{ ep: Episode; durationInFrames: number; fps: number }> = ({ ep, durationInFrames, fps }) => (
  <>
    <Html5Audio
      src={staticFile("audio/bgm-pad.wav")}
      volume={(f) => interpolate(f, [0, 10, durationInFrames - 20, durationInFrames], [0, 0.55, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    {ep.stages.map((s, i) => {
      const kind = s.sfx ?? (i === 0 ? "whoosh" : "tick");
      if (kind === "none") return null;
      return (
        <Sequence key={i} from={Math.round(s.atSec * fps)} durationInFrames={Math.round(2 * fps)} layout="none">
          <Html5Audio src={staticFile(`audio/${kind}.wav`)} volume={kind === "boom" ? 0.9 : 0.6} />
        </Sequence>
      );
    })}
    {ep.climax ? (
      <Sequence from={Math.round(ep.climax.atSec * fps)} durationInFrames={Math.round(2 * fps)} layout="none">
        <Html5Audio src={staticFile("audio/boom.wav")} volume={0.9} />
      </Sequence>
    ) : null}
  </>
);
