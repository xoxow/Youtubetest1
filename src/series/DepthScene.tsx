// [깊이] 끝까지 가면 — 하강 카메라, 깊이에 따라 빛·안개가 바뀐다
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { random } from "remotion";
import type { SceneModule, SceneProps } from "./types";
import { compareOpacity, sceneParam } from "../core/StageTimeline";
import { Diver, DumboOctopus, Mountain, Snailfish } from "../core/compare/models";
import type { Marker } from "../core/Labels";

// 챌린저 해연 10,935m (Greenaway et al. 2021), 에베레스트 8,848.86m
const BOTTOM = 10935;
const EVEREST = 8848.86;

// 깊이별 물 색 (표층 파랑 → 200m 남색 → 1,000m 이하 거의 검정). 깊이 로그 기준 보간
const STOPS: [number, string][] = [
  [0, "#2a8fc4"],
  [40, "#1c6fa6"],
  [200, "#0b2f5a"],
  [600, "#061a33"],
  [1000, "#020914"],
  [4000, "#010409"],
  [11000, "#000205"],
];

export const waterColor = (depth: number) => {
  const d = Math.max(depth, 0);
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [d0, c0] = STOPS[i];
    const [d1, c1] = STOPS[i + 1];
    if (d <= d1) {
      const t = (Math.log1p(d) - Math.log1p(d0)) / (Math.log1p(d1) - Math.log1p(d0));
      return new THREE.Color(c0).lerp(new THREE.Color(c1), THREE.MathUtils.clamp(t, 0, 1));
    }
  }
  return new THREE.Color(STOPS[STOPS.length - 1][1]);
};

const DIAGRAM_BG = new THREE.Color("#0a1630");

/** 장면 상태 → 현재 깊이(m), 단면도 모드 정도(0~1) */
const read = (p: SceneProps) => {
  const depth = sceneParam(p.ep, p.state, "depth_m", 40);
  const diagram = sceneParam(p.ep, p.state, "diagram", 0);
  return { depth, diagram };
};

/** 해구 단면: 바깥 해저 약 6,000m → 가운데 바닥 10,935m (모양은 단순화) */
const Trench: React.FC<{ opacity: number }> = ({ opacity }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const W = 60000;
    s.moveTo(-W, -6000);
    s.lineTo(-14000, -6000);
    s.lineTo(-2500, -BOTTOM + 200);
    s.lineTo(-1600, -BOTTOM);
    s.lineTo(1600, -BOTTOM);
    s.lineTo(2500, -BOTTOM + 200);
    s.lineTo(14000, -6000);
    s.lineTo(W, -6000);
    s.lineTo(W, -14000);
    s.lineTo(-W, -14000);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 40000, bevelEnabled: false });
    g.translate(0, 0, -20000);
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#565d6b" roughness={1} flatShading transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
};

/** 바닥의 바위 (시드 고정 난수로 배치 → 매번 같은 결과) */
const Rocks: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 60;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const r = 2 + random(`rock-r-${i}`) * 40;
      const a = random(`rock-a-${i}`) * Math.PI * 2;
      const s = 0.3 + random(`rock-s-${i}`) * 2.2;
      o.position.set(Math.cos(a) * r, -BOTTOM + s * 0.3, Math.sin(a) * r);
      o.rotation.set(random(`rock-x-${i}`) * 3, random(`rock-y-${i}`) * 3, 0);
      o.scale.set(s, s * 0.6, s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#6b7280" flatShading roughness={1} />
    </instancedMesh>
  );
};

