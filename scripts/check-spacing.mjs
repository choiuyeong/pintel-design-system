/**
 * 간격(spacing) 하드코딩 검사 — 공용 스케일(SP) 밖의 raw px 를 세어 **기준선 래칫**으로 막습니다.
 *   실행:  node scripts/check-spacing.mjs                    (기준선보다 늘면 종료코드 1)
 *          node scripts/check-spacing.mjs --update-baseline   (줄었을 때만 기준선을 낮춰 기록)
 *          node scripts/check-spacing.mjs --json              (전체 데이터)
 *
 * 왜 필요한가: 색·타이포·모서리·굵기·레이어·컴포넌트에는 검사가 있는데 **간격만 없었습니다.**
 *   Spacing 은 CLAUDE.md 가 "이 디자인 시스템의 가장 핵심적인 기반" 둘 중 하나로 못 박은 축인데,
 *   정작 아무것도 막지 않아 실측 시점에 raw px 가 스케일 안과 거의 맞먹었습니다.
 *   Seed Design 대조로 빈 칸(6·20)을 채운 뒤에도 남는 것은 **스케일 밖 값** =
 *   사람이 판단해 어느 단계로 보낼지 정해야 하는 것들입니다(docs/spacing-seed-reference.md).
 *
 * 규칙:
 *   · 세는 속성은 **간격뿐**입니다 — gap · rowGap · columnGap · padding(+4방향) · margin(+4방향).
 *     width/height/top/left 는 간격이 아니라 **크기·위치**라 세지 않습니다(BBox 86×52 같은 값이 섞입니다).
 *   · 문자열('8px 12px')과 템플릿(`${SP[8]} 10px`) 양쪽을 봅니다 — 토큰과 raw px 를 섞어 쓴 자리가
 *     가장 놓치기 쉽습니다(한쪽만 토큰이면 눈으로는 토큰을 쓴 것처럼 보입니다).
 *   · 음수는 절댓값으로 셉니다(끌어당기는 여백도 같은 스케일 위에 있어야 합니다).
 *   · 0 은 세지 않습니다 — 여백 없음은 스케일 밖이 아닙니다.
 *   · DashboardShadcnRaw.jsx 는 우리 토큰을 쓰지 않는 **대조군**이라 제외합니다(check:tokens·check:radius 와 같은 예외).
 *   · 기준선보다 늘면 실패합니다. 줄이는 방향만 허용합니다 — 통과시키려고 기준선을 올리지 마세요.
 *
 * ⚠ 1px 은 대개 **광학 보정**(아이콘 baseline 맞추기·테두리 상쇄)이고 여백이 아닙니다.
 *   그래도 세는 이유: 빼 두면 "1px 이면 검사를 피한다"가 되어 1px 이 여백 대용으로 번집니다.
 *   보고에서는 따로 표시해 판단 대기열과 구분합니다.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPACING } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/spacing.baseline.json');
const EXCLUDE = ['DashboardShadcnRaw.jsx'];   // 토큰 미적용 대조군
const SCALE = SPACING.map((s) => s.px).sort((a, b) => a - b);
const SCALE_SET = new Set(SCALE);

// 간격 속성만. 축약(padding/margin)은 값이 여럿이라 각각 본다.
const PROPS = [
  'gap', 'rowGap', 'columnGap',
  'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
];
// 값은 '…' 또는 `…` 로 감싸인 것만 본다(SP[8] 같은 식별자에는 px 리터럴이 없다).
const RE = new RegExp(`\\b(${PROPS.join('|')})\\s*:\\s*(['\`])((?:\\\\.|(?!\\2)[^\\\\])*)\\2`, 'g');
const PX = /(-?\d+(?:\.\d+)?)px/g;

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!e.endsWith('.jsx')) continue;
    if (EXCLUDE.includes(e)) continue;
    files.push(p);
  }
})(join(root, 'src'));

const hits = [];
let onScale = 0;
// 토큰으로 표현된 간격도 셉니다 — 이것이 없으면 "스케일 안 N건" 이 **토큰을 쓴 것처럼** 읽힙니다.
//   실제 N 은 raw px 중 스케일에 맞는 것일 뿐이고 `gap: SP[8]` 은 세지 않습니다. 그래서 스케일에
//   칸을 하나 넣으면 **코드 한 줄 안 바꾸고** 밖 → 안 으로 수백 건이 이동합니다(6·20 을 넣었을 때
//   약 223건이 그렇게 움직였습니다). 그 착시를 막으려고 분자를 하나 더 둡니다.
let tokenized = 0;
// 정규식 대신 평문 탐색 — 이 파일의 다른 정규식들과 달리 이스케이프가 필요 없어 읽기 쉽습니다.
const tokenCount = (line) => {
  let n = 0;
  for (const prop of PROPS) {
    let at = 0;
    for (;;) {
      const k = line.indexOf(prop + ':', at);
      if (k === -1) break;
      at = k + prop.length + 1;
      // 이 속성의 값 구간(다음 콤마까지)에 토큰 참조가 있으면 1건
      const end = line.indexOf(',', at);
      const val = line.slice(at, end === -1 ? line.length : end);
      if (val.includes('SP[') || val.includes('SPACE.') || val.includes('SPACING[')) n += 1;
    }
  }
  return n;
};
for (const p of files) {
  const src = readFileSync(p, 'utf8');
  src.split(/\r?\n/).forEach((line, i) => {
    tokenized += tokenCount(line);
    for (const m of line.matchAll(RE)) {
      const [, prop, , value] = m;
      for (const v of value.matchAll(PX)) {
        const px = Math.abs(parseFloat(v[1]));
        if (px === 0) continue;
        if (SCALE_SET.has(px)) { onScale += 1; continue; }
        hits.push({
          at: `${relative(root, p).split(String.fromCharCode(92)).join('/')}:${i + 1}`,
          prop, px, value,
        });
      }
    }
  });
}

const byPx = {};
hits.forEach((h) => { byPx[h.px] = (byPx[h.px] || 0) + 1; });
const total = hits.length;
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, onScale, tokenized, byPx, scale: SCALE, hits }, null, 2));
  process.exit(0);
}

const nearest = (px) => SCALE.reduce((a, b) => (Math.abs(b - px) < Math.abs(a - px) ? b : a));
const TOP = SCALE[SCALE.length - 1];

// 두 무리로 갈라 보고합니다 — 섞으면 상한 초과 값에 "가까운 단계 SP[64]" 같은 무의미한 목표가 붙습니다.
const rows = Object.entries(byPx).map(([px, n]) => ({ px: Number(px), n })).sort((a, b) => b.n - a.n);
const inRange = rows.filter((r) => r.px <= TOP);
const overTop = rows.filter((r) => r.px > TOP);

console.log('\n간격 스케일 밖 raw px (gap · padding · margin)\n');
console.log('▸ 스케일 안쪽 빈틈 — 어느 단계로 보낼지 사람이 정할 대기열');
inRange.forEach(({ px, n }) => {
  const note = px === 1 ? '  ← 광학 보정일 수 있음(여백 아님)' : '';
  console.log(`  ${String(n).padStart(4)}회  ${px}px  → 가까운 단계 SP[${nearest(px)}]${note}`);
});
if (overTop.length) {
  const sum = overTop.reduce((a, r) => a + r.n, 0);
  console.log(`\n▸ 스케일 상한(SP[${TOP}]) 초과 ${sum}건 — **대응 단계가 없습니다**`);
  console.log('   여백이 아니라 레이아웃 오프셋(사이드바 폭 상쇄 등)인 경우가 많습니다.');
  console.log('   토큰으로 만들 값이면 스케일을 늘리고, 레이아웃이면 여백 대신 폭·그리드로 표현하세요.');
  console.log('   ' + overTop.map(({ px, n }) => `${px}px ${n}회`).join(' · '));
}
const allRaw = total + onScale;
const allDecl = tokenized + allRaw;
console.log(`  스케일 밖 raw px ${total}건 — 간격 선언 전체 ${allDecl}건의 ${Math.round((total / allDecl) * 100)}%  ← 래칫이 보는 숫자`);
console.log(`  스케일 안 raw px ${onScale}건 — 값은 맞지만 토큰이 아닌 자리(음수 margin 은 치환 대상에서 뺐습니다)`);
console.log(`  토큰으로 쓴 간격 ${tokenized}건 — **토큰화율 ${Math.round((tokenized / (tokenized + allRaw)) * 100)}%** (토큰 ${tokenized} / 전체 ${tokenized + allRaw})`);
console.log('  ⚠ "스케일 안" 은 토큰이 아니라 **raw px 중 스케일에 맞는 것**입니다 — 스케일에 칸을 넣으면');
console.log('     코드가 안 바뀌어도 밖 → 안 으로 옮겨갑니다. 실제 진척은 위의 **토큰화율**로 보세요.');
console.log(`  ${files.length}개 파일 · 스케일: ` + SCALE.map((n) => `SP[${n}]`).join(' · '));

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && total > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${total}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total, byPx, note: 'gap·padding·margin 의 스케일 밖 raw px — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${total}건${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}

if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-spacing.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (total > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${total} (+${total - prev}). 새로 넣은 여백은 SP 스케일에서 고르세요.`);
  hits.slice(-10).forEach((h) => console.error(`   ${h.prop}: '${h.value}'  (${h.px}px)  ${h.at}`));
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${total} ≤ ${prev})${total < prev ? ' — 줄었습니다: --update-baseline 로 기록하세요' : ''}`);
