/**
 * Pintel DS 공용 컴포넌트 — Popover (id: present-popover)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useEffect, useRef, useState } from 'react';
import { SP, R, SEM, Z, MO } from '../data/tokens';

/**
 * 앵커에 붙어 뜨는 **기반 오버레이**.
 *
 * ⚠ **규격이 이것을 기반이라고 못박았습니다** — Menu · Select · Autocomplete · Filter 패널이
 *   전부 이 패턴의 특수형입니다. 목적이 분명하면 전용 공용을 쓰고, 「클릭하면 뜨는 임의 내용」
 *   (빠른 상세 카드 · 설정 팝)일 때만 이것을 직접 씁니다.
 *
 * ⚠ **표면을 여기서 한 번만 정합니다**(`POPOVER_SURFACE`). 정리 전에는 떠 있는 표면이 셋으로
 *   갈려 있었습니다 — ContextMenu 는 `#1E2229`(팔레트 밖 하드코딩) · Select 드롭다운은
 *   `elevatedNormal` · 규격은 `#1a1a1a`. 같은 「떠 있는 판」이 화면마다 다른 밝기였습니다.
 *   Tooltip·Popup 도 이 표면을 가져다 씁니다.
 *   ⚠ ContextMenu·Select 를 이 표면으로 옮기는 것은 **화면 시각이 바뀌는 일**이라 따로 합니다.
 *
 * ⚠ **화살표는 테두리까지 흉내 내지 않습니다.** 마름모를 회전시켜 두 변만 테두리 색으로 칠하면
 *   모서리에서 선이 어긋납니다. 여기서는 판과 같은 배경의 마름모에 **두 변만** 테두리를 주고
 *   판 쪽으로 1px 밀어 이음매를 덮습니다.
 *
 * ⚠ **경계 플립은 열릴 때 한 번만 잽니다.** 스크롤·리사이즈마다 다시 재면 관제 화면처럼
 *   끊임없이 갱신되는 화면에서 레이아웃 계산이 계속 돕니다. 열린 뒤 화면이 움직이면
 *   그대로 둡니다 — 팝오버는 짧게 열렸다 닫히는 것이라 그 편이 값쌉니다.
 *
 * ⚠ 바깥 클릭과 Esc 로 닫습니다(규격). **닫는 책임을 화면에 떠넘기지 마세요** — 자리마다
 *   다르게 구현되면 어떤 팝오버는 Esc 가 안 듣습니다.
 *
 * @param {boolean}   open       열림 여부(제어 컴포넌트)
 * @param {function}  onClose    바깥 클릭·Esc 에서 부릅니다
 * @param {string}    placement  'bottom'(기본) | 'top' | 'left' | 'right'
 * @param {boolean}   arrow      방향 화살표. 기본 true
 * @param {ReactNode} anchor     기준이 되는 요소(버튼 등). 이 자리에 그대로 렌더합니다
 * @param {ReactNode} children   판 안에 들어갈 내용
 * @param {number}    width      판 너비(px). 생략하면 내용에 맞춥니다
 * @param {string}    look       'default'(불투명 표면 · 화살표) | 'glass'(지도 · 영상 위 유리 — 테 없음 · R16 · 화살표 없음 ·
 *                               투명도 줄이기는 .pds-glass 가 불투명 면으로). Switch · Segmented 의 look 과 같은 축 이름 · 같은 뜻(iOS 결).
 *                               2026-11-18 GIS 눕혀 보기 시안 「고르기 목록도 위 유리처럼 iOS로 맞춰줘」 · ⚠ 오너 확인 대기(쓰는 곳 시안 한 곳).
 *                               ⚠ 스타일 객체를 받는 칸(surface)으로 냈다가 단어 값 축으로 접었습니다 — 아무 스타일이나 받으면 화면마다
 *                               재질을 고르게 됩니다(DataTable surface → variant 2026-11-04 와 같은 이유 · 코치 K-47).
 */
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** 유리 표면(look 'glass') — 짙은 바탕 60%(위 막대 50% 보다 한 단 짙게 — 글자가 많은 판 · 78% 는 같은 날 결과물 리뷰가 「위 유리처럼이 아니라 무겁다」로 예측) + 위가 조금 밝은 흰 결(9 → 3%) · 흐림 20 · 채도 180% ·
 *  떠 있는 판 그림자 · 테 없음 · 모서리 16. 지도 위 유리(Library gisMapGlass)와 같은 결 — ⚠ 흰 결 9 → 3% 는 축 없는 흰 알파입니다(CLAUDE.md WPF 절). */
