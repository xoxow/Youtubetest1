#!/usr/bin/env bash
# 같은 Composition을 두 번 렌더해 영상 프레임이 완전히 같은지 비교한다.
# MP4 파일 해시는 인코더 메타데이터 때문에 다를 수 있으므로 프레임별 MD5(framemd5)로 판정.
# 사용: bash scripts/check-determinism.sh [id ...]   (기본: 모든 에피소드)
set -euo pipefail
IDS=("$@")
if [ ${#IDS[@]} -eq 0 ]; then
  mapfile -t IDS < <(node -e 'const fs=require("fs");for(const f of fs.readdirSync("src/episodes").filter(f=>f.endsWith(".json")).sort())console.log(JSON.parse(fs.readFileSync("src/episodes/"+f)).id)')
fi
mkdir -p out/determinism
FAIL=0
for COMP in "${IDS[@]}"; do
  for i in 1 2; do
    npx remotion render "$COMP" "out/determinism/${COMP}-$i.mp4" --log=error
    ffmpeg -v error -i "out/determinism/${COMP}-$i.mp4" -map 0:v -f framemd5 - | grep -v '^#' > "out/determinism/${COMP}-$i.framemd5"
  done
  N=$(wc -l < "out/determinism/${COMP}-1.framemd5")
  D=$(diff "out/determinism/${COMP}-1.framemd5" "out/determinism/${COMP}-2.framemd5" | grep -c '^<' || true)
  if [ "$D" -eq 0 ]; then
    echo "PASS ${COMP}: ${N}개 프레임 모두 동일"
  else
    echo "FAIL ${COMP}: ${N}개 중 ${D}개 프레임이 다름"
    FAIL=1
  fi
done
exit $FAIL
