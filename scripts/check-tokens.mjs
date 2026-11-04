/**
 * 공용 준수 린터 — 화면(JSX)이 "상상한 값"이 아니라 토큰·공용을 쓰는지 검사합니다.
 *   실행:  node scripts/check-tokens.mjs [파일...]      (인자 없으면 화면 세트 전체)
 *          node scripts/check-tokens.mjs --strict ...    (위반 있으면 종료코드 1 = CI 실패)
 *
 * 왜 필요한가: MCP 공용(get_component)·토큰 규칙은 "관례"로만 강제됩니다. LLM이 규칙을
 *   어기고 하드코딩해도 막을 장치가 없죠. 이 스크립트가 생성 결과물을 사후 검증해
 *   "관례에 의한 grounding"을 "검증에 의한 grounding"으로 바꾸는 폐루프입니다.
 *
 * 설계 원칙:
 *   · AST(espree)로 JSX `style={{...}}` 객체의 **리터럴 값만** 검사 → generateXaml 같은
 *     문자열 리터럴·팔레트 정의를 자동으로 회피(정규식이면 대량 오탐).
 *   · 인프라 파일(tokens.js · src/ds/* · icons.jsx)은 raw 값의 정당한 거처이므로 제외.
 *   · 하드코딩 값이 토큰과 "정확히 일치"하면 교체할 토큰 이름까지 제시(공용 유도).
 *
 * 파서: espree(eslint 내장, JSX 지원) — gen-component-props.mjs와 동일, 새 의존성 없음.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import * as espree from 'espree';
import {
  T, SEM, TYPOGRAPHY, WEIGHTS, SPACING,
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL,
} from '../src/data/tokens.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const argv = process.argv.slice(2);
const STRICT = argv.includes('--strict');
const AUDIT = argv.includes('--audit');
const fileArgs = argv.filter((a) => !a.startsWith('--'));

// ── 검사 대상: 인자로 받은 파일, 없으면 화면 세트(인프라 제외) ──
// DashboardShadcnRaw.jsx — shadcn 기본 테마 대조군. **토큰을 쓰지 않는 것이 목적**인 유일한 화면이라 제외한다.
//   이 예외를 늘리면 검사가 무의미해진다. 새 화면은 절대 여기 추가하지 말 것.
const EXCLUDE = /[\\/](tokens|contrast|components-props|components-code|templates-code)\.js$|[\\/]ds[\\/]|icons\.jsx$|3D\.jsx$|main\.jsx$|DashboardShadcnRaw\.jsx$/;
function walkDir(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkDir(p, out);
    else if (e.name.endsWith('.jsx') && !EXCLUDE.test(p)) out.push(p);
  }
  return out;
}
function targetFiles() {
  if (fileArgs.length) return fileArgs.map((f) => join(root, f));
  return walkDir(join(root, 'src'), []);
}

// ── 토큰 역방향 인덱스: 값 → 교체할 접근자 이름 ──
const norm = (v) => String(v).trim().toLowerCase();

// 색: 화면에서 실제 쓰는 접근자(T.*, SEM.slot.*) + 원천 토큰(COLOR_*)까지 값→이름
const colorIndex = new Map();
const addColor = (value, name) => { const k = norm(value); if (!colorIndex.has(k)) colorIndex.set(k, name); };
for (const [k, v] of Object.entries(T)) if (k !== 'font') addColor(v, `T.${k}`);
for (const [slot, obj] of Object.entries(SEM)) for (const [k, v] of Object.entries(obj)) addColor(v, `SEM.${slot}.${k}`);
for (const c of COLOR_PRIMARY) addColor(c.value, `T.${c.key}`);
for (const c of COLOR_STATUS)  addColor(c.value, `T.${c.key}`);
for (const c of [...COLOR_ACCENT, ...COLOR_NEUTRAL]) addColor(c.value, `COLOR (${c.key})`);

// 타이포: fontSize 값 → 해당 TYPE 키들
const fontSizeIndex = new Map();
for (const t of TYPOGRAPHY) {
  const k = norm(t.fontSize);
  if (!fontSizeIndex.has(k)) fontSizeIndex.set(k, []);
  fontSizeIndex.get(k).push(t.key);
}
// 굵기: weight 값 → W 키
const weightIndex = new Map(WEIGHTS.map((w) => [String(w.value), `W.${w.key}`]));
// 간격: px 값 → SP 키
const spacingIndex = new Map(SPACING.map((s) => [String(s.px), `SP[${s.key}]`]));

const COLOR_RE = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$|^(rgb|rgba|hsl|hsla)\(/i;
const isColor = (v) => typeof v === 'string' && COLOR_RE.test(v.trim());

// ── 색 거리(RGB 유클리드) — 하드코딩 색을 기존 토큰에 흡수할지(snap) 판단용 ──
function hexToRgb(v) {
  const s = String(v).trim().toLowerCase();
  const m3 = s.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);
  if (m3) return m3.slice(1).map((h) => parseInt(h + h, 16));
  const m6 = s.match(/^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/); // 알파는 무시
  if (m6) { const h = m6[1]; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  const mr = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (mr) return [Number(mr[1]), Number(mr[2]), Number(mr[3])];
  return null;
}
const dist = (a, b) => Math.round(Math.sqrt(a.reduce((n, x, i) => n + (x - b[i]) ** 2, 0)));
// 흡수 후보 판별용 토큰 스와치(파싱 가능한 것만)
const SWATCHES = [];
for (const [val, name] of colorIndex) { const rgb = hexToRgb(val); if (rgb) SWATCHES.push({ name, value: val, rgb }); }
function nearestToken(v) {
  const rgb = hexToRgb(v);
  if (!rgb) return null;
  let best = null;
  for (const s of SWATCHES) { const d = dist(rgb, s.rgb); if (!best || d < best.d) best = { ...s, d }; }
  return best;
}
const pxNum = (v) => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') { const m = v.trim().match(/^(-?\d+(?:\.\d+)?)px$/); if (m) return Number(m[1]); }
  return null;
};

// ── ESTree 워커 ──
function walk(node, visit) {
  if (!node || typeof node.type !== 'string') return;
  visit(node);
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'range' || key === 'parent') continue;
    const child = node[key];
    if (Array.isArray(child)) { for (const c of child) if (c && typeof c.type === 'string') walk(c, visit); }
    else if (child && typeof child.type === 'string') walk(child, visit);
  }
}
const litVal = (n) => (n && n.type === 'Literal' ? n.value : undefined);

// 간격 계열 style prop (px 리터럴이면 SP 경유 권장)
const SPACING_PROPS = /^(padding|margin|gap|top|right|bottom|left|width|height|inset|rowGap|columnGap|borderRadius|borderWidth)/;

function lintFile(absPath) {
  const rel = relative(root, absPath).replace(/\\/g, '/');
  const code = readFileSync(absPath, 'utf8');
  let ast;
  try {
    ast = espree.parse(code, { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true });
  } catch (e) {
    return [{ rel, line: 0, sev: 'error', msg: `파싱 실패: ${e.message}` }];
  }
  const findings = [];
  const add = (line, sev, msg) => findings.push({ rel, line, sev, msg });

  walk(ast, (n) => {
    // 1) 공용 재구현 — 네이티브 요소 대신 공용 컴포넌트를 import 해야 하는 경우
    if (n.type === 'JSXOpeningElement' && n.name && n.name.type === 'JSXIdentifier') {
      const tag = n.name.name;
      const attr = (name) => n.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === name);
      const typeAttr = () => { const a = attr('type'); return a && a.value && a.value.type === 'Literal' ? a.value.value : null; };
      const ln = n.loc.start.line;
      if (tag === 'input' && typeAttr() === 'checkbox') add(ln, 'warn', '네이티브 <input type="checkbox"> — 공용 Checkbox(control-checkbox) import 권장. get_component("control-checkbox")');
      if (tag === 'input' && typeAttr() === 'date') add(ln, 'warn', '네이티브 <input type="date"> — 공용 DateField(control-datepicker) import 권장. get_component("control-datepicker")');
      if (tag === 'table') add(ln, 'warn', '네이티브 <table> — 공용 DataTable(table-default) import 권장. get_component("table-default")');
    }

    // 2) style={{...}} 객체의 리터럴 값 검사
    if (n.type === 'JSXAttribute' && n.name.name === 'style'
        && n.value && n.value.type === 'JSXExpressionContainer'
        && n.value.expression.type === 'ObjectExpression') {
      for (const p of n.value.expression.properties) {
        if (p.type !== 'Property' || p.computed) continue;
        const key = p.key.name ?? p.key.value;
        const v = litVal(p.value);
        if (v === undefined || v === null) continue; // 리터럴만(변수·토큰 참조는 통과)
        const ln = (p.value.loc || p.loc).start.line;

        // 2a) 색 — 토큰이 실제 존재하면 '위반'(즉시 교체 가능), 없으면 '경고'(팔레트 미커버)
        if (isColor(v)) {
          const hit = colorIndex.get(norm(v));
          if (hit) add(ln, 'error', `하드코딩 색 "${v}" (${key}) — 토큰 ${hit} 값과 동일. 토큰으로 교체하세요.`);
          else add(ln, 'warn', `하드코딩 색 "${v}" (${key}) — 대응 토큰 없음. 팔레트(SEM/PALETTE)에 추가할지 결정하세요.`);
          continue;
        }
        // 2b) 타이포
        if (key === 'fontSize') {
          const hit = fontSizeIndex.get(norm(typeof v === 'number' ? `${v}px` : v));
          add(ln, 'warn', hit ? `하드코딩 fontSize "${v}" — TYPE.${hit.join('/')} 스프레드 사용({...TYPE.${hit[0]}}).` : `하드코딩 fontSize "${v}" — Typography 스케일 밖. TYPE 스타일을 사용하세요.`);
          continue;
        }
        if (key === 'fontWeight') {
          const hit = weightIndex.get(String(v));
          add(ln, 'warn', hit ? `하드코딩 fontWeight ${v} — ${hit} 사용.` : `하드코딩 fontWeight ${v} — W 위계(300/400/500/600/700/800)에 없음.`);
          continue;
        }
        if (key === 'lineHeight' || key === 'letterSpacing') {
          add(ln, 'warn', `하드코딩 ${key} "${v}" — TYPE 스타일 스프레드에 포함되는 값입니다({...TYPE.*}).`);
          continue;
        }
        // 2c) 간격 (px 리터럴이 SP 스케일과 일치하면 SP 경유 권장 — 정보성)
        if (SPACING_PROPS.test(key)) {
          const px = pxNum(v);
          if (px != null && spacingIndex.has(String(px))) {
            add(ln, 'info', `${key}: ${JSON.stringify(v)} — ${spacingIndex.get(String(px))} 토큰과 동일. SP 경유 권장.`);
          }
        }
      }
    }
  });
  return findings;
}

// ── 실행 ──
const SEV = { error: '❌ 위반', warn: '⚠ 경고', info: 'ℹ 정보' };
const files = targetFiles();

// ── AUDIT: 대응 토큰이 없는 하드코딩 색을 빈도순 집계 + 최근접 토큰 제시(팔레트 공용화 근거) ──
if (AUDIT) {
  const stat = new Map(); // norm색 → { raw, count, props:Set, files:Set }
  for (const abs of files) {
    const rel = relative(root, abs).replace(/\\/g, '/');
    let ast;
    try { ast = espree.parse(readFileSync(abs, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true }); }
    catch { continue; }
    walk(ast, (n) => {
      if (n.type !== 'JSXAttribute' || n.name.name !== 'style') return;
      if (!n.value || n.value.type !== 'JSXExpressionContainer' || n.value.expression.type !== 'ObjectExpression') return;
      for (const p of n.value.expression.properties) {
        if (p.type !== 'Property' || p.computed) continue;
        const v = litVal(p.value);
        if (!isColor(v) || colorIndex.has(norm(v))) continue; // 이미 토큰 있는 건 제외
        const k = norm(v);
        if (!stat.has(k)) stat.set(k, { raw: v, count: 0, props: new Set(), files: new Set() });
        const s = stat.get(k);
        s.count += 1; s.props.add(p.key.name ?? p.key.value); s.files.add(rel);
      }
    });
  }
  const rows = [...stat.values()].sort((a, b) => b.count - a.count);
  const total = rows.reduce((n, r) => n + r.count, 0);
  console.log(`팔레트 공용화 감사 — 대응 토큰 없는 하드코딩 색 ${rows.length}종 / ${total}회 (파일 ${files.length}개)\n`);
  console.log('빈도  색          최근접 토큰 (거리)                용도(prop)');
  console.log('-'.repeat(92));
  for (const r of rows) {
    const nt = nearestToken(r.raw);
    const near = nt ? `${nt.name} ${nt.value} (Δ${nt.d})` : '—';
    const tag = nt && nt.d <= 12 ? ' ⇐ 흡수후보' : (nt && nt.d <= 24 ? ' ~근접' : '');
    console.log(`${String(r.count).padStart(4)}  ${r.raw.padEnd(22)}  ${near.padEnd(34)}  ${[...r.props].join(',')}${tag}`);
  }
  console.log('\n· Δ = RGB 거리. Δ≤12 흡수후보(기존 토큰으로 대체해도 시각차 미미) / Δ가 크면 신규 토큰 검토.');
  process.exit(0);
}

let all = [];
for (const f of files) all = all.concat(lintFile(f));

const byFile = new Map();
for (const x of all) { if (!byFile.has(x.rel)) byFile.set(x.rel, []); byFile.get(x.rel).push(x); }

console.log(`공용 준수 린터 — 검사 파일 ${files.length}개\n`);
if (!all.length) {
  console.log('✅ 하드코딩·공용 이탈 없음.');
} else {
  for (const [rel, list] of byFile) {
    list.sort((a, b) => a.line - b.line);
    console.log(`── ${rel}`);
    for (const x of list) console.log(`  ${SEV[x.sev]}  L${x.line}: ${x.msg}`);
    console.log('');
  }
}
const nErr = all.filter((x) => x.sev === 'error').length;
const nWarn = all.filter((x) => x.sev === 'warn').length;
const nInfo = all.filter((x) => x.sev === 'info').length;
console.log(`합계 — 위반(즉시 교체 가능) ${nErr} · 경고 ${nWarn} · 정보 ${nInfo}`);
console.log('  · 위반 = 대응 토큰이 실제 존재하는데 안 쓴 하드코딩 → 기계적 교체 가능(CI 게이트 대상).');
console.log('  · 경고 = 대응 토큰이 없는 색/타이포/네이티브 재구현 → 팔레트·공용 확장 여부 판단 필요.');

if (STRICT && nErr > 0) {
  console.error(`\n❌ --strict: 토큰이 있는데 하드코딩한 위반 ${nErr}건 — 토큰으로 교체 후 다시 실행하세요.`);
  process.exit(1);
}
