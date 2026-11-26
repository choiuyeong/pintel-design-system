# Liquid Glass — 애플 공식 문서 대조 (참고 자료)

출처(2026-11-05 확인, 문서 JSON 원문을 읽었습니다):

- <https://developer.apple.com/kr/documentation/technologyoverviews/liquid-glass> — 개요 (오너가 준 링크)
- <https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass> — 적용 가이드
- <https://developer.apple.com/design/human-interface-guidelines/materials> — HIG Materials(2025-09-09 갱신본)

원문 읽는 법: 애플 문서는 JS 로 그려져 WebFetch 로는 본문이 안 나옵니다 — `https://developer.apple.com/tutorials/data/<경로>.json` 을 받아 `primaryContentSections` 를 풉니다(예: `documentation/technologyoverviews/adopting-liquid-glass.json` · `design/human-interface-guidelines/materials.json`).

이 문서는 **비교 근거**입니다. 이번 세션에 NVR 두 화면의 유리(LiquidRim · 흰 유리 컨트롤러 · 둥근 모서리)를 먼저 만들고 나서 공식 문서를 읽었으므로, 아래 4장에서 **이미 만든 것이 공식 원칙과 맞는지**를 대조합니다.

⚠ **애플 공식 문서에는 수치가 없습니다.** 테 두께, 빛의 세기, 반지름 값은 나오지 않습니다. 우리 LiquidRim 의 값(1px — 2026-11-09 「테두리 스트로크 좀 얇게」로 2 → 1 · 왼쪽 위 48% × 세기 · 되비침 16%)은 커뮤니티 재현 자료와 오너 반응으로 정한 **에이전트 해석**입니다.

## 1. Liquid Glass 가 무엇인가 — 원문 요지

- 유리의 광학 성질에 유동성을 더한 **동적 재질**입니다.
- **기능 층**을 이룹니다. 컨트롤과 내비게이션(탭 막대 · 사이드바 · 툴바)이 콘텐츠 층 **위에 떠서** 위계를 만들고, 그 아래로 콘텐츠가 비쳐 보입니다.
- 목적은 장식이 아닙니다. **아래 콘텐츠에 주의를 돌려 주는 것**입니다.

## 2. 지켜야 할 원칙 — 원문에서 옮김

