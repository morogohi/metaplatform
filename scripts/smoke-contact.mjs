// 배포된 사이트의 문의 API가 살아 있는지 점검합니다. 실제 메일은 보내지 않습니다.
// 사용법: node scripts/smoke-contact.mjs https://metaplatform.dev
//  1) GET /api/contact        → 405 (함수가 배포되어 있음)
//  2) POST 잘못된 이메일       → 400 (검증 동작, Resend 호출 없음)
//  3) GET /                   → 200, 폼이 /api/contact로 전송하도록 되어 있음
const base = (process.argv[2] || process.env.SITE_URL || "").replace(/\/$/, "");
if (!base) {
  console.error("사이트 주소를 인자로 주세요. 예: node scripts/smoke-contact.mjs https://metaplatform.dev");
  process.exit(2);
}

const headers = {};
if (process.env.VERCEL_BYPASS) headers["x-vercel-protection-bypass"] = process.env.VERCEL_BYPASS;

let failed = 0;
function check(label, ok, detail) {
  console.log((ok ? "PASS " : "FAIL ") + label + (detail ? " (" + detail + ")" : ""));
  if (!ok) failed++;
}

const home = await fetch(base + "/", { headers });
if (home.status === 401 || home.status === 403) {
  console.log("SKIP 배포 보호(Vercel Deployment Protection)로 접근이 막혀 점검을 건너뜁니다. 상태 " + home.status);
  process.exit(0);
}
const html = await home.text();
check("홈페이지 200", home.status === 200, "상태 " + home.status);
check("폼이 /api/contact로 전송", html.includes('action="/api/contact"'));

const get = await fetch(base + "/api/contact", { headers });
check("GET /api/contact → 405", get.status === 405, "상태 " + get.status);

const bad = await fetch(base + "/api/contact", {
  method: "POST",
  headers: { ...headers, "Content-Type": "application/json" },
  body: JSON.stringify({ name: "smoke-test", email: "not-an-email", topic: "etc", message: "smoke" }),
});
const badBody = await bad.json().catch(() => ({}));
check("잘못된 이메일 POST → 400", bad.status === 400 && badBody.ok === false, "상태 " + bad.status);

process.exit(failed ? 1 : 0);
