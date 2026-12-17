// 실행: node --test test/   (프로젝트 폴더에서)
import test from "node:test";
import assert from "node:assert/strict";
import { toYmd, todayKst, pickDeadlines, pickResidency, regionsOf, placesOf, extractItems, normalizeUrl } from "../worker/src/core.js";
import { makeSampleResponse } from "../worker/src/sample.js";
import worker from "../worker/src/index.js";
import { parseDjbeaList, parseDateHour } from "../worker/src/djbea.js";
import { readFileSync } from "node:fs";

// 대전일자리경제진흥원 사업공고 "진행중" 목록 (2026-12-17 실제 화면에서 목록 부분만, 담당자 이름은 지움)
const DJBEA_HTML = readFileSync(new URL("./fixtures-djbea-20261217.html", import.meta.url), "utf8");
const isDjbea = (url) => String(url).includes("djbea.or.kr");

const NOW = new Date("2026-12-16T03:00:00Z"); // 한국 시간 12/16 정오

test("날짜 형식이 달라도 YYYYMMDD로 맞춘다", () => {
  assert.equal(toYmd("20261218"), "20261218");
  assert.equal(toYmd("2026-12-18 00:00:00"), "20261218");
  assert.equal(toYmd(""), null);
  assert.equal(toYmd(null), null);
  assert.equal(toYmd("-"), null);
});

test("한국 시간 기준 오늘", () => {
  assert.equal(todayKst(new Date("2026-12-16T15:30:00Z")), "20261217"); // KST 자정 넘김
  assert.equal(todayKst(NOW), "20261216");
});

test("샘플에서 대전 + 입주 공고만 골라 마감 임박 순으로 정렬", () => {
  const items = extractItems(makeSampleResponse(NOW));
  const rows = pickDeadlines(items, todayKst(NOW));
  assert.deepEqual(rows.map((r) => r.id), ["900003", "900001", "900002", "900004", "900005"]);
  assert.deepEqual(rows.map((r) => r.dday), ["D-DAY", "D-2", "D-9", "D-21", "마감일 확인 필요"]);
  // 걸러져야 할 것: 행사, 서울, 입주 무관, 이미 마감, 전국
  for (const id of ["900101", "900102", "900103", "900104", "900105"]) {
    assert.ok(!rows.some((r) => r.id === id), `${id} 는 빠져야 함`);
  }
});

test("실제 공고(2026-12-16 K-Startup 응답)를 맞게 분류한다", () => {
  const url = (sn) => `https://www.k-startup.go.kr/web/contents/bizpbanc-ongoing.do?schM=view&pbancSn=${sn}`;
  const items = [
    { pbanc_sn: 179966, biz_pbanc_nm: "2027년 대전광역시 서구 청년창업지원센터 입주기업 1차 모집 공고", supt_regin: "대전", supt_biz_clsfc: "시설ㆍ공간ㆍ보육", pbanc_rcpt_bgng_dt: "20261207", pbanc_rcpt_end_dt: "20261218", detl_pg_url: url(179966) },
    { pbanc_sn: 1, biz_pbanc_nm: "2026 우송대학교 AI 활용 LOCAL 창업교육", supt_regin: "대전", supt_biz_clsfc: "멘토링ㆍ컨설팅ㆍ교육", pbanc_rcpt_end_dt: "20270105" },
    { pbanc_sn: 179656, biz_pbanc_nm: "[대전창조경제혁신센터] 2026년 웰컴 스테이 지원사업 참여기업 모집 재공고", supt_regin: "대전", supt_biz_clsfc: "시설ㆍ공간ㆍ보육", pbanc_rcpt_end_dt: "20270228", detl_pg_url: url(179656) },
    { pbanc_sn: 176566, biz_pbanc_nm: "한남대학교 캠퍼스혁신파크 산학연혁신허브 입점기업 모집 공고(A동 교차지원 허용)", supt_regin: "대전", supt_biz_clsfc: "시설ㆍ공간ㆍ보육", pbanc_rcpt_end_dt: "20261231", detl_pg_url: url(176566) },
  ];
  const rows = pickDeadlines(items, todayKst(NOW));
  // 웰컴 스테이(179656)는 분야만 "시설ㆍ공간ㆍ보육" 이고 입주 모집이 아니라 빠진다
  assert.deepEqual(rows.map((r) => r.id), ["179966", "176566"]);
  assert.deepEqual(rows.map((r) => r.dday), ["D-2", "D-15"]);
  assert.equal(rows[0].url, url(179966));
});

