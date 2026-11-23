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
 * @param disabled  꺼짐 — 흐리게(STATE.disabledOpacity) · 누를 수 없음 · Tab 에서 빠짐(기본 false)
 * @param variant   바탕 무게 — 'default'(elevatedAlternative · 테 solidAlternative) | 'subtle'(옅은 채움 fill.alternative · 테 line.normalAlternative)
 *                  subtle 은 공용 Select variant subtle 과 **같은 값**입니다 — 날짜 칸 옆에 시 · 분 · 초 Select subtle 이 나란히 설 때 칸 무게가 갈리지 않게
 *                  (2026-11-10 NVR 로그 「라이브 1 의 iOS 형식이랑 통일성」 — 라이브 1 프리셋 줄의 고르기가 subtle). 호출부에서 background 를 덮지 말고 이 축을 쓰세요.
 * @param ariaLabel 화면에 라벨이 없을 때(필터 바) **반드시** 지정하세요 —
 *                  label 을 주면 그것이 이름이 되므로 그때는 불필요합니다.
 */
export function DateField({
  label, value, placeholder = 'YYYY.MM.DD', onClick,
  size = 'default', width, ariaLabel, style, disabled = false, variant = 'default',
}) {
  const z = DATEFIELD_SIZE[size] || DATEFIELD_SIZE.default;
  // disabled — 공용 Button · Switch · Segmented 와 같은 말(STATE.disabledOpacity) — Select 는 흐림 대신 색 바꿈이라 NVR 로그 날짜 줄에 꺼짐 모양 둘이 나란히 보임(결정 대기 · state-seed-reference). 누를 수 없음 · Tab 에서 빠짐 · aria-disabled.
  //   2026-11-10 NVR 로그 「시작 · 끝」 체크를 끄면 그쪽 날짜 칸이 꺼져야 해서 더했습니다 — 전에는 축이 없어 화면이 덮어 흉내 낼 수밖에 없었습니다.
  const live = onClick && !disabled;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8] }}>
      {label && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{label}</span>}
      <div
        onClick={live ? onClick : undefined}
        role={onClick ? 'button' : undefined}
        tabIndex={live ? 0 : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-disabled={onClick && disabled ? true : undefined}
        onKeyDown={live ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
        className={live ? 'pds-datefield' : undefined}
        style={{
          '--pds-datefield-ring': STATE.focusColor,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP[4],
          width: width || z.w, height: z.h, padding: `0 ${z.px}`, boxSizing: 'border-box',
          background: variant === 'subtle' ? SEM.fill.alternative : SEM.background.elevatedAlternative,
          border: `1px solid ${variant === 'subtle' ? SEM.line.normalAlternative : SEM.line.solidAlternative}`, borderRadius: z.radius,
          cursor: live ? 'pointer' : disabled ? 'not-allowed' : 'default', flexShrink: 0,
          opacity: disabled ? STATE.disabledOpacity : 1,
          transition: `border-color ${MO.fast} ${MO.standard}, opacity ${MO.fast} ${MO.standard}`,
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
