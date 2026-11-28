#!/usr/bin/env bash
# 렌더러 출력(PNG 프레임)을 두 번 뽑아 비교한다. 인코더의 영향을 배제한 결정성 검사.
# 사용: bash scripts/check-determinism-png.sh <id> [frames 예: 0-1199]
set -euo pipefail
ID=$1; FR=${2:-}
D=out/determinism/png-$ID
mkdir -p "$D"
for r in a b; do
  npx remotion render "$ID" "$D/$r" --sequence --image-format=png --log=error ${FR:+--frames=$FR}
done
N=0; T=0
for f in "$D"/a/*.png; do T=$((T+1)); cmp -s "$f" "$D/b/$(basename "$f")" || { N=$((N+1)); echo "  diff: $(basename "$f")"; }; done | tail -20
for f in "$D"/a/*.png; do cmp -s "$f" "$D/b/$(basename "$f")" || N=$((N+1)); T=$((T+1)); done
if [ "$N" -eq 0 ]; then echo "PASS $ID: PNG ${T}장 모두 동일"; else echo "FAIL $ID: PNG ${T}장 중 ${N}장 다름"; exit 1; fi
