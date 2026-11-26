# public/maps — 지도 그림

⚠ 확인 전 자산은 **파일과 그 파일을 고르는 옵션을 함께** 배포본에서 뺍니다(`import.meta.env.DEV`) — 파일만 빼면 옵션이 빈 화면을 가리킵니다(2026-11-25 · 코치 K-84). 파일을 배포에 넣으려고 「사용」 칸을 고치지 않습니다 — 칸은 오너 확인 뒤에만 「확인됨(날짜 · 누가)」.

| 파일 | 쓰는 곳 | 출처 | 사용 |
|---|---|---|---|
| gis-tilt-bg.jpg | GIS 눕혀 보기 · 3D 시안(library-auto-gis-tilt) 「지도: 이미지」 | 오너가 2026-11-12 준 지도 스크린샷(눕혀 찍은 다크 지도 · 아래 축척 · 좌표 글자 40px 잘라 냄) | **확인됨(2026-11-12 · 오너 「사용해도 됨 — 그대로 배포」)** — 상용 지도 서비스 캡처로 보여 처음엔 약관 미확인으로 배포를 막아 두었음(DESIGN.md 「참고 자료는 참고만 · 그대로 싣지 않음」을 오너 지시로 이 파일만 예외) · 빌드 뒤 scripts/check-asset-license.mjs 가 dist 에 있으면 실패시킴 · 화면 캡처(capture:screens)는 확인 뒤부터 다시 찍어도 됨 |
| gis-tilt-neon.jpg | GIS 눕혀 보기 · 3D 시안(library-auto-gis-tilt) 「지도: 네온 도시」(옵션 · 기본 아님) | 오너가 2026-11-25 준 네온 도시 지도 그림(「이 맵을 적용한 버전도 하나 만들어줘봐」 · 원본 1344 × 756 · 만든 곳 · 만든 방법은 듣지 못함 · 해자 · 만 매립지 모양이 실제 도쿄 중심부로 읽힘). **지운 표기(글자 그대로)**: 왼쪽 위 「NAV-MATRIX // SECTOR 07 - NEO METROPOLIS」 · 「GRID STATUS: NOMINAL」 · 오른쪽 위 「GRID STATUS: NOMINAL」 · 도표 「3D URBAN TOPOGRAPHY」 · 「TRANSIT MATRIX」 · 왼쪽 아래 레이더 「3D URBAN TOPOGRAPHY」 · 오른쪽 아래 「LAT 35.6895° N / LON 139.6917° E」 · 네 꼭지 별 무늬 · 나침반 · 확대 단추. **가공**: 좌우는 원본 가로 12.5% ~ 84.8% 만 씀(971 × 756) · 왼쪽 위 제목 자리(자른 뒤 가로 24% · 세로 10%)는 바로 아래 띠를 위아래로 뒤집어 덮음 — **그 구석은 원본에 없는 그림** · 가장자리는 바탕색 (10, 12, 18) 으로 흐림 · 2배로 키워 저장(1942 × 1512). 눕힘은 굽지 않음(화면이 지도 면 안에서 눕힘). 원본 파일은 레포에 두지 않음(확인 전) | **확인 전** — 출처 · 만든 방법 · 사용 조건을 오너에게 확인받기 전입니다. 확인 전에는 배포(빌드 뒤 scripts/check-asset-license.mjs 가 dist 를 봄) · 커밋(npm run check:assets 가 git 추적을 봄 · check:all 에 포함) · 이 옵션을 켠 화면 캡처(public/screens · 덱 · 사례집 shots)에 넣지 않습니다. 확인되면 「확인됨(날짜 · 누가)」으로 바꿉니다 · 배포는 이 파일 없이(옵션 「지도: 네온 도시」도 개발 서버 전용 — 2026-11-25 배포(88c84270)는 빌드 동안 파일을 밖으로 옮겨 통과시켰고, 그때 배포본의 옵션은 빈 지도를 가리킴 · 다음 배포부터 옵션째 빠짐) |
| 외부 tile.openstreetmap.org | GIS 눕혀 보기 · 3D 시안 「지도: 실제 타일 · 타일: OSM」(개발 서버에서만 — gisTileSpec 의 import.meta.env.DEV 분기) | OpenStreetMap 공용 타일 서버(© OpenStreetMap contributors · 출처 표기 필수 · 사용 정책 https://operations.osmfoundation.org/policies/tiles/ — 원문은 아직 읽지 않음 · 2026-11-25) | **확인 전** — 배포 번들에 이 호스트 글자가 있으면 빌드 뒤 검사가 실패합니다 |
| 외부 api.vworld.kr/req/wmts | 같은 시안 「타일: VWorld · VWorld 야간」(개발 서버 · 인증키 .env.local 의 VITE_VWORLD_KEY) | 국토교통부 VWorld WMTS(© 국토교통부 VWorld · 인증키 · 서비스 주소 등록 · 공개 목록상 무료 · 상용 조건은 약관 원문 미확인) | **확인 전** — 위와 같음 · 키 값이 번들에 있어도 실패 |

새 그림을 넣는 턴에 이 표에 한 줄씩 적습니다(DESIGN.md 「외부에서 가져온 3D 모델」 줄과 같은 규칙).
