# 모션 — shadcn/ui 대조 (참고 자료)

> 2026-08-27. 출처는 문서 산문이 아니라 **실제 소스**입니다:
> `https://ui.shadcn.com/r/styles/new-york-v4/{dialog,dropdown-menu,tooltip,popover}.json`(컴포넌트 원본) +
> `https://cdn.jsdelivr.net/npm/tw-animate-css/dist/tw-animate.css`(유틸리티 정의).
> 문서 페이지의 innerText 에는 클래스가 안 실려 있어 값을 못 봅니다 — 레지스트리를 봐야 합니다.

이 문서가 답하는 것: [foundation-audit.md](foundation-audit.md) 4장이 남긴 질문
**"enter/exit 비대칭 축을 도입해야 하나?"**

---

## 1. shadcn 의 모션 어휘

shadcn 은 Radix 의 `data-state` 에 애니메이션을 겁니다.

```jsx
// dialog.tsx
"data-[state=open]:animate-in  data-[state=closed]:animate-out
 data-[state=open]:fade-in-0   data-[state=closed]:fade-out-0
 data-[state=open]:zoom-in-95  data-[state=closed]:zoom-out-95
 duration-200"

// dropdown-menu.tsx · popover.tsx · tooltip.tsx — 위와 같고 방향 슬라이드가 더 붙습니다
"data-[side=bottom]:slide-in-from-top-2  data-[side=top]:slide-in-from-bottom-2
 data-[side=left]:slide-in-from-right-2  data-[side=right]:slide-in-from-left-2"
```

### 값 (tw-animate-css 정의)

| 유틸리티 | 실제 값 |
|---|---|
| `animate-in` | `enter {duration ?? .15s} {ease ?? ease}` |
| `animate-out` | `exit {duration ?? .15s} {ease ?? ease}` |
| `fade-in-0` / `fade-out-0` | opacity **0** ↔ 1 |
| `zoom-in-95` / `zoom-out-95` | scale **0.95** ↔ 1 |
| `slide-in-from-top-2` | translateY **−8px**(2 × `--spacing` 4px) → 0 |
| `duration-200` (dialog) | **200ms** |
| accordion | **200ms** · `ease-out` |

**기본은 150ms + `ease`**(= `cubic-bezier(0.25, 0.1, 0.25, 1)`), dialog·accordion 만 200ms.

---

## 2. 가장 중요한 발견 — shadcn 은 **대칭**입니다

Seed 는 `enter` / `exit` / `enter-expressive` / `exit-expressive` 로 **곡선을 갈라** 둡니다
(등장은 감속, 퇴장은 가속). shadcn 은 그렇게 하지 않습니다:

- 곡선이 **같습니다** — enter 도 exit 도 `ease`.
- 변위도 **같습니다** — `zoom-in-95` ↔ `zoom-out-95`, `fade-in-0` ↔ `fade-out-0`.
- 갈리는 것은 **방향뿐**입니다(`enter` 는 from, `exit` 는 to).

즉 **업계에 두 모델이 있고, 비대칭이 필수가 아닙니다.**
`foundation-audit.md` 4장에서 "우리에게 enter/exit 축이 없다" 를 결함처럼 적었는데,
shadcn 대조로 보면 **축이 없는 것 자체는 결함이 아닙니다.** 우리 `pds-menu-in` / `pds-menu-out` 도
같은 값을 뒤집어 쓰는 대칭 모델이고, 그건 shadcn 과 같은 선택입니다.

**남는 진짜 질문은 "비대칭이 필요한가" 가 아니라 "우리 값이 맞나 · 어디에 붙어 있나" 입니다.**

---

## 3. 우리와의 값 대조

| 항목 | shadcn | 우리 (`pds-menu-in`) |
|---|---|---|
| opacity | 0 → 1 | 0 → 1 ✅ |
| scale | **0.95** → 1 | **0.98** → 1 |
| 이동 | **8px**, 배치된 **반대쪽**에서 | **4px**, 항상 위에서 |
| 시간 | **150ms**(dialog 200) | **250ms**(`MO.normal`) |
| 곡선 | `ease` | `MO.decel` = `cubic-bezier(0, 0, 0.2, 1)` |
| 퇴장 | 모든 오버레이에 `animate-out` | `pds-menu-out` 은 **1곳만** 사용 |

우리 쪽이 **더 느리고 변위가 작습니다**(250ms · 4px · 0.98).
shadcn 은 **빠르고 변위가 큽니다**(150ms · 8px · 0.95).
둘 다 일관된 조합이라 어느 쪽이 틀렸다고 말할 수 없습니다 — **값 변경은 감각의 문제라 오너 판단입니다.**

