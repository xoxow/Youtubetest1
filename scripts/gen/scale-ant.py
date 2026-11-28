# scale-ant.json 생성기 — 제곱-세제곱 법칙 계산을 코드로 남긴다. 실행: python3 scripts/gen/scale-ant.py
import json, math

ANT_MM = 5          # 대표 몸길이 [추정]
HUMAN_MM = 1700     # 사람 170cm [추정 기준값]
LOAD = 8.78         # 잎꾼개미 최대 운반 하중, 체중 대비 (J Exp Biol 2019)

L = HUMAN_MM / ANT_MM            # 340
strength = L ** 2                # 115,600
weight = L ** 3                  # 39,304,000
load_big = LOAD / L              # 0.0258 → 2.6%
# 짐(상자)은 개미 체중 대비 질량 배수로 지정 → 장면에서 같은 밀도 가정으로 부피 환산
cargo_small = round(load_big, 4)   # 사람 크기 개미가 드는 짐 = 자기 체중의 2.6%

def cam(cx, cy, h, yaw=28, pitch=14, cz=0):
    return {"fit": {"center": [cx, cy, cz], "height": h, "yawDeg": yaw, "pitchDeg": pitch}}

stages = [
    {"atSec": 2, "value": 5, "unit": "mm", "label": "보통 개미 몸길이", "caption": "개미 몸길이\n약 5mm", "estimate": True,
     "camera": cam(0.0005, 0.0012, 0.0062), "sceneParams": {"scale": 1, "cargo": 0, "sag": 0}},
    {"atSec": 6, "value": 8.78, "valueText": "약 8.8", "unit": "배", "label": "잎꾼개미 최대 운반 (체중 대비)", "caption": "자기 몸무게의\n약 8.8배를 든다",
     "camera": cam(0.0012, 0.0045, 0.0105, yaw=36), "sceneParams": {"scale": 1, "cargo": LOAD, "sag": 0}, "countMode": "linear"},
    {"atSec": 10, "value": 10, "unit": "배", "label": "몸길이 5cm", "caption": "10배로\n키우면?", "estimate": True,
     "camera": cam(0.004, 0.012, 0.06), "sceneParams": {"scale": 10, "cargo": 0, "sag": 0}, "transitionSec": 1.6, "countFrom": 1},
    {"atSec": 13.5, "value": 100, "unit": "배", "label": "몸길이 50cm", "caption": "100배", "estimate": True,
     "camera": cam(0.04, 0.12, 0.6), "sceneParams": {"scale": 100, "cargo": 0, "sag": 0}, "transitionSec": 1.6},
    {"atSec": 17, "value": round(L), "unit": "배", "label": "몸길이 1.7m", "caption": "사람만 해졌다\n340배", "estimate": True, "compare": "person",
     "camera": cam(0.55, 0.8, 2.3, yaw=18, pitch=10), "sceneParams": {"scale": L, "cargo": 0, "sag": 0}, "transitionSec": 1.8},
    {"atSec": 21, "value": round(strength), "unit": "배", "label": "힘 ∝ 근육 단면적 = 340²", "caption": "힘은\n11만 5,600배", "estimate": True, "compare": "person",
     "camera": cam(0.2, 0.5, 1.8, yaw=40, pitch=12), "sceneParams": {"scale": L}, "countMode": "log"},
    {"atSec": 24.5, "value": round(weight), "unit": "배", "label": "몸무게 ∝ 부피 = 340³", "caption": "몸무게는\n3,930만 배", "estimate": True, "compare": "person",
     "camera": cam(0.1, 0.45, 1.7, yaw=-25, pitch=10), "sceneParams": {"scale": L}, "countMode": "log"},
    {"atSec": 28, "value": round(load_big * 100, 1), "valueText": "약 2.6", "unit": "%", "label": "들 수 있는 무게 (자기 체중 대비)", "caption": "제 몸무게의\n2.6%만 든다", "estimate": True, "compare": "person",
     "camera": cam(0.35, 0.55, 1.9, yaw=30, pitch=12), "sceneParams": {"scale": L, "cargo": cargo_small, "sag": 0.25}, "countMode": "linear"},
    {"atSec": 31, "label": "다리가 몸무게를 못 버틴다", "compare": "person",
     "camera": cam(0.25, 0.4, 1.9, yaw=-15, pitch=16), "sceneParams": {"scale": L, "cargo": 0, "sag": 1}, "transitionSec": 1.2, "sfx": "none"},
    {"atSec": 34.5, "label": "기관 호흡은 확산에 의존 → 큰 몸엔 산소 부족", "caption": "숨도 제대로\n못 쉰다", "estimate": True, "compare": "person",
     "camera": cam(0.0, 0.3, 1.2, yaw=50, pitch=10), "sceneParams": {"scale": L, "cargo": 0, "sag": 1}},
]

ep = {
    "id": "scale-ant", "series": "scale", "title": "개미가 사람만 하면?", "durationSec": 40,
    "hud": {"format": "comma", "decimals": 0},
    "hook": {"caption": "개미가\n사람만 하면?", "previewStage": 9},
    "stages": stages,
    "climax": {"atSec": 31, "caption": "괴물이 아니라\n제 몸도 못 가눈다", "estimate": True},
    "endingAtSec": 38,
    "sources": [
        {"claim": "개미 몸길이 범위 0.75~52 mm", "url": "https://en.wikipedia.org/wiki/Ant"},
        {"claim": "검은정원개미 일개미 약 3~5 mm (대표값 5 mm의 근거)", "url": "https://en.wikipedia.org/wiki/Black_garden_ant"},
        {"claim": "잎꾼개미 최대 운반 하중: 체중의 약 8.78배 (J Exp Biol 222, jeb199240, 2019)", "url": "https://par.nsf.gov/biblio/10231559"},
        {"claim": "제곱-세제곱 법칙: 근육 단면적은 길이², 질량은 길이³", "url": "https://en.wikipedia.org/wiki/Square%E2%80%93cube_law"},
        {"claim": "곤충 기관 호흡과 크기 한계(확산)", "url": "https://en.wikipedia.org/wiki/Respiratory_system_of_insects"},
        {"claim": "딱정벌레 기관 비율과 크기 한계 (Kaiser et al. 2007, PNAS)", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC1941816"},
    ],
    "estimates": [
        "개미 몸길이 5 mm, 사람 키 170 cm는 대표값으로 고른 가정",
        "모양을 그대로 키운다(등축 확대)는 가정. 실제 동물은 크기에 따라 비율이 달라진다",
        "8.78배는 잎꾼개미 측정값을 일반 개미 대표로 쓴 것",
        "사람 크기 개미의 호흡 곤란은 정성적 추론 (정량 계산 근거 없음)",
        "짐 상자 크기는 개미와 같은 밀도라고 가정해 질량을 부피로 환산한 표현",
    ],
    "calc": [
        f"배율 L = {HUMAN_MM} / {ANT_MM} = {L:g}",
        f"힘 배수 = L² = {strength:,.0f}",
        f"몸무게 배수 = L³ = {weight:,.0f}",
        f"체중 대비 힘 = 1/L = {1/L:.4f}",
        f"들 수 있는 무게(체중 대비) = {LOAD} / {L:g} = {load_big:.4f} ≈ {load_big*100:.1f}%",
        "짐 상자 한 변(몸길이 대비) = ∛(질량배수 × 0.02) → 8.78배: 0.56, 0.0258배: 0.08",
    ],
}
json.dump(ep, open("src/episodes/scale-ant.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("ok", round(load_big*100,2), cargo_small)
