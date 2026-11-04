/**
 * 패턴 반복 검사 — "공용이 못 담아서 화면마다 다시 그린 것"을 데이터로 잡습니다.
 *   실행:  node scripts/check-pattern.mjs
 *          node scripts/check-pattern.mjs --update-baseline   (현재 상태를 기준선으로 기록)
 *          node scripts/check-pattern.mjs --json              (에이전트용 기계 판독 출력)
 *
 * 왜 필요한가: 화면은 41개까지 늘었는데 공용(src/ds)은 10종에서 멈춰 있습니다.
 *   check:cmpuse 는 "공용을 쓴다고 선언하고 안 쓴 것"을 잡지만, **애초에 공용이 없어서
 *   화면마다 같은 것을 다시 만든 것**은 아무도 세지 않았습니다. 그 반복이 곧 공용화 대기열이고,
 *   반복의 prop 차이가 곧 "공용 API를 어디까지 넓혀야 하는가"의 답입니다.
 *
 * 두 종류를 봅니다 — 성격이 달라서 처분도 다릅니다.
 *   A. 중복 정의(ratchet): 서로 다른 화면 함수 안에서 같은 것을 각각 인라인으로 정의한 헬퍼.
 *      이름 유사도 + (prop 집합 | 본문 지문) 유사도로 묶습니다. **늘면 실패**합니다.
 *   B. 화면 파일 공용 헬퍼(보고 전용): 파일 최상위에 있고 2개 이상 화면이 쓰는데 공용이 아닌 것.
 *      이건 이미 재사용되고 있으므로 **늘어도 실패시키지 않습니다** — 더 쓰는 건 옳은 행동이고,
 *      실패시키면 재사용을 벌주게 됩니다. 대신 "몇 화면이 쓰는지" 순위로 승격 우선순위를 냅니다.
 *
 * 판정 근거는 선언이 아니라 실제 소스입니다(src/components/*.jsx 원본 + usage-index).
 *   유사도는 휴리스틱이라 후보를 "찾아주는" 도구지 결론이 아닙니다 — 승격 여부는 사람이 정합니다.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TEMPLATE_CODE } from '../src/data/templates-code.js';
import { USAGE_BY_COMPONENT } from '../src/data/usage-index.js';
import { COMPONENT_PROPS } from '../src/data/components-props.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = 'scripts/pattern.baseline.json';
const update = process.argv.includes('--update-baseline');
const asJson = process.argv.includes('--json');

/* ── 1. 화면 소스 파일과 화면 함수 매핑 ─────────────────────────────────────
   여러 화면 id 가 같은 함수를 가리킵니다(설정/보관주기/이벤트 → PrevaxSettingsScreen).
   화면 id 로 묶으면 같은 함수가 3번 세어져 "중복"이 조작됩니다 — 반드시 함수 단위로 묶습니다. */
const screenIdsByFn = new Map();
for (const [id, e] of Object.entries(TEMPLATE_CODE)) {
  const k = `${e.file}::${e.fn}`;
  if (!screenIdsByFn.has(k)) screenIdsByFn.set(k, []);
  screenIdsByFn.get(k).push(id);
}
const SRC_FILES = [...new Set(Object.values(TEMPLATE_CODE).map((e) => e.file))];

/* ── 2. 파일 최상위 단위(컴포넌트) 잘라내기 ───────────────────────────────
   이 코드베이스는 최상위 함수가 0열 `}` 로 닫힙니다(gen-template-code 와 같은 규약). */
function topLevelUnits(src, file) {
  const units = [];
  const re = /^(?:export\s+(?:default\s+)?)?(?:function\s+([A-Za-z][A-Za-z0-9_]*)\s*\(|const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>)/gm;
  let m;
  while ((m = re.exec(src))) {
    const name = m[1] || m[2];
    const from = m.index;
    const rel = src.slice(from + m[0].length).search(/\n\}[;\s]*\n/);
    const to = rel === -1 ? src.length : from + m[0].length + rel + 2;
    const body = src.slice(from, to);
    if (!/<[A-Za-z]/.test(body)) continue;          // JSX 를 내지 않으면 컴포넌트가 아니다(상수·유틸)
    units.push({ name, file, from, to, body, line: src.slice(0, from).split('\n').length });
    re.lastIndex = to;
  }
  return units;
}

/* ── 3. 단위 안쪽의 인라인 헬퍼 정의 뽑기 ────────────────────────────────── */
const HOOKISH = /^(handle|on[A-Z]|use[A-Z]|set[A-Z]|toggle|fmt|calc|get[A-Z]|is[A-Z])/;

