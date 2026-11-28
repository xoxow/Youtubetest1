#!/usr/bin/env bash
# 모든 에피소드를 out/<id>.mp4 로 렌더하고, 유튜브 설명란용 출처 텍스트를 만든다.
# 사용: bash scripts/render-all.sh [에피소드 id ...]
set -euo pipefail
IDS=("$@")
if [ ${#IDS[@]} -eq 0 ]; then
  mapfile -t IDS < <(node -e 'const fs=require("fs");for(const f of fs.readdirSync("src/episodes").filter(f=>f.endsWith(".json")).sort())console.log(JSON.parse(fs.readFileSync("src/episodes/"+f)).id)')
fi
mkdir -p out
for id in "${IDS[@]}"; do
  echo "== $id"
  npx remotion render "$id" "out/$id.mp4" --log=error
  node scripts/description.mjs "$id" > "out/$id.description.txt"
done
