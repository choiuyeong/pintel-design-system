# Penpot MCP 글 대조 — 우리 MCP 에 옮긴 것 (판단 근거)

출처: BuildMVPFast 「Penpot MCP: When Your Design Tool Talks to Your AI Agent」
<https://www.buildmvpfast.com/blog/penpot-mcp-ai-agent-design-system-open-source-figma-2026> (2026-06-13 게시 · 2026-11-12 확인 · 저자 이름 없음).
⚠ 페이지 본문만 읽었습니다 — FAQ 는 제목만 있고 답이 추출되지 않아 여기 없습니다.

계기: 오너 2026-11-12 「이내용 에이전트가 학습해서 우리 MCP 나갈때도 적용해줘」.
이 문서는 `search_docs` 색인에 들어가 에이전트가 「MCP 도구를 더 만들까?」 「안내를 어디에 쓸까?」를 물을 때 근거가 됩니다.

## 1. 글이 말하는 것 (요약)

- **Penpot MCP** = 오픈소스 디자인 도구 Penpot 의 파일을 에이전트가 읽고 고치게 하는 MCP 서버. 핵심은
  「에이전트가 스크린샷으로 추측하지 않고 **구조화된 데이터**(컴포넌트 트리 · 색 값 · 간격 토큰 · 타이포 스케일)로 일한다」.
- 도구는 **다섯 개**뿐입니다(Figma MCP 15개 이상과 대비).
  - `execute_code`: 플러그인 API 로 아무 JS 를 실행합니다.
  - `high_level_overview`: 사용법 안내.
  - `penpot_api_info`: API 문서.
  - `export_shape`: PNG · SVG 로 내보냅니다.
  - `import_image`: 이미지를 가져옵니다.
- **CSS 그대로 출력**: 레이아웃이 실제 CSS(flex · gap · border-radius)라 값 번역이 없습니다.
- 글이 꼽은 **가장 실용적인 쓰임은 생성이 아니라 감사(audit)** 입니다. 순서는 이렇습니다.
  1. 연결합니다.
  2. 고유한 색 · 타이포 · 간격 값을 목록으로 뽑습니다.
  3. 거의 같은 색, 같은 토큰이어야 할 글자 크기, 축을 안 따르는 간격을 표시합니다.
  4. 토큰(CSS 변수 · Tailwind · JSON)을 냅니다.
  5. 디자인이 바뀌면 다시 돌립니다.
- 원칙과 함정:
  - **읽기 먼저(read-first)** — 자율 생성은 느리고 비싸고 틀리기 쉽습니다. 값어치는 더 나은 코드 생성을 위한 구조화된 맥락에 있습니다.
  - **연결과 규칙 문서를 짝지어라** — 「MCP 는 데이터를 주지 **이해를 주지 않습니다**. 규칙이 문서로 없으면 에이전트는 그럴듯하지만 규칙을 깨는 컴포넌트를 만듭니다.」
  - **도구 스키마는 컨텍스트를 먹습니다** — 15개 넘는 스키마가 작은 컨텍스트의 10 ~ 15% 를 차지합니다. 반대로 열린 도구(`execute_code`) 하나는 틀린 코드를 낼 수 있습니다.
  - 오픈소스 · 자체 호스팅 → 데이터 흐름을 전부 들여다볼 수 있고, 데이터가 망 안에 머뭅니다.

## 2. 우리 MCP 와 대조 (2026-11-12 기준)

