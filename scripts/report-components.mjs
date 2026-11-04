/**
 * 컴포넌트 완성도 집계 — "완성된 컴포넌트가 몇 개인가"에 답합니다.
 *   실행:  node scripts/report-components.mjs [--json]
 *
 * "완성"을 한 단어로 정의할 수 없어 **성숙도 단계**로 셉니다. 근거는 전부 실제 파일·필드입니다.
 *
 *   L3 공용 구현  — src/ds/*.jsx 모듈이 있고 DS_MODULES 에 등록되어
 *                   실제 API(derivedProps)와 생성된 공용 코드가 나간다. **import 해서 그대로 쓴다.**
 *   L2 공용 코드  — 붙여넣을 코드(code)는 있으나 재사용 모듈은 없다.
 *   L1 명세       — 설명·속성표·사용지침만 있다. 코드는 화면에서 인라인으로 만든다.
 *   L0 미문서     — 사이드바에는 있으나 문서가 없다.
 *
 * 판단 필드(whenToUse·combineRule·antiPatterns·examples·tokensUsed)는 "AI/사람이 스스로 고를 수
 * 있는가"를 좌우하므로 따로 집계합니다 — 컴포넌트가 있어도 이게 없으면 매번 물어봐야 합니다.
 */
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { COMPONENT_DOCS, TIERS } from '../src/data/components.js';
import { COMPONENT_PROPS } from '../src/data/components-props.js';
import { DS_MODULES } from '../mcp/ds-modules.mjs';
import { USAGE_BY_COMPONENT } from '../src/data/usage-index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const asJson = process.argv.includes('--json');

// Component 탭 + Service Domains 의 전용 컴포넌트만 센다(Foundation 토큰 문서·콘솔 가이드는 컴포넌트가 아님).
const TARGET_TIERS = ['component', 'service-domain'];
const rows = [];
for (const tierId of TARGET_TIERS) {
  const tier = TIERS[tierId];
  for (const g of tier.groups || []) {
    for (const c of g.categories || []) {
      for (const k of c.children || []) {
        if (/overview/.test(k.id)) continue;         // 도메인 개요 페이지는 컴포넌트가 아님
        const d = COMPONENT_DOCS[k.id];
        const mod = DS_MODULES[k.id];
        const hasImpl = Boolean(mod) && existsSync(join(root, 'src/ds', mod));
        const derived = COMPONENT_PROPS[k.id];
        const level = !d ? 0
          : (hasImpl && derived ? 3
            : (d.code ? 2 : 1));
        rows.push({
          id: k.id,
          name: k.name,
          tier: tierId,
          group: g.label || tierId,
          level,
          module: mod || null,
          props: derived ? derived.props.length : 0,
          importPath: d?.importPath || null,
          judgement: ['whenToUse', 'combineRule', 'antiPatterns', 'examples', 'tokensUsed']
            .filter((f) => d && d[f] !== undefined && (!Array.isArray(d[f]) || d[f].length)),
          spec: ['overview', 'properties', 'behavior', 'usage', 'aliases']
            .filter((f) => d && d[f] !== undefined && (!Array.isArray(d[f]) || d[f].length)),
        });
      }
    }
  }
}

// ── 채택(adoption) — "만들었는데 쓰이고 있나"
//  ⚠ 파일명으로 태그를 추측하면 안 됩니다. Loading.jsx 는 <Spinner>·<LinearLoading> 를 내보내고
//    Chart.jsx 는 <ChartContainer> 를 내보내므로, 파일명 기준으로 세면 **없는 0 이 만들어집니다**
//    (실제로 Loading·Chart 가 0 으로 나왔고 src 에는 Spinner 5곳·ChartContainer 1곳이 있었습니다).
//    그래서 배럴(src/ds/index.js)에서 파일별 **실제 export 이름**을 읽습니다.
const barrel = readFileSync(join(root, 'src/ds/index.js'), 'utf8');
const EXPORTS_BY_FILE = {};
for (const m of barrel.matchAll(/export \{([^}]*)\} from '\.\/([^']+)'/g)) {
  const names = m[1].split(',').map((x) => x.trim()).filter((x) => /^[A-Z][A-Za-z0-9]*$/.test(x));
  EXPORTS_BY_FILE[m[2]] = (EXPORTS_BY_FILE[m[2]] || []).concat(names);
}
// src 전체 사용 횟수(문서 Playground 포함) — 화면 채택과 뜻이 다릅니다.
const srcFiles = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const fp = join(dir, e.name);
    if (e.isDirectory()) walk(fp);
    else if (e.name.endsWith('.jsx')) srcFiles.push(readFileSync(fp, 'utf8'));
  }
})(join(root, 'src'));
const allSrc = srcFiles.join(String.fromCharCode(10));
// 태그 뒤 한 글자로 판정합니다 — 템플릿 리터럴 안에서는 정규식 이스케이프가 그대로 안 살아남아
//   (`[\s/>]` 가 `[s/>]` 로 읽혀 Button 이 0곳으로 나왔습니다) 문자 코드로 비교합니다.
const NEXT_OK = new Set([32, 9, 10, 13, 47, 62]);   // space · tab · LF · CR · / · >
const countInSrc = (tag) => {
  const parts = allSrc.split('<' + tag);
  let n = 0;
  for (let i = 1; i < parts.length; i += 1) if (NEXT_OK.has(parts[i].charCodeAt(0))) n += 1;
  return n;
};

for (const r of rows) {
  if (r.level !== 3 || !r.module) continue;
  const tags = EXPORTS_BY_FILE[r.module] || [r.module.replace(/\.jsx$/, '')];
  const screens = new Set();
  tags.forEach((t) => (USAGE_BY_COMPONENT[t] || []).forEach((sc) => screens.add(sc)));
  r.tags = tags;
  r.screens = screens.size;             // 관제 화면 채택(공용 코드 추출 대상 기준)
  r.srcUses = tags.reduce((a, t) => a + countInSrc(t), 0);   // 문서 Playground 까지 포함
}

