// 대전일자리경제진흥원 사업공고 게시판 읽기 (2026-12-17 추가)
//
// 왜: K-Startup API에 없는 대전 입주 공고가 이 게시판에만 올라온다
//     (12/17 확인: 진행 중 13건 중 입주 공고 5건, 모두 K-Startup에 없음).
// 규칙: robots.txt 에 금지 규칙이 없다 (2026-12-17 확인, 사이트맵만 있음). 로그인 없이 열리는 목록 1쪽만 읽는다.
//       "진행중" 필터(schGubun=02)를 걸면 한 쪽에 다 나온다. 30분 캐시는 index.js 가 같이 건다.
// 좋은 점: 접수기간에 마감 "시각"이 있다 (예: 2026-12-31 18시). K-Startup API에는 없는 정보다.

export const DJBEA_LIST_URL =
  "https://www.djbea.or.kr/mps/bizTskPbnc?menuKey=TOfnnvp207&schGubun=02&pageNum=1&rowCnt=50";
const DJBEA_VIEW_URL = "https://www.djbea.or.kr/mps/bizTskPbnc/view?menuKey=TOfnnvp207&tsk_pbnc_id=";
export const DJBEA_ORG = "대전일자리경제진흥원";

const decode = (s) =>
  String(s)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/** "2026-12-31 18시" → { ymd: "20261231", time: "18시" }. "00시"는 시각이 안 정해진 것으로 본다. */
export function parseDateHour(text) {
  const m = String(text ?? "").match(/(\d{4})-(\d{2})-(\d{2})(?:\s*(\d{1,2})시)?/);
  if (!m) return { ymd: "", time: "" };
  const hour = m[4] === undefined ? null : Number(m[4]);
  return { ymd: m[1] + m[2] + m[3], time: hour ? `${hour}시` : "" };
}

/**
 * 게시판 목록 HTML → K-Startup 응답과 같은 모양의 공고 목록.
 * 같은 모양으로 바꿔 두면 입주 판정·마감 정렬(core.js pickResidency)을 그대로 쓸 수 있다.
 */
export function parseDjbeaList(html) {
  const items = [];
  const seenTitles = new Set();
  for (const block of String(html).split('<div class="b-cont">').slice(1)) {
    const link = block.match(/lnk_pbnc_view"[^>]*?data-id="([^"]+)"[^>]*>\s*<strong>([\s\S]*?)<\/strong>/);
    if (!link) continue;
    const id = decode(link[1]);
    const title = decode(link[2].replace(/<[^>]*>/g, ""));
    const status = (block.match(/class="label ing"[^>]*>\s*([^<]*)/) || [])[1];
    if (status !== undefined && !/진행/.test(status)) continue; // "진행중"만
    const category = decode((block.match(/class="label type\d+"[^>]*>\s*([^<]*)/) || [])[1] ?? "");
    const period = decode((block.match(/접수기간<\/strong>\s*<span>([^<]*)/) || [])[1] ?? "");
    const [startText, endText] = period.split("~");
    const start = parseDateHour(startText);
    const end = parseDateHour(endText);

    // 같은 공고를 제목만 조금 바꿔 다시 올린 경우가 있다 (예: "…입주모집공고" / "…입주모집공고 실시").
    // 목록은 최신 글이 위에 있으므로 먼저 나온 것만 남긴다.
    const titleKey = title.replace(/\s+/g, "").replace(/실시$/, "");
    if (seenTitles.has(titleKey)) continue;
    seenTitles.add(titleKey);

    items.push({
      pbanc_sn: `djbea-${id}`,
      biz_pbanc_nm: title,
      pbanc_ntrp_nm: DJBEA_ORG,
      supt_regin: "대전",
      supt_biz_clsfc: category,
      pbanc_rcpt_bgng_dt: start.ymd,
      pbanc_rcpt_end_dt: end.ymd,
      rcpt_end_time: end.time,
      detl_pg_url: DJBEA_VIEW_URL + encodeURIComponent(id),
    });
  }
  return items;
}
