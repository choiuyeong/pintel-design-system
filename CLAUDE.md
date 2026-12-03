# PINTEL DESIGN SYSTEM — Claude 지침

## 최우선 항목

Foundation의 **Spacing** 과 **Typography.Style** 이 이 디자인 시스템의 가장 핵심적인 기반입니다.
다른 모든 컴포넌트와 화면 예시는 이 두 토큰을 기준으로 설계됩니다.

## 프로젝트 개요

핀텔 관제 시스템(PREVAX 4)을 위한 디자인 시스템 문서 사이트입니다.
React + Vite 기반 웹 애플리케이션이며, 디자인 토큰 · 컴포넌트 · 실제 관제 화면 예시를 한곳에서 탐색할 수 있습니다.

## 디자인 일관성

Library 탭의 화면 예시(Templates)와 통일성이 깨지지 않아야 합니다.
새 컴포넌트나 화면을 추가할 때 반드시 기존 Library 화면들과 시각적 일관성을 유지하세요.

## 디자인 프롬프트 (MCP 공용 활용)

화면·컴포넌트를 설계할 때는 **상상해서 만들지 말고 공용을 먼저 불러오세요**:
`lookup_term`(기획 용어가 섞여 있으면) → `plan_screen` → `get_component(id)`(공용 코드 + `derivedProps`(실제 API) + `whenToUse`/`combineRule`)
→ `get_design_tokens({section})` → `check_contrast`. 컴포넌트를 모르면 역할만 적어 `plan_screen`/`search_components`로 후보를 찾습니다.

- **기획서 자연어가 섞인 요청은 `lookup_term`으로 어휘를 먼저 맞춥니다.** "투망", "자리 비움", "대리 진입", "3단 우선", "동적 칼럼", "검지" 같은 말은 제품에서 가리키는 대상이 정해져 있습니다. 사전 단일 출처는 `src/data/plan-terms.js`(`PLAN_TERMS`)이며 사이트 Get Started → 기획 용어 사전에 같은 내용이 노출됩니다. `maps`가 빈 용어는 **공용 화면이 없다는 뜻이므로 비슷한 화면으로 대체하지 마세요.** 사전에 없는 말은 기획서 정의를 확인해 사전에 추가하고, 뜻을 추측해 화면을 만들지 않습니다. ⚠ **이 레포 밖 도구(예: `../icon3d`)가 사전·토큰을 쓸 때도 복사하지 말고 `src/data/*.js` 를 import(또는 MCP `lookup_term`)합니다** — 복제본은 정본이 바뀌어도 조용히 낡고, 실제로 `icon3d/src/terms.js` 의 '역조회'·'대리 진입' 풀이가 첫날부터 정본과 달랐습니다(2026-09-23). 그쪽에만 필요한 필드(그릴 수 있는 뜻 등)는 정본 `term` 을 키로 한 덧씌움 맵으로 둡니다.
- **사전에 공용이 없고 기획도 없는 용어의 시안은 Library 에 등록하지 않습니다.** 시안은 `prevax_gui/docs/plan/prototypes`(회색조 저충실도)에 둡니다 —
  Library 에 등록하면 `screen-add` 가 사전 `maps` 를 채우게 하고, 그 순간 `plan_screen` 이 **추측으로 만든 화면을 출발점으로** 내줍니다
  (근거: [docs/multimodal-rag-plan.md](docs/multimodal-rag-plan.md), 2026-09-30).
- **규칙·이유를 묻는 말은 `search_docs`** — 「그림자 써도 돼?」 「버튼 높이 28 써도 돼?」를 문서(DESIGN.md·docs)·공용·화면·용어·토큰에서 한 순위로
  찾고, 문서 결과는 `search_docs({ref})` 로 절 전문을 받습니다. **`weak:true` 면 없을 수 있다는 뜻입니다 — 비슷한 결과로 대체하지 마세요.**
  모델 없는 v1(한국어 bigram + BM25)이라 **뜻이 같고 글자가 다른 말은 별칭이 있을 때만** 이어집니다. 화면 배치를 눈으로 봐야 하면
  `get_component({id, screenshot:true})`(정본은 여전히 code).
- 최적 프롬프트 작성법 단일 출처: **[docs/prompting-guide.md](docs/prompting-guide.md)** (문서 사이트 Get Started → 프롬프트 가이드에도 동일 내용 노출).

## 컨벤션

- **인라인 스타일** 기반 (CSS-in-JS 라이브러리 미사용)
- 색상·타이포·굵기는 항상 토큰(`T`, `TYPE`, `W`)을 통해 사용 — 하드코딩 지양
- 화면 프레임은 `...LAYOUT.frame` 을 펼쳐 씁니다(1920×1080 비율 고정) — 31곳이 같은 세 속성을
  글자 그대로 반복하고 있었습니다. 셸 높이는 `LAYOUT.shell.titleBar|tabBar|toolBar`.
  ⚠ **열 그리드·브레이크포인트는 일부러 없습니다** — 관제 화면은 역할별 고정 폭이고 1920 고정입니다
  (근거: [docs/layout-seed-reference.md](docs/layout-seed-reference.md)).
