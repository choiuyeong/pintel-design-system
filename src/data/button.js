/**
 * Button 의 크기·색 축 — 정의의 단일 출처.
 *
 * 왜 컴포넌트가 아니라 여기 있나: `src/data/icons.js` · `event-severity.js` 와 **같은 이유**입니다.
 *   이 값들을 Node 도구(XAML 생성기)가 읽어야 하는데 `.jsx` 는 import 할 수 없습니다.
 *   특히 destructive·success 의 테두리·hover 는 `hexA(T.error, 0.5)` 처럼 **런타임에 계산**되는 색이라
 *   생성기가 소스를 긁어서는 값을 알 수 없고, XAML 쪽에 hex 를 손으로 적게 됩니다(= 두 곳에 값이 생김).
 *
 * ⚠ 상태(hover·focus-visible·active)의 **규칙**은 여기 없습니다 — index.css 의 `.pds-btn` 이 담당합니다.
 *   여기 있는 것은 그 규칙이 쓸 **색**뿐입니다(bgHover · ring).
 */
import { CH, SP, TYPE, T, SEM, N, W } from './tokens.js';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const BUTTON_SIZE = {
  // ── 글자 크기 — **Seed Action Button 이 크기별로 정한 값**을 씁니다(2026-09-02).
  //   ⚠ 정정: 한때 여기에 "Seed 는 min-height 만 규정하고 글자 크기는 정하지 않는다" 고 적혀 있었는데
  //     **사실이 아닙니다.** Seed 는 XSmall t3 · Small t4 · Medium t4 · Large t6 로 정합니다.
  //     그 오해 때문에 잠시 전 단계를 14px 로 통일했었습니다.
  //
  //   Seed 축(min-height ↔ 글자)      우리 대응        비고
  //     XSmall 32  →  t3 (13/18)      sm      32       ✅ 높이·글자 모두 일치
  //     Small  36  →  t4 (14/19)      default 36       ✅ 일치
  //     Medium 40  →  t4 (14/19)      lg      40       ✅ 일치
  //     Large  52  →  t6 (18/24)      (없음)            축을 늘리지 않습니다 — 쓰는 자리가 없으면 죽은 축입니다
  //     (없음)      →  —              xs      24       Seed 에 24 짜리 상호작용 컨트롤이 없어 **가장 작은 단 t3** 를 씁니다
  //
  //   ★ Seed 의 t3(13/18)·t4(14/19)는 우리 `TYPE.label2`·`TYPE.label1` 과 **값이 정확히 같습니다**.
  //     줄높이 축을 Seed 로 옮긴 결과라 새 토큰을 만들 필요가 없었습니다.
  //   ⚠ 호출부에서 글자 크기를 덮지 마세요 — 크기 축을 고르면 글자가 따라옵니다.
  //   ⚠ `DESIGN.md` 「타이포 3층」의 "표·입력 라벨 = caption1 12px" 는 버튼에 걸리지 않습니다.
  //     버튼은 이 표가 정합니다.
  xs: { height: CH.xs, padding: `0 ${SP[8]}`, gap: SP[4], type: TYPE.label2, icon: 12 },
  sm: { height: CH.sm, padding: `0 ${SP[12]}`, gap: SP[6], type: TYPE.label2, icon: 14 },
  default: { height: CH.default, padding: `0 ${SP[16]}`, gap: SP[8], type: TYPE.label1, icon: 16 },
  lg: { height: CH.lg, padding: `0 ${SP[24]}`, gap: SP[8], type: TYPE.label1, icon: 16 },
  icon: { height: CH.default, width: CH.default, padding: '0px', gap: 0, type: TYPE.label1, icon: 16 },
  // 정사각 아이콘 버튼의 밀도 단계 — shadcn 레지스트리의 icon-sm / icon-lg 와 같은 자리입니다.
  //   icon(36) 하나뿐이라 관제 툴바(높이 44)·결과 헤더(밀도 sm)에 넣을 것이 없었고,
  //   그래서 화면들이 28px 정사각 버튼을 인라인으로 다시 그렸습니다(통계 툴바·이벤트 조회 보기 토글).
  //   높이는 sm(32)·xs(24) 와 같은 값이라 같은 줄에 섞어도 기준선이 어긋나지 않습니다.
  'icon-sm': { height: CH.sm, width: CH.sm, padding: '0px', gap: 0, type: TYPE.label2, icon: 14 },
  'icon-xs': { height: CH.xs, width: CH.xs, padding: '0px', gap: 0, type: TYPE.label2, icon: 12 },
};