| # | 원칙 | 원문 근거 |
|---|---|---|
| ① | **콘텐츠 층에는 쓰지 않습니다.** 앱 배경 같은 콘텐츠 층에는 표준 재질(블러)을 씁니다. 예외는 슬라이더 · 토글처럼 **조작하는 순간에만** 유리가 되는 것입니다. | HIG Materials「Don't use Liquid Glass in the content layer」 |
| ② | **아껴 씁니다.** 직접 만든 컨트롤에 유리를 많이 쓰면 콘텐츠에서 주의를 빼앗습니다. 가장 중요한 기능 요소에만 둡니다. | Materials「Use Liquid Glass effects sparingly」 · Adopting「Avoid overusing」 |
| ③ | **유리 위에 유리를 겹치지 않습니다.** 컨트롤끼리 붐비거나 겹치지 않게 하고, 표준 간격을 씁니다. | Adopting「avoid overcrowding or layering Liquid Glass elements on top of each other」 |
| ④ | **두 가지 변형이 있습니다.** regular(흐림 + 밝기 조정, 글자가 많은 사이드바 · 팝오버 · 알림)와 clear(매우 투명, **사진 · 영상 위**)입니다. clear 아래 콘텐츠가 밝으면 **검정 35% 어둡게 층**을 깝니다. | Materials「regular and clear」 |
| ⑤ | **색은 아껴서** 씁니다. 컨트롤 · 내비게이션에 색을 칠하면 콘텐츠가 비쳐 들어올 자리가 사라지고 읽기 어려워집니다. 색을 쓸 때는 고대비 변형까지 준비합니다. | 개요「Be judicious with your use of color」 · Adopting「Review your use of color in controls」 |
| ⑥ | **모서리는 동심**입니다. 하드웨어의 곡률이 컨트롤 · 시트 · 창의 곡률을 정하고, 안쪽 요소는 바깥 요소와 동심으로 둥글게 합니다. 컨트롤은 **더 둥근 모양**으로 바뀌었습니다. | Adopting「Controls」「concentric to their containers」 |
| ⑦ | **창 · 시트 · 섹션은 모서리가 커졌습니다.** 목록 · 표 · 폼은 행 높이와 안쪽 여백이 늘었고, 섹션 모서리가 커졌습니다. | Adopting「Windows and modals」「Organization and layout」 |
| ⑧ | **툴바는 무리 짓습니다.** 비슷한 일을 하는 항목끼리 한 배경에 묶고, 고정 간격으로 무리를 가릅니다. **한 배경 안에서 글자와 아이콘을 섞지 않고**, 아이콘마다 접근성 라벨을 붙입니다. | Adopting「Menus and toolbars」 |
| ⑨ | **스크롤 가장자리**에서는 아래로 지나가는 콘텐츠를 흐리게 해 위 컨트롤을 읽히게 합니다(scroll edge effect). | Adopting「Optimize for legibility when content scrolls beneath controls」 |
| ⑩ | **접근성 설정을 따릅니다.** 투명도 줄이기 · 대비 높이기 · 동작 줄이기를 켜면 효과가 빠지거나 바뀝니다. 직접 만든 요소도 그 설정으로 시험합니다. | Adopting「Test your interface with a variety of display and accessibility settings」 |
| ⑪ | **겹친 반투명 모양**입니다. 아이콘은 단단하게 채운 반투명 모양을 겹쳐 쌓고(앞 · 가운데 · 뒤 층), 반사 · 굴절 · 그림자 · 흐림 · 하이라이트는 **시스템이** 입힙니다. | Adopting「App icons」 |
| ⑫ | **토글(iOS 26)**: 넓은 트랙 · 알약 손잡이 · 누르는 동안 손잡이가 렌즈로 부풀어 트랙 밖으로 넘쳤다가 놓으면 돌아옵니다(공용 Switch look glass 의 근거). ⚠ 애플 문서에 수치가 없습니다 — 트랙 ≈63×28 · 손잡이 ≈38×24 는 커뮤니티 실측으로 알려진 값이고 **출처 URL 미확보**(2026-11-10 검색으로 확인 못 함). ⚠ **버튼 · 키**(꽃잎 · 줌 +/−)의 interactive 반응(누르면 커짐 · 누른 자리에서 빛)은 원문 절 **미확인** — 키에 유리 반응을 넣는 근거로 쓰지 않습니다. | 애플 개발자 포럼 thread 848635 · 848646(UISwitch 의 유리 하이라이트가 조상 뷰 경계에 잘리지 않음 — 렌즈가 넘치는 것의 간접 근거) · 모양은 기기 화면 관찰 |

## 3. 우리 맥락에서 읽는 법

- **우리는 웹 · WPF 관제 화면이라 시스템 재질이 없습니다.** 애플 문서가 「표준 컴포넌트를 쓰면 자동」이라고 하는 부분은 우리 공용(src/ds)과 헬퍼가 대신 맡습니다.
- **기능 층과 콘텐츠 층**을 우리 말로 옮기면 이렇습니다.
  - 기능 층: 사이드바(장치 패널) · 툴바(도구 받침) · 탭 · 컨트롤러(PTZ) · 팝업
  - 콘텐츠 층: 영상 칸 · 표 본문 · 지도 · 이벤트 카드 사진
- 오너가 준 유리 아이콘 그림(겹친 우윳빛 원판 + 흰 구슬)은 ⑪의 **아이콘 층** 원리입니다. 컨트롤러를 이 방식(겹마다 한 단 더 하얘짐)으로 만든 것은 ⑪에 맞습니다.
  ⚠ **정정(2026-11-09)** — ⑪ 의 원문 근거는 「Adopting — App icons」 절입니다. 아이콘 층 원리를 **조작부**에 옮긴 것이 오너 「이거 너무 실제 같은 UI」의 뿌리였을 수 있습니다. ⑪ 은 컨트롤 재질의 근거로 쓰지 않습니다(코치).
- 관제는 다크 전용입니다. 그래서 ④의 clear 변형과 어둡게 층이 **영상 위 글자**에 가장 직접 닿습니다.