function innerDefs(unit) {
  const defs = [];
  const re = /\n(\s+)(?:const\s+([A-Za-z][A-Za-z0-9_]*)\s*=\s*(?:\(([^)]*)\)|([A-Za-z0-9_]+))\s*=>|function\s+([A-Za-z][A-Za-z0-9_]*)\s*\(([^)]*)\))/g;
  let m;
  while ((m = re.exec(unit.body))) {
    const name = m[2] || m[5];
    const params = (m[3] ?? m[6] ?? '') || '';
    if (HOOKISH.test(name)) continue;
    const body = bodyAt(unit.body, m.index + m[0].length);
    if (!/<[A-Za-z]/.test(body)) continue;          // JSX 를 내지 않는 헬퍼는 대상 아님
    defs.push({
      name,
      props: propsOf(params),
      body: fingerprint(body),
      unit: unit.name,
      file: unit.file,
      line: unit.line + unit.body.slice(0, m.index).split('\n').length,
      screens: screenIdsByFn.get(`${unit.file}::${unit.name}`) || [],
    });
  }
  return defs;
}

/** 정의 헤더 뒤부터 **실제 본문만** 잘라낸다.
 *  고정 길이 창으로 자르면 뒤따르는 남의 코드가 섞여 들어와(핸들러가 JSX 헬퍼로 오인됨) 지문이 오염된다. */
function bodyAt(src, i) {
  let k = i;
  while (k < src.length && /\s/.test(src[k])) k++;
  if (src[k] === '=' && src[k + 1] === '>') { k += 2; while (k < src.length && /\s/.test(src[k])) k++; }
  const open = src[k];
  const close = open === '{' ? '}' : open === '(' ? ')' : null;
  if (!close) {                                     // 한 줄 표현식 본문
    const end = src.indexOf('\n', k);
    return src.slice(k, end === -1 ? src.length : end);
  }
  let depth = 0;
  const cap = Math.min(src.length, k + 8000);
  for (let p = k; p < cap; p++) {
    if (src[p] === open) depth++;
    else if (src[p] === close && --depth === 0) return src.slice(k, p + 1);
  }
  return src.slice(k, cap);
}

/** `{ a, b = 1, ...rest }` → ['a','b']. 구조분해가 아니면 빈 배열(=prop 비교 불가). */
function propsOf(params) {
  const d = params.match(/\{([\s\S]*)\}/);
  if (!d) return [];
  return [...new Set(d[1].split(',').map((s) => s.trim().split(/[=:]/)[0].trim()).filter((s) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s)))];
}

/** 본문 지문 — 쓰인 JSX 태그 + CSS 속성 이름. 구조분해가 없는 헬퍼를 묶는 근거로 쓴다. */
function fingerprint(win) {
  const s = new Set();
  for (const m of win.matchAll(/<([A-Za-z][A-Za-z0-9]*)/g)) s.add(`<${m[1]}`);
  for (const m of win.matchAll(/\b([a-z][A-Za-z]{2,})\s*:/g)) s.add(m[1]);
  return [...s];
}

const norm = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
const bigrams = (s) => { const g = []; for (let i = 0; i < s.length - 1; i++) g.push(s.slice(i, i + 2)); return g; };
function dice(a, b) {
  if (a === b) return 1;
  const A = bigrams(a); const B = new Set(bigrams(b));
  if (!A.length || !B.size) return 0;
  let hit = 0;
  for (const g of A) if (B.has(g)) hit++;
  return (2 * hit) / (A.length + B.size);
}
function jaccard(a, b) {
  if (!a.length || !b.length) return 0;
  const B = new Set(b);
  const inter = a.filter((x) => B.has(x)).length;
  return inter / (new Set([...a, ...b]).size);
}

/* ── 4. 수집 ──────────────────────────────────────────────────────────────── */
const allUnits = [];
const allDefs = [];
for (const file of SRC_FILES) {
  const src = readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const units = topLevelUnits(src, file);
  allUnits.push(...units);
  for (const u of units) allDefs.push(...innerDefs(u));
}

/* ── 5. A: 서로 다른 단위에 흩어진 인라인 헬퍼 묶기(union-find) ────────────
   같은 단위 안의 정의끼리는 묶지 않습니다(한 화면 내부 반복은 그 화면의 문제). */
const parent = allDefs.map((_, i) => i);
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
const union = (a, b) => { const ra = find(a); const rb = find(b); if (ra !== rb) parent[rb] = ra; };

