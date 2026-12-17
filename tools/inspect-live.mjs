// 실제 K-Startup 응답을 한 번 받아서 모양을 확인하는 도구 (키는 절대 출력하지 않음)
// 실행 (amplab-v3 폴더에서): node tools/inspect-live.mjs
// 키는 worker/.dev.vars 의 KSTARTUP_API_KEY 또는 환경변수 KSTARTUP_API_KEY 에서 읽는다.
// 요청은 1번만 보낸다 (1쪽, 100건).
import { readFileSync, existsSync } from "node:fs";
import { extractItems, pickDeadlines, isDaejeon, isResidency, todayKst } from "../worker/src/core.js";

function readKey() {
  if (process.env.KSTARTUP_API_KEY) return process.env.KSTARTUP_API_KEY.trim();
  const p = new URL("../worker/.dev.vars", import.meta.url);
  if (!existsSync(p)) return null;
  const line = readFileSync(p, "utf8").split(/\r?\n/).find((l) => l.startsWith("KSTARTUP_API_KEY="));
  return line ? line.slice("KSTARTUP_API_KEY=".length).trim().replace(/^"|"$/g, "") : null;
}

let key = readKey();
if (!key) {
  console.error("키를 찾지 못했어요. worker/.dev.vars 에 KSTARTUP_API_KEY=... 한 줄을 넣어 주세요.");
  process.exit(1);
}
if (key.includes("%")) { try { key = decodeURIComponent(key); } catch {} }
const redact = (s) => String(s).split(key).join("***").split(encodeURIComponent(key)).join("***");

const url = new URL("https://apis.data.go.kr/B552735/kisedKstartupService02/getAnnouncementInformation02");
url.searchParams.set("serviceKey", key);
url.searchParams.set("page", "1");
url.searchParams.set("perPage", "100");
url.searchParams.set("returnType", "json");
url.searchParams.set("cond[rcrt_prgs_yn::EQ]", "Y");
url.searchParams.set("cond[supt_regin::LIKE]", "대전");

const res = await fetch(url);
const text = await res.text();
console.log("HTTP", res.status, res.headers.get("content-type"));
let body;
try { body = JSON.parse(text); } catch {
  console.log("JSON이 아니에요. 앞부분:", redact(text.slice(0, 400)));
  process.exit(1);
}
const errHeader = body?.OpenAPI_ServiceResponse?.cmmMsgHeader;
if (errHeader) {
  console.log("API 오류:", redact(JSON.stringify(errHeader)));
  console.log("코드 30이면 키 승인 반영 대기 중일 수 있어요 (보통 1~2시간).");
  process.exit(1);
}
const items = extractItems(body);
console.log("최상위 키:", Object.keys(body).join(", "));
console.log("matchCount:", body.matchCount, "totalCount:", body.totalCount, "받은 건수:", items.length);
if (items[0]) {
  console.log("\n첫 공고의 필드 이름:");
  console.log(Object.keys(items[0]).join(", "));
  console.log("\n날짜·주소 필드 예:", JSON.stringify({
    pbanc_rcpt_bgng_dt: items[0].pbanc_rcpt_bgng_dt,
    pbanc_rcpt_end_dt: items[0].pbanc_rcpt_end_dt,
    detl_pg_url: items[0].detl_pg_url,
    supt_regin: items[0].supt_regin,
    supt_biz_clsfc: items[0].supt_biz_clsfc,
  }, null, 2));
}
const regions = {};
for (const it of items) regions[it.supt_regin] = (regions[it.supt_regin] || 0) + 1;
console.log("\nsupt_regin 값 분포 (서버가 지역 조건을 지켰는지):", regions);
console.log("대전 포함:", items.filter(isDaejeon).length, "/ 대전+입주:", items.filter((x) => isDaejeon(x) && isResidency(x)).length);

console.log("\n대전 공고 제목과 분야 (입주 키워드 다듬기용):");
for (const it of items.filter(isDaejeon).slice(0, 40)) {
  console.log(isResidency(it) ? " [입주]" : " [    ]", it.supt_biz_clsfc, "|", it.biz_pbanc_nm, "| 마감", it.pbanc_rcpt_end_dt);
}

const rows = pickDeadlines(items, todayKst());
console.log("\n최종 결과", rows.length, "건:");
for (const r of rows) console.log(" ", r.dday.padEnd(8), r.title, "|", r.url);
