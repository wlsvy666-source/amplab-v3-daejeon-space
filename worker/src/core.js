// 핵심 로직: K-Startup 공고 목록에서 "대전 + 입주(창업공간)" 공고만 골라
// 접수 마감이 가까운 순서로 정렬한다. 네트워크와 무관한 순수 함수라 테스트하기 쉽다.

// 대전 공고로 볼 지역 값. supt_regin 예: "대전", "대전광역시", "대전, 세종, 충남, 충북"
const DAEJEON = /대전/;

// 지역 이름을 짧은 이름으로 맞춘다. 화면의 지역 필터가 이 순서대로 버튼을 만든다.
// supt_regin 이 "대전광역시", "충청남도", "대전, 세종, 충남" 처럼 와도 같은 이름이 되게 한다.
export const REGIONS = [
  ["대전", /대전/], ["서울", /서울/], ["부산", /부산/], ["대구", /대구/], ["인천", /인천/],
  ["광주", /광주/], ["울산", /울산/], ["세종", /세종/], ["경기", /경기/], ["강원", /강원/],
  ["충북", /충북|충청북/], ["충남", /충남|충청남/], ["전북", /전북|전라북/], ["전남", /전남|전라남/],
  ["경북", /경북|경상북/], ["경남", /경남|경상남/], ["제주", /제주/], ["전국", /전국/],
];

// "전국" 공고는 어느 지역 사람이든 지원할 수 있다는 뜻이고, 공간은 특정 지역에 있다 (12/16 실제 10건 확인).
// 그래서 제목·기관·공고 내용에서 실제 위치를 찾는다. 시·도 이름이 없을 때를 위해 잘 알려진 시·구 이름도 본다.
// 다른 뜻으로 자주 쓰이는 말(화성, 고양, 용인, 경주, 진주, 양산, 동작 등)과 여러 시에 있는 구 이름(중구, 서구 등)은 일부러 뺐다.
const PLACES = [
  ["서울", /강남구|서초|송파|강동구|마포|서대문|은평|종로|중랑|양천|강서구|구로|금천구|영등포|관악|성동구|광진|동대문|성북|도봉|노원|용산/],
  ["경기", /수원|성남|판교|안양|동탄|부천|평택|파주|김포|의정부|광명|하남시|군포|안산시|시흥/],
  ["충북", /청주|충주|제천|오송|오창/], ["충남", /천안|아산|당진|서산시/],
  ["전북", /전주|군산|익산/], ["전남", /목포|여수|순천|나주/], ["경북", /포항/], ["경남", /창원|김해/],
  ["강원", /춘천|원주|강릉/],
];

/** "전국" 공고의 실제 위치 찾기. 못 찾으면 빈 목록. */
export function placesOf(text) {
  const s = String(text ?? "");
  const out = REGIONS.filter(([name, re]) => name !== "전국" && re.test(s)).map(([name]) => name);
  for (const [name, re] of PLACES) if (!out.includes(name) && re.test(s)) out.push(name);
  return out;
}

/** supt_regin 값을 짧은 지역 이름 목록으로. 예: "대전, 세종, 충남" → ["대전", "세종", "충남"] */
export function regionsOf(value) {
  const s = String(value ?? "");
  const out = REGIONS.filter(([, re]) => re.test(s)).map(([name]) => name);
  return out.length ? out : ["기타"];
}

// 입주(창업공간) 공고로 볼 키워드. 제목(biz_pbanc_nm)에 있어야 한다.
// 지원분야(supt_biz_clsfc)가 "시설ㆍ공간ㆍ보육" 인 것만으로는 넣지 않는다.
// 2026-12-16 실제 데이터: 분야만 맞고 입주 모집이 아닌 공고가 있었다
// (예: 대전 이전 기업 정착 지원 "웰컴 스테이"). 진표 님 판단으로 제외.
// "보육실": 진흥원 게시판의 "유성보육실 공실 추가모집 공고" (12/17 추가)
const TITLE_KEYWORDS = /입주|보육센터|보육실|창업공간|창업 공간|공유오피스|입점|메이커스페이스|창업보육|스타트업\s?파크|창업존/;

// 입주 공고처럼 보여도 실제로는 입주기업 대상 행사인 경우를 거른다.
// 예: "창업보육센터 입주기업 수출상담회" (공식 문서의 예시 제목)
// "상담회"는 12/16 실제 데이터에서 "창업보육센터·…수출상담회 안내" 가 입주 공고로 잘못 들어와서 추가했다.
const EXCLUDE_KEYWORDS = /입주기업\s?(대상|수출|상담|교육|네트워킹|IR|간담회|설명회)|선정\s?결과|결과\s?발표|합격자|상담회/;

/**
 * 날짜 문자열을 "YYYYMMDD"로 맞춘다.
 * 문서에는 "2012-12-01 00:00:00", 실제 응답은 "20121201" 형태가 섞여 있어 숫자만 뽑는다.
 */
