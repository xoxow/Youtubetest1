// [크기] 이게 커지면 — 물체를 배율만큼 키우고, 고정 크기 기준물(돌멩이·사람)과 나란히 비교
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { SceneModule, SceneProps } from "./types";
import { compareOpacity, sceneParam } from "../core/StageTimeline";
import { Person } from "../core/compare/models";
import type { Marker } from "../core/Labels";

const ANT_LEN = 0.005; // 기준 몸길이 5mm [추정: 흔한 개미 대표값]
const PERSON_X = 1.45;

/** 로우폴리 개미. 몸길이 1 기준으로 만들고 scale로 키운다. sag=1이면 몸이 바닥에 주저앉는다 */
const Ant: React.FC<{ length: number; sag: number; frame: number; accent: string }> = ({ length, sag, frame }) => {
  const body = "#7a2e1c";
  const dark = "#4a1a10";
  const bodyY = THREE.MathUtils.lerp(0.17, 0.045, sag);
  const legSpread = THREE.MathUtils.lerp(0, 1.1, sag);
  const step = Math.sin(frame * 0.35) * (1 - sag) * 0.12;
  const mat = (c: string) => <meshStandardMaterial color={c} roughness={0.45} metalness={0.15} flatShading />;
  const legs: { x: number; side: number; phase: number }[] = [];
  [0.2, 0.1, 0.0].forEach((x, i) => [-1, 1].forEach((side) => legs.push({ x, side, phase: (i + (side > 0 ? 1 : 0)) % 2 })));
  return (
    <group scale={[length, length, length]}>
      <group position={[0, bodyY, 0]}>
        {/* 머리 · 가슴 · 배 */}
        <mesh position={[0.36, 0.03, 0]} scale={[1.05, 0.9, 1]}>
          <icosahedronGeometry args={[0.1, 1]} />
          {mat(body)}
        </mesh>
        <mesh position={[0.12, 0.02, 0]} scale={[1.7, 0.9, 0.85]}>
          <icosahedronGeometry args={[0.075, 1]} />
          {mat(body)}
        </mesh>
        <mesh position={[-0.02, 0.0, 0]}>
          <icosahedronGeometry args={[0.035, 0]} />
          {mat(dark)}
        </mesh>
        <mesh position={[-0.26, 0.04, 0]} scale={[1.45, 1.05, 1.1]}>
          <icosahedronGeometry args={[0.14, 1]} />
          {mat(dark)}
        </mesh>
        {/* 더듬이 */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.47, 0.1, s * 0.05]} rotation={[s * 0.5, 0, -0.7]}>
            <cylinderGeometry args={[0.008, 0.008, 0.2, 4]} />
            {mat(dark)}
          </mesh>
        ))}
        {/* 턱 */}
        {[-1, 1].map((s) => (
          <mesh key={`m${s}`} position={[0.47, -0.03, s * 0.035]} rotation={[0, s * 0.4, Math.PI / 2]}>
            <coneGeometry args={[0.018, 0.08, 4]} />
            {mat(dark)}
          </mesh>
        ))}
      </group>
      {/* 다리 6개: 위쪽 마디 + 아래 마디 */}
      {legs.map(({ x, side, phase }, i) => {
        const swing = (phase ? step : -step) + (x - 0.1) * 1.2;
        const hipY = bodyY;
        const knee = new THREE.Vector3(x + swing * 0.3, hipY + 0.07 - sag * 0.05, side * (0.16 + legSpread * 0.2));
        const foot = new THREE.Vector3(x + swing * 0.6 + (x - 0.1) * 0.6, 0, side * (0.3 + legSpread * 0.35));
        const hip = new THREE.Vector3(x, hipY, side * 0.03);
        return (
          <group key={i}>
            <Segment a={hip} b={knee} r={0.012} color={body} />
            <Segment a={knee} b={foot} r={0.009} color={dark} />
          </group>
        );
      })}
    </group>
  );
};

