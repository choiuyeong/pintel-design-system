/**
 * Pintel DS 공용 컴포넌트 — Accordion (id: accordion-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * ■ 무엇을 담고 무엇을 안 담는가 — 이걸 먼저 읽으세요
 *   담는 것: **단독 펼침(disclosure)** — 트리거 한 줄을 누르면 그 아래가 열리는 자리.
 *   ⚠ **트리(Tree)는 담지 않습니다.** 트리 행의 접기는 계층 탐색이지 disclosure 가 아니고,
 *     무엇보다 `docs/tree-component-canonicalization.md` 의 **U-10 이 오너 결정 대기 중**입니다
 *     (기존 Tree.Item/Tree.Accordion 을 개정할지 별도 공용을 낼지 · Montage 0.35s 애니메이션 채택 여부).
 *     그 문서는 기존 Tree.Accordion 을 **"Montage 잔재로 관제 사용과 불일치"** 로 판정해 뒀습니다.
 *     여기서 트리까지 담으면 대기 중인 결정을 코드가 먼저 정해 버립니다 — Library 의 트리 행은 그대로 둡니다.
 *
 * ■ "Seed 에 맞춰" 가 무슨 뜻인가 — 정직하게 적습니다
 *   **Seed 에는 아코디언 컴포넌트 규격이 없습니다**(우리 참조 문서 5종은 타이포·간격·클릭높이·상태·레이아웃뿐).
 *   그래서 이 파일은 Seed 의 아코디언을 베낀 것이 아니라, **우리가 이미 Seed 에서 가져온 축들**로 짠 것입니다:
 *     · 높이  = `CH.lg`(40) / `CH.sm`(32) — Seed 최소 24 위, 문서가 적어 둔 40 과도 일치
 *     · 간격  = `SP` (Seed 19단)
 *     · 글자  = `TYPE.label1|label2` (Seed 짝 14/19 · 13/18)
 *     · 상태  = `STATE` (Seed 4상태 + 우리 hover)
 *     · 모션  = `MO.layout`(300) + `MO.enter` / `MO.exit` — **Seed 매크로 모션은 등장·퇴장 곡선이 다릅니다**
 *       ⚠ 길이는 `MO.normal`(250)이 아니라 **`MO.layout`(300)** 입니다 — 모션 축의 설명이
 *         `layout` 을 「크기·위치가 바뀌는 전환 — **아코디언**·마커 이동·카드 확대·모달」로 지목합니다.
 *         여는 동작은 grid 행 크기가 바뀌는 것이라 크기 전환이고, 250 을 쓰면 축이 자기 설명과 어긋납니다.
 *         캐럿도 같은 길이로 돕니다 — 캐럿이 먼저 멈추면 한 동작이 둘로 보입니다.
 *   ⚠ `docs/motion-shadcn-reference.md` 의 "accordion 200ms ease-out" 을 근거로 삼지 마세요 —
 *     그건 **shadcn** 이고 대칭입니다. 이름이 같다고 같은 축이 아닙니다.
 *
 * ■ 옛 문서 값 중 축 밖이던 것 (여기서 토큰으로 바꿨습니다)
 *     Background(Item) #1e1e1e · Background(Content) #161618 · Border #2e2e2e — 팔레트에 없는 값들이었습니다.
 *     Chevron transition 의 `cubic-bezier(0.4, 0, 0.2, 1)` 도 Material 곡선이라 우리 `MO.standard` 가 아닙니다.
 *     높이 40 · 트리거 패딩 10/16 · 콘텐츠 패딩 16 은 이미 축 안이라 그대로 씁니다.
 *
 * ■ 여는/닫는 애니메이션 — grid 1fr↔0fr 입니다
 *   높이를 재지 않습니다. 옛 화면 하나는 `children.length * 42 + 8` 로 **콘텐츠 높이를 계산**하고 있었는데,
 *   항목 높이가 바뀌면 조용히 잘립니다. grid 행 크기 전환은 내용이 스스로 높이를 말하게 둡니다.
 *   ⚠ 그래서 `useExitAnim` 을 쓰지 않습니다 — 콘텐츠가 언마운트되지 않고 접히기만 하므로
 *     퇴장 동안 DOM 에 남겨 둘 이유가 없습니다(그 훅은 `{open && ...}` 로 사라지는 메뉴·팝오버용입니다).
 *
 * ■ 접근성 — 이 공용이 생긴 가장 큰 이유입니다
 *   화면 전체에서 `aria-expanded` 가 **0건**이었습니다. 접힌 자리가 접혀 있다는 것을 보조기술이 알 수 없었습니다.
 *   여기서는 트리거가 진짜 `<button>` 이고 `aria-expanded` · `aria-controls` 를 냅니다.
 *   ⚠ 닫혔을 때 콘텐츠에 `inert` 를 겁니다 — 접힌 내용 안의 링크·버튼이 **Tab 순서에 남는 것**을 막습니다
 *     (React 19 부터 속성으로 넘길 수 있습니다). `overflow:hidden` 만으로는 포커스가 들어갑니다.
 */
