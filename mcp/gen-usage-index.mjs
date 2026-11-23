/**
 * 역참조 인덱스 생성 — "이 토큰/컴포넌트를 바꾸면 어느 화면을 검수해야 하나"에 답하는 데이터입니다.
 *   실행:  node mcp/gen-usage-index.mjs   →  src/data/usage-index.js
 *          node mcp/gen-usage-index.mjs --check   (낡으면 종료코드 1)
 *
 * 왜 필요한가: 토큰 하나를 고칠 때 영향 범위를 알 방법이 없었습니다. `uses`는 손으로 적은 선언이라
 *   실제 코드와 어긋나고(인라인 목업이 많아 과소집계), 화면 수가 37개라 눈으로 훑는 것은 불가능합니다.
 *
 * 근거는 선언이 아니라 **실제 화면 소스**(templates-code.js)입니다. 그래서 이 인덱스는
 *   gen-template-code.mjs 의 추출이 정확할 때만 의미가 있습니다(과다 추출이면 전 화면이 다 걸림).
 *   → 추출기에 검증이 들어가 있고, 이 생성기도 아래에서 이상 징후를 경고합니다.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TEMPLATE_CODE } from '../src/data/templates-code.js';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/data/usage-index.js';
const checkOnly = process.argv.includes('--check');

// 한 단계만 펼쳐 보는 공용 헬퍼 — { 헬퍼 이름: 그 헬퍼가 사는 파일 }
//
// 왜 필요한가: 화면이 공용을 **공용 헬퍼를 통해** 쓰면 화면 소스에는 그 태그가 없습니다.
//   실제 사례 — 영상 옵션 툴바가 공용 Switch 를 쓰는데, 그 툴바를 얹는 실시간영상·집중관제
//   화면의 소스에는 `<VideoOptionsToolbar/>` 만 있어 `check:cmpuse` 가 "선언만 하고 안 쓴다"고
//   판정했습니다. 화면은 공용을 쓰고 있는데 검사만 못 본 것이라, 그 상태로 두면 진짜 부채와
//   구별되지 않습니다.
//
// ⚠ **자동으로 모든 헬퍼를 따라가지 않는 것은 의도입니다** — gen-template-code 의 `include` 와 같은
//   이유입니다. PrevaxTitleBar 처럼 40화면이 공유하는 크롬까지 펼치면 그 안의 공용이 전 화면에
//   걸려 "영향 범위"가 아무 것도 걸러 주지 못합니다. 그래서 **어느 헬퍼를 펼칠지만 손으로 적고**,
//   무엇을 쓰는지는 소스에서 읽습니다(태그 목록을 손으로 적으면 헬퍼가 바뀔 때 조용히 낡습니다).
const EXPAND_HELPERS = {
  VideoOptionsToolbar: 'src/components/Library.jsx',
};

// 헬퍼 이름 → 그 본문에 등장하는 JSX 태그. 0열 `}` 로 닫히는 이 코드베이스의 관례를 씁니다.
const helperTags = {};
for (const [name, file] of Object.entries(EXPAND_HELPERS)) {
  const src = readFileSync(join(root, file), 'utf8');
  const start = src.search(new RegExp(`^(?:export )?(?:function ${name}\\(|const ${name} = )`, 'm'));
  if (start < 0) { helperTags[name] = []; continue; }
  const end = src.indexOf('\n}', start);
  const body = src.slice(start, end < 0 ? src.length : end);
  helperTags[name] = [...new Set([...body.matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)].map((m) => m[1]))];
}

// 코드에서 뽑는 토큰 참조 패턴 — 토큰 모듈의 실제 사용 형태와 1:1
const TOKEN_PATTERNS = [
  [/\bSP\[(\d+)\]/g, (m) => `SP[${m[1]}]`],            // 간격
  [/\bTYPE\.([A-Za-z0-9_]+)/g, (m) => `TYPE.${m[1]}`], // 타이포
  [/\bT\.([A-Za-z0-9_]+)/g, (m) => `T.${m[1]}`],       // 색
  [/\bW\.([A-Za-z0-9_]+)/g, (m) => `W.${m[1]}`],       // 굵기
  [/\bZ\.([A-Za-z0-9_]+)/g, (m) => `Z.${m[1]}`],       // z-index
  [/\bSEM\.([A-Za-z0-9_.]+)/g, (m) => `SEM.${m[1]}`],  // 시맨틱
  [/\bR\[(\d+)\]/g, (m) => `R[${m[1]}]`],              // 모서리(숫자 단계)
  [/\bR\.(full)\b/g, (m) => `R.${m[1]}`],               // 모서리(pill)
  [/\bSPACE\.([A-Za-z0-9_]+)/g, (m) => `SPACE.${m[1]}`],  // 간격 의미 층(관계 이름)
  [/\bCH\.([A-Za-z0-9_]+)/g, (m) => `CH.${m[1]}`],        // 클릭 높이 축
  [/\bLAYOUT\.([A-Za-z0-9_.]+)/g, (m) => `LAYOUT.${m[1]}`],  // 화면 골격
  [/\bSTATE\.([A-Za-z0-9_]+)/g, (m) => `STATE.${m[1]}`],   // 상호작용 상태
];

const byToken = {};      // 토큰 → 화면 id[]
const byComponent = {};  // 컴포넌트(JSX 태그명) → 화면 id[]
const byScreen = {};     // 화면 → { tokens, components }
const warnings = [];

// 공용을 별칭으로 가져온 이름(예: `Tooltip as DsTooltip` — recharts Tooltip 과 겹쳐서)을 원래 export 이름으로 되돌립니다.
//   별칭 태그만 세면 공용 Tooltip 을 쓴 화면이 「선언했는데 안 씀」으로 잡혔습니다(library-nvr-settings · 2026-11-04).
const DS_ALIAS = {};
for (const f of new Set(Object.values(TEMPLATE_CODE).map((e) => e.file).filter(Boolean))) {
  let src = '';
  try { src = readFileSync(join(root, f), 'utf8'); } catch { continue; }
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\.\/ds\/[^'"]+['"]/g)) {
    for (const part of m[1].split(',')) {
      const a = part.trim().match(/^([A-Z][A-Za-z0-9_]*)\s+as\s+([A-Z][A-Za-z0-9_]*)$/);
      if (a) DS_ALIAS[a[2]] = a[1];
    }
  }
}

const add = (bag, key, id) => {
  if (!bag[key]) bag[key] = [];
  if (!bag[key].includes(id)) bag[key].push(id);
};

for (const [id, entry] of Object.entries(TEMPLATE_CODE)) {
  const code = entry.code;
  const tokens = new Set();
  for (const [re, fmt] of TOKEN_PATTERNS) {
    for (const m of code.matchAll(re)) tokens.add(fmt(m));
  }
  // JSX 태그 — 대문자로 시작하는 것만(HTML 태그 제외). 자기 자신·래퍼는 뺀다.
  const comps = new Set();
  for (const m of code.matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)) {
    if (m[1] !== entry.fn && m[1] !== entry.wraps) comps.add(DS_ALIAS[m[1]] || m[1]);
  }
  // 공용 헬퍼를 한 단계만 펼친다 — 헬퍼가 쓰는 공용이 화면 소스에는 안 보이기 때문입니다.
  for (const name of [...comps]) {
    for (const t of helperTags[name] || []) comps.add(t);
  }

  byScreen[id] = { tokens: [...tokens].sort(), components: [...comps].sort() };
  for (const t of tokens) add(byToken, t, id);
  for (const c of comps) add(byComponent, c, id);

  // 이상 징후: 한 화면이 토큰을 과도하게 참조하면 추출이 과다했을 가능성
  if (tokens.size > 120) warnings.push(`${id}: 토큰 참조 ${tokens.size}종 — 추출 범위를 확인하세요`);
}

// 선언(uses)과 실제 코드의 괴리 — 어느 쪽이 맞는지는 사람이 판단할 몫이라 경고로만 남긴다.
const declaredGap = [];
for (const [id, m] of Object.entries(LIBRARY_TEMPLATES)) {
  const declared = (m.uses || []).length;
  const found = (byScreen[id]?.components || []).length;
  if (declared > 0 && found === 0) declaredGap.push(`${id}: uses ${declared}개 선언 · 코드에서 컴포넌트 0개(인라인 목업)`);
}

const sortByCount = (bag) => Object.fromEntries(
  Object.entries(bag).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])),
);

const out = `/* 자동 생성 파일 — 직접 수정 금지. 'node mcp/gen-usage-index.mjs' 로 재생성됩니다. */
/* 역참조 인덱스 — 토큰·컴포넌트를 바꿀 때 검수해야 할 화면 목록. 근거는 templates-code.js(실제 화면 소스). */
export const USAGE_BY_TOKEN = ${JSON.stringify(sortByCount(byToken), null, 2)};

