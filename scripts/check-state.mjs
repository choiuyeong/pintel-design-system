/**
 * 상호작용 상태 검사 — 누를 수 있는 공용에 **focus-visible 이 없는 것**을 기준선 래칫으로 막습니다.
 *   실행:  node scripts/check-state.mjs                    (기준선보다 늘면 종료코드 1)
 *          node scripts/check-state.mjs --update-baseline
 *          node scripts/check-state.mjs --json
 *
 * 왜 focus-visible 만 실패 조건인가: hover 가 없으면 "누를 수 있어 보이지 않는" 문제이지만,
 *   focus-visible 이 없으면 **키보드 사용자가 지금 어디 있는지 볼 방법이 없습니다.** 정도가 다릅니다.
 *   hover·pressed 는 같이 세지만 보고만 합니다(래칫 아님).
 *
 * 상태 단일 출처는 `STATE`(src/data/tokens.js)입니다 — 당근 Seed Design 의 4상태 개념틀
 *   (Enabled · Pressed + Selected · Disabled)에 우리 hover 를 더한 것이고,
 *   Seed 가 수치를 주지 않으므로 값은 우리 공용에서 실측했습니다(docs/state-seed-reference.md).
 *
 * 무엇을 "누를 수 있는 공용"으로 보는가:
 *   src/ds/*.jsx 중 onClick·onChange·role="button"·cursor:'pointer' 중 하나라도 있는 파일.
 *   Card·Loading·SectionHeader 처럼 누를 수 없는 것은 대상이 아닙니다.
 *
 * 하드코딩도 함께 잡습니다: 링 두께·알파를 공용 파일에 숫자로 적으면 STATE 를 바꿔도 안 따라옵니다.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/state.baseline.json');
const css = readFileSync(join(root, 'src/index.css'), 'utf8');

const INTERACTIVE = /onClick|onChange|role="button"/;
// 자체 클릭 요소를 가졌는지 — 없으면 **다른 공용에 위임**한 것입니다(Notice 는 안에서 공용 Button 을 쓰고,
//   CheckGroup 은 공용 Checkbox 를 씁니다). 위임한 것은 그 공용의 상태를 그대로 물려받으므로 대상이 아닙니다.
const OWN = /cursor: [^,\n]*pointer|tabIndex|role="button"|<button|<input|<a /;
// 키보드 도달 가능성 — 네이티브 포커스 요소이거나 tabIndex 가 있어야 Tab 으로 갈 수 있습니다.
//   `<span onClick>` 에 tabIndex 가 없으면 **포커스 링이 없는 게 아니라 아예 도달이 안 됩니다.**
const KEYBOARD = /tabIndex|<button|<input|<a |aria-activedescendant/;
// ⚠ `aria-activedescendant` 를 함께 보는 이유 — **listbox 패턴에서는 항목이 Tab 대상이 아닙니다.**
//   포커스는 입력에 머물고 ↑↓ 로 활성 항목만 옮기며, 그 위치를 입력이 activedescendant 로 말합니다
//   (WAI-ARIA combobox 의 정석). 항목마다 tabIndex 를 달면 추천 10개짜리 입력이 Tab 순서를 삼킵니다.
//   그래서 activedescendant 가 있으면 「키보드로 도달 가능」으로 셉니다 — 실제로 Autocomplete 가
//   그 패턴이고, 이 줄이 없을 때 「Tab 으로 갈 수 없다」고 잘못 보고했습니다.

/**
 * 주석을 걷어낸 본문 — **판정은 코드만 보고 합니다.**
 *   ⚠ 이 레포의 공용은 머리말에 근거를 길게 적습니다. 그래서 「이 컴포넌트에는 `onChange` 도
 *     `tabIndex` 도 없습니다」라고 **설명한 문장 때문에** 그 컴포넌트가 상호작용 컨트롤로 분류되고,
 *     있지도 않은 포커스 링을 내놓으라고 실패했습니다(실제로 Checkmark 에서 겪었습니다).
 *   ⚠ 클래스 이름은 **문자열 리터럴**에서 따로 뽑으므로 이 제거에 영향받지 않습니다.
 *   ⚠ 줄 주석은 **줄 앞에 오는 것만** 지웁니다 — 문자열 안의 `https://` 를 지우지 않으려는 것입니다.
 *   (같은 이유로 check-xaml-components 도 주석을 걷고 봅니다.)
 */
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');

/** 파일 하나가 문자열 리터럴 안에서 쓰는 `pds-*` 클래스. */
function classesIn(src) {
  const literals = [...src.matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)]
    .map((t) => t[1] ?? t[2] ?? t[3] ?? '');
  return literals.flatMap((t) => [...t.matchAll(/pds-[a-z0-9-]+/g)].map((m) => m[0]));
}

/**
 * **조립한 공용의 상태는 물려받습니다** — 한 단계까지 따라갑니다.
 *   ⚠ 왜 필요한가: `Autocomplete` 는 입력을 직접 그리지 않고 공용 `SearchField` 를 씁니다.
 *     포커스 링은 그 안에 있는데, 파일만 보면 클래스가 없어 「링이 없다」고 보고했습니다.
 *     Popup 이 Button 을 쓰는 것도 같은 구조입니다.
 *   ⚠ 한 단계만 봅니다. 더 따라가면 배럴(index.js)을 타고 전부 연결돼 아무것도 못 잡습니다.
 */
