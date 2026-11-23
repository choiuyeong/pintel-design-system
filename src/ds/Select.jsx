/**
 * Pintel DS 공용 컴포넌트 — Select (id: control-select)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 왜 공용인가 — `check:pattern` 신설 후보 1순위였습니다. 화면 5곳이 각자 콤보를 다시 그리고 있었고,
 *   공용 조립 검증 화면 두 곳(전광판 4안 · 이벤트 표시 설정 대리 2)이 **이것 때문에 기능을 못 넣었습니다**.
 *   읽기 전용 배지로 대체하면 "등급을 정하는 창"에서 등급을 못 바꾸게 됩니다 — 조립이 아니라 기능 누락입니다.
 *
 * 규격 = shadcn/ui Select (색·타이포만 우리 토큰)
 *   트리거: 단일 높이 · 좌측 값 · 우측 chevron(회전) · 테두리 1px · radius 6.
 *   목록: 트리거 아래 4px · 같은 폭 · 선택 항목에 체크 표시 · Escape/바깥 클릭으로 닫힘.
 *   Radix 를 쓰지 않으므로 포커스·키보드·바깥 클릭을 직접 구현합니다(아래 주석 참고).
 *
 * ⚠ 목록은 **portal 로 document.body 에 렌더합니다.** 이유가 있습니다 —
 *   콤보는 대부분 표 셀 안에 들어가고, 표는 스크롤 컨테이너(overflow:auto) 안에 있습니다.
 *   목록을 제자리에 그리면 그 컨테이너에 **잘립니다**(실제로 잘렸고, 이벤트 표시 설정 원안이
 *   같은 이유로 툴팁 때문에 표에 스크롤을 못 걸었습니다). portal + fixed 로 그리면 어디에 놓여도 안 잘립니다.
 *   아래 공간이 부족하면 위로 뒤집습니다.
 *
 * 화면이 요구해서 넣은 것 — `options[].dot`
 *   관제 화면의 콤보는 대부분 "값 + 상태색"입니다(알람 등급 · 위험도 · 연동 상태).
 *   색 칩을 못 담으면 화면이 콤보를 다시 그리게 되므로 공용이 받습니다.
 *   ⚠ 색만으로 구분하지 않도록 라벨을 항상 함께 렌더합니다(색맹 접근성).
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { useExitAnim } from './useExitAnim';
import { createPortal } from 'react-dom';
import { SP, SEM, TYPE, W, T, MO, MO_MS, Z, R, STATE } from '../data/tokens';

export const SELECT_SIZE = {
  sm: { key: 'sm', h: 26, type: TYPE.caption1, px: SP[8], icon: 12, radius: '5px' },
  default: { key: 'default', h: 32, type: TYPE.caption1, px: SP[8], icon: 14, radius: '6px' },
  lg: { key: 'lg', h: 36, type: TYPE.label1, px: SP[12], icon: 16, radius: '6px' },
};

function Chevron({ size, color, open }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true"
      style={{
        flexShrink: 0,
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: `transform ${MO.normal} ${MO.enter}`,
      }}
    >
      <path d="M2.5 4.5L6 8l3.5-3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * @param value      선택된 값(options[].value 와 대조)
 * @param options    [{ value, label, dot? }] — dot 은 상태색(관제 콤보의 기본형)
 * @param onChange   (value) => void. 없으면 읽기 전용으로 렌더합니다(열리지 않음).
 * @param size       'sm' | 'default' | 'lg' (기본 default)
 * @param disabled   비활성 — 값은 보이지만 열리지 않습니다(숨김 행의 등급 등)
 * @param placeholder 값이 없을 때 표시(보조 색)
 * @param width      트리거 폭. 미지정 시 부모를 채웁니다('100%')
 * @param ariaLabel  라벨이 화면에 없을 때(표 셀 안 콤보) 반드시 지정하세요
 * @param variant    바탕 무게 — 'default'(가장 깊은 바탕 · 불투명) | 'subtle'(옅은 반투명 채움 fill.alternative + 투명형 테 line.normalAlternative)
 *                   ⚠ 이름이 tone 이 아닌 이유: 공용에서 tone 은 색 · 의미 축입니다(Badge · Framed · Message · Toast · PushBadge) — 처음 tone 으로 냈다가 같은 날 정정(DESIGN.md 「공용 prop 이름」).
 *                   disabled 바탕은 variant 와 무관하게 elevatedNormal(불투명) · 테두리는 variant 를 따릅니다.
 *                   subtle 은 유리 · 밝아지는 판 위에서 고르기만 짙은 칸으로 튀지 않게 할 때 씁니다 — 호출부에서 background 를 덮지 말고 이 축을 쓰세요
 *                   (2026-11-04 NVR UI 프리셋 · 투어 · AUX 유리 판 「여기 더 연하게 해 줘」 — 그 판에서 남은 가장 짙은 덩어리가 이 고르기였음). 기본값은 그대로입니다.
 */
