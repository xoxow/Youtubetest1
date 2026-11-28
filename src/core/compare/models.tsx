// 비교 대상 로우폴리 모델. 단위는 모두 m, 바닥(y=0)에 서 있도록 만든다.
// 높이는 출처 있는 실제 값(docs/pilot_facts.md), 폭·모양은 알아보기 쉬운 단순화.
import React from "react";

type P = { opacity?: number; position?: [number, number, number]; color?: string };

const Mat: React.FC<{ color: string; opacity: number; emissive?: string; emissiveIntensity?: number; flat?: boolean }> = ({ color, opacity, emissive, emissiveIntensity = 0, flat = true }) => (
  <meshStandardMaterial
    color={color}
    transparent={opacity < 1}
    opacity={opacity}
    roughness={0.7}
    metalness={0.05}
    flatShading={flat}
    emissive={emissive ?? "#000000"}
    emissiveIntensity={emissiveIntensity}
    depthWrite={opacity > 0.5}
  />
);

/** 손 (약 19cm, 손바닥+손가락) — 크기는 [추정] */
export const Hand: React.FC<P> = ({ opacity = 1, position = [0, 0, 0], color = "#f2c6a0" }) => {
  if (opacity <= 0.01) return null;
  const fingers: [number, number][] = [
    [-0.03, 0.075],
    [-0.01, 0.085],
    [0.01, 0.08],
    [0.03, 0.065],
  ];
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.085, 0.1, 0.025]} />
        <Mat color={color} opacity={opacity} />
      </mesh>
      {fingers.map(([x, h], i) => (
        <mesh key={i} position={[x, 0.1 + h / 2, 0]}>
          <boxGeometry args={[0.017, h, 0.018]} />
          <Mat color={color} opacity={opacity} />
        </mesh>
      ))}
      <mesh position={[-0.055, 0.07, 0]} rotation={[0, 0, 0.7]}>
        <boxGeometry args={[0.018, 0.06, 0.018]} />
        <Mat color={color} opacity={opacity} />
      </mesh>
    </group>
  );
};

/** 사람 170cm 실루엣 */
export const Person: React.FC<P & { height?: number }> = ({ opacity = 1, position = [0, 0, 0], color = "#dfe6f5", height = 1.7 }) => {
  if (opacity <= 0.01) return null;
  const s = height / 1.7;
  return (
    <group position={position} scale={[s, s, s]}>
      <mesh position={[0, 1.58, 0]}>
        <icosahedronGeometry args={[0.12, 1]} />
        <Mat color={color} opacity={opacity} />
      </mesh>
      <mesh position={[0, 1.13, 0]}>
        <cylinderGeometry args={[0.19, 0.15, 0.62, 8]} />
        <Mat color={color} opacity={opacity} />
      </mesh>
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.41, 0]}>
          <cylinderGeometry args={[0.075, 0.06, 0.82, 6]} />
          <Mat color={color} opacity={opacity} />
        </mesh>
      ))}
      {[-0.25, 0.25].map((x) => (
        <mesh key={x} position={[x, 1.12, 0]} rotation={[0, 0, x > 0 ? 0.12 : -0.12]}>
          <cylinderGeometry args={[0.05, 0.045, 0.62, 6]} />
          <Mat color={color} opacity={opacity} />
        </mesh>
      ))}
    </group>
  );
};

