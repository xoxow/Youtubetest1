// 단계별 카메라 보간 + 드리프트. 계산은 순수 함수(cameraAt)로 분리해
// 3D 카메라와 HTML 라벨(투영)이 똑같은 값을 쓰게 한다.
import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { CameraSpec, Episode, Vec3 } from "./episode";
import { mix, type TimelineState } from "./StageTimeline";
import { SAFE_ZONE, VIDEO } from "./theme";

export const DEFAULT_FOV = 40;

/** 화면에서 3D 물체가 차지할 영역(px): HUD 아래 ~ 자막 위 */
export const OBJECT_REGION = {
  top: SAFE_ZONE.top + 300,
  bottom: 1160,
  left: 60,
  right: VIDEO.width - SAFE_ZONE.right,
} as const;

type Resolved = { pos: THREE.Vector3; lookAt: THREE.Vector3; fov: number };

const DEG = Math.PI / 180;

/** CameraSpec → 실제 위치·시선. fit이면 물체가 OBJECT_REGION에 들어오게 계산 */
export const resolveCamera = (spec: CameraSpec): Resolved => {
  const fov = spec.fov ?? DEFAULT_FOV;
  if (spec.fit) {
    const { center, height, yawDeg = 0, pitchDeg = 8, zoom = 1 } = spec.fit;
    const tanHalf = Math.tan((fov / 2) * DEG);
    const regionFrac = (OBJECT_REGION.bottom - OBJECT_REGION.top) / VIDEO.height;
    const d = height / (regionFrac * 2 * tanHalf * zoom);
    const visH = 2 * d * tanHalf;
    const visW = visH * (VIDEO.width / VIDEO.height);
    // 물체 영역 중심이 화면 중심보다 위·왼쪽에 있으므로 시선을 그만큼 반대로 옮긴다
    const regionCy = (OBJECT_REGION.top + OBJECT_REGION.bottom) / 2;
    const regionCx = (OBJECT_REGION.left + OBJECT_REGION.right) / 2;
    const dy = ((VIDEO.height / 2 - regionCy) / VIDEO.height) * visH;
    const dx = ((regionCx - VIDEO.width / 2) / VIDEO.width) * visW;
    const yaw = yawDeg * DEG;
    const pitch = pitchDeg * DEG;
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const lookAt = new THREE.Vector3(...center).add(new THREE.Vector3(0, -dy, 0)).add(right.clone().multiplyScalar(-dx));
    const pos = lookAt.clone().add(dir.multiplyScalar(d));
    return { pos, lookAt, fov };
  }
  const pos = new THREE.Vector3(...(spec.pos ?? [0, 0, 5]));
  const lookAt = new THREE.Vector3(...(spec.lookAt ?? [0, 0, 0]));
  return { pos, lookAt, fov };
};

export type CameraState = {
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  near: number;
  far: number;
  distance: number;
};

/**
 * prev→stage 카메라를 보간한다.
 * - 시선(lookAt)은 직선 보간, 카메라-시선 거리는 로그 보간 (0.2m ↔ 2km 줌도 일정한 체감 속도)
 * - 드리프트: 영상 길이에 정확히 맞춘 주기 → 첫 프레임과 마지막 프레임이 이어진다(루프)
 */
export const cameraAt = (ep: Episode, state: TimelineState, frame: number, totalFrames: number): CameraState => {
  const a = resolveCamera(state.prev.camera);
  const b = resolveCamera(state.stage.camera);
  const t = state.t;
  const lookAt = a.lookAt.clone().lerp(b.lookAt, t);
  const offA = a.pos.clone().sub(a.lookAt);
  const offB = b.pos.clone().sub(b.lookAt);
  const dist = mix(offA.length(), offB.length(), t, true);
  const dir = offA.clone().normalize().lerp(offB.clone().normalize(), t).normalize();
  const fov = mix(a.fov, b.fov, t);

  // 드리프트 (절대 멈추지 않는 카메라)
  const phase = (frame / totalFrames) * Math.PI * 2;
  const yaw = Math.sin(phase * 2) * 0.07 + Math.sin(phase * 3) * 0.025;
  const bob = Math.sin(phase * 4) * 0.012;
  const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  dir.applyQuaternion(rot);
  dir.y += bob;
  dir.normalize();
  const breathe = 1 + Math.sin(phase * 5) * 0.012;

  const d = dist * breathe;
  const pos = lookAt.clone().add(dir.multiplyScalar(d));
  void ep;
  return { pos, lookAt, fov, near: Math.max(d * 0.002, 0.001), far: d * 400, distance: d };
};

/** 3D 씬 안에서 카메라를 매 프레임 지정 (R3F camera prop은 최초 1회만 적용되므로) */
export const CameraRig: React.FC<{ cam: CameraState }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(cam.pos);
  camera.fov = cam.fov;
  camera.near = cam.near;
  camera.far = cam.far;
  camera.aspect = VIDEO.width / VIDEO.height;
  camera.lookAt(cam.lookAt);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

/** 3D 좌표 → 화면 좌표(px). 카메라 뒤쪽이면 null */
export const projectToScreen = (cam: CameraState, p: Vec3): { x: number; y: number } | null => {
  const c = new THREE.PerspectiveCamera(cam.fov, VIDEO.width / VIDEO.height, cam.near, cam.far);
  c.position.copy(cam.pos);
  c.lookAt(cam.lookAt);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  if (v.z > 1 || v.z < -1) return null;
  return { x: ((v.x + 1) / 2) * VIDEO.width, y: ((1 - v.y) / 2) * VIDEO.height };
};

/** 화면 1px이 거리 d에서 몇 m인지 (최소 굵기 표시용) */
export const metersPerPixel = (cam: CameraState, d: number) => (2 * d * Math.tan((cam.fov / 2) * DEG)) / VIDEO.height;
