/**
 * Pintel DS 공용 컴포넌트 — Slider (id: control-slider)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 형식은 **shadcn/ui Base Slider** 를 따릅니다(색은 우리 토큰):
 *   Root  relative flex w-full touch-none items-center select-none · data-[disabled]:opacity-50
 *   Track relative grow overflow-hidden rounded-full bg-muted h-1.5      → 6px
 *   Range absolute bg-primary h-full
 *   Thumb size-4 rounded-full border border-primary bg-white shadow-sm   → 16px
 *         hover:ring-4 focus-visible:ring-4
 *
 * ⚠ 문서(control-slider)에 적혀 있던 값과 다릅니다 — 문서는 썸 18px(Primary 채움 + 흰 테두리)·트랙 4px 였습니다.
 *   shadcn 으로 맞춘 이유: 이 DS 는 Button(BUTTON_SIZE)·Badge(BADGE_BOX)·Card 모두 shadcn 규격을 단일 기준으로
 *   쓰고 있고, Slider 만 다른 기준을 들면 같은 화면에서 컨트롤 규격이 갈립니다. 문서 쪽 수치도 함께 갱신했습니다.
 *   ⚠ 채움과 테두리가 **반대**라는 점을 놓치지 마세요 — 썸은 **흰 채움 + 색 테두리**입니다(문서는 그 반대였습니다).
 *
 * 모드(문서의 정의를 그대로 구현):
 *   Single    — 손잡이 1개로 단일 값. min~value 가 채워집니다.
 *   Highlight — 시작점 0 고정 + 손잡이 1개. Single 과 렌더는 같고 **의미**가 다릅니다(구간 하이라이트).
 *   Range     — 손잡이 2개로 시작~끝 구간. value 에 [a, b] 배열을 주면 Range 가 됩니다(shadcn 과 같은 방식).
 *               두 손잡이가 교차하지 않도록 드래그 시 가까운 쪽만 움직이고 서로를 넘지 못하게 막습니다.
 *
 * readOnly — **우리 확장**입니다(shadcn 에 없음). 값을 보여주기만 하고 조작은 못 하는 자리에 씁니다.
 *   왜 disabled 로 안 되나: disabled 는 "지금은 못 쓴다"라서 shadcn 이 opacity-50 으로 흐리게 만듭니다.
 *   그런데 영상 재생 위치처럼 **읽기 전용 판독값**은 흐려지면 안 됩니다 — 계속 읽어야 하는 값입니다.
 *   readOnly 는 밝기를 유지하고 대신 ① role 을 progressbar 로 바꾸고(입력이 아니라 진행 보고)
 *   ② tabIndex·hover/focus 링을 떼서 **"집어서 끌 수 있다"는 거짓 신호를 없앱니다.**
 *   (이 팝업들이 SetPlaybackOnly·pointerEvents:none 인데 끌 수 있는 모양이었던 문제를 이 축으로 막습니다.)
 */
import { useRef, useCallback } from 'react';
import { T, SP, TYPE, W, SEM, N, MO, R, ACCENT } from '../data/tokens';

// 상자 규격 — shadcn Base Slider 와 1:1
export const SLIDER_BOX = {
  ring: 4,      // hover/focus ring-4 (단계 무관)
};

// 크기 축 — default 는 shadcn 규격(h-1.5 / size-4), sm 은 **우리 확장**입니다.
//   sm 을 만든 이유: 미디어 스크러버가 컨트롤 패널의 슬라이더와 같은 두께면 팝업 푸터가 무거워집니다.
//   재생 위치는 트랙 두께가 아니라 **채움의 끝**이 말하므로 얇아도 정보가 줄지 않습니다.
//   ⚠ 썸이 트랙보다 커야 위아래로 넘쳐 눈에 걸립니다(3px 트랙에 3px 썸은 안 보입니다).
export const SLIDER_SIZE = {
  default: { key: 'default', track: 6, thumb: 16 },   // shadcn
  sm: { key: 'sm', track: 3, thumb: 8 },              // 미디어 스크러버
};

// 채움 색 축 — **LinearLoading 의 status 와 같은 어휘**를 씁니다.
//   두 컴포넌트가 같은 뜻에 다른 이름을 쓰면 화면이 둘을 섞어 쓰면서 어긋납니다.
//   media 는 "상태가 아닌 전경 강조"입니다(재생 진행은 정상/주의 같은 상태가 아닙니다).
export const SLIDER_FILL = {
  default: T.primary,
  // neutral(흰색) — 색으로 뜻을 말하지 않는 자리. 미디어 스크러버처럼 "진행"만 보여줄 때 씁니다.
  //   트랙(SEM.interaction.inactive) 대비 6.51 로 media(3.33)보다 잘 읽힙니다(실측).
  neutral: N.neutral99,
  media: ACCENT.accentCyan,
  positive: T.positive,
  cautionary: T.cautionary,
  negative: T.error,
};

