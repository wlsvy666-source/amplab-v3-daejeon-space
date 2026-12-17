// 실험 실행: node run.mjs [모델이름]
// 먼저 다른 창에서: cd tools/ai-experiment && npx wrangler dev --port 8788
import { readFileSync, writeFileSync } from "node:fs";
const here = (p) => new URL(p, import.meta.url);
const model = process.argv[2] || "@cf/zai-org/glm-4.7-flash";
const notices = JSON.parse(readFileSync(here("notices-20261216.json"), "utf8"));
const key = JSON.parse(readFileSync(here("answers.json"), "utf8"));
const truth = (id) => key.yes.includes(id) ? true : key.no.includes(id) ? false : null;
const rows = [];
for (const n of notices) {
  const r = await fetch("http://127.0.0.1:8788/classify", { method: "POST", body: JSON.stringify({ model, notice: n }) });
  const b = await r.json();
  let ai = null;
  try { ai = JSON.parse(String(b.raw ?? "").replace(/^[^{]*/, "").replace(/[^}]*$/, "")); } catch {}
  rows.push({ id: n.id, title: n.title.trim(), truth: truth(n.id), rule: n.rule, ai: ai?.residency ?? null,
    locations: ai?.locations ?? null, time: ai?.deadline_time ?? null, reason: ai?.reason ?? b.error ?? "응답을 읽지 못함", ms: b.ms });
  process.stdout.write(".");
  await new Promise((res) => setTimeout(res, 300));
}
const judged = rows.filter((x) => x.truth !== null);
const score = (k) => judged.filter((x) => x[k] === x.truth).length;
const bad = rows.filter((x) => x.ai === null).length;
const ms = rows.map((x) => x.ms).sort((a, b) => a - b);
const lines = [
  `# AI 분류 실험 결과`, ``, `- 모델: ${model}`, `- 공고: ${rows.length}건 (정답이 정해진 것 ${judged.length}건)`,
  `- **단어 규칙 정확도: ${score("rule")} / ${judged.length}**`, `- **AI 정확도: ${score("ai")} / ${judged.length}**`,
  `- AI 답을 읽지 못한 건: ${bad}건`, `- AI 응답 시간 중앙값: ${ms[Math.floor(ms.length / 2)]}ms`, ``,
  `## 규칙과 AI가 다르게 본 공고`, ``, `| 공고 | 정답 | 규칙 | AI | AI 이유 |`, `|---|---|---|---|---|`,
  ...rows.filter((x) => x.rule !== x.ai).map((x) => `| ${x.title.slice(0, 40)} | ${x.truth ?? "?"} | ${x.rule} | ${x.ai} | ${String(x.reason).replace(/\|/g, "/")} |`),
  ``, `## AI가 찾은 마감 시각`, ``, ...rows.filter((x) => x.time).map((x) => `- ${x.title.slice(0, 40)} → ${x.time}`),
];
const safe = model.replace(/[^a-z0-9.-]/gi, "_");
writeFileSync(here(`result-${safe}.json`), JSON.stringify(rows, null, 1));
writeFileSync(here(`result-${safe}.md`), lines.join("\n") + "\n");
console.log("\n" + lines.slice(0, 9).join("\n"));
