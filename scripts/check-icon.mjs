/**
 * 아이콘 검사 — ① **없는 아이콘 이름**(치명) ② **Seed 최소 크기(12px) 미만**(기준선 래칫)
 *   실행:  node scripts/check-icon.mjs                    (①이 있거나 ②가 기준선보다 늘면 종료코드 1)
 *          node scripts/check-icon.mjs --update-baseline
 *          node scripts/check-icon.mjs --json
 *
 * 왜 ①이 치명인가: 공용 `Icon` 은 `const ic = ICONS[name]; if (!ic) return null;` 입니다.
 *   **없는 이름을 쓰면 오류가 아니라 아무것도 안 그려집니다.** 화면은 멀쩡해 보이고 아이콘만 사라져
 *   눈으로 잡기 어렵습니다 — 없는 토큰이 `undefined` 스프레드로 조용히 사라지던 것과 같은 실패이고
 *   `check:refs` 가 토큰에 대해 하는 일을 아이콘에 대해 합니다.
 *
 * ②의 근거: 당근 Seed Iconography — "아이콘의 **최소 크기는 12px** 로 제한합니다."
 *   기본은 24px 이지만 우리 최빈값은 14px 입니다. 관제 화면 밀도의 결과라 **그 자체는 위반이 아닙니다**
 *   (Seed 도 "인터페이스 용도에 맞게 비율을 유지하며 조정할 수 있습니다" 라고 합니다).
 *   12 미만만 막습니다 — 9·10·11px 은 어느 축에도 없는 값이었고 10건이 있었습니다(2026-08-27 전부 상향).
 *
 * 보고만 하는 것(래칫 아님):
 *   · **size 를 안 준 것** — 공용 기본값 20px 입니다. 위반이 아닙니다.
 *   · **이름이 동적인 것**(`name={s.icon}`) — 정적 분석으로 확인할 수 없습니다. 개수만 셉니다.
 *   · **15px 이하 비율** — Seed 는 이 구간에 **Fill 타입**을 권하는데 우리 세트는 단일 스타일이라
 *     따를 축이 없습니다. 세트를 두 벌로 만들기 전에는 고칠 수 없는 항목이라 숫자만 남깁니다.
 *
 * ⚠ 터치 영역은 이 검사가 보지 않습니다 — `check:height` 와 `.pds-hit24` 의 영역입니다.
 *   그리고 Seed 원문이 한 값을 말하지 않습니다: Inclusive Design 은 **최소 24**,
 *   Iconography 는 단독 아이콘 버튼 **최소 40**. 우리는 24 를 채택했습니다(docs/foundation-audit.md 6장).
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { ICON_PATH_NAMES } from '../src/data/icons.js';
import { ICONS as ICON_CATALOG } from '../src/data/tokens.js';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/icon.baseline.json');
const EXCLUDE = ['DashboardShadcnRaw.jsx'];
const MIN = 12;   // Seed Iconography: 아이콘 최소 크기

// 공용 아이콘 이름 목록.
//   경로형 35종은 **데이터 모듈에서 그대로 import** 합니다(src/data/icons.js).
//   ⚠ 전에는 icons.jsx 를 정규식으로 긁었는데, 그 블록이 스프레드(`...ICON_PATHS`)로 바뀌자
//     이름을 하나도 못 읽어 **없는 아이콘 130건**이라는 거짓 실패를 냈습니다. 소스를 긁는 방식의 한계입니다.
//   합성(2색) 3종만 JSX 노드라 아직 소스에서 읽습니다 — 형태가 `  name: { node: X },` 한 줄로 고정입니다.
const iconsSrc = readFileSync(join(root, 'src/components/icons.jsx'), 'utf8');
const composites = [...iconsSrc.matchAll(/^\s{2}([a-z][\w]*)\s*:\s*\{\s*node:/gm)].map((m) => m[1]);
const NAMES = new Set([...ICON_PATH_NAMES, ...composites]);

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!e.endsWith('.jsx') || EXCLUDE.includes(e)) continue;
    if (e === 'icons.jsx') continue;   // 정의 파일 자신
    files.push(p);
  }
})(join(root, 'src'));

const unknown = [];   // 없는 이름
const small = [];     // 12px 미만
const bySize = {};
let dynamicName = 0;
let noSize = 0;
let total = 0;

for (const p of files) {
  const src = readFileSync(p, 'utf8');
  const rel = relative(root, p).split(String.fromCharCode(92)).join('/');
  src.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(/<Icon\b([^>]*)>/g)) {
      total += 1;
      const attrs = m[1];
      const at = `${rel}:${i + 1}`;

      const lit = /name=["']([^"']+)["']/.exec(attrs);
      if (lit) {
        if (!NAMES.has(lit[1])) unknown.push({ at, name: lit[1] });
      } else if (/name=\{/.test(attrs)) {
        dynamicName += 1;
      }

      const sz = /size=\{(\d+)\}/.exec(attrs);
      if (!sz) { noSize += 1; continue; }
      const px = Number(sz[1]);
      bySize[px] = (bySize[px] || 0) + 1;
      if (px < MIN) small.push({ at, px, name: lit ? lit[1] : '(동적)' });
    }
  });
}

const sizedTotal = Object.values(bySize).reduce((a, b) => a + b, 0);
const under15 = Object.entries(bySize).filter(([px]) => Number(px) <= 15).reduce((a, [, n]) => a + n, 0);
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total: small.length, unknown, small, bySize, sizedTotal, under15, dynamicName, noSize, iconCount: NAMES.size, uses: total }, null, 2));
  process.exit(0);
}

console.log(`\n아이콘 — 공용 세트 ${NAMES.size}종 · 사용 ${total}건\n`);

if (unknown.length) {
  console.log(`❗❗ 없는 아이콘 이름 ${unknown.length}건 — **오류가 아니라 아무것도 안 그려집니다**`);
  unknown.forEach((u) => console.log(`   "${u.name}"  ${u.at}`));
  console.log('   공용 Icon 은 ICONS[name] 이 없으면 null 을 돌려줍니다. 화면은 멀쩡해 보이고 아이콘만 사라집니다.\n');
}

/**
 * ③ **목록이 둘인데 아무도 대조하지 않던 것**(치명).
 *   `ICON_PATHS`(src/data/icons.js) 는 **렌더·XAML** 로 가고,
 *   `ICONS`(src/data/tokens.js) 는 **MCP get_design_tokens({section:"icons"})·llms.txt·Foundation 페이지**로 갑니다.
 *   한쪽에만 넣으면 새 글리프는 **그려지지만 아무도 있는 줄 모릅니다** — 다음 사람이 MCP 에 물어보고
 *   「그런 아이콘 없다」는 답을 받고, 이 검사가 막으려는 함정으로 다시 걸어 들어갑니다.
 *   2026-09-30 `warning_triangle` 이 실제로 그랬고 ①(쓰인 이름 ↔ PATHS)과 `check:llms`(llms.txt ↔ ICONS)가
 *   **둘 다 통과**했습니다.
 *   ⚠ 합성(2색) 3종은 반대 방향(카탈로그에만 있음)이라 대상이 아닙니다 — 한 방향만 봅니다.
 */
