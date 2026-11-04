/**
 * Pintel DS 공용 컴포넌트 — Radio (id: control-radio)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 왜 이제야 생겼나 — 문서(`control-radio`)는 진작 있었는데 **구현 공용이 없었습니다.**
 *   그래서 화면이 원과 점을 직접 그렸고, 같은 "Small 16/6" 규격이 서로 달라졌습니다:
 *   자리 비움 모달은 미선택 테두리 1.5px, 통계 보고서는 2px — 같은 라디오가 두 굵기였습니다.
 *
 * 형식은 shadcn/ui RadioGroup 을 따릅니다(색·타이포는 우리 토큰):
 *   aspect-square · shrink-0 · rounded-full · border · 가운데 인디케이터
 *   disabled → pointer-events:none + opacity .4(우리 문서 규격)
 *   focus-visible → 3px 링
 *
 * ⚠ 상태(hover·focus-visible·active)는 인라인 스타일로 못 만듭니다.
 *   Button 과 같은 방식으로 색만 CSS 변수로 내려보내고 상태 규칙은 index.css 의 `.pds-radio` 가 담당합니다.
 *
 * 미선택 테두리는 Checkbox 의 check_off 와 **같은 선색**(SEM.line.normalNormal = #70737c52)을 씁니다.
 *   문서는 `#71717A` 라고 적혀 있었지만 대응 토큰이 없는 값이고, 같은 폼에서 체크박스와 나란히 서면
 *   두 컨트롤의 미선택 테두리가 서로 다른 회색이 됩니다.
 *
 * 축 2개 — Figma 컴포넌트 속성과 1:1 대응(Code Connect 선행 조건).
 *   size  : sm(원 16 · 점 6 · 라벨 13 · 간격 6) · default(원 20 · 점 8 · 라벨 14 · 간격 SP[8])
 *   state : checked · disabled (hover·focus·active 는 CSS 가 처리)
 */
import { SP, TYPE, T, SEM, N , STATE} from '../data/tokens';

// 크기 축 — 디자인 가이드 control-radio 의 Small / Medium 규격 그대로입니다.
export const RADIO_SIZE = {
  sm: { box: 16, dot: 6, gap: SP[6], type: TYPE.label2 },
  default: { box: 20, dot: 8, gap: SP[8], type: TYPE.label1 },
};

/**
 * @param {boolean}   checked   선택 여부
 * @param {boolean}   disabled  비활성(클릭 불가 · 40% 불투명)
 * @param {string}    size      'sm' | 'default'
 * @param {string}    name      같은 그룹 이름(접근성 — 그룹 안에서 하나만 선택)
 * @param {function}  onChange  () => void — 이 항목이 선택됐을 때
 * @param {ReactNode} children  라벨. 생략하면 원만 렌더합니다(라벨을 호출부에서 배치할 때).
 */
export function Radio({
  checked = false, disabled = false, size = 'sm',
  name, onChange, ariaLabel, children,
}) {
  const z = RADIO_SIZE[size] || RADIO_SIZE.sm;
  const pick = disabled || typeof onChange !== 'function' ? undefined : () => onChange();
  return (
    <span
      role="radio"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      aria-label={children == null ? ariaLabel : undefined}
      data-name={name}
      data-size={size}
      tabIndex={disabled ? -1 : 0}
      onClick={pick}
      onKeyDown={pick ? (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(); } } : undefined}
      className="pds-radio"
      style={{
        '--pds-radio-ring': STATE.focusColor,   // 공용 상태 토큰. 전에는 rgba 하드코딩이라 primary 를 바꿔도 안 따라왔습니다
        display: 'inline-flex', alignItems: 'center',
        ...(children != null ? { gap: z.gap, ...z.type, color: checked ? N.neutral99 : SEM.label.alternative } : null),
        cursor: disabled ? 'not-allowed' : (pick ? 'pointer' : 'default'),
        opacity: disabled ? 0.4 : 1,
        whiteSpace: 'nowrap', userSelect: 'none',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: `${z.box}px`, height: `${z.box}px`, flexShrink: 0, boxSizing: 'border-box',
          borderRadius: '50%',
          // 선택 시 원 전체를 Primary 로 채웁니다 — 테두리만 물들이면 점이 배경에 묻힙니다.
          border: checked ? `1px solid ${T.primary}` : `2px solid ${SEM.line.normalNormal}`,
          background: checked ? T.primary : 'transparent',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked && <span style={{ width: `${z.dot}px`, height: `${z.dot}px`, borderRadius: '50%', background: N.neutral99 }} />}
      </span>
      {children}
    </span>
  );
}