export function Select({
  value, options = [], onChange, size = 'default',
  disabled = false, placeholder = '선택', width, ariaLabel, variant = 'default', style,
}) {
  const z = SELECT_SIZE[size] || SELECT_SIZE.default;
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const listRef = useRef(null);
  const interactive = typeof onChange === 'function' && !disabled;
  const cur = options.find((o) => o.value === value);

  const [box, setBox] = useState(null);   // portal 목록의 화면 좌표(fixed)
  // 퇴장 모션 — 닫힌 뒤에도 애니메이션 길이만큼 DOM 에 남깁니다(그러지 않으면 퇴장이 툭 끊깁니다).
  //   MOTION.normal(250) 과 **같은 값**을 넘겨야 합니다 — 아래 animation 도 같은 토큰을 씁니다.
  const { render: listRender, closing } = useExitAnim(open, MO_MS.normal);

  // 트리거 위치를 재서 목록 좌표를 잡습니다. 아래가 좁으면 위로 뒤집습니다.
  const place = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const need = Math.min(options.length * 26 + 10, 260);
    const below = window.innerHeight - r.bottom;
    const up = below < need && r.top > need;
    setBox({ left: r.left, width: r.width, top: up ? undefined : r.bottom + 4, bottom: up ? window.innerHeight - r.top + 4 : undefined, up });
  }, [options.length]);

  // 바깥 클릭·Escape 로 닫기 — Radix 가 없으므로 직접 답니다.
  //  열려 있을 때만 리스너를 답니다(닫힌 콤보 수십 개가 문서 리스너를 물고 있으면 낭비입니다).
  //  스크롤·리사이즈에는 좌표를 다시 잡습니다 — portal 은 fixed 라 컨테이너가 움직이면 따라가지 않습니다.
  //  scroll 은 capture 로 받습니다(표 내부 스크롤러는 버블링하지 않습니다).
  useEffect(() => {
    if (!open) return undefined;
    place();
    const onDoc = (e) => {
      if (ref.current && ref.current.contains(e.target)) return;
      if (listRef.current && listRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, place]);

  const pick = (v) => { setOpen(false); if (typeof onChange === 'function') onChange(v); };

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex', width: width || '100%', minWidth: 0, ...style }}>
      <span
        className={interactive ? 'pds-select' : undefined}
        role={interactive ? 'combobox' : undefined}
        aria-expanded={interactive ? open : undefined}
        aria-label={ariaLabel}
        aria-disabled={disabled ? 'true' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={interactive ? () => setOpen((v) => !v) : undefined}
        onKeyDown={interactive ? (e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); }
        } : undefined}
        style={{
          '--pds-select-ring': STATE.focusColor,
          '--pds-select-hover': SEM.line.solidNormal,
          display: 'inline-flex', alignItems: 'center', gap: SP[4],
          width: '100%', minWidth: 0, height: `${z.h}px`, boxSizing: 'border-box',
          padding: `0 ${SP[4]} 0 ${z.px}`,
          background: disabled ? SEM.background.elevatedNormal : variant === 'subtle' ? SEM.fill.alternative : SEM.background.elevatedAlternative,
          border: `1px solid ${open ? T.primaryStrong : variant === 'subtle' ? SEM.line.normalAlternative : SEM.line.solidAlternative}`,
          borderRadius: z.radius, outline: 'none',
          cursor: interactive ? 'pointer' : 'default',
          ...z.type, color: disabled ? SEM.label.disable : SEM.label.normal,
          transition: `border-color ${MO.fast} ${MO.standard}, box-shadow ${MO.fast} ${MO.standard}`,
        }}
      >
        {cur?.dot && (
          <span style={{
            width: '8px', height: '8px', borderRadius: R[2], flexShrink: 0,
            background: disabled ? SEM.line.solidNormal : cur.dot,
          }} />
        )}
        <span style={{
          flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: cur ? 'inherit' : SEM.label.assistive,
        }}>{cur ? cur.label : placeholder}</span>
        <Chevron size={z.icon} color={open ? T.primaryStrong : SEM.label.assistive} open={open} />
      </span>

      {listRender && box && createPortal((
        <span
          ref={listRef}
          role="listbox"
          style={{
            position: 'fixed', left: `${box.left}px`, zIndex: Z.dropdown,
            ...(box.up ? { bottom: `${box.bottom}px` } : { top: `${box.top}px` }),
            minWidth: `${box.width}px`, maxHeight: '260px', overflowY: 'auto', boxSizing: 'border-box',
            display: 'flex', flexDirection: 'column', gap: '1px', padding: SP[4],
            background: SEM.background.elevatedNormal,
            border: `1px solid ${SEM.line.solidAlternative}`, borderRadius: R[6],
            boxShadow: SEM.shadow.overlay,
            // 여는 트리거 쪽에서 자라납니다 — 위로 열리면(-up) 아래에서 올라옵니다.
            //   당근 Seed 모션: 매크로(면이 나타나고 사라지는) 모션은 **등장·퇴장 곡선이 다릅니다**
            //   (MO.enter / MO.exit). 길이는 둘 다 MO.normal 로 같고 **곡선이 비대칭을 만듭니다** —
            //   Seed 가 주는 것이 곡선의 비대칭이고 길이의 비대칭은 아닙니다.
            transformOrigin: box.up ? 'bottom left' : 'top left',
            animation: `pds-menu-${closing ? 'out' : 'in'}${box.up ? '-up' : ''} ${MO.normal} ${closing ? MO.exit : MO.enter} both`,
            // 닫히는 중에는 클릭을 먹지 않게 합니다 — 사라지는 판이 아래를 가리면 안 됩니다.
            pointerEvents: closing ? 'none' : undefined,
            fontFamily: T.font,   /* portal 은 body 직속이라 부모 폰트를 못 물려받습니다 */
          }}
        >
          {options.map((o) => {
            const on = o.value === value;
            return (
              <span
                key={o.value}
                className="pds-select-item"
                role="option"
                aria-selected={on}
                onClick={() => pick(o.value)}
                style={{
                  display: 'flex', alignItems: 'center', gap: SP[8],
                  padding: `${SP[4]} ${SP[8]}`, borderRadius: R[4], cursor: 'pointer',
                  whiteSpace: 'nowrap', ...z.type,
                  color: on ? SEM.label.normal : SEM.label.alternative,
                  fontWeight: W.regular,   // 선택 표시는 배경 틴트 + 우측 체크가 합니다(shadcn 도 굵기 클래스 없음)
                  background: on ? `${T.primary}2b` : 'transparent',
                }}
              >
                {o.dot && <span style={{ width: '8px', height: '8px', borderRadius: R[2], flexShrink: 0, background: o.dot }} />}
                <span style={{ flex: 1, minWidth: 0 }}>{o.label}</span>
                {/* 선택 표시는 배경만으로 두지 않습니다 — 배경 틴트는 hover 와 혼동됩니다 */}
                {on && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M2.5 6.5L5 9l4.5-5.5" stroke={T.primaryStrong} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            );
          })}
        </span>
      ), document.body)}
    </span>
  );
}