⚠ 우리 `MO.fast`(150)·`MO.base`(200)가 shadcn 의 두 값과 **정확히 같습니다.**
바꾸기로 한다면 새 값을 만들 필요 없이 축 안에서 고르면 됩니다.

---

## 4. 진짜 결함은 값이 아니라 **적용 범위**였습니다

실측: 공용 20종 중 `animation:` 을 가진 것은 **`Select` 와 `Loading` 둘뿐**이었습니다.

| 떠오르는 표면 | 등장 모션(전) |
|---|---|
| `Select` 드롭다운 | ✅ `pds-menu-in` |
| **`ContextMenu`(공용)** | ❌ 없음 |
| **live-focus 우클릭 메뉴**(실제 화면) | ❌ 없음 |
| VMS 레이아웃 콤보 | ✅ `pds-menu-in` |
| ComponentDoc 의 메뉴 목업 | ❌ 없음 |

같은 역할의 공용이 서로 다르게 동작하는 것 — **그림자 때와 같은 종류의 결함**입니다.

### 처분 (2026-08-27)

- **`ContextMenu` 공용**에 `pds-menu-in` 적용.
  ⚠ 다만 이 공용은 **현재 어디서도 쓰이지 않습니다**(채택률 감사의 "아무 데서도 안 씀" 항목).
  화면에는 아직 변화가 없고, 나중에 채택될 때를 위해 축을 맞춰 둔 것입니다.
- **live-focus 우클릭 메뉴**(`library-live-focus`)에 같은 패턴 적용 — 여기가 실제로 보이는 변화입니다.
  CDP `Animation` 도메인으로 확인: `pds-menu-in` · `CSSAnimation` · `duration=250ms` 로 실제 발화합니다.

### 아직 안 한 것

- **값 정렬**(0.98→0.95 · 250→150 · 4px→8px) — 감각의 문제라 오너 판단으로 남깁니다.
- **방향 슬라이드** — shadcn 은 팝오버가 놓인 반대쪽에서 자라납니다(`data-[side=*]`).
  우리는 항상 위에서 내려옵니다. 아래로 열리는 메뉴에서는 맞지만 위로 열릴 때는 어긋납니다.
  배치 방향을 아는 컴포넌트가 `Select` 뿐이라 지금 고칠 대상이 좁습니다.
- **퇴장 모션** — `pds-menu-out` 이 1곳만 씁니다. 대부분의 메뉴는 **닫힐 때 즉시 사라집니다.**
  React 조건부 렌더로 언마운트해 버리기 때문이라 퇴장을 붙이려면 언마운트를 늦춰야 합니다(구조 변경).

---

## 5. 원문에서 가져오지 않은 것

- **Radix `data-state` 방식 자체** — 우리는 인라인 스타일 기반이고 Tailwind 를 쓰지 않습니다.
  `data-[state=open]:` 문법은 옮길 대상이 아니고, 대응물은 `animation` 을 조건부로 주는 지금 방식입니다.
- **`tw-animate-css` 의 나머지 유틸**(spin·blur·rotate 계열) — 쓰는 자리가 없습니다.
  값을 미리 만들어 두면 참조 0 토큰이 됩니다(이 레포에서 네 번 잡아낸 실패).

---

## 6. 처분 — Seed 축 채택 + 1·2·3 전부 적용 (2026-08-27, 오너 결정)

오너가 **Seed 를 기준으로** 세 항목을 다 적용하고 토큰 값도 바꾸라고 결정했습니다.
그래서 이 문서(shadcn)는 **대조 자료**로 남고, 축의 공용은 Seed 입니다.

### 토큰 값 교체 — Seed 6단 duration · 7종 timing function

| 전 | 후 | 비고 |
|---|---|---|
| `fast` 150 · `base` 200 · `normal` 250 · `layout` 300 · `slow` **350** | `micro` **50** · `quick` **100** · fast 150 · base 200 · normal 250 · layout 300 | `slow`(350) **제거** — Seed 축에 없음, 5곳 → `layout` |
| `standard` `(0.4,0,0.2,1)` | **`(0.35,0,0.35,1)`** | Seed `easing`. 234곳 + CSS 42곳이 자동 반영 |
| `decel` `(0,0,0.2,1)` | **`enter` `(0,0,0.15,1)`** | 뜻이 같고 Seed 이름이 공용. 16곳 이관 후 `decel` 제거 |
| `snappy` (오버슈트 1.28) | **제거** → `enterExpressive` `(0.03,0.4,0.1,1)` | 참조가 **0** 이었음. Seed 강조 곡선은 오버슈트하지 않습니다 |
| — | 신설 `exit` `(0.35,0,1,1)` · `exitExpressive` · `linear` | 매크로 퇴장 축이 없었습니다 |

