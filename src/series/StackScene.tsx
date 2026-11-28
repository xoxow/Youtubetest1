// [숫자] 쌓아보면 — 지폐 탑과 비교 대상
import React, { useMemo } from "react";
import * as THREE from "three";
import type { SceneModule, SceneProps } from "./types";
import { compareOpacity, sceneParam } from "../core/StageTimeline";
import { metersPerPixel } from "../core/CameraRig";
import { Apartment, Building63, Everest, Hallasan, Hand, LotteTower, Person } from "../core/compare/models";
import type { Marker } from "../core/Labels";

// 5만원권 154×68mm, 두께 0.11mm (docs/pilot_facts.md 1-1)
const BILL_W = 0.154;
const BILL_D = 0.068;
const BILL_T = 0.00011;
const BUNDLE = 100; // 100장 묶음 = 11mm
const BUNDLE_H = BILL_T * BUNDLE;
const BLOCK_H = 0.22; // 1억 원(2,000장) 블록
const MAX_INSTANCES = 10001;

// 비교 대상 배치 (x 위치, m)
export const LAYOUT = {
  hand: 0.17,
  person: 0.62,
  apartment: 13,
  building63: 62,
  lotte: -330,
  hallasan: 1750,
  everest: -7200,
};

const dummy = new THREE.Object3D();

/** 높이 h만큼 지폐를 쌓는다. 3m 이하는 100장 묶음(띠지 포함), 그 이상은 1억 원 블록 단위(LOD) */
const BillStack: React.FC<{ h: number; accent: string }> = ({ h, accent }) => {
  const fine = h <= 3;
  const unitH = fine ? BUNDLE_H : BLOCK_H;
  const full = Math.floor(h / unitH + 1e-9);
  const rest = h - full * unitH;
  const n = Math.min(full + (rest > 1e-7 ? 1 : 0), MAX_INSTANCES);

  // 메시는 LOD 단계별로 한 번만 만들고, 인스턴스 위치는 렌더 중에 '동기적으로' 갱신한다.
  // (useLayoutEffect로 갱신하면 화면을 그린 뒤에 반영돼 직전 프레임 상태가 섞인다 → 결정적 렌더링 깨짐)
  const meshes = useMemo(() => {
    const bodyGeo = new THREE.BoxGeometry(BILL_W, unitH * (fine ? 0.92 : 0.985), BILL_D);
    const strapGeo = new THREE.BoxGeometry(0.032, unitH * 0.95, BILL_D * 1.04);
    const body = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75, metalness: 0.05 }), MAX_INSTANCES);
    const strap = new THREE.InstancedMesh(strapGeo, new THREE.MeshStandardMaterial({ color: "#f3efe4", roughness: 0.9 }), MAX_INSTANCES);
    body.frustumCulled = false;
    strap.frustumCulled = false;
    const base = new THREE.Color(accent);
    for (let i = 0; i < MAX_INSTANCES; i++) {
      // 블록마다 미세하게 다른 밝기 → 층이 보이게 (인덱스로만 계산)
      const shade = 0.9 + ((i * 7919) % 13) / 130;
      body.setColorAt(i, base.clone().multiplyScalar(shade));
    }
    return { body, strap };
  }, [fine, unitH, accent]);

  const { body, strap } = meshes;
  for (let i = 0; i < n; i++) {
    const hh = i < full ? unitH : rest;
    dummy.position.set(0, i * unitH + hh / 2, 0);
    dummy.scale.set(1, hh / unitH, 1);
    dummy.updateMatrix();
    body.setMatrixAt(i, dummy.matrix);
    strap.setMatrixAt(i, dummy.matrix);
  }
  body.count = n;
  strap.count = fine ? n : 0;
  body.instanceMatrix.needsUpdate = true;
  strap.instanceMatrix.needsUpdate = true;
  if (body.instanceColor) body.instanceColor.needsUpdate = true;

  return (
    <group>
      <primitive object={body} />
      <primitive object={strap} />
    </group>
  );
};

