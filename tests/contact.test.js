// 문의 접수 함수(site/api/contact.js) 테스트. 실행: npm test (또는 node --test tests/*.test.js)
// Resend 호출은 global.fetch를 바꿔 끼워 흉내 냅니다. 실제 메일은 보내지 않습니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const handler = require(path.join(__dirname, "..", "site", "api", "contact.js"));

function mockRes() {
  return {
    statusCode: 0,
    headers: {},
    body: null,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

let ipSeq = 0;
function post(body, ip) {
  return {
    method: "POST",
    headers: { "x-forwarded-for": ip || "10.0.0." + ++ipSeq },
    body,
  };
}

async function call(req) {
  const res = mockRes();
  await handler(req, res);
  return res;
}

const valid = { name: "홍길동", email: "user@example.com", topic: "app", message: "견적 문의드립니다." };
let sent;
let resendStatus;
const realFetch = global.fetch;
const realError = console.error;

test.beforeEach(() => {
  sent = [];
  resendStatus = 200;
  process.env.RESEND_API_KEY = "test-key";
  delete process.env.CONTACT_TO;
  delete process.env.CONTACT_FROM;
  handler._resetRateLimit();
  console.error = () => {};
  global.fetch = async (url, options) => {
    sent.push({ url, options, payload: JSON.parse(options.body) });
    return { ok: resendStatus < 400, status: resendStatus, text: async () => "error" };
  };
});

test.afterEach(() => {
  global.fetch = realFetch;
  console.error = realError;
});

test("POST 외 요청은 405", async () => {
  const res = await call({ method: "GET", headers: {} });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, "POST");
});

test("정상 문의는 Resend로 발송하고 200", async () => {
  const res = await call(post(valid));
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
  assert.equal(sent.length, 1);
  const { url, options, payload } = sent[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(options.headers.Authorization, "Bearer test-key");
  assert.deepEqual(payload.to, ["hello@metaplatform.dev"]);
  assert.equal(payload.reply_to, "user@example.com");
  assert.equal(payload.subject, "[홈페이지 문의] 앱·게임 개발 - 홍길동");
  assert.match(payload.text, /견적 문의드립니다\./);
});

test("JSON 문자열 본문도 처리", async () => {
  const res = await call(post(JSON.stringify(valid)));
  assert.equal(res.statusCode, 200);
});

test("CONTACT_TO, CONTACT_FROM 환경 변수 반영", async () => {
  process.env.CONTACT_TO = "inbox@example.com";
  process.env.CONTACT_FROM = "Site <site@example.com>";
  await call(post(valid));
  assert.deepEqual(sent[0].payload.to, ["inbox@example.com"]);
  assert.equal(sent[0].payload.from, "Site <site@example.com>");
});

test("HTML 본문은 이스케이프", async () => {
  await call(post({ ...valid, message: "<script>alert(1)</script>" }));
  assert.ok(!sent[0].payload.html.includes("<script>"));
  assert.ok(sent[0].payload.html.includes("&lt;script&gt;"));
});

test("알 수 없는 문의 유형은 '기타'", async () => {
  await call(post({ ...valid, topic: "zzz" }));
  assert.equal(sent[0].payload.subject, "[홈페이지 문의] 기타 - 홍길동");
});

test("이름의 줄바꿈은 제목에서 제거", async () => {
  await call(post({ ...valid, name: "홍\r\nBcc: x@y.z" }));
  assert.ok(!/[\r\n]/.test(sent[0].payload.subject));
});

for (const [label, patch] of [
  ["이름 없음", { name: "" }],
  ["이름 너무 김", { name: "가".repeat(51) }],
  ["이메일 형식 오류", { email: "not-an-email" }],
  ["이메일 줄바꿈", { email: "a@b.co\nBcc: x@y.z" }],
  ["메시지 없음", { message: "   " }],
  ["메시지 너무 김", { message: "a".repeat(5001) }],
]) {
  test("입력 오류 400: " + label, async () => {
    const res = await call(post({ ...valid, ...patch }));
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.ok, false);
    assert.equal(sent.length, 0);
  });
}

test("허니팟 필드가 채워지면 발송하지 않고 200", async () => {
  const res = await call(post({ ...valid, website: "http://spam.example" }));
  assert.equal(res.statusCode, 200);
  assert.equal(sent.length, 0);
});

test("API 키가 없으면 503", async () => {
  delete process.env.RESEND_API_KEY;
  const res = await call(post(valid));
  assert.equal(res.statusCode, 503);
  assert.equal(sent.length, 0);
});

test("Resend 오류면 502", async () => {
  resendStatus = 422;
  const res = await call(post(valid));
  assert.equal(res.statusCode, 502);
});

test("Resend 네트워크 오류면 502", async () => {
  global.fetch = async () => { throw new Error("network down"); };
  const res = await call(post(valid));
  assert.equal(res.statusCode, 502);
});

test("같은 IP는 제한 횟수를 넘으면 429", async () => {
  const { RATE_MAX } = handler._limits;
  for (let i = 0; i < RATE_MAX; i++) {
    const res = await call(post(valid, "203.0.113.7"));
    assert.equal(res.statusCode, 200);
  }
  const blocked = await call(post(valid, "203.0.113.7"));
  assert.equal(blocked.statusCode, 429);
  assert.ok(Number(blocked.headers["Retry-After"]) > 0);
  assert.equal(sent.length, RATE_MAX);

  const other = await call(post(valid, "203.0.113.8"));
  assert.equal(other.statusCode, 200);
});

test("x-forwarded-for의 첫 IP 기준으로 셈", async () => {
  const { RATE_MAX } = handler._limits;
  for (let i = 0; i < RATE_MAX; i++) {
    await call(post(valid, "198.51.100.1, 10.0.0.1"));
  }
  const blocked = await call(post(valid, "198.51.100.1, 10.0.0.2"));
  assert.equal(blocked.statusCode, 429);
});
