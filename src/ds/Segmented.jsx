/**
 * Pintel DS 공용 컴포넌트 — Control.Segmented (id: control-segmented)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { SP, R, CH, TYPE, SEM, STATE, MO } from '../data/tokens';

/**
 * 2~4개 중 하나를 즉시 고르는 세그먼트 컨트롤(일별/주별/월별 같은 것).
 *
 * ⚠ **활성 라벨을 규격의 파랑(0066FF)으로 하지 않았습니다 — 재 보니 AA 미달입니다.**
 *   활성 표면(`background.elevatedNormal`) 위에서 primary 는 **3.28**, primaryStrong 도 **4.49**
 *   로 둘 다 4.5 를 밑돕니다. 다크에서 파랑 글자를 어두운 표면에 얹으면 통과할 방법이 없습니다
 *   (같은 파랑이 흰 바탕에서는 4.83 으로 통과합니다 — 규격은 라이트 기준으로 적힌 값입니다).
 *   그래서 **활성은 흰 글자(15.05)** 로 두고, 「선택됨」은 **알약 표면**이 말합니다.
 *   ⚠ 색을 되돌리려면 표면을 밝게 바꿔야 합니다 — 글자만 파랗게 만들지 마세요.
 *
 * ⚠ 선택은 **두 채널**로 말합니다: 알약 표면 + 글자색(흰 ↔ 보조). 색 하나로만 말하면
 *   흑백으로 보는 사람에게 차이가 없습니다.
 *
 * ⚠ 안쪽 모서리는 **동심**입니다(바깥 R[8] − 패딩 2 = R[6]). 규격의 4 를 그대로 쓰면
 *   알약과 트랙 사이에 각이 어긋나 보입니다.
 *
 * ⚠ 키보드는 **radiogroup 규칙**입니다: Tab 으로 그룹에 한 번 들어오고(roving tabIndex),
 *   ←→ 로 옮깁니다. 항목마다 Tab 을 먹게 만들면 옵션 4개짜리 컨트롤이 툴바의 Tab 순서를 삼킵니다.
 *
 * @param {Array}    items     [{ value, label }] 또는 문자열 배열. 2~4개를 권합니다.
 * @param {string}   value     선택된 값
 * @param {function} onChange  (next: string) => void. 없으면 읽기 전용입니다.
 * @param {string}   size      'sm'(24) | 'default'(32). 기본 default.
 * @param {boolean}  disabled  비활성(50% 불투명 · 조작 불가)
 * @param {string}   ariaLabel 그룹 이름(무엇을 고르는 것인지). 예: '기간 선택'
 * @param {boolean}  block     줄 폭을 다 채웁니다(칸은 똑같이 나눔). 폼 행에서 위아래 Select · 입력과 오른쪽 끝을 맞출 때 씁니다(2026-10-07 선별관제 「조치 여부」).
 *
 * ⚠ **트랙에 1px 테두리(SEM.line.solidAlternative)가 있습니다**(2026-10-07). 트랙 색(elevatedAlternative #141417)이 패널(#16161a)과
 *   거의 같아, 테두리 없이 패널 위에 놓이면 트랙이 사라지고 알약만 떠 보였습니다(실측). 같은 폼의 Select · 입력도 같은 테두리로 경계를 말합니다.
 *   border-box 라 높이 축(24 · 32)은 그대로입니다.
 */
export const SEGMENTED_SIZE = {
  sm: { h: CH.xs, text: TYPE.caption2, px: SP[8] },
  default: { h: CH.sm, text: TYPE.caption1, px: SP[12] },
};

/** 트랙 안쪽 여백 — 알약이 트랙에 닿지 않게 하는 최소치. 규격값(2)이고 우리 축의 첫 칸입니다. */
export const SEGMENTED_PAD = SP[2];

