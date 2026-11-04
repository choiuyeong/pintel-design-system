/**
 * Pintel DS 공용 컴포넌트 — Breadcrumb (id: breadcrumb-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * "지금 보고 있는 것이 어디에 속하는가"를 경로로 보여 줍니다.
 *   예) 화면 목록 › 기본화면 › 화면 구성 › 스케줄
 *
 * 왜 공용인가 — 관제 설정 창은 대부분 목록 ⊃ 상세 ⊃ 하위 설정 구조라
 *   화면마다 "↳" 화살표나 들여쓰기로 위계를 각자 그려 왔습니다.
 *   화살표는 **한 단계**만 말할 수 있어 3단계가 되면 어디서 왔는지가 사라집니다.
 *
 * 규격 = shadcn/ui Breadcrumb (색·타이포만 우리 토큰)
 *   nav[aria-label="breadcrumb"] > ol > li — 마지막 항목이 현재 위치(aria-current="page").
 *   중간 항목은 보조 색, 현재 위치는 본문 색. 구분자는 chevron-right(장식이라 aria-hidden).
 *   ⚠ 현재 위치를 **굵게 하지 않습니다** — shadcn 도 font-normal 이고, 구분은 색이 이미 합니다.
 *      굵기를 얹으면 색 + 굵기 두 채널이 같은 말을 하고, 경로가 제목처럼 무거워집니다.
 *   ⚠ 구분자를 문자로 찍으면(">" · "/") 스크린리더가 읽어 버립니다 — svg + aria-hidden 이 공용입니다.
 *
 * size 축 — 'sm'(11px, 창 안 밀집 배치) · 'default'(12px) · 'lg'(14px, shadcn text-sm)
 */
import { SP, SEM, TYPE, W, T, MO, R , STATE} from '../data/tokens';

export const BREADCRUMB_SIZE = {
  sm: { key: 'sm', type: TYPE.caption2, gap: SP[4], icon: 10 },
  default: { key: 'default', type: TYPE.caption1, gap: SP[4], icon: 12 },
  lg: { key: 'lg', type: TYPE.label1, gap: SP[8], icon: 14 },
};

function Chevron({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M4.5 2.5L8 6l-3.5 3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * @param items    [{ label, onClick?, current? }] — 마지막 항목이 기본으로 현재 위치입니다.
 *                 onClick 을 준 항목만 누를 수 있고 그때만 hover·focus 가 붙습니다
 *                 (정적 경로에 포인터를 달면 누를 수 있어 보이는데 아무 일도 안 일어납니다).
 * @param size     'sm' | 'default' | 'lg' (기본 default)
 * @param ariaLabel nav 라벨. 한 화면에 경로가 둘 이상이면 서로 구별되게 지정하세요.
 */
export function Breadcrumb({ items = [], size = 'default', ariaLabel = '경로', style }) {
  const z = BREADCRUMB_SIZE[size] || BREADCRUMB_SIZE.default;
  const last = items.length - 1;
  return (
    <nav aria-label={ariaLabel} style={{ minWidth: 0, ...style }}>
      <ol style={{
        display: 'flex', alignItems: 'center', gap: z.gap, flexWrap: 'wrap',
        margin: 0, padding: 0, listStyle: 'none', minWidth: 0,
      }}>
        {items.map((it, i) => {
          const current = it.current != null ? it.current : i === last;
          const clickable = typeof it.onClick === 'function' && !current;
          return (
            <li key={`${it.label}-${i}`} style={{ display: 'inline-flex', alignItems: 'center', gap: z.gap, minWidth: 0 }}>
              <span
                className={clickable ? 'pds-crumb' : undefined}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={clickable ? it.onClick : undefined}
                onKeyDown={clickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); it.onClick(e); } } : undefined}
                aria-current={current ? 'page' : undefined}
                style={{
                  '--pds-crumb-ring': STATE.focusColor,
                  '--pds-crumb-hover': SEM.label.normal,
                  ...z.type,
                  fontWeight: W.regular,   // shadcn: 현재 위치도 font-normal — 구분은 색(Label.Normal vs Assistive)이 합니다
                  color: current ? SEM.label.normal : SEM.label.assistive,
                  cursor: clickable ? 'pointer' : 'default',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0,
                  borderRadius: R[4],
                  transition: `color ${MO.fast} ${MO.standard}, box-shadow ${MO.fast} ${MO.standard}`,
                }}
              >{it.label}</span>
              {i !== last && <Chevron size={z.icon} color={SEM.label.disable} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
