---
name: pintel-design
description: PINTEL 디자인 시스템(PREVAX 4 관제) 통합 가이드. 공용 컴포넌트·토큰·화면 예시를 MCP에서 찾고, 기획 용어를 사전으로 맞추고, 화면·컴포넌트를 만들 때 지켜야 하는 축과 검사를 안내한다. "이 화면 만들어줘", "이 컴포넌트 어떻게 써?", "토큰 뭐 써야 해?", "잘 쓰고 있나?" 같은 요청이면 이 스킬을 쓴다.
user-invocable: true
argument-hint: "[질문 또는 화면·컴포넌트 이름]"
---

# PINTEL Design System

MCP 서버와 레포의 문서를 **단일 원천**으로 씁니다. 이 스킬에는 토큰 값이나 컴포넌트 목록을 **복사하지 않습니다** —
복사본은 원본보다 먼저 낡습니다. 여기 있는 것은 **어디서 찾을지와 무엇을 지킬지**뿐입니다.

## 1. 요청을 먼저 분류

| 분류 | 예 | 먼저 할 일 |
|---|---|---|
| 기획 용어가 섞임 | "투망", "자리 비움", "대리 진입", "3단 우선", "동적 칼럼", "검지" | `lookup_term` |
| 화면 만들기·고치기 | "○○ 화면 추가", "이 화면 이렇게 바꿔" | `plan_screen` → 스킬 `screen-add` |
| 컴포넌트 쓰기 | "버튼 어떻게 써?", "체크박스 라벨 크기" | `get_component(id)` |
| 토큰 값 | "이 여백 뭐 써?", "이 색 토큰 있나?" | `get_design_tokens({section})` |
| 영향 범위 | "이 토큰 바꾸면 어디가 바뀌나?" | `where_used` |
| 상태 진단 | "잘 쓰고 있나?", "뭐 고쳐야 하나?" | `npm run check:all` + `npm run metrics` |

**기획 용어를 추측해서 화면을 만들지 마세요.** 사전 단일 출처는 `src/data/plan-terms.js`(`PLAN_TERMS`)이고
사이트 Get Started → 기획 용어 사전에 같은 내용이 있습니다. `maps`가 빈 용어는 **공용 화면이 없다는 뜻**이므로
비슷한 화면으로 대체하지 말고 없다고 알리세요. 사전에 없는 말은 기획서 정의를 확인해 사전에 추가합니다.

## 2. MCP 도구 — 값을 기억으로 조합하지 않습니다

| 도구 | 쓸 때 |
|---|---|
| `lookup_term` | 기획서 자연어 → 공용 id |
| `plan_screen` | 화면 목적 → 출발점 화면(`startFrom`) + 필요한 컴포넌트 |
| `search_components` / `list_components` | 역할만 알 때 후보 찾기(한글 별칭 지원) |
| `get_component(id)` | 공용 JSX + `derivedProps`(실제 API) + `whenToUse` / `combineRule` |
| `get_design_tokens({section})` | 색·타이포·간격·모서리·클릭높이·상태·레이어·그림자·모션. 인자 없이 부르면 **색인**이고 필요한 절만 받습니다(전부는 `section:"all"`) |
| `get_xaml_tokens({section})` | WPF 쪽 키(`{StaticResource Pintel.*}`) |
| `where_used({token})` | 토큰을 바꾸기 전에 검수할 화면 |
| `check_contrast` | 색 조합의 WCAG AA 통과 여부 |
| `list_templates` | 관제 화면 예시 목록 |

배포된 엔드포인트: `https://pintel-design-system.pages.dev/mcp`
문서 인덱스: `https://pintel-design-system.pages.dev/llms.txt` · 전문 `llms-full.txt`

**공용 코드를 상상해서 쓰지 마세요.** `get_component` 가 실제 소스에서 생성된 코드를 줍니다.
문서(`COMPONENT_DOCS`)에 있어도 `src/ds` 에 파일이 없으면 **공용이 아닙니다** — 보고 옮겨 적지 말고 신설 절차를 밟으세요.

## 3. 지켜야 하는 축 — 값을 직접 적지 않습니다

값은 `get_design_tokens` 에서 받고, 여기서는 **어느 축이 있고 무엇이 축 밖인지**만 말합니다.