const catalogNames = new Set(ICON_CATALOG.map((i) => i.name));
const notInCatalog = ICON_PATH_NAMES.filter((n) => !catalogNames.has(n));
if (notInCatalog.length) {
  console.error(`
[check-icon] ❌ 글리프 ${notInCatalog.length}종이 카탈로그(tokens.js ICONS)에 없습니다 — MCP·llms.txt·Foundation 페이지가 이 글리프를 모릅니다: ${notInCatalog.join(', ')}`);
  console.error('   icons.js 에 글리프를 더하면 **같은 턴에** tokens.js 의 ICONS 에도 label·usage 와 함께 더하세요.');
  process.exit(1);
}
console.log(`  카탈로그 대조 ✅ 글리프 ${ICON_PATH_NAMES.length}종이 모두 ICONS(${ICON_CATALOG.length})에 있습니다`);


console.log(`▸ 크기 분포 (size 지정 ${sizedTotal}건 · 미지정 ${noSize}건은 공용 기본 20px)`);
Object.entries(bySize).map(([px, n]) => [Number(px), n]).sort((a, b) => a[0] - b[0])
  .forEach(([px, n]) => {
    const mark = px < MIN ? '  ❗ Seed 최소 12 미만' : (px <= 15 ? '  · Seed 는 이 구간에 Fill 권장(우리는 단일 스타일)' : '');
    console.log(`  ${String(n).padStart(4)}회  ${String(px).padStart(2)}px${mark}`);
  });

console.log(`\n  12px 미만 ${small.length}건  ← 래칫이 보는 숫자`);
small.forEach((h) => console.log(`     ${h.px}px  ${h.name}  ${h.at}`));
console.log(`  15px 이하 ${under15}건 (${Math.round((under15 / sizedTotal) * 100)}%) — Seed 는 Fill 타입 권장이나 **우리에겐 Fill/Line 축이 없습니다**(보고만)`);
if (dynamicName) console.log(`  이름이 동적인 것 ${dynamicName}건 — 정적 분석으로 확인 불가(보고만)`);
console.log('  ⚠ 터치 영역은 여기서 안 봅니다 — check:height · .pds-hit24 의 영역입니다.');

if (unknown.length) {
  console.error(`\n[check-icon] ❌ 없는 아이콘 이름 ${unknown.length}건 — 이름을 고치거나 아이콘을 세트에 추가하세요.`);
  process.exit(1);
}

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && small.length > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${small.length}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total: small.length, note: 'Seed 최소 12px 미만 아이콘 — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${small.length}건${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}
if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-icon.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (small.length > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${small.length} (+${small.length - prev}). Seed 아이콘 최소는 12px 입니다.`);
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${small.length} ≤ ${prev})`);
