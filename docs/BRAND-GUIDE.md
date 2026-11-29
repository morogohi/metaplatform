# 주식회사 메타플랫폼 (META PLATFORM Co.,Ltd.) — CI 가이드 v3

**선정 CI: ISO (v3-1)** — BIM 등각 와이어프레임 큐브의 보이는 모서리가 M이 되는 심볼.
키워드: AI · 메타버스 · 가상환경 · BIM · 디지털트윈 · 미래지향.

홈페이지: https://metaplatform.dev (2026-11-28 적용).

## 컨셉
등각(isometric) 육면체의 윗면·옆면 분할선은 BIM 모델을, 모서리의 노드와 굵은 M 스트로크는 디지털 공간을 잇는 구조를 나타냅니다. v3의 2안 TWIN, 3안 MESH는 시안으로 보관되어 있으며 공식 마크는 ISO입니다.

## 파일
원본: `brand/` (`svg/`, `png/`)
사이트 반영본: `site/assets/`
- `logo.svg` 심볼 단독(다크) / `logo-lockup.svg` 가로형 락업(심볼 + 메타플랫폼 + METAPLATFORM, 다크) / `logo-lockup-light.svg` 라이트
- `favicon.svg` 소형용 굵은 변형, `favicon.ico`(16/32/48), `favicon-16/32/192/512.png`
- `apple-touch-icon.png` 180×180 (각진 사각 앱 아이콘, iOS가 라운딩)
- `og-image.png` 1200×630
모든 워드마크 문자는 SVG 아웃라인입니다. `-dark`는 어두운 배경, `-light`는 밝은 배경용입니다.

## 컬러
| 역할 | 이름 | 다크 | 라이트 |
|---|---|---|---|
| Primary | Electric Blue | #3B82F6 | #1D4ED8 |
| Secondary | Cyan | #22E1FF | #0891B2 |
| Accent | Violet | #7C5CFF | #5B3FE0 |
| Base | Deep Navy | #050816 / #080E24 / #0B1330 | — |
| Text | Ice / Ink | #EAF4FF | #050816 |
| Muted | — | #8FA6C8 | #4B5B7A |

브랜드 그라디언트(사이트 `--grad`와 동일): `#22E1FF → #38B6FF (35%) → #3B82F6 (68%) → #7C5CFF`, 120°.
노드(꼭짓점)는 Ice `#E6FBFF`(다크) / 화이트(라이트, 블루 스트로크). Accent 바이올렛은 강조색으로 면적 10% 이하.

## 타이포그래피
- 국문 워드마크: Pretendard Bold 700, 자간 -0.02em.
- 영문 보조줄(락업의 METAPLATFORM): Oxanium Medium, 넓은 자간, 대문자, 색 `#8FA6C8`(다크) / `#4B5B7A`(라이트).
- 영문 단독 워드마크: Oxanium 700.
- 사이트 본문·제목: Pretendard (제목 800, 본문 400–500). 대체: Apple SD Gothic Neo, Noto Sans KR.

## 클리어스페이스 · 최소 크기
- 심볼 높이 H 기준 사방 여백 최소 0.25H (꼭짓점 노드 포함). 다른 로고·텍스트·가장자리를 이 안에 넣지 않습니다.
- 최소 크기: 가로형 락업 높이 32px(인쇄 10mm), 심볼 단독 24px(인쇄 8mm). 16–24px 파비콘·아바타는 반드시 `favicon.svg`(굵은 변형)를 사용합니다. 세부 분할선이 많은 심볼은 20px 미만에서 큐브로만 읽힐 수 있습니다.
- 금지: 비율 변경·회전, 그라디언트·노드 색 임의 변경, 라이트용을 어두운 배경에 사용(반대도 동일), 복잡한 사진 위 배치, 로고에 그림자·외곽선 추가.

## 적용 현황 (홈페이지)
헤더·푸터 가로형 락업, 파비콘 전 사이즈, 애플 터치 아이콘, OG 이미지, 사이트 색 토큰·배경 글로우·그리드·아이콘 그라디언트를 ISO 팔레트로 통일했습니다.

## 상표 유의
Meta(페이스북) 무한대 로고 및 알려진 상표와 닮지 않게 설계했으나, 정식 사용 전 KIPRIS에서 유사 상표 검색을 권장합니다.