for (let i = 0; i < allDefs.length; i++) {
  for (let j = i + 1; j < allDefs.length; j++) {
    const a = allDefs[i]; const b = allDefs[j];
    if (a.unit === b.unit) continue;
    const nameSim = dice(norm(a.name), norm(b.name));
    if (nameSim < 0.7) continue;
    const shapeSim = Math.max(jaccard(a.props, b.props), jaccard(a.body, b.body));
    // 이름이 완전히 같으면 형태 기준을 낮춘다(같은 이름은 같은 역할일 확률이 높다).
    if (shapeSim >= (nameSim === 1 ? 0.35 : 0.5)) union(i, j);
  }
}
const clusters = new Map();
allDefs.forEach((d, i) => {
  const r = find(i);
  if (!clusters.has(r)) clusters.set(r, []);
  clusters.get(r).push(d);
});
const dupes = [...clusters.values()]
  .filter((c) => new Set(c.map((d) => d.unit)).size >= 2)
  .sort((a, b) => b.length - a.length);

/* ── 6. B: 파일 최상위 공용 헬퍼 중 공용이 아닌 것 ────────────────────────── */
const canonTags = new Set(Object.values(COMPONENT_PROPS).map((c) => c.component));
const screenFns = new Set([...screenIdsByFn.keys()].map((k) => k.split('::')[1]));
const shared = allUnits
  .filter((u) => !canonTags.has(u.name) && !screenFns.has(u.name))
  .map((u) => ({ ...u, usedBy: USAGE_BY_COMPONENT[u.name] || [] }))
  .filter((u) => u.usedBy.length >= 2)
  .sort((a, b) => b.usedBy.length - a.usedBy.length);

/* ── 7. "공용이 왜 못 담는지" — 가장 가까운 공용과 prop 차이 ────────────────
   역할 힌트(이름 조각)로 공용을 먼저 좁히고, 없으면 이름 유사도로 찾습니다.
   결과의 `missing` 이 곧 공용 API 확장 후보입니다. */
const ROLE_HINTS = [
  [/badge|sev|severity/, 'event-badge-default'],
  [/chk|check|tick|ckrow/, 'control-checkbox'],
  [/table|tbl|^th$|^td$|^tr$|row|cell|head/, 'table-default'],
  [/date|calendar|period/, 'control-datepicker'],
  [/spin|loading|skeleton/, 'loading-default'],
  [/menu|context|dropdown|popover/, 'present-menu'],
  [/section|header|title/, 'section-header-default'],
  [/number|stepper|spinbox/, 'field-number'],
  [/video|player|stream|cam/, 'media-video'],
  [/btn|button|filter|tab|chip|toggle/, 'filter-button-default'],
];

function nearestCanon(name, props) {
  const n = norm(name);
  const hinted = ROLE_HINTS.find(([re]) => re.test(n));
  const pool = Object.entries(COMPONENT_PROPS);
  let best = null;
  for (const [id, c] of pool) {
    const canonProps = c.props.map((p) => p.name);
    const score = dice(n, norm(c.component)) * 0.6 + jaccard(props, canonProps) * 0.4
      + (hinted && hinted[1] === id ? 0.35 : 0);
    if (!best || score > best.score) best = { id, component: c.component, canonProps, score };
  }
  if (!best || best.score < 0.3) return { id: null, missing: props, coverage: 0, reason: '대응 공용 없음 — 신설 후보' };
  const missing = props.filter((p) => !best.canonProps.includes(p));
  const coverage = props.length ? (props.length - missing.length) / props.length : null;
  // 이름만 비슷하고 prop 이 거의 안 겹치면 "공용에 prop 을 더하면 된다"가 아니라 다른 물건이다.
  // 단, 역할 힌트가 걸린 경우(배지·체크박스 등)는 같은 역할인데 **prop 이름이 어긋난 것**이므로 내리지 않는다.
  const roleMatched = hinted && hinted[1] === best.id;
  const weak = coverage !== null && coverage < 0.34 && !roleMatched;
  return {
    id: weak ? null : best.id,
    component: best.component,
    score: Number(best.score.toFixed(2)),
    missing,
    coverage,
    reason: coverage === null
      ? `prop 이 없어 비교 불가 — 본문 대조 필요(가장 가까운 공용: ${best.component})`
      : weak
        ? `공용 ${best.component} 와 공통 prop ${props.length - missing.length}/${props.length} — 확장이 아니라 신설 후보`
        : missing.length
          ? `공용 ${best.component} 에 없는 prop: ${missing.join(', ')} (나머지 ${props.length - missing.length}개는 덮임)`
          : `prop 은 공용 ${best.component} 로 전부 덮임 — 재구현 이유가 코드에 없음(대체 검토)`,
  };
}

/* ── 8. 기준선(A만 래칫) ──────────────────────────────────────────────────── */
const dupKey = (d) => `${d.unit}::${d.name}`;
const current = dupes.flatMap((c) => c.map(dupKey)).sort();

