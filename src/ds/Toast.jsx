/**
 * Pintel DS 공용 컴포넌트 — Toast (id: toast-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useEffect } from 'react';
import { SP, R, TYPE, SEM, Z, MO, MO_MS } from '../data/tokens';
import { Icon } from '../components/icons';
import { MESSAGE_TONE } from './Message.jsx';

/**
 * 조작에 대한 짧은 피드백을 **띄웠다가 스스로 사라지는** 알림.
 *
 * ⚠ **톤은 `Message` 와 같은 표를 씁니다**(`MESSAGE_TONE`). 같은 「정보·주의·오류·성공」이
 *   토스트에서만 다른 색이면 사용자는 두 체계를 외워야 합니다.
 *   그래서 info 에 아이콘이 없는 것도 같습니다 — 세트에 info 글리프가 없습니다.
 *
 * ⚠ **스스로 사라지는 것이 이 컴포넌트의 일입니다**(규격: 3~5초). 화면이 타이머를 들고 있으면
 *   자리마다 시간이 달라집니다. 기본 4초이고, `duration={0}` 이면 사라지지 않습니다
 *   (오류처럼 **읽을 시간이 필요한 것**에만 쓰세요).
 *
 * ⚠ **쌓는 것은 화면이 합니다.** 여러 개가 겹칠 때 아래에서 위로 쌓는 것은 목록의 일이고,
 *   토스트 하나는 자기가 몇 번째인지 모릅니다 — `ToastStack` 이 그 자리를 채웁니다.
 *
 * ⚠ 보조기술에는 **비집고 들어가지 않습니다**(`role="status"` = polite). 화면 흐름을 방해하지
 *   않는 것이 규격의 성격이고, `alert`(assertive)로 두면 읽던 문장을 끊습니다.
 *
 * @param {string}   tone      'info' | 'caution' | 'error' | 'success'. 기본 info.
 * @param {ReactNode} children 메시지 한 줄
 * @param {number}   duration  사라지기까지 ms. 기본 4000. 0이면 유지합니다.
 * @param {function} onClose   사라질 때 부릅니다(목록에서 지우는 것은 화면 몫).
 */
export const TOAST_DURATION = 4000;

export function Toast({ tone = 'info', children, duration = TOAST_DURATION, onClose }) {
  const t = MESSAGE_TONE[tone] || MESSAGE_TONE.info;
  useEffect(() => {
    if (!duration || typeof onClose !== 'function') return undefined;
    const id = setTimeout(onClose, duration);
    // ⚠ 정리하지 않으면 이미 지운 토스트가 나중에 onClose 를 한 번 더 부릅니다.
    return () => clearTimeout(id);
  }, [duration, onClose]);
  return (
    <div
      role="status"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: SP[8],
        maxWidth: '420px',
        padding: `${SP[10]} ${SP[12]}`,
        background: SEM.background.elevatedAlternative,
        border: `1px solid ${SEM.line.solidAlternative}`,
        borderLeft: `3px solid ${t.color}`,
        borderRadius: R[8],
        // 떠 있는 표면이라 부양 그림자를 씁니다(축의 overlay 단).
        boxShadow: SEM.shadow.overlay,
        // 쌓는 자리가 pointerEvents:none 이라 토스트가 **자기 클릭을 되찾아야** 합니다.
        pointerEvents: 'auto',
        animation: `pds-toast-in ${MO.fast} ${MO.enter} both`,
      }}
    >
      {t.icon ? <Icon name={t.icon} size={16} color={t.color} /> : null}
      <span style={{ ...TYPE.label1, color: SEM.label.normal, minWidth: 0 }}>{children}</span>
    </div>
  );
}

/**
 * 토스트를 **쌓는 자리**. 화면 모서리에 고정되고, 새 것이 규격대로 아래에서 위로 쌓입니다.
 *
 * ⚠ 이 자리는 **떠 있는 층**이라 z 를 토큰에서 받습니다(`Z.toast`) — 숫자를 적으면 어느 날
 *   모달 밑으로 들어갑니다.
 * ⚠ `pointerEvents: 'none'` 인 이유: 토스트가 덮은 자리의 버튼이 눌리지 않으면
 *   「화면이 멈췄다」로 읽힙니다. 토스트 자신만 클릭을 받습니다.
 *
 * @param {string}    placement 'bottom-right'(기본) | 'top-center'. 규격이 정한 두 자리입니다.
 * @param {ReactNode} children  Toast 들
 */
export const TOAST_PLACEMENT = {
  'bottom-right': { bottom: SP[24], right: SP[24], alignItems: 'flex-end', flexDirection: 'column-reverse' },
  'top-center': { top: SP[24], left: '50%', transform: 'translateX(-50%)', alignItems: 'center', flexDirection: 'column' },
};

export function ToastStack({ placement = 'bottom-right', children }) {
  const p = TOAST_PLACEMENT[placement] || TOAST_PLACEMENT['bottom-right'];
  return (
    <div
      style={{
        position: 'fixed', zIndex: Z.toast,
        display: 'flex', gap: SP[8],
        pointerEvents: 'none',
        ...p,
      }}
    >
      {children}
    </div>
  );
}

/** 등장 모션의 길이 — 키프레임은 index.css 의 `pds-toast-in` 입니다.
 *  ⚠ 키프레임을 여기서 **문자열로 들고 있지 않습니다.** 그러면 누군가 `<style>` 에 주입해 줘야 하고,
 *    안 하면 애니메이션이 조용히 사라집니다. CSS 에 두면 공용을 import 하는 것만으로 살아 있습니다. */
export const TOAST_IN_MS = MO_MS.fast;