export const USAGE_BY_COMPONENT = ${JSON.stringify(sortByCount(byComponent), null, 2)};

export const USAGE_BY_SCREEN = ${JSON.stringify(byScreen, null, 2)};
`;

// --check: 이 인덱스가 낡으면 where_used 의 영향 범위와 check:pattern 의 화면 집계가 옛 화면을 근거로 삼는다.
//   (앞단 templates-code.js 가 먼저 최신이어야 의미가 있어 check:all 에서 그 뒤에 둔다.)
if (checkOnly) {
  const p = join(root, OUT);
  if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== out) {
    console.error(`[gen-usage-index] ❌ ${OUT} 이 화면 소스와 어긋납니다. node mcp/gen-usage-index.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.error(`[gen-usage-index] ✅ ${OUT} 최신 (화면 ${Object.keys(byScreen).length}개)`);
  process.exit(0);
}

writeFileSync(join(root, OUT), out, 'utf8');

const top = Object.entries(byToken).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
console.error(`[gen-usage-index] ✅ 토큰 ${Object.keys(byToken).length}종 · 컴포넌트 ${Object.keys(byComponent).length}종 · 화면 ${Object.keys(byScreen).length}개`);
console.error(`  최다 사용 토큰: ${top.map(([k, v]) => `${k}(${v.length}화면)`).join(' · ')}`);
for (const w of warnings) console.error(`  ⚠️  ${w}`);
if (declaredGap.length) console.error(`  ℹ️  uses 선언과 코드가 어긋난 화면 ${declaredGap.length}건(인라인 목업 — 공용 컴포넌트 미사용)`);
