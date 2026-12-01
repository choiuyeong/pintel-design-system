/**
 * 그림자(부양) 검사 — 공용 축(`SEM.shadow.*`) 밖의 raw box-shadow 를 **기준선 래칫**으로 막습니다.
 *   실행:  node scripts/check-shadow.mjs                    (기준선보다 늘면 종료코드 1)
 *          node scripts/check-shadow.mjs --update-baseline   (줄었을 때만 낮춰 기록)
 *          node scripts/check-shadow.mjs --json
 *
 * 왜 필요한가: 색·타이포·간격·모서리·클릭높이·상태·레이어에는 검사가 있는데 **그림자만 없었습니다.**
 *   그 사이에 화면 107곳이 저마다 값을 적어 **48종**으로 흩어졌습니다(같은 blur 에 알파가
 *   0.06 과 0.60 이 함께 있었습니다). 축은 `SEM.shadow.*` 3단이고 값은 우리 다크 화면 실측입니다
 *   (근거: docs/foundation-audit.md).
 *
 * ⚠ 간격·모서리와 **다르게 근사 치환을 권하지 않습니다.** blur 30 → 40 은 눈에 보입니다.
 *   그래서 보고는 "가까운 단계" 를 제시하되, 각 값이 **어느 층(Z)에서 쓰이는지** 사람이 보고
 *   축의 어느 단으로 보낼지 정해야 합니다.
 *
 * 무엇을 세는가:
 *   · `boxShadow: '...'` / `` `...` `` 의 문자열 값.
 *   · **부양 그림자만** 셉니다 — 아래 둘은 부양이 아니라 제외합니다:
 *       ① **링/윤곽** `0 0 0 Npx …` — 포커스·선택 표시입니다. 공용은 `STATE.focus*` 이고
 *          index.css 의 `:focus-visible` 이 그립니다. 이 축에 넣으면 두 축이 섞입니다.
 *       ② **색 글로우** `0 0 8px rgba(30,212,90,0.6)` 처럼 검정이 아닌 색 — 상태 강조(신호등·
 *          위험 표시)이고 부양이 아닙니다. 색 검사(check:tokens)가 볼 영역입니다.
 *   · `'none'` 은 그림자 없음이라 세지 않습니다.
 *   · DashboardShadcnRaw.jsx 는 우리 토큰을 안 쓰는 **대조군**이라 제외합니다.
 *
 * ⚠ 그림자는 부양을 표현하는 **세 방법 중 하나**입니다(Seed Elevation: Surface color · Shadow · Stroke).
 *   Seed 는 "Shadow 는 다크 모드에서 잘 보이지 않아 주목도가 높은 몇 안 되는 요소에만 쓴다" 고 합니다.
 *   우리는 다크 전용이므로 **표면 밝기(SEM.background.*)나 테두리(SEM.line.*)로 구분되면
 *   그림자를 얹지 않는 것**이 맞습니다. 이 검사는 "토큰을 쓰라" 이전에 "정말 그림자여야 하나" 를 묻습니다.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEMANTIC_SHADOW } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/shadow.baseline.json');
const EXCLUDE = ['DashboardShadcnRaw.jsx'];

const norm = (v) => v.replace(/\s+/g, '');
const AXIS = new Map(SEMANTIC_SHADOW.map((s) => [norm(s.value), s.key]));

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!e.endsWith('.jsx') || EXCLUDE.includes(e)) continue;
    files.push(p);
  }
})(join(root, 'src'));

// 링(0 0 0 Npx …) 인지 — 첫 세 값이 0 이면 퍼짐만 있는 윤곽선입니다.
const isRing = (v) => /^0\s+0\s+0\s+/.test(v.trim());
// 검정 그림자인지 — rgba(0,0,0,a) 또는 #000 계열. 아니면 색 글로우입니다.
//   ⚠ 2026-11-26 사각 둘을 메웠습니다(코치 K-95 · K-96) — 둘 다 축 밖인데 「색 글로우」로 빠져 래칫이 못 봤습니다(그때 해당 0건 → 숫자 불변):
//     ① hexA(SEM.static.black, a) · hexA('#000', a) 처럼 **헬퍼로 쓴 검정**
//     ② 「${SEM.shadow.raised}, ${SEM.shadow.overlay}」 처럼 **축 토큰 두 겹 이상**(축은 한 겹 · WPF DropShadowEffect 하나).
const isBlack = (v) => /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,/.test(v) || /#000(000)?\b/i.test(v) || /hexA\(\s*(SEM\.static\.black|N\.\w*[Bb]lack|'#000(000)?')/.test(v);
const axisLayers = (v) => (v.match(/SEM\.shadow\.[a-zA-Z]+/g) || []).length;

const hits = [];
let tokenized = 0;
let rawOnAxis = 0;
let rings = 0;
let glows = 0;

for (const p of files) {
  const src = readFileSync(p, 'utf8');
  const rel = relative(root, p).split(String.fromCharCode(92)).join('/');
  src.split(/\r?\n/).forEach((line, i) => {
    // 토큰 참조
    for (const m of line.matchAll(/boxShadow\s*:\s*SEM\.shadow\.[a-zA-Z]+/g)) { void m; tokenized += 1; }
    for (const m of line.matchAll(/boxShadow\s*:\s*'([^'\n]*)'|boxShadow\s*:\s*`([^`\n]*)`/g)) {
      const value = (m[1] !== undefined ? m[1] : m[2]).trim();
      if (!value || value === 'none') continue;
      if (isRing(value)) { rings += 1; continue; }
      if (axisLayers(value) >= 2) { hits.push({ at: `${rel}:${i + 1}`, value }); continue; }
      if (axisLayers(value) === 1 && !isBlack(value)) { tokenized += 1; continue; }
      if (!isBlack(value)) { glows += 1; continue; }
      if (AXIS.has(norm(value))) { rawOnAxis += 1; continue; }
      hits.push({ at: `${rel}:${i + 1}`, value });
    }
  });
}

const byValue = {};
hits.forEach((h) => { byValue[norm(h.value)] = (byValue[norm(h.value)] || 0) + 1; });
const total = hits.length;
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, tokenized, rawOnAxis, rings, glows, byValue, axis: SEMANTIC_SHADOW, hits }, null, 2));
  process.exit(0);
}

// blur 로 무리를 지어 보고합니다 — 축의 어느 단으로 보낼지는 blur 가 가장 잘 말해 줍니다.
// byValue 의 키는 **공백을 제거한** 표기입니다(`08px24pxrgba(0,0,0,0.06)`) — 그 형태로 파싱합니다.
const parse = (v) => {
  const m = /^0(-?[0-9]+)px([0-9]+)pxrgba[(]0,0,0,([0-9.]+)[)]$/.exec(v.replace(/\s+/g, ''));
  return m ? { y: Number(m[1]), blur: Number(m[2]), a: Number(m[3]) } : null;
};
const rung = (blur) => {
  const rows = SEMANTIC_SHADOW.map((s) => ({ key: s.key, blur: (parse(s.value) || { blur: 0 }).blur }));
  return rows.reduce((best, r) => (Math.abs(r.blur - blur) < Math.abs(best.blur - blur) ? r : best), rows[0]).key;
};

console.log('\n그림자 — 공용 축(SEM.shadow.*) 밖 raw box-shadow\n');
console.log('축: ' + SEMANTIC_SHADOW.map((s) => `SEM.shadow.${s.key} = ${s.value}`).join('\n    '));
console.log('');

const rows = Object.entries(byValue).map(([v, n]) => ({ v, n, p: parse(v) })).sort((a, b) => b.n - a.n);
const parsed = rows.filter((r) => r.p);
const unparsed = rows.filter((r) => !r.p);
if (parsed.length) {
  console.log('▸ 단일 레이어 검정 그림자 — 축 밖 (가까운 단은 참고만, blur 가 바뀌면 눈에 보입니다)');
  parsed.forEach(({ v, n, p }) => {
    console.log(`  ${String(n).padStart(3)}회  y=${String(p.y).padStart(2)} blur=${String(p.blur).padStart(2)} α=${p.a}   → 가까운 단 SEM.shadow.${rung(p.blur)}   ${v.slice(0, 44)}`);
  });
}
if (unparsed.length) {
  console.log(`\n▸ 여러 레이어·변수 섞인 것 ${unparsed.reduce((a, r) => a + r.n, 0)}건 — 기계로 못 옮깁니다(사람이 볼 자리)`);
  unparsed.slice(0, 8).forEach(({ v, n }) => console.log(`  ${String(n).padStart(3)}회  ${v.slice(0, 84)}`));
  if (unparsed.length > 8) console.log(`  … 외 ${unparsed.length - 8}종`);
}

// 공용(src/ds)이 축을 벗어난 것은 화면보다 **먼저** 봐야 합니다 — 공용 하나가 어긋나면
//   그것을 쓰는 모든 화면이 함께 어긋나고, 화면을 고쳐도 원인이 남습니다.
const canon = hits.filter((h) => h.at.indexOf('src/ds/') === 0);
if (canon.length) {
  console.log(`\n▸ 공용(src/ds) ${canon.length}건 — 화면보다 먼저 처분할 자리`);
  canon.forEach((h) => {
    const pp = parse(h.value);
    const near = pp ? ` → 같은 역할의 축 SEM.shadow.${rung(pp.blur)}` : '';
    console.log(`  ${h.at.replace('src/ds/', '')}  ${h.value}${near}`);
  });
  console.log('  ⚠ 공용끼리 같은 역할에 서로 다른 값을 쓰고 있으면 그것이 축을 만든 이유입니다.');
}

const allElev = total + tokenized + rawOnAxis;
console.log(`\n  축 밖 ${total}건 — 부양 그림자 전체 ${allElev}건의 ${Math.round((total / allElev) * 100)}%  ← 래칫이 보는 숫자`);
console.log(`  토큰으로 쓴 그림자 ${tokenized}건 — **토큰화율 ${Math.round((tokenized / allElev) * 100)}%** · 축과 같은 값인데 raw ${rawOnAxis}건`);
console.log(`  · 제외: 링(0 0 0 Npx) ${rings}건 — 공용은 STATE.focus* · 색 글로우 ${glows}건 — 상태 강조(부양 아님)`);
console.log(`  ⚠ Seed: "Shadow 는 다크 모드에서 잘 보이지 않아 주목도 높은 몇 안 되는 요소에만" — 표면 밝기·테두리로`);
console.log('     구분되면 그림자를 얹지 마세요. 줄이는 가장 좋은 방법은 토큰화가 아니라 **제거**입니다.');
console.log(`  ${files.length}개 파일`);

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && total > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${total}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total, byValue, note: '축 밖 부양 그림자 — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${total}건${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}
if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-shadow.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (total > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${total} (+${total - prev}). 그림자는 SEM.shadow.* 에서 고르거나, 표면·테두리로 표현하세요.`);
  hits.slice(-8).forEach((h) => console.error(`   ${h.value.slice(0, 60)}  ${h.at}`));
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${total} ≤ ${prev})${total < prev ? ' — 줄었습니다: --update-baseline 로 기록하세요' : ''}`);
