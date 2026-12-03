/**
 * Library 화면 4점 등록 교차검증 — 화면 하나를 추가할 때 손으로 등록해야 하는 4곳이 어긋났는지 검사합니다.
 *   실행:  node scripts/check-registry.mjs        (위반 있으면 종료코드 1)
 *
 * 왜 필요한가: 새 화면은 아래 4곳에 모두 등록돼야 하는데, 하나를 빠뜨려도 화면은 그냥 "그럴듯하게" 동작합니다.
 *   ① src/data/components.js  TIERS            → 사이드바에 나타남 (없으면 도달 불가)
 *   ② src/data/templates.js   LIBRARY_TEMPLATES → 제목·설명·uses (없으면 MCP list_templates 누락)
 *   ③ src/components/Library.jsx RENDERERS      → 실제 렌더 (없으면 조용히 library-login 으로 폴백)
 *   ④ mcp/gen-template-code.mjs SCREENS         → MCP 가 주는 공용 JSX 소스 (없으면 code 없이 서빙)
 *   실제로 ④ 누락이 12건 있었고(감사에서 발견), 그 화면들은 MCP 로 공용 코드를 받을 수 없었습니다.
 *
 * 검사 방식: ①②④는 모듈/소스에서 id 집합을 읽고, ③은 JSX라 import 대신 소스 텍스트에서 키를 파싱합니다.
 *
 * ⑤ 변경 기록의 성격(kind) — CHANGELOG_KIND 밖 값은 화면이 조용히 '문서'로 떨어뜨립니다.
 *
 * ⑥ **공용 컴포넌트 3점 등록** — 화면과 같은 종류의 함정이 src/ds 쪽에도 있었습니다.
 *   새 공용은 세 곳에 모두 등록돼야 하는데 하나를 빠뜨려도 아무 오류가 안 납니다:
 *     ⓐ src/ds/X.jsx            → 구현
 *     ⓑ src/ds/index.js         → 배럴 export (없으면 `report:components` 채택 집계에서 **없는 0** 이 생깁니다)
 *     ⓒ mcp/ds-modules.mjs      → 문서 id ↔ 파일 (없으면 Progress Board 가 **미구현으로 세고**
 *                                  MCP get_component 이 공용 코드·derivedProps 를 못 줍니다)
 *   실제로 ActionArea 를 만들고 ⓒ를 빠뜨려, 공용이 있는데 보드가 계속 Not Ready 였습니다(2026-09-08).
 *   ⚠ 반대 방향(ⓒ에 있는데 ⓐ가 없음)은 `gen-component-props.mjs` 가 이미 봅니다 — 여기서는 ⓐ→ⓑ·ⓒ만 봅니다.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TIERS } from '../src/data/components.js';
import { LIBRARY_TEMPLATES } from '../src/data/templates.js';
import { TEMPLATE_CODE } from '../src/data/templates-code.js';
import { CHANGELOG, CHANGELOG_KIND } from '../src/data/changelog.js';
import { DS_MODULES } from '../mcp/ds-modules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// 의도적 예외 — 이유를 반드시 남긴다(예외가 늘어나면 규칙이 무의미해지므로).
const DOC_ONLY = {
  'library-permission2':
    'library-permission 렌더러가 권한 설정 + 권한 설정 2를 한 페이지에 세로로 쌓아 렌더한다. '
    + '그래서 사이드바 항목(①)과 전용 렌더러(③)가 없고, 문서·공용 코드(②④)로만 노출된다.',
};

/** 소스 텍스트에서 `const NAME = {` 블록의 최상위 문자열 키를 뽑는다(JSX/생성기 파일용). */
function objectKeys(file, decl) {
  const src = readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const at = src.indexOf(decl);
  if (at === -1) throw new Error(`${file} 에서 ${decl} 를 찾을 수 없음 — 검사기가 낡았습니다`);
  const body = src.slice(at + decl.length);
  const end = body.indexOf('\n};');
  const block = end === -1 ? body : body.slice(0, end);
  return new Set([...block.matchAll(/^ {2}'([^']+)':/gm)].map((m) => m[1]));
}

const tierIds = new Set();
for (const tier of Object.values(TIERS)) {
  for (const g of tier.groups || []) {
    for (const c of g.categories || []) {
      for (const k of c.children || []) if (k.id.startsWith('library-')) tierIds.add(k.id);
    }
  }
}
const meta = new Set(Object.keys(LIBRARY_TEMPLATES));
const renderers = objectKeys('src/components/Library.jsx', 'const RENDERERS = {');
const screens = objectKeys('mcp/gen-template-code.mjs', 'const SCREENS = {');
const code = new Set(Object.keys(TEMPLATE_CODE));

const problems = [];
const allow = (id, where) => {
  if (!DOC_ONLY[id]) return false;
  return where === 'tier' || where === 'renderer';   // 문서 전용은 ①③만 면제
};
const diff = (a, b) => [...a].filter((x) => !b.has(x));

for (const id of diff(tierIds, meta)) problems.push(`${id} — ① 사이드바에 있으나 ② LIBRARY_TEMPLATES 메타 없음(제목·설명 없이 열림)`);
for (const id of diff(meta, tierIds)) if (!allow(id, 'tier')) problems.push(`${id} — ② 메타는 있으나 ① 사이드바에 없음(사용자가 도달할 수 없음)`);
for (const id of diff(meta, renderers)) if (!allow(id, 'renderer')) problems.push(`${id} — ③ RENDERERS 없음(조용히 library-login 으로 폴백됨)`);
for (const id of diff(renderers, meta)) problems.push(`${id} — ③ 렌더러만 있고 ② 메타 없음(죽은 렌더러)`);
for (const id of diff(meta, screens)) problems.push(`${id} — ④ SCREENS 없음(MCP get_component 이 공용 코드를 못 줌)`);
for (const id of diff(screens, meta)) problems.push(`${id} — ④ SCREENS 에만 있고 ② 메타 없음`);
for (const id of diff(screens, code)) problems.push(`${id} — ④ 등록됐으나 templates-code.js 에 코드 없음(npm run gen:template-code 필요)`);

// 메타 필수 필드
for (const [id, m] of Object.entries(LIBRARY_TEMPLATES)) {
  if (!m.title) problems.push(`${id} — ② title 없음`);
  if (!m.description) problems.push(`${id} — ② description 없음`);
  if (!Array.isArray(m.uses) || m.uses.length === 0) problems.push(`${id} — ② uses 비어 있음(plan_screen 추천 정확도가 떨어짐)`);
  // interactions[].notes 는 **문자열 배열**입니다 — 문자열이면 Library.jsx 가 it.notes.map 에서 화면 전체를 깹니다
  //   (it.notes?.length > 0 은 문자열에도 참). 2026-11-04 library-nvr-settings 에서 실제로 깨져 verify:screen 이 「screen-root 없음」으로만 말했습니다.
  for (const [i, it] of (m.interactions || []).entries()) {
    if (it.notes !== undefined && !(Array.isArray(it.notes) && it.notes.every((n) => typeof n === 'string'))) {
      problems.push(`${id} — ② interactions[${i}].notes 는 문자열 배열이어야 합니다(문자열이면 화면이 깨집니다)`);
    }
  }
  // devList(개발 목록 · 2026-11-06)도 같은 이유로 **문자열 배열**입니다 — Library 페이지가 map 하고 key 로 문장을 씁니다(같은 문장 두 줄이면 key 충돌).
  if (m.devList !== undefined) {
    if (!(Array.isArray(m.devList) && m.devList.every((d) => typeof d === 'string' && d.trim()))) {
      problems.push(`${id} — ② devList 는 빈 칸 없는 문자열 배열이어야 합니다(문자열이면 화면이 깨집니다)`);
    } else if (new Set(m.devList).size !== m.devList.length) {
      problems.push(`${id} — ② devList 에 같은 줄이 두 번 있습니다`);
    } else if (m.devList.some((d) => d.includes('**'))) {
      problems.push(`${id} — ② devList 에 마크다운(**) — 화면이 평문으로 그려 별표가 그대로 보입니다`);
    }
  }
}

// ⑤ 변경 기록의 성격(kind) — CHANGELOG_KIND 에 없는 값은 화면이 **조용히 '문서'로 떨어뜨립니다**
//   (Changelog.jsx: `CHANGELOG_KIND[it.kind] ? it.kind : 'docs'`). 오류가 아니라 잘못된 배지가 붙고
//   요약의 성격별 개수까지 틀어집니다 — 없는 토큰이 undefined 로 사라지던 것과 같은 실패 방식입니다.
//   실제로 'fix' 라는 없는 값을 3건 쓴 적이 있고, 화면에서 개수를 세다 발견했습니다.
for (const day of CHANGELOG) {
  for (const it of day.items || []) {
    if (!CHANGELOG_KIND[it.kind]) {
      problems.push(`${day.date} — ⑤ 없는 kind '${it.kind}' (조용히 '문서'로 표시됩니다 · 가능: ${Object.keys(CHANGELOG_KIND).join('·')})`);
    }
  }
}

// ⑥ 공용 컴포넌트 3점 등록 — 파일이 있는데 배럴·모듈표에 없는 것.
//   ⚠ 화면의 4점 등록과 달리 이쪽은 **아무 검사도 없었습니다.** 그래서 ActionArea 를 만들고
//     mcp/ds-modules.mjs 등록을 빠뜨렸을 때, 공용이 있는데도 Progress Board 가 계속 Not Ready 였고
//     MCP 는 공용 코드를 못 줬습니다 — 오류가 아니라 **조용히 없는 것처럼** 취급됩니다.
const dsFiles = readdirSync(join(root, 'src/ds')).filter((f) => f.endsWith('.jsx')).sort();
const barrelSrc = readFileSync(join(root, 'src/ds/index.js'), 'utf8');
const barrelFiles = new Set([...barrelSrc.matchAll(/from '\.\/([A-Za-z]+)\.jsx'/g)].map((m) => `${m[1]}.jsx`));
// Asset 탭(TIERS.asset · 2026-12-02 · 코치 K-112) — 사이드바 id ↔ AssetViewer.jsx ASSETS 키. 빠지면 AssetViewer 가 첫 항목으로 **조용히** 엽니다
//   (③ RENDERERS 가 빠지면 library-login 으로 폴백하던 것과 같은 꼴). 파일 출처는 public/asset3d/README.md 표(check:assets 가 봄).
const assetTier = new Set((TIERS.asset?.groups || []).flatMap((g) => (g.categories || []).flatMap((c) => (c.children || []).map((k) => k.id))));
const assetKeys = assetTier.size ? objectKeys('src/components/AssetViewer.jsx', 'const ASSETS = {') : new Set();
for (const id of diff(assetTier, assetKeys)) problems.push(`${id} — Asset 탭 사이드바에 있으나 AssetViewer.jsx ASSETS 키 없음(첫 항목으로 조용히 열림)`);
for (const id of diff(assetKeys, assetTier)) problems.push(`${id} — AssetViewer.jsx ASSETS 에만 있고 TIERS.asset 에 없음(사용자가 도달할 수 없음)`);
const moduleFiles = new Set(Object.values(DS_MODULES));
for (const f of dsFiles) {
  if (!barrelFiles.has(f)) problems.push(`src/ds/${f} — ⑥ⓑ 배럴(src/ds/index.js) export 없음(채택 집계에서 없는 0 이 생깁니다)`);
  if (!moduleFiles.has(f)) problems.push(`src/ds/${f} — ⑥ⓒ mcp/ds-modules.mjs 등록 없음(Progress Board 미구현 · MCP 가 공용 코드를 못 줌)`);
}

const counts = `① 사이드바 ${tierIds.size} · ② 메타 ${meta.size} · ③ 렌더러 ${renderers.size} · ④ MCP 코드 ${screens.size} · ⑥ 공용 ${dsFiles.length} · Asset ${assetTier.size}`;
if (problems.length === 0) {
  console.log(`[check-registry] ✅ 화면 4점 · 공용 3점 등록 일치 — ${counts}`
    + (Object.keys(DOC_ONLY).length ? ` (문서 전용 예외 ${Object.keys(DOC_ONLY).length}건)` : ''));
  process.exit(0);
}
console.error(`[check-registry] ❌ 등록 불일치 ${problems.length}건 — ${counts}`);
for (const p of problems) console.error(`  · ${p}`);
console.error('\n  화면 4곳: components.js TIERS · templates.js LIBRARY_TEMPLATES · Library.jsx RENDERERS · gen-template-code.mjs SCREENS');
console.error('  공용 3곳: src/ds/X.jsx · src/ds/index.js 배럴 · mcp/ds-modules.mjs');
process.exit(1);
