// 인증키 없이도 화면과 로직을 확인하기 위한 "가짜" 응답.
// 필드 이름과 모양은 공식 문서(공공데이터포털 15125364)의 응답 항목을 따랐지만,
// 공고 내용·기관 이름·번호는 모두 지어낸 예시라 실제 공고가 아니다. 제목 앞에 [샘플]을 붙였다.
// 날짜는 오늘을 기준으로 만들어서 언제 열어도 D-day가 자연스럽게 보인다.

import { todayKst } from "./core.js";

function shift(todayYmd, days) {
  const d = new Date(Date.UTC(+todayYmd.slice(0, 4), +todayYmd.slice(4, 6) - 1, +todayYmd.slice(6, 8)));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

export function makeSampleResponse(now = new Date()) {
  const t = todayKst(now);
  const row = (sn, title, region, category, startOffset, endOffset, extra = {}) => ({
    pbanc_sn: String(sn),
    intg_pbanc_yn: "N",
    biz_pbanc_nm: title,
    supt_biz_clsfc: category,
    supt_regin: region,
    pbanc_rcpt_bgng_dt: startOffset === null ? "" : shift(t, startOffset),
    pbanc_rcpt_end_dt: endOffset === null ? "" : shift(t, endOffset),
    pbanc_ntrp_nm: "예시 창업지원기관",
    sprv_inst: "공공기관",
    detl_pg_url: "https://www.k-startup.go.kr/",
    rcrt_prgs_yn: "Y",
    ...extra,
  });

  const data = [
    // 통과해야 하는 것 (대전 + 입주)
    row(900001, "[샘플] 2027년 상반기 창업보육센터 입주기업 모집", "대전", "시설ㆍ공간ㆍ보육", -10, 2),
    row(900002, "[샘플] 청년 창업공간 신규 입주자 모집 공고", "대전광역시", "시설ㆍ공간ㆍ보육", -3, 9),
    row(900003, "[샘플] 메이커스페이스 입주 스타트업 모집", "대전, 세종, 충남, 충북", "시설ㆍ공간ㆍ보육", -1, 0),
    row(900004, "[샘플] 공유오피스 입주기업 추가 모집", "대전", "시설ㆍ공간ㆍ보육", 0, 21,
      // 문서 예시처럼 https:// 가 빠진 주소도 처리되는지 확인용
      { detl_pg_url: "www.k-startup.go.kr/" }),
    row(900005, "[샘플] 창업존 입주기업 수시 모집 (마감일 미정)", "대전", "시설ㆍ공간ㆍ보육", -5, null),

    // 걸러져야 하는 것
    row(900101, "[샘플] 창업보육센터 입주기업 수출상담회", "대전", "행사ㆍ네트워크", -2, 5), // 입주기업 대상 행사
    row(900102, "[샘플] 서울 창업공간 입주기업 모집", "서울", "시설ㆍ공간ㆍ보육", -2, 4), // 다른 지역
    row(900103, "[샘플] 사업화 자금 지원 공고", "대전", "사업화", -2, 3), // 입주와 무관
    row(900104, "[샘플] 지난달 마감된 입주기업 모집", "대전", "시설ㆍ공간ㆍ보육", -40, -5), // 이미 마감
    row(900105, "[샘플] 전국 단위 창업보육센터 입주 모집", "전국", "시설ㆍ공간ㆍ보육", -2, 6), // 대전 한정 아님
  ];

  return {
    currentCount: data.length,
    matchCount: data.length,
    page: 1,
    perPage: 100,
    totalCount: data.length,
    data,
  };
}