## 4. 이미 만든 것 대조(2026-11-05 · NVR 두 화면)

| 원칙 | 판정 | 근거(화면 · 요소) |
|---|---|---|
| ① 콘텐츠 층에 안 씀 | ✔ | 영상 칸 · 표 본문은 유리가 아닙니다(표는 꺼진 우물 · 영상 칸은 둥근 모서리만). 유리는 패널 · 머리 줄 · 탭 · 도구 · 컨트롤러에만 있습니다. |
| ② 아껴 씀 | ✔ (2차 대조 후) | 한 구역에 유리 하나 + 주인공 조작부 하나로 줄였습니다. NVR UI 는 왼쪽 패널(사이드바)과 PTZ 컨트롤러, NVR 설정은 머리 줄과 고른 하위 탭 알약입니다(하위 탭 줄은 유리가 아니라 패널 면). 1차 대조 때는 구역마다 넷이었습니다. |
| ③ 유리 위 유리 금지 | ✔ 정리 · 예외 셋 | 2026-11-05 오너 「유리 위 유리 정리」로 걷었습니다. NVR 설정 머리 줄 안의 도구 받침 · 수 읽개는 받침 없이 가는 칸막이로만 나눴고, NVR UI 패널 안의 줌 캡슐은 평평한 바탕(흰 6% · 빛 테 없음), 프리셋 판은 판 없이 위 가는 선 하나로 바꿨습니다. **예외 셋:** ⓐ PTZ 컨트롤러(흰 유리 꽃잎 · 구슬)가 패널 유리 위에 있습니다. ⓑ PTZ 꺼짐 검정 유리막(npuGlass 검정 30% · 흐림 1.5 — 오너 2026-11-04 「검정색 유리막」 지시)도 패널 유리 위입니다. ⓐ 는 오너가 그림으로 직접 지시한 주인공 조작부, ⓑ 는 「여기는 꺼짐」을 말하는 상태 막이라 남겼습니다. 애플 기준이면 손잡이처럼 **조작하는 동안만** 유리가 되는 쪽(슬라이더 · 토글 손잡이 예외)이 더 맞습니다. ⓒ 공군NPU 닫힌 탭 오로라 숫자 원(검정 55 → 72% · 흐림 20 · 채도 160%)도 유리 탭(흐림 12) 위입니다 — 오너 2026-11-25 「17뒤는 검정 블러 강한 유리로 만들어줘」로 흐림을 말로 짚어 남김 · 효과는 있음 ↔ 없음 픽셀 차 평균 3.4 / 255 · Library 기본(오로라) 한정 · pds-glass 닮. |
| ④ 영상 위 글자 · 어둡게 층 | ✔ | 영상 칸 위 이름 · 스트림 글자는 검정 72 → 60% 그라데이션 위에 있습니다(애플 권고 35% 보다 진함 · 밝은 사진에서 4.5:1 실측). |
| ⑤ 색은 아껴서 | ✔ | 컨트롤러를 흰 톤 하나로 바꿨고 파랑은 끄는 중 손잡이 불 하나만 남았습니다. 저장 버튼 파랑은 「확정」 의미라 유지합니다. |
| ⑥ 동심 모서리 · 둥근 컨트롤 | ✔ · 메모 하나 | 패널 16 − 들임 8 = 장치 목록 8 · 고른 탭 알약 · 꽃잎 모서리 9 · 줌 캡슐 알약 · 영상 칸 12. 메모: 바깥 창 틀(PREVAX 창)이 R10 이라 안쪽 판 16 보다 작습니다. 제품은 Windows 창이라 창 모서리를 OS 가 정하므로 그대로 둡니다. |
| ⑦ 큰 모서리 · 넉넉한 행 | △ | 판 · 영상 칸 모서리는 키웠습니다. 표 행 높이(32)는 관제 밀도라 그대로 둡니다(애플 방향과 다르지만 관제 맥락 우선 — 바꾸려면 오너 확인). |
| ⑧ 툴바 무리 · 아이콘만 · 라벨 | ✔ | 도구는 아이콘만 쓰고, 무리는 가는 칸막이(고정 간격)로 가릅니다. 정리 뒤에는 받침 없이 머리 줄 유리 판 하나를 같이 씁니다. 아이콘마다 aria-label · 툴팁이 있습니다. |
| ⑨ 스크롤 가장자리 | △ | 표 우물 안쪽 위 그늘(NvrWellEdge)이 비슷한 역할을 합니다. 머리 고정 줄 아래로 지나가는 행을 흐리게 하지는 않습니다. |
| ⑩ 투명도 줄이기 | ✔ 유리 넷(패널 · 머리 줄 · 고른 하위 탭 알약 · 꺼짐 막) · 미대응: PTZ 흰 유리 svg · 대비 높이기 △ | 전역 CSS @media (prefers-reduced-transparency: reduce) 를 넣었습니다. 유리(.pds-glass)는 흐림을 끄고 같은 색의 불투명 면 + 단색 테가 되고, 빛 테(.pds-liquid-rim)는 꺼집니다. CDP 로 설정을 켜서 판 바탕 rgb(33, 34, 39) 와 빛 테 display none 을 확인했습니다. 대비 높이기(prefers-contrast)는 아직 따로 보지 않습니다. |
| ⑪ 겹친 반투명 모양 | ✔ | 컨트롤러 허브는 안으로 갈수록 하얘지는 원판 겹 → 흰 구슬 순서입니다. |