if (update) {
  writeFileSync(join(root, BASELINE), `${JSON.stringify({
    note: '화면마다 다시 그린 인라인 헬퍼(공용화 대기열). 줄어드는 방향으로만 갱신하세요.',
    count: current.length,
    clusters: dupes.length,
    dupes: current,
  }, null, 2)}\n`, 'utf8');
  console.log(`[check-pattern] ✅ 기준선 기록 — 중복 정의 ${current.length}건 / ${dupes.length}묶음 → ${BASELINE}`);
  process.exit(0);
}

const report = {
  clusters: dupes.map((c) => {
    const props = [...new Set(c.flatMap((d) => d.props))];
    return {
      name: c[0].name,
      count: c.length,
      units: [...new Set(c.map((d) => d.unit))],
      screens: [...new Set(c.flatMap((d) => d.screens))],
      props,
      sites: c.map((d) => ({ at: `${d.file}:${d.line}`, name: d.name, unit: d.unit, props: d.props })),
      canon: nearestCanon(c[0].name, props),
    };
  }),
  shared: shared.map((u) => ({
    name: u.name,
    at: `${u.file}:${u.line}`,
    screens: u.usedBy.length,
    usedBy: u.usedBy,
    canon: nearestCanon(u.name, propsOf((u.body.match(/\(([^)]*)\)/) || [])[1] || '')),
  })),
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

/* ── 9. 사람용 보고 ──────────────────────────────────────────────────────── */
console.log(`[check-pattern] 화면 함수 ${screenFns.size}개 · 최상위 컴포넌트 ${allUnits.length}개 · 인라인 헬퍼 ${allDefs.length}개 · 공용 ${canonTags.size}종`);

if (report.clusters.length) {
  console.log(`\n  ▸ A. 화면마다 다시 그린 헬퍼 ${current.length}건 / ${report.clusters.length}묶음 — 공용화 대기열`);
  for (const c of report.clusters.slice(0, 12)) {
    console.log(`      ${c.name} ×${c.count}  (${c.units.slice(0, 4).join(', ')}${c.units.length > 4 ? ` 외 ${c.units.length - 4}` : ''})`);
    console.log(`        props: ${c.props.length ? c.props.join(', ') : '(구조분해 없음)'}`);
    console.log(`        공용: ${c.canon.reason}`);
    console.log(`        위치: ${c.sites.slice(0, 3).map((s) => s.at).join(' · ')}${c.sites.length > 3 ? ' …' : ''}`);
  }
  if (report.clusters.length > 12) console.log(`      … 외 ${report.clusters.length - 12}묶음 (--json 으로 전체 확인)`);
}

if (report.shared.length) {
  console.log(`\n  ▸ B. 화면 파일 공용 헬퍼 ${report.shared.length}종 — 이미 여러 화면이 쓰는데 공용이 아님(보고 전용, 실패시키지 않음)`);
  for (const s of report.shared.slice(0, 10)) {
    console.log(`      ${s.name} — ${s.screens}화면 (${s.usedBy.slice(0, 3).join(', ')}${s.usedBy.length > 3 ? ' …' : ''})  ${s.at}`);
    console.log(`        공용: ${s.canon.reason}`);
  }
  if (report.shared.length > 10) console.log(`      … 외 ${report.shared.length - 10}종`);
  console.log('      (승격하면 화면에서 import 로 바뀌고 check:cmpuse 의 uses 선언도 사실이 됩니다.)');
}

if (!existsSync(join(root, BASELINE))) {
  console.error(`\n[check-pattern] ❌ 기준선이 없습니다. --update-baseline 로 현재 상태를 먼저 기록하세요.`);
  process.exit(1);
}
const base = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
const known = new Set(base.dupes || []);
const added = current.filter((k) => !known.has(k));
const fixed = [...known].filter((k) => !current.includes(k));

if (fixed.length) {
  console.log(`\n  ✅ 해소 ${fixed.length}건 — 기준선을 줄여 기록하세요: npm run check:pattern -- --update-baseline`);
  for (const f of fixed.slice(0, 8)) console.log(`      ${f}`);
}
if (added.length) {
  console.error(`\n[check-pattern] ❌ 새 중복 정의 ${added.length}건 (기준선 ${known.size}건 대비 악화)`);
  for (const a of added) {
    const d = allDefs.find((x) => dupKey(x) === a);
    console.error(`      ${a} — ${d?.file}:${d?.line}`);
  }
  console.error('    공용(src/ds)을 쓰거나, 공용이 못 담으면 공용 API 를 넓히세요(반복을 늘리지 말 것).');
  process.exit(1);
}
console.log(`\n[check-pattern] ✅ 기준선 대비 악화 없음 (알려진 중복 ${known.size}건)`);
