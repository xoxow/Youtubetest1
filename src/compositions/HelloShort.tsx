import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { ShortFrame } from "../core/ShortFrame";
import { Hud } from "../core/Hud";
import { Caption } from "../core/Caption";
import { countUp } from "../core/countUp";
import { ACCENT } from "../core/theme";

// 1단계 확인용: 회전하는 정육면체 + HUD(0→1조 카운트업) + 자막.
// 모든 움직임은 frame 번호에서만 계산한다 (Date.now, rAF, Math.random 금지).

const accent = ACCENT.stack;

const SpinningCube: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  return (
    <mesh rotation={[0.5 + t * 0.6, t * 1.1, 0]} position={[0, 0.45, 0]}>
      <boxGeometry args={[1.1, 1.1, 1.1]} />
      <meshStandardMaterial color={accent} roughness={0.45} metalness={0.1} flatShading />
    </mesh>
  );
};

// R3F의 camera prop은 최초 1회만 적용되므로, 매 프레임 위치를 직접 지정한다.
// (2단계에서 CameraRig로 대체 예정)
const CameraDrift: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const camera = useThree((s) => s.camera);
  const t = frame / fps;
  camera.position.set(Math.sin(t * 0.4) * 0.6, 0.6 + Math.sin(t * 0.25) * 0.15, 7);
  camera.lookAt(0, 0.3, 0);
  camera.updateMatrixWorld();
  return null;
};

export const HelloShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const value = countUp({
    frame,
    from: 0,
    to: 1e12,
    startFrame: Math.round(0.5 * fps),
    durationFrames: durationInFrames - Math.round(1.5 * fps),
    mode: "log",
  });


  return (
    <ShortFrame accent={accent}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 40, position: [0, 0.6, 7] }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#6a8cff" />
        <CameraDrift frame={frame} fps={fps} />
        <SpinningCube frame={frame} fps={fps} />
      </ThreeCanvas>
      <Hud value={value} unit="원" label="5만원권으로 쌓으면?" accent={accent} />
      <Caption text="1조 원을 쌓으면?" startFrame={0} />
      <Caption text="얼마나 높을까" startFrame={Math.round(2.5 * fps)} top={1340} />
    </ShortFrame>
  );
};