- 여백은 **관계에 이름이 있으면 `SPACE.*`**(item·betweenText·gutter·block·section·group·tight),
  없으면 `SP[n]`. 값은 한 스케일에서 나오고 이름은 의도를 말합니다 — 기존 `SP[n]` 을 일괄 치환하지는 않았습니다
  (기계 치환하면 "이 자리가 정말 그 관계인가"를 아무도 검토하지 않은 채 이름이 붙습니다).
- **위 · 아래 · 좌 · 우 패딩은 정교하게 맞춰 iOS 형식을 따릅니다**(오너 상시 지시 2026-12-02 — 따로 적지 않아도 늘 적용): 알약 안 가장자리 배지 · 단추는 옆 여백 = 위 여백(동심) · 나란한 배지는 같은 크기 · 배지 안 잉크 여백은 위 = 아래 · 좌 ≈ 우 · 값은 확대 캡처로 실측. 전문은 DESIGN.md Spacing 「알약 안쪽 여백」.
- 텍스트는 한국어 기준
- TypeScript 미사용 (JSX)

## 개발 서버

```bash
npm run dev  # http://localhost:5173
```

## 자동 검사 (변경 후 반드시)

```bash
npm run check:all   # 등록 · 토큰 참조 · 모서리 · 간격 · 클릭높이 · 줄높이 · 하드코딩(strict) · 색 대비 · MCP 평가셋
npm run lint
```

**Stop 훅이 자동으로 돕니다** — `.claude/hooks/check-all.mjs`(settings.json `hooks.Stop`)가 턴이 끝날 때
`check:all`을 실행하고, 실패하면 종료코드 2로 턴을 멈춰 되돌려 줍니다(약 8초).
`src`·`mcp`·`scripts`·`package.json`의 수정시각이 마지막 성공 이후 바뀐 턴에만 돕니다(스탬프: `.claude/metrics/check-all.stamp`, gitignore).
`lint`는 훅에 없으니 코드 변경 후에는 여전히 직접 돌리세요.

- `check:registry` — 새 화면은 **4곳**에 모두 등록돼야 합니다: `components.js` TIERS · `templates.js` LIBRARY_TEMPLATES · `Library.jsx` RENDERERS · `gen-template-code.mjs` SCREENS. 하나만 빠져도 화면은 "그럴듯하게" 동작해 눈으로는 못 잡습니다(③이 빠지면 조용히 `library-login`으로 폴백). 통과시키려고 `DOC_ONLY` 예외를 늘리지 마세요.
- `check:refs` — 없는 토큰 참조(`TYPE.caption3` 등)와 Z 레이어 순서·중복. 없는 토큰은 예외가 아니라 `undefined` 스프레드로 **조용히** 스타일만 사라집니다.
- `check:radius` — **모서리 스케일 밖 raw px**(기준선 래칫). 색·타이포·간격·굵기·레이어와 달리 모서리만 토큰이 없어
  src 전체에서 `borderRadius` 가 21종으로 흩어졌고 한 화면 안에서 6종이 섞이기도 했습니다. `RADIUS`/`R` 토큰을 신설하고
  스케일에 맞는 값(0·2·4·6·8·10·12·16)은 802곳 기계 치환했습니다(computed 값 14라우트 비교 — 시각 변화 0).
  남은 179건은 사람이 어느 단계로 보낼지 정할 것들이며 **늘면 실패**합니다. `check:refs` 도 `R[7]` 처럼 스케일 밖 참조를 잡습니다.
  대조군 `DashboardShadcnRaw.jsx` 는 제외(우리 토큰 미적용 화면).
- `check:spacing` — **간격 스케일(SP) 밖 raw px**(기준선 래칫) + **토큰화율**. Spacing 은 이 시스템의 핵심
  기반 둘 중 하나인데 정작 아무것도 막지 않아 `gap`·`padding`·`margin` 이 raw px 로 흩어져 있었습니다.
  **축은 당근 Seed 의 19단($dimension.x{n})입니다 — 4px 격자는 버렸습니다**(2026-08-26).
  20 까지 2px 씩 · 20~40 은 4px 씩 · 그 위는 48·52·56·64. 근거·대가는
  [docs/spacing-seed-reference.md](docs/spacing-seed-reference.md) 8·9장.
  현재 **밖 249건**(간격 선언 2995건의 8%) · **토큰화율 92%** 이고, 밖이 늘면 실패합니다.
  남은 249건은 대부분 **홀수 px**(`7px` 79 · `1px` 62 · `3px` 42 · `5px` 25 · `9px` 10 …)이라
  이제 이 검사는 "격자를 벗어났나" 가 아니라 **"축에 아예 없는 값인가"** 를 봅니다.
  ⚠ **스케일에 칸을 늘리면 코드를 한 줄 안 바꿔도 이탈률이 좋아집니다** — "스케일 안" 은 토큰이 아니라
  raw px 중 축에 맞는 것이기 때문입니다(6·20 을 넣었을 때 223건이 그렇게 이동했습니다).
  그래서 검사가 **토큰화율**을 따로 내고 `npm run metrics` 도 같은 줄을 냅니다. 칸을 늘릴 때는
  **같은 턴에 치환까지** 하세요(실제로 1093 + 270건을 치환했고 10라우트 4573요소 computed 비교로 시각 변화 0 확인).
  문자열과 템플릿 양쪽을 보므로 `padding: \`7px ${SP[12]}\`` 처럼 **토큰과 raw px 를 섞은 자리**도 잡습니다.
  `width`·`height`·`top` 은 간격이 아니라 크기·위치라 세지 않습니다. 음수 margin 5건은 `SP[n]` 으로
  부호를 표현할 수 없어 치환하지 않았습니다. 상한 SP[64] 초과 22건은 대응 단계가 없어 따로 보고합니다.
