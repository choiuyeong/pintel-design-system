/**
 * Pintel DS 공용 컴포넌트 — Control.Segmented (id: control-segmented)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 전역 CSS 필요(index.css): .pds-segmented-item(hover · focus-visible) · .pds-segmented-thumb(glass 눌림 렌즈) — 없어도 선택 · 이동은 동작합니다.
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { SP, R, CH, TYPE, SEM, STATE, MO, W } from '../data/tokens';

// 알파 섞기 — tokens 에 내보낸 것이 없어 공용 Switch 와 같은 지역 함수입니다(glass 의 손잡이 · 렌즈 색).
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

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
 * @param {string}   value     선택된 값. 항목에 없는 값(null 등)이면 **아직 안 고름** — 손잡이 없이 트랙만 그리고 Tab 은 첫 칸으로 들어옵니다.
 * @param {function} onChange  (next: string) => void. 없으면 읽기 전용입니다.
 * @param {string}   size      'sm'(24) | 'default'(32). 기본 default.
 * @param {boolean}  disabled  비활성(50% 불투명 · 조작 불가)
 * @param {string}   ariaLabel 그룹 이름(무엇을 고르는 것인지). 예: '기간 선택'
 * @param {boolean}  block     줄 폭을 다 채웁니다(칸은 똑같이 나눔). 폼 행에서 위아래 Select · 입력과 오른쪽 끝을 맞출 때 씁니다(2026-10-07 선별관제 「조치 여부」).
 * @param {boolean}  fit       칸 폭 = **글자 폭 + 같은 좌우 여백**(칸마다 폭이 다름). 기본(false)은 칸 폭이 모두 같습니다(가장 긴 글자 기준).
 *                              글자 길이가 크게 다르면(「정탐 · 조치」 · 「오탐」) 같은 폭 칸에서 짧은 쪽만 여백이 커 보여 좌우가 안 맞습니다 — 그때 씁니다.
 *                              손잡이는 고른 칸의 실제 위치 · 폭을 재서 따라갑니다(2026-11-24 공군NPU 판정 · 오너 「여기 좌우패딩을 잘 좀 시각적으로 맞추어줘봐」).
 *                              ⚠ HIG Segmented controls 는 「칸 폭은 보통 같게」라 기본은 그대로 두고 필요한 자리에서만 켭니다. block 과 함께 쓰지 않습니다(block 이 이김).
 * @param {string}   look      'default'(각진 트랙 · 테 1px) | 'glass'(iOS 26 결 — 테 없는 알약 트랙 · 알약 손잡이 · 누르는 동안 유리 렌즈). 기본 default.
 *
 * 모양 축(look) 'glass' — 공용 Switch look="glass" 와 같은 결입니다(2026-11-16 GIS 영상 모드 · 오너 「좀 이상한데 더 IOS를 반영하고 생각해서 만들어줘」 · 오너 확인 대기).
 *   ① 트랙 = **테 없이 채움**(SEM.fill.normal — 회색 22% · iOS 의 tertiary 채움 rgba(118,118,128,.24)와 거의 같은 값)과 완전한 알약(R.full).
 *      기본의 1px 테가 생긴 이유(트랙이 패널과 같은 색이라 사라짐)를 테가 아니라 **한 단 밝은 채움**으로 풉니다 — 어두운 크롬 위 1px 테는 「스트로크」로 짚혔습니다(사례 C-48).
 *   ② 손잡이 = 흰 20% 알약(트랙 위에서 한 단 더 밝은 회색). 글자는 둘 다 밝고(label.normal ↔ strong) **굵기**가 고른 것을 한 번 더 말합니다 — 표면 + 굵기 두 채널.
 *      굵기는 medium(500) ↔ regular — 600 은 11px 에서 진하게 뭉쳐 보였습니다(오너 2026-11-16 「폰트 웨이트가 두꺼운거같은데」).
 *   ③ 유리는 **누르는 동안만**(Switch 와 같은 원칙 · liquid-glass-reference ①) — 손잡이가 조금 부풀며 비치는 렌즈(흰 12% · 흰 55% 테)가 되었다가, 놓으면 미끄러져 돌아옵니다.
 *      옮기기는 바깥 겹(인라인 translateX) · 부풂은 안 겹(.pds-segmented-thumb · index.css)이라 둘이 한 transform 을 다투지 않습니다.
 *   ④ 칸 사이 세로 구분선은 넣지 않습니다(iOS 26 은 알약 손잡이만 — 18 이전의 구분선을 옮기면 「옛 iOS」로 읽힘 · 사례 C-40).
 *   ⑤ 사진 · 영상 위에 띄울 때를 위해 트랙에 뒤 흐림(blur 12)을 둡니다 — 단색 패널 위에서는 보이는 차이가 없습니다.
 *
 * ⚠ **트랙에 1px 테두리(SEM.line.solidAlternative)가 있습니다**(2026-10-07). 트랙 색(elevatedAlternative #141417)이 패널(#16161a)과
 *   거의 같아, 테두리 없이 패널 위에 놓이면 트랙이 사라지고 알약만 떠 보였습니다(실측). 같은 폼의 Select · 입력도 같은 테두리로 경계를 말합니다.
 *   border-box 라 높이 축(24 · 32)은 그대로입니다.
 */