const GLASS_FILTER = 'blur(20px) saturate(180%)';
export const POPOVER_GLASS = {
  background: `linear-gradient(180deg, ${hexA(SEM.static.white, 0.09)}, ${hexA(SEM.static.white, 0.03)}), ${hexA(SEM.background.normalAlternative, 0.6)}`,
  backdropFilter: GLASS_FILTER, WebkitBackdropFilter: GLASS_FILTER,
  border: 'none',
  borderRadius: R[16],
  boxShadow: SEM.shadow.overlay,
  '--pds-glass-solid': SEM.background.elevatedNormal, '--pds-glass-line': SEM.line.border,
};

export const POPOVER_SURFACE = {
  background: SEM.background.normalNormal,
  border: `1px solid ${SEM.line.solidAlternative}`,
  borderRadius: R[8],
  boxShadow: SEM.shadow.overlay,
};

/** 앵커와 판 사이 간격 · 화살표 한 변 — 규격값이고 우리 축 안입니다. */
export const POPOVER_GAP = SP[8];
export const POPOVER_ARROW = 8;

const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** 판을 앵커 기준 어디에 둘지 — 바깥 여백으로만 표현합니다(변환을 쓰면 화살표가 같이 흔들립니다). */
function panelBox(placement) {
  switch (placement) {
    case 'top': return { bottom: `calc(100% + ${POPOVER_GAP})`, left: '50%', transform: 'translateX(-50%)' };
    case 'left': return { right: `calc(100% + ${POPOVER_GAP})`, top: '50%', transform: 'translateY(-50%)' };
    case 'right': return { left: `calc(100% + ${POPOVER_GAP})`, top: '50%', transform: 'translateY(-50%)' };
    default: return { top: `calc(100% + ${POPOVER_GAP})`, left: '50%', transform: 'translateX(-50%)' };
  }
}

/** 화살표 — 판의 반대편 변에 붙어 앵커를 가리킵니다. */
function arrowBox(placement) {
  const half = `-${POPOVER_ARROW / 2}px`;
  const base = { position: 'absolute', width: `${POPOVER_ARROW}px`, height: `${POPOVER_ARROW}px`, background: SEM.background.normalNormal, transform: 'rotate(45deg)' };
  const line = `1px solid ${SEM.line.solidAlternative}`;
  switch (placement) {
    case 'top': return { ...base, bottom: half, left: '50%', marginLeft: half, borderRight: line, borderBottom: line };
    case 'left': return { ...base, right: half, top: '50%', marginTop: half, borderTop: line, borderRight: line };
    case 'right': return { ...base, left: half, top: '50%', marginTop: half, borderBottom: line, borderLeft: line };
    default: return { ...base, top: half, left: '50%', marginLeft: half, borderTop: line, borderLeft: line };
  }
}

export function Popover({ open = false, onClose, placement = 'bottom', arrow = true, anchor, children, width, look = 'default' }) {
  const hostRef = useRef(null);
  const panelRef = useRef(null);
  const [side, setSide] = useState(placement);

  // 열릴 때 한 번만 — 넘치면 반대쪽으로 뒤집습니다(위 머리말 참고).
  useEffect(() => {
    if (!open) { setSide(placement); return; }
    const el = panelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const over = r.top < 0 || r.left < 0
      || r.bottom > window.innerHeight || r.right > window.innerWidth;
    if (over) setSide(OPPOSITE[placement] || 'bottom');
  }, [open, placement]);

  // 바깥 클릭 · Esc — 닫는 규칙은 공용이 가집니다(위 머리말 참고).
  useEffect(() => {
    if (!open || typeof onClose !== 'function') return undefined;
    const onDown = (e) => { if (hostRef.current && !hostRef.current.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <span ref={hostRef} style={{ position: 'relative', display: 'inline-flex' }}>
      {anchor}
      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          className={look === 'glass' ? 'pds-glass' : undefined}
          style={{
            position: 'absolute', zIndex: Z.popover,
            ...panelBox(side),
            ...POPOVER_SURFACE,
            ...(look === 'glass' ? POPOVER_GLASS : null),
            ...(width ? { width: `${width}px` } : null),
            padding: SP[12],
            animation: `pds-pop-in ${MO.fast} ${MO.enter} both`,
          }}
        >
          {arrow && look !== 'glass' ? <span style={arrowBox(side)} /> : null}
          {children}
        </div>
      ) : null}
    </span>
  );
}