- `check:shadow` — **공용 축(`SEM.shadow.*`) 밖 부양 그림자**(기준선 래칫, 현재 73건). 색·타이포·간격·모서리·
  클릭높이·상태·레이어에는 검사가 있는데 **그림자만 없었습니다.** 그 사이에 화면 107곳이 저마다 값을 적어
  **48종**으로 흩어졌습니다(같은 blur 에 알파가 0.06 과 0.60 이 함께 있었습니다).
  축은 다크 실측 **3단**입니다: `raised` 0 2px 6px α.22 · `overlay` 0 16px 40px α.5 · `modal` 0 24px 64px α.5.
  이전 `SEM.shadow.*` 4종은 **다중 레이어 라이트모드 값**(α 0.05~0.15)이라 다크 화면에서 보이지 않았고
  그래서 참조가 0이었습니다 — 값을 우리 화면에서 다시 실측했습니다([docs/foundation-audit.md](docs/foundation-audit.md)).
  ⚠ **근사 치환을 하지 마세요** — 간격·모서리와 달리 blur 30 → 40 은 눈에 보입니다. 정확히 같은 값 38곳만 옮겼습니다.
  ⚠ 링(`0 0 0 Npx`)은 부양이 아니라 **포커스·선택**이라 이 축이 아닙니다(공용 `STATE.focus*`). 색 글로우도 제외입니다.
  ⚠ Seed Elevation: 부양을 표현하는 방법은 **Surface color · Shadow · Stroke 셋**이고
  *"Shadow 는 다크 모드에서 잘 보이지 않아 주목도 높은 몇 안 되는 요소에만"* 씁니다.
  우리는 다크 전용이라 **표면 밝기(`SEM.background.*`)·테두리(`SEM.line.*`)로 구분되면 그림자를 얹지 마세요** —
  이 축을 줄이는 가장 좋은 방법은 토큰화가 아니라 **제거**입니다.
- `check:state` — **누를 수 있는 공용에 focus-visible 이 없는 것**(기준선 래칫, 현재 5종).
  상태 단일 출처는 `STATE` 이고 당근 Seed 의 4상태 개념틀(Enabled·Pressed + Selected·Disabled)에 우리 hover 를 더한 것입니다
  — Seed 는 **수치를 주지 않아** 값은 우리 공용에서 실측했습니다([docs/state-seed-reference.md](docs/state-seed-reference.md)).
  정리 전에는 포커스 링 색 산출식이 3가지(Radio 는 rgba 하드코딩)였고 선택 틴트가 0.15·0.16·0.18·0.22 로 흩어져 있었습니다.
  ⚠ **더 급한 것은 래칫이 아니라 키보드입니다** — `Checkbox`·`ContextMenu`·`DataTable` 은 `<span onClick>` 에
  `tabIndex` 가 없어 **Tab 으로 도달조차 안 됩니다.** 특히 `Checkbox` 는 ARIA 가 하나도 없습니다
  (`role="checkbox"`·`aria-checked` 없음 — 브라우저 실측 0개). 공용 `Badge` 가 올바른 예입니다.
  hover·pressed 는 세지만 보고만 합니다(정도가 다릅니다).
- `check:icon` — ① **없는 아이콘 이름**(치명, 즉시 실패) ② **Seed 최소 12px 미만**(기준선 래칫, 현재 0건).
  ①이 치명인 이유: 공용 `Icon` 은 `ICONS[name]` 이 없으면 **null 을 돌려줍니다** — 오류가 아니라
  아이콘만 조용히 사라지고 화면은 멀쩡해 보입니다(없는 토큰이 `undefined` 스프레드로 사라지던 것과 같은 실패).
  `name={s.icon}` 처럼 **동적 이름 26건은 정적으로 못 봅니다** — 그래서 공용이 개발 중에 `console.warn` 합니다.
  ② 근거는 Seed Iconography "아이콘의 **최소 크기는 12px**". 기본 24px 이지만 우리 최빈값은 14px 이고
  **그건 위반이 아닙니다**(관제 밀도 · Seed 도 용도에 맞춘 조정을 허용). 9·10·11px 10건만 12로 올렸습니다.
  ⚠ **15px 이하가 72%** 인데 Seed 는 그 구간에 **Fill 타입**을 권합니다 — 우리 세트는 단일 스타일이라
  따를 축이 없어 숫자만 보고합니다(세트를 두 벌로 만들기 전에는 고칠 수 없습니다).
  ⚠ 터치 영역은 이 검사가 안 봅니다(`check:height`·`.pds-hit24`). 원문이 한 값을 말하지 않습니다 —
  Inclusive Design 은 최소 **24**, Iconography 는 단독 아이콘 버튼 최소 **40**. 우리는 24 를 채택했습니다.