/**
 * @param value      현재 값. **숫자면 Single/Highlight**, **[a, b] 배열이면 Range** 입니다(shadcn 과 같은 규칙).
 * @param min/max/step  범위와 증분(기본 0/100/1)
 * @param onChange   (nextValue) => void — readOnly·disabled 면 호출되지 않습니다
 * @param status     default(기본) · neutral(흰색) · media · positive · cautionary · negative
 * @param size       default(트랙 6 · 썸 16 — shadcn) · sm(트랙 3 · 썸 8 — 미디어 스크러버)
 * @param readOnly   값만 보여줍니다 — role=progressbar · 조작 불가 · 링 없음 · **밝기 유지**
 * @param disabled   지금은 쓸 수 없음 — shadcn 대로 흐려집니다(opacity 0.5)
 * @param markers    [{ at: 0~100, label?, color? }] — 트랙 위 지점 표시(발생 시점 등).
 *                   ⚠ 마커 색은 채움과 **다르게** 두세요. 같으면 "지금 위치"와 "표시된 지점"이 구분되지 않습니다.
 *                   ⚠ 라벨이 있는 마커는 글자가 **Slider 상자 위로 튀어나옵니다**(sm 기준 상자 위 약 18px — 상자 높이는 썸뿐).
 *                     공용이 자리를 잡지 않으니 바로 위에 다른 요소가 붙으면 부르는 쪽이 위 여백을 주세요
 *                     (첫 사례: 공군NPU 알림 재생 줄 위 SP[12] — 4 일 때 글자가 영상 아래 끝에 걸쳤음 · 2026-10-23).
 * @param ariaLabel  보조기술용 이름(무엇의 값인지)
 */