| 축 | 토큰 | 축 밖이면 |
|---|---|---|
| 색 | `T` · `SEM` · `N` · `ACCENT` | `check:tokens --strict` 즉시 실패(위반 0 유지) |
| 타이포 | `TYPE` · `W` | `check:typo` |
| 간격 | `SP[n]` · `SPACE.*` | `check:spacing` 래칫 |
| 모서리 | `R[n]` · `R.full` | `check:radius` 래칫 |
| 클릭 높이 | `CH` (공용 `Button` 의 size 축) | `check:height` 래칫 |
| 상태 | `STATE` | `check:state` 래칫 |
| 레이어 | `Z` | `check:refs` (순서·중복) |
| 그림자 | `SEM.shadow.*` | `check:shadow` 래칫 |
| 아이콘 | `<Icon name size>` | `check:icon` (없는 이름은 **즉시 실패**) |
| 모션 | `MO` · `MO_MS` | `check:motion` |

### 자주 어기는 것만

- **확인/취소는 확인이 왼쪽**(확인 default · 취소 outline), 확정하는 블록 **바로 아래**.
- 크기는 역할을 따릅니다 — 경로·제목·설명 `TYPE.label1`(14) / 표·조작 라벨 `TYPE.caption1`(12).
  공용이 크기를 못 박고 있으면 호출부에서 덮지 말고 **축을 넓히세요**(예: `Checkbox labelSize='sm'`).
- 위계는 `↳` 화살표가 아니라 공용 `Breadcrumb` 로 표시합니다.
- 카드 안에서 표에 `flex:1` 을 주지 마세요 — 표가 늘어나 아래 블록이 카드 맨 밑으로 밀립니다.
- 버튼 높이는 공용 `Button` 의 size 축만 — raw `<button>` 이나 화면 전용 버튼 CSS 클래스는
  **그 자리에서만 hover·focus-visible 이 사라집니다.**
- 화면 프레임은 `...LAYOUT.frame` 을 펼쳐 씁니다. **열 그리드·브레이크포인트는 일부러 없습니다**
  — 관제 화면은 역할별 고정 폭이고 1920 고정입니다.
- 클릭 영역이 24 미만이면 **글리프를 키우지 말고** `.pds-hit24` 로 클릭 영역만 넓히세요.

## 4. 화면을 만들 때

스킬 `screen-add` 가 순서를 안내합니다(공용 조회 → 스캐폴딩 → 본문 → 검사 → CDP 실측).
등록은 **4곳**에 모두 되어야 합니다 — 하나만 빠져도 화면이 "그럴듯하게" 동작해 눈으로는 못 잡습니다.
직접 써넣지 말고 `npm run new:screen` 이 쓰게 하세요.

## 5. 진단 — read-only 와 수정을 구분합니다

```bash
npm run check:all    # 축 10종 + 등록·생성물 최신성 + 색 대비
npm run lint
npm run metrics      # 부채가 줄고 있나(이탈률·토큰화율·공용 채택률)
npm run verify:screen -- --all   # CDP 실측: 프레임 이탈·잘림·오버플로·호버 함정·미정의 색·알약 여백(좌우)
```

`check:all` 은 **악화를 막을 뿐** 줄고 있는지는 말하지 않습니다. 그래서 배포할 때 `npm run metrics -- --record`.

⚠ **기준선을 올려서 통과시키지 마세요.** 래칫은 줄이는 방향만 허용합니다.
⚠ **스케일에 칸을 늘리면 코드를 한 줄 안 바꿔도 이탈률이 좋아집니다** — 칸을 늘릴 때는
**같은 턴에 치환까지** 하세요. 그래서 검사들이 이탈률과 별도로 **토큰화율**을 냅니다.

## 6. 판단은 사람이 합니다

- **배포는 승인 후에만.** 프로덕션은 반드시 `npx wrangler pages deploy dist --branch=main`
  (`--branch` 없으면 프리뷰만 올라가고 프로덕션 MCP는 낡은 채로 남습니다).
- 채택 여부·안 선택·색 결정처럼 판단이 필요한 것은 스스로 결론내지 말고 근거와 함께 물어보세요.
- 기획서에 정의가 없는 것을 지어내지 마세요. 없으면 "없음"으로 보고합니다.
- **근사 치환을 하지 마세요** — 간격·모서리는 값이 같을 때만 옮기고, 그림자는 blur 가 바뀌면 눈에 보입니다.

## 7. 참고 문서 (레포 안)

| 문서 | 언제 |
|---|---|
| `CLAUDE.md` | 작업 규칙·검사 전문 |
| `DESIGN.md` | 화면 조립 규칙 전문 |
| `docs/prompting-guide.md` | 프롬프트 작성법(사이트에도 노출) |
| `docs/foundation-audit.md` | 축 9개 Seed 대조 감사 + 남은 부채 |
| `docs/*-seed-reference.md` | 축별 Seed 대조 근거(간격·타이포·상태·레이아웃·클릭영역) |
| `docs/motion-shadcn-reference.md` | 모션 — Seed 축 채택 + shadcn 대조 |
| `docs/metrics/README.md` | 무엇을 기록하고 무엇을 기록하지 않는가 |
