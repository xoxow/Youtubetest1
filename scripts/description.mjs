// 에피소드 JSON → 유튜브 설명란 텍스트 (제목, 출처, 추정 항목, 계산식)
import fs from "node:fs";
const id = process.argv[2];
const file = fs.readdirSync("src/episodes").find((f) => f.endsWith(".json") && JSON.parse(fs.readFileSync(`src/episodes/${f}`, "utf8")).id === id);
if (!file) throw new Error(`episode not found: ${id}`);
const ep = JSON.parse(fs.readFileSync(`src/episodes/${file}`, "utf8"));
const lines = [ep.title, "", "📚 출처"];
for (const s of ep.sources) lines.push(`- ${s.claim}${s.value ? `: ${s.value}` : ""}\n  ${s.url}`);
if (ep.estimates?.length) {
  lines.push("", "⚠ 영상 속 '추정' 표시 항목");
  for (const e of ep.estimates) lines.push(`- ${e}`);
}
if (ep.calc?.length) {
  lines.push("", "🧮 계산");
  for (const c of ep.calc) lines.push(`- ${c}`);
}
console.log(lines.join("\n"));
