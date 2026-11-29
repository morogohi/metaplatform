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

테스트용 페이지는 `sandbox/` 아래에 만들고, **공식 프로젝트와는 다른** Vercel 프로젝트로 배포하세요. 자세한 내용은 `sandbox/README.md`를 참고하세요.

`main`에 `site/` 변경이 반영되면 GitHub Actions(`.github/workflows/pages.yml`)가 같은 내용을 `gh-pages` 브랜치로 올려 GitHub Pages 테스트 사이트(https://morogohi.github.io/metaplatform/)에도 게시합니다. 테스트 사이트는 검색엔진에 노출되지 않도록 noindex로 게시되며, 공식 사이트는 계속 Vercel(metaplatform.dev)입니다.

## 문의

문의 메일: [hello@metaplatform.dev](mailto:hello@metaplatform.dev)