export function Segmented({ items = [], value, onChange, size = 'default', disabled = false, ariaLabel, block = false }) {
  const s = SEGMENTED_SIZE[size] || SEGMENTED_SIZE.default;
  const opts = items.map((it) => (typeof it === 'string' ? { value: it, label: it } : it));
  const interactive = !disabled && typeof onChange === 'function';
  const at = Math.max(0, opts.findIndex((o) => o.value === value));

  const move = (delta) => {
    if (!interactive || opts.length === 0) return;
    const next = (at + delta + opts.length) % opts.length;
    onChange(opts[next].value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      style={{
        position: 'relative',
        // 칸 = **그리드의 같은 폭 열**(repeat(n, minmax(0, 1fr))). 줄을 안 채울 때(inline-grid) 열 하나가 **가장 긴 글자 폭**이 되어 모든 칸이 그 폭으로 같아집니다.
        //   ⚠ 전에는 inline-flex + 칸마다 flex:1 이라, 글자 길이가 다르면 칸은 같은 폭인데 긴 글자가 칸 밖으로 넘쳤습니다
        //     (2026-10-20 실측 「육각기둥(입체)」 5px · 「테두리만」 3px 넘침 — 「일별 · 주별 · 월별」처럼 길이가 같은 글자에서는 안 보였습니다).
        //   block(줄 채움)은 전과 같습니다 — 폭 100% 를 n 등분하고, minmax(0, …) 라 좁으면 전처럼 칸이 줄어듭니다.
        display: block ? 'grid' : 'inline-grid', gridTemplateColumns: `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`, alignItems: 'center',
        ...(block ? { width: '100%' } : null),
        height: `${s.h}px`, padding: SEGMENTED_PAD, boxSizing: 'border-box',
        background: SEM.background.elevatedAlternative,
        border: `1px solid ${SEM.line.solidAlternative}`,
        borderRadius: R[8],
        opacity: disabled ? STATE.disabledOpacity : 1,
      }}
    >
      {/* 움직이는 알약 — **도형 하나가 옮겨 다닙니다.** 항목마다 배경을 켰다 끄면 전환이 끊겨 보이고,
          규격이 말하는 「부드럽게 이동(Sliding)」이 되지 않습니다.
          ⚠ 폭은 1/n 입니다 — 칸 폭이 같아야 성립하므로 트랙을 같은 폭 열의 그리드로 둡니다(위 display 주석). */}
      {opts.length > 0 ? (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', top: SEGMENTED_PAD, bottom: SEGMENTED_PAD, left: SEGMENTED_PAD,
            width: `calc((100% - ${SEGMENTED_PAD} * 2) / ${opts.length})`,
            transform: `translateX(${at * 100}%)`,
            background: SEM.background.elevatedNormal,
            borderRadius: R[6],
            transition: `transform ${MO.fast} ${MO.standard}`,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {opts.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            className="pds-segmented-item"
            role="radio"
            aria-checked={on}
            // roving tabIndex — 그룹 전체가 Tab 한 번입니다(위 머리말 참고).
            tabIndex={interactive ? (on || (at < 0 && i === 0) ? 0 : -1) : -1}
            disabled={!interactive}
            onClick={interactive ? () => onChange(o.value) : undefined}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(1); }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
              if (e.key === 'Home') { e.preventDefault(); if (interactive && opts[0]) onChange(opts[0].value); }
              if (e.key === 'End') { e.preventDefault(); if (interactive && opts.length) onChange(opts[opts.length - 1].value); }
            }}
            style={{
              position: 'relative', minWidth: 0,
              height: '100%', padding: `0 ${s.px}`,
              background: 'transparent', border: 'none', borderRadius: R[6],
              cursor: interactive ? 'pointer' : 'default',
              whiteSpace: 'nowrap',
              ...s.text,
              // 활성은 흰 글자입니다 — 파랑은 이 표면에서 AA 를 못 넘깁니다(위 머리말의 실측).
              color: on ? SEM.label.strong : SEM.label.secondary,
              fontWeight: on ? 600 : 400,
              transition: `color ${MO.fast} ${MO.standard}`,
            }}
          >{o.label}</button>
        );
      })}
    </div>
  );
}
