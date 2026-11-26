/**
 * Pintel DS 공용 컴포넌트 — Button (id: button-primary)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 왜 이제야 생겼나 — 공용에 **범용 버튼이 없었습니다.** FilterButton 은 이름과 달리
 *   "필터 트리거 + 팝오버"라 버튼 자리를 대신하지 못했고, 그래서 화면마다 Tbtn(6화면)·tbtn(3화면)을
 *   손으로 다시 그려 왔습니다. 이 파일이 그 자리를 메웁니다.
 *
 * 형식은 shadcn/ui Button 을 따릅니다(색·타이포는 우리 토큰):
 *   inline-flex · shrink-0 · items/justify-center · gap-2 · rounded-md(6) · whitespace-nowrap
 *   disabled → pointer-events:none + opacity .5
 *   focus-visible → 3px 링
 *   [&_svg] → shrink-0
 *
 * ⚠ 상태(hover·focus-visible·active)는 인라인 스타일로 못 만듭니다.
 *   그래서 색만 CSS 변수로 내려보내고 상태 규칙은 index.css 의 `.pds-btn` 이 담당합니다.
 *   (onMouseEnter 로 흉내 내면 키보드 포커스를 구분하지 못해 focus-visible 이 깨집니다.)
 *
 * 축 5개 — Figma 컴포넌트 속성과 1:1로 대응시키기 위한 구조입니다(Code Connect 선행 조건).
 *   variant : default · heavy · secondary · outline · ghost · quiet · tonal(테 없는 채움 · 2026-11-16 · 오너 확인 전) · destructive · success · link
 *             heavy 는 shadcn 에 없는 우리 확장입니다 — **선택됨이 두 단계로 겹칠 때** 하위 단계를
 *                한 톤 눌러(Primary Heavy) 표시합니다. 같은 primary 를 두 줄에 나란히 쓰면
 *                어느 쪽이 상위 선택인지 읽히지 않습니다. 새 색이 아니라 Primary 스케일 안의 토큰입니다.
 *             ⚠ ghost 와 link 는 shadcn 과 같이 **테두리가 없습니다**(hover 배경만).
 *                테두리를 주면 닫기·더보기 같은 아이콘 버튼이 상자로 보여 outline 과 구별되지 않습니다.
 *                단 border-width 는 유지하고 색만 transparent 로 둡니다 — 자리를 비우면 hover 에서 크기가 흔들립니다.
 *   size    : xs(24) · sm(32) · default(36) · lg(40) · icon(36 정사각) · icon-sm(32) · icon-xs(24)
 *   state   : disabled (hover·focus·active 는 CSS 가 처리)
 *   shape   : default · circle(정사각만) · pill(R.full — 글자 버튼 알약 · 2026-11-10 NVR · 오너 확인 대기)
 *   labelSize : default(size 축이 정한 글자) · xs(11px · TYPE.caption2 고정 — Segmented sm 과 같은 글자 · 글자만 줄고 높이 · 여백은 그대로 · size xs · sm 에서만 · 2026-11-26 · 값은 src/data/button.js BUTTON_LABEL_SIZE)
 */
import { SP, TYPE, W, T, SEM, N, CH , STATE, R } from '../data/tokens';
import { BUTTON_SIZE, BUTTON_VARIANT, BUTTON_LABEL_SIZE } from '../data/button.js';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// 크기 축 — shadcn 스케일. 관제 화면 밀도는 xs·sm 이 대응합니다(default 36 은 폼·모달용).
// 높이는 **CONTROL_HEIGHT(CH)** 에서 받습니다 — 누를 수 있는 것의 높이 축은 버튼만의 것이 아니라
//   칩·셀 콤보·요일 토글도 참조해야 해서 tokens.js 로 올렸습니다(값은 그대로, 정의만 한 곳).
//   gap '6px' 은 SP[6] 이 생겼으니 토큰으로 바꿨습니다(전에는 스케일에 6 이 없어 raw px 였습니다).
// 크기·색 축은 **데이터 파일이 단일 출처**입니다(src/data/button.js) —
//   XAML 생성기가 읽어야 하는데 이 파일은 JSX 라 Node 가 import 할 수 없습니다.
//   기존 import 경로(`../ds/Button`)를 유지하려고 여기서 그대로 재수출합니다.
export { BUTTON_SIZE, BUTTON_VARIANT } from '../data/button.js';

