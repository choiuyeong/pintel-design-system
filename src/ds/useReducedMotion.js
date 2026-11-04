/**
 * 모션 저감을 쓰는 사용자인가 — **시간으로 만든 연출은 스스로 물어야 합니다.**
 *
 * 왜 파일이 따로인가: 전역 CSS 규칙(`prefers-reduced-motion`)은 **CSS 애니메이션·전환만** 줄입니다.
 *   「언제 나타날지」·「언제 사라질지」를 `setTimeout` 이 정하는 연출은 그 규칙이 닿지 않아,
 *   모션을 끄겠다고 설정한 사람에게도 그대로 움직입니다. 그래서 JS 쪽에도 같은 질문이 필요하고,
 *   **그 질문은 한 곳에만 있어야 합니다.**
 *
 * ⚠ 실제로 두 벌이 있었습니다(2026-09-28) — `useExitAnim` 의 사설 `prefersReduced()` 와
 *   `Library.jsx` 가 도착 연출을 고치며 새로 적은 것. 본문이 글자까지 같았고, 화면 파일은
 *   이미 `useExitAnim` 을 import 하고 있었는데도 못 보고 지나쳤습니다. 이 파일이 그 하나입니다.
 *   **화면 파일에 다시 적지 마세요.**
 *
 * ⚠ 호출 시점에 묻습니다(훅이 아닙니다). 설정을 **도중에** 바꾸는 것까지 따라가려면
 *   `matchMedia(...).addEventListener('change', …)` 가 필요한데, 우리 연출은 전부 마운트 때
 *   한 번 결정되므로 그 복잡도를 지금 들이지 않습니다.
 * ⚠ SSR·테스트처럼 `window` 가 없는 환경에서는 false 입니다(연출을 그대로 둡니다).
 */
export const prefersReducedMotion = () => typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
