/**
 * XAML 드리프트 보고서 생성 — 제품팀 인계용 문서를 만듭니다.
 *   실행:  node scripts/report-xaml-drift.mjs [출력경로]     (기본 docs/xaml-drift-report.md)
 *
 * 담는 것:
 *   ① 폐기 Primary 사용 — 파일·라인별 목록 + **알파를 보존한 교체값**
 *      (`#38xxxxxx` 같은 합성값이 섞여 있어 단순 문자열 치환이면 선택 배경의 투명도가 깨진다)
 *   ② 오프팔레트 색 판정 — 최근접 DS 토큰·RGB 거리 + **웹 코드 사용 횟수**
 *      웹과 제품이 이미 같은 색을 쓰고 있다면 그건 "제품이 틀린" 게 아니라 "토큰이 없는" 것이다.
 *      그 구분을 숫자로 남겨 판단을 사람이 하도록 한다.
 *
 * 폐기 hex 값은 이 파일에 적지 않고 훅(.claude/hooks/token-guard.mjs)에서 런타임에 읽습니다.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import {
  COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL, SEMANTIC,
} from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.argv[2] || 'docs/xaml-drift-report.md';
const THEMES = process.env.PREVAX_THEMES
  || 'C:/Users/user/Desktop/GIT/prevax_gui/PINTEL/Lib/PREVAXCommon/Themes';
const PRODUCT = process.env.PREVAX_ROOT || join(THEMES, '..', '..', '..');

if (!existsSync(PRODUCT)) {
  console.error(`[report-xaml-drift] ❌ 제품 경로 없음: ${PRODUCT}`);
  process.exit(1);
}

// ── DS 공용
const canon = [];
const add = (arr, p) => {
  for (const x of arr) {
    if (typeof x.value === 'string' && /^#[0-9a-f]{6,8}$/i.test(x.value)) {
      canon.push({ name: `${p}.${x.key}`, rgb: x.value.toUpperCase().slice(1, 7), role: x.role || '' });
    }
  }
};
add(COLOR_PRIMARY, 'T.primary'); add(COLOR_STATUS, 'T.status'); add(COLOR_ACCENT, 'ACCENT'); add(COLOR_NEUTRAL, 'N');
for (const [s, a] of Object.entries(SEMANTIC)) add(a, `SEM.${s}`);
const canonRgb = new Set(canon.map((c) => c.rgb));
const primaryRgb = canon.find((c) => c.name === 'T.primary.primary').rgb;

// ── 폐기 목록(훅에서)
const hook = readFileSync(join(root, '.claude/hooks/token-guard.mjs'), 'utf8');
const deprecated = (/DEPRECATED_HEX\s*=\s*\/#\(([^)]+)\)/.exec(hook)[1]).split('|').map((s) => s.trim().toUpperCase());

// ── 수집
function collect(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collect(p, acc);
    else if (/\.xaml$/i.test(e.name)) acc.push(p);
  }
  return acc;
}
const files = collect(PRODUCT);
const HEX_ATTR = /(?:\b[\w.:]+)="(#[0-9a-fA-F]{6,8})"/g;

const depRows = [];            // { file, line, cur, next }
const offTheme = new Map();    // 공통 테마 범위 — 판정 대상(오너 결정)
const offProduct = new Map();  // 제품 전체 — 참고(판정 보류)
for (const p of files) {
  const rel = relative(PRODUCT, p).replace(/\\/g, '/');
  const isTheme = /PREVAXCommon\/Themes\/PintelDs.*\.xaml$/i.test(rel);
  const src = readFileSync(p, 'utf8').split(/\r?\n/);
  src.forEach((text, i) => {
    for (const m of text.matchAll(HEX_ATTR)) {
      const cur = m[1].toUpperCase();
      const rgb = cur.length === 9 ? cur.slice(3) : cur.slice(1);
      if (deprecated.includes(rgb)) {
        // 알파 보존: #AARRGGBB 면 AA 유지하고 RGB 만 확정 Primary 로
        const next = cur.length === 9 ? `#${cur.slice(1, 3)}${primaryRgb}` : `#${primaryRgb}`;
        depRows.push({ file: rel, line: i + 1, cur, next });
        continue;
      }
      if (canonRgb.has(rgb)) continue;
      offProduct.set(rgb, (offProduct.get(rgb) || 0) + 1);
      if (isTheme) offTheme.set(rgb, (offTheme.get(rgb) || 0) + 1);
    }
  });
}
// 판정 대상은 공통 테마 범위로 한정(오너 결정). 제품 화면 리터럴은 폐기 Primary 교정과 함께 정리.
const offCount = offTheme;

// ── 오프팔레트: 최근접 DS 토큰 + 웹 사용 횟수
const num = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
const dist = (a, b) => {
  const [r1, g1, b1] = num(a); const [r2, g2, b2] = num(b);
  return Math.round(Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2));
};
// 웹 코드에서의 사용 횟수(양 플랫폼이 이미 합의한 색인지 판단 근거)
const webSrc = ['src/components', 'src/ds', 'src/data']
  .filter((d) => existsSync(join(root, d)))
  .flatMap((d) => collectJs(join(root, d)))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n')
  .toUpperCase();
function collectJs(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collectJs(p, acc);
    else if (/\.(jsx?|mjs)$/i.test(e.name)) acc.push(p);
  }
  return acc;
}
const webHits = (rgb) => (webSrc.match(new RegExp(`#${rgb}`, 'g')) || []).length;

const offRows = [...offCount.entries()].sort((a, b) => b[1] - a[1]).map(([rgb, n]) => {
  const near = canon.map((c) => ({ ...c, d: dist(rgb, c.rgb) })).sort((a, b) => a.d - b.d)[0];
  const web = webHits(rgb);
  let verdict;
  if (web >= 50) verdict = '**DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음)';
  else if (near.d <= 8) verdict = `제품 → \`${near.name}\` 값으로 교정(거리 ${near.d}, 육안 구분 어려움)`;
  else if (web > 0) verdict = 'DS 흡수 검토 — 웹에도 있으나 사용량 적음';
  else verdict = '개별 판단 — DS·웹 어디에도 없는 값';
  return { rgb, n, web, near, verdict };
});

// ── 문서
const byFile = new Map();
for (const r of depRows) {
  if (!byFile.has(r.file)) byFile.set(r.file, []);
  byFile.get(r.file).push(r);
}
const L = [];
L.push('# XAML 드리프트 보고서 — 제품 테마/화면 vs 디자인 시스템 공용');
L.push('');
L.push('> 자동 생성: `node scripts/report-xaml-drift.mjs`. 근거는 제품 XAML 원본과 `src/data/tokens.js`입니다.');
L.push('> **이 문서는 교정을 수행하지 않습니다.** 제품 레포 변경은 승인·브랜치 정리 후 별도 작업입니다.');
L.push('');
L.push('## 요약');
L.push('');
L.push(`- 스캔: 제품 XAML **${files.length}개 파일**`);
L.push(`- 폐기 Primary 사용: **${depRows.length}건 / ${byFile.size}개 파일**`);
L.push(`- 오프팔레트(공통 테마 — 판정 대상): **${offRows.length}종**`);
L.push(`- 오프팔레트(제품 화면 포함 전체 — 판정 보류): ${offProduct.size}종`);
L.push(`- 교체 대상 확정 Primary: \`#${primaryRgb}\``);
L.push('');
L.push('## ① 폐기 Primary 교체 목록 (알파 보존)');
L.push('');
L.push('단순 문자열 치환은 금지입니다 — `#AARRGGBB` 형태가 섞여 있어 알파를 살려야 선택 배경의 투명도가 유지됩니다.');
L.push('');
const pairs = new Map();
for (const r of depRows) pairs.set(`${r.cur}→${r.next}`, (pairs.get(`${r.cur}→${r.next}`) || 0) + 1);
L.push('| 현재 값 | 교체 값 | 건수 |');
L.push('|---|---|---|');
for (const [k, n] of [...pairs.entries()].sort((a, b) => b[1] - a[1])) {
  const [cur, next] = k.split('→');
  L.push(`| \`${cur}\` | \`${next}\` | ${n} |`);
}
L.push('');
L.push('### 파일별 위치');
L.push('');
for (const [file, rows] of [...byFile.entries()].sort((a, b) => b[1].length - a[1].length)) {
  L.push(`**${file}** (${rows.length}건) — ${rows.map((r) => `L${r.line}`).join(', ')}`);
  L.push('');
}
L.push('## ② 오프팔레트 판정 — 공통 테마 범위');
L.push('');
L.push(`제품 화면 리터럴까지 합치면 ${offProduct.size}종이지만, 판정은 공통 테마 ${offRows.length}종으로 한정합니다.`);
L.push('나머지는 ①(폐기 Primary 교정) 작업에서 같은 파일을 열 때 함께 정리하는 편이 효율적입니다.');
L.push('');
L.push('`웹` 열은 이 디자인 시스템 소스에서 같은 hex 가 쓰인 횟수입니다.');
L.push('웹과 제품이 같은 색을 쓰고 있다면 제품이 틀린 게 아니라 **토큰이 없는 것**입니다.');
L.push('');
L.push('| 색 | 제품 | 웹 | 최근접 DS 토큰 | 거리 | 권고 |');
L.push('|---|---|---|---|---|---|');
for (const r of offRows) {
  L.push(`| \`#${r.rgb}\` | ${r.n} | ${r.web} | \`${r.near.name}\` (#${r.near.rgb}) | ${r.near.d} | ${r.verdict} |`);
}
L.push('');
L.push('## ③ 선행 조건 (교정 착수 전)');
L.push('');
L.push('1. `prevax_gui` 작업 브랜치 정리 — 미커밋 변경이 섞이면 되돌리기 어렵습니다.');
L.push('2. 교정은 전용 브랜치에서 한 번에. 부분 교정은 "고쳤다"는 기록만 남고 폐기값이 살아남습니다.');
L.push('3. **WPF 빌드·시각 확인은 사람이 해야 합니다.** 이 레포의 자동 검증(CDP)은 웹만 측정합니다.');
L.push('');
L.push('## ④ 재현 방법');
L.push('');
L.push('```bash');
L.push('npm run check:xaml                      # 공통 테마 범위');
L.push('node scripts/check-xaml.mjs --scope product   # 제품 전체');
L.push('node scripts/report-xaml-drift.mjs      # 이 문서 재생성');
L.push('```');
L.push('');

mkdirSync(join(root, dirname(OUT)), { recursive: true });
writeFileSync(join(root, OUT), `${L.join('\n')}\n`, 'utf8');
console.log(`[report-xaml-drift] ✅ ${OUT}`);
console.log(`  폐기 Primary ${depRows.length}건 / ${byFile.size}파일 · 오프팔레트 ${offRows.length}종`);
const absorb = offRows.filter((r) => r.verdict.startsWith('**DS 흡수**')).length;
console.log(`  판정: DS 흡수 ${absorb} · 제품 교정 ${offRows.filter((r) => r.verdict.startsWith('제품')).length} · 검토/개별 ${offRows.length - absorb - offRows.filter((r) => r.verdict.startsWith('제품')).length}`);