- `check:height` — **클릭 대상의 축 밖 명시 높이**(기준선 래칫). 높이 값이 `Button.jsx` 안에만 있어서
  **버튼이 아닌 클릭 대상**(칩·셀 콤보·요일 토글·탭·메뉴 항목)은 참조할 것이 없었고, 화면마다 다시 정해
  **15종 · 축 밖 82건**으로 흩어졌습니다(28px 43회 · 30px 13회 · 18px 9회 · 26px 5회 …).
  축을 `CONTROL_HEIGHT`(=`CH`, tokens.js)로 올려 `BUTTON_SIZE` 가 그 값을 물려받게 했습니다 — 정의는 한 곳입니다.
  **28·30·44 를 축에 넣지 마세요** — 넣으면 축이 사라집니다. 28 은 24·32 의 정확히 가운데라 보고에서 둘 다 제시합니다.
  ⚠ **높이를 안 주는 것은 위반이 아닙니다** — 실측 클릭 블록 273개 중 169개가 그렇고, 글자·패딩이 높이를
  정하는 쪽이 오히려 타이포 스케일과 어긋나지 않습니다. 명시한 104개만 축과 견줍니다.
  참고로 raw `<button>` **119개**도 함께 보고합니다(래칫 아님 — 공용 Button 을 안 쓴 자리라 hover·focus-visible 이 없습니다).
  ⚠ 이 숫자는 **검사가 낼 때마다 다릅니다** — 여기 적힌 값은 낡습니다(160 이라고 적혀 있었습니다). 근거는 `npm run check:height` 출력입니다.
  **Ⓐ 접근성 미달(<24px)은 0건입니다** — 24 를 밑돌던 10건 중 4건은 아나토미 **도해**가 `cursor:'pointer'` 로
  누를 수 있다고 거짓말하던 것이라 어포던스를 뺐고, 나머지는 CSS 클래스 **`.pds-hit24`** 로 처리했습니다.
  이 클래스는 `::after` 로 클릭 영역만 24×24 로 넓혀 **보이는 크기와 레이아웃을 1px 도 바꾸지 않습니다**
  (Seed: "아이콘 등의 시각적 요소가 작더라도 터치 가능한 영역은 충분히 넓게 설정합니다").
  13px 체크박스를 24px 로 키우지 마세요 — **키울 것은 클릭 영역이지 글리프가 아닙니다.**
  검사도 이 클래스를 알아보고 "해결" 절로 따로 보고합니다. ⚠ 잎(leaf) 전용이라 안에 또 다른 클릭 대상이
  있으면 덮개가 그 클릭을 가져가고, `overflow:hidden` 안에서는 덮개가 잘려 효과가 없습니다.
- `check:tokens --strict` — 대응 토큰이 있는데 하드코딩한 색은 **위반 0을 유지**합니다. 회색조·강조색은 `N.neutral10` / `ACCENT.accentCyan` 단축 맵을 쓰세요(`SEM`과 같은 방식, 값 동일).
- `check:pattern` — **화면마다 다시 그린 인라인 헬퍼**(공용화 대기열). 공용이 없어서 반복 재구현된 것은 `check:cmpuse`가 못 잡습니다.
  A(중복 정의)만 기준선 래칫이라 **늘면 실패**하고, B(파일 최상위 공용 헬퍼)는 이미 재사용 중이므로 보고만 합니다(더 쓰는 걸 벌주지 않으려고).
  각 후보에 "어느 화면 몇 곳 + 공용이 왜 못 담는지(prop 차이)"가 함께 나오며, 그 prop 차이가 곧 공용 API 확장 근거입니다.
  후보를 처분(신설/확장/즉시 대체/제외)하고 승격까지 끌고 가는 건 에이전트 `pattern-promoter`입니다. 전체 데이터: `node scripts/check-pattern.mjs --json`.
