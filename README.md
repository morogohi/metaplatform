# 메타플랫폼 (Meta Platform)

주식회사 메타플랫폼의 회사 자료와 홈페이지 소스입니다.  
Company materials and the official homepage for META PLATFORM Co.,Ltd.

라이브 사이트: [https://metaplatform.dev](https://metaplatform.dev)

## 저장소 구조

| 경로 | 설명 |
|---|---|
| `site/` | 공식 홈페이지 (정적 HTML/CSS/JS). Vercel 프로젝트 `metaplatform`의 Root Directory입니다. |
| `brand/` | 공식 CI v3 ISO 원본 (SVG, PNG). |
| `docs/` | 공개 가능한 문서. 브랜드 가이드가 여기 있습니다. |
| `sandbox/` | 테스트용 홈페이지를 두는 자리입니다. |

## 배포

공식 사이트는 Vercel 팀 `morogohi`, 프로젝트 `metaplatform`으로 배포합니다. Git 저장소와 연결할 때는 Root Directory를 `site`로 설정하세요. 도메인은 [metaplatform.dev](https://metaplatform.dev) 입니다.

로컬에서 홈페이지를 보려면:

```bash
npx --yes serve site
```

### 문의 폼 (`site/api/contact.js`)

홈페이지 문의 폼은 Vercel 서버리스 함수 `/api/contact`로 접수되고, [Resend](https://resend.com)를 통해 문의 메일함으로 메일을 보냅니다. 접수 내용은 서버에 저장하지 않습니다. 처음 한 번 아래를 설정해야 동작합니다.

1. Resend에 가입하고 **Domains**에서 `metaplatform.dev`를 추가한 뒤, 안내되는 DNS 레코드(SPF·DKIM)를 도메인 DNS에 등록해 인증합니다.
2. Resend **API Keys**에서 발송 권한(Sending access) 키를 만듭니다.
3. Vercel 프로젝트 `metaplatform` > Settings > Environment Variables에 등록하고 재배포합니다.

| 변수 | 필수 | 설명 |
|---|---|---|
| `RESEND_API_KEY` | 예 | Resend API 키 |
| `CONTACT_TO` | 아니오 | 받는 주소. 기본 `hello@metaplatform.dev` |
| `CONTACT_FROM` | 아니오 | 보내는 주소. 기본 `메타플랫폼 홈페이지 <noreply@metaplatform.dev>` (인증한 도메인이어야 함) |

키가 없으면 폼은 "아직 준비되지 않았습니다"와 함께 메일 주소로 직접 보내 달라고 안내합니다. 받은 메일에서 "답장"을 누르면 문의자에게 바로 회신됩니다.

스팸 방지를 위해 숨김 필드(허니팟)와 IP별 전송 횟수 제한(10분에 5건)을 둡니다. 횟수 제한은 함수 인스턴스 메모리에서 세는 간단한 방식이라 대량 공격까지 막지는 못합니다. 필요해지면 Vercel KV(Upstash) 같은 공유 저장소로 옮기세요.

문의 함수 테스트(실제 메일은 보내지 않음):

```bash
npm test
```

자동 테스트(GitHub Actions):

- `test`: PR과 main 푸시마다 `npm test`를 실행합니다.
- `smoke`: main 커밋의 Vercel 배포가 성공하면 운영 사이트(metaplatform.dev)에서 문의 API를 점검합니다(`scripts/smoke-contact.mjs`). 함수 배포 여부(GET 405), 입력 검증(잘못된 이메일 POST 400), 폼 연결을 확인하며 실제 메일은 보내지 않습니다. Actions 탭에서 주소를 넣어 수동 실행할 수도 있습니다. 프리뷰 배포에 Vercel 배포 보호가 켜져 있으면 저장소 시크릿 `VERCEL_AUTOMATION_BYPASS_SECRET`을 넣어야 점검하고, 없으면 건너뜁니다.

테스트용 페이지는 `sandbox/` 아래에 만들고, **공식 프로젝트와는 다른** Vercel 프로젝트로 배포하세요. 자세한 내용은 `sandbox/README.md`를 참고하세요.

`main`에 `site/` 변경이 반영되면 GitHub Actions(`.github/workflows/pages.yml`)가 같은 내용을 `gh-pages` 브랜치로 올려 GitHub Pages 테스트 사이트(https://morogohi.github.io/metaplatform/)에도 게시합니다. 테스트 사이트는 검색엔진에 노출되지 않도록 noindex로 게시되며, 공식 사이트는 계속 Vercel(metaplatform.dev)입니다.

## 문의

문의 메일: [hello@metaplatform.dev](mailto:hello@metaplatform.dev)