// 공용이 있는데 안 쓰는 대표 사례 — 버튼. 눌리는 것의 hover·focus-visible 이 여기서 갈립니다.
const canonBtn = countInSrc('Button');
const rawBtn = (allSrc.match(/<button[\s>]/g) || []).length;

const byLevel = [0, 1, 2, 3].map((l) => rows.filter((r) => r.level === l));
const pct = (n) => `${((n / rows.length) * 100).toFixed(0)}%`;

if (asJson) {
  const l3 = byLevel[3];
  console.log(JSON.stringify({
    total: rows.length,
    byLevel: byLevel.map((a) => a.length),
    adoption: {
      l3: l3.length,
      usedInScreens: l3.filter((r) => r.screens > 0).length,
      unusedInScreens: l3.filter((r) => !r.screens).map((r) => r.name),
      unusedAnywhere: l3.filter((r) => !r.srcUses).map((r) => r.name),
      canonButton: canonBtn,
      rawButton: rawBtn,
    },
    rows,
  }, null, 2));
  process.exit(0);
}

console.log(`컴포넌트 완성도 — 총 ${rows.length}개 (Component 탭 + 도메인 전용)`);
console.log('');
console.log('| 단계 | 뜻 | 개수 | 비율 |');
console.log('|---|---|---|---|');
console.log(`| L3 공용 구현 | import 해서 그대로 사용 | ${byLevel[3].length} | ${pct(byLevel[3].length)} |`);
console.log(`| L2 공용 코드 | 붙여넣을 코드 제공 | ${byLevel[2].length} | ${pct(byLevel[2].length)} |`);
console.log(`| L1 명세 | 설명·속성표만 | ${byLevel[1].length} | ${pct(byLevel[1].length)} |`);
console.log(`| L0 미문서 | 문서 없음 | ${byLevel[0].length} | ${pct(byLevel[0].length)} |`);
console.log('');

console.log(`▸ L3 공용 구현 ${byLevel[3].length}개 — 실제 API prop 수`);
for (const r of byLevel[3].sort((a, b) => b.props - a.props)) {
  console.log(`   ${r.name.padEnd(22)} ${String(r.props).padStart(2)} props  ${r.module}${r.importPath ? '' : '   ⚠ 문서에 importPath 없음'}`);
}
console.log('');

const l3 = byLevel[3];
const used = l3.filter((r) => r.screens > 0);
const deadInScreens = l3.filter((r) => !r.screens);
const deadAnywhere = l3.filter((r) => !r.srcUses);
console.log(`▸ 채택 — L3 ${l3.length}개 중 관제 화면이 실제로 쓰는 것 ${used.length}개 (${Math.round((used.length / l3.length) * 100)}%)`);
console.log('   "만들었다"와 "쓰인다"는 다릅니다. 안 쓰이는 공용은 화면이 같은 것을 인라인으로 다시 그리고 있다는 뜻입니다.');
for (const r of l3.slice().sort((a, b) => a.screens - b.screens)) {
  const mark = r.screens === 0 ? (r.srcUses === 0 ? '  ⚠ 아무 데서도 안 씀' : '  ⚠ 화면 0 (문서 Playground 만)') : '';
  console.log(`   ${String(r.screens).padStart(2)}화면 / src ${String(r.srcUses).padStart(3)}곳  ${r.name.padEnd(20)}${mark}`);
}
if (deadAnywhere.length) console.log(`   → 아무 데서도 안 쓰는 공용 ${deadAnywhere.length}개: ${deadAnywhere.map((r) => r.name).join(', ')}`);
if (deadInScreens.length) console.log(`   → 화면 채택 0 인 공용 ${deadInScreens.length}개: ${deadInScreens.map((r) => r.name).join(', ')}`);
console.log(`   → 공용 <Button> ${canonBtn}곳 vs raw <button> ${rawBtn}곳 — 공용 비율 ${Math.round((canonBtn / (canonBtn + rawBtn)) * 100)}%`);
console.log('');

const judged = rows.filter((r) => r.judgement.length > 0);
console.log(`▸ 판단 필드 보유 ${judged.length}개 (${pct(judged.length)}) — 없으면 "언제 쓰나"를 매번 사람이 정해야 함`);
for (const f of ['whenToUse', 'combineRule', 'antiPatterns', 'examples', 'tokensUsed']) {
  console.log(`   ${f.padEnd(13)} ${rows.filter((r) => r.judgement.includes(f)).length}`);
}
console.log('');

const thin = rows.filter((r) => r.level > 0 && r.spec.length < 4);
if (thin.length) {
  console.log(`▸ 명세가 얇은 항목 ${thin.length}개 (overview·properties·behavior·usage·aliases 중 4개 미만)`);
  for (const r of thin) console.log(`   ${r.name} (${r.id}) — 보유: ${r.spec.join(', ') || '없음'}`);
  console.log('');
}

// 구현은 있는데 등록/문서가 못 따라온 경우
const implFiles = readdirSync(join(root, 'src/ds')).filter((f) => /\.jsx$/.test(f));
const unregistered = implFiles.filter((f) => !Object.values(DS_MODULES).includes(f));
if (unregistered.length) console.log(`⚠ src/ds 구현이나 DS_MODULES 미등록: ${unregistered.join(', ')}`);
const noImportPath = byLevel[3].filter((r) => !r.importPath);
if (noImportPath.length) console.log(`⚠ L3 인데 문서에 importPath 없음: ${noImportPath.map((r) => r.id).join(', ')}`);
