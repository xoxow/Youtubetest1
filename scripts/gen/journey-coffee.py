# journey-coffee.json 생성기. 실행: python3 scripts/gen/journey-coffee.py
import json

HALF_LIFE_H = 5          # 대표 반감기 (StatPearls 성인 약 5시간)
# 밤 8시(마신 뒤 5시간)에 남은 비율 [추정]: 흡수에 1~2시간 걸려 최고점 이후 3~4시간만 감소
remain_lo = 0.5 ** (4 / HALF_LIFE_H)   # 최고점 1시간 → 0.574
remain_hi = 0.5 ** (3 / HALF_LIFE_H)   # 최고점 2시간 → 0.660
level = round(remain_lo, 2)            # 화면 게이지는 보수적으로 낮은 쪽

def cam(cx, cy, cz, h, yaw=30, pitch=6):
    return {"fit": {"center": [cx, cy, cz], "height": h, "yawDeg": yaw, "pitchDeg": pitch}}

stages = [
    {"atSec": 2, "value": 0, "unit": "초", "label": "카페인 약 100~200mg (아메리카노 1잔)", "caption": "커피 한 모금\n꿀꺽", "estimate": True,
     "camera": cam(0.0, 1.46, 0.04, 0.22, yaw=40), "sceneParams": {"pathT": 0.0, "micro": 0, "block": 0, "gauge": 0, "level": 1}},
    {"atSec": 5.5, "value": 9, "valueText": "약 9", "unit": "초", "label": "식도 약 25cm 통과 (물 한 모금 기준)", "caption": "식도 통과\n약 9초", "estimate": True,
     "camera": cam(-0.02, 1.27, 0.0, 0.42, yaw=35), "sceneParams": {"pathT": 0.17}, "transitionSec": 2.2, "countMode": "linear"},
    {"atSec": 9.5, "value": 30, "valueText": "10~30", "unit": "분", "label": "위에서 십이지장으로 배출", "caption": "위에서\n10~30분", "estimate": True,
     "camera": cam(-0.05, 1.05, 0.03, 0.24, yaw=25), "sceneParams": {"pathT": 0.24}, "transitionSec": 1.6},
    {"atSec": 13.5, "value": 45, "valueText": "~45", "unit": "분", "label": "소장에서 대부분 흡수 (45분 이내)", "caption": "소장에서\n흡수된다",
     "camera": cam(0.0, 0.88, 0.03, 0.3, yaw=20), "sceneParams": {"pathT": 0.6}, "transitionSec": 2.4},
    {"atSec": 17.5, "value": 120, "valueText": "60~120", "unit": "분", "label": "혈중 농도 최고", "caption": "혈액을 타고\n뇌까지",
     "camera": cam(0.06, 1.22, 0.0, 0.85, yaw=30), "sceneParams": {"pathT": 0.97}, "transitionSec": 2.6},
    {"atSec": 21.5, "label": "아데노신 수용체(A1·A2A)", "caption": "졸음 신호가\n붙는 자리",
     "camera": cam(0.0, 1.622, 0.03, 0.05, yaw=8, pitch=12), "sceneParams": {"pathT": 1.0, "micro": 1, "block": 0}, "transitionSec": 1.8},
    {"atSec": 25, "label": "카페인이 수용체를 막는다", "caption": "카페인이\n자리를 막는다",
     "camera": cam(0.0, 1.622, 0.03, 0.05, yaw=-10, pitch=14), "sceneParams": {"micro": 1, "block": 1}, "transitionSec": 2.4},
    {"atSec": 29.5, "value": 15, "valueText": "오후 3시", "unit": "", "label": "커피를 마신 시각",
     "camera": cam(0.18, 1.1, 0.0, 0.95, yaw=12, pitch=6), "sceneParams": {"micro": 0, "block": 1, "gauge": 1, "level": 1}, "transitionSec": 1.8, "sfx": "none"},
    {"atSec": 32.5, "value": 20, "valueText": "밤 8시", "unit": "", "label": "5시간 뒤 남은 카페인: 절반 이상", "caption": "밤 8시에도\n절반 이상 남는다", "estimate": True,
     "camera": cam(0.24, 1.08, 0.0, 0.9, yaw=-10, pitch=6), "sceneParams": {"gauge": 1, "level": level}, "transitionSec": 2.0},
    {"atSec": 35.5, "label": "흡연·임신·간 기능에 따라 달라짐", "caption": "반감기 3~7시간\n사람마다 다르다",
     "camera": cam(0.2, 1.12, 0.0, 1.0, yaw=8, pitch=8), "sceneParams": {"gauge": 1, "level": level}},
]

ep = {
    "id": "journey-coffee", "series": "journey", "title": "커피 한 모금이 몸속에서 겪는 여정", "durationSec": 40,
    "hud": {"format": "comma", "decimals": 0},
    "hook": {"caption": "커피 한 모금의\n몸속 여행", "previewStage": 7},
    "stages": stages,
    "climax": {"atSec": 29.5, "caption": "그런데 사실…\n오후 3시의 커피는"},
    "endingAtSec": 38,
    "sources": [
        {"claim": "에스프레소 1샷 약 65 mg, 스타벅스 그란데 아메리카노 225 mg", "url": "https://cspi.org/article/how-much-caffeine-coffee-tea-soda-and-other-foods"},
        {"claim": "식도 통과: 물 10 ml 한 모금 평균 9.1 ± 2.1초", "url": "https://www.osti.gov/biblio/6575082"},
        {"claim": "식도 길이 약 25 cm", "url": "https://en.wikipedia.org/wiki/Esophagus"},
        {"claim": "물 위 배출 (커피 직접 측정치 없음, 대용)", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9963808"},
        {"claim": "카페인: 소장에서 45분 이내 흡수, 혈중 최고 60~120분, 반감기 3~7시간 (2차)", "url": "https://en.wikipedia.org/wiki/Caffeine"},
        {"claim": "성인 반감기 약 5시간, 흡연·임신·간질환에 따라 변화, 아데노신 수용체 길항", "url": "https://www.statpearls.com/point-of-care/18756"},
        {"claim": "카페인의 아데노신 A1·A2A 수용체 차단", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2944660"},
    ],
    "estimates": [
        "아메리카노 1잔 카페인 '약 100~200mg'은 샷 수·잔 크기에 따른 범위 (한국 평균 미확보)",
        "식도 통과 9초는 물 한 모금 측정값을 커피에 대용",
        "위 체류 10~30분은 물 배출 자료로 추정 (커피 직접 측정 없음)",
        "밤 8시 '절반 이상'은 반감기 5시간 + 흡수 1~2시간 가정의 단순 계산. 게이지 높이는 보수적인 하한",
        "인체·장기·수용체 모양과 위치는 단순화한 도식",
    ],
    "calc": [
        f"남은 비율 = 0.5^(최고점 이후 시간/{HALF_LIFE_H}) → 최고점 1시간: {remain_lo:.3f}, 2시간: {remain_hi:.3f} → '절반 이상'",
        f"게이지 표시 = {level}",
    ],
}
json.dump(ep, open("src/episodes/journey-coffee.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("ok", level)
