# 브랜드 분석 원자료 (awesome-design-md)

GIS 눕혀 보기 시안(`library-auto-gis-tilt`)의 판 재질 옵션 **팔란티어 · 팔란티어 전체 · 레이캐스트 · 레이캐스트 전체**가 색과 원리를 가져온 원자료입니다. 2026-12-18 부터 고속검색_02(`library-fast-search-02`)도 raycast.md 의 값을, 고속검색_03(`library-fast-search-03`)은 palantir.md 의 값을 씁니다. 2026-12-23 에 만든 고속검색_04(`library-fast-search-04`)는 spacex.md 의 값을 씁니다.
2026-12-16 작업 때 임시 폴더에 내려받아 둔 사본을 2026-12-17 오너 요청(「둘 다 해줘」)으로 여기에 옮겼습니다. 내용은 고치지 않았습니다.

| 파일 | 출처 · 라이선스 줄 | 쓰는 곳 |
|---|---|---|
| `palantir.md` | 공개 저장소 VoltAgent/awesome-design-md · 파일 머리에 `analyzedBy: getdesign.md` · `license: getdesign.md License — https://getdesign.md/license` | `gisPalBrand` · `gisGxBrand` (Library.jsx) · 고속검색_03 의 `fs03Skin` (FastSearch03.jsx) · 처음 판 `fsPalSkin` (FastSearch01.jsx) — 둘 다 gisGxBrand 값을 받아 씀 |
| `raycast.md` | 같은 저장소 · ⚠ 이 사본에는 analyzedBy · license 줄이 없습니다(받을 때부터 없었는지 확인 못 함) | `gisRayBrand` (Library.jsx) · 고속검색_02 의 `fs02Skin` (FastSearch02.jsx) · 처음 판 `fsRaySkin` (FastSearch01.jsx) — 둘 다 gisRayBrand 값을 받아 씀 |
| `spacex.md` | 같은 저장소(2026-12-23 받음) · ⚠ analyzedBy · license 줄이 없습니다 | 고속검색_04 의 `fs04Skin` (FastSearch04.jsx) |

알아 둘 것
- **홈페이지 분석입니다.** 세 회사의 제품 화면(팔란티어 Gotham · 레이캐스트 앱 등)을 분석한 자료가 아니라서, 관제 화면에 맞춘 부분(면 단계 · 고름 표시 · 짜임)은 에이전트 해석입니다. 무엇이 해석인지는 Library.jsx · FastSearch02 ~ 04.jsx 의 함수 머리 주석, `docs/specs/library-fast-search-02 ~ 04.md` 6절과 `docs/design-guide-compliance.md` 의 결정 대기 줄에 적혀 있습니다.
- **라이선스 조건은 읽지 않았습니다.** palantir.md 는 「복사 · 공유할 때 analyzedBy · license 줄을 남기라」고 적고 있어 그대로 두었습니다. 레포를 밖으로 공개하기 전에 getdesign.md 라이선스를 확인하세요.
- **규칙 문서가 아닙니다.** 이 폴더는 `docs/` 아래 하위 폴더라 MCP 문서 색인(`gen-docs-chunks` — docs 맨 위 *.md 만 읽음)에 실리지 않습니다. PINTEL 규칙은 DESIGN.md · 토큰이 정본입니다.
- 세 회사의 로고 · 전용 글꼴은 쓰지 않습니다(분석 파일에 적힌 Alliance · Inter · D-DIN 글꼴도 시안에서는 PINTEL 글꼴).
