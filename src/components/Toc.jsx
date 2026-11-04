/**
 * 목차(Table of contents) — 문서 페이지 오른쪽 열.
 *
 * 왜 레이아웃의 일부인가: 당근 Seed 의 foundations 페이지를 실측해 보면
 *   좌측 내비 216 · 본문 1112 · **우측 목차 200** 으로 셸이 1540 이고, 좌 216 과 우 200 이
 *   서로 상쇄해 **본문이 뷰포트 정중앙**에 섭니다. 목차가 없으면 본문은 사이드바 절반만큼
 *   오른쪽으로 치우칩니다(우리 실측 140px). 즉 이건 장식이 아니라 균형을 맞추는 열입니다.
 *
 * 제목은 DOM 에서 읽습니다 — 문서 본문이 47화면·112문서에 흩어져 있어 각 페이지가 목차를
 *   따로 선언하게 하면 선언과 실제가 어긋납니다(그 문제를 check:cmpuse 로 이미 겪었습니다).
 *   실제로 렌더된 `h2` 를 읽으면 어긋날 수가 없습니다.
 */
import { useEffect, useState } from 'react';
import { SP, TYPE, W, SEM, T, R, STATE, MO } from '../data/tokens';
// ⚠ 목차 점프도 **JS 가 값을 지정**하는 자리라 전역 CSS 저감이 닿지 않습니다(아래 onClick).
import { prefersReducedMotion } from '../ds/useReducedMotion';

export function Toc({ routeKey, enabled = true }) {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(0);

  // 제목 수집 — 라우트가 바뀌면 다시 읽습니다.
  //   렌더 직후에는 아직 섹션이 안 붙어 있을 수 있어 한 번 더 늦게 읽습니다(탭 전환 시 빈 목차 방지).
  useEffect(() => {
    const read = () => {
      if (!enabled) { setItems([]); return; }
      const main = document.querySelector('.ds-main');
      if (!main) return;
      const hs = [...main.querySelectorAll('h2')].filter((el) => el.textContent.trim());
      setItems(hs.map((el) => ({ el, text: el.textContent.trim() })));
    };
    read();
    const t1 = setTimeout(read, 250);
    const t2 = setTimeout(read, 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [routeKey, enabled]);

  // 스크롤 추적 — 지금 보고 있는 섹션을 표시합니다.
  //   기준선을 본문 위쪽에서 조금 내린 곳(120px)에 두는 이유: 제목이 화면 맨 위에 닿는 순간이 아니라
  //   **읽기 시작하는 순간** 활성으로 바뀌어야 자연스럽습니다.
  useEffect(() => {
    // 스크롤 주체는 **페이지** 입니다(스크롤바가 창 맨 오른쪽에 서도록) — 리스너는 window 에 붙입니다.
    if (items.length === 0) return undefined;
    const onScroll = () => {
      // 기준선은 sticky 헤더 아래에서 잽니다 — 헤더에 가려진 제목을 "읽고 있다"고 보면 안 됩니다.
      const headBottom = document.querySelector('.ds-header')?.getBoundingClientRect().bottom || 0;
      const line = headBottom + 120;
      let i = 0;
      items.forEach((it, n) => { if (it.el.getBoundingClientRect().top <= line) i = n; });
      setActive(i);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  // 래퍼(nav)는 **항상** 렌더합니다 — 폭이 애니메이션으로 접히고 펴지려면 요소가 있어야 합니다.
  //   조건부 렌더로 없애면 목차가 툭 사라지고 셸 전환만 남아 어긋나 보입니다.
  //   폭은 App 이 --ds-toc-w 로 정하고(문서 200 · 화면 탭 0), 내용은 아래에서 조건부로 그립니다.
  //   항목이 하나뿐이면 목차가 정보를 주지 않으므로 내용을 비웁니다.
  const show = items.length >= 2;

  return (
    <nav className="ds-toc" aria-label="이 페이지의 목차" aria-hidden={show ? undefined : 'true'}>
      {show && (
      <>
      <div style={{ ...TYPE.caption1, fontWeight: W.medium, color: SEM.label.assistive, padding: `0 ${SP[12]} ${SP[8]}` }}>
        목차
      </div>
      {items.map((it, i) => (
        <button
          key={`${it.text}-${i}`}
          type="button"
          className="ds-toc-item"
          aria-current={i === active ? 'true' : undefined}
          onClick={() => it.el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })}
          style={{
            '--pds-toc-ring': STATE.focusColor,
            display: 'block', width: '100%', textAlign: 'left',
            padding: `${SP[6]} ${SP[12]}`,
            ...TYPE.caption1,
            fontWeight: i === active ? W.semibold : W.regular,
            color: i === active ? SEM.label.normal : SEM.label.assistive,
            // 활성 표시는 왼쪽 세로선 — Seed 와 같은 방식입니다. 배경을 깔면 폭이 좁아 답답해 보입니다.
            borderLeft: `2px solid ${i === active ? T.primary : SEM.line.divider}`,
            background: 'transparent',
            borderRadius: `0 ${R[4]} ${R[4]} 0`,
            cursor: 'pointer',
            transition: `color ${MO.fast} ${MO.standard}, border-color ${MO.fast} ${MO.standard}`,
          }}
        >
          {it.text}
        </button>
      ))}
      </>
      )}
    </nav>
  );
}
