# 상호작용 상태 — 당근 Seed Design 대조 (판단 근거)

출처: <https://seed-design.io/foundations/state> (2026-08 확인)

우리 공용은 `src/data/tokens.js` 의 `STATE` 이고 `npm run check:state` 가 강제합니다.

## 1. Seed 가 주는 것 — 개념틀만

Seed 는 상태를 **넷**으로 봅니다:

| 분류 | 상태 | 뜻 |
|---|---|---|
| 상호작용 상태 | **Enabled** | "요소에 아무런 상호작용을 하지 않았을 때의 기본 상태" |
| | **Pressed** | "터치, 펜 등의 방식으로 요소를 누르고 있는 상호작용 상태" |
| 옵션 상태 | **Selected** | 선택·활성화됨. 다른 상호작용 상태와 **겹쳐** 쓰임 |
| | **Disabled** | "상호작용을 받지 않고 있으나, 다른 조건에 따라 상호작용이 가능할 수 있음" |

**Seed 는 수치를 주지 않습니다** — 오버레이 불투명도·포커스 링 규격·토큰 이름이 전부 없습니다.
그리고 **hover 가 없습니다**: Seed 는 모바일 우선(터치)입니다.

## 2. 우리가 정한 것 — 값은 실측

우리는 **마우스 기반 데스크톱 관제**라 hover 를 더했고, 수치는 베끼지 않고 **우리 공용에서 뽑았습니다.**

| 토큰 | 값 | 출처 |
|---|---|---|
| `hoverOverlay` | `rgba(255,255,255,0.06)` | `.pds-select-item:hover` (공용 CSS) |
| `pressedShift` | `0.5px` | `.pds-btn:active { transform: translateY(0.5px) }` |
| `selectedTint` | `rgba(0,102,255,0.22)` | 공용 DataTable |
| `disabledOpacity` | `0.5` | `.pds-btn:disabled` |
| `focusWidth` | `3px` | 6곳이 이미 3px 로 일관 |
| `focusColor` | `rgba(51,133,255,0.5)` | = `T.primaryStrong` 50% |

⚠ 축 밖 둘(오너 확인 전): 공용 Checkbox hover = 글리프 둘레 고리 `hoverOverlay` 4px(Radio 와 같음) **+ 글리프 brightness 1.4**(2026-11-05 — 고리만으로는 hover 빛 쓸림이 깔린 행(NVR 설정) 위에서 묻힘) **+ 빈 상자 테 `line.normalNormal → label.alternative`(불투명) · 두께 1.2 → 1.6**(2026-11-09 오너 — 1차 `normalStrong` 은 「조금 더 눈에 띄게」로 2차에 올림 · 선 축에 그 위 칸이 없어 글자 축을 빌림 「체크박스에 마우스가 호버 됐을 때 저런 식으로 선에 인터랙션도 넣어 줘」). Radio 는 고리만이라 짝 컨트롤의 hover 가 갈렸습니다(같이 올릴지 확인). 선이 생겼으니 brightness 를 뺄지도 확인. XAML(PintelDsCheckBox)에는 테 선 올림만 있습니다(IsMouseOver → BorderBrush Label.Alternative · BorderThickness 1.6 · 고리 · 밝기는 없음 — 그래서 XAML 쪽 테는 웹(밝기 1.4 로 거의 흰색)보다 한 단 어둡습니다).
⚠ 축 밖(오너 확인 전 · 2026-11-10): 공용 Switch look glass 의 눌림 = 손잡이 scale 1.45 + 흰 14% 비침 + 흰 75% 테(index.css `.pds-switch-lens`) — `pressedShift` · `pressedOverlay` 에 이은 **세 번째 눌림 표현**. 14% 는 `pressedOverlay` 12% 와 뜻이 다릅니다(덧칠이 아니라 렌즈 속 비침 — 트랙 색이 보여야 해서 12% 와 견주지 않고 눈으로 정한 에이전트 값). 키보드(Space · Enter)는 span 이라 :active 가 걸리지 않아 렌즈 없이 미끄러짐만입니다(미확인 — 애플도 키보드 렌즈는 근거 없음). NVR UI PTZ 프리셋 줄 · design-guide-compliance 2절.
⚠ 축 밖(오너 확인 전 · 2026-11-18): 공용 Checkbox look glass — hover 는 빈 원 테가 밝아짐(네모 판과 같은 `--pds-check-line-hover`) · 포커스 링 · 눌림 `pressedOverlay` 4px 가 원을 따라감(index.css `.pds-check--glass`). 짝 Radio 는 원래 원이라 모양이 겹칩니다 — 고른 원(파랑 + 흰 체크)과 Radio 고른 원(파랑 점)이 한 판에 같이 나오면 구분은 안쪽 기호뿐(미실측). XAML 없음. GIS 눕혀 보기 고르기 판 · compliance 2절.
⚠ 축 밖(2026-11-10 확인 · 코치): **disabled 표현이 셋** — STATE.disabledOpacity 0.5(Button · Switch · Segmented · SearchField · Framed · Checkmark · DateField) · Checkbox 0.4 리터럴(Checkbox.jsx) · Select 색 바꿈(바탕 elevatedNormal + 글자 label.disable). NVR 로그 날짜 줄에서 첫째(날짜 칸)와 셋째(시 · 분 · 초)가 나란히 보입니다 — 어느 쪽으로 맞출지 결정 대기. subtle 위에서는 차이가 더 큽니다 — Select 는 꺼지면 variant 와 상관없이 불투명 elevatedNormal 이라 옅은 칸 → 불투명 칸, 날짜 칸은 subtle 50%(끔 상태 모양은 미실측 · 2026-11-10 CDP 는 aria 만).
| `focusAlpha` | `0.5` | variant 를 가진 공용이 **자기 색**으로 링을 만들 때의 투명도 |