- `check:docs-chunks` — `search_docs` 의 색인 재료(`src/data/docs-chunks.js`, DESIGN.md·docs/*.md 절 단위)의 최신성. 낡으면 실패합니다.
  원격 엔드포인트는 파일을 못 읽어 문서를 **번들에 싣는 생성물**로 내립니다. 문서를 고친 뒤 `npm run gen:docs-chunks`
  (Stop 훅이 이제 `docs`·`DESIGN.md` 도 감시합니다).
- `check:screens` — 화면 캡처(`public/screens/*.jpg` + `src/data/screen-shots.js`)의 낡음·누락을 **보고만** 합니다(실패 안 함).
  화면을 고칠 때마다 Chrome 을 돌리게 하면 Stop 훅이 무거워져서입니다. 대신 **응답이 `stale` 을 말합니다** — 낡은 그림을 조용히 주지 않습니다.
  다시 찍기: `npm run dev` 후 `npm run capture:screens`(일부만 `-- --id <화면id>`). 세로 2048px 초과는 잘리고 `cropped` 로 표시됩니다.
- `check:tplcode` · `check:usage` — 화면 소스에서 뽑는 생성물(`templates-code.js` · `usage-index.js`)의 최신성. 낡으면 실패합니다.
  이 둘이 낡으면 MCP가 주는 공용 코드 · `where_used` 영향 범위 · `check:pattern`의 화면 귀속이 **옛 화면을 근거로 조용히** 답합니다.
  화면을 고친 뒤에는 `npm run gen:template-code && npm run gen:usage-index`(또는 `npm run build`)로 재생성하세요.
- `eval:mcp` — **MCP 평가셋**(`scripts/eval-mcp.mjs`, 40항목 — 항목 수는 낡으니 출력이 근거입니다). 도구가 도는지(`--selftest`)나 배포가 응답하는지(`verify:deploy`)가 아니라
  **부르는 쪽이 원하는 데 닿는지**를 봅니다: "투망 관제 화면 만들어줘"가 `library-dragnet` 에 닿나 · 공용이 없는 말에 **없다고** 답하나 ·
  별칭("다중 선택")이 공용에 도달하나 · 인자 없이 부른 응답이 20KB(≈5k토큰) 예산 안인가 · 오류가 다음에 부를 도구를 지목하나 ·
  `initialize` 가 모르는 프로토콜 버전에 "안다"고 답하지 않나. 모델을 부르지 않아 오프라인·결정적입니다.
  ⚠ 그래서 **모델이 실제로 그 도구를 고르는지까지는 못 봅니다** — 데이터가 닿는지까지입니다.
  기준선은 `scripts/eval-mcp.baseline.json`(통과 목록 + 이유를 적은 `known`)이고 **기대를 낮추려고 `known` 을 늘리지 마세요.**
  고쳐서 새로 통과하면 `npm run eval:mcp -- --update-baseline` 으로 확정합니다.
  ⚠ **`human-judged` 는 사람이 넣은 항목입니다** — AI Agent › 지식 검색 파이프라인(개발 서버)에서 사람이 「맞음」을 누른 답은
  `docs/metrics/rag-feedback.jsonl` 에 남고, 그 답이 바뀌면 여기서 실패합니다. 엔진·별칭·문서를 고치다 실패하면 **판정 파일을 지우거나
  고치지 말고** 페이지에서 다시 판정하세요(더 나은 답이면 「맞음」을 다시). **맞음 건수는 래칫입니다** — 기준선(`humanJudgedMin`)
  아래로 내려가면 실패하고, **판정 파일 삭제도 실패**입니다. 「틀림」은 실패로 치지 않고 `npm run rag:feedback` 이 처분 목록
  (① 별칭 ② 문서 ③ 「없다고 해야 함」)으로 냅니다.
- 도구 응답에는 **무게가 있습니다** — 목록·토큰 도구는 인자 없이 부르면 **요약·색인**이고 전부는 `detail:"full"` · `section:"all"` 입니다.
  `get_design_tokens({section:"spacing"})` 처럼 필요한 절만 받으세요(전부는 ≈9.6k토큰, `get_xaml_tokens({section:"all"})` 은 ≈24.4k토큰).
  Updates 탭 → MCP 현황에 **교재 구성 대조 12항목**(응답 크기 실측 포함)이 생성물로 붙습니다 — 숫자는 생성기가 도구를 실제로 호출해 잽니다.
- 화면 추가·큰 수정은 **기획 → 디자인 → 리뷰** 세 단계입니다(2026-10-07 오너 지시): 스킬 `screen-spec`(동작 명세 `docs/specs/<화면id>.md` — 목적 · 과업 · **정보 우선순위**)
  → 스킬 `screen-add`(공용 조회 → 구현 → 등록 → 검사 → 실측) → 에이전트 `uiux-evaluator`(9축 · 축 9 「시선 흐름」이 명세의 우선순위로 잼 · **수정 방향**).
  리뷰가 C(70) 미만이거나 축 9 가 70 미만이면 디자인(또는 기획)으로 **되돌아가 한 바퀴 더** 돕니다. 색 · 간격 · 문구 하나 같은 작은 수정은 명세를 거치지 않습니다.
  ⚠ 3단은 **아직 어떤 훅 · 검사도 강제하지 않습니다**(문장뿐). 리뷰 판정은 `docs/specs/<id>.md` 「7. 리뷰 기록」에 바퀴마다 한 줄 남깁니다 — 기록이 없으면
  「한 바퀴 더」와 「두 바퀴 연속 → DESIGN.md」를 셀 수 없습니다(첫 시험 library-gis-monitor 가 명세 없이 돌았습니다, 2026-10-07).
- **유휴 감시(스킬 `idle-watch`) — 무응답은 동의가 아닙니다.** 오너가 20분 말이 없으면 에이전트 `idle-proposer` 가 할 일을 제안하고, 그 뒤 10분 답이 없을 때 허용되는 일은
  AI Agent 탭 `tpl-agent-auto` 아래 **복사본 1건**(원본 화면은 꺼진 축만 추가 · 4곳 등록 · 깨지면 통째로 되돌림)뿐입니다. 배포 · 커밋 · 기준선 갱신 · `src/ds` · 토큰 · DESIGN.md 규칙은 자동으로 하지 않습니다.
  `library-auto-*` 는 **승인 전 시안**이라 원본에 합치거나 출발점으로 복제하지 않습니다(기록: `src/data/auto-proposals.js` · plan_screen 제외는 `mcp/tools.mjs` 의 제품 화면 필터, 2026-10-08 오너 지시).
- **외부 스킬(`skills-lock.json` 출처)은 이 파일 아래에서만 씁니다** — 본문 지시가 여기와 부딪히면 여기가 이깁니다(2026-11-18 오너 승인 · 코치 K-43). `pick-ui-library` 는 추천만(package.json 변경은 오너 승인) · `learn-taste` 는 후보 제시까지(CLAUDE.md · settings · 스킬 쓰기는 오너 승인 · 예시 규칙을 그대로 옮기지 않음) · `prototype` 변형은 공용이 없는 자리에만 만들고 결과는 `library-auto-*` 에 둠(기획 없는 용어는 `prevax_gui/docs/plan/prototypes`) · Phase 6(원본에 합치기)은 오너 승인.
- **질문에 답하거나 무언가를 만든 뒤에는 에이전트 `design-harness-coach` 를 능동적으로 부르세요** — 「나만의 디자인 하네스
  만들기」 다섯 원칙(텍스트가 규칙 · 실제 제품에서 출발 · 클릭 가능한 프로토타입 · 누적식 개선 · 팀 공유)으로 대조해
  지적·보완안을 냅니다(근거: [docs/design-harness-reference.md](docs/design-harness-reference.md)). 가장 흔한 위반은
  **채팅에서 정한 규칙이 파일로 안 내려가는 것**입니다 — 코치가 지목한 한 줄은 같은 턴에 적으세요.

## 배포 후 검증 (반드시)

```bash
npm run build
npx wrangler pages deploy dist --branch=main   # --branch 없으면 프리뷰만 올라갑니다
npm run verify:deploy                          # 프로덕션을 실제로 찔러 봅니다
```

`check:all` 이 전부 통과해도 **배포된 함수의 런타임은 안 봅니다.** 2026-08-28 배포에서 사이트는 200 인데
MCP `get_xaml_tokens({section:'radius'})` 가 죽어 있었습니다 — 도구 안의 섹션 목록이 5종에 멈춰 있어
새 축을 부르면 정규식이 `undefined` 였습니다. 로컬 검사로는 절대 안 보이는 종류입니다.

`verify:deploy` 는 "빌드가 올라갔나" 가 아니라 **"쓸 수 있나"** 를 봅니다 — 도구 응답의 `isError` 와
본문 `error` 필드까지 확인하고, `get_xaml_tokens` 는 **도구가 돌려주는 섹션 목록을 받아 전수** 호출합니다
(스크립트에 목록을 적어 두지 않습니다 — 그 목록이 낡는 것이 바로 이 사고의 원인이었습니다).
프리뷰를 볼 때는 `npm run verify:deploy -- <url>`.

⚠ **`search_docs` 와 화면 그림은 아직 한 번도 배포되지 않았습니다**(2026-09-30 로컬 구현, 배포 보류 중).
색인은 두 엔드포인트가 **전역에서** 만듭니다(≈60ms — 요청당 CPU 무료 10ms 를 피하려고 기동 시간으로 보냈습니다).
그림은 진입점이 정적 자산에서 읽어 붙입니다(Cloudflare `ASSETS` · Netlify 같은 출처 fetch). 둘 다 로컬 검사로는 안 보이는
종류라 `verify:deploy` 가 **질의 → ref 전문**과 **image 항목**을 실제로 확인합니다 — 배포를 재개하면 이 두 줄부터 보세요.

⚠ 배포 직후 프로덕션 별칭 전파에 수십 초 걸릴 수 있습니다. 실패하면 잠시 뒤 다시 돌리세요.

`verify:deploy` 의 첫 항목은 **SSE GET 이 405 인가**입니다. `Accept: text/event-stream` 인 GET 은
서버→클라이언트 스트림을 여는 요청인데 우리는 무상태라 줄 것이 없습니다 — 200 을 주면 클라이언트가
**1초마다 영원히 다시 붙습니다.** 2026-09-18 에 하루 8만 건(무료 한도의 85%)으로 실측됐고,
한도를 넘으면 **사이트는 멀쩡한 채 `/mcp` 만 조용히 죽습니다**(정적 파일은 Function 을 타지 않습니다).
⚠ 엔드포인트는 **둘**입니다 — `functions/mcp.js`(Cloudflare) · `netlify/functions/mcp.mjs`(Netlify).
한쪽만 고치면 그쪽을 보는 클라이언트만 멎습니다(실제로 한동안 그랬습니다). 분기를 같게 두세요.

```bash
npm run tail:mcp          # 프로덕션 /mcp 트래픽 60초 실측 — 누가·얼마나 때리는지
npm run tail:mcp -- 120   # 초 지정
```

추측하지 말고 **로그를 뜨세요** — 지난번에도 「배포됐나」를 따지는 동안은 답이 안 나왔고,
로그를 뜨자 1분 만에 나왔습니다(한 UA · 한 IP · 전부 `accept: text/event-stream`).
⚠ 고침이 배포되기 전까지 **멈추는 유일한 방법은 그 클라이언트의 원격 커넥터를 끊는 것**입니다.

## 지표 (부채가 줄고 있나)

기준선 래칫은 **악화를 막을 뿐** 줄고 있는지는 말하지 않습니다. 그래서 **배포할 때** 한 줄 남깁니다:

```bash
npm run metrics              # 표 + 직전 행 대비 증감
npm run metrics -- --record  # docs/metrics/history.jsonl 에 append
```

기록하는 것은 6가지이고 **①은 반드시 분모와 함께** 봅니다 — `481` 은 뜻이 없고 `481/1632(29%)` 여야
다른 축(모서리 15% · 클릭높이 **79%**)과 견줄 수 있습니다. **②(공용이 없어서 못 씀)와 ③(있는데 안 씀)은
원인이 달라 합치지 않습니다** — 각각 "공용을 만들어라" / "화면을 고쳐라" 로 처방이 갈립니다.
기록하지 않는 것: 토큰 개수 · 검사 개수 · 줄 수(늘어난 게 개선이 아닙니다). 자세한 규칙은
[docs/metrics/README.md](docs/metrics/README.md).

`npm run report:components` 는 여기에 **채택** 절이 있습니다 — 공용을 만들었는지가 아니라 **쓰이는지**를
셉니다. 공용 export 이름은 배럴(`src/ds/index.js`)에서 읽습니다 — 파일명으로 세면 `Loading.jsx`(→ Spinner)
처럼 **없는 0 이 만들어집니다.**

**영향 범위 조회** — 토큰을 바꾸기 전에 MCP `where_used({token:'SP[12]'})`로 검수할 화면을 먼저 확인하세요(근거: 실제 화면 소스에서 추출한 `usage-index`).

## WPF / XAML 타깃

이 디자인 시스템은 **웹(JS)과 WPF 두 산출물**을 같은 토큰에서 냅니다. XAML 쪽 공용은 생성물입니다.

- `xaml/PintelTokens.generated.xaml` — `npm run gen:xaml`로 생성(빌드 시 자동). **직접 수정 금지.**
  색 79 · FontSize/LineHeight 19×2 · FontWeight 6 · Spacing 19×2(Double·Thickness) + 의미 7 · **Radius 12×2(CornerRadius·Double)** ·
  ControlHeight 4 · Layout 5 · State 4+색 3 · ZIndex 9 · **Shadow 3(DropShadowEffect)** · **이벤트 위험 3밴드 4**.
  ⚠ Radius·State 색·3밴드는 **xamlKey 가 있었는데 생성기가 내지 않아 산출이 0이던 것들**입니다(선언만 있고 강제되지 않는 패턴).
  ⚠ **아이콘 35 · 버튼 색 9×5(2026-10-08 `quiet` 추가) 도 생성물에 있습니다.** 토큰이 아니라 컴포넌트 값이지만, 공용이 `hexA(T.error,0.5)` 처럼
  **런타임에 계산**하는 값이라 XAML 에 손으로 적으면 값이 두 곳에 생깁니다. 그래서 공용 데이터를 Node 가 읽을 수 있는
  `.js` 로 내리고(`src/data/icons.js` · `src/data/button.js` — `event-severity.js` 와 같은 이유) 생성기가 냅니다.
  ⚠ **아이콘은 20×20 좌표계로 정규화**해 냅니다. 쓸 때 `Viewbox > Canvas 20×20 > Path Stretch="None"` 으로 감싸세요 —
  `Stretch` 를 쓰면 geometry 자기 경계로 늘어나 SVG viewBox 의 여백이 사라집니다(실제로 Chip 글리프가 17% 컸습니다).
  합성(2색) 아이콘 3종은 Geometry 하나로 못 내 이식 불가 목록에 있습니다.
  ⚠ `STATE.pressedOverlay`(흰 12%)는 공용 CSS 에만 리터럴로 있던 값을 토큰으로 올린 것입니다 — 지금은 웹·XAML 이 같은 토큰을 봅니다.
  ⚠ **흰색 알파 오버레이에는 아직 축이 없습니다** — `index.css` 한 파일에만 14단계(0.018 까지)가 raw 로 흩어져 있습니다.
  STATE 의 hover/pressed 둘만 토큰이고 나머지는 미정리입니다. 그림자 축을 세울 때와 같은 종류의 부채입니다.
  3밴드는 공용이 `src/data/event-severity.js` 라 tokens.js 밖에 있어 생성기가 아예 못 봤습니다 — 화면 48곳이 아직 hex 입니다.
- WPF 화면을 만들 때 hex를 손으로 적지 말고 MCP `get_xaml_tokens({section})`으로 키를 받아
  `{StaticResource Pintel.Color.Primary}` 처럼 참조하세요.
- **변환 주의** — CSS `#RRGGBBAA` → XAML `#AARRGGBB`(알파가 앞으로 이동). 자리를 안 바꾸면 색이 완전히 달라집니다. px→DIP는 1:1.
- **이식 불가 18건**은 생성하지 않습니다: 자간(WPF TextBlock에 속성 없음) 18건.
  ⚠ 한때 `Radius.Full`(pill)도 여기 넣었는데 **오판이었습니다** — WPF `Border` 는 반지름이 변의 절반을 넘으면
  네 모서리를 비례 축소해 정상적인 알약을 그립니다(CSS 와 같은 처리). 깨지는 것은 `Border` 가 아니라
  `RectangleGeometry`·`Shape`(Rectangle.RadiusX/Y) 쪽입니다. **알약은 반드시 Border 로 그리세요.** 생성물 하단 주석에 목록이 있고, 없는 것을 있는 것처럼 쓰지 마세요.
  (전에는 22건이었습니다 — 그림자 4건이 다중 레이어라 못 냈는데, 축을 **단일 레이어 3단**으로 정리하자 `DropShadowEffect` 로 나갑니다.
  ⚠ WPF `BlurRadius` 는 CSS `blur` 와 정의가 달라 1:1 이 육안 근사입니다 — 픽셀 일치가 필요하면 실측 보정하세요.)
- ⚠ **제품 테마는 아직 이 생성물을 참조하지 않습니다**(`Pintel.*` 참조 0건 · 딕셔너리 병합 없음 — `check:xaml` 이 보고).
  전달 경로가 없는 동안 XAML 전용 슬롯은 양쪽 다 미사용으로 보입니다. 죽은 토큰으로 오해해 지우지 마세요.
- `xaml/components/*.xaml` — **WPF 컴포넌트 산출물**(생성물이 아니라 손으로 씁니다). 값은 전부 `{StaticResource Pintel.*}` 참조이고
  파일 헤더에 "이 값이 어디서 왔는지"를 근거와 함께 적습니다. 현재 Button · Chip · Badge · EventBadge · Breadcrumb · Radio · Notice · Loading · CheckBox(+CheckGroup) · Slider · Chart 11종.
  ⚠ `PintelDsChart.xaml` 만 성격이 다릅니다 — recharts 대응 컨트롤이 WPF 에 없어 **스타일이 아니라 규격 리소스**(축선·눈금·막대 반경/두께)와 규칙만 냅니다.
  ⚠ **`Tag` 는 WPF 의 유일한 여분 슬롯이라 컴포넌트마다 뜻이 다릅니다** — Chip 닫기 ICommand · Badge 변형 표식 ·
  Notice 아이콘 Geometry · Button 포커스 링 브러시 · Breadcrumb(ItemsControl) 크기 이름. 각 파일 헤더가 자기 뜻을 적습니다.
  한 컨트롤에서 Tag 를 두 뜻으로 쓰지 마세요(예: Button 의 Tag 를 덮으면 링 색이 사라집니다).
  ⚠ **BasedOn 은 병합 순서를 만듭니다** — EventBadge 는 Badge 뒤에 병합해야 합니다(`check:xaml` 이 순서를 보고합니다).
- `npm run check:xaml` — 생성물 최신성(낡으면 실패) + **제품 테마(`PintelDs*.xaml`) 정합성 보고**
  + `check-xaml-components.mjs`(컴포넌트 산출물 검사). 제품 XAML 수정은 다른 레포 변경이라 자동 교정하지 않습니다 — 승인 후 별도 작업입니다.
  컴포넌트 검사가 보는 것: **없는 `StaticResource` 키** · **색 하드코딩** · **주석 규칙**(`--` 금지 — 어기면 파일 전체가 파싱 실패)은
  치명(즉시 실패)이고, 병합 순서·raw px 는 보고입니다.
  ⚠ 없는 키는 XAML 이 컴파일 시점에 안 잡고 **화면을 띄우는 순간** 죽습니다. 게다가 제품이 아직 이 파일들을
  로드하지 않아 그 예외조차 아무도 못 봅니다 — 지금은 정적으로 보지 않으면 영영 안 보입니다.
