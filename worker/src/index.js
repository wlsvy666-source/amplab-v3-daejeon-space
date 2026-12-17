// Cloudflare Worker: 대전 창업공간 입주 공고 마감 알림
//   GET /                → 화면 (index 페이지)
//   GET /api/deadlines   → 전국 입주 공고를 마감 임박 순으로 (JSON). 화면이 기본으로 대전만 보여 준다
//   GET /api/deadlines?sample=1 → 인증키 없이 샘플 데이터로
//
// 공고 출처 두 곳:
//   1) 창업진흥원 K-Startup 공식 오픈API (전국)
//   2) 대전일자리경제진흥원 사업공고 게시판 (robots.txt 허용, 로그인 없음. 진행 중 목록 1쪽만). 12/17 추가
//      이 게시판이 실패해도 K-Startup 공고는 그대로 보여 준다.
//
// 인증키는 Worker의 비밀 환경변수 KSTARTUP_API_KEY 에만 둔다. 브라우저로는 절대 보내지 않는다.

import { extractItems, pickResidency, todayKst } from "./core.js";
import { makeSampleResponse } from "./sample.js";
import { DJBEA_LIST_URL, parseDjbeaList } from "./djbea.js";
import { PAGE_HTML } from "./page.js";

const API_URL =
  "https://apis.data.go.kr/B552735/kisedKstartupService02/getAnnouncementInformation02";
const PER_PAGE = 100;
const MAX_PAGES = 5; // 한 번 새로고침에 최대 5번만 요청
const REQUEST_GAP_MS = 500; // 요청 사이 0.5초 쉬기
const CACHE_SECONDS = 30 * 60; // 같은 결과를 30분 동안 재사용 (원본은 실시간 갱신이지만, 공고는 보통 1~2주 열려 있어 30분 지연은 괜찮음)
const TIMEOUT_MS = 10000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

// 공공데이터포털은 "Encoding 키"와 "Decoding 키"를 같이 준다.
// URLSearchParams가 다시 인코딩하므로 Decoding 키가 맞다. Encoding 키를 넣어도 풀어서 쓴다.
function normalizeKey(key) {
  const k = String(key).trim();
  if (!k.includes("%")) return k;
  try {
    return decodeURIComponent(k);
  } catch {
    return k;
  }
}

async function fetchPage(serviceKey, page) {
  const url = new URL(API_URL);
  url.searchParams.set("serviceKey", serviceKey);
  url.searchParams.set("page", String(page));
  url.searchParams.set("perPage", String(PER_PAGE));
  url.searchParams.set("returnType", "json");
  url.searchParams.set("cond[rcrt_prgs_yn::EQ]", "Y"); // 모집 중인 공고만
  // 지역 조건은 넣지 않는다. 전국 모집 중 공고는 120건 안팎이라(2026-12-16 기준 122건) 2번이면 다 받는다.
  // 지역은 core.js 의 regionsOf 로 나누고, 화면에서 고른다 (기본: 대전).

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    // 키가 틀리면 JSON 대신 XML 오류(예: SERVICE_KEY_IS_NOT_REGISTERED_ERROR)가 온다
    const code = (text.match(/<returnReasonCode>([^<]+)</) || [])[1];
    const msg = (text.match(/<returnAuthMsg>([^<]+)</) || text.match(/<errMsg>([^<]+)</) || [])[1];
    throw new Error(`K-Startup API 오류 (HTTP ${res.status}${code ? `, 코드 ${code}` : ""}${msg ? `, ${msg}` : ""})`);
  }
  // 실제로는 키 오류가 JSON으로도 온다 (2026-12-16 확인, HTTP 403):
  // { "OpenAPI_ServiceResponse": { "cmmMsgHeader": { "errMsg", "returnAuthMsg", "returnReasonCode" } } }
  const header = body?.OpenAPI_ServiceResponse?.cmmMsgHeader;
  if (header) {
    const code = header.returnReasonCode;
    const msg = header.returnAuthMsg || header.errMsg;
    throw new Error(`K-Startup API 오류 (HTTP ${res.status}${code ? `, 코드 ${code}` : ""}${msg ? `, ${msg}` : ""})`);
  }
  if (!res.ok) throw new Error(`K-Startup API 오류 (HTTP ${res.status})`);
  return body;
}