/** 아파트: 층고 2.8m × 8층 = 22.4m [추정] */
export const Apartment: React.FC<P & { floors?: number }> = ({ opacity = 1, position = [0, 0, 0], floors = 8 }) => {
  if (opacity <= 0.01) return null;
  const fh = 2.8;
  const h = fh * floors;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[16, h, 9]} />
        <Mat color="#c9d2e3" opacity={opacity} />
      </mesh>
      {Array.from({ length: floors }, (_, i) => (
        <mesh key={i} position={[0, fh * (i + 0.55), 4.52]}>
          <boxGeometry args={[14.5, 1.1, 0.05]} />
          <Mat color="#ffd98a" opacity={opacity} emissive="#ffcf6a" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

/** 63빌딩 249.6m (건축 높이) — 위로 갈수록 좁아지는 금빛 유리 타워 */
export const Building63: React.FC<P> = ({ opacity = 1, position = [0, 0, 0] }) => {
  if (opacity <= 0.01) return null;
  const h = 249.6;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[14, 26, h, 4, 1]} />
        <Mat color="#d9a441" opacity={opacity} emissive="#5a3a00" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

/** 롯데월드타워 554.5m (건축 높이) — 끝이 뾰족한 원뿔형 타워 */
export const LotteTower: React.FC<P> = ({ opacity = 1, position = [0, 0, 0] }) => {
  if (opacity <= 0.01) return null;
  const h = 554.5;
  return (
    <group position={position}>
      <mesh position={[0, h * 0.45, 0]}>
        <cylinderGeometry args={[22, 38, h * 0.9, 4, 1]} />
        <Mat color="#cfd8e6" opacity={opacity} />
      </mesh>
      <mesh position={[0, h * 0.95, 0]}>
        <coneGeometry args={[22, h * 0.1, 4]} />
        <Mat color="#cfd8e6" opacity={opacity} />
      </mesh>
    </group>
  );
};

/** 산: 높이는 실제 값, 밑면 반지름은 화면 구성을 위한 단순화 */
export const Mountain: React.FC<P & { height: number; radius: number; snow?: boolean; seg?: number }> = ({ opacity = 1, position = [0, 0, 0], height, radius, snow = false, color = "#5f7f6a", seg = 7 }) => {
  if (opacity <= 0.01) return null;
  const capFrac = 0.22;
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <coneGeometry args={[radius, height, seg, 1]} />
        <Mat color={color} opacity={opacity} />
      </mesh>
      {snow ? (
        <mesh position={[0, height * (1 - capFrac / 2) + 1, 0]}>
          <coneGeometry args={[radius * capFrac * 1.02, height * capFrac, seg, 1]} />
          <Mat color="#f4f7fb" opacity={opacity} />
        </mesh>
      ) : null}
    </group>
  );
};

/** 한라산 1,947m */
export const Hallasan: React.FC<P> = (p) => <Mountain {...p} height={1947} radius={1500} color="#4f7a5c" seg={8} />;

/** 에베레스트 8,848.86m */
export const Everest: React.FC<P> = (p) => <Mountain {...p} height={8848.86} radius={5200} color="#6d7484" snow seg={6} />;

/** 다이버 (수평 자세 사람 + 공기통) */
export const Diver: React.FC<P> = ({ opacity = 1, position = [0, 0, 0], color = "#ffd166" }) => {
  if (opacity <= 0.01) return null;
  return (
    <group position={position} rotation={[0, 0.5, -Math.PI / 2 + 0.25]}>
      <group position={[0, -0.85, 0]}>
        <Person opacity={opacity} color={color} />
      </group>
      <mesh position={[0, 0.25, -0.22]}>
        <cylinderGeometry args={[0.09, 0.09, 0.6, 8]} />
        <Mat color="#9aa7b8" opacity={opacity} />
      </mesh>
    </group>
  );
};

/** 덤보문어 (단순화한 모양, 크기는 표현용) */
export const DumboOctopus: React.FC<P & { wiggle?: number }> = ({ opacity = 1, position = [0, 0, 0], wiggle = 0 }) => {
  if (opacity <= 0.01) return null;
  const c = "#f19ab0";
  return (
    <group position={position} scale={[0.6, 0.6, 0.6]}>
      <mesh position={[0, 0.18, 0]} scale={[1, 1.15, 1]}>
        <icosahedronGeometry args={[0.18, 1]} />
        <Mat color={c} opacity={opacity} emissive="#7a2a44" emissiveIntensity={0.5} />
      </mesh>
      {[-1, 1].map((sgn) => (
        <mesh key={sgn} position={[sgn * 0.2, 0.26, 0]} rotation={[0, 0, sgn * (0.5 + wiggle * 0.4)]}>
          <boxGeometry args={[0.16, 0.03, 0.1]} />
          <Mat color={c} opacity={opacity} emissive="#7a2a44" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.26, 0.2, 8, 1, true]} />
        <meshStandardMaterial color={c} transparent opacity={opacity * 0.85} side={2} flatShading emissive="#7a2a44" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

/** 꼼치(스네일피시): 올챙이 모양의 반투명 물고기 (단순화) */
export const Snailfish: React.FC<P & { wiggle?: number }> = ({ opacity = 1, position = [0, 0, 0], wiggle = 0 }) => {
  if (opacity <= 0.01) return null;
  const c = "#f3dfe6";
  return (
    <group position={position} rotation={[0, 0.4, 0]}>
      <mesh scale={[1.6, 1, 1]}>
        <icosahedronGeometry args={[0.07, 1]} />
        <meshStandardMaterial color={c} transparent opacity={opacity * 0.8} flatShading emissive="#6b4a55" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-0.2, 0, 0]} rotation={[0, wiggle * 0.5, Math.PI / 2]}>
        <coneGeometry args={[0.045, 0.26, 6]} />
        <meshStandardMaterial color={c} transparent opacity={opacity * 0.7} flatShading emissive="#6b4a55" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
};
