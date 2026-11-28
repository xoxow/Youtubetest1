# depth-mariana.json 생성기 (수압 계산을 코드로 남겨 검산 가능하게). 실행: python3 scripts/gen/depth-mariana.py
import json

def pressure(depth):
    """절대압(기압) = 1 + 깊이/10.06 (NOAA: 약 33ft마다 1기압)"""
    return 1 + depth / 10.06

def st(at, depth, label, cap, cam_h, compare=None, tr=None, yaw=32, final_text=None):
    # 100기압 이상은 10 단위로 반올림 ("약"과 함께 표기 → 불필요한 정밀도 피함)
    raw = pressure(depth)
    p = round(raw) if raw < 100 else int(round(raw, -1))
    d = {"atSec": at, "value": depth, "unit": "m", "label": label,
         "hud2": {"label": "수압", "value": p, "text": final_text or f"약 {p:,}", "unit": "기압"},
         "caption": cap,
         "camera": {"fit": {"center": [0.8, -depth, 0], "height": cam_h, "yawDeg": yaw, "pitchDeg": -6}},
         "sceneParams": {"depth_m": depth, "diagram": 0, "everest": 0}}
    if compare: d["compare"] = compare
    if tr: d["transitionSec"] = tr
    return d

stages = [
    st(2, 40, "표층 · 레저 스쿠버 한계", "40m\n레저 스쿠버 한계", 4.5, "diver"),
    st(6, 200, "유광층 끝", "200m\n햇빛이 거의 끝난다", 4.5, tr=1.6),
    st(10, 332, "스쿠버 세계 기록 332.35m", "332m\n스쿠버 세계 기록", 4.5, "recordDiver"),
    st(14, 1000, "무광층 시작", "1,000m\n완전한 어둠", 4.5, tr=1.8),
    st(18, 4000, "심해저층 시작", "4,000m\n수압 약 400기압", 4.5, tr=2.0),
    st(21.5, 6957, "덤보문어 최심 관찰 (2020)", "6,957m\n문어가 산다", 1.6, "dumbo", tr=1.8),
    st(25, 8178, "꼼치 최심 촬영", "8,178m\n물고기 최심 촬영", 1.4, "snailfish", tr=1.6),
    # 바닥: 규칙값 1,088 대신 CLAUDE.md 규칙대로 '약 1,100'
    st(28.5, 10935, "챌린저 해연 바닥", "10,935m\n드디어 바닥", 14, tr=1.8, yaw=24, final_text="약 1,100"),
]
stages[-1]["hud2"]["value"] = 1100
bottom_hud2 = {"label": "수압", "value": 1100, "text": "약 1,100", "unit": "기압"}
stages.append({"atSec": 31.5, "unit": "m", "label": "10,935 − 8,848.86 ≈ 2,086m", "hud2": bottom_hud2,
               "camera": {"fit": {"center": [-900, -5200, 0], "height": 13600, "yawDeg": 0, "pitchDeg": 0}},
               "sceneParams": {"depth_m": 10935, "diagram": 1, "everest": 1}, "transitionSec": 2.4, "sfx": "none"})
stages.append({"atSec": 35, "unit": "m", "label": "트리에스테호 · 1960년", "hud2": bottom_hud2,
               "caption": "1960년 사람이\n처음 도달했다",
               "camera": {"fit": {"center": [-500, -5400, 0], "height": 13000, "yawDeg": -6, "pitchDeg": 2}},
               "sceneParams": {"depth_m": 10935, "diagram": 1, "everest": 1}, "transitionSec": 1.8})

ep = {
    "id": "depth-mariana", "series": "depth", "title": "마리아나 해구 끝까지 가면?", "durationSec": 40,
    "hud": {"format": "comma", "unit": "m"},
    "hook": {"caption": "마리아나 해구\n끝까지 가면?", "previewStage": 8},
    "stages": stages,
    "climax": {"atSec": 31.5, "caption": "에베레스트를 넣어도\n2,086m가 남는다"},
    "endingAtSec": 38,
    "sources": [
        {"claim": "챌린저 해연 깊이", "value": "10,935 m (±6 m), Greenaway et al. 2021", "url": "https://repository.library.noaa.gov/view/noaa/33477"},
        {"claim": "수압 규칙: 약 10.06 m(33 ft)마다 1기압", "url": "https://oceanservice.noaa.gov/facts/pressure.html"},
        {"claim": "해양 층 경계 (유광층 0~200 m, 무광층 1,000 m~, 심해저층 4,000 m~, 초심해 6,000 m~)", "url": "https://noaa.gov/jetstream/ocean/layers-of-ocean"},
        {"claim": "빛: 200 m 아래로 유의미한 빛이 거의 없고 1,000 m 아래는 완전한 암흑", "url": "https://oceanservice.noaa.gov/facts/light_travel.html"},
        {"claim": "레크리에이션 스쿠버 한계 40 m (RSTC, 2차)", "url": "https://en.wikipedia.org/wiki/Deep_diving"},
        {"claim": "스쿠버 최고 기록 332.35 m (2014, Ahmed Gabr)", "url": "https://guinnessworldrecords.com/world-records/deepest-scuba-dive-in-sea-water"},
        {"claim": "덤보문어 최심 관찰 6,957 m (2020)", "url": "https://www.guinnessworldrecords.com/world-records/83167-deepest-octopus"},
        {"claim": "마리아나 꼼치 최심 촬영 8,178 m", "url": "https://www.hawaii.edu/news/2017/11/29/theres-a-deeper-fish-in-the-sea/"},
        {"claim": "에베레스트 높이 8,848.86 m", "url": "https://www.aljazeera.com/news/2020/12/8/mt-everest-nepal-china-announce-revised-height-at-8848-metres"},
        {"claim": "트리에스테호 1960년 1월 23일 첫 유인 도달", "url": "https://en.wikipedia.org/wiki/Bathyscaphe_Trieste"},
    ],
    "estimates": [
        "수압은 해수 밀도를 일정하게 가정한 근사값(절대압, 대기압 포함). 바닥은 '약 1,100기압'으로 반올림",
        "해구 단면 모양, 생물·다이버 모델의 크기와 모양은 단순화한 표현",
        "에베레스트 높이는 해수면 기준이므로 '바닥에 세운다'는 비교는 단순화",
    ],
    "calc": [
        "절대압(기압) = 1 + 깊이/10.06 → " + ", ".join(f"{d:,}m {pressure(d):.1f}" for d in [40, 200, 332, 1000, 4000, 6957, 8178, 10935]),
        "바닥 수압: 단순 규칙 1,088기압과 실제 추정 1,086 bar가 약 1.5% 차이 → 영상 표기 '약 1,100기압'",
        f"에베레스트를 넣으면 남는 깊이 = 10,935 − 8,848.86 = {10935 - 8848.86:.2f}m → 약 2,086m (±6m 오차)",
    ],
}
json.dump(ep, open("src/episodes/depth-mariana.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("ok")
