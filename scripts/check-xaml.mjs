/**
 * XAML 정합성 검사 — 생성한 토큰 딕셔너리와 **제품 테마(PintelDs*.xaml)** 의 색이 어긋나는지 봅니다.
 *   실행:  node scripts/check-xaml.mjs            (보고만, 종료코드 0)
 *          node scripts/check-xaml.mjs --strict   (폐기값 사용이 있으면 종료코드 1)
 *
 * 왜 필요한가: 지금까지 정합성을 "검사할 대상"이 없었습니다. 토큰은 웹에만 반영되고
 *   WPF 쪽은 화면마다 hex 리터럴을 손으로 적었기 때문입니다. 이제 생성물이 있으니
 *   제품 테마와 값 단위로 대조할 수 있습니다.
 *
 * 판정 구분:
 *   · 일치        — 제품 색이 DS 팔레트/시맨틱 값과 같음
 *   · 폐기값 사용  — 폐기된 Primary 계열. 즉시 교정 대상(--strict 에서 실패)
 *   · 오프팔레트   — DS 어디에도 없는 값. 팔레트를 넓힐지 제품을 맞출지는 **사람 판단**
 *
 * 제품 레포가 없는 환경(다른 PC·CI)에서는 조용히 건너뜁니다 — 경로는 PREVAX_THEMES 로 바꿀 수 있습니다.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL, SEMANTIC,
} from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
const THEMES = process.env.PREVAX_THEMES
  || 'C:/Users/user/Desktop/GIT/prevax_gui/PINTEL/Lib/PREVAXCommon/Themes';

// ── DS 공용 색 → 값에서 이름을 찾을 수 있게 역색인
const canon = new Map();   // 정규화 hex → [토큰 이름…]
const addCanon = (arr, prefix) => {
  for (const t of arr) {
    if (typeof t.value !== 'string' || !/^#[0-9a-fA-F]{6,8}$/.test(t.value)) continue;
    const k = t.value.toUpperCase();
    if (!canon.has(k)) canon.set(k, []);
    canon.get(k).push(`${prefix}.${t.key}`);
  }
};
addCanon(COLOR_PRIMARY, 'primary');
addCanon(COLOR_STATUS, 'status');
addCanon(COLOR_ACCENT, 'accent');
addCanon(COLOR_NEUTRAL, 'neutral');
for (const [slot, arr] of Object.entries(SEMANTIC)) addCanon(arr, `sem.${slot}`);

// ── 폐기 Primary 목록은 훅에서 읽는다(이 파일에 폐기 hex 를 적지 않기 위해).
let deprecated = [];
try {
  const hook = readFileSync(join(root, '.claude/hooks/token-guard.mjs'), 'utf8');
  const m = /DEPRECATED_HEX\s*=\s*\/#\(([^)]+)\)/.exec(hook);
  if (m) deprecated = m[1].split('|').map((s) => `#${s.trim().toUpperCase()}`);
} catch { /* 훅이 없으면 폐기값 검사만 생략 */ }

if (!existsSync(THEMES)) {
  console.log(`[check-xaml] ⏭  제품 테마 경로가 없어 정합성 검사를 건너뜁니다: ${THEMES}`);
  console.log('    다른 위치라면 PREVAX_THEMES 환경변수로 지정하세요.');
  process.exit(0);
}

// ── 제품 XAML에서 색 추출
//  ⚠️ 속성 이름을 열거하는 방식은 쓰지 않는다. 처음엔 Background|Foreground|BorderBrush|Fill|Stroke 만
//     봤다가 XAML 에서 가장 흔한 `<Setter Property="Background" Value="#..."/>` 형태를 통째로 놓쳐
//     폐기값을 2건으로 과소보고했다(실제 142건). 이제 **모든 속성값의 hex** 를 본다.
const HEX_ATTR = /(?:\b[\w.:]+)="(#[0-9a-fA-F]{6,8})"/g;
const KEYED = /x:Key="([^"]+)"[^>]*?(?:Color|Value)="(#[0-9a-fA-F]{6,8})"/g;

/** 디렉터리 하위 .xaml 를 재귀 수집 */
function collectXaml(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collectXaml(p, acc);
    else if (/\.xaml$/i.test(e.name)) acc.push(p);
  }
  return acc;
}

// 기본은 테마(공통 공용), --scope product 면 제품 전체
const productRoot = process.env.PREVAX_ROOT || join(THEMES, '..', '..', '..');
const scopeAll = process.argv.includes('--scope') && process.argv[process.argv.indexOf('--scope') + 1] === 'product';
const files = scopeAll && existsSync(productRoot)
  ? collectXaml(productRoot)
  : readdirSync(THEMES).filter((f) => /^PintelDs.*\.xaml$/i.test(f)).map((f) => join(THEMES, f));