| 글의 항목 | 우리 | 처분 |
|---|---|---|
| 구조화된 데이터 · 스크린샷 추측 금지 | 공용 코드 + `derivedProps`(실제 API) · 토큰 · 화면 그림은 `screenshot:true` 보조 | **있음** — 안내문에 「그림에서 값을 추측하지 마세요」 한 줄 |
| `high_level_overview`(사용법 도구) | 없음. 템플릿(prompts) 4개는 사람이 골라야 실림 | **옮김** — 도구를 하나 더 두지 않고 스펙의 `initialize.instructions` 로(접속하면 자동으로 실림 · 도구 표면을 안 늘림) |
| 규칙 문서와 짝짓기(understanding gap) | 레포 안 에이전트는 CLAUDE.md 를 읽지만 **레포 밖 클라이언트는 못 읽음** | **옮김** — 안내문에 규칙 요지(토큰만 · 인라인 · 한국어 · 다크 부양 · 1920 고정 · 버튼 높이) + 전문은 `search_docs` |
| 읽기 먼저 | 도구 전부 `readOnlyHint`(12개 · `audit_code` 포함 — eval `annotations-read-only`) | **있음** — 안내문 첫 줄에 명시 |
| 감사가 가장 실용적 | 레포 안 검사(`check:tokens` · `check:spacing` · `check:radius`)는 있으나 **레포 밖 에이전트가 쓸 길이 없었음** | **옮김** — 새 도구 `audit_code`(코드 조각 → 색 · 간격 · 모서리 · 글자 크기 · 굵기의 토큰 밖 값 · 같은 값 토큰 이름 · 거의 같은 색 · 가까운 단계) |
| 도구 스키마 비용 | 재 본 적이 없었음 — 크기 · 개수는 `npm run eval:mcp` 의 tools-list-budget 출력이 근거(2026-11-12 실측 22.0KB · 12개) | **잼** — eval `tools-list-budget` 래칫(상한 24KB) · 도구를 늘리면 이 값이 같이 늡니다 |
| 토큰 내보내기(CSS 변수 · JSON) | JSON(`get_design_tokens`) · XAML(`get_xaml_tokens`) · CSS 변수는 모션만(`gen-css-vars`) | **안 옮김(후보)** — 우리 화면은 인라인 JS 토큰이라 CSS 변수 이름을 새로 정하면 계약이 하나 더 생김. 레포 밖 CSS 소비자가 생기면 그때 |
| `execute_code`(열린 쓰기) | 없음 | **안 옮김** — 글도 「틀린 코드가 나오기 쉽다」고 함 · 우리는 읽기 전용이 원칙 |
| 오픈 · 자체 호스팅 | 정본이 레포 · 생성물이 번들 · Cloudflare 함수 | 해당 없음(이미 우리 것) |

## 3. 옮긴 것의 모양

### 3.1 접속 안내 — `SERVER_INSTRUCTIONS` (mcp/tools.mjs)

- `initialize` 응답의 `instructions` 로 나갑니다(약 870자).
- 담은 것:
  - 읽기 전용이라는 점.
  - 호출 순서: `lookup_term` → `plan_screen` → `get_component` → `get_design_tokens` → `check_contrast`.
  - `search_docs` 의 `weak:true` 뜻, `where_used`, `audit_code`, WPF 의 `get_xaml_tokens`.
  - 규칙 요지와 「그림은 보조」.
- ⚠ **길게 쓰지 않습니다** — 클라이언트가 매 대화에 싣습니다. 규칙 전문은 `search_docs` 가 줍니다.
- ⚠ 안내에 적힌 도구 이름은 eval `instructions-tools-exist` 가 실제 도구와 대조합니다. 없는 도구를 안내하면 실패합니다.

### 3.2 토큰 감사 — `audit_code`

| 종류 | 보는 것 | 판정 |
|---|---|---|
| 색 | `#RGB` · `#RRGGBB` · `#RRGGBBAA` | `exact`(같은 값 토큰 이름) · `near`(RGB 거리 16 이하 — 거의 같은 색) · `offScale` |
| 간격 | `padding` · `margin` · `gap`(+ Top · Right …)의 px · 숫자 | SP 19단 안이면 `SP[n]` · 밖이면 가까운 두 단계 · 음수 margin 은 부호 안내 |
| 모서리 | `borderRadius` | R 축 · 9999 이상은 `R.full` |
| 글자 크기 | `fontSize` | 같은 크기 TYPE 스타일(펼쳐 쓰라고 — 줄높이 · 자간까지) |
| 굵기 | `fontWeight` 세 자리 숫자 | `W.*` |