**2026-11-09 PTZ 기본 = 미니멀**(평평한 조각 실루엣 · 테 · 반사 없음 · 오너 「최신 iOS UI 같이 미니멀하게」 → 「이런 식의 실루엣으로 나눠 줘」): ③ 예외 ⓐ(컨트롤러)는 옵션 「흰 유리」에만 남습니다 · ① 재질(유리)은 어디에도 없음 — 조각은 평평한 면이고 올림 · 누름 때 한 단 밝아질 뿐 유리로 바뀌지는 않음 · ⑩ 「미대응: PTZ 흰 유리 svg」는 기본에서 해소(미니멀 svg 에는 유리가 없음) · ⑪ 행은 옵션 「흰 유리」 설명입니다.

## 5. 다음에 할 일

**2026-11-05 2차 대조로 처리한 것:** 아래 1(유리 위 유리 정리)과 2(투명도 줄이기)는 오너 지시로 반영했습니다. 3(개수 기준)은 ② 에 반영돼 남은 일이 아닙니다.
남은 것: PTZ 컨트롤러를 「조작하는 동안만 유리」로 바꿀지(오너 결정) · 대비 높이기(prefers-contrast) · 스크롤 가장자리 흐림(⑨).

0. **③ · ⑩ 은 지금 리뷰로만 지켜집니다** — 2차 대조도 처음엔 꺼짐 막 · 하위 탭 알약을 빠뜨렸습니다(코치). 검사 후보 `scripts/check-glass.mjs`(보고 전용): ① `npuGlass(` · `gisFrost(` 를 펼친 원소에 `pds-glass` 가 없으면 보고 ② `LiquidRim` 이나 `backdropFilter` 를 가진 원소의 조상에 `pds-glass` 가 있으면 「유리 위 유리」로 보고(미구현).

1. **③ 유리 위 유리 정리(가장 큰 차이).** 안쪽 유리(도구 받침 · 수 읽개 · 줌 캡슐 · 프리셋 판)를 유리 없이 두고, 바깥 판 하나만 유리로 둡니다. 안쪽은 무리 간격 · 가는 칸막이로 가릅니다. 화면이 「덜 화려」해지므로 오너 확인이 필요합니다.
2. **⑩ 투명도 줄이기 대응.** 전역 CSS 에 `@media (prefers-reduced-transparency: reduce)` 를 두어 빛 테 · 반사를 끄고 불투명 면으로 바꿉니다(모션 저감 전역 규칙과 같은 방식).
3. **② 개수 기준.** 「한 구역(패널 · 머리 줄)에 유리는 하나」를 DESIGN.md 규칙 후보로 둡니다.

## 6. 이 문서가 바꾼 규칙

- DESIGN.md 유리 절에 원칙 ①③⑩을 **참고 규칙**으로 가리켰습니다. 검사로 강제하지는 않습니다.
- 수치(테 두께 · 빛 세기)는 여전히 에이전트 해석입니다. 애플 문서에 없습니다.