⚠ **`settle` 600(2026-10-23 · 오너 확인 대기)은 Seed 밖 우리 칸입니다** — `slow` 350 은 `layout` 과 역할이 같아 지웠고, settle 은 「움직임 자체를 보여 줘야 하는 자리」라는
다른 역할로 세 자리(사진이 가라앉음 · 3D 다가가기 · 공군NPU 손잡이)가 생겨 올렸습니다. 보통의 크기 · 위치 전환에는 쓰지 않습니다(docs/design-guide-compliance.md 16).

**`MO_MS` 신설** — 같은 시간을 숫자(ms)로 냅니다. 퇴장 언마운트 지연을 손으로 `250` 이라 적으면
`MO.normal` 을 바꿀 때 조용히 어긋납니다(짧으면 퇴장이 잘리고, 길면 사라진 뒤 투명한 판이 클릭을 먹습니다).
같은 배열에서 파생하므로 두 값이 갈릴 수 없습니다.

### 1번 — 값 정렬: **Seed 원칙상 우리 250ms 가 맞습니다**

Seed: *"마이크로 모션은 0.2초 이하, 매크로 모션은 0.2초를 초과합니다."*
메뉴·드롭다운이 나타나는 것은 **매크로**이므로 250ms(`MO.normal`)가 규격 안입니다.
shadcn 의 150ms 로 내리는 것은 Seed 기준으로는 마이크로 구간이라 **맞추지 않았습니다.**
scale(.98)·이동(4px) 양은 **Seed 문서가 다루지 않아** 그대로 뒀습니다(shadcn 은 .95·8px).

**비대칭은 길이가 아니라 곡선이 만듭니다** — 등장·퇴장 모두 `MO.normal`(250)이고
곡선만 `MO.enter` / `MO.exit` 로 갈립니다. Seed 가 주는 것이 정확히 그것입니다.

### 2번 — 퇴장 모션: `useExitAnim` 훅으로 언마운트를 늦춤

`{open && <panel/>}` 는 닫히는 순간 DOM 에서 사라져 퇴장이 재생될 시간이 없습니다
(`pds-menu-out` 키프레임이 있는데도 실제 사용이 1곳뿐이던 이유). `src/ds/useExitAnim.js` 가
애니메이션 길이만큼 DOM 에 남깁니다. `prefers-reduced-motion` 이면 지연 없이 즉시 언마운트합니다.

⚠ 메뉴는 닫힐 때 좌표 상태(`menu`)가 null 이 되므로 **마지막 위치를 ref 로 붙잡아야** 합니다.
그러지 않으면 퇴장하는 동안 그릴 좌표가 없습니다. `ContextMenu` 와 live-focus 메뉴가 그렇게 합니다.

**실측(CDP Animation 도메인)**: 열 때 `pds-menu-in 250ms` · 닫을 때 `pds-menu-out 250ms` ·
닫은 뒤 120ms 시점에 목록이 DOM 에 1개 남아 있고 1초 뒤 0개(언마운트 완료).

### 3번 — 방향 슬라이드: `Select` 는 방향을 알고 있었습니다

`Select` 는 이미 `box.up` 으로 위/아래를 판단해 `transformOrigin` 을 바꾸고 있었는데,
키프레임은 **항상 위에서 내려오는 한 방향**뿐이었습니다. 위로 뒤집힌 메뉴가 트리거에서
멀어지는 쪽으로 움직여 "어디서 나왔는지" 가 어긋났습니다.
`pds-menu-in-up` / `pds-menu-out-up` 을 신설해 방향에 따라 고릅니다.

⚠ **Seed 모션 문서는 방향을 다루지 않습니다** — 이 판단의 근거는 shadcn 의
`data-[side=*]:slide-in-from-*` 입니다. 그래서 이 항목만 출처가 shadcn 입니다.
`ContextMenu` 와 live-focus 메뉴는 커서 위치에서 열려 방향 정보가 없어 기본(아래로) 을 씁니다.

### 덤 — 축을 바꾸자 리터럴로 박아 둔 자리가 드러났습니다

`standard` 값을 바꾸니 옛 값 `cubic-bezier(0.4, 0, 0.2, 1)` 을 **문자로 적어 둔 7곳**이
축 밖으로 잡혔습니다(`index.css` 4 · `Library` 2 · `ComponentDoc` 1). 전부 토큰·변수로 바꿨습니다.
사이드바 마커의 오버슈트 `(0.34, 1.3, 0.64, 1)` 도 Seed 축에 없어 `enterExpressive` 로 옮겼습니다
— 통통 튀는 느낌은 줄지만, 축 밖 값을 한 자리만 남기면 그 자리가 규격이 됩니다.

**`check:motion` 이 처음으로 위반 0건입니다**(duration 0 · easing 0).

