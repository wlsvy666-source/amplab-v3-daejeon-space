// POST /classify  { model, notice }  →  AI 판단 JSON
// 공고 내용은 공공데이터(K-Startup)이고, 인증키는 여기로 오지 않는다.
const PROMPT = `너는 한국 창업지원 공고를 분류하는 도우미야.
"입주 공고"는 창업기업이 사무실·보육센터·공유오피스·기숙사 같은 공간에 들어가 지낼 사람(기업)을 모집하는 공고야.
행사·교육·컨설팅·멘토링·데모데이·장비 대관·입주기업만 대상으로 하는 지원금은 입주 공고가 아니야.
위치는 공간이 실제로 있는 시·도를 짧게 적어 (서울, 부산, 대구, 인천, 광주, 대전, 울산, 세종, 경기, 강원, 충북, 충남, 전북, 전남, 경북, 경남, 제주). 글에 없으면 빈 목록.
마감 시각은 글에 "14시", "18:00" 처럼 적혀 있을 때만 "HH:MM" 으로, 없으면 null.
반드시 JSON 만 답해: {"residency": true|false, "locations": [..], "deadline_time": "HH:MM"|null, "reason": "한 문장"}`;

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("POST /classify", { status: 405 });
    const { model, notice } = await request.json();
    const text = [
      `제목: ${notice.title}`, `기관: ${notice.org}`, `지원 지역(원본): ${notice.region}`,
      `분야: ${notice.field}`, `지원 대상: ${notice.target ?? ""}`, `내용: ${notice.content ?? ""}`,
    ].join("\n").slice(0, 3000);
    const started = Date.now();
    try {
      const out = await env.AI.run(model, {
        messages: [{ role: "system", content: PROMPT }, { role: "user", content: text }],
        max_tokens: 2500, temperature: 0,
      });
      const raw = out?.choices?.[0]?.message?.content ? out.choices[0].message.content
        : typeof out?.response === "string" ? out.response
        : out?.response ? JSON.stringify(out.response)
        : out?.choices?.[0]?.message?.content ?? JSON.stringify(out);
      return Response.json({ raw, ms: Date.now() - started, usage: out?.usage ?? null });
    } catch (e) {
      return Response.json({ error: String(e?.message ?? e), ms: Date.now() - started }, { status: 500 });
    }
  },
};
