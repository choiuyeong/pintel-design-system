/**
 * Pintel DS 공용 컴포넌트 — Autocomplete (id: present-autocomplete)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { T, SP, R, W, TYPE, SEM, Z, MO } from '../data/tokens';
import { SearchField } from './SearchField.jsx';
import { POPOVER_SURFACE } from './Popover.jsx';

/**
 * 입력하는 동안 **맞는 것을 아래에 깔아 주는** 입력.
 *
 * ⚠ **조각을 새로 만들지 않았습니다** — 입력은 공용 `SearchField`, 목록 판은 `POPOVER_SURFACE`.
 *   규격도 Autocomplete 를 「Popover 의 특수형」이라고 적고 있습니다. 여기서 입력 상자를 다시
 *   그리면 같은 검색 입력이 화면에 두 종류가 됩니다.
 *
 * ⚠ **디바운스는 공용이 듭니다**(기본 250ms). 화면이 들면 자리마다 호출 간격이 달라지고,
 *   그건 서버에서만 보입니다. `debounce={0}` 이면 즉시입니다(이미 손에 쥔 목록을 거를 때).
 *
 * ⚠ **일치 구간 강조는 문자열 자르기로** 합니다 — `dangerouslySetInnerHTML` 을 쓰지 않습니다.
 *   추천 항목은 대개 **서버에서 온 값**이라, 태그를 넣어 오면 그대로 실행됩니다.
 *
 * ⚠ 키보드가 **본체**입니다: ↑↓ 로 옮기고 Enter 로 고르고 Esc 로 닫습니다. 마우스로만 고를 수
 *   있으면 목록이 길 때 훨씬 느립니다. 활성 항목은 `aria-activedescendant` 로 읽힙니다.
 *
 * ⚠ 결과가 없을 때 **목록을 닫지 않습니다** — 「검색 결과 없음」을 보여 줍니다(규격).
 *   조용히 닫으면 사용자는 입력이 먹지 않은 줄 압니다.
 *
 * @param {string}   value     입력값(제어 컴포넌트)
 * @param {function} onChange  (next: string) => void
 * @param {Array}    items     추천 목록(문자열 배열 또는 { value, label })
 * @param {function} onSelect  (value: string) => void — 항목을 골랐을 때
 * @param {number}   debounce  추천 갱신 대기 ms. 기본 250
 * @param {string}   placeholder 안내 문구
 * @param {string}   emptyText 결과 없음 문구. 기본 '검색 결과 없음'
 * @param {string}   size      SearchField 와 같은 축: 'sm'(32) | 'default'(40)
 */
export const AUTOCOMPLETE_DEBOUNCE = 250;

/** 입력값과 겹치는 구간을 [앞, 일치, 뒤] 로 자릅니다. 없으면 일치 구간이 빈 문자열입니다. */
export function splitMatch(label, query) {
  const q = String(query || '').trim();
  if (!q) return [label, '', ''];
  const at = String(label).toLowerCase().indexOf(q.toLowerCase());
  if (at < 0) return [label, '', ''];
  return [label.slice(0, at), label.slice(at, at + q.length), label.slice(at + q.length)];
}

export function Autocomplete({
  value = '', onChange, items = [], onSelect,
  debounce = AUTOCOMPLETE_DEBOUNCE, placeholder = '검색', emptyText = '검색 결과 없음',
  size = 'default',
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [q, setQ] = useState(value);
  const hostRef = useRef(null);
  const timer = useRef(null);
  const listId = useId();
  // 활성 항목의 id — 입력이 `aria-activedescendant` 로 이것을 가리킵니다(머리말 참고).
  const optionId = (i) => `${listId}-o${i}`;

  // 디바운스 — 마지막 입력만 살아남습니다(위 머리말).
  useEffect(() => {
    if (!debounce) { setQ(value); return undefined; }
    timer.current = setTimeout(() => setQ(value), debounce);
    return () => clearTimeout(timer.current);
  }, [value, debounce]);

  useEffect(() => {
    const onDown = (e) => { if (hostRef.current && !hostRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const opts = items.map((it) => (typeof it === 'string' ? { value: it, label: it } : it));
  const pick = (o) => { setOpen(false); if (typeof onSelect === 'function') onSelect(o.value); };

  return (
    <div ref={hostRef} style={{ position: 'relative' }}>
      <div
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setAt((i) => Math.min(i + 1, opts.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); }
          if (e.key === 'Enter' && open && opts[at]) { e.preventDefault(); pick(opts[at]); }
          if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); }
        }}
      >
        <SearchField
          value={value}
          onChange={(next) => { setOpen(true); setAt(0); if (typeof onChange === 'function') onChange(next); }}
          placeholder={placeholder}
          size={size}
          combobox={{
            expanded: open && Boolean(q),
            controls: listId,
            activeId: open && opts[at] ? optionId(at) : undefined,
          }}
        />
      </div>
      {open && q ? (
        <div
          id={listId}
          role="listbox"
          style={{
            position: 'absolute', top: `calc(100% + ${SP[4]})`, left: 0, right: 0, zIndex: Z.dropdown,
            ...POPOVER_SURFACE,
            padding: `${SP[4]} 0`,
            maxHeight: '280px', overflowY: 'auto',
            animation: `pds-pop-in ${MO.fast} ${MO.enter} both`,
          }}
        >
          {opts.length === 0 ? (
            // 닫지 않고 말해 줍니다(위 머리말).
            <div style={{ padding: `${SP[8]} ${SP[12]}`, ...TYPE.label1, color: SEM.label.secondary }}>{emptyText}</div>
          ) : opts.map((o, i) => {
            const [before, hit, after] = splitMatch(o.label, q);
            const on = i === at;
            return (
              <div
                key={o.value}
                id={optionId(i)}
                role="option"
                aria-selected={on}
                onMouseEnter={() => setAt(i)}
                onMouseDown={(e) => { e.preventDefault(); pick(o); }}
                style={{
                  padding: `${SP[8]} ${SP[12]}`,
                  ...TYPE.label1,
                  color: on ? SEM.static.white : SEM.label.normal,
                  background: on ? T.primary : 'transparent',
                  cursor: 'pointer',
                  borderRadius: R[4],
                  margin: `0 ${SP[4]}`,
                }}
              >
                {before}
                {/* 일치 구간 — 선택된 줄에서는 파랑 위 파랑이 되므로 굵기로만 말합니다. */}
                {hit ? <span style={{ color: on ? SEM.static.white : T.primaryStrong, fontWeight: W.semibold }}>{hit}</span> : null}
                {after}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