/** 마린 스노(떠다니는 입자): 카메라 주변 상자 안에서 카메라가 내려갈수록 위로 흘러간다 */
const MarineSnow: React.FC<{ props: SceneProps; opacity: number }> = ({ props, opacity }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 400;
  const { cam, frame } = props;
  const box = Math.min(Math.max(cam.distance * 1.6, 4), 80);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = cam.lookAt;
    for (let i = 0; i < N; i++) {
      const rx = random(`snow-x-${i}`);
      const ry = random(`snow-y-${i}`);
      const rz = random(`snow-z-${i}`);
      // 상자 안 상대 위치 + 카메라 깊이에 따라 순환
      const drift = frame * 0.002 * (0.5 + random(`snow-v-${i}`));
      const fy = (((ry + c.y / box + drift) % 1) + 1) % 1;
      o.position.set(c.x + (rx - 0.5) * box, c.y + (fy - 0.5) * box, c.z + (rz - 0.5) * box);
      const s = box * 0.0025 * (0.5 + random(`snow-s-${i}`));
      o.scale.set(s, s, s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  if (opacity <= 0.01) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#cfe8ff" transparent opacity={0.55 * opacity} />
    </instancedMesh>
  );
};

/** 안개 색·거리를 깊이에 맞춰 매 프레임 갱신 */
const WaterFog: React.FC<{ color: THREE.Color; far: number }> = ({ color, far }) => {
  const scene = useThree((s) => s.scene);
  if (!scene.fog) scene.fog = new THREE.Fog(color, 0, far);
  const fog = scene.fog as THREE.Fog;
  fog.color.copy(color);
  fog.near = far * 0.05;
  fog.far = far;
  return null;
};

const Scene: React.FC<SceneProps> = (props) => {
  const { state, frame, cam } = props;
  const { depth, diagram } = read(props);
  const water = waterColor(depth);
  const fogColor = water.clone().lerp(DIAGRAM_BG, diagram);
  // 물이 맑은 표층은 멀리까지, 깊을수록(입자 많음 가정 없이) 화면 구성용으로 가깝게. 단면도에선 안개 제거
  const fogFar = THREE.MathUtils.lerp(Math.max(cam.distance * 4, 30), cam.distance * 1000, diagram);
  const sun = Math.exp(-depth / 70) * (1 - diagram) + diagram * 1.2;
  const lamp = THREE.MathUtils.clamp((depth - 300) / 700, 0, 1) * (1 - diagram);
  const op = (n: string) => compareOpacity(state, n);
  const everest = sceneParam(props.ep, state, "everest", 0);
  const wiggle = Math.sin(frame * 0.25);

  return (
    <>
      <WaterFog color={fogColor} far={fogFar} />
      <ambientLight intensity={0.25 + 0.5 * diagram} color="#9fc6ff" />
      <directionalLight position={[2, 10, 3]} intensity={2.4 * sun} color="#bfe4ff" />
      {/* 깊은 곳: 카메라에 붙은 조명(잠수정 라이트) */}
      <pointLight position={cam.pos.toArray()} intensity={lamp * 2.2} distance={cam.distance * 8} decay={0} color="#e8f3ff" />

      {/* 해수면 (아래에서 올려다본 빛나는 면) — 하강 중에만 */}
      {diagram < 0.99 ? (
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[200000, 200000]} />
          <meshBasicMaterial color="#9fe3ff" transparent opacity={0.35 * (1 - diagram)} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {/* 단면도: 해수면 선 + 물 영역 */}
      {diagram > 0.01 ? (
        <group position={[0, 0, 20010]}>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[120000, 140]} />
            <meshBasicMaterial color="#9fe3ff" transparent opacity={diagram} fog={false} />
          </mesh>
          <mesh position={[0, -7000, -5]}>
            <planeGeometry args={[120000, 14000]} />
            <meshBasicMaterial color="#1d6fa8" transparent opacity={0.22 * diagram} fog={false} depthWrite={false} />
          </mesh>
        </group>
      ) : null}

      <Trench opacity={1} />
      <Rocks />
      <MarineSnow props={props} opacity={1 - diagram} />

      <Diver opacity={op("diver")} position={[1.4, -40, 0]} />
      <Diver opacity={op("recordDiver")} position={[1.2, -332.35, 0]} color="#ff9f68" />
      <DumboOctopus opacity={op("dumbo")} position={[0.25, -6957, 0]} wiggle={wiggle} />
      <Snailfish opacity={op("snailfish")} position={[0.2, -8178, 0]} wiggle={wiggle} />

      {/* 클라이맥스: 바닥에 에베레스트를 세우면 */}
      {everest > 0.01 ? (
        <group>
          <Mountain height={EVEREST} radius={2100} position={[0, -BOTTOM, 0]} snow opacity={everest} color="#7a8294" seg={6} />
          {/* 남는 2,086m 표시 막대 */}
          <mesh position={[2300, -(BOTTOM - EVEREST) / 2, 0]}>
            <boxGeometry args={[120, BOTTOM - EVEREST, 120]} />
            <meshBasicMaterial color={props.accent} transparent opacity={everest} toneMapped={false} />
          </mesh>
        </group>
      ) : null}
    </>
  );
};

const markers = (p: SceneProps): Marker[] => {
  const { state } = p;
  const { diagram } = read(p);
  const op = (n: string) => compareOpacity(state, n);
  const everest = sceneParam(p.ep, state, "everest", 0);
  return [
    { id: "diver", pos: [2.4, -39.6, 0], text: "레저 스쿠버 한계", opacity: op("diver") },
    { id: "rec", pos: [2.2, -332, 0], text: "기록 332.35m", opacity: op("recordDiver") },
    { id: "dumbo", pos: [0.45, -6956.8, 0], text: "덤보문어", opacity: op("dumbo") },
    { id: "snail", pos: [0.4, -8178, 0], text: "마리아나 꼼치", opacity: op("snailfish") },
    { id: "sea", pos: [-6500, 0, 20010], text: "해수면 0m", opacity: diagram, side: "left" },
    { id: "bottom", pos: [-1600, -BOTTOM, 0], text: "바닥 10,935m", opacity: diagram, side: "left" },
    { id: "everest", pos: [-150, -BOTTOM + EVEREST - 300, 0], text: "에베레스트 꼭대기", opacity: everest, side: "left" },
    { id: "gap", pos: [2400, -(BOTTOM - EVEREST) / 2, 0], text: "약 2,086m", opacity: everest, color: p.accent },
  ];
};

const background = (p: SceneProps) => {
  const { depth, diagram } = read(p);
  const c = waterColor(depth).lerp(DIAGRAM_BG, diagram);
  const top = c.clone().multiplyScalar(1.35).getStyle();
  return `linear-gradient(180deg, ${top} 0%, ${c.getStyle()} 100%)`;
};

export const DepthSeries: SceneModule = { Scene, markers, background };
