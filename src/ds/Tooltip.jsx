/**
 * Pintel DS 공용 컴포넌트 — Tooltip (id: present-tooltip)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { SP, TYPE, SEM, Z, MO } from '../data/tokens';
import { POPOVER_SURFACE, POPOVER_GAP } from './Popover.jsx';

/**
 * 호버·포커스에 **잠깐** 뜨는 짧은 설명.
 *
 * ⚠ **표면은 Popover 에서 가져옵니다**(`POPOVER_SURFACE`). 말풍선만 다른 밝기면 같은 화면에서
 *   떠 있는 판이 두 종류로 보입니다 — 규격도 둘 다 `#1a1a1a` / `#2e2e2e` / 8px 입니다.
 *
 * ⚠ **키보드에도 떠야 합니다.** 호버에만 반응하면 마우스를 쓰지 않는 사람에게는 없는 기능입니다
 *   (규격도 「호버 또는 키보드 포커스」라고 적고 있습니다).
 *
 * ⚠ **지연은 들어올 때만**입니다(기본 300ms). 나갈 때도 기다리면 커서가 지나간 자리마다
 *   말풍선이 남아 화면을 덮습니다.
 *
 * ⚠ **클릭을 먹지 않습니다**(`pointerEvents: 'none'`). 말풍선이 대상 위에 걸치면 그 버튼이
 *   눌리지 않는데, 사용자에게는 「버튼이 고장났다」로 보입니다.
 *
 * ⚠ 보조기술에는 `aria-describedby` 로 **설명으로** 붙입니다 — 이름(label)이 아니라 설명입니다.
 *   이름을 말풍선으로 주면 버튼에 이름이 두 개가 됩니다.
 *
 * ⚠ 긴 글을 넣지 마세요. 최대 너비 220px 에서 줄바꿈하고, 그보다 길어질 말이면 Popover 입니다.
 *
 * @param {ReactNode} content    말풍선 내용(짧은 한두 줄)
 * @param {string}    placement  'top'(기본) | 'bottom' | 'left' | 'right'
 * @param {number}    delay      뜨기까지 ms. 기본 300. 0이면 즉시.
 * @param {ReactNode} children   대상 요소 — 이 자리에 그대로 렌더합니다
 */
export const TOOLTIP_DELAY = 300;
export const TOOLTIP_MAX_WIDTH = 220;

const POS = {
  top: { bottom: `calc(100% + ${POPOVER_GAP})`, left: '50%', transform: 'translateX(-50%)' },
  bottom: { top: `calc(100% + ${POPOVER_GAP})`, left: '50%', transform: 'translateX(-50%)' },
  left: { right: `calc(100% + ${POPOVER_GAP})`, top: '50%', transform: 'translateY(-50%)' },
  right: { left: `calc(100% + ${POPOVER_GAP})`, top: '50%', transform: 'translateY(-50%)' },
};

export function Tooltip({ content, placement = 'top', delay = TOOLTIP_DELAY, children }) {
  const [on, setOn] = useState(false);
  const timer = useRef(null);
  const id = useId();

  const show = () => {
    if (!delay) { setOn(true); return; }
    timer.current = setTimeout(() => setOn(true), delay);
  };
  // 나갈 때는 기다리지 않습니다(위 머리말). 예약된 타이머도 함께 버립니다 —
  //   안 버리면 커서가 떠난 뒤에 말풍선이 뒤늦게 뜹니다.
  const hide = () => { clearTimeout(timer.current); setOn(false); };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={on ? id : undefined}
    >
      {children}
      {on && content != null ? (
        <span
          id={id}
          role="tooltip"
          style={{
            position: 'absolute', zIndex: Z.tooltip,
            ...POS[placement] || POS.top,
            ...POPOVER_SURFACE,
            padding: `${SP[8]} ${SP[12]}`,
            maxWidth: `${TOOLTIP_MAX_WIDTH}px`,
            width: 'max-content',
            ...TYPE.label1,
            color: SEM.label.normal,
            pointerEvents: 'none',
            animation: `pds-pop-in ${MO.fast} ${MO.enter} both`,
          }}
        >{content}</span>
      ) : null}
    </span>
  );
}