// 제품이 우리 생성물을 실제로 **참조**하는지 셉니다.
//   이 숫자가 0이면 아래 색 대조는 "고칠 방법이 없는 지적" 입니다 — 제품이 토큰을 가리킬 수단이
//   아예 없으니 리터럴을 쓰는 게 당연합니다. 보고가 그 사실을 말하지 않으면
//   "제품이 게을러서 리터럴을 쓴다" 로 읽히고, 실제 할 일(전달 경로 만들기)이 가려집니다.
let tokenRefs = 0;
let mergesDict = false;
for (const p of files) {
  const src = readFileSync(p, 'utf8');
  tokenRefs += (src.match(new RegExp('(?:Static|Dynamic)Resource\\s+Pintel\\.', 'g')) || []).length;
  if (src.includes('PintelTokens')) mergesDict = true;
}
const found = [];   // { file, key, hex }
for (const p of files) {
  const src = readFileSync(p, 'utf8');
  const rel = p.replace(/\\/g, '/').split('/').slice(-2).join('/');
  const keyed = new Map();
  for (const m of src.matchAll(KEYED)) keyed.set(m[2].toUpperCase(), m[1]);
  for (const m of src.matchAll(HEX_ATTR)) {
    const hex = m[1].toUpperCase();
    found.push({ file: rel, key: keyed.get(hex) || null, hex });
  }
}

// ── 표기 정규화
//  ⚠️ XAML 8자리는 #AARRGGBB, CSS(토큰) 8자리는 #RRGGBBAA 로 **알파 위치가 반대**다.
//     정규화 없이 문자열로 비교하면 알파가 붙은 색은 전부 "오프팔레트"로 잡힌다
//     (실제로 #FFC2C4C8 이 DS sem.label.neutral(#c2c4c8e0)과 같은 색인데 미일치로 나왔다).
const xamlToCss = (hex) => (hex.length === 9 ? `#${hex.slice(3)}${hex.slice(1, 3)}` : hex);
const rgbOf = (hex) => (hex.length === 9 ? hex.slice(3) : hex.slice(1));
const canonRgb = new Map();   // RGB 6자리 → [토큰 이름…]
for (const [hex, names] of canon) {
  const rgb = hex.length === 9 ? hex.slice(1, 7) : hex.slice(1);
  if (!canonRgb.has(rgb)) canonRgb.set(rgb, []);
  canonRgb.get(rgb).push(...names);
}

// ── 분류
const matched = [];
const deprecatedHits = [];
const alphaVariant = new Map();   // 같은 색인데 투명도만 다름
const offPalette = new Map();     // hex → { count, keys:Set, files:Set }
const bump = (map, hex, x, extra) => {
  if (!map.has(hex)) map.set(hex, { count: 0, keys: new Set(), files: new Set(), ...extra });
  const e = map.get(hex);
  e.count += 1;
  if (x.key) e.keys.add(x.key);
  e.files.add(x.file);
};
for (const x of found) {
  if (deprecated.some((d) => x.hex === d || rgbOf(x.hex) === d.slice(1))) { deprecatedHits.push(x); continue; }
  const css = xamlToCss(x.hex);
  if (canon.has(x.hex) || canon.has(css)) { matched.push(x); continue; }
  const sameRgb = canonRgb.get(rgbOf(x.hex));
  if (sameRgb) { bump(alphaVariant, x.hex, x, { tokens: sameRgb.slice(0, 2) }); continue; }
  bump(offPalette, x.hex, x);
}

// ── 이름이 대응하는 쌍은 값까지 대조(어휘는 같은데 값이 다른 경우가 가장 위험)
const PAIRS = [
  ['dsPrimary', 'primary.primary'],
  ['dsPositive', 'status.positive'],
  ['dsWarning', 'status.cautionary'],
  ['dsDanger', 'status.error'],
];
const nameByToken = new Map();
for (const [hex, names] of canon) for (const n of names) nameByToken.set(n, hex);
const pairIssues = [];
for (const [prodKey, tokenName] of PAIRS) {
  const prod = found.find((x) => x.key === prodKey);
  const want = nameByToken.get(tokenName);
  if (!prod || !want) continue;
  if (prod.hex !== want) pairIssues.push({ prodKey, prodHex: prod.hex, tokenName, wantHex: want, file: prod.file });
}

