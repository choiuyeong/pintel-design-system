/**
 * Pintel DS 공용 컴포넌트 — Event Badge (id: event-badge-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 선별관제 영상 그리드에서 이벤트 발생과 위험 단계를 알리는 오버레이 배지.
 *
 * 표기법(고정): (1) 위치 = 항상 좌상단(카메라 식별 정보는 우상단으로 분리),
 *               (2) 색상 = 위험 단계(위험/경고/주의)를 배경·글씨 색으로 표현,
 *               (3) 여백 = 셀 가장자리에서 12px(SP[12]).
 * ※ 배치는 부모가 position:absolute 컨텍스트에서 top/left = SP[12]로 지정(카메라 식별·타임스탬프 등 OSD 오버레이도 동일 12px).
 * 스타일: 위험 단계별 컬러 채움 배경 + 대비 글씨(밝은색이면 어두운 글씨). 테두리·그림자 없음.
 * 색만으로 구분하지 않도록 한글 라벨을 항상 병기(색맹 접근성). 기본 텍스트 전용, showIcon으로 아이콘 옵션.
 * 위험 단계 3색은 선별관제 모니터링 위험도 3밴드(위험/경고/주의)와 동일 팔레트를 사용.
 */
import { W, MO, T , STATE} from '../data/tokens';
import { BADGE_BOX, BADGE_SIZE, BADGE_SIZE_ALIAS, BADGE_SHAPE } from './Badge.jsx';
import { Icon } from '../components/icons';

// 위험 단계 — 선별관제 3밴드 팔레트. 정의는 src/data/event-severity.js 가 단일 출처입니다.
//   Node 스크립트(check:contrast)가 같은 값을 읽어야 하는데 `.jsx` 는 import 할 수 없어 데이터로 옮겼습니다.
//   여기서는 그대로 재수출만 하므로 기존 import 경로(`../ds/EventBadge`)는 그대로 씁니다.
export { EVENT_BADGE_SEV } from '../data/event-severity.js';
import { EVENT_BADGE_SEV } from '../data/event-severity.js';
// 상자 규격은 공용 Badge 가 단일 출처입니다 — 두 배지가 각자 수치를 들면 반드시 어긋납니다.
//   여기서는 그대로 재수출만 합니다(기존 import 경로 유지).
//   ⚠ xs 는 빼고 냅니다(2026-11-04) — 이벤트명 + 등급 배지는 「어디서든 lg」(Badge.jsx 크기 주석) · xs 는 목록 행의 부가 속성 표식 전용입니다.
export { BADGE_BOX } from './Badge.jsx';
export const EVENT_BADGE_SIZE = Object.fromEntries(Object.entries(BADGE_SIZE).filter(([k]) => k !== 'xs'));

/**
 * 이벤트 배지 — 항상 좌상단에 배치(부모가 position:absolute 컨텍스트). 색 = 위험 단계.
 * @param severity 'danger' | 'warning' | 'caution' (기본 danger)
 * @param size     'sm' | 'default' | 'lg' (기본 default) — 셀 밀도에 맞춰 선택. 예전 키 M·S 도 받습니다.
 * @param label    **이벤트명만** 넘기세요(예: "침입"). 등급 글자(위험/경고/주의)는 컴포넌트가 항상 뒤에 붙입니다
 *                 → "침입 · 경고". 생략하면 등급 글자만 렌더합니다.
 *                 ⚠ 이전에는 label 이 등급 글자를 **덮어썼습니다.** 그래서 화면이 label="침입" 을 주면
 *                    등급이 글자에서 사라지고 **색으로만** 남아, 이 컴포넌트 자기 규칙(색맹 접근성 —
 *                    등급을 항상 글로 병기)을 호출부가 조용히 어기게 됐습니다. 규칙을 컴포넌트에 박았습니다.
 *                    라벨에 등급을 직접 적어 넘기지 마세요("침입 · 위험" → 중복됩니다).
 * @param grade    기본 true — 등급 글자를 라벨 뒤에 붙입니다. **false 로 끄면 등급이 화면에서 색으로만 남습니다.**
 *                 ⚠ 위 규칙(등급을 항상 글로 병기)에 대한 **의도적 예외**입니다. 끄기 전에 확인하세요:
 *                    · 등급을 다른 곳에서 글로 말하고 있나요? (없으면 색맹 사용자는 등급을 못 읽습니다)
 *                    · 같은 화면의 다른 이벤트 배지와 표기 형식이 갈리지 않나요?
 *                 grade=false 라도 **aria-label 에는 등급을 유지**합니다 — 보조기술은 등급을 읽습니다.
 *                    (시각적으로만 생략되는 것이고, 정보가 DOM 에서 사라지지는 않습니다)
 * @param showIcon 기본 false(텍스트 전용). true일 때만 상태 아이콘 표시
 * @param onClick  주면 누를 수 있는 배지가 됩니다 — 그때만 tabIndex·role·focus 링이 붙습니다.
 *                 정적 라벨에 focus 링을 달면 절대 발동하지 않는 죽은 스타일이 됩니다.
 * @param style    덮어쓰기(Badge · AiVerdictBadge 와 같음). ⚠ 등급 색을 화면에서 바꾸는 데 쓰지 마세요 — 지금은 선별관제 「느낌: 미래적」의 옷(neoBadge)만 씁니다.
 */