**pressed 를 색이 아니라 위치로 표현하는 이유**: 색까지 바꾸면 hover 와 구분이 안 되고 버튼이 두 번 깜빡입니다.

**focus-visible 은 키보드로 도달했을 때만** 뜹니다 — 마우스 클릭에는 링이 없습니다(`.pds-btn:focus-visible`).

## 3. 정리 전 상태 — 무엇이 흩어져 있었나

- **포커스 링 색 산출식 3가지**: `` `${T.primaryStrong}80` `` 5곳 · `hexA(..., 0.5)` 2곳 ·
  **Radio 는 `rgba(51,133,255,0.5)` 하드코딩** — primary 를 바꿔도 안 따라왔습니다. 두께는 6곳 모두 3px 로 일관.
- **선택 틴트 4가지**: 같은 뜻인데 `0.15 · 0.16 · 0.18 · 0.22`. 공용 DataTable 값(0.22)을 토큰으로 세웠습니다.
- **전역 CSS 의 상태 수치가 리터럴**: `3px` 6곳 · `0.5` · `0.06`. 이제 `tokens.generated.css` 의
  `--pintel-focus-width` 등을 참조합니다(CSS 변수는 `gen:cssvars` 가 `STATE` 에서 냅니다).

## 4. 남은 갭 — `check:state` 가 세는 것

자체 클릭 요소를 가진 공용 **13종** 기준(`CheckGroup`·`Notice` 는 다른 공용에 위임하므로 대상 아님):

### ❗❗ 키보드로 도달 불가 3종 — 포커스 링이 없는 게 아니라 **Tab 으로 갈 수 없습니다**
`Checkbox` · `ContextMenu` · `DataTable`

`<span onClick>` 에 `tabIndex` 가 없으면 키보드 사용자는 그 컨트롤에 **도달 자체가 안 됩니다.**
특히 **`Checkbox` 는 ARIA 가 하나도 없습니다** — `role="checkbox"` 도 `aria-checked` 도 없어
보조기술이 체크박스인 줄 모릅니다. 브라우저에서 `[role=checkbox], [aria-checked]` 를 세어 봤을 때
**0개**로 확인했습니다(정적 분석과 실측 일치). 11개 화면이 이 컴포넌트를 씁니다.

공용 `Badge` 가 올바른 예입니다 — `role="button"` + `tabIndex` + Enter/Space 처리를 함께 둡니다.

### ❗ focus-visible 없음 5종 (래칫 대상, 기준선 5)
위 3종 + `FilterButton` · `NumberField`

### · 보고만 (래칫 아님)
hover 없음 7종 · pressed 없음 11종. Seed 가 Pressed 를 상호작용 상태의 핵심으로 꼽지만
우리는 `Button`·`Radio` 2종뿐입니다.

## 5. 왜 focus-visible 만 실패 조건인가

hover 가 없으면 "누를 수 있어 보이지 않는" 문제이고, focus-visible 이 없으면
**키보드 사용자가 지금 어디 있는지 볼 방법이 없습니다.** 정도가 다릅니다.
hover·pressed 는 같이 세지만 보고만 하고, 기준선은 focus-visible 로만 잠급니다.

## 6. 정리 결과 (2026-08-24)

