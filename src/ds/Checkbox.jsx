/**
 * Pintel DS 공용 컴포넌트 — Checkbox (id: control-checkbox)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { Icon } from '../components/icons';
import { T, SP, TYPE, STATE, SEM } from '../data/tokens';

/**
 * 표준 체크박스 — Foundation Icon(check_on/check_off) + 선택적 라벨.
 *
 * size·라벨 생략을 지원하는 이유: 관제 화면은 밀도가 제각각이라 같은 체크박스도
 *   표 셀에서는 15px·라벨 없이, 설정 폼에서는 18px·라벨과 함께 씁니다.
 *   이 둘을 표현하지 못해 화면들이 저마다 인라인으로 다시 그리고 있었습니다(변형 4종 발견).
 *   목적은 **글리프 판정을 한 곳에 두는 것**이므로, 라벨 타이포가 화면마다 다르면
 *   children 을 생략하고 라벨은 호출부에서 배치하세요.
 *
 * 기본값(18px · 라벨 포함)은 이전과 같아 기존 사용처의 렌더가 바뀌지 않습니다.
 *
 * @param {boolean}   checked   체크 여부
 * @param {boolean}   disabled  비활성(클릭 불가 · 40% 불투명)
 * @param {number}    size      글리프 크기 px (기본 18)
 * @param {string}    labelSize 라벨 타이포 'default'(14px) | 'sm'(12px). 기본 default.
 *                              밀집한 설정 띠(전광판 스케줄 등)는 주변이 전부 12px 인데
 *                              라벨만 14px 로 튀어 보여, 화면이 라벨을 밖으로 빼게 만들던 자리입니다.
 *                              ※ lineHeight 는 부모에서 상속받던 기존 동작을 그대로 둡니다 —
 *                                 여기서 줄높이를 못 박으면 기존 13화면의 세로 리듬이 같이 바뀝니다.
 * @param {function}  onChange  (next: boolean) => void
 * @param {ReactNode} children  라벨. 생략하면 글리프만 렌더합니다.
 * @param {string}    look      'default'(네모 · Foundation check_on/off) | 'glass'(iOS 목록 선택 — 빈 원 · 고르면 파란 원 + 흰 체크 · 부분은 흰 막대).
 *                              Switch · Segmented · Popover 의 look 과 같은 축 이름 · 같은 뜻(iOS 결). 2026-11-18 GIS 눕혀 보기 시안
 *                              「체크박스도 iOS처럼 바꿔줘」(유리 고르기 판 안) · ⚠ 오너 확인 대기(쓰는 곳 시안 한 곳).
 */
export const CHECKBOX_LABEL_SIZE = {
  default: TYPE.label1.fontSize,
  sm: TYPE.caption1.fontSize,
};

