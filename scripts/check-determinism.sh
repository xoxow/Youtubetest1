#!/usr/bin/env bash
# 같은 Composition을 두 번 렌더해 영상 프레임이 완전히 같은지 비교한다.
# MP4 파일 해시는 인코더 메타데이터 때문에 다를 수 있으므로 프레임별 MD5(framemd5)로 판정.
set -euo pipefail
COMP="${1:-stack-1jo-won}"
mkdir -p out/determinism
for i in 1 2; do
  npx remotion render "$COMP" "out/determinism/${COMP}-$i.mp4" --log=error
  ffmpeg -v error -i "out/determinism/${COMP}-$i.mp4" -map 0:v -f framemd5 - | grep -v '^#' > "out/determinism/${COMP}-$i.framemd5"
done
N=$(wc -l < "out/determinism/${COMP}-1.framemd5")
if diff -q "out/determinism/${COMP}-1.framemd5" "out/determinism/${COMP}-2.framemd5" > /dev/null; then
  echo "PASS: ${N}개 프레임이 두 렌더에서 모두 동일"
else
  echo "FAIL: 다른 프레임이 있음"
  diff "out/determinism/${COMP}-1.framemd5" "out/determinism/${COMP}-2.framemd5" | head -20
  exit 1
fi
