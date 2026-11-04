---
name: pintel-shadcn
description: shadcn/ui 구조를 PINTEL 디자인 시스템으로 옮길 때 쓰는 가이드. shadcn 컴포넌트 원본을 레지스트리에서 읽고, Tailwind 클래스·CSS 변수·모션을 우리 토큰(T/TYPE/SP/R/SEM/MO)으로 매핑하며, 옮기면 안 되는 것을 구분한다. "shadcn 이렇게 생긴 걸로 만들어줘", "이 shadcn 컴포넌트 우리 걸로", "shadcn 규격 화면" 요청이면 이 스킬을 쓴다.
user-invocable: true
argument-hint: "[shadcn 컴포넌트 이름 또는 화면]"
---

# shadcn/ui → PINTEL

우리는 shadcn 을 **설치해 쓰지 않습니다.** Tailwind 도, Radix 도, `tw-animate-css` 도 없습니다.
shadcn 은 **구조와 조립 방식의 참고처**이고, 값은 전부 우리 토큰에서 나옵니다.

⚠ 이 스킬은 shadcn 문서를 복사하지 않습니다. 원본은 아래 두 곳입니다.

```text
컴포넌트 소스: https://ui.shadcn.com/r/styles/new-york-v4/{name}.json
애니메이션 정의: https://cdn.jsdelivr.net/npm/tw-animate-css/dist/tw-animate.css
```

⚠ **문서 페이지(`ui.shadcn.com/docs/components/*`)의 본문에는 클래스가 안 실려 있습니다.**
값을 보려면 레지스트리 JSON 을 읽어야 합니다 — 실제로 문서만 긁어서 "없음" 이 나온 적이 있습니다.

## 1. 먼저 정할 것 — 이 작업이 무엇인가

| 목적 | 해야 할 일 |
|---|---|
| **shadcn 구조로 우리 화면 조립** | shadcn 의 계층(Card > Header > Content > Footer 등)만 가져오고 값은 우리 토큰 |
| **shadcn 원본 테마 대조** | `library-dashboard3` 처럼 **대조군**으로 둡니다 — 우리 토큰을 적용하지 않습니다 |
| **shadcn 컴포넌트를 공용으로 승격** | 우리 공용 신설 절차(`src/ds`) — 스킬 `pintel-design` 5장 |

우리 레포의 shadcn 계열 화면(참고용 선례):

| 화면 | 성격 |
|---|---|
| `library-dashboard3` | **shadcn 원본 테마** — 대조군. `DashboardShadcnRaw.jsx` 는 검사에서 제외됩니다 |
| `library-dashboard2` | shadcn 규격을 우리 토큰으로 조립 |
| `library-live-web` | shadcn 규격 |
| `library-event-display-proxy2` · `library-vms-display4` | shadcn 원본 조립 |

⚠ **대조군은 검사 예외입니다.** `DashboardShadcnRaw.jsx` 는 `check:tokens`·`check:radius`·`check:spacing`·
`check:shadow`·`check:icon` 이 모두 건너뜁니다 — 우리 토큰을 안 쓰는 것이 그 화면의 **목적**이기 때문입니다.
새 화면을 이 예외에 추가하지 마세요. 예외를 늘리면 "예외라서 안 보이는 것" 과 "아직 안 고친 것" 이 구분되지 않습니다.

## 2. 매핑 — Tailwind 클래스 → 우리 토큰

값을 기억으로 환산하지 말고 `get_design_tokens` 로 받으세요. 아래는 **어느 축으로 가는지**입니다.

| shadcn / Tailwind | 우리 |
|---|---|
| `bg-background` · `bg-card` · `bg-popover` | `SEM.background.*` |
| `text-foreground` · `text-muted-foreground` | `SEM.label.*` (8단 위계) |
| `border` · `border-input` | `SEM.line.*` |
| `bg-primary` · `text-primary` | `T.primary` / `T.primaryStrong` / `T.primaryHeavy` |
| `bg-destructive` | `T.error` (= `SEM.status.negative`) |
| `rounded-md` · `rounded-lg` | `R[n]` — **환산하지 말고 축에서 고르세요** |
| `p-4` · `gap-2` · `space-y-6` | `SP[n]` / `SPACE.*` |
| `text-sm` · `font-medium` | `TYPE.*` / `W.*` |
| `shadow-sm` · `shadow-md` | `SEM.shadow.raised` / `overlay` / `modal` (**3단만**) |
| `h-9` · `h-10` (버튼) | `CH` — 공용 `Button` 의 size 축 |
| `z-50` | `Z.*` — 숫자를 직접 적지 마세요 |
| `transition-colors duration-200` | `MO.fast` / `MO.base` + `MO.standard` |