`check:state` 기준선 **5 → 0**. 키보드로 도달 불가였던 3종도 **0종**입니다.

| 공용 | 무엇을 붙였나 | 브라우저 실측 |
|---|---|---|
| `Checkbox` | `role="checkbox"` · `aria-checked` · `tabIndex` · Space/Enter · `pds-check` 링 | 포커스 도달 ✓ · Space `preventDefault` ✓ · `aria-checked` **false → true** ✓ |
| `DataTable` | `role="grid"` · 행 `aria-selected` · **roving tabindex** · ArrowUp/Down·Home/End·Enter/Space · inset 링 | 표당 `tabIndex=0` **정확히 1행** ✓ · ArrowDown 이 선택과 포커스를 **함께** 0→1 로 옮김 ✓ |
| `ContextMenu` | `role="menu"` · 항목 `role="menuitem"` · **열릴 때 첫 항목 포커스** · 방향키 순환 · Escape · `pds-menuitem` 링·hover | — (화면 사용 0곳이라 렌더 경로 없음) |
| `NumberField` | `role="spinbutton"` · `aria-value*` · **ArrowUp/Down·PageUp/Down 증감** · 링 | ArrowUp 으로 **100 → 101** ✓ (`aria-valuenow` 동기) |
| `FilterButton` | 공용 링(브라우저 기본 링 → 3px primaryStrong 50%) | — |

### 설계 판단 기록

- **roving tabindex** — 모든 행에 `tabIndex=0` 을 주면 47행 표에서 Tab 을 47번 눌러야 표를 지나갑니다.
  선택된 행(없으면 첫 행) 하나만 Tab 순서에 두고 나머지는 방향키로 갑니다.
- **선택이 포커스를 따라갑니다** — 이 표들은 고른 행이 아래 상세를 바꾸므로 마우스로 누른 것과 같은 결과여야 합니다.
- **메뉴 항목은 `tabIndex={-1}`** — 메뉴 안에서 Tab 을 돌리면 메뉴 밖으로 나가 버립니다. 방향키로 순환합니다.
- **NumberField 를 `type="number"` 로 바꾸지 않은 이유** — 브라우저 기본 스피너가 우리 +/- 와 겹쳐 두 벌이 됩니다.
  대신 `type="text"` 에 ArrowUp/Down 을 직접 붙였고, +/- 는 `tabIndex={-1}`(입력이 그 기능을 대신합니다).
- **ContextMenu 의 `zIndex: 40` · `borderRadius: 8`** 숫자 리터럴을 `Z.dropdown`·`R[8]` 로 바꿨습니다 —
  숫자 리터럴은 `check:refs`·`check:radius` 가 잡지 못해 공용 안에서 조용히 축을 벗어나 있었습니다.
- **호버 확대(scale)는 공용 상태가 아닙니다.** 지도 위에 서 있는 개체(핀)에만 1.18 을 쓰고 땅에 닿은 아래 가운데를 축으로 키웁니다. 공용 Button · 행 · 칩의 hover 는 STATE 오버레이입니다. 인라인 transform 이 걸린 형제(이름표)를 함께 움직일 때는 transform 을 덮지 말고 개별 속성 translate 를 씁니다(2026-10-19 · gis-beacon · 눕혀 보기 시안).

### 검사의 한계 (기록)

`check:state` 는 **파일 단위**입니다. `NumberField` 는 `<input>` 이 있어 "키보드 O" 로 나왔지만
실제로는 옆의 `+`/`-` 가 `role="button"` 인데 `tabIndex` 가 없어 도달 불가였고, 입력에도 화살표 처리가
없어 **키보드로 값을 바꿀 방법이 아예 없었습니다.** 파일 안 여러 컨트롤을 따로 보지 못하는 것이
이 검사의 현재 한계입니다 — 숫자가 0 이어도 컴포넌트 안을 한 번은 눈으로 봐야 합니다.

## 7. 남은 것

- **hover 없음 6종** · **pressed 없음 11종** (보고만, 래칫 아님).
  Seed 가 Pressed 를 상호작용 상태의 핵심으로 꼽지만 우리는 `Button`·`Radio` 2종뿐입니다.
- **라벨 없는 읽기 전용 Checkbox 4곳** — `onChange` 없는 상태 표시용이라 Tab 대상은 아니지만
  스크린리더가 "checkbox, checked" 로만 읽습니다. 이름을 지어내지 않으려고 두었습니다.
- **`library-settings` 는 공용 Checkbox 를 쓰지 않습니다**(인라인 재구현) — 이번 수정이 닿지 않는 화면입니다.