export function toYmd(value) {
  if (value == null) return null;
  const digits = String(value).replace(/\D/g, "");
  if (digits.length < 8) return null;
  const ymd = digits.slice(0, 8);
  const y = Number(ymd.slice(0, 4));
  const m = Number(ymd.slice(4, 6));
  const d = Number(ymd.slice(6, 8));
  if (y < 2000 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return ymd;
}

/** 한국 시간 기준 오늘 날짜 "YYYYMMDD" */
export function todayKst(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10).replace(/-/g, "");
}

/** 두 "YYYYMMDD" 사이의 일수 (end - start) */
export function daysBetween(startYmd, endYmd) {
  const toUtc = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  return Math.round((toUtc(endYmd) - toUtc(startYmd)) / 86400000);
}

export function dDayLabel(days) {
  if (days === 0) return "D-DAY";
  if (days > 0) return `D-${days}`;
  return `마감 (D+${-days})`;
}

/** API 응답에서 공고 배열 꺼내기. JSON(data[])과 XML식(items.item) 둘 다 받는다. */
export function extractItems(body) {
  if (!body || typeof body !== "object") return [];
  if (Array.isArray(body.data)) return body.data;
  const item = body?.items?.item ?? body?.response?.body?.items?.item;
  if (Array.isArray(item)) return item;
  if (item && typeof item === "object") return [item];
  return [];
}

export function isDaejeon(item) {
  return DAEJEON.test(String(item.supt_regin ?? ""));
}

export function isResidency(item) {
  const title = String(item.biz_pbanc_nm ?? item.intg_pbanc_biz_nm ?? "");
  if (EXCLUDE_KEYWORDS.test(title)) return false;
  return TITLE_KEYWORDS.test(title);
}

/** 상세 페이지 주소를 정리한다. 문서 예시처럼 https:// 가 빠진 경우를 채운다. */
export function normalizeUrl(item) {
  const raw = String(item.detl_pg_url ?? item.biz_gdnc_url ?? "").trim();
  if (!raw || raw === "-") return "https://www.k-startup.go.kr/";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.replace(/^\/+/, "")}`;
}

/**
 * 핵심 기능: 대전 + 입주 공고만 골라 마감 임박 순으로 정렬.
 * (전 지역 결과에서 대전만 남긴 것. 테스트와 inspect 도구가 쓴다)
 */
export function pickDeadlines(items, today = todayKst()) {
  return pickResidency(items, today).filter((r) => r.regions.includes("대전"));
}

/** 행의 지역 정보. "전국" 공고는 실제 위치(places)도 찾아 regions 에 더한다. */
function regionInfo(item) {
  const regions = regionsOf(item.supt_regin);
  if (!regions.includes("전국")) return { regions, places: [] };
  const text = [item.biz_pbanc_nm, item.intg_pbanc_biz_nm, item.pbanc_ntrp_nm, item.pbanc_ctnt].join(" ");
  const places = placesOf(text);
  return { regions: [...regions, ...places.filter((p) => !regions.includes(p))], places };
}

/**
 * 모든 지역의 입주 공고를 골라 마감 임박 순으로 정렬. 각 행에 regions(짧은 지역 이름 목록)를 붙인다.
 * 화면은 기본으로 "대전"만 보여 주고, 지역 필터로 다른 지역도 볼 수 있다.
 * - 이미 마감된 공고(오늘보다 이전)는 뺀다.
 * - 마감일이 없는 공고는 맨 뒤에 "마감일 확인 필요"로 둔다.
 */
export function pickResidency(items, today = todayKst()) {
  const seen = new Set();
  const rows = [];
  for (const item of items) {
    if (!isResidency(item)) continue;
    const key = String(item.pbanc_sn ?? item.biz_pbanc_nm);
    if (seen.has(key)) continue;
    seen.add(key);

    const end = toYmd(item.pbanc_rcpt_end_dt);
    const start = toYmd(item.pbanc_rcpt_bgng_dt);
    const days = end ? daysBetween(today, end) : null;
    if (days !== null && days < 0) continue; // 이미 마감

    rows.push({
      id: key,
      title: String(item.biz_pbanc_nm ?? item.intg_pbanc_biz_nm ?? "(제목 없음)"),
      org: String(item.pbanc_ntrp_nm ?? item.sprv_inst ?? ""),
      region: String(item.supt_regin ?? ""),
      ...regionInfo(item),
      category: String(item.supt_biz_clsfc ?? ""),
      start,
      end,
      days,
      dday: days === null ? "마감일 확인 필요" : dDayLabel(days),
      endTime: String(item.rcpt_end_time ?? ""), // 마감 시각 (진흥원 게시판에만 있음, 예: "18시")
      url: normalizeUrl(item),
    });
  }
  rows.sort((a, b) => {
    if (a.days === null && b.days === null) return 0;
    if (a.days === null) return 1;
    if (b.days === null) return -1;
    return a.days - b.days;
  });
  return rows;
}
