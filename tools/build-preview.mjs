// 미리보기용 정적 HTML 만들기: Worker 없이 브라우저에서 샘플 데이터로 화면을 볼 수 있게 한다.
// 실행: node tools/build-preview.mjs  → preview/index.html
import { readFileSync, writeFileSync } from "node:fs";
import { PAGE_HTML } from "../worker/src/page.js";
const strip = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/^import .*$/gm, "").replace(/^export /gm, "");
const shim = `<style>/* 미리보기 창은 파일 내려받기를 막아서 캘린더 버튼을 숨김 */ .row-actions button { display: none; }</style>
<script>
(function(){
${strip("../worker/src/core.js")}
${strip("../worker/src/sample.js")}
window.fetch = function(){
  var rows = pickResidency(extractItems(makeSampleResponse()), todayKst());
  var body = { source: "sample", note: "미리보기", today: todayKst(), fetchedAt: new Date().toISOString(), scanned: 10, count: rows.length, items: rows };
  return Promise.resolve(new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }));
};
})();
</script>`;
const meta = '<meta name="claude:search" content="대전 창업공간과 보육센터 입주 모집 공고를 접수 마감이 가까운 순서로 보여 주는 웹페이지 미리보기. D-day 카드, 요약 숫자, 기간 필터와 검색이 있는 깔끔한 목록 화면이며 샘플 데이터로 동작한다. 공고 마감 알림, 지원사업 마감 캘린더와 비슷하다." />';
const html = PAGE_HTML.replace("</title>", "</title>\n" + meta).replace("</head>", shim + "\n</head>");
writeFileSync(new URL("../preview/index.html", import.meta.url), html);
console.log("preview/index.html", html.length);
