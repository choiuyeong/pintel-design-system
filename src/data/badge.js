/**
 * Badge tone(데이터에서 온 색) 배지의 채움 · 글자 — 정의의 단일 출처.
 *
 * 왜 컴포넌트가 아니라 여기 있나: `src/data/button.js` · `event-severity.js` 와 **같은 이유**입니다.
 *   글자색이 **런타임 계산**(liftForContrast)이라 XAML 생성기와 대비 검사가 같은 값을 읽어야 합니다.
 *   컴포넌트(.jsx)에만 두면 Node 도구가 import 하지 못해 XAML 쪽에 hex 를 손으로 적게 됩니다(= 값이 두 곳에 생김).
 *
 * 규칙(2026-10-27 오너 「공용 Badge 위험 칩 수정 먼저 수정해 줘」):
 *   채움 = tone 10% · 점 = tone 원색 · 글자 = tone 을 흰색 쪽으로 5% 씩 섞어 기준 면 위 채움에서 4.5 이상이 되는 첫 색.
 *   이미 넘는 tone 은 원색 그대로 — 바뀌는 것은 등급 위험색(흰 15%) · T.primaryStrong(10%) · T.primary(30%)뿐입니다.
 */
import { T, SEM } from './tokens.js';
import { EVENT_BADGE_SEV } from './event-severity.js';
import { liftForContrast, mixHex, parseHex } from './contrast.js';

export const BADGE_TONE = {
  // 기준 면 — 배지가 흔히 놓이는 면 가운데 밝은 쪽(떠 있는 카드). 더 어두운 면(패널 · 띠)에서는 대비가 더 높아집니다.
  surface: SEM.background.elevatedNormal,
  // 채움 — 오너 결정 2026-08-27(「배지 스트로크 없애 줘」) 뒤 16% 는 너무 진해 10% 로.
  fillAlpha: 0.10,
};

// 채움 — tone 알파 10%(rgba). hex 가 아닌 tone 은 그대로 돌려줍니다.
export function badgeToneBg(tone) {
  const rgb = parseHex(tone);
  if (!rgb) return tone;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${BADGE_TONE.fillAlpha})`;
}

// 글자 — 기준 면 위 채움에서 4.5 를 맞춘 색(이미 넘으면 tone 그대로 · hex 가 아니면 tone 그대로).
export function badgeToneFg(tone) {
  return liftForContrast(tone, mixHex(BADGE_TONE.surface, tone, BADGE_TONE.fillAlpha) || BADGE_TONE.surface);
}

// XAML 로 내는 tone — 이름 있는 팔레트 색(등급 셋 · Primary 둘). WPF 에서 다른 tone 이 필요하면 **여기 더합니다**
//   (XAML 에서 hex 를 계산해 적지 않습니다 — mcp/gen-xaml-tokens.mjs 가 Pintel.Badge.Tone.<이름>.Fg · .Bg 로 냅니다).
export const BADGE_TONE_XAML = {
  Danger: EVENT_BADGE_SEV.danger.token,
  Warning: EVENT_BADGE_SEV.warning.token,
  Caution: EVENT_BADGE_SEV.caution.token,
  Primary: T.primary,
  PrimaryStrong: T.primaryStrong,
};