import { useId } from 'react';
import { SP, SEM, TYPE, R, MO, CH, STATE, W } from '../data/tokens';
import { Icon } from '../components/icons';

/**
 * 크기 축 — 트리거 높이와 그에 딸린 여백·글자.
 *   줄 두 칸(default·sm)의 높이는 공용 Button·CONTROL_HEIGHT 와 같은 값에서 고릅니다.
 *
 * ■ `inline` 은 **줄이 아니라 글**입니다 — 왜 축에 넣었나
 *   상세 패널의 「라벨 | 값」 칸 안처럼 **값 열 안에 들어앉는** 펼침이 있습니다(선별관제 AI 상세의 「판정 근거」).
 *   거기에 default·sm 을 쓰면 트리거가 값 열을 가로로 다 채우고 캐럿이 저 멀리 오른쪽 끝으로 갑니다 —
 *   형제 줄(AI 판정·AI 설명)과 왼쪽 정렬이 어긋나고, 캐럿이 자기 글에서 떨어져 무엇을 펴는지 안 보입니다.
 *   ⚠ **높이를 주지 않는 것은 위반이 아닙니다** — 우리 클릭 높이 검사도 그렇게 말합니다(실측 클릭 블록
 *     273개 중 169개가 높이를 안 줍니다). 축을 지키는 것은 높이 숫자가 아니라 **글자·패딩이 높이를 정하게
 *     두는 것**이고, 그쪽이 오히려 타이포 스케일과 어긋나지 않습니다.
 *   ⚠ 대신 **누르는 자리는 24px 을 채웁니다** — 글자는 caption2(12)라 그대로 두면 접근성 최소치를 밑돕니다.
 *     `.pds-hit24` 가 `::after` 로 클릭 영역만 넓히고 **보이는 크기와 레이아웃은 1px 도 바꾸지 않습니다.**
 *     키울 것은 글리프가 아니라 누르는 자리입니다.
 *   ⚠ 여기에 **세 번째 줄 높이**(28·30 같은 것)를 넣지 마세요. inline 은 높이 값이 아니라
 *     「높이를 정하지 않는다」는 다른 종류의 칸이고, 숫자를 더하는 순간 24·32·36·40 축이 무너집니다.
 */
export const ACCORDION_SIZE = {
  default: { h: CH.lg, pad: `0 ${SP[16]}`, type: TYPE.label1, caret: 14, contentPad: `${SP[8]} ${SP[16]} ${SP[16]}` },
  sm: { h: CH.sm, pad: `0 ${SP[12]}`, type: TYPE.label2, caret: 12, contentPad: `${SP[8]} ${SP[12]} ${SP[12]}` },
  // h: null = 높이를 정하지 않는다(글자가 정한다). 좌우 패딩도 0 — 이미 남의 칸 안에 있습니다.
  inline: { h: null, pad: 0, type: TYPE.caption2, caret: 12, contentPad: `${SP[4]} 0 0` },
};

/**
 * @param {boolean}   open      펼침 여부(제어 컴포넌트 — 화면이 상태를 가집니다)
 * @param {function}  onToggle  () => void — 트리거를 눌렀을 때
 * @param {ReactNode} label     트리거 글. 문자열이면 크기 축의 타이포로 그립니다
 * @param {ReactNode} leading   트리거 글 **앞**에 붙는 것 — 「여기부터는 AI 가 만든 문장」 같은 표식 아이콘.
 *                              ⚠ label 안에 넣어도 되지만, 앞자리를 슬롯으로 두면 라벨의 말줄임 계산에서
 *                                빠져 아이콘이 먼저 잘리는 일이 없습니다.
 * @param {ReactNode} trailing  트리거 오른쪽(캐럿 앞)에 붙는 것 — 개수 배지 등
 * @param {string}    size      'default'(40) | 'sm'(32) | 'inline'(높이 없음 — 남의 칸 안에 들어앉는 펼침)
 * @param {boolean}   divider   아이템 아래 구분선(목록으로 쌓을 때). inline 은 기본이 false 입니다
 * @param {boolean}   surface   콘텐츠에 한 단 짙은 배경을 깝니다(옛 문서의 Background(Content))
 */