export function EventBadge({ severity = 'danger', size = 'default', shape = 'pill', label, grade = true, showIcon = false, onClick, ariaLabel, style }) {
  const s = EVENT_BADGE_SEV[severity] || EVENT_BADGE_SEV.danger;
  const key = BADGE_SIZE_ALIAS[size] || size;
  if (key === 'xs' && import.meta.env?.DEV) console.warn('[EventBadge] size="xs" 는 받지 않습니다 — default 로 그립니다(xs 는 목록 행의 부가 속성 표식 전용).');
  const z = EVENT_BADGE_SIZE[key] || BADGE_SIZE.default;
  const interactive = typeof onClick === 'function';
  // 등급 포함 전체 문구 — 화면에 보이는 글자(grade=false 면 등급 생략)와 보조기술용 문구를 나눕니다.
  const full = label ? `${label} · ${s.label}` : s.label;
  const shown = grade ? full : (label || s.label);
  return (
    <span
      className="pds-badge"
      data-size={z.key}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      // grade=false 로 등급을 시각적으로 생략해도 **aria-label 에는 남깁니다** — 보조기술은 등급을 읽습니다.
      aria-label={ariaLabel || (grade ? undefined : full)}
      onClick={onClick}
      onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
      style={{
      '--pds-badge-ring': STATE.focusColor,
      cursor: interactive ? 'pointer' : 'default',
      display: 'inline-flex', width: 'fit-content', flexShrink: 0,
      alignItems: 'center', justifyContent: 'center', gap: BADGE_BOX.gap,
      overflow: 'hidden', whiteSpace: 'nowrap',
      // pill 은 고정 9999, rounded 는 크기별 값(Seed 모델 — sm·default 4 / lg 6). 상자 규격은 Badge 가 단일 출처.
      padding: `${z.py} ${z.px || BADGE_BOX.px}`, borderRadius: shape === 'rounded' ? z.radius : (BADGE_SHAPE[shape] ?? BADGE_BOX.radius),
      border: '1px solid transparent',   // 자리를 항상 잡아 두어 색만 바뀌어도 크기가 안 흔들립니다
      background: s.token, color: s.tx,
      // ⚠ lineHeight 를 1 로 누르면 줄 상자가 글자 크기와 같아져 shadcn 보다 낮아집니다(Badge.jsx 주석 참고).
      // 굵기는 **등급이 정합니다**(EVENT_BADGE_SEV[*].weight). 값과 이유는 정본(src/data/event-severity.js) 한 곳에만 적습니다.
      //   ⚠ 숫자를 여기 옮겨 적지 마세요 — 이 줄에 「AI 판정 배지와 같은 700/600/400」이 적혀 있다가 실제로 두 번 낡았습니다.
      //   ⚠ AI 판정 배지와 **눈금을 맞추지 마세요.** 두 3단은 같은 단계가 아닙니다(미검증 = 판정 없음 · 주의 = 실제 이벤트).
      //   전에는 셋 다 medium(500) 고정이라 굵기가 등급을 전혀 말하지 않았습니다.
      ...z.type, fontWeight: s.weight || W.medium,
      transition: `color ${MO.fast} ${MO.standard}, box-shadow ${MO.fast} ${MO.standard}`,
      ...style,
    }}>
      {showIcon && (
        <span style={{ display: 'inline-flex', flexShrink: 0, pointerEvents: 'none' }}>
          <Icon name={s.icon} size={z.icon} color={s.tx} />
        </span>
      )}{shown}
    </span>
  );
}
