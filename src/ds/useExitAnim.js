/**
 * 퇴장 모션을 위한 언마운트 지연 훅.
 *
 * 왜 필요한가: 우리 메뉴·팝오버는 `{open && <panel/>}` 로 그립니다. 닫히는 순간 **DOM 에서 사라져**
 *   퇴장 애니메이션이 재생될 시간이 없습니다. 그래서 등장은 부드럽고 퇴장은 툭 끊겼습니다
 *   (`pds-menu-out` 키프레임이 있는데도 실제로 쓰이는 곳이 1군데뿐이던 이유입니다).
 *   이 훅은 `open` 이 false 가 된 뒤에도 **애니메이션 길이만큼 DOM 에 남겨** 둡니다.
 *
 * 당근 Seed Design 의 모션 원칙과 맞물립니다: 매크로(면이 나타나고 사라지는) 모션은
 *   **등장과 퇴장에 다른 곡선**을 씁니다(`MO.enter` / `MO.exit`). 퇴장 곡선을 쓰려면
 *   퇴장하는 동안 요소가 살아 있어야 하고, 그것이 이 훅의 일입니다.
 *
 * 사용:
 *   const { render, closing } = useExitAnim(open, 250);
 *   if (!render) return null;
 *   <div style={{ animation: `pds-menu-${closing ? 'out' : 'in'} 250ms ${closing ? MO.exit : MO.enter} both` }}>
 *
 * ⚠ `ms` 는 실제 애니메이션 길이와 **같아야** 합니다. 짧으면 퇴장이 중간에 잘리고,
 *   길면 사라진 뒤에도 클릭을 먹는 투명한 판이 남습니다. MO 토큰 값을 그대로 넘기세요.
 *
 * ⚠ 접근성 — `prefers-reduced-motion` 을 존중합니다. 모션을 줄이기로 한 사용자에게는
 *   지연 없이 즉시 언마운트합니다(애니메이션을 기다릴 이유가 없습니다).
 */
import { useState, useEffect } from 'react';
import { prefersReducedMotion } from './useReducedMotion';

export function useExitAnim(open, ms) {
  const [render, setRender] = useState(Boolean(open));
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRender(true);
      setClosing(false);
      return undefined;
    }
    if (!render) return undefined;
    if (prefersReducedMotion()) {
      setRender(false);
      setClosing(false);
      return undefined;
    }
    setClosing(true);
    const t = setTimeout(() => { setRender(false); setClosing(false); }, ms);
    return () => clearTimeout(t);
  }, [open, render, ms]);

  return { render, closing };
}
