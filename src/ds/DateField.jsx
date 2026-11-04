/**
 * Pintel DS 공용 컴포넌트 — DateField (id: control-datepicker)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 *
 * 날짜/일시 트리거 필드 — (라벨) + 값(YYYY.MM.DD) + 달력 아이콘. 클릭 시 달력 팝오버를 엽니다.
 *
 * size 축을 왜 넣었나 — 260×42 **고정**이라 필터 바(높이 26~32)에 들어가지 못했고,
 *   그래서 통계 보고서·이벤트 조회가 각자 116px 짜리 날짜 칸을 다시 그렸습니다(서로 높이·반경도 달랐습니다).
 *   'sm'(shadcn h-8 = 32) 을 기본 필터 크기로 두고, 폼에 쓰던 큰 것은 'default'(42) 로 남깁니다.
 *   ⚠ 기본값을 바꾸지 않았습니다 — 기존 사용처(설정 폼)의 렌더가 그대로 유지되도록.
 *
 * 색은 토큰으로 바꿨습니다(이전 #141417 · #2e2e35 하드코딩) — 표면 토큰이 바뀌면 같이 따라가야 합니다.
 */
import { SP, SEM, TYPE, T, MO , STATE} from '../data/tokens';

export const DATEFIELD_SIZE = {
  sm: { key: 'sm', h: 32, w: 116, px: SP[8], radius: '6px', type: TYPE.caption1, icon: 13 },
  default: { key: 'default', h: 42, w: 260, px: SP[12], radius: '8px', type: TYPE.body2, icon: 16 },
};

/**
 * @param size      'sm'(필터 바 · shadcn h-8) | 'default'(폼 · 기존 규격)
 * @param width     폭 override. 미지정 시 size 기본값
 * @param ariaLabel 화면에 라벨이 없을 때(필터 바) **반드시** 지정하세요 —
 *                  label 을 주면 그것이 이름이 되므로 그때는 불필요합니다.
 */
export function DateField({
  label, value, placeholder = 'YYYY.MM.DD', onClick,
  size = 'default', width, ariaLabel, style,
}) {
  const z = DATEFIELD_SIZE[size] || DATEFIELD_SIZE.default;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8] }}>
      {label && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{label}</span>}
      <div
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={label ? undefined : ariaLabel}
        onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
        className={onClick ? 'pds-datefield' : undefined}
        style={{
          '--pds-datefield-ring': STATE.focusColor,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP[4],
          width: width || z.w, height: z.h, padding: `0 ${z.px}`, boxSizing: 'border-box',
          background: SEM.background.elevatedAlternative,
          border: `1px solid ${SEM.line.solidAlternative}`, borderRadius: z.radius,
          cursor: onClick ? 'pointer' : 'default', flexShrink: 0,
          transition: `border-color ${MO.fast} ${MO.standard}`,
          ...style,
        }}
      >
        <span style={{
          ...z.type, color: value ? SEM.label.normal : SEM.label.disable,
          fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
          overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {value || placeholder}
        </span>
        <svg
          width={z.icon} height={z.icon} viewBox="0 0 24 24" fill="none"
          stroke={SEM.label.assistive} strokeWidth="1.8" aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <rect x="3" y="4.5" width="18" height="16" rx="2" /><line x1="3" y1="9" x2="21" y2="9" />
          <line x1="8" y1="2.5" x2="8" y2="6" /><line x1="16" y1="2.5" x2="16" y2="6" />
        </svg>
      </div>
    </div>
  );
}