const up = new THREE.Vector3(0, 1, 0);
const Segment: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; color: string }> = ({ a, b, r, color }) => {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 5]} />
      <meshStandardMaterial color={color} roughness={0.5} flatShading />
    </mesh>
  );
};

/**
 * 개미가 머리 위로 든 짐(상자). mass = 개미 체중 대비 질량 배수.
 * 개미와 같은 밀도라고 가정하고, 개미 부피 ≈ 몸길이³ × 0.02 로 잡아 한 변 길이를 정한다 [추정: 시각화용]
 */
const ANT_VOLUME_K = 0.02;
const Cargo: React.FC<{ length: number; mass: number; sag: number; accent: string }> = ({ length, mass, sag, accent }) => {
  if (mass <= 0.0001) return null;
  const edge = Math.cbrt(mass * ANT_VOLUME_K);
  const y = THREE.MathUtils.lerp(0.3, 0.12, sag);
  return (
    <group scale={[length, length, length]} position={[0.4 * length, (y + edge / 2) * length, 0]} rotation={[0.15, 0.4, -0.1]}>
      <mesh>
        <boxGeometry args={[edge, edge, edge]} />
        <meshStandardMaterial color={accent} roughness={0.6} flatShading />
      </mesh>
    </group>
  );
};

/** 크기가 고정된 돌멩이 (1mm~10cm): 개미가 커질수록 상대적으로 작아져 보이는 기준 */
const Pebbles: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 260;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const tier = i % 3; // 0: mm급, 1: cm급, 2: 10cm급
      const sz = [0.0012, 0.012, 0.09][tier] * (0.5 + random(`peb-s-${i}`));
      const rad = [0.03, 0.4, 4][tier] * Math.sqrt(random(`peb-r-${i}`)) + [0.004, 0.05, 0.7][tier];
      // 카메라 쪽(+z 앞)을 피해 뒤쪽 반원과 옆에만 배치 → 렌즈 앞을 가리지 않게
      const a = Math.PI * (0.92 + random(`peb-a-${i}`) * 1.16);
      o.position.set(Math.cos(a) * rad, sz * 0.25, Math.sin(a) * rad);
      o.rotation.set(random(`peb-x-${i}`) * 3, random(`peb-y-${i}`) * 3, 0);
      o.scale.set(sz, sz * 0.6, sz * 0.9);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color().setHSL(0.08, 0.15, 0.32 + random(`peb-c-${i}`) * 0.25));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" flatShading roughness={1} />
    </instancedMesh>
  );
};

const Scene: React.FC<SceneProps> = (props) => {
  const { ep, state, frame, accent } = props;
  const scale = sceneParam(ep, state, "scale", 1, true);
  const sag = sceneParam(ep, state, "sag", 0);
  const cargo = sceneParam(ep, state, "cargo", 0, false);
  const L = ANT_LEN * scale;
  return (
    <>
      <hemisphereLight args={["#e6f0ff", "#3a2a1a", 0.9]} />
      <directionalLight position={[2, 5, 3]} intensity={2.3} />
      <directionalLight position={[-3, 2, -2]} intensity={0.45} color="#9fb5ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial color="#3b2f25" roughness={1} />
      </mesh>
      <Pebbles />
      <Ant length={L} sag={sag} frame={frame} accent={accent} />
      <Cargo length={L} mass={cargo} sag={sag} accent={accent} />
      <Person opacity={compareOpacity(state, "person")} position={[PERSON_X, 0, -0.1]} />
    </>
  );
};

const markers = (p: SceneProps): Marker[] => {
  const scale = sceneParam(p.ep, p.state, "scale", 1, true);
  const L = ANT_LEN * scale;
  return [{ id: "person", pos: [PERSON_X + 0.25, 1.7, -0.1], text: "사람 170cm", opacity: compareOpacity(p.state, "person"), estimate: true }].concat(
    scale < 1.5 ? [{ id: "ant", pos: [L * 0.6, L * 0.3, 0], text: "개미", opacity: 1, estimate: false }] : [],
  ) as Marker[];
};

export const ScaleSeries: SceneModule = { Scene, markers };