export const SEGMENTED_SIZE = {
  // padTop — 글자를 위아래 가운데로 내리는 위 여백(아래 버튼 주석). sm 만 2 · default 는 0(재 보니 2 를 주면 반대로 1px 치우침).
  sm: { h: CH.xs, text: TYPE.caption2, px: SP[8], padTop: SP[2] },
  default: { h: CH.sm, text: TYPE.caption1, px: SP[12], padTop: '0px' },
};

/** 트랙 안쪽 여백 — 알약이 트랙에 닿지 않게 하는 최소치. 규격값(2)이고 우리 축의 첫 칸입니다. */
export const SEGMENTED_PAD = SP[2];

export function Segmented({ items = [], value, onChange, size = 'default', disabled = false, ariaLabel, block = false, look = 'default', fit = false }) {
  const s = SEGMENTED_SIZE[size] || SEGMENTED_SIZE.default;
  const glass = look === 'glass';
  const opts = items.map((it) => (typeof it === 'string' ? { value: it, label: it } : it));
  const interactive = !disabled && typeof onChange === 'function';
  // 고른 값이 항목에 없으면(아직 안 고름 · null) **손잡이를 그리지 않습니다** — 전에는 첫 칸에 손잡이가 서서 「첫 항목을 고른 것」처럼 보였습니다
  //   (2026-11-24 공군NPU 판정 — 저장 전에는 정탐 · 오탐 어느 쪽도 고르지 않은 상태가 있어야 함). 값이 항목에 있는 기존 호출부는 그대로입니다.
  const found = opts.findIndex((o) => o.value === value);
  const at = Math.max(0, found);
  // fit — 칸마다 폭이 달라 손잡이를 1/n 로 못 옮깁니다. 고른 칸의 자리 · 폭을 재서 씁니다(그리기 전 · layout effect).
  const useFit = fit && !block;
  const itemRefs = useRef([]);
  const [fitBox, setFitBox] = useState(null);
  const labelsKey = opts.map((o) => o.label).join('|');
  useLayoutEffect(() => {
    if (!useFit || found < 0) { setFitBox(null); return; }
    const el = itemRefs.current[found];
    if (el) setFitBox({ left: el.offsetLeft, width: el.offsetWidth });
  }, [useFit, found, labelsKey, size]);
  const itemPx = useFit ? (size === 'sm' ? SP[12] : SP[16]) : s.px;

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
      className="pds-segmented"
      data-look={glass ? 'glass' : undefined}
      style={{
        position: 'relative',
        // 칸 = **그리드의 같은 폭 열**(repeat(n, minmax(0, 1fr))). 줄을 안 채울 때(inline-grid) 열 하나가 **가장 긴 글자 폭**이 되어 모든 칸이 그 폭으로 같아집니다.
        //   ⚠ 전에는 inline-flex + 칸마다 flex:1 이라, 글자 길이가 다르면 칸은 같은 폭인데 긴 글자가 칸 밖으로 넘쳤습니다
        //     (2026-10-20 실측 「육각기둥(입체)」 5px · 「테두리만」 3px 넘침 — 「일별 · 주별 · 월별」처럼 길이가 같은 글자에서는 안 보였습니다).
        //   block(줄 채움)은 전과 같습니다 — 폭 100% 를 n 등분하고, minmax(0, …) 라 좁으면 전처럼 칸이 줄어듭니다.
        display: block ? 'grid' : 'inline-grid', gridTemplateColumns: useFit ? `repeat(${Math.max(1, opts.length)}, auto)` : `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`, alignItems: 'center',
        ...(block ? { width: '100%' } : null),
        height: `${s.h}px`, padding: SEGMENTED_PAD, boxSizing: 'border-box',
        ...(glass ? {
          background: SEM.fill.normal, border: 'none', borderRadius: R.full,
          backdropFilter: 'blur(12px) saturate(1.4)', WebkitBackdropFilter: 'blur(12px) saturate(1.4)',
          // 누르는 동안 렌즈 색 — index.css 가 읽습니다(Switch 의 --pds-switch-lens-* 와 같은 방식).
          '--pds-seg-lens': hexA(SEM.static.white, 0.12), '--pds-seg-rim': hexA(SEM.static.white, 0.55),
        } : {
          background: SEM.background.elevatedAlternative,
          border: `1px solid ${SEM.line.solidAlternative}`,
          borderRadius: R[8],
        }),
        opacity: disabled ? STATE.disabledOpacity : 1,
      }}
    >
      {/* 움직이는 알약 — **도형 하나가 옮겨 다닙니다.** 항목마다 배경을 켰다 끄면 전환이 끊겨 보이고,
          규격이 말하는 「부드럽게 이동(Sliding)」이 되지 않습니다.
          ⚠ 폭은 1/n 입니다 — 칸 폭이 같아야 성립하므로 트랙을 같은 폭 열의 그리드로 둡니다(위 display 주석). */}
      {/* ⚠ 두 겹입니다(Switch 의 손잡이 · 렌즈와 같은 짜임) — **바깥 = 자리**(인라인 translateX · transition), **안 = 모양**(색 · 모서리 · glass 렌즈는 CSS).
          자리를 CSS 로 옮기면 MCP 로 받은 쪽(gen-component-code 는 index.css 를 싣지 않음)에서 손잡이가 첫 칸에 멈춥니다(2026-11-16 코치 — 한때 그렇게 바꿨다 되돌림). */}
      {opts.length > 0 && found >= 0 && (!useFit || fitBox) ? (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', top: SEGMENTED_PAD, bottom: SEGMENTED_PAD,
            ...(useFit
              ? { left: `${fitBox.left}px`, width: `${fitBox.width}px`, transition: `left ${glass ? MO.normal : MO.fast} ${glass ? MO.enterExpressive : MO.standard}, width ${glass ? MO.normal : MO.fast} ${glass ? MO.enterExpressive : MO.standard}` }
              : { left: SEGMENTED_PAD, width: `calc((100% - ${SEGMENTED_PAD} * 2) / ${opts.length})`, transform: `translateX(${at * 100}%)`, transition: `transform ${glass ? MO.normal : MO.fast} ${glass ? MO.enterExpressive : MO.standard}` }),
            pointerEvents: 'none',
          }}
        >
          <span
            className="pds-segmented-thumb"
            style={{
              display: 'block', width: '100%', height: '100%', boxSizing: 'border-box',
              background: glass ? hexA(SEM.static.white, 0.2) : SEM.background.elevatedNormal,
              borderRadius: glass ? R.full : R[6],
            }}
          />
        </span>
      ) : null}
      {opts.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { itemRefs.current[i] = el; }}
            type="button"
            className="pds-segmented-item"
            role="radio"
            aria-checked={on}
            // roving tabIndex — 그룹 전체가 Tab 한 번입니다(위 머리말 참고).
            tabIndex={interactive ? (on || (found < 0 && i === 0) ? 0 : -1) : -1}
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
              // 위 여백(s.padTop) — 글꼴(Pretendard JP)의 잉크가 줄 상자 위로 치우쳐, 패딩 없이 가운데에 두면 sm(11px) 글자가 위로 2.5px 떠 있었습니다
              //   (2026-11-16 실측 잉크 위 3.5 · 아래 6.0 → 위 2 를 주면 4.5 · 5.0 · 오너 「상하 패딩도 균일하게 맞춰줘」).
              //   default(12px · 32)는 패딩 없이 위 7 · 아래 8(−1)이고 2 를 주면 +1 로 반대쪽 치우침이라 0 그대로입니다.
              //   높이는 그대로(border-box) — 칸 · 트랙 높이 축(24 · 32)은 안 바뀝니다. 글꼴을 바꾸면 다시 재세요(AiVerdictBadge 의 같은 처리 참고).
              height: '100%', boxSizing: 'border-box', padding: `${s.padTop} ${itemPx} 0`,
              // 바탕은 인라인으로 주지 않습니다 — index.css .pds-segmented-item 이 투명 + hover(STATE.hoverOverlay)를 줍니다.
              //   ⚠ 전에는 여기 background:'transparent' 가 있어 CSS hover 를 **늘 덮었습니다**(인라인이 이김 — 모든 Segmented 에서 hover ΔL* 0 · 2026-11-16 결과물 리뷰 실측).
              border: 'none', borderRadius: glass ? R.full : R[6],
              cursor: interactive ? 'pointer' : 'default',
              whiteSpace: 'nowrap',
              ...s.text,
              // 활성은 흰 글자입니다 — 파랑은 이 표면에서 AA 를 못 넘깁니다(위 머리말의 실측).
              // glass 는 안 고른 칸도 밝은 글자(iOS 는 둘 다 label 색) — 고른 것은 손잡이 + 굵기가 말합니다(머리말 ②).
              color: on ? SEM.label.strong : (glass ? SEM.label.normal : SEM.label.secondary),
              // glass 의 고른 칸은 medium(500) — sm 11px 에서 600 은 획이 뭉쳐 아래 12 ~ 13px 글자보다 진해 보였습니다(오너 2026-11-16 「폰트 웨이트가 두꺼운거같은데」 → 「예 적용해주세요」).
              //   고른 것은 손잡이 면이 먼저 말하고 굵기는 한 단계 보조입니다. 기본 look 은 그대로 600.
              fontWeight: on ? (glass ? W.medium : W.semibold) : W.regular,
              transition: `color ${MO.fast} ${MO.standard}, background ${MO.fast} ${MO.standard}`,
            }}
          >{o.label}</button>
        );
      })}
    </div>
  );
}