/** 멀리서도 탑이 보이도록, 화면에서 최소 굵기(px)를 유지하는 빛기둥 */
const Beam: React.FC<{ h: number; props: SceneProps }> = ({ h, props }) => {
  const { cam, accent } = props;
  const d = cam.pos.length();
  const w = 9 * metersPerPixel(cam, d);
  const opacity = THREE.MathUtils.clamp((w / BILL_W - 0.6) / 1.4, 0, 0.9);
  if (opacity <= 0.01) return null;
  const angle = Math.atan2(cam.pos.x, cam.pos.z);
  return (
    <mesh position={[0, h / 2, 0]} rotation={[0, angle, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={accent} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

const Ground: React.FC<{ props: SceneProps }> = ({ props }) => {
  const size = Math.max(props.cam.distance * 60, 10);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.0005, 0]}>
        <circleGeometry args={[size, 64]} />
        <meshStandardMaterial color="#1b2a4a" roughness={1} />
      </mesh>
      <gridHelper args={[size * 2, 40, "#2c3f66", "#22325a"]} position={[0, 0.0002, 0]} />
    </group>
  );
};

const Scene: React.FC<SceneProps> = (props) => {
  const { ep, state, accent } = props;
  const h = sceneParam(ep, state, "height_m", 0.00022, true);
  const op = (name: string) => compareOpacity(state, name);
  return (
    <>
      <hemisphereLight args={["#cfe0ff", "#1a2240", 0.9]} />
      <directionalLight position={[3, 6, 5]} intensity={2.2} />
      <directionalLight position={[-5, 2, -3]} intensity={0.4} color="#7f9cff" />
      <Ground props={props} />
      <BillStack h={h} accent={accent} />
      <Beam h={h} props={props} />
      {/* 비교 대상은 모두 탑과 같은 깊이(z=0)에 둔다 → 원근 때문에 높이가 왜곡되지 않게 */}
      <Hand opacity={op("hand")} position={[LAYOUT.hand, 0, 0.01]} />
      <Person opacity={op("person")} position={[LAYOUT.person, 0, 0]} />
      <Apartment opacity={op("apartment")} position={[LAYOUT.apartment, 0, 0]} />
      <Building63 opacity={op("building63")} position={[LAYOUT.building63, 0, 0]} />
      <LotteTower opacity={op("lotte")} position={[LAYOUT.lotte, 0, 0]} />
      <Hallasan opacity={op("hallasan")} position={[LAYOUT.hallasan, 0, 0]} />
      <Everest opacity={op("everest")} position={[LAYOUT.everest, 0, 0]} />
    </>
  );
};

const markers = (props: SceneProps): Marker[] => {
  const { state } = props;
  const op = (name: string) => compareOpacity(state, name);
  return [
    { id: "hand", pos: [LAYOUT.hand + 0.05, 0.19, 0], text: "손", opacity: op("hand"), estimate: true },
    { id: "person", pos: [LAYOUT.person + 0.25, 1.7, 0], text: "사람 170cm", opacity: op("person"), estimate: true },
    { id: "apartment", pos: [LAYOUT.apartment + 8, 22.4, 0], text: "아파트 8층", opacity: op("apartment"), estimate: true },
    { id: "building63", pos: [LAYOUT.building63 + 16, 249.6, 0], text: "63빌딩 249.6m", opacity: op("building63") },
    { id: "lotte", pos: [LAYOUT.lotte - 25, 554.5, 0], text: "롯데월드타워 554.5m", opacity: op("lotte"), side: "left" },
    { id: "hallasan", pos: [LAYOUT.hallasan, 1947, 0], text: "한라산 1,947m", opacity: op("hallasan") },
    { id: "everest", pos: [LAYOUT.everest, 8848.86, 0], text: "에베레스트 8,848.86m", opacity: op("everest") },
  ];
};

export const StackSeries: SceneModule = { Scene, markers };
