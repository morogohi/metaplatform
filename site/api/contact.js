// 홈페이지 문의 접수 (Vercel Serverless Function)
// POST /api/contact  { name, email, topic, message, website(honeypot) }
// 접수 내용을 Resend로 문의 메일함에 보냅니다. 서버에 저장하지 않습니다.
//
// 필요한 환경 변수 (Vercel 프로젝트 > Settings > Environment Variables)
//   RESEND_API_KEY  필수. Resend에서 발급한 API 키
//   CONTACT_TO      선택. 받는 주소 (기본 hello@metaplatform.dev)
//   CONTACT_FROM    선택. 보내는 주소, Resend에서 인증한 도메인이어야 함
//                   (기본 "메타플랫폼 홈페이지 <noreply@metaplatform.dev>")

const TOPICS = {
  sw: "SW 용역",
  app: "앱·게임 개발",
  meta: "메타 관련 서비스",
  etc: "기타",
};

const LIMITS = { name: 50, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function parseBody(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch (_) {
      return {};
    }
  }
  return typeof body === "object" ? body : {};
}

function validate(input) {
  const name = clean(input.name);
  const email = clean(input.email);
  const topicKey = clean(input.topic);
  const message = clean(input.message);

  if (!name || name.length > LIMITS.name) return { error: "이름을 확인해 주세요." };
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email) || /[\r\n]/.test(email)) {
    return { error: "회신 이메일 주소를 확인해 주세요." };
  }
  if (!message || message.length > LIMITS.message) {
    return { error: "메시지는 1자 이상 " + LIMITS.message + "자 이하로 적어 주세요." };
  }
  const topic = TOPICS[topicKey] || TOPICS.etc;
  return { value: { name: name.replace(/[\r\n]+/g, " "), email, topic, message } };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "허용되지 않는 요청입니다." });
  }

  const input = parseBody(req);

  // 스팸 봇용 숨김 필드. 채워져 있으면 성공처럼 응답하고 버립니다.
  if (clean(input.website)) {
    return res.status(200).json({ ok: true });
  }

  const checked = validate(input);
  if (checked.error) {
    return res.status(400).json({ ok: false, error: checked.error });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set");
    return res.status(503).json({ ok: false, error: "문의 접수가 아직 준비되지 않았습니다." });
  }

  const to = process.env.CONTACT_TO || "hello@metaplatform.dev";
  const from = process.env.CONTACT_FROM || "메타플랫폼 홈페이지 <noreply@metaplatform.dev>";
  const { name, email, topic, message } = checked.value;
  const receivedAt = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

  const text = [
    "이름: " + name,
    "회신 이메일: " + email,
    "문의 유형: " + topic,
    "접수 시각: " + receivedAt + " (KST)",
    "",
    message,
  ].join("\n");

  const html =
    '<table cellpadding="6" style="font-family:sans-serif;font-size:14px;border-collapse:collapse">' +
    "<tr><th align=\"left\">이름</th><td>" + escapeHtml(name) + "</td></tr>" +
    "<tr><th align=\"left\">회신 이메일</th><td>" + escapeHtml(email) + "</td></tr>" +
    "<tr><th align=\"left\">문의 유형</th><td>" + escapeHtml(topic) + "</td></tr>" +
    "<tr><th align=\"left\">접수 시각</th><td>" + escapeHtml(receivedAt) + " (KST)</td></tr>" +
    "</table>" +
    '<pre style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">' + escapeHtml(message) + "</pre>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "[홈페이지 문의] " + topic + " - " + name,
        text,
        html,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("[contact] Resend error", response.status, detail);
      return res.status(502).json({ ok: false, error: "문의를 보내지 못했습니다." });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed", err);
    return res.status(502).json({ ok: false, error: "문의를 보내지 못했습니다." });
  }
};