test("지역 이름을 짧게 맞춘다", () => {
  assert.deepEqual(regionsOf("대전광역시"), ["대전"]);
  assert.deepEqual(regionsOf("대전, 세종, 충남, 충북"), ["대전", "세종", "충북", "충남"]);
  assert.deepEqual(regionsOf("충청남도"), ["충남"]);
  assert.deepEqual(regionsOf("전국"), ["전국"]);
  assert.deepEqual(regionsOf(""), ["기타"]);
});

test("모든 지역 입주 공고를 고르고, 대전만 고르는 것과 결과가 이어진다", () => {
  const items = extractItems(makeSampleResponse(NOW));
  const all = pickResidency(items, todayKst(NOW));
  // 샘플의 서울(900102), 전국(900105) 입주 공고도 들어온다
  assert.ok(all.some((r) => r.id === "900102" && r.regions.includes("서울")));
  assert.ok(all.some((r) => r.id === "900105" && r.regions.includes("전국")));
  // 입주와 무관(900103), 행사(900101), 이미 마감(900104)은 여전히 빠진다
  for (const id of ["900101", "900103", "900104"]) assert.ok(!all.some((r) => r.id === id));
  // 대전만 남기면 기존 결과와 같다
  assert.deepEqual(all.filter((r) => r.regions.includes("대전")).map((r) => r.id),
    pickDeadlines(items, todayKst(NOW)).map((r) => r.id));
});

test("전국 공고는 공고 글에서 실제 위치를 찾고, 행사(상담회)는 뺀다 (2026-12-16 실제 공고)", () => {
  assert.deepEqual(placesOf("한국장학재단 창업기숙사 5개 권역(서울, 부산, 대구, 광주, 대전)에서"), ["대전", "서울", "부산", "대구", "광주"]);
  assert.deepEqual(placesOf("중랑구에서 운영하는 중랑창업지원센터"), ["서울"]);
  assert.deepEqual(placesOf("서원대학교 산학협력단 창업보육"), []);
  const end = "20261231";
  const items = [
    { pbanc_sn: 179908, biz_pbanc_nm: "2027년 한국장학재단 창업기숙사 입주생 모집 안내", pbanc_ntrp_nm: "한국장학재단", supt_regin: "전국",
      pbanc_ctnt: "한국장학재단 창업기숙사 5개 권역(서울, 부산, 대구, 광주, 대전)에서 2027년 입주생을 모집합니다.", pbanc_rcpt_end_dt: end },
    { pbanc_sn: 179955, biz_pbanc_nm: "2026 창업보육센터·충북지방중소벤처기업청 수출상담회 안내", supt_regin: "전국", pbanc_rcpt_end_dt: end },
    { pbanc_sn: 175366, biz_pbanc_nm: "SK하이닉스청년창업파크 입주기업 모집(상시모집)", pbanc_ntrp_nm: "서원대학교 산학협력단", supt_regin: "전국", pbanc_rcpt_end_dt: end },
  ];
  const rows = pickResidency(items, "20261216");
  assert.deepEqual(rows.map((r) => r.id), ["179908", "175366"]);
  assert.ok(rows[0].regions.includes("대전") && rows[0].places.includes("대전"));
  assert.deepEqual(rows[1].places, []);
  assert.deepEqual(pickDeadlines(items, "20261216").map((r) => r.id), ["179908"]);
});