// 색 축 — bg/fg/bd 는 기본값, bgHover 는 CSS 가 :hover 에서 씁니다.
// 굵기는 **전 variant 500(W.medium)** — shadcn 레지스트리의 `text-sm font-medium` 과 같습니다.
//   default/heavy 를 600 으로 두었더니 Primary 채움이 이미 하는 강조를 굵기로 한 번 더 해
//   같은 줄의 outline 버튼과 무게가 두 단계 벌어졌습니다(채움 + 굵기 = 중복 신호).
// success 는 shadcn 에 없는 우리 확장입니다 — 화면의 Tbtn(tone="success", 정탐 처리)이 실제로 쓰고 있어
//   버리면 또 인라인으로 되살아납니다. 확장 사실을 여기 남깁니다.
export const BUTTON_VARIANT = {
  default: { bg: T.primary, fg: N.neutral99, bd: T.primary, bgHover: T.primaryHeavy, ring: T.primaryStrong, weight: W.medium },
  heavy: { bg: T.primaryHeavy, fg: N.neutral99, bd: T.primaryHeavy, bgHover: T.primary, ring: T.primaryStrong, weight: W.medium },
  secondary: { bg: SEM.line.border, fg: SEM.label.neutral, bd: SEM.line.solidNormal, bgHover: SEM.line.solidNormal, ring: SEM.line.normalStrong, weight: W.medium },
  outline: { bg: 'transparent', fg: SEM.label.normal, bd: SEM.line.solidNormal, bgHover: SEM.background.elevatedAlternative, ring: SEM.line.normalStrong, weight: W.medium },
  ghost: { bg: 'transparent', fg: SEM.label.secondary, bd: 'transparent', bgHover: SEM.background.elevatedAlternative, ring: SEM.line.normalStrong, weight: W.medium },
  // quiet — ghost 에 **연한 테두리**만 더한 것입니다. 두 개 중 하나를 고르는 쌍에서 **안 고른 쪽**에 씁니다(고른 쪽 secondary).
  //   오너 지시 2026-10-08 「상세정보 이벤트 판정에서 선택 안 된 것은 스트로크 좀 연하게」 — ghost 는 테두리가 없어 안 고른 쪽이
  //   「버튼이 사라진 것」처럼 보였습니다. 호출부에서 borderColor 를 덮지 않고 변형을 넓혔습니다(화면 조립 규칙 「축을 넓히세요」).
  //   테두리 = SEM.line.solidAlternative — secondary 의 solidNormal 보다 한 단계 연합니다.
  quiet: { bg: 'transparent', fg: SEM.label.secondary, bd: SEM.line.solidAlternative, bgHover: SEM.background.elevatedAlternative, ring: SEM.line.normalStrong, weight: W.medium },
  // tonal — **테 없이 한 단 밝은 채움**(SEM.fill.normal — iOS 의 tertiary 채움 rgba(118,118,128,.24)와 거의 같은 값). iOS 결 화면의 보조 동작에 씁니다.
  //   secondary 의 1px 테(solidNormal)는 어두운 판 위에서 「스트로크」로 짚혔습니다(사례 C-48 「여기 스트로크를 빼고 좀더 ios 느낌나게」 · C-50).
  //   2026-11-16 GIS 시안 실시간 「별도 창 열기」(오너 「더 정갈하게 만들어줘」) — 호출부에서 border 를 덮지 않고 변형을 넓혔습니다. 기본은 그대로라 기존 버튼은 안 바뀝니다.
  //   ⚠ 축 선택은 에이전트 해석 · 오너 확인 전. 고르는 쌍의 안 고른 쪽에는 쓰지 않습니다(그건 quiet). XAML PintelDsButton 에는 Tonal 스타일이 아직 없습니다(브러시 5키만).
  tonal: { bg: SEM.fill.normal, fg: SEM.label.normal, bd: 'transparent', bgHover: SEM.fill.strong, ring: SEM.line.normalStrong, weight: W.medium },
  destructive: { bg: 'transparent', fg: T.error, bd: hexA(T.error, 0.5), bgHover: hexA(T.error, 0.12), ring: hexA(T.error, 0.5), weight: W.medium },
  success: { bg: 'transparent', fg: T.positive, bd: hexA(T.positive, 0.45), bgHover: hexA(T.positive, 0.12), ring: hexA(T.positive, 0.5), weight: W.medium },
  link: { bg: 'transparent', fg: T.primaryStrong, bd: 'transparent', bgHover: 'transparent', ring: T.primaryStrong, weight: W.medium },
};
