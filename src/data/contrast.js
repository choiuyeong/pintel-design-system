/**
 * WCAG 대비(contrast) 계산 유틸 — 순수 함수(토큰 비의존).
 * 대비 검사 스크립트(scripts/check-contrast.mjs)와 MCP 도구(check_contrast)가 공유합니다.
 * 참고: WCAG 2.x relative luminance / contrast ratio 정의.
 */

// '#RGB' 또는 '#RRGGBB' → {r,g,b} (0-255). 실패 시 null.
export function parseHex(hex) {
  if (typeof hex !== 'string') return null;
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

function channelLum(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

// 상대 휘도(relative luminance) 0..1
export function luminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  return 0.2126 * channelLum(rgb.r) + 0.7152 * channelLum(rgb.g) + 0.0722 * channelLum(rgb.b);
}

// 두 색의 대비비(contrast ratio) 1..21. 입력 오류 시 null.
export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  if (la == null || lb == null) return null;
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

// 섞기 — a 에 b 를 t(0..1)만큼 섞은 색(화면 알파 합성과 같은 sRGB 평균). '#rrggbb' · 입력이 hex 가 아니면 null.
export function mixHex(a, b, t) {
  const A = parseHex(a);
  const B = parseHex(b);
  if (!A || !B) return null;
  const c = ['r', 'g', 'b'].map((k) => Math.round(A[k] * (1 - t) + B[k] * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// 글자색 끌어올리기 — fg 를 흰색 쪽으로 5% 씩 섞어 bg 위 대비가 min 이상이 되는 첫 색을 돌려줍니다.
//   이미 넘으면 fg 그대로(필요 이상 밝히지 않음) · hex 가 아니면 fg 그대로(모르는 색은 손대지 않음).
//   쓰는 곳: 공용 Badge tone 글자(채움 · 점은 원색 그대로 · 2026-10-27 오너 「공용 Badge 위험 칩 수정 먼저 수정해 줘」) · check-contrast.mjs 의 같은 쌍.
export function liftForContrast(fg, bg, min = 4.5) {
  if (!parseHex(fg) || !parseHex(bg)) return fg;
  if (contrastRatio(fg, bg) >= min) return fg;
  for (let i = 1; i <= 20; i += 1) {
    const c = mixHex(fg, '#ffffff', i * 0.05);
    if (contrastRatio(c, bg) >= min) return c;
  }
  return '#ffffff';
}

// WCAG 등급 판정. large=큰 텍스트(굵은 14pt/일반 18pt↑) 기준.
//  normal: AA 4.5 / AAA 7 · large: AA 3.0 / AAA 4.5 · 비텍스트(UI 요소/그래픽): 3.0
export function wcagLevel(ratio, { large = false } = {}) {
  if (ratio == null) return { ratio: null, aa: false, aaa: false, aaLarge: false };
  const r = Math.round(ratio * 100) / 100;
  return {
    ratio: r,
    aa: large ? r >= 3 : r >= 4.5,
    aaa: large ? r >= 4.5 : r >= 7,
    aaLarge: r >= 3,
  };
}
