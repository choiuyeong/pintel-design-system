/**
 * Pintel DS 공용 컴포넌트 — Push badge (id: feedback-pushbadge)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, R, W, TYPE, SEM } from '../data/tokens';

/**
 * 아이콘·메뉴·탭 위에 겹쳐 「미확인이 있다」를 말하는 작은 표식.
 *
 * ⚠ **0이면 아무것도 그리지 않습니다**(규격). 「0」을 띄우는 배지는 확인할 것이 없다는 뜻인데
 *   눈에는 여전히 표식으로 보여, 훑는 사람이 매번 다시 확인하게 만듭니다.
 *
 * ⚠ **99를 넘으면 `99+`**, 그리고 최소 너비 18을 유지합니다 — 한 자리 수에서 배지가 찌그러지지
 *   않게 하는 값입니다(규격).
 *
 * ⚠ **높이 18은 클릭 높이 축(24·32·36·40)이 아닙니다.** 이건 누르는 것이 아니라 **표식**이고,
 *   누르는 것은 배지가 얹힌 아이콘·메뉴입니다. 18을 CH 축에 넣지 마세요.
 *   (공용 Switch 의 트랙 22·18 이 같은 이유로 축 밖입니다.)
 *
 * ⚠ **겹치려면 부모가 `position: relative` 여야 합니다.** 기본은 겹치기(`overlay`)이고,
 *   메뉴 라벨 옆에 나란히 둘 때는 `overlay={false}` 로 흐름 안에 놓습니다.
 *
 * ⚠ 색은 **두 가지뿐**입니다: 기본은 Primary(새 알림), 위험·긴급만 error.
 *   여기서 세 번째 색을 만들지 마세요 — 등급은 이벤트 배지(EventBadge)가 말합니다.
 *
 * ⚠ 보조기술에는 **숫자를 읽어 줍니다**(`role="status"`). 배지는 색과 자리로만 말하는데,
 *   화면을 못 보는 사람에게는 그 둘이 없습니다. 갱신도 함께 읽히도록 status 로 둡니다.
 *
 * @param {string}   variant   'count'(숫자) | 'dot'(발생 여부만). 기본 count.
 * @param {number}   count     미확인 개수. 0이면 렌더하지 않습니다(count 변형).
 * @param {string}   tone      'primary'(기본) | 'error'(위험·긴급)
 * @param {boolean}  overlay   아이콘 위에 겹칠지. 기본 true(부모가 relative 여야 합니다).
 * @param {boolean}  bordered  어두운 패널 위 대비용 1px 테두리. 기본 true(규격의 「적용 가능」).
 * @param {string}   ariaLabel 보조기술에 읽힐 말. 기본은 개수(또는 '새 알림').
 */
export const PUSH_BADGE = {
  dot: 8,
  height: 18,
  max: 99,
};

export const PUSH_TONE = {
  primary: T.primary,
  error: T.error,
};

export function PushBadge({
  variant = 'count', count = 0, tone = 'primary',
  overlay = true, bordered = true, ariaLabel,
}) {
  const bg = PUSH_TONE[tone] || PUSH_TONE.primary;
  const isDot = variant === 'dot';
  // 확인할 것이 없으면 자리도 차지하지 않습니다(위 머리말).
  if (!isDot && !(count > 0)) return null;
  const text = count > PUSH_BADGE.max ? `${PUSH_BADGE.max}+` : String(count);
  const box = isDot
    ? { width: `${PUSH_BADGE.dot}px`, height: `${PUSH_BADGE.dot}px` }
    : { minWidth: `${PUSH_BADGE.height}px`, height: `${PUSH_BADGE.height}px`, padding: `0 ${SP[4]}` };
  return (
    <span
      role="status"
      aria-label={ariaLabel || (isDot ? '새 알림' : `미확인 ${text}건`)}
      style={{
        ...(overlay
          // 아이콘의 오른쪽 위 모서리에 걸칩니다(규격의 top/right −4).
          //   ⚠ 음수는 SP 로 표현할 수 없어 토큰 값에 부호만 붙입니다(레포의 음수 margin 과 같은 처리).
          ? { position: 'absolute', top: `-${SP[4]}`, right: `-${SP[4]}`, zIndex: 1 }
          : null),
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        boxSizing: 'border-box',
        ...box,
        background: bg,
        // 알약입니다 — 반지름은 높이의 절반이라 R 스케일의 칸이 아니라 형태의 결과입니다.
        borderRadius: R.full,
        border: bordered ? `1px solid ${SEM.line.solidAlternative}` : undefined,
        color: SEM.static.white,
        ...TYPE.caption2,
        fontWeight: W.bold,
        // 숫자가 상자 높이를 늘리지 않도록 줄높이를 상자에 맞춥니다.
        lineHeight: 1,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >{isDot ? null : text}</span>
  );
}
