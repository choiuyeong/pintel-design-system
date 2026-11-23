/**
 * 색 역인덱스 — 「이 raw 색은 어느 토큰인가」를 판정하는 **단일 모듈**입니다.
 *   쓰는 곳: 레포 검사 scripts/check-tokens.mjs(--strict) · MCP 도구 audit_code(mcp/tools.mjs).
 *   왜 따로 두나: audit_code 는 레포 검사를 레포 밖으로 옮긴 사본인데, 처음엔 판정을 따로 짜서
 *     알파가 붙은 SEM 토큰 8개(SEM.line · SEM.fill · SEM.material.dimmer)와 rgba() 를 못 봤습니다 —
 *     check:tokens 가 위반으로 잡는 '#70737c1f'(= SEM.fill.alternative)를 audit_code 는 글자 색(SEM.label.disable)으로 안내했습니다
 *     (코치 K-28 · 2026-11-12). 판정 규칙은 여기 한 곳에서 읽습니다.
 *   ⚠ 한쪽을 바꾼 턴에는 eval-mcp 의 audit-* 표본(SEM 알파 · rgba · 음수 · 1px)과 check:tokens 를 같이 돌리세요.
 *
 * 이름: 화면이 실제 쓰는 접근자 — T.* · SEM.slot.* · 원천 COLOR_PRIMARY · COLOR_STATUS 는 T.* · 강조 · 중립은 단축 맵 ACCENT.* · N.*
 *   (CLAUDE.md 「회색조 · 강조색은 N.neutral10 / ACCENT.accentCyan 단축 맵」 — 전에는 check-tokens 가 'COLOR (neutral10)' 으로 적었음).
 */
import { T, SEM, COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL } from './tokens.js';

export const normColor = (v) => String(v).trim().toLowerCase().replace(/\s+/g, '');

/** 값(소문자 · 공백 제거) → 토큰 이름. 같은 값이 여럿이면 먼저 등록된 것(T → SEM → 원천). */
export const COLOR_INDEX = new Map();
/** 값 → 같은 값 토큰 이름 전부(제안을 여럿 보여 줄 때). */
export const COLOR_INDEX_ALL = new Map();
const addColor = (value, name) => {
  if (typeof value !== 'string') return;
  const k = normColor(value);
  if (!COLOR_INDEX.has(k)) COLOR_INDEX.set(k, name);
  if (!COLOR_INDEX_ALL.has(k)) COLOR_INDEX_ALL.set(k, []);
  if (!COLOR_INDEX_ALL.get(k).includes(name)) COLOR_INDEX_ALL.get(k).push(name);
};
for (const [k, v] of Object.entries(T)) if (k !== 'font') addColor(v, `T.${k}`);
for (const [slot, obj] of Object.entries(SEM)) for (const [k, v] of Object.entries(obj || {})) addColor(v, `SEM.${slot}.${k}`);
for (const c of COLOR_PRIMARY) addColor(c.value, `T.${c.key}`);
for (const c of COLOR_STATUS) addColor(c.value, `T.${c.key}`);
for (const c of COLOR_ACCENT) addColor(c.value, `ACCENT.${c.key}`);
for (const c of COLOR_NEUTRAL) addColor(c.value, `N.${c.key}`);

export const COLOR_RE = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$|^(rgb|rgba|hsl|hsla)\(/i;
export const isColor = (v) => typeof v === 'string' && COLOR_RE.test(v.trim());

/** '#rgb' · '#rgba' · '#rrggbb' · '#rrggbbaa' · 'rgb(a)(…)' → { rgb:[r,g,b], a:0~1 } (hsl 은 null — 근사 대상 아님). */
export function parseColor(v) {
  const s = normColor(v);
  let m = s.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])?$/);
  if (m) return { rgb: [1, 2, 3].map((i) => parseInt(m[i] + m[i], 16)), a: m[4] ? parseInt(m[4] + m[4], 16) / 255 : 1 };
  m = s.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
  if (m) return { rgb: [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)), a: m[2] ? parseInt(m[2], 16) / 255 : 1 };
  m = s.match(/^rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)/);
  if (m) return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], a: m[4] != null ? Number(m[4]) : 1 };
  return null;
}
/** 예전 이름 호환(check-tokens) — 알파는 무시하고 RGB 만. */
export const hexToRgb = (v) => parseColor(v)?.rgb ?? null;
export const colorDist = (a, b) => Math.round(Math.sqrt(a.reduce((n, x, i) => n + (x - b[i]) ** 2, 0)));

const SWATCHES = [];
for (const [val, name] of COLOR_INDEX) { const p = parseColor(val); if (p) SWATCHES.push({ name, value: val, rgb: p.rgb, a: p.a }); }

/**
 * 가장 가까운 토큰(RGB 유클리드). 입력에 알파가 있으면 **알파가 있는 토큰을 먼저** 봅니다 —
 *   면 · 선(SEM.fill · SEM.line)은 알파 토큰이고 글자 색은 불투명이라, RGB 만 보면 면에 글자 토큰을 권합니다.
 */
export function nearestToken(v) {
  const p = parseColor(v);
  if (!p) return null;
  const pick = (list) => { let best = null; for (const s of list) { const d = colorDist(p.rgb, s.rgb); if (!best || d < best.d) best = { ...s, d }; } return best; };
  if (p.a < 1) {
    const alpha = pick(SWATCHES.filter((s) => s.a < 1));
    if (alpha && alpha.d <= 16) return alpha;
  }
  return pick(SWATCHES);
}