// ── 보고
console.log(`[check-xaml] ${scopeAll ? '제품 전체' : '공통 테마'} ${files.length}개 파일 · 색 참조 ${found.length}건`);
console.log(`  일치 ${matched.length} · 폐기값 ${deprecatedHits.length} · 투명도만 다름 ${alphaVariant.size}종 · 오프팔레트 ${offPalette.size}종`);

if (pairIssues.length) {
  console.log('\n  ▸ 같은 의미인데 값이 다른 항목 (가장 먼저 맞춰야 할 것)');
  for (const p of pairIssues) {
    console.log(`     ${p.prodKey} = ${p.prodHex}  ↔  DS ${p.tokenName} = ${p.wantHex}   (${p.file})`);
  }
}
if (deprecatedHits.length) {
  console.log(`\n  ▸ 폐기된 Primary 사용 ${deprecatedHits.length}건 — 확정 Primary(${nameByToken.get('primary.primary')})로 교정 대상`);
  const byKey = new Map();
  for (const x of deprecatedHits) {
    const k = `${x.file} · ${x.key || '(리터럴)'}`;
    byKey.set(k, (byKey.get(k) || 0) + 1);
  }
  for (const [k, n] of byKey) console.log(`     ${k}${n > 1 ? ` ×${n}` : ''}`);
}
if (alphaVariant.size) {
  console.log(`
  ▸ 같은 색 · 투명도만 다름 ${alphaVariant.size}종 — DS 토큰과 RGB가 같다(알파 표기만 차이)`);
  for (const [hex, e] of [...alphaVariant.entries()].sort((a, b) => b[1].count - a[1].count)) {
    console.log(`     ${hex}  ${String(e.count).padStart(3)}회  → ${e.tokens.join(', ')}  ${[...e.keys].slice(0, 2).join(', ') || '(리터럴)'}`);
  }
}
if (offPalette.size) {
  console.log(`\n  ▸ 오프팔레트 ${offPalette.size}종 — DS에 없는 값(팔레트 확장 vs 제품 교정은 사람 판단)`);
  const rows = [...offPalette.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 15);
  for (const [hex, e] of rows) {
    const keys = [...e.keys].slice(0, 3).join(', ');
    console.log(`     ${hex}  ${String(e.count).padStart(3)}회  ${keys || '(리터럴)'}  [${[...e.files].slice(0, 2).join(', ')}]`);
  }
  if (offPalette.size > 15) console.log(`     … 외 ${offPalette.size - 15}종`);
}

console.log('\n  · 생성물: xaml/PintelTokens.generated.xaml (node mcp/gen-xaml-tokens.mjs)');
console.log('  · 제품 XAML 수정은 다른 레포 변경이라 여기서 자동 교정하지 않습니다 — 승인 후 별도 작업.');

// ── 전달 경로 — 이것이 0이면 위의 색 대조는 아직 실행 불가능한 지적입니다.
console.log(`\n▸ 전달 경로: 제품 테마 ${files.length}개 파일의 Pintel.* 참조 ${tokenRefs}건`
  + ` · 토큰 딕셔너리 병합 ${mergesDict ? '있음' : '없음'}`);
if (tokenRefs === 0) {
  console.log('  ❗ 제품이 생성물을 **한 번도 참조하지 않습니다.** 딕셔너리도 병합되어 있지 않습니다.');
  console.log('     즉 지금 WPF 산출물은 이 레포 안에만 있고 소비자가 없습니다 — 위의 리터럴 목록은');
  console.log('     "제품이 토큰을 안 쓴다" 가 아니라 **"쓸 수단이 아직 없다"** 는 뜻입니다.');
  console.log('     먼저 할 일은 색 교정이 아니라 **전달**입니다: 생성물을 제품 레포에 넣고');
  console.log('     App/Themes 의 MergedDictionaries 에 병합해야 {StaticResource Pintel.*} 가 생깁니다.');
  console.log('     ⚠ 이것이 없는 동안 SEM·TYPE·SPACE 의 XAML 전용 슬롯은 **양쪽 다 미사용**으로 보입니다');
  console.log('       (JS 참조 0 + XAML 소비자 0). 죽은 토큰으로 오해해 지우지 마세요.');
}

if (strict && (deprecatedHits.length > 0 || pairIssues.length > 0)) {
  console.error(`\n[check-xaml] ❌ --strict: 폐기값 ${deprecatedHits.length}건 · 의미-값 불일치 ${pairIssues.length}건`);
  process.exit(1);
}
console.log(`[check-xaml] ✅ 보고 완료${deprecatedHits.length || pairIssues.length ? ' (교정 대상 있음 — 위 목록 확인)' : ''}`);
