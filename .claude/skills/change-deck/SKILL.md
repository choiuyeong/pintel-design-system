---
name: change-deck
description: 규모가 큰 변경을 스크린샷과 함께 정리해 편집 가능한 PowerPoint(.pptx) "변경 요약 덱"으로 만들 때 사용합니다. Before/After 스크린샷(Chrome headless)·변경 요약·영향 범위/검증 결과를 공용 팔레트 테마 슬라이드로 뽑아 docs/decks/에 저장합니다. 수동 트리거 — "방금 건 덱으로 만들어줘 / PPT로 정리해줘 / 변경 요약 슬라이드 만들어줘" 요청에 씁니다.
---

# 변경 요약 덱 (.pptx) 만들기

큰 변경을 **스크린샷 포함 문서 → 편집 가능한 PPT**로 남긴다. 트리거는 **수동**(사용자가 요청할 때만).
생성기는 `scripts/gen_change_deck.py`(python-pptx), 저장 위치는 `docs/decks/`.

당신이 하는 일은 **무엇이 바뀌었는지 정리 + 스크린샷 확보**이고, 스크립트가 하는 일은 **테마·레이아웃·.pptx 생성**이다.

## 0. 파이썬 / 스크래치

- 인터프리터: `/c/Users/user/AppData/Local/hermes/hermes-agent/venv/Scripts/python` (python-pptx 1.0.2·PIL 설치됨).
- 임시 산출물(스크린샷·스펙 json)은 스크래치패드에 둔다. **최종 .pptx만** `docs/decks/`에 저장.

## 1. 변경 내용을 정리한다 (상상 금지)

- 이번 변경의 **범위**를 `git diff --stat`(또는 대화 맥락)로 확정한다: 바뀐 파일·화면·컴포넌트.
- 요약 불릿은 **관측한 사실**로: 무엇을·왜. 토큰/공용 관련이면 `check:all`·`check_contrast` 결과 수치를 인용.
- 영향 범위가 화면이면 MCP `where_used({token})`로 어떤 화면이 영향받는지 확인해 "영향 범위" 슬라이드 근거로 쓴다.

## 2. Before/After 스크린샷을 찍는다

변경이 화면에 보이는 것이면 **렌더 진실값**으로 찍는다(목업 금지). dev 서버는 보통 `http://localhost:5173` — 재시작 금지.

- After(현재): `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=4000 --force-device-scale-factor=2 --window-size=1500,950 --screenshot=<스크래치/after.png> "http://localhost:5173/?...<라우트>"` → 끝나면 `taskkill //F //IM chrome.exe`.
  - 라우트 id는 `src/data/components.js`에서 확인.
- Before(이전): 커밋 전이면 `git stash`로 잠시 되돌려 찍고 복원, 또는 이미 커밋됐으면 이전 상태를 `git worktree`/`git stash`로 확보해 찍는다. Before를 못 구하면 그 슬라이드는 단일 image로 대체하고 캡션에 사유를 적는다.
- 스크린샷이 없어도 스크립트는 자리표시 박스로 대체하니 흐름은 깨지지 않는다(단, 시각 증빙이 목적이므로 가능하면 확보).

## 3. 스펙(JSON)을 만든다

스크래치에 `deck-spec.json`을 쓴다. 이미지 경로는 **스펙 파일 기준 상대** 또는 절대.

```json
{
  "title": "이벤트 배지 공용 승격",
  "subtitle": "선별관제 팔레트 · MCP 공용화",
  "date": "<오늘 날짜 YYYY-MM-DD>",
  "scope": "src/ds/EventBadge.jsx · Library 3화면 · mcp/tools.mjs",
  "author": "우영 에이전트",
  "out": "docs/decks/event-badge-2026-08-07.pptx",
  "slides": [
    {"type": "summary", "title": "변경 요약", "bullets": ["...", "..."]},
    {"type": "beforeafter", "title": "선별관제 배지", "before": "shots/before.png", "after": "shots/after.png", "caption": "..."},
    {"type": "image", "title": "MCP 공용", "image": "shots/mcp.png", "caption": "..."},
    {"type": "bullets", "title": "영향 범위 · 검증", "bullets": ["where_used: 3화면", "check:all 통과", "..."]}
  ]
}
```

슬라이드 type: `summary`/`bullets`(불릿), `beforeafter`(2단 비교), `image`(단일 중앙). 표지는 title/subtitle/date/scope/author로 자동 생성.
파일명은 `<kebab-slug>-<날짜>.pptx` 관례. `out`을 지정하면 그 경로로 저장.

## 4. 생성하고 검증한다

```bash
PY="/c/Users/user/AppData/Local/hermes/hermes-agent/venv/Scripts/python"
$PY scripts/gen_change_deck.py <스크래치/deck-spec.json>
```

- 생성 후 슬라이드 수·크기(13.33×7.5)를 되읽어 확인하고, 저장 경로를 사용자에게 알린다.
- **날짜는 반드시 오늘 날짜**(대화 컨텍스트의 currentDate)를 쓴다 — 파이썬에서 `Date.now()`류를 만들지 말 것.

## 금지 / 주의

- **자동 트리거·배포·커밋 금지**: 덱은 만들어 두고 사람이 검토·공유. `docs/decks/*.pptx`는 필요 시 사용자가 커밋.
- 폐기 Primary(#1751D9·#3471FF·#004DFF)를 스펙 텍스트에도 쓰지 말 것.
- 스크린샷은 렌더 진실값(headless Chrome). PIL 목업으로 대체하지 말 것.
- 외부 전송·민감정보 없음.