export function Accordion({
  open = false, onToggle, label, leading, trailing, size = 'default',
  divider = size !== 'inline', surface = false, children, style,
}) {
  const z = ACCORDION_SIZE[size] || ACCORDION_SIZE.default;
  const inline = z.h == null;
  const id = useId();
  const panelId = `${id}-panel`;
  const triggerId = `${id}-trigger`;

  return (
    <div style={{ ...(divider ? { borderBottom: `1px solid ${SEM.line.divider}` } : null), ...style }}>
      <button
        type="button"
        id={triggerId}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        // inline 은 글자가 작아(caption2) 누르는 자리가 24 를 밑돕니다 — `.pds-hit24` 가
        //   ::after 로 클릭 영역만 넓히고 보이는 크기·레이아웃은 그대로 둡니다.
        //   ⚠ 이 클래스는 잎(leaf) 전용입니다. 트리거 안에 또 다른 클릭 대상을 넣지 마세요.
        className={inline ? 'pds-accordion-trigger pds-hit24' : 'pds-accordion-trigger'}
        style={{
          // 공용 Button 을 쓰지 않는 이유: 줄 트리거는 **줄 전체**가 눌리는 자리라 폭이 100% 이고
          //   좌측 정렬입니다. Button 의 축(가운데 정렬·내용 폭)과 성질이 다릅니다.
          // inline 은 반대로 **글자 폭만** 차지합니다 — 남의 칸 안에 들어앉기 때문입니다.
          width: inline ? 'auto' : '100%',
          ...(inline ? null : { height: `${z.h}px` }),
          padding: z.pad, boxSizing: 'border-box',
          display: inline ? 'inline-flex' : 'flex', alignItems: 'center', gap: inline ? SP[4] : SP[8],
          background: 'transparent', border: 'none', cursor: 'pointer',
          textAlign: 'left', fontFamily: 'inherit',
          ...(inline ? { userSelect: 'none' } : null),
          ...z.type, fontWeight: W.medium,
          color: open ? SEM.label.strong : SEM.label.normal,
          transition: `color ${MO.fast} ${MO.standard}`,
        }}
      >
        {leading}
        {/* 줄 트리거는 남는 폭을 라벨이 먹고 넘치면 말줄임합니다.
            inline 은 줄이 아니라 글이라 늘이지 않습니다 — 늘이면 캐럿이 자기 글에서 떨어집니다. */}
        <span style={inline
          ? { minWidth: 0 }
          : { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >{label}</span>
        {trailing}
        {/* 캐럿은 문자 글리프가 아니라 공용 Icon 하나를 돌립니다 —
            ▶/▼ 는 글리프 폭이 달라 접었다 펼 때 라벨이 좌우로 흔들립니다. */}
        <Icon
          name="arrow_drop_down" size={z.caret} color="currentColor"
          style={{
            flexShrink: 0,
            transform: open ? 'rotate(180deg)' : 'none',
            transition: `transform ${MO.layout} ${open ? MO.enter : MO.exit}`,
          }}
        />
      </button>

      {/* 1fr ↔ 0fr — 콘텐츠가 스스로 높이를 말합니다(높이를 계산하지 않습니다).
          ⚠ 안쪽 래퍼의 `minHeight: 0` 과 `overflow: hidden` 이 둘 다 있어야 접힙니다. */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        inert={!open || undefined}
        style={{
          display: 'grid',
          gridTemplateRows: open ? '1fr' : '0fr',
          transition: `grid-template-rows ${MO.layout} ${open ? MO.enter : MO.exit}`,
        }}
      >
        <div style={{ minHeight: 0, overflow: 'hidden' }}>
          <div style={{
            // 콘텐츠 여백도 크기 축이 정합니다 — 전에는 여기서 size 를 다시 분기하고 있어서
            //   칸을 하나 늘릴 때 표와 이 줄 **두 곳**을 고쳐야 했습니다.
            padding: z.contentPad,
            ...(surface ? { background: SEM.background.elevatedAlternative, borderRadius: R[6] } : null),
          }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