async function loadLive(env) {
  const serviceKey = normalizeKey(env.KSTARTUP_API_KEY);
  const all = [];
  let requests = 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    if (page > 1) await sleep(REQUEST_GAP_MS);
    const body = await fetchPage(serviceKey, page);
    requests++;
    const items = extractItems(body);
    all.push(...items);
    const total = Number(body.matchCount ?? body.totalCount ?? 0);
    if (items.length === 0 || page * PER_PAGE >= total) break;
  }
  return { items: all, requests };
}

// Worker 기본 요청에는 User-Agent가 비어 있는데, 진흥원 서버는 이때 오류 화면(511바이트)을 돌려준다 (12/17 확인).
// 브라우저인 척하지 않고, 이 사이트 이름과 주소를 그대로 밝힌다.
const DJBEA_USER_AGENT = "daejeon-startup-space-deadlines/0.1 (+https://daejeon-startup-space-deadlines.wlsvy101k.workers.dev)";

// 진흥원 게시판 목록 1쪽. 실패하면 오류를 던지지 않고 { ok: false } 로 돌려준다.
async function loadDjbea() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(DJBEA_LIST_URL, { signal: controller.signal, headers: { accept: "text/html", "user-agent": DJBEA_USER_AGENT } });
    if (!res.ok) return { ok: false, items: [], error: `HTTP ${res.status}` };
    const items = parseDjbeaList(await res.text());
    // 목록을 읽었는데 0건이면 게시판 모양이 바뀌었을 수 있다 → 실패로 표시해서 알아챌 수 있게
    if (items.length === 0) return { ok: false, items: [], error: "게시판에서 공고를 찾지 못했어요" };
    return { ok: true, items };
  } catch (err) {
    return { ok: false, items: [], error: err.name === "AbortError" ? "시간 초과" : "연결 실패" };
  } finally {
    clearTimeout(timer);
  }
}

async function handleDeadlines(request, env, ctx) {
  const url = new URL(request.url);
  const wantSample = url.searchParams.get("sample") === "1";
  const hasKey = Boolean(env.KSTARTUP_API_KEY);
  const today = todayKst();

  if (wantSample || !hasKey) {
    const rows = pickResidency(extractItems(makeSampleResponse()), today);
    return json({
      source: "sample",
      note: hasKey
        ? "샘플 데이터로 보는 중이에요."
        : "인증키가 아직 없어서 샘플 데이터로 보여 주고 있어요.",
      today,
      fetchedAt: new Date().toISOString(),
      scanned: 10,
      count: rows.length,
      items: rows,
    });
  }

  // 30분 캐시: 새로고침을 여러 번 해도 API에는 30분에 한 번만 요청한다
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKey = new Request(`${url.origin}/__cache/deadlines/v3b-djbea/${today}`); // 결과 모양이 바뀌면 v 를 올린다
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  try {
    // 서로 다른 서버라 동시에 요청한다 (K-Startup 안에서는 0.5초 간격 그대로)
    const [{ items, requests }, djbea] = await Promise.all([loadLive(env), loadDjbea()]);
    const rows = pickResidency([...items, ...djbea.items], today);
    const res = json(
      {
        source: "kstartup",
        note: djbea.ok
          ? "창업진흥원 K-Startup 공고(공공데이터포털)와 대전일자리경제진흥원 게시판 공고예요. 마감일은 공고 원문에서 한 번 더 확인하세요."
          : "창업진흥원 K-Startup 공고(공공데이터포털)예요. 대전일자리경제진흥원 게시판은 지금 불러오지 못했어요. 마감일은 공고 원문에서 한 번 더 확인하세요.",
        today,
        fetchedAt: new Date().toISOString(),
        requests,
        scanned: items.length,
        djbea: { ok: djbea.ok, scanned: djbea.items.length, ...(djbea.ok ? {} : { error: djbea.error }) },
        count: rows.length,
        items: rows,
      },
      200,
      // 진흥원을 못 읽었으면 5분만 저장해서 빨리 다시 시도한다
      { "cache-control": `public, max-age=${djbea.ok ? CACHE_SECONDS : 5 * 60}` }
    );
    if (cache) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  } catch (err) {
    return json({ source: "error", error: String(err.message || err), today, items: [] }, 502);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== "GET") return new Response("Method Not Allowed", { status: 405 });
    if (url.pathname === "/api/deadlines") return handleDeadlines(request, env, ctx);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(PAGE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    return new Response("Not Found", { status: 404 });
  },
};
