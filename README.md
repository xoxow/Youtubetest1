# 3D 체감 지식 숏츠

Remotion + three.js로 만드는 1080×1920·30fps 세로 숏츠. 기획·규칙은 [`CLAUDE.md`](CLAUDE.md), 수치 출처는 [`docs/pilot_facts.md`](docs/pilot_facts.md).

## 사용법

```bash
npm install
npm run studio                 # 미리보기 (세이프존 가이드 표시)
npm run render                 # 모든 에피소드 → out/<id>.mp4 + out/<id>.description.txt
npm run render -- scale-ant    # 한 편만
npm run check:determinism -- stack-1jo-won   # 두 번 렌더해 프레임 해시 비교
npm run make:audio             # BGM·효과음 재합성 (public/audio)
```

GPU·인터넷이 없는 서버에서는 `REMOTION_BROWSER_EXECUTABLE`에 headless Chrome 경로를 지정한다.

## 새 영상 만들기

`src/episodes/`에 JSON 하나를 추가하면 자동으로 Composition이 등록된다 (형식: `src/core/episode.ts`, 예시: 기존 4편).
계산이 들어간 에피소드는 `scripts/gen/*.py`처럼 생성 스크립트로 만들어 계산식을 남긴다.

- `stages[].camera.fit` — `{ center, height }`만 주면 그 높이의 물체가 HUD 아래·자막 위 영역에 맞게 카메라가 계산된다
- `stages[].value / valueText / unit` — HUD. 같은 단위끼리만 카운트업, `"10~30"` 같은 범위는 글자 그대로
- `stages[].estimate` — 자막 옆 "추정" 표시
- `sceneParams` — 시리즈 장면에 넘기는 값 (단계 사이에서 자동 보간)

## 구조

```
src/core/      공통: ShortFrame, Hud, Caption, Labels(3D 이름표), StageTimeline, CameraRig, EpisodeVideo, compare/(비교 모델)
src/series/    시리즈 장면: StackScene, DepthScene, ScaleScene, JourneyScene
src/episodes/  에피소드 JSON
scripts/       렌더·검증·오디오 합성·설명란 생성
```

## 라이선스 메모

- Remotion: 개인·3인 이하 조직 무료 (4인 이상 유료)
- Pretendard 폰트: SIL OFL 1.1
- BGM·효과음: `scripts/make-audio.sh`로 직접 합성 (외부 음원 없음)
