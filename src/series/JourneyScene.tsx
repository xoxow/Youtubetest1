// [여정] ○○의 시점 — 경로(CatmullRomCurve3)를 따라 이동하는 주인공 + 단계별 장소
import React, { useMemo } from "react";
import * as THREE from "three";
import type { SceneModule, SceneProps } from "./types";
import { sceneParam } from "../core/StageTimeline";
import type { Marker } from "../core/Labels";

// 단순화한 상체 모형 (단위 m). 장기 위치·크기는 알아보기 쉬운 도식
const P = {
  mouth: new THREE.Vector3(0.0, 1.49, 0.07),
  brain: new THREE.Vector3(0, 1.63, 0.0),
  stomach: new THREE.Vector3(-0.07, 1.06, 0.03),
  gutCenter: new THREE.Vector3(0.0, 0.86, 0.03),
};

/** 커피가 지나가는 길: 입 → 식도 → 위 → 소장(구불구불) → 혈관 → 뇌 */
const buildPath = () => {
  const pts: THREE.Vector3[] = [
    P.mouth.clone(),
    new THREE.Vector3(0.0, 1.42, 0.03),
    new THREE.Vector3(-0.01, 1.3, 0.0),
    new THREE.Vector3(-0.03, 1.18, 0.0),
    new THREE.Vector3(-0.06, 1.1, 0.02),
    P.stomach.clone(),
    new THREE.Vector3(-0.01, 1.02, 0.04),
    new THREE.Vector3(0.04, 0.98, 0.04),
  ];
  // 소장: 좌우로 굽이치며 내려간다
  for (let i = 0; i < 8; i++) {
    const y = 0.95 - i * 0.022;
    const x = (i % 2 === 0 ? -1 : 1) * 0.08;
    pts.push(new THREE.Vector3(x, y, 0.04 + (i % 2) * 0.015));
  }
  // 혈관: 위로 올라가 뇌로
  pts.push(new THREE.Vector3(0.1, 0.82, 0.02));
  pts.push(new THREE.Vector3(0.11, 1.0, 0.0));
  pts.push(new THREE.Vector3(0.07, 1.28, -0.01));
  pts.push(new THREE.Vector3(0.05, 1.45, -0.01));
  pts.push(new THREE.Vector3(0.02, 1.57, 0.0));
  pts.push(P.brain.clone());
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
};

// 경로 위 구간 (0~1): 이 값들은 JSON의 pathT와 맞춘다
export const SEG = { esophagusEnd: 0.17, stomach: 0.24, gutStart: 0.33, gutEnd: 0.74, brain: 1 };

const Body: React.FC = () => (
  <group>
    <mesh position={[0, 1.6, 0]}>
      <icosahedronGeometry args={[0.115, 2]} />
      <meshStandardMaterial color="#9fb8ff" transparent opacity={0.1} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.43, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 0.12, 10]} />
      <meshStandardMaterial color="#9fb8ff" transparent opacity={0.1} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.05, 0]} scale={[1, 1, 0.6]}>
      <capsuleGeometry args={[0.19, 0.42, 6, 14]} />
      <meshStandardMaterial color="#9fb8ff" transparent opacity={0.08} depthWrite={false} />
    </mesh>
  </group>
);

/** 경로의 일부 구간을 관(tube)으로 그린다 */
const Tube: React.FC<{ curve: THREE.CatmullRomCurve3; from: number; to: number; radius: number; color: string; opacity?: number }> = ({ curve, from, to, radius, color, opacity = 0.55 }) => {
  const geo = useMemo(() => {
    const n = 40;
    const pts = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(from + ((to - from) * i) / n));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, radius, 8, false);
  }, [curve, from, to, radius]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.6} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** 뇌 속 확대 장면: 신경세포 막 위 수용체 5개. block(0~1)만큼 카페인이 수용체를 차지하고 아데노신은 밀려난다 */
