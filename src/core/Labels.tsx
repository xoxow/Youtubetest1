// 3D 물체 옆에 붙는 이름표 (예: "63빌딩 249.6m"). 3D 좌표를 화면에 투영해 HTML로 그린다.
import React from "react";
import type { Vec3 } from "./episode";
import { projectToScreen, type CameraState } from "./CameraRig";
import { SAFE_ZONE, VIDEO } from "./theme";

export type Marker = {
  id: string;
  pos: Vec3;
  text: string;
  opacity: number;
  estimate?: boolean;
  /** 이름표를 점의 어느 쪽에 둘지 */
  side?: "left" | "right";
  color?: string;
};

export const Labels: React.FC<{ cam: CameraState; markers: Marker[] }> = ({ cam, markers }) => (
  <>
    {markers.map((m) => {
      if (m.opacity <= 0.01) return null;
      const p = projectToScreen(cam, m.pos);
      if (!p) return null;
      // 세이프존 안으로 끌어온다
      const left = m.side === "left";
      // 왼쪽 이름표는 글자 폭만큼 여유를 둔다 (대략 글자당 34px)
      const minX = left ? 70 + m.text.length * 34 : 70;
      const maxX = left ? VIDEO.width - SAFE_ZONE.right - 20 : VIDEO.width - SAFE_ZONE.right - 40 - m.text.length * 34;
      const x = Math.min(Math.max(p.x, minX), Math.max(minX, maxX));
      const y = Math.min(Math.max(p.y, SAFE_ZONE.top + 330), VIDEO.height - SAFE_ZONE.bottom - 440);
      return (
        <div
          key={m.id}
          style={{
            position: "absolute",
            // transform 없이 배치: 왼쪽 이름표는 right 기준, 세로는 높이(약 52px)의 절반만큼 올림
            ...(left ? { right: VIDEO.width - x } : { left: x }),
            top: Math.round(y - 26),
            height: 52,
            opacity: m.opacity,
            display: "flex",
            alignItems: "center",
            flexDirection: left ? "row-reverse" : "row",
            gap: 10,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: 7, background: m.color ?? "#fff", boxShadow: "0 0 10px rgba(0,0,0,0.6)" }} />
          <div
            style={{
              padding: "6px 14px",
              borderRadius: 12,
              background: "rgba(5,10,25,0.72)",
              fontSize: 34,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            {m.text}
            {m.estimate ? <span style={{ fontSize: 24, marginLeft: 8, opacity: 0.75 }}>추정</span> : null}
          </div>
        </div>
      );
    })}
  </>
);
