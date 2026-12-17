// 화면 한 장. Worker가 그대로 내려준다.
// 디자인 방향: (흑백 + 파랑 하나, 거대한 글자, 넉넉한 여백, 흐림 → 또렷 등장)
// 주의: 이 파일은 JS 템플릿 문자열이라 안쪽(CSS·스크립트 포함)에서 백틱·달러중괄호·역슬래시를 쓰지 않는다.
export const PAGE_HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="description" content="대전에서 모집 중인 창업공간·보육센터 입주 공고를 접수 마감이 가까운 순서로 보여 드려요." />
<meta name="theme-color" content="#fbfbfc" />
<title>대전 창업공간 입주 공고 마감 알림</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23ffb48a'/%3E%3Cstop offset='1' stop-color='%23ff6a3d'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Crect x='16' y='18' width='32' height='30' rx='6' fill='white'/%3E%3Crect x='16' y='18' width='32' height='9' rx='4' fill='%23ffd9c6'/%3E%3C/svg%3E" />
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<style>
  :root {
    --bg: #fbfbfc;
    --bg-edge: #efeff2;
    --ink: #0b0b0c;
    --ink-2: #3a3a40;
    --muted: #63636b;
    --card: #f2f2f4;
    --card-2: #e9e9ed;
    --line: #dedee3;
    --blue: #1d35e8;
    --blue-glow: rgba(29, 53, 232, 0.32);
    --red: #d92d20;
    --red-soft: #fde8e6;
    --orange: #c4320a;
    --orange-soft: #ffeadb;
    --green: #157f3c;
    --green-soft: #e3f5e9;
    --header-bg: rgba(251, 251, 252, 0.72);
    --radius: 28px;
    --max: 1160px;
    --gutter: clamp(20px, 5vw, 56px);
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0b0b0c; --bg-edge: #050506;
      --ink: #f4f4f6; --ink-2: #cfcfd6; --muted: #9a9aa3;
      --card: #18181b; --card-2: #222226; --line: #2c2c31;
      --blue: #4d63ff; --blue-glow: rgba(77, 99, 255, 0.35);
      --red: #ff6b5e; --red-soft: #3a1a17;
      --orange: #ff9a5c; --orange-soft: #3a2415;
      --green: #5fd48a; --green-soft: #15301f;
      --header-bg: rgba(11, 11, 12, 0.7);
    }
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; scroll-padding-top: 88px; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
  body {
    margin: 0; background: var(--bg); color: var(--ink);
    font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif;
    font-size: 17px; line-height: 1.6; letter-spacing: -0.012em;
    /* 한글 단어가 중간에서 끊기지 않게 (예: 스마트 / 폰 X). 지우지 말 것 */
    word-break: keep-all; overflow-wrap: break-word;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.6s var(--ease), color 0.6s var(--ease);
  }
  a { color: inherit; }
  button { font: inherit; }
  :focus-visible { outline: 3px solid var(--blue); outline-offset: 3px; border-radius: 12px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .skip { position: absolute; left: 12px; top: -60px; z-index: 50; background: var(--ink); color: var(--bg); padding: 10px 16px; border-radius: 999px; text-decoration: none; }
  .skip:focus { top: 12px; }
  .container { max-width: calc(var(--max) + var(--gutter) * 2); margin: 0 auto; padding-left: max(var(--gutter), env(safe-area-inset-left)); padding-right: max(var(--gutter), env(safe-area-inset-right)); }

  /* 검정 구간에 들어서면 페이지 전체가 어두워짐 */
  html.dark-zone body { background: #000; color: #f4f4f6; }

  /* ── 머리말 ───────────────────────────── */
  .topbar { position: sticky; top: 0; z-index: 20; background: var(--header-bg); -webkit-backdrop-filter: blur(18px) saturate(1.5); backdrop-filter: blur(18px) saturate(1.5); transition: background-color 0.6s var(--ease), color 0.6s var(--ease); }
  html.dark-zone .topbar { background: rgba(0, 0, 0, 0.6); color: #f4f4f6; }
  .topbar .container { display: flex; align-items: center; gap: 24px; height: 72px; }
  .brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; font-weight: 600; font-size: 17px; letter-spacing: -0.02em; white-space: nowrap; }
  .brand .mark { width: 26px; height: 26px; border-radius: 8px; background: linear-gradient(135deg, #ffb48a, #ff6a3d); display: grid; place-items: center; box-shadow: 0 4px 10px rgba(255, 106, 61, 0.3); }
  .brand .mark i { width: 12px; height: 11px; border-radius: 3px; background: #fff; display: block; border-top: 3px solid #ffd9c6; }
  .nav { display: flex; gap: 28px; margin-left: 28px; }
  .nav a { text-decoration: none; font-size: 15.5px; color: inherit; opacity: 0.86; white-space: nowrap; }
  .nav a:hover { opacity: 1; }
  .top-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
  .status { display: inline-flex; align-items: center; gap: 10px; padding: 5px 5px 5px 16px; border: 1px solid currentColor; border-radius: 999px; font-size: 14px; white-space: nowrap; }
  .status .lamp { width: 26px; height: 26px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; transition: background-color 0.4s; }
  html.dark-zone .status .lamp { background: #f4f4f6; }
  .status .lamp i { width: 8px; height: 8px; border-radius: 50%; background: #9a9aa3; display: block; }
  .status.live .lamp i { background: #4ade80; box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.25); }
  .status.sample .lamp i { background: #ffb48a; }
  .status.err .lamp i { background: #ff6b5e; }
  .status.idle .lamp i { animation: blink 1s infinite alternate; }
  @keyframes blink { from { opacity: 0.3; } to { opacity: 1; } }

  /* ── 버튼 ─────────────────────────────── */
  .pill { display: inline-flex; align-items: center; justify-content: center; gap: 12px; min-height: 48px; padding: 0 24px; border-radius: 999px; border: 1px solid transparent; font-size: 16px; font-weight: 500; text-decoration: none; cursor: pointer; white-space: nowrap; transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease), background-color 0.25s; }
  .pill:hover { transform: translateY(-1px); }
  .pill:active { transform: translateY(0) scale(0.98); }
  .pill.ink { background: var(--ink); color: var(--bg); }
  html.dark-zone .pill.ink { background: #f4f4f6; color: #0b0b0c; }
  .pill.blue { background: var(--blue); color: #fff; box-shadow: 0 10px 28px var(--blue-glow); padding-right: 8px; }
  .pill.blue:hover { box-shadow: 0 14px 34px var(--blue-glow); }
  .pill.ghost { background: transparent; color: inherit; border-color: var(--line); }
  .pill.ghost:hover { border-color: currentColor; }
  .pill.small { min-height: 40px; padding: 0 18px; font-size: 15px; }
  .pill.blue.small { padding-right: 6px; }
  .pill .arrow { width: 32px; height: 32px; border-radius: 50%; background: #fff; color: var(--blue); display: grid; place-items: center; flex: none; transition: transform 0.25s var(--ease); }
  .pill.small .arrow { width: 28px; height: 28px; }
  .pill:hover .arrow { transform: translateX(2px); }

  /* ── 첫 화면 ─────────────────────────── */
  .hero { position: relative; min-height: min(82vh, 760px); display: grid; place-items: center; text-align: center; padding: 72px 0 96px; margin-top: -72px; padding-top: 144px; background: radial-gradient(ellipse 70% 60% at 50% 42%, #ffffff 0%, var(--bg) 55%, var(--bg-edge) 100%); }
  @media (prefers-color-scheme: dark) { .hero { background: radial-gradient(ellipse 70% 60% at 50% 42%, #17171a 0%, var(--bg) 60%, var(--bg-edge) 100%); } }
  .hero h1 { margin: 0; font-weight: 600; font-size: clamp(40px, 10.4vw, 120px); line-height: 1.08; letter-spacing: -0.045em; }
  .hero h1 .line { display: block; white-space: nowrap; }
  .tile { display: inline-grid; place-items: center; width: 0.86em; height: 0.86em; border-radius: 0.22em; vertical-align: -0.1em; margin-right: 0.16em; transform: rotate(-6deg); box-shadow: 0 0.12em 0.3em rgba(0, 0, 0, 0.16), inset 0 2px 0 rgba(255, 255, 255, 0.45); transition: transform 0.5s var(--ease), background 0.5s; }
  .tile svg { width: 56%; height: 56%; }
  .tile.peach { background: linear-gradient(150deg, #ffc49f, #ff6a3d); }
  .tile.blue { background: linear-gradient(150deg, #7d8cff, #1d35e8); }
  .tile.green { background: linear-gradient(150deg, #8ee6a8, #1f9d55); }
  .rot { display: inline-block; transition: opacity 0.35s var(--ease), filter 0.35s var(--ease), transform 0.35s var(--ease); }
  .rot.out { opacity: 0; filter: blur(10px); transform: translateY(0.12em); }
  .tile.out { transform: rotate(-6deg) scale(0.6); }
  .hero .sub { max-width: 34em; margin: 28px auto 0; color: var(--muted); font-size: clamp(16px, 1.6vw, 19px); }
  .hero .when { margin: 10px 0 0; font-size: 14px; color: var(--muted); min-height: 1.5em; }
  .hero .ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 36px; }

  /* ── 섹션 공통 ────────────────────────── */
  section.block { padding: clamp(72px, 10vw, 140px) 0 0; }
  .kicker { font-size: 14px; color: var(--muted); margin: 0 0 14px; }
  h2.display { margin: 0; font-weight: 600; font-size: clamp(34px, 6vw, 72px); line-height: 1.08; letter-spacing: -0.04em; }
  .section-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px 40px; flex-wrap: wrap; margin-bottom: 36px; }

  /* ── 요약 숫자 (큰 한 단어 카드) ──────── */
  .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .stat { background: var(--card); border-radius: var(--radius); padding: 28px 28px 30px; min-height: 260px; display: flex; flex-direction: column; min-width: 0; }
  .stat .value { margin: 0; font-weight: 600; font-size: clamp(52px, 6.4vw, 80px); line-height: 1; letter-spacing: -0.05em; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .stat .value .unit { font-size: 0.5em; letter-spacing: -0.03em; margin-left: 0.06em; }
  .stat.hot .value { color: var(--red); }
  .stat .label { margin: auto 0 6px; padding-top: 28px; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; }
  .stat .hint { margin: 0; color: var(--muted); font-size: 15px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 3.2em; }

  /* ── 안내 띠 ──────────────────────────── */
  .banner { display: none; gap: 14px; align-items: center; padding: 18px 20px; border-radius: 22px; margin-bottom: 20px; background: var(--card); flex-wrap: wrap; }
  .banner.show { display: flex; }
  .banner.error { background: var(--red-soft); }
  .banner .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--blue); flex: none; box-shadow: 0 0 0 5px var(--blue-glow); }
  .banner.error .dot { background: var(--red); box-shadow: 0 0 0 5px rgba(217, 45, 32, 0.18); }
  .banner .txt { flex: 1 1 260px; min-width: 0; font-size: 15.5px; }
  .banner strong { font-weight: 600; margin-right: 6px; }
  .banner .txt span { color: var(--ink-2); }
  .banner .actions { display: flex; gap: 8px; flex-wrap: wrap; }

  /* ── 필터와 검색 ──────────────────────── */
  .controls { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .seg { display: inline-flex; gap: 4px; padding: 4px; background: var(--card); border-radius: 999px; }
  .seg button { border: 0; background: transparent; color: var(--ink-2); font-size: 15px; font-weight: 500; padding: 9px 18px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background-color 0.25s, color 0.25s; }
  .seg button[aria-pressed="true"] { background: var(--ink); color: var(--bg); }
  .region { position: relative; display: inline-flex; }
  .region select { appearance: none; -webkit-appearance: none; font: inherit; font-size: 15px; font-weight: 600; height: 46px; padding: 0 40px 0 18px; border-radius: 999px; border: 0; background: var(--ink); color: var(--bg); cursor: pointer; }
  .region select:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
  .region svg { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); color: var(--bg); pointer-events: none; }
  .search { position: relative; flex: 1 1 240px; min-width: 220px; }
  .search input { width: 100%; font: inherit; font-size: 15px; height: 46px; padding: 0 18px 0 44px; border-radius: 999px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); transition: border-color 0.2s; }
  .search input:focus { border-color: var(--ink); outline: none; }
  .search input::placeholder { color: var(--muted); }
  .search svg { position: absolute; left: 17px; top: 50%; transform: translateY(-50%); color: var(--muted); }
  .count-line { font-size: 14px; color: var(--muted); margin: 0 0 14px; min-height: 1.5em; }

  /* ── 공고 카드 ────────────────────────── */
  ol.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 16px; }
  .card { background: var(--card); border-radius: var(--radius); padding: 28px; display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 8px 32px; transition: transform 0.35s var(--ease), background-color 0.3s; }
  .card:hover { background: var(--card-2); }
  .when-col { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; min-width: 0; }
  .dday { margin: 0; font-weight: 600; font-size: clamp(48px, 5.6vw, 68px); line-height: 0.95; letter-spacing: -0.05em; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .dday.red { color: var(--red); }
  .dday.amber { color: var(--orange); }
  .dday.gray { color: var(--muted); font-size: clamp(30px, 3.4vw, 40px); letter-spacing: -0.04em; }
  .due { margin: 0; font-size: 15px; color: var(--ink-2); min-width: 0; }
  .body { min-width: 0; display: flex; flex-direction: column; }
  .tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
  .tag { font-size: 13px; font-weight: 500; padding: 4px 11px; border-radius: 999px; background: var(--bg); color: var(--ink-2); white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .tag.sample { background: var(--ink); color: var(--bg); }
  .tag.red { background: var(--red-soft); color: var(--red); }
  .tag.amber { background: var(--orange-soft); color: var(--orange); }
  .title { font-size: clamp(20px, 2.1vw, 26px); font-weight: 600; line-height: 1.3; letter-spacing: -0.03em; margin: 0 0 8px; }
  .org { font-size: 16px; color: var(--muted); margin: 0 0 18px; }
  .period { font-size: 14.5px; color: var(--muted); margin: 0 0 8px; }
  .period b { color: var(--ink-2); font-weight: 500; }
  .bar { height: 4px; background: var(--card-2); border-radius: 999px; overflow: hidden; }
  .card:hover .bar { background: var(--line); }
  .bar i { display: block; height: 100%; border-radius: inherit; background: var(--blue); transform-origin: left; }
  .card.urgent .bar i { background: var(--red); }
  .card.soon .bar i { background: var(--orange); }
  .foot { margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 12px 16px; flex-wrap: wrap; }
  .foot .note { margin: 0; font-size: 16px; font-weight: 500; letter-spacing: -0.02em; }
  .row-actions { display: flex; gap: 8px; flex-wrap: wrap; }

  /* 빈 상태 · 불러오는 중 */
  .empty { background: var(--card); border-radius: var(--radius); padding: 56px 24px; text-align: center; }
  .empty .em { margin: 0 0 10px; font-size: clamp(40px, 5vw, 56px); font-weight: 600; letter-spacing: -0.05em; line-height: 1; }
  .empty h3 { font-size: 20px; font-weight: 600; margin: 0 0 6px; letter-spacing: -0.02em; }
  .empty p { margin: 0 auto 20px; color: var(--muted); max-width: 26em; }
  .skeleton { background: var(--card); border-radius: var(--radius); padding: 28px; display: grid; grid-template-columns: 220px 1fr; gap: 32px; }
  .sk { background: linear-gradient(90deg, var(--card-2) 25%, var(--line) 50%, var(--card-2) 75%); background-size: 200% 100%; animation: sh 1.3s infinite; border-radius: 12px; }
  @keyframes sh { from { background-position: 200% 0; } to { background-position: -200% 0; } }

  /* ── 검정 구간: 이렇게 골라요 ─────────── */
  .how { background: #000; color: #f4f4f6; margin-top: clamp(96px, 12vw, 180px); padding: clamp(88px, 11vw, 150px) 0; overflow: hidden; }
  .how .kicker { color: #9a9aa3; }
  .how-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 40px; align-items: center; margin-bottom: clamp(56px, 8vw, 96px); }
  .how-top p.lead { color: #b4b4bc; font-size: 18px; margin: 22px 0 0; max-width: 26em; }
  .marquee { position: relative; height: 300px; transform: rotate(-7deg); -webkit-mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); }
  .lane { display: flex; gap: 12px; width: max-content; margin-bottom: 14px; animation: flow 38s linear infinite; }
  .lane.rev { animation-direction: reverse; animation-duration: 44s; }
  .lane.slow { animation-duration: 52s; }
  @keyframes flow { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .kw { display: inline-flex; align-items: center; gap: 10px; height: 54px; padding: 0 24px; border-radius: 999px; background: #1c1c1f; color: #d6d6dc; font-size: 17px; white-space: nowrap; }
  .kw svg { color: #6b6b73; flex: none; }
  .kw.on { background: #fff; color: #0b0b0c; box-shadow: 0 10px 30px rgba(255, 255, 255, 0.12); }
  .kw.on svg { color: var(--blue); }
  .steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .step { background: #161618; border-radius: var(--radius); padding: 20px 20px 28px; display: flex; flex-direction: column; min-width: 0; }
  .stage { background: #232326; border-radius: 20px; height: 150px; display: grid; place-items: center; padding: 16px; margin-bottom: 28px; overflow: hidden; }
  .noti { background: #fff; color: #0b0b0c; border-radius: 18px; padding: 12px 14px; display: flex; gap: 12px; align-items: flex-start; width: 100%; max-width: 300px; box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35); font-size: 13.5px; line-height: 1.4; }
  .noti .app { width: 34px; height: 34px; border-radius: 9px; flex: none; display: grid; place-items: center; }
  .noti .app svg { width: 18px; height: 18px; }
  .noti .t { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; }
  .noti .t small { font-weight: 400; color: #8a8a92; }
  .noti p { margin: 2px 0 0; color: #3a3a40; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .chip { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 999px; background: #fff; color: #0b0b0c; font-size: 14px; font-weight: 500; white-space: nowrap; }
  .chip .ok { color: var(--green); font-weight: 700; }
  .chip.no { background: #2e2e33; color: #8a8a92; text-decoration: line-through; }
  .mini { width: 100%; max-width: 280px; display: grid; gap: 6px; }
  .mini div { background: #fff; color: #0b0b0c; border-radius: 12px; height: 32px; display: flex; align-items: center; gap: 10px; padding: 0 12px; font-size: 13px; }
  .mini b { font-weight: 700; min-width: 48px; font-variant-numeric: tabular-nums; }
  .mini .r { color: #d92d20; }
  .mini .o { color: #c4320a; }
  .mini i { flex: 1; height: 6px; border-radius: 999px; background: #ececf0; display: block; }
  .step .n { margin: 0 6px 10px; font-size: 14px; color: #9a9aa3; }
  .step h3 { margin: 0 6px 12px; font-size: clamp(24px, 2.4vw, 30px); font-weight: 600; line-height: 1.25; letter-spacing: -0.035em; }
  .step p.d { margin: 0 6px; color: #b4b4bc; font-size: 16px; }
  .step .end { margin: auto 6px 0; padding-top: 18px; border-top: 1px solid #2c2c31; font-weight: 500; font-size: 16px; }
  .step .spacer { height: 24px; }

  /* ── 바닥글 ───────────────────────────── */
  footer.site { background: #000; color: #f4f4f6; padding: 0 0 28px; overflow: hidden; }
  .end-card { position: relative; z-index: 1; background: rgba(28, 28, 31, 0.72); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); border: 1px solid #2c2c31; border-radius: 32px; padding: clamp(28px, 4vw, 48px); display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 32px 48px; }
  .end-card h2 { margin: 0 0 24px; font-weight: 600; font-size: clamp(30px, 4.2vw, 52px); line-height: 1.12; letter-spacing: -0.04em; }
  .end-card .src p { margin: 0 0 8px; color: #b4b4bc; font-size: 15.5px; }
  .end-card .src p strong { color: #f4f4f6; font-weight: 500; }
  .clock { text-align: right; align-self: end; }
  .clock small { display: block; color: #9a9aa3; font-size: 14px; }
  .clock span { display: block; font-size: clamp(32px, 3.4vw, 44px); font-weight: 500; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .giant { margin: -0.32em 0 0; text-align: center; font-weight: 700; font-size: clamp(64px, 17vw, 236px); line-height: 1; letter-spacing: -0.04em; background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.55)); -webkit-background-clip: text; background-clip: text; color: transparent; white-space: nowrap; user-select: none; }
  .legal { display: flex; justify-content: space-between; gap: 8px 24px; flex-wrap: wrap; padding-top: 18px; border-top: 1px solid #2c2c31; font-size: 13.5px; color: #8a8a92; }
  .legal p { margin: 0; }

  /* ── 흐림 → 또렷 등장 (스크립트가 있을 때만) ── */
  html.js .reveal { opacity: 0; filter: blur(12px); transform: translateY(18px); transition: opacity 0.9s var(--ease), filter 0.9s var(--ease), transform 0.9s var(--ease); }
  html.js .reveal.in { opacity: 1; filter: none; transform: none; }

  /* ── 첫 화면: 열자마자 위에서부터 차례로 등장 (전체 1.3초 안쪽) ── */
  @keyframes introIn { from { opacity: 0; filter: blur(10px); transform: translateY(16px); } to { opacity: 1; filter: none; transform: none; } }
  html.js .hero .intro { animation: introIn 0.8s var(--ease) both; }
  html.js .hero .intro.d1 { animation-delay: 0.05s; }
  html.js .hero .intro.d2 { animation-delay: 0.17s; }
  html.js .hero .intro.d3 { animation-delay: 0.3s; }
  html.js .hero .intro.d4 { animation-delay: 0.4s; }
  html.js .hero .intro.d5 { animation-delay: 0.5s; }

  @media (prefers-reduced-motion: reduce) {
    html.js .reveal { opacity: 1; filter: none; transform: none; transition: none; }
    html.js .hero .intro { animation: none; }
    .lane, .sk, .status.idle .lamp i { animation: none; }
    .rot, .tile, .pill, .card, body, .topbar { transition: none; }
  }

  /* ── 태블릿 ───────────────────────────── */
  @media (max-width: 960px) {
    .nav { display: none; }
    .how-top { grid-template-columns: minmax(0, 1fr); }
    .marquee { height: 250px; margin: 0 calc(var(--gutter) * -1); }
    .steps { grid-template-columns: 1fr; }
    .end-card { grid-template-columns: 1fr; }
    .clock { text-align: left; }
  }
  /* ── 휴대폰 ───────────────────────────── */
  @media (max-width: 640px) {
    body { font-size: 16px; }
    .topbar .container { height: 64px; gap: 12px; }
    .hero { margin-top: -64px; padding-top: 120px; min-height: auto; padding-bottom: 72px; }
    .hero .ctas { flex-direction: column; align-items: stretch; max-width: 360px; margin-left: auto; margin-right: auto; }
    .top-right .pill { display: none; }
    .status { font-size: 13px; padding-left: 12px; }
    .stats { grid-template-columns: 1fr; gap: 12px; }
    .stat { min-height: 0; padding: 24px; }
    .stat .label { padding-top: 20px; }
    .stat .hint { min-height: 0; }
    .controls { width: 100%; }
    .seg { width: 100%; }
    .seg button { flex: 1; padding: 9px 8px; }
    .region, .region select { width: 100%; }
    .card, .skeleton { grid-template-columns: 1fr; padding: 22px; gap: 16px; }
    .when-col { flex-direction: row; align-items: baseline; justify-content: flex-start; gap: 14px; }
    .foot { flex-direction: column; align-items: stretch; }
    .row-actions .pill { flex: 1 1 auto; }
    .banner .actions { width: 100%; }
    .kw { height: 46px; font-size: 15px; padding: 0 18px; }
  }
</style>
</head>
<body>
<a class="skip" href="#list">공고 목록으로 건너뛰기</a>

<header class="topbar">
  <div class="container">
    <a class="brand" href="#top" aria-label="대전 입주 마감, 맨 위로"><span class="mark" aria-hidden="true"><i></i></span>대전 입주 마감</a>
    <nav class="nav" aria-label="바로가기">
      <a href="#now">현황</a>
      <a href="#deadlines">공고 목록</a>
      <a href="#how">고르는 방법</a>
    </nav>
    <div class="top-right">
      <span id="sourceChip" class="status idle"><span>불러오는 중</span><span class="lamp" aria-hidden="true"><i></i></span></span>
      <a class="pill ink small" href="#deadlines">가장 빠른 마감</a>
    </div>
  </div>
</header>

<main id="top">
  <section class="hero" aria-labelledby="heroTitle">
    <div class="container">
      <h1 id="heroTitle">
        <span class="sr-only">대전 입주 공고, 마감순으로</span>
        <span class="line intro d1" aria-hidden="true">대전 입주 공고,</span>
        <span class="line intro d2" aria-hidden="true"><span id="heroTile" class="tile peach"></span><span id="heroWord" class="rot">마감순으로</span></span>
      </h1>
      <p class="sub intro d3">K-Startup 공식 공고에서 대전 창업공간·보육센터 입주 모집만 골라, 접수 마감이 가까운 순서로 보여 드려요.</p>
      <p class="when intro d4" id="updated" aria-live="polite"></p>
      <div class="ctas intro d5">
        <a class="pill blue" href="#deadlines">마감 임박 공고 보기<span class="arrow" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span></a>
        <a class="pill ghost" href="#how">어떻게 골라요?</a>
      </div>
    </div>
  </section>

  <section class="block" id="now" aria-labelledby="nowTitle">
    <div class="container">
      <div class="section-head">
        <div>
          <p class="kicker reveal">오늘 기준</p>
          <h2 class="display reveal" id="nowTitle">지금 마감 현황</h2>
        </div>
      </div>
      <div class="stats">
        <div class="stat reveal"><p class="value" id="stTotal">–</p><p class="label">모집 중인 입주 공고</p><p class="hint" id="stTotalHint">&nbsp;</p></div>
        <div class="stat hot reveal"><p class="value" id="stWeek">–</p><p class="label">7일 안에 마감</p><p class="hint">이번 주에 놓치기 쉬운 공고예요.</p></div>
        <div class="stat reveal"><p class="value" id="stNext">–</p><p class="label">가장 빠른 마감</p><p class="hint" id="stNextHint">&nbsp;</p></div>
      </div>
    </div>
  </section>

  <section class="block" id="deadlines" aria-labelledby="listTitle">
    <div class="container">
      <div class="section-head">
        <div>
          <p class="kicker reveal">접수 마감이 가까운 순서</p>
          <h2 class="display reveal" id="listTitle">마감 임박 순</h2>
        </div>
        <div class="controls">
          <label class="region">
            <span class="sr-only">지역 고르기</span>
            <select id="region"><option value="대전">대전</option></select>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </label>
          <div class="seg" role="group" aria-label="마감 기간으로 거르기">
            <button type="button" data-range="all" aria-pressed="true">전체</button>
            <button type="button" data-range="7" aria-pressed="false">7일 이내</button>
            <button type="button" data-range="30" aria-pressed="false">30일 이내</button>
          </div>
          <label class="search">
            <span class="sr-only">공고명이나 기관으로 검색</span>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            <input id="q" type="search" placeholder="공고명이나 기관으로 검색" autocomplete="off" />
          </label>
        </div>
      </div>
      <div id="banner" class="banner" role="status"></div>
      <p class="count-line" id="countLine" aria-live="polite"></p>
      <ol class="list" id="list" aria-busy="true"></ol>
    </div>
  </section>

  <section class="how" id="how" aria-labelledby="howTitle">
    <div class="container">
      <div class="how-top">
        <div>
          <p class="kicker reveal">고르는 방법</p>
          <h2 class="display reveal" id="howTitle">이렇게 골라요</h2>
          <p class="lead reveal">공고 제목에 아래 같은 말이 들어 있는 입주 공고만 남겨요. 기본은 대전이고, 다른 지역도 골라 볼 수 있어요.</p>
        </div>
        <div class="marquee" aria-hidden="true" id="marquee"></div>
        <p class="sr-only">찾는 말: 입주기업 모집, 창업보육센터, 창업공간, 공유오피스, 메이커스페이스, 스타트업 파크, 창업존, 입점기업 모집.</p>
      </div>
      <ol class="steps" style="list-style:none;padding:0;margin:0">
        <li class="step reveal">
          <div class="stage" aria-hidden="true">
            <div class="noti"><span class="app" style="background:linear-gradient(150deg,#7d8cff,#1d35e8)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg></span><div><div class="t">K-Startup 사업공고<small>방금</small></div><p>전국 모집 중 공고를 받았어요.</p></div></div>
          </div>
          <p class="n">1단계</p>
          <h3>공식 공고를 받아요</h3>
          <p class="d">창업진흥원이 공개한 공식 API만 써요. 로그인도, 게시판 긁어 오기도 없어요.</p>
          <div class="spacer"></div>
          <p class="end">요청 사이 0.5초, 결과는 30분 재사용.</p>
        </li>
        <li class="step reveal">
          <div class="stage" aria-hidden="true">
            <div class="chips"><span class="chip"><span class="ok">✓</span>대전</span><span class="chip"><span class="ok">✓</span>입주 모집</span><span class="chip"><span class="ok">✓</span>창업보육센터</span><span class="chip no">선정 결과 발표</span><span class="chip no">입주기업 행사</span></div>
          </div>
          <p class="n">2단계</p>
          <h3>입주 공고만 남겨요</h3>
          <p class="d">제목에 입주·보육센터·창업공간 같은 말이 있는 공고만 골라요.</p>
          <div class="spacer"></div>
          <p class="end">결과 발표나 행사 공고는 빼요.</p>
        </li>
        <li class="step reveal">
          <div class="stage" aria-hidden="true">
            <div class="mini"><div><b class="r">D-DAY</b><i></i></div><div><b class="r">D-2</b><i></i></div><div><b class="o">D-9</b><i></i></div></div>
          </div>
          <p class="n">3단계</p>
          <h3>마감 임박 순으로 세워요</h3>
          <p class="d">한국 시간으로 남은 날을 세고, 이미 마감된 공고는 지워요.</p>
          <div class="spacer"></div>
          <p class="end">캘린더에 담으면 하루 전에 알려 줘요.</p>
        </li>
      </ol>
    </div>
  </section>
</main>

<footer class="site" id="footer">
  <div class="container">
    <div class="end-card reveal">
      <div class="src">
        <h2>참고사항</h2>
        <p><strong>출처</strong> 창업진흥원 K-Startup 사업공고 (공공데이터포털 오픈API). 결과는 30분마다 새로 받아 와요.</p>
        <p>로그인 없이 공개된 공식 API만 쓰고, 요청 사이에 간격을 두며, 결과를 30분 동안 재사용해요.</p>
      </div>
      <div class="clock"><small>대전 · 지금</small><span id="clock">--:--</span></div>
    </div>
    <p class="giant" aria-hidden="true">DAEJEON</p>
    <div class="legal"><p>대전 창업공간 입주 공고 마감 알림 · 현장실습 과제 V-3</p><p>데이터: 창업진흥원 K-Startup</p></div>
  </div>
</footer>

<script>
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);
  var state = { data: null, range: "all", q: "", region: params.get("region") || "대전", sample: params.get("sample") === "1" };
  // 지역 버튼 순서 (core.js 의 REGIONS 와 같은 순서). "all" 은 모든 지역.
  var REGION_ORDER = ["대전", "서울", "부산", "대구", "인천", "광주", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주", "전국", "기타"];
  function regionLabel(r) { return r === "all" ? "모든 지역" : r; }
  function inRegion(x) { return state.region === "all" || (x.regions || []).indexOf(state.region) !== -1; }
  var $ = function (id) { return document.getElementById(id); };
  var list = $("list");
  var ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(ymd) { return ymd ? ymd.slice(0, 4) + "." + ymd.slice(4, 6) + "." + ymd.slice(6, 8) : ""; }
  function fmtShort(ymd) { if (!ymd) return ""; var y = ymd.slice(0, 4); var thisYear = state.data && state.data.today ? state.data.today.slice(0, 4) : String(new Date().getFullYear()); return (y !== thisYear ? y + "년 " : "") + Number(ymd.slice(4, 6)) + "월 " + Number(ymd.slice(6, 8)) + "일"; }
  function weekday(ymd) {
    var d = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8)));
    return "일월화수목금토".charAt(d.getUTCDay());
  }
  function ymdDiff(a, b) {
    var ta = Date.UTC(+a.slice(0, 4), +a.slice(4, 6) - 1, +a.slice(6, 8));
    var tb = Date.UTC(+b.slice(0, 4), +b.slice(4, 6) - 1, +b.slice(6, 8));
    return Math.round((tb - ta) / 86400000);
  }
  function safeUrl(u) { return /^https?:[/][/]/i.test(u || "") ? u : "https://www.k-startup.go.kr/"; }
  function tone(days) {
    if (days === null) return "gray";
    if (days <= 3) return "red";
    if (days <= 7) return "amber";
    return "blue";
  }

  // ── 등장 효과: 흐림 → 또렷 ──
  var io = ("IntersectionObserver" in window && !reduce) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }) : null;
  function watch(node) {
    if (!node.classList.contains("reveal")) node.classList.add("reveal");
    if (io) io.observe(node); else node.classList.add("in");
  }
  document.querySelectorAll(".reveal").forEach(watch);

  // 공고 목록은 한 장씩이 아니라 목록이 보이는 순간 전부 함께 (살짝 차례로) 나타난다.
  var listSeen = false;
  function showCards() {
    var cards = list.querySelectorAll(".card.reveal:not(.in)");
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      cards.forEach(function (c) { c.classList.add("in"); });
    }); });
    setTimeout(function () { cards.forEach(function (c) { c.style.transitionDelay = ""; }); }, 1500);
  }
  var lio = ("IntersectionObserver" in window && !reduce) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { listSeen = true; lio.disconnect(); showCards(); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 }) : null;
  function revealList() {
    if (!lio || listSeen) { showCards(); return; }
    lio.observe(list);
  }

  // ── 검정 구간에 들어서면 페이지 전체를 어둡게 ──
  if ("IntersectionObserver" in window) {
    var darkSeen = {};
    var dio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { darkSeen[en.target.id] = en.isIntersecting; });
      var on = Object.keys(darkSeen).some(function (k) { return darkSeen[k]; });
      root.classList.toggle("dark-zone", on);
    }, { rootMargin: "-45% 0px -45% 0px" });
    dio.observe($("how"));
    dio.observe($("footer"));
  }

  // ── 첫 화면의 바뀌는 단어와 아이콘 타일 ──
  var ICONS = {
    peach: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    blue: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    green: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  var WORDS = [["마감순으로", "peach"], ["한눈에", "blue"], ["놓치지 않게", "green"]];
  var wi = 0;
  var tileEl = $("heroTile"), wordEl = $("heroWord");
  tileEl.innerHTML = ICONS.peach;
  if (!reduce) {
    setInterval(function () {
      wi = (wi + 1) % WORDS.length;
      wordEl.classList.add("out"); tileEl.classList.add("out");
      setTimeout(function () {
        wordEl.textContent = WORDS[wi][0];
        tileEl.className = "tile " + WORDS[wi][1] + " out";
        tileEl.innerHTML = ICONS[WORDS[wi][1]];
        requestAnimationFrame(function () { wordEl.classList.remove("out"); tileEl.classList.remove("out"); });
      }, 350);
    }, 2800);
  }

  // ── 흐르는 키워드 (실제로 찾는 말) ──
  var KW = ["입주기업 모집", "창업보육센터", "창업공간", "공유오피스", "메이커스페이스", "스타트업 파크", "창업존", "입점기업 모집", "보육센터 입주", "창업 공간 입점"];
  var SEARCH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  [0, 3, 6, 2].forEach(function (shift, row) {
    var lane = el("div", "lane" + (row % 2 ? " rev" : "") + (row === 2 ? " slow" : ""));
    for (var rep = 0; rep < 2; rep++) {
      for (var k = 0; k < KW.length; k++) {
        var word = KW[(k + shift) % KW.length];
        var pill = el("span", "kw" + ((k + row) % 4 === 1 ? " on" : ""));
        pill.innerHTML = SEARCH_SVG;
        pill.append(document.createTextNode(word));
        lane.append(pill);
      }
    }
    $("marquee").append(lane);
  });

  // ── 대전 시계 (한국 시간) ──
  function tick() {
    try {
      $("clock").textContent = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    } catch (e) { $("clock").textContent = ""; }
  }
  tick(); setInterval(tick, 20000);

  function setChip(kind, text) {
    var chip = $("sourceChip");
    chip.className = "status " + kind;
    chip.firstChild.textContent = text;
  }

  function button(label, cls, onClick) {
    var bt = el("button", "pill small " + (cls || "ghost"), label);
    bt.type = "button";
    bt.addEventListener("click", onClick);
    return bt;
  }

  function setBanner(kind, title, text, actions) {
    var b = $("banner");
    b.innerHTML = "";
    if (!kind) { b.className = "banner"; return; }
    b.className = "banner show " + kind;
    var dot = el("span", "dot"); dot.setAttribute("aria-hidden", "true");
    var t = el("div", "txt");
    t.append(el("strong", null, title), el("span", null, text));
    b.append(dot, t);
    if (actions && actions.length) {
      var a = el("div", "actions");
      actions.forEach(function (x) { a.append(x); });
      b.append(a);
    }
  }

  // 캘린더 파일(.ics) 만들기: 마감일 하루 종일 일정 + 하루 전 알림
  function downloadIcs(it) {
    var CRLF = String.fromCharCode(13, 10);
    var end = it.end;
    var next = new Date(Date.UTC(+end.slice(0, 4), +end.slice(4, 6) - 1, +end.slice(6, 8) + 1));
    var nextYmd = next.toISOString().slice(0, 10).split("-").join("");
    var esc = function (s) { return String(s).split(",").join(" ").split(";").join(" ").split(String.fromCharCode(10)).join(" "); };
    var stamp = new Date().toISOString().split("-").join("").split(":").join("").slice(0, 15) + "Z";
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//daejeon-startup-space//KO", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + esc(it.id) + "-" + end + "@daejeon-startup-space",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + end,
      "DTEND;VALUE=DATE:" + nextYmd,
      "SUMMARY:[마감] " + esc(it.title),
      "DESCRIPTION:" + esc(it.org) + " 공고 원문 " + safeUrl(it.url),
      "URL:" + safeUrl(it.url),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:내일 마감", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ];
    var blob = new Blob([lines.join(CRLF)], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "마감-" + end + ".ics";
    document.body.append(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function skeleton() {
    list.innerHTML = "";
    list.setAttribute("aria-busy", "true");
    for (var i = 0; i < 3; i++) {
      var li = el("li", "skeleton");
      li.setAttribute("aria-hidden", "true");
      var a = el("div", "sk"); a.style.height = "72px";
      var b = el("div");
      var l1 = el("div", "sk"); l1.style.cssText = "height:16px;width:30%;margin-bottom:14px";
      var l2 = el("div", "sk"); l2.style.cssText = "height:24px;width:80%;margin-bottom:12px";
      var l3 = el("div", "sk"); l3.style.cssText = "height:16px;width:45%";
      b.append(l1, l2, l3);
      li.append(a, b);
      list.append(li);
    }
  }

  // 숫자 올라가기 (움직임 줄이기 설정이면 바로 표시)
  function countTo(id, n, unit) {
    var box = $(id);
    function paint(v) {
      box.innerHTML = "";
      box.append(document.createTextNode(String(v)), el("span", "unit", unit));
    }
    if (reduce || n === 0) { paint(n); return; }
    var t0 = null, dur = 700;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      paint(Math.round(n * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderStats(items) {
    var week = items.filter(function (x) { return x.days !== null && x.days <= 7; }).length;
    var dated = items.filter(function (x) { return x.days !== null; });
    countTo("stTotal", items.length, "건.");
    countTo("stWeek", week, "건.");
    $("stTotalHint").textContent = state.data && state.data.scanned ? "전국 공고 " + state.data.scanned + "건" + (state.data.djbea && state.data.djbea.ok ? "과 대전일자리경제진흥원 " + state.data.djbea.scanned + "건" : "") + " 중에서 골랐어요." : "";
    if (dated.length) {
      $("stNext").textContent = dated[0].dday + ".";
      $("stNextHint").textContent = fmtShort(dated[0].end) + " · " + dated[0].title;
    } else {
      $("stNext").textContent = "없음.";
      $("stNextHint").textContent = "마감일이 있는 공고가 없어요.";
    }
  }

  function card(it, isSample) {
    var t = tone(it.days);
    var li = el("li", "card" + (t === "red" ? " urgent" : t === "amber" ? " soon" : ""));

    var col = el("div", "when-col");
    var dd = el("p", "dday " + t, it.days === null ? "미정" : it.dday);
    dd.setAttribute("aria-label", it.days === null ? "마감일 미정" : (it.days === 0 ? "오늘 마감" : it.days + "일 남음"));
    col.append(dd);
    col.append(el("p", "due", it.days === null ? "원문에서 확인" : fmtShort(it.end) + " (" + weekday(it.end) + ")" + (it.endTime ? " " + it.endTime : "") + " 마감"));
    li.append(col);

    var body = el("div", "body");
    var tags = el("div", "tags");
    if (isSample) tags.append(el("span", "tag sample", "샘플"));
    if (t === "red") tags.append(el("span", "tag red", it.days === 0 ? "오늘 마감" : "곧 마감"));
    else if (t === "amber") tags.append(el("span", "tag amber", "이번 주 마감"));
    if (it.places && it.places.length) tags.append(el("span", "tag", "전국 모집 · 위치 " + it.places.join("·")));
    else if (it.region) tags.append(el("span", "tag", it.region));
    if (it.category) tags.append(el("span", "tag", it.category));
    body.append(tags);
    body.append(el("h3", "title", it.title));
    if (it.org) body.append(el("p", "org", it.org));

    var note = "마감일은 공고 원문에서 확인해 주세요.";
    if (it.end) {
      var period = el("p", "period");
      period.append(document.createTextNode("접수 "));
      period.append(el("b", null, (it.start ? fmt(it.start) + " ~ " : "") + fmt(it.end) + (it.endTime ? " " + it.endTime : "")));
      body.append(period);
      if (it.start) {
        var total = Math.max(1, ymdDiff(it.start, it.end) + 1);
        var passed = Math.min(total, Math.max(0, total - it.days - 1));
        var pct = Math.round((passed / total) * 100);
        note = "접수 기간 " + pct + "% 지남";
        var bar = el("div", "bar");
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-label", "접수 기간 진행률");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.setAttribute("aria-valuenow", String(pct));
        var fill = el("i"); fill.style.width = Math.max(3, pct) + "%";
        bar.append(fill);
        body.append(bar);
      } else {
        note = it.days === 0 ? "오늘이 마지막 날이에요." : "마감까지 " + it.days + "일 남았어요.";
      }
    }

    var foot = el("div", "foot");
    foot.append(el("p", "note", note));
    var actions = el("div", "row-actions");
    if (it.end) {
      var cal = button("캘린더에 추가", "ghost", function () { downloadIcs(it); });
      cal.setAttribute("aria-label", it.title + " 마감일을 캘린더 파일로 받기");
      actions.append(cal);
    }
    var go = el("a", "pill blue small", "공고 원문 보기");
    var ar = el("span", "arrow"); ar.setAttribute("aria-hidden", "true"); ar.innerHTML = ARROW;
    go.append(ar);
    go.href = safeUrl(it.url);
    go.target = "_blank";
    go.rel = "noopener noreferrer";
    go.setAttribute("aria-label", it.title + " 공고 원문 보기 (새 창)");
    actions.append(go);
    foot.append(actions);
    body.append(foot);
    li.append(body);
    return li;
  }

  function emptyBox(big, title, text, actions) {
    var li = el("li", "empty");
    li.append(el("p", "em", big), el("h3", null, title), el("p", null, text));
    if (actions) actions.forEach(function (x) { li.append(x); });
    return li;
  }

  function render() {
    var d = state.data;
    list.innerHTML = "";
    list.setAttribute("aria-busy", "false");
    if (!d) return;

    var all = d.items || [];
    var items = all.filter(inRegion);
    renderStats(items);

    var shown = items.filter(function (x) {
      if (state.range !== "all") {
        if (x.days === null || x.days > Number(state.range)) return false;
      }
      if (state.q) {
        var hay = (x.title + " " + x.org + " " + x.category).toLowerCase();
        if (hay.indexOf(state.q) === -1) return false;
      }
      return true;
    });

    $("countLine").textContent = d.source === "error" ? "" : regionLabel(state.region) + " · 마감 임박 순 · " + shown.length + "건";

    if (d.source === "error") {
      list.append(emptyBox("잠시만요.", "공고를 불러오지 못했어요", "잠시 뒤에 다시 시도해 주세요.", [button("다시 불러오기", "ink", load)]));
      return;
    }
    if (!items.length) {
      var acts = all.length && state.region !== "all" ? [button("모든 지역 보기", "ghost", function () { setRegion("all"); })] : null;
      list.append(emptyBox("0건.", "지금 모집 중인 " + regionLabel(state.region) + " 입주 공고가 없어요", "새 공고가 올라오면 여기에 자동으로 나타나요. 다른 지역도 골라 볼 수 있어요.", acts));
      return;
    }
    if (!shown.length) {
      list.append(emptyBox("없음.", "조건에 맞는 공고가 없어요", "기간이나 검색어를 바꿔 보세요.", [button("조건 지우기", "ghost", resetFilters)]));
      return;
    }
    var isSample = d.source === "sample";
    shown.forEach(function (it, i) {
      var c = card(it, isSample);
      c.classList.add("reveal");
      c.style.transitionDelay = Math.min(i, 6) * 70 + "ms";
      list.append(c);
    });
    revealList();
  }

  // 받은 공고로 지역 메뉴를 만든다. 공고가 있는 지역만, 건수와 함께.
  function buildRegionMenu() {
    var sel = $("region");
    var all = (state.data && state.data.items) || [];
    var count = {};
    all.forEach(function (x) { (x.regions || []).forEach(function (r) { count[r] = (count[r] || 0) + 1; }); });
    var names = REGION_ORDER.filter(function (r) { return count[r] || r === state.region || r === "대전"; });
    sel.innerHTML = "";
    names.forEach(function (r) {
      var o = el("option", null, r + " · " + (count[r] || 0) + "건");
      o.value = r;
      sel.append(o);
    });
    var oa = el("option", null, "모든 지역 · " + all.length + "건");
    oa.value = "all";
    sel.append(oa);
    sel.value = state.region;
    if (sel.value !== state.region) { state.region = "대전"; sel.value = "대전"; }
  }
  function setRegion(r) {
    state.region = r;
    $("region").value = r;
    var u = new URL(location.href);
    if (r === "대전") u.searchParams.delete("region"); else u.searchParams.set("region", r);
    history.replaceState(null, "", u);
    render();
  }

  function syncSeg() {
    document.querySelectorAll(".seg button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.range === state.range));
    });
  }
  function resetFilters() {
    state.range = "all"; state.q = ""; $("q").value = "";
    syncSeg(); render();
  }

  function setSample(on) {
    state.sample = on;
    var u = new URL(location.href);
    if (on) u.searchParams.set("sample", "1"); else u.searchParams.delete("sample");
    history.replaceState(null, "", u);
    load();
  }

  function applyMeta(d) {
    if (d.source === "kstartup") {
      setChip("live", "실제 데이터");
      if (d.djbea && !d.djbea.ok) setBanner("info", "대전일자리경제진흥원 공고를 지금 불러오지 못했어요.", "K-Startup 공고만 보여 드려요. 잠시 뒤에 다시 확인해 주세요.");
      else setBanner(null);
    } else if (d.source === "sample") {
      setChip("sample", "샘플 데이터");
      var acts = [];
      if (state.sample) acts.push(button("실제 데이터 보기", "ghost", function () { setSample(false); }));
      setBanner("info", "샘플 데이터로 보는 중이에요.",
        state.sample ? "화면 예시용 가짜 공고예요. 실제 공고와 다를 수 있어요." : "인증키가 연결되면 실제 K-Startup 공고로 바뀌어요.", acts);
    } else {
      setChip("err", "연결 오류");
      setBanner("error", "K-Startup에서 공고를 가져오지 못했어요.", d.error || "잠시 뒤에 다시 시도해 주세요.",
        [button("다시 시도", "ghost", load), button("샘플로 보기", "ghost", function () { setSample(true); })]);
    }
    var when = d.fetchedAt ? new Date(d.fetchedAt) : null;
    $("updated").textContent = (d.today ? "기준일 " + fmt(d.today) : "") +
      (when ? " · " + String(when.getHours()).padStart(2, "0") + ":" + String(when.getMinutes()).padStart(2, "0") + " 업데이트" : "");
  }

  function load() {
    skeleton();
    setChip("idle", "불러오는 중");
    fetch("/api/deadlines" + (state.sample ? "?sample=1" : ""))
      .then(function (r) { return r.json(); })
      .catch(function () { return { source: "error", error: "인터넷 연결을 확인해 주세요.", items: [] }; })
      .then(function (d) { state.data = d; applyMeta(d); buildRegionMenu(); render(); });
  }

  document.querySelectorAll(".seg button").forEach(function (b) {
    b.addEventListener("click", function () { state.range = b.dataset.range; syncSeg(); render(); });
  });
  $("q").addEventListener("input", function (e) { state.q = e.target.value.trim().toLowerCase(); render(); });
  $("region").addEventListener("change", function (e) { setRegion(e.target.value); });

  load();
})();
</script>
</body>
</html>`;