test("https:// 빠진 주소를 채운다", () => {
  assert.equal(normalizeUrl({ detl_pg_url: "www.k-startup.go.kr/a" }), "https://www.k-startup.go.kr/a");
  assert.equal(normalizeUrl({ detl_pg_url: "-" }), "https://www.k-startup.go.kr/");
});

test("XML식 응답(items.item)도 읽는다", () => {
  assert.equal(extractItems({ items: { item: [{ a: 1 }, { a: 2 }] } }).length, 2);
  assert.equal(extractItems({ items: { item: { a: 1 } } }).length, 1);
});

// ---- Worker 전체 흐름 ----

test("키가 없으면 샘플로 응답하고 키를 노출하지 않는다", async () => {
  const res = await worker.fetch(new Request("https://x.dev/api/deadlines"), {}, {});
  const body = await res.json();
  assert.equal(body.source, "sample");
  assert.ok(body.count >= 1);
});

test("키가 있으면 API를 여러 쪽 나눠 부르고 간격을 둔다", async () => {
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (isDjbea(url)) return new Response(DJBEA_HTML, { headers: { "content-type": "text/html" } });
    const u = new URL(url);
    calls.push({ at: Date.now(), page: u.searchParams.get("page"), key: u.searchParams.get("serviceKey"),
      cond: u.searchParams.get("cond[rcrt_prgs_yn::EQ]") });
    const page = Number(u.searchParams.get("page"));
    const data = page === 1
      ? Array.from({ length: 100 }, (_, i) => ({ pbanc_sn: `p1-${i}`, biz_pbanc_nm: "사업화 지원", supt_regin: "대전", pbanc_rcpt_end_dt: "20261230" }))
      : [{ pbanc_sn: "real-1", biz_pbanc_nm: "창업보육센터 입주기업 모집", supt_regin: "대전광역시", supt_biz_clsfc: "시설ㆍ공간ㆍ보육", pbanc_rcpt_end_dt: "20261219", detl_pg_url: "https://www.k-startup.go.kr/x" }];
    return new Response(JSON.stringify({ matchCount: 101, data }), { headers: { "content-type": "application/json" } });
  };
  try {
    const env = { KSTARTUP_API_KEY: "abc%2Bdef%3D%3D" }; // Encoding 키를 넣은 경우
    const res = await worker.fetch(new Request("https://x.dev/api/deadlines"), env, { waitUntil() {} });
    const body = await res.json();
    assert.equal(body.source, "kstartup");
    assert.equal(calls.length, 2);
    assert.equal(calls[0].key, "abc+def=="); // 풀어서 한 번만 인코딩
    assert.equal(calls[0].cond, "Y");
    assert.ok(calls[1].at - calls[0].at >= 450, "요청 사이 0.5초 간격");
    assert.equal(body.djbea.ok, true);
    assert.equal(body.count, 1 + 4); // K-Startup 1건 + 진흥원 입주 공고 4건
    assert.equal(body.items[0].id, "real-1"); // 12/19 마감이 가장 빠름
    assert.ok(!JSON.stringify(body).includes("abc"), "응답에 키가 섞이면 안 됨");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("키가 틀리면(XML 오류) 이유를 알려 준다", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(
    "<OpenAPI_ServiceResponse><cmmMsgHeader><errMsg>SERVICE ERROR</errMsg><returnAuthMsg>SERVICE_KEY_IS_NOT_REGISTERED_ERROR</returnAuthMsg><returnReasonCode>30</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>",
    { status: 200, headers: { "content-type": "text/xml" } });
  try {
    const res = await worker.fetch(new Request("https://x.dev/api/deadlines"), { KSTARTUP_API_KEY: "wrong" }, { waitUntil() {} });
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.match(body.error, /코드 30/);
    assert.match(body.error, /SERVICE_KEY_IS_NOT_REGISTERED_ERROR/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("키가 틀리면(실제 JSON 오류, HTTP 403) 이유를 알려 준다", async () => {
  // 2026-12-16 실제 응답 모양 그대로
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    OpenAPI_ServiceResponse: { cmmMsgHeader: {
      errMsg: "SERVICE_KEY_IS_NOT_REGISTERED_ERROR",
      returnAuthMsg: "등록되지 않은 서비스키",
      returnReasonCode: "30",
    } },
  }), { status: 403, headers: { "content-type": "application/json" } });
  try {
    const res = await worker.fetch(new Request("https://x.dev/api/deadlines"), { KSTARTUP_API_KEY: "wrong" }, { waitUntil() {} });
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.match(body.error, /코드 30/);
    assert.match(body.error, /등록되지 않은 서비스키/);
    assert.doesNotMatch(JSON.stringify(body), /wrong/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("첫 화면 HTML이 나온다", async () => {
  const res = await worker.fetch(new Request("https://x.dev/"), {}, {});
  const html = await res.text();
  assert.match(html, /대전 창업공간 입주 공고 마감 알림/);
});

test("진흥원 게시판: 실제 목록에서 공고·접수기간·마감 시각을 읽는다", () => {
  const items = parseDjbeaList(DJBEA_HTML);
  assert.equal(items.length, 12); // 13건 중 제목만 조금 바꿔 다시 올린 1건은 합침
  const yuseong = items.find((x) => x.biz_pbanc_nm.includes("유성보육실"));
  assert.equal(yuseong.pbanc_rcpt_bgng_dt, "20261210");
  assert.equal(yuseong.pbanc_rcpt_end_dt, "20261231");
  assert.equal(yuseong.rcpt_end_time, "18시");
  assert.equal(yuseong.supt_regin, "대전");
  assert.match(yuseong.detl_pg_url, /^https:\/\/www\.djbea\.or\.kr\/mps\/bizTskPbnc\/view\?.*tsk_pbnc_id=2026-0176$/);
  // "00시"는 시각이 정해지지 않은 것으로 본다
  const venture = items.find((x) => x.biz_pbanc_nm.includes("장영실관"));
  assert.equal(venture.pbanc_sn, "djbea-2026-0165"); // 최신 글만 남김
  assert.equal(venture.rcpt_end_time, "");
  assert.deepEqual(parseDateHour("2026-12-31 00시"), { ymd: "20261231", time: "" });
  assert.deepEqual(parseDateHour(""), { ymd: "", time: "" });
});

test("진흥원 게시판: 입주 공고만 대전 목록에 들어가고, 마감 시각이 행에 붙는다", () => {
  const rows = pickDeadlines(parseDjbeaList(DJBEA_HTML), "20261217");
  assert.deepEqual(rows.map((r) => r.id).sort(), ["djbea-2025-0110", "djbea-2026-0119", "djbea-2026-0165", "djbea-2026-0176"]);
  assert.equal(rows.find((r) => r.id === "djbea-2026-0176").endTime, "18시");
  assert.equal(rows.find((r) => r.id === "djbea-2026-0176").org, "대전일자리경제진흥원");
  assert.equal(rows.at(-1).id, "djbea-2026-0119"); // 2027-12-31 마감이 맨 뒤
});

test("진흥원 게시판이 실패해도 K-Startup 공고는 그대로 보여 준다", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (isDjbea(url)) throw new Error("down");
    return new Response(JSON.stringify({ matchCount: 1, data: [
      { pbanc_sn: "k1", biz_pbanc_nm: "창업보육센터 입주기업 모집", supt_regin: "대전", pbanc_rcpt_end_dt: "20271231" },
    ] }), { headers: { "content-type": "application/json" } });
  };
  try {
    const res = await worker.fetch(new Request("https://y.dev/api/deadlines"), { KSTARTUP_API_KEY: "k" }, { waitUntil() {} });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, "kstartup");
    assert.equal(body.djbea.ok, false);
    assert.deepEqual(body.items.map((r) => r.id), ["k1"]);
    assert.match(body.note, /불러오지 못했어요/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
