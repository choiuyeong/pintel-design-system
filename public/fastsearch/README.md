# public/fastsearch — 고속검색_01 · _02 · _03 · _04 인물 사진

⚠ 확인 전 자산은 **파일과 그 파일을 쓰는 분기를 함께** 배포본에서 뺍니다(`import.meta.env.DEV`) — 고속검색_01 은 개발 서버에서만 사진을 쓰고, 배포본에서는 옷 색으로 그린 그림(FsFigure)으로 대신합니다(public/maps/README.md 와 같은 규칙).

| 파일 | 쓰는 곳 | 출처 | 사용 |
|---|---|---|---|
| people-8.jpg | 고속검색_01(library-fast-search-01) · 고속검색_02(library-fast-search-02 — 명령 창 · 처음 판) · 고속검색_03(library-fast-search-03 — 분석판 · 처음 판) · 고속검색_04(library-fast-search-04 — 장면 넷) 결과 카드 · 후보 상세 「대표 사진」 — 4 × 2 여덟 명 | 오너 시안 「고속검색 22.html」(사람 찾기 · FHD UI v0.47 · 2026-12-15)에 든 그림 `fs-people-sheet`(1254 × 1254 PNG → JPEG). 시안 화면에 「합성 인물」이라고 적혀 있음 — 만든 곳 · 만든 방법은 듣지 못함 | **확인 전** — 합성 인물이라는 표기만 확인(2026-12-18 · 에이전트). 배포 · 커밋 전에 오너 확인 |
| people-8-alt.jpg | 같은 화면 후보 상세 「다른 사진」 · 「나란히 보기」 — 위 여덟 명의 다른 자세 | 같은 시안의 `fs-other47` | **확인 전** — 위와 같음 |
| people-16.jpg | 같은 화면 결과 카드 — 8 × 2 열여섯 명 | 같은 시안의 `fs-sheet45` | **확인 전** — 위와 같음 |

⚠ Vite 는 public/ 을 통째로 dist 에 복사하므로 DEV 분기만으로는 **파일**이 빠지지 않습니다. 배포 빌드 동안 이 폴더의 「확인 전」 파일 세 장을 public/fastsearch 밖으로 옮겼다가 빌드 뒤 되돌립니다(public/maps/README.md 와 같은 방법) — 하나라도 남으면 postbuild `check-asset-license` 가 막습니다. 그때 이 표의 「사용」 칸을 고쳐 통과시키지 마세요.

사진 경로는 화면 함수가 아니라 Library 등록부(RENDERERS `library-fast-search-01` · `-02` · `-03` · `-04` 의 photos prop · `import.meta.env.DEV` 분기)에만 적습니다 — MCP 로 나가는 화면 코드에 경로가 실리지 않습니다. 시트의 칸 수 · 인물별 옷차림은 src/data/fast-search-01.js 에 있습니다.

새 그림을 넣는 턴에 이 표에 한 줄씩 적습니다.