// 모서리 축(shape) — 'default'(전역 CSS 의 6px) | 'circle'(정사각 아이콘 버튼을 원으로)
//   왜 축을 넓혔나: 입력 칸의 지우기(×) 버튼이 4곳에서 **인라인으로 다시 그려져** 있었고
//   전부 18px 이라 클릭 영역이 Seed 절대 최소(24×24)에 미달했습니다.
//   공용 Button 의 icon-xs 가 정확히 24 인데, 원형이 안 돼서 화면들이 공용을 못 쓰고 있었습니다.
//   원은 장식이 아닙니다 — 입력 칸 안의 원형 × 는 지우기의 관용 표기라 사각으로 바꾸면 뜻이 흐려집니다.
//   ⚠ circle 은 **정사각 크기(icon·icon-sm·icon-xs)에서만** 쓰세요. 가로가 긴 버튼에 주면 알약이 됩니다.
// 'pill' — 글자 버튼을 알약(R.full)으로. iOS 결의 조작 줄(NVR UI PTZ 아래 프리셋 이동 · 저장 · 오너 2026-11-10 「여기 밑에도 iOS 형식을 반영해서」)에서
//   쓰려고 넓혔습니다 — 호출부에서 style borderRadius 로 덮지 말라는 규칙대로 축으로. 기본은 그대로라 기존 버튼은 안 바뀝니다.
//   ⚠ XAML(PintelDsButton)에는 아직 없습니다 — WPF 알약은 Border CornerRadius = 높이 절반(CLAUDE.md 「알약은 반드시 Border」).
export const BUTTON_SHAPE = { default: null, circle: '50%', pill: R.full };

// ariaExpanded — 펼침 버튼(disclosure)은 「눌러서 여는 대상이 있다」를 스크린리더에 말해야 합니다.
//   보이는 글자만 「자세히 보기 ↔ 접기」로 바꾸면 그 관계가 전달되지 않습니다.
//   기본값 undefined 라 넘기지 않은 버튼에는 속성 자체가 붙지 않습니다(펼침이 아닌 버튼에 붙으면 거짓말이 됩니다).
export function Button({
  variant = 'default', size = 'sm', shape = 'default', labelSize = 'default', disabled = false,
  type = 'button', onClick, title, ariaLabel, ariaExpanded, ariaPressed, children, style,
}) {
  const z = BUTTON_SIZE[size] || BUTTON_SIZE.sm;
  const v = BUTTON_VARIANT[variant] || BUTTON_VARIANT.default;
  // 모르는 값은 조용히 기본 글자로 떨어집니다 — 개발 중에는 알립니다(처음 낸 값 이름 'sm' 을 'xs' 로 바꾼 직후라 옛 이름이 남기 쉽습니다 · 2026-11-26).
  if (!(labelSize in BUTTON_LABEL_SIZE) && import.meta.env?.DEV) console.warn(`[Button] labelSize="${labelSize}" 는 받지 않습니다 — size 축의 글자로 그립니다(받는 값: default · xs).`);
  return (
    <button
      type={type} onClick={onClick} disabled={disabled} title={title} aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      // ⚠ ariaPressed — **둘 중 하나를 고르는 버튼 한 쌍**(선별관제 상세의 정탐·오탐)이 「지금 무엇이 골라져 있나」를
      //   보조기술에 알리는 자리입니다(2026-09-30). 전에는 이 자리를 화면이 <span onClick> 체크박스로 그렸는데,
      //   공용이 이 속성을 받지 못해서였습니다 — 호출부에서 다시 그리지 않고 **축을 넓혔습니다.**
      aria-pressed={ariaPressed}
      data-variant={variant} data-size={size}
      className="pds-btn"
      style={{
        // 색은 변수로만 넘기고, 상태(:hover/:focus-visible/:active/:disabled)는 CSS 가 처리합니다.
        '--pds-btn-bg': v.bg,
        '--pds-btn-fg': v.fg,
        '--pds-btn-bd': v.bd,
        '--pds-btn-bg-hover': v.bgHover,
        '--pds-btn-ring': hexA(v.ring.startsWith('#') ? v.ring : T.primaryStrong, STATE.focusAlpha),
        height: `${z.height}px`,
        ...(z.width ? { width: `${z.width}px` } : null),
        padding: z.padding,
        gap: z.gap,
        ...z.type,
        // labelSize — 글자만 caption2(11px)로(값은 button.js · 호출부 style 로 덮지 않게 낸 축 · 2026-11-26)
        ...(BUTTON_LABEL_SIZE[labelSize] || null),
        fontWeight: v.weight,
        textDecoration: variant === 'link' ? 'underline' : 'none',
        textUnderlineOffset: variant === 'link' ? '4px' : undefined,
        fontFamily: T.font,
        // circle 은 인라인으로 덮습니다(전역 .pds-btn 의 border-radius: 6px 를 이깁니다).
        ...(BUTTON_SHAPE[shape] ? { borderRadius: BUTTON_SHAPE[shape] } : null),
        ...style,
      }}
    >{children}</button>
  );
}