## 7. 목록 · 폼 · 글 칸 (2026-11-24)

공군NPU 사이드바 조치 묶음을 「iOS 가이드라인을 따라」 다시 짤 때 대조한 줄입니다. 하네스 코치가 애플 JSON 원문(`tutorials/data/design/human-interface-guidelines/{layout,lists-and-tables,text-fields,typography}.json`)에서 키워드가 걸린 문단만 뽑았습니다 — 쪽 전체 정독이 아닙니다.

| 우리 결정 | 애플 원문 | 판정 |
|---|---|---|
| 읽는 줄 · 누르는 것을 따로 묶음 | Layout — "Group related items … negative space, container shapes, or separator lines" | 근거 있음 |
| 안내 글자를 묶음 아래 한 줄로 | Lists and tables — "the grouped style uses headers, footers, and additional space to separate groups of data" | 근거 있음(목록 묶음의 footer 를 폼 상태 글자에 옮긴 것은 해석) |
| 입력 칸에 보이는 라벨 | Text fields — "Because placeholder text disappears when people start typing, it can also be useful to include a separate label describing the field" | 근거 있음 — 첫 판은 라벨을 뺐다가 되살림 |
| 글자 크기 둘(13 · 12) | Typography — "Adjust font weight, size, and color … visualize hierarchy" 까지 | 근거 아님(오너 확정 둘의 결과) |

규칙 쪽 줄: DESIGN.md 「여러 건을 한 번에 저장할 때」 — 「조치 묶음은 셋으로 나뉩니다」.

### 7-1. 같은 날 셋째 판 — 메인 에이전트가 원문을 직접 읽고 더한 줄 (2026-11-24)

오너 「여기에 IOS의 UIUX를 적용할 수 있도록 더 강력하게 검토하고 수정해줘」. 받은 쪽: `segmented-controls · buttons · lists-and-tables · text-fields · layout · color` 여섯 쪽의 문단 글(쪽 전체 정독은 아님 — 낱말이 걸린 문단).

| 우리 결정 | 애플 원문 | 판정 |
|---|---|---|
| 판정 = 세그먼트 컨트롤 · 글자만(체크 · ✕ 그림을 뺌) | Segmented controls — "Prefer using either text or images — not a mix of both — in a single segmented control" · "In general, keep segment size consistent" | 근거 있음 |
| 「판정」 라벨을 남김 | Segmented controls — "A segmented control that displays text labels doesn’t need introductory text" | 원문은 라벨이 꼭 필요하지 않다는 쪽 — 아래 줄과 라벨 기둥을 맞추려고 남김(에이전트 값) |
| 안내 글자 색 — **파랑 유지(오너 확정)** · 회색은 제안 | Color — "Avoid using the same color to mean different things … if you use your brand color to indicate that a borderless button is interactive, using the same or similar color to stylize noninteractive text is confusing" · "To emphasize primary actions, apply color to the background rather than to symbols or text" | 원문은 회색 쪽 — 첫 값은 파랑을 뺐다가 같은 턴에 되돌림(오너가 자리를 짚어 두 번 정한 값 · 결정 대기 npu-batch-flow ⓗ) |
| 강조 단추는 저장 하나 | Buttons — "In general, use a button that has a prominent visual style for the most likely action in a view" · "Use style — not size — to visually distinguish the preferred choice among multiple options" | 근거 있음 |
| 조치내역 칸의 보이는 라벨 | Text fields — "Because placeholder text disappears when people start typing, it can also be useful to include a separate label describing the field to remind people of its purpose" | 근거 있음(직접 확인) |
| 읽는 줄 셋을 묶음 칸 하나로 · 줄 사이 선 | Layout — "Group related items … you might use negative space, container shapes, or separator lines" | 근거 있음 |
| 알약 모양 · 칸 면 12% · 라벨 왼쪽 · 내용 오른쪽 끝(iOS 설정의 묶음 목록 줄 — 오너가 「전부 iOS 목록 줄로」를 고름) | (받은 문단에 없음 — Lists and tables 는 「grouped style uses headers, footers, and additional space」까지) | 근거 아님 — iOS 목록 줄 · iOS 26 단추의 모습을 기억으로 옮긴 에이전트 값 |