// indeterminate — **부분 선택**(자식 일부만 켜짐). Seed 가 부모–자식 관계를 표현하는 정식 상태입니다.
//   ⚠ checked 보다 **우선**합니다: 부분 선택이면 checked 값과 무관하게 막대를 그립니다.
//     (부모를 「켜짐이자 부분」으로 두는 호출부가 있어 우선순위를 정해 둡니다.)
//   ⚠ aria-checked 는 'mixed' 로 나갑니다 — WAI-ARIA 가 이 상태에 정한 값이고,
//     true/false 로 두면 보조기술이 「전부 켜짐」이라고 잘못 읽습니다.
//   ⚠ 이 축이 없어서 화면들이 부모 행을 **인라인으로 다시 그렸고**, 그 결과 같은 size 를 줘도
//     파랑 사각형이 16px(인라인) vs 12px(공용)로 어긋났습니다 — 공용 아이콘은 20×20 뷰박스 안에
//     16px rect 를 두므로 size 16 이면 12.8px 로 그려집니다.
// 유리 결(look 'glass') 글리프 — iOS 목록의 선택 원. 빈 원 테는 label.assistive(유리 판 위 비텍스트 3:1 — 흰 32% 는 2.9 로 모자람 · 계산) · 고른 원은 T.primary.
//   올림 반응은 index.css .pds-check:hover > svg circle[stroke](네모 테와 같은 규칙 · 원).
function CheckGlassGlyph({ size, on, mixed }) {
  const fill = on || mixed;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      {fill ? <circle cx="10" cy="10" r="9" fill={T.primary} /> : <circle cx="10" cy="10" r="8.25" fill="none" stroke={SEM.label.assistive} strokeWidth="1.5" />}
      {mixed ? <rect x="6" y="9.1" width="8" height="1.8" rx="0.9" fill={SEM.static.white} />
        : on ? <path d="M6 10.4l2.6 2.6L14.2 7.4" fill="none" stroke={SEM.static.white} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

export function Checkbox({ checked = false, disabled = false, indeterminate = false, size = 18, labelSize = 'default', onChange, children, ariaLabel, look = 'default' }) {
  const interactive = !disabled && typeof onChange === 'function';
  const toggle = () => onChange(!checked);
  return (
    <span
      // 접근성 — 전에는 `<span onClick>` 뿐이어서 두 가지가 동시에 없었습니다:
      //   ① **키보드로 도달 자체가 안 됐습니다**(tabIndex 없음). 포커스 링이 없던 게 아니라 Tab 이 지나갔습니다.
      //   ② 보조기술이 체크박스인 줄 몰랐습니다(role·aria-checked 없음 — 브라우저에서 세어 0개 확인).
      // role/aria-checked 는 **읽기 전용일 때도** 붙입니다 — 상태를 말해 주는 것은 조작 가능성과 별개입니다.
      // tabIndex 는 조작 가능할 때만 붙습니다(못 누르는 것에 초점을 주면 Tab 순서만 늘어납니다).
      // Space 는 WAI-ARIA 체크박스의 표준 키이고 Enter 도 함께 받습니다(사용자가 그렇게 기대합니다).
      //   preventDefault 는 Space 로 페이지가 스크롤되는 것을 막습니다.
      // 클릭 영역 — 라벨이 있으면 라벨까지가 클릭 영역이라 이미 넓습니다.
      //   라벨을 생략하면(표 셀 등) 글리프 크기가 곧 클릭 영역이라 기본 18px, 작게 쓰면 13px 까지
      //   내려가 Seed 의 절대 최소 24 를 밑돕니다. pds-hit24 가 **보이는 크기를 그대로 둔 채**
      //   ::after 로 24×24 를 보장합니다(레이아웃 불변).
      className={interactive ? `pds-check${look === 'glass' ? ' pds-check--glass' : ''}${children == null ? ' pds-hit24' : ''}` : undefined}
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? toggle : undefined}
      onKeyDown={interactive ? (e) => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
      } : undefined}
      style={{
        // 링 색은 공용 STATE 에서 받습니다(두께는 index.css 가 --pintel-focus-width 로 씁니다).
        '--pds-check-ring': STATE.focusColor,
        // 빈 상자 테의 올림 색 — 평소 테(SEM.line.normalNormal = check_off 의 stroke)에서 옆 셀 글자와 같은 불투명 회색으로(index.css .pds-check:hover rect · 오너 2026-11-09 「체크박스 호버 때 선에 인터랙션」).
        //   1차는 선 토큰 한 단 위(SEM.line.normalStrong · α52%)였는데 「조금 더 눈에 띄게」(같은 날 2차) — 선 축에는 그 위 칸이 없어 글자 축(label.alternative = 표 셀 본문)으로 올렸습니다.
        //   밝기 1.4 가 함께 걸려 실제로는 거의 흰 선(L* 98)입니다. 두께도 1.2 → 1.6(index.css).
        '--pds-check-line-hover': SEM.label.alternative,
        display: 'inline-flex', alignItems: 'center',
        // 라벨이 있을 때만 간격·타이포·색을 얹는다(글리프만 쓸 때 호출부 레이아웃을 건드리지 않도록)
        ...(children != null ? {
          gap: SP[8],
          fontSize: CHECKBOX_LABEL_SIZE[labelSize] || CHECKBOX_LABEL_SIZE.default,
          color: checked ? '#e8e8ec' : '#9a9aa2',
        } : null),
        cursor: disabled ? 'not-allowed' : (interactive ? 'pointer' : 'default'),
        userSelect: 'none',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {look === 'glass'
        ? <CheckGlassGlyph size={size} on={checked} mixed={indeterminate} />
        : <Icon name={indeterminate ? 'check_mixed' : checked ? 'check_on' : 'check_off'} size={size} />}
      {children}
    </span>
  );
}