const Synapse: React.FC<{ block: number; frame: number; opacity: number; accent: string }> = ({ block, frame, opacity, accent }) => {
  if (opacity <= 0.01) return null;
  const s = 0.004; // 확대 장면 단위
  const base = P.brain.clone().add(new THREE.Vector3(0, -0.012, 0.03));
  const N = 5;
  return (
    <group position={base.toArray()}>
      <mesh position={[0, -s * 0.6, 0]}>
        <boxGeometry args={[s * 14, s * 1.2, s * 5]} />
        <meshStandardMaterial color="#f2a7b5" transparent opacity={opacity} roughness={0.8} />
      </mesh>
      {Array.from({ length: N }, (_, i) => {
        const x = (i - (N - 1) / 2) * s * 2.6;
        const p = THREE.MathUtils.clamp(block * N - i, 0, 1); // 이 수용체가 막힌 정도
        const bob = Math.sin(frame * 0.12 + i * 1.7) * s * 0.3;
        const adenoY = THREE.MathUtils.lerp(s * 0.55, s * 3.2 + bob, p);
        const adenoX = x + p * s * 0.9 * (i % 2 ? 1 : -1);
        const caffY = THREE.MathUtils.lerp(s * 5 + bob, s * 0.55, p);
        return (
          <group key={i}>
            {/* 수용체 (컵 모양) */}
            <mesh position={[x, s * 0.25, 0]}>
              <cylinderGeometry args={[s * 0.75, s * 0.55, s * 0.9, 8, 1, true]} />
              <meshStandardMaterial color="#c9718a" transparent opacity={opacity} side={THREE.DoubleSide} flatShading />
            </mesh>
            {/* 아데노신 (졸음 신호, 파랑) */}
            <mesh position={[adenoX, adenoY, 0]}>
              <icosahedronGeometry args={[s * 0.5, 0]} />
              <meshStandardMaterial color="#5b8cff" transparent opacity={opacity} flatShading emissive="#1d3c9a" emissiveIntensity={0.6} />
            </mesh>
            {/* 카페인 (포인트 컬러) */}
            {p > 0 || block > 0 ? (
              <mesh position={[x, caffY, 0]}>
                <octahedronGeometry args={[s * 0.5, 0]} />
                <meshStandardMaterial color={accent} transparent opacity={opacity * Math.min(1, block * 3)} flatShading emissive={accent} emissiveIntensity={0.5} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

/** 남은 카페인 게이지 (원통). level 1 = 마신 양 전체. 50% 눈금 표시 */
const Gauge: React.FC<{ level: number; opacity: number; accent: string }> = ({ level, opacity, accent }) => {
  if (opacity <= 0.01) return null;
  const H = 0.5;
  const pos: [number, number, number] = [0.42, 0.85, 0];
  return (
    <group position={pos}>
      <mesh position={[0, H / 2, 0]}>
        <cylinderGeometry args={[0.07, 0.07, H, 24, 1, true]} />
        <meshStandardMaterial color="#cfe0ff" transparent opacity={0.18 * opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, (H * level) / 2, 0]}>
        <cylinderGeometry args={[0.064, 0.064, Math.max(H * level, 0.001), 24]} />
        <meshStandardMaterial color={accent} transparent opacity={0.9 * opacity} emissive={accent} emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, H * 0.5, 0]}>
        <boxGeometry args={[0.2, 0.006, 0.006]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={opacity} />
      </mesh>
    </group>
  );
};

const useCurve = () => useMemo(buildPath, []);

const Scene: React.FC<SceneProps> = (props) => {
  const { ep, state, frame, accent } = props;
  const curve = useCurve();
  const t = THREE.MathUtils.clamp(sceneParam(ep, state, "pathT", 0), 0, 1);
  const micro = sceneParam(ep, state, "micro", 0);
  const block = sceneParam(ep, state, "block", 0);
  const gauge = sceneParam(ep, state, "gauge", 0);
  const level = sceneParam(ep, state, "level", 1);
  const organOpacity = 1 - micro * 0.85;
  return (
    <>
      <hemisphereLight args={["#ffe9e2", "#1a2040", 0.95]} />
      <directionalLight position={[1, 3, 2]} intensity={1.8} />
      <Body />
      <group>
        <Tube curve={curve} from={0} to={SEG.esophagusEnd} radius={0.012} color="#f3a28c" opacity={0.5 * organOpacity} />
        <mesh position={P.stomach.toArray()} scale={[1.15, 0.8, 0.8]}>
          <icosahedronGeometry args={[0.075, 2]} />
          <meshStandardMaterial color="#f08a7a" transparent opacity={0.35 * organOpacity} depthWrite={false} />
        </mesh>
        <Tube curve={curve} from={SEG.gutStart} to={SEG.gutEnd} radius={0.014} color="#f6b39a" opacity={0.5 * organOpacity} />
        <Tube curve={curve} from={SEG.gutEnd} to={0.995} radius={0.007} color="#e0445a" opacity={0.6 * organOpacity} />
        <mesh position={P.brain.toArray()} scale={[1.1, 0.85, 1]}>
          <icosahedronGeometry args={[0.075, 2]} />
          <meshStandardMaterial color="#f4b3c2" transparent opacity={0.4 * (1 - micro)} depthWrite={false} flatShading />
        </mesh>
      </group>
      {/* 커피 한 모금 (주인공): 경로 위의 점 + 꼬리 */}
      {micro < 0.6
        ? [0, 1, 2, 3, 4].map((k) => {
            const p = curve.getPointAt(THREE.MathUtils.clamp(t - k * 0.006, 0, 1));
            return (
              <mesh key={k} position={p.toArray()}>
                <icosahedronGeometry args={[0.011 * (1 - k * 0.16), 1]} />
                <meshStandardMaterial color="#6b3a1e" emissive={accent} emissiveIntensity={0.9 - k * 0.15} transparent opacity={1 - k * 0.18} />
              </mesh>
            );
          })
        : null}
      <Synapse block={block} frame={frame} opacity={micro} accent={accent} />
      <Gauge level={level} opacity={gauge} accent={accent} />
    </>
  );
};

const markers = (p: SceneProps): Marker[] => {
  const { ep, state } = p;
  const curve = buildPath();
  const t = sceneParam(ep, state, "pathT", 0);
  const micro = sceneParam(ep, state, "micro", 0);
  const gauge = sceneParam(ep, state, "gauge", 0);
  const near = (center: number, width = 0.08) => Math.max(0, 1 - Math.abs(t - center) / width) * (1 - micro);
  const at = (u: number): [number, number, number] => curve.getPointAt(u).toArray() as [number, number, number];
  const s = 0.004;
  const syn = P.brain.clone().add(new THREE.Vector3(0, -0.012, 0.03));
  return [
    { id: "mouth", pos: [0.03, 1.49, 0.07], text: "입", opacity: near(0, 0.05) },
    { id: "eso", pos: at(0.09), text: "식도", opacity: near(0.1, 0.07) },
    { id: "stomach", pos: [P.stomach.x - 0.08, P.stomach.y, P.stomach.z], text: "위", opacity: near(SEG.stomach, 0.07), side: "left" },
    { id: "gut", pos: [0.1, 0.9, 0.04], text: "소장", opacity: near(0.55, 0.2) },
    { id: "vessel", pos: at(0.86), text: "혈관", opacity: near(0.88, 0.1) },
    { id: "brain", pos: [0.08, 1.66, 0], text: "뇌", opacity: near(1, 0.08) },
    { id: "adeno", pos: [syn.x - s * 5.2, syn.y + s * 3.4, syn.z], text: "아데노신 (졸음 신호)", opacity: micro, color: "#5b8cff", side: "left" },
    { id: "caff", pos: [syn.x + s * 5.2, syn.y + s * 0.6, syn.z], text: "카페인", opacity: micro, color: p.accent },
    { id: "gauge50", pos: [0.52, 0.85 + 0.25, 0], text: "50%", opacity: gauge },
  ];
};

export const JourneySeries: SceneModule = { Scene, markers };