- 토큰을 쓴 자리(`${SP[12]}`)는 안 나옵니다. 그래서 토큰과 raw 를 섞은 `padding: \`7px ${SP[12]}\`` 에서는 `7px` 만 나옵니다.
- ⚠ 정규식 근사입니다. 변수로 계산한 값 · className CSS · hsl() · boxShadow 는 못 봅니다. 정본 판정은 레포 검사입니다.
- ⚠ **`audit_code` 는 레포 검사(check:tokens · check:spacing · check:radius)를 레포 밖으로 옮긴 사본입니다** — 판정 규칙(토큰 색 인덱스 · 축 · 예외)은 레포 검사와 같은 모듈(`src/data/color-index.js`)에서 읽고, 한쪽을 바꾼 턴에는 같은 표본(SEM 알파 · rgba · 음수 · 1px)을 양쪽에 돌려 결과가 같은지 eval 로 남깁니다.
  - 첫 판은 판정을 따로 짜서 알파 붙은 SEM 토큰 8개와 rgba() 를 못 봤습니다: `#70737c1f`(= `SEM.fill.alternative`)를 글자 색으로 안내했고, 우리 코드에서 가장 흔한 raw 색인 rgba 를 0건으로 답했습니다(코치 K-28).
  - 흰 · 검정 알파 오버레이는 축이 없어 `offScale` + `hexA(SEM.static.white, a)` 안내입니다. 숫자만 쓴 간격(`padding: 8`)은 여기서만 셉니다.
  - XAML · HTML 속성 자리(`Background="#…"`)의 색은 `context:"xaml"` 로 따로 세고 `StaticResource` 키를 안내합니다(summary.xaml).

### 3.3 지키는 것

- **eval-mcp 10항목**:
  - `instructions-present` · `instructions-tools-exist` · `instructions-order-matches-prompt`(안내문 ↔ screen-design 템플릿 순서)
  - `audit-offscale` · `audit-mixed-template` · `audit-near-color` · `audit-sem-alpha` · `audit-rgba` · `audit-xaml-context`
  - `tools-list-budget`
- **verify:deploy 2항목**: `mcp initialize instructions` · `mcp audit_code`. 배포된 함수가 낡으면 여기서 걸립니다.

## 4. 남은 것 · 열린 질문

- CLAUDE.md 「디자인 프롬프트」 절의 호출 순서에 `audit_code` 를 넣을지는 **오너 승인 사항**입니다(CLAUDE.md 는 승인 후 수정). 지금은 안내문 · mcp/README.md · 이 문서에만 있습니다.
- **Claude Code(로컬 stdio)는 안내문을 싣습니다** — 2026-11-12 서버가 다시 붙자 세션 컨텍스트에 「MCP Server Instructions — pintel-design-system」으로 870자 전문이 실렸고, `audit_code` 를 MCP 를 거쳐 불러 10건(exact 6 · near 1 · offScale 3)을 받았습니다.
  - 원격 커넥터(/mcp) 클라이언트에서도 보이는지는 배포 뒤 확인할 일입니다. `tail:mcp` 로 첫 호출이 `plan_screen` 쪽으로 가는지 봅니다.
- **레포 검사와 대조(2026-11-12 · 파일 둘)** — 같은 파일에 `node scripts/check-tokens.mjs <파일>` 와 audit_code 를 돌림:
  - `src/components/SdrBoard.jsx`: check:tokens 위반 0 · 경고 0 ↔ audit_code 2건(둘 다 XAML 속성 자리).
  - `src/components/PermissionSettings.jsx`: check:tokens 위반 0 · 경고 24 ↔ audit_code 114건(첫 40,000자 · 80건만 표시) — 색 96 중 **XAML 속성 40**(화면이 문자열로 만드는 WPF 미리보기) · 나머지는 style 밖 JS 상수(`const fg = … '#E8E8EC'`).
  - 차이의 원인: check:tokens 는 **AST 로 JSX style 리터럴만** 보고(generateXaml 문자열 · 팔레트 상수를 일부러 건너뜀), audit_code 는 **정규식으로 글 전체**를 봅니다. 그래서 audit_code 는 레포 안 정본을 대신하지 않고 레포 밖 조각 점검용입니다. 간격(`check:spacing` 249건)과의 전수 대조는 아직입니다(미실측).
