# 행동 데이터 (research)

`uiux-evaluator` 축 8(목표·행동 정합성)의 **정량 근거**를 두는 곳입니다. 있으면 채점에 쓰이고, 없으면 해당 지표는 N/A 처리됩니다.

파일명 관례:
- `ga-<기간>.csv` — Google Analytics 내보내기 (이탈률·체류시간·전환·디바이스/해상도)
- `heatmap-<화면id>.png` — 클릭 히트맵
- `attention-<화면id>.png` — 어텐션맵
- `scroll-<화면id>.png` — 스크롤맵

`<화면id>`는 `src/data/components.js`의 라우트 id를 씁니다. 맥락 정의는 [../product-context.md](../product-context.md) 참조.

> 관제 데스크톱(내부망·단일 뷰·무스크롤)은 GA/스크롤 데이터가 구조적으로 없을 수 있습니다. 없으면 비워 두세요 — 억지로 만들지 않습니다.