export function Slider({
  value = 0, min = 0, max = 100, step = 1,
  onChange, status = 'default', size = 'default',
  readOnly = false, disabled = false,
  markers = [], ariaLabel, style,
}) {
  const rootRef = useRef(null);
  const fill = SLIDER_FILL[status] || SLIDER_FILL.default;
  const z = SLIDER_SIZE[size] || SLIDER_SIZE.default;
  const inert = readOnly || disabled;
  // value 가 배열이면 Range(썸 2개). 숫자면 Single — 내부에서는 항상 배열로 다뤄 분기를 하나로 줄입니다.
  const isRange = Array.isArray(value);
  const vals = isRange ? [Math.min(value[0], value[1]), Math.max(value[0], value[1])] : [value];
  const toPct = (v) => (max === min ? 0 : Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)));
  // 채움 — Single 은 min~value, Range 는 두 썸 사이입니다.
  const fillLeft = isRange ? toPct(vals[0]) : 0;
  const fillWidth = isRange ? toPct(vals[1]) - toPct(vals[0]) : toPct(vals[0]);

  const setFromClientX = useCallback((clientX) => {
    const el = rootRef.current;
    if (!el || inert || typeof onChange !== 'function') return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.min(max, Math.max(min, Math.round(raw / step) * step));
    if (!isRange) { onChange(snapped); return; }
    // Range — 가까운 쪽 손잡이만 움직이고, 서로를 넘지 못하게 막습니다(교차 방지).
    const near = Math.abs(snapped - vals[0]) <= Math.abs(snapped - vals[1]) ? 0 : 1;
    const next = near === 0
      ? [Math.min(snapped, vals[1]), vals[1]]
      : [vals[0], Math.max(snapped, vals[0])];
    onChange(next);
  }, [inert, onChange, min, max, step, isRange, vals]);

  const onPointerDown = (e) => {
    if (inert) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setFromClientX(e.clientX);
  };
  const onPointerMove = (e) => {
    if (inert || e.buttons === 0) return;
    setFromClientX(e.clientX);
  };
  const onKeyDown = (e) => {
    if (inert || typeof onChange !== 'function') return;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step
          : e.key === 'Home' ? min - vals[vals.length - 1]
          : e.key === 'End' ? max - vals[vals.length - 1] : 0;
    if (!d) return;
    e.preventDefault();
    // Range 에서는 오른쪽 손잡이를 움직입니다(키보드로 어느 쪽을 잡았는지 알 수 없어 한쪽으로 고정).
    if (!isRange) { onChange(Math.min(max, Math.max(min, vals[0] + d))); return; }
    onChange([vals[0], Math.min(max, Math.max(vals[0], vals[1] + d))]);
  };

  return (
    <div
      ref={rootRef}
      className={inert ? undefined : 'pds-slider'}
      // readOnly 는 입력이 아니라 진행 보고이므로 role 을 바꿉니다(슬라이더라고 말하면 끌 수 있다는 뜻이 됩니다).
      role={readOnly ? 'progressbar' : 'slider'}
      aria-label={ariaLabel}
      aria-valuenow={isRange ? undefined : vals[0]}
      aria-valuetext={isRange ? `${vals[0]} ~ ${vals[1]}` : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      tabIndex={inert ? undefined : 0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
      style={{
        position: 'relative', display: 'flex', alignItems: 'center', width: '100%',
        touchAction: 'none', userSelect: 'none',
        // 조작 불가면 포인터를 아예 받지 않습니다 — 커서가 바뀌는 것만으로도 끌 수 있다고 읽힙니다.
        pointerEvents: inert ? 'none' : 'auto',
        cursor: inert ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,   // readOnly 는 흐리게 하지 않습니다(판독값이라 계속 읽어야 합니다)
        minHeight: `${z.thumb}px`,   // 썸이 트랙보다 커서 잘리지 않게 자리를 확보합니다
        ...style,
      }}
    >
      {/* Track */}
      <div style={{
        position: 'relative', flexGrow: 1, height: `${z.track}px`,
        borderRadius: R.full, overflow: 'hidden', background: SEM.interaction.inactive,
      }}>
        {/* Range(채움) — 오른쪽 끝이 현재 값입니다. 자체 반경을 주지 않아 끝이 직각으로 남습니다(shadcn 동일). */}
        <div style={{
          position: 'absolute', left: `${fillLeft}%`, top: 0, height: '100%', width: `${fillWidth}%`,
          background: fill, transition: `left ${MO.base} ${MO.standard}, width ${MO.base} ${MO.standard}`,
        }} />
      </div>

      {/* 마커 — 트랙 위 지점 표시. 트랙을 가로지르지 않고 **위에 얹습니다**(바를 끊으면 깨진 것처럼 보입니다). */}
      {markers.map((m, i) => (
        <span key={i} style={{ position: 'absolute', left: `${m.at}%`, top: 0, bottom: 0, width: 0, pointerEvents: 'none' }}>
          <span style={{
            position: 'absolute', left: 0, bottom: `calc(50% + ${z.track / 2}px + 1px)`,
            transform: 'translateX(-50%)', width: '2px', height: '4px',
            borderRadius: R[2], background: m.color || SEM.label.assistive,
          }} />
          {m.label && (
            <span style={{
              position: 'absolute', left: 0, bottom: `calc(50% + ${z.track / 2}px + 6px)`,
              transform: 'translateX(-50%)', whiteSpace: 'nowrap',
              ...TYPE.caption2, fontWeight: W.medium, letterSpacing: '0.06em',
              color: m.color || SEM.label.assistive,
            }}>{m.label}</span>
          )}
        </span>
      ))}

      {/* Thumb — **흰 채움 + 채움색 테두리**(shadcn: bg-white + border-primary).
          링(hover/focus 4px)은 index.css 의 .pds-slider 가 처리하며, readOnly·disabled 에는 클래스를 붙이지 않아
          링이 아예 생기지 않습니다 — 조작 불가한 것에 상호작용 신호를 주지 않기 위해서입니다. */}
      {vals.map((v, i) => (
        <span
          key={i}
          data-slot="slider-thumb"
          style={{
            position: 'absolute', left: `${toPct(v)}%`, top: '50%',
            transform: 'translate(-50%, -50%)',
            width: `${z.thumb}px`, height: `${z.thumb}px`,
            borderRadius: R.full, background: N.neutral99,
            border: `1px solid ${fill}`,
            boxShadow: `0 1px 2px ${SEM.material.dimmer}`,   // shadow-sm
            transition: `box-shadow ${MO.fast} ${MO.standard}`,
            pointerEvents: 'none',
          }}
        />
      ))}
    </div>
  );
}

// 값 라벨 — 문서의 Heading/Value 역할. 슬라이더 위에 "무엇 / 현재 값"을 한 줄로 둡니다.
//   화면마다 다시 그리지 않도록 공용에 함께 둡니다(간격 SP[8] · 값은 tabular-nums).
export function SliderLabel({ heading, value, status = 'default' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: SP[8], marginBottom: SP[8] }}>
      <span style={{ ...TYPE.caption1, color: SEM.label.secondary }}>{heading}</span>
      <span style={{ ...TYPE.caption1, fontWeight: W.semibold, color: SLIDER_FILL[status] || SLIDER_FILL.default, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}