### ⚠ 매핑이 1:1이 아닌 것

- **`shadow-*` 는 4단 이상인데 우리는 3단입니다.** 우리 값은 **다크 실측**이고 shadcn/Seed 값은
  밝은 배경 기준입니다(알파 0.05~0.15 대 우리 0.22~0.50). 근사로 옮기지 말고 역할로 고르세요 —
  작은 부양 `raised` · 떠 있는 표면 `overlay` · 화면을 덮는 표면 `modal`.
- **`rounded-*` 의 px 환산값이 우리 축에 없을 수 있습니다.** 홀수 px 로 떨어지면 축 밖입니다.
- **상태색의 `-weak` 변형이 우리에겐 없습니다.** shadcn 의 `bg-destructive/10` 같은 알파 틴트는
  현재 `hexA(T.error, 0.10)` 로 즉석 생성하고 있습니다(73건). 토큰이 아니므로 **알파 값을 임의로 정하지 말고**
  같은 역할의 기존 자리를 찾아 맞추세요.

## 3. 모션 — **shadcn 값을 쓰지 않습니다**

축의 공용은 **당근 Seed** 입니다(오너 결정 2026-08-27). 근거·대조는 `docs/motion-shadcn-reference.md`.

| | shadcn | 우리(Seed 축) |
|---|---|---|
| 기본 duration | 150ms | `MO.normal` **250ms** (메뉴 등장은 Seed 기준 **매크로** = 0.2초 초과) |
| 곡선 | enter·exit 모두 `ease` (**대칭**) | `MO.enter` / `MO.exit` (**비대칭**) |
| scale | `zoom-in-95` (0.95) | 0.98 |
| 이동 | 8px | 4px |

가져온 것은 **방향 하나**입니다 — shadcn 의 `data-[side=*]:slide-in-from-*` 개념.
위로 열리는 메뉴는 아래에서 올라와야 하므로 `pds-menu-in-up` / `pds-menu-out-up` 을 씁니다.
Seed 모션 문서는 방향을 다루지 않아 이 항목만 출처가 shadcn 입니다.

**퇴장 모션을 붙일 때는 `useExitAnim`** 을 쓰세요(`src/ds/useExitAnim.js`).
`{open && <panel/>}` 는 닫히는 순간 언마운트되어 퇴장이 재생될 시간이 없습니다.
지연 값은 반드시 `MO_MS.*` 로 넘기세요 — 숫자를 손으로 적으면 시간 토큰을 바꿀 때 조용히 어긋납니다.

## 4. 옮기지 않는 것

- **Radix `data-state` 문법** — 우리는 인라인 스타일이고 Tailwind 가 없습니다.
  대응물은 `animation` 을 조건부로 주는 방식입니다.
- **`cn()` / `clsx` / `tailwind-merge`** — 클래스 병합이 필요한 구조가 아닙니다.
- **`tw-animate-css` 의 나머지 유틸**(spin·blur·rotate 계열) — 쓰는 자리가 없습니다.
  미리 만들면 참조 0 토큰이 됩니다(이 레포에서 네 번 잡아낸 실패).
- **CSS 변수 이름(`--radius`, `--background` …)** — 우리 변수는 `--pintel-*` 이고
  `mcp/gen-css-vars.mjs` 가 토큰에서 생성합니다. 손으로 추가하지 마세요.

## 5. 끝나면

```bash
npm run check:all
npm run lint
npm run verify:screen -- --id <화면 id>
```

`check:cmpuse` 가 **선언과 코드의 불일치**를 봅니다 — shadcn 구조를 흉내 내면서 공용을 안 쓰면
여기서 잡힙니다. 통과시키려고 기준선을 늘리지 마세요.

⚠ shadcn 에 있는 컴포넌트를 우리 공용이 이미 가지고 있는지 **먼저 확인하세요** —
`search_components` / `list_components`. 공용이 있는데 인라인으로 다시 그리는 것이
이 레포에서 가장 흔한 사고입니다(`check:pattern` 이 세는 부채).