function importedDsSources(src) {
  const names = [...src.matchAll(/from '\.\/([A-Za-z0-9]+)\.jsx'/g)].map((m) => m[1]);
  const out = [];
  for (const n of names) {
    const p = join(root, 'src/ds', `${n}.jsx`);
    if (!existsSync(p)) continue;
    out.push(stripComments(readFileSync(p, 'utf8')));
  }
  return out;
}

const rows = [];
const delegating = [];
for (const f of readdirSync(join(root, 'src/ds')).filter((x) => x.endsWith('.jsx'))) {
  const raw = readFileSync(join(root, 'src/ds', f), 'utf8');
  const src = stripComments(raw);
  if (!INTERACTIVE.test(src)) continue;
  const name = f.replace(/\.jsx$/, '');
  if (!OWN.test(src)) { delegating.push(name); continue; }
  // 문자열 리터럴(작은따옴표·큰따옴표·백틱) 안의 pds-* 를 전부 읽습니다.
  //   전에는 따옴표 **바로 뒤**만 봐서 `'pds-check pds-hit24'` 처럼 두 개를 붙여 쓰면
  //   앞의 pds-check 를 놓치고 focus-visible 이 사라진 것처럼 보고했습니다(실제로 겪었습니다).
  const inner = importedDsSources(src);
  const classes = [...new Set([...classesIn(src), ...inner.flatMap(classesIn)])];
  // 키보드 도달도 **같은 이유로** 물려받습니다 — Autocomplete 는 포커스 받는 요소(input)를
  //   공용 SearchField 안에 두고 자기 파일에는 두지 않습니다. 파일만 보면 「Tab 으로 갈 수 없다」가
  //   되지만 실제로는 입력에 포커스가 갑니다.
  const keyboard = KEYBOARD.test(src) || inner.some((t) => KEYBOARD.test(t));
  const has = (state) => classes.some((c) => css.includes(`.${c}:${state}`));
  rows.push({
    name,
    classes,
    keyboard,
    hover: has('hover'),
    focus: has('focus-visible'),
    pressed: has('active'),
    // 링 두께·알파를 파일 안에 숫자로 적었는지(STATE 를 안 따라오는 자리)
    hardcoded: /box-shadow: 0 0 0 \d+px|primaryStrong\}80|rgba\(51, ?133, ?255/.test(src),
  });
}

const noFocus = rows.filter((r) => !r.focus);
const noHover = rows.filter((r) => !r.hover);
const noPressed = rows.filter((r) => !r.pressed);
const hardcoded = rows.filter((r) => r.hardcoded);
const total = noFocus.length;
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, interactive: rows.length, noFocus: noFocus.map((r) => r.name), noHover: noHover.map((r) => r.name), noPressed: noPressed.map((r) => r.name), hardcoded: hardcoded.map((r) => r.name), rows }, null, 2));
  process.exit(0);
}

const noKeyboard = rows.filter((r) => !r.keyboard);

console.log(`\n상호작용 상태 — 자체 클릭 요소를 가진 공용 ${rows.length}종\n`);
console.log('  공용             키보드  hover  focus  pressed  클래스');
for (const r of rows) {
  console.log(`  ${r.name.padEnd(16)} ${(r.keyboard ? 'O' : '✗').padEnd(7)} ${(r.hover ? 'O' : '-').padEnd(6)} ${(r.focus ? 'O' : '-').padEnd(6)} ${(r.pressed ? 'O' : '-').padEnd(8)} ${r.classes.join(',') || '(클래스 없음)'}`);
}
if (delegating.length) console.log(`\n· 대상 아님(다른 공용에 위임): ${delegating.join(', ')}`);

if (noKeyboard.length) {
  console.log(`\n❗❗ 키보드로 도달 불가 ${noKeyboard.length}종 — 포커스 링이 없는 게 아니라 **Tab 으로 갈 수 없습니다**`);
  console.log(`   ${noKeyboard.map((r) => r.name).join(', ')}`);
  console.log('   `<span onClick>` 에는 tabIndex={0} 과 Enter/Space 처리가 함께 필요합니다(공용 Badge 가 그렇게 합니다).');
}
console.log(`\n❗ focus-visible 없음 ${noFocus.length}종 — 키보드로 이동해도 어디 있는지 보이지 않습니다`);
if (noFocus.length) console.log(`   ${noFocus.map((r) => r.name).join(', ')}`);
console.log(`\n· 보고(래칫 아님) hover 없음 ${noHover.length}종 · pressed 없음 ${noPressed.length}종`);
if (noHover.length) console.log(`   hover: ${noHover.map((r) => r.name).join(', ')}`);
if (hardcoded.length) console.log(`   ⚠ 링 값 하드코딩: ${hardcoded.map((r) => r.name).join(', ')} — STATE 를 바꿔도 안 따라옵니다`);

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && total > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${total}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total, noFocus: noFocus.map((r) => r.name), note: 'focus-visible 없는 상호작용 공용 — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${total}종${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}
if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-state.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (total > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${total} (+${total - prev}). 새 상호작용 공용에는 focus-visible 을 붙이세요(index.css + STATE).`);
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${total} ≤ ${prev})${total < prev ? ' — 줄었습니다: --update-baseline 로 기록하세요' : ''}`);
