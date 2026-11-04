/**
 * 클릭 높이 검사 — 누를 수 있는 것의 명시 높이가 공용 축(CONTROL_HEIGHT) 밖이면 **기준선 래칫**으로 막습니다.
 *   실행:  node scripts/check-height.mjs                    (기준선보다 늘면 종료코드 1)
 *          node scripts/check-height.mjs --update-baseline   (줄었을 때만 기준선을 낮춰 기록)
 *          node scripts/check-height.mjs --json              (전체 데이터)
 *
 * 왜 필요한가: 높이 값이 Button.jsx 안에만 있어서 **버튼이 아닌 클릭 대상**(칩·셀 콤보·요일 토글·탭·
 *   메뉴 항목)은 참조할 것이 없었습니다. 그래서 화면마다 다시 정했고, 클릭 대상의 명시 높이가
 *   **15종 · 축 밖 82건**으로 흩어졌습니다(28px 43회 · 30px 13회 · 18px 9회 …).
 *   축을 tokens.js 의 CONTROL_HEIGHT 로 올려 Button.jsx 가 물려받게 했고, 여기서는 그 축을 강제합니다.
 *   높이가 어긋나면 같은 줄의 컨트롤들이 서로 다른 기준선에 앉아, 눈으로는 "정렬이 안 맞다"로만 보입니다.
 *
 * 무엇을 클릭 대상으로 보는가:
 *   · `style={{ … }}` 블록 안에 `cursor: 'pointer'` 가 있는 것.
 *     실측 273개 중 169개는 높이를 명시하지 않습니다 — 그건 **위반이 아닙니다**(글자·패딩이 높이를 정하는
 *     쪽이 오히려 타이포 스케일과 어긋나지 않습니다). 명시한 104개만 축과 견줍니다.
 *   · 공용 Button 은 자기 축을 쓰므로 애초에 걸리지 않습니다(BUTTON_SIZE → CH).
 *   · ⚠ **보지 못하는 것**: 스타일 상수(`const ctl = { height, cursor:'pointer' }` 를 `style={ctl}` 로 넘기는 형태).
 *     선별관제 검색 조건 드롭다운 28 이 이 형태라 래칫에 안 잡혔고 리뷰(결정 대기 35)로만 잡혔습니다(2026-10-07).
 *     검사를 넓히면 수치가 늘 텐데, 그건 악화가 아니라 **새로 보인 것**입니다 — 기준선 갱신 사유에 그렇게 적으세요.
 *
 * 두 종류를 한 숫자로 섞지 않습니다 — 당근 Seed Design 의 기준으로 갈랐습니다
 * (근거 전문: docs/click-target-seed-reference.md):
 *   Ⓐ **접근성 미달 (< 24px)** — Seed Inclusive Design: "터치 영역 크기는 44x44px 이상이 이상적이며,
 *      제약으로 확보가 어려우면 **최소 24x24px 이상을 보장**해야 합니다." 이건 취향이 아니라 미달입니다.
 *      다만 Seed 는 "아이콘 등의 시각적 요소가 작더라도 터치 가능한 영역은 충분히 넓게 설정합니다" 라고
 *      명시합니다 — 즉 **보이는 크기는 18 이어도 되고, 넓혀야 하는 것은 클릭 영역**입니다.
 *   Ⓑ **축 밖 (>= 24px)** — 접근성은 통과하고 우리 축(24·32·36·40)만 어긋난 것입니다.
 *      정확히 가운데인 값(28·34·38)은 **위로** 올립니다: Seed 의 상호작용 컨트롤 최소 높이가
 *      Action Button XSmall = 32px · Chip Small = 32px 이고, Seed 에 24 짜리 컨트롤은 없습니다.
 *      24 는 "제약이 있을 때의 절대 최소"라 가운데를 아래로 내리면 최소를 기본으로 쓰는 셈입니다.
 *
 * 규칙:
 *   · `height` · `minHeight` 의 raw px 만 봅니다. `maxHeight` 는 상한이라 축의 문제가 아닙니다.
 *   · 축은 CONTROL_HEIGHT(24·32·36·40). **28·30·44 를 축에 넣지 마세요** — 넣으면 축이 사라집니다.
 *   · DashboardShadcnRaw.jsx 는 우리 토큰을 쓰지 않는 **대조군**이라 제외합니다.
 *   · 기준선보다 늘면 실패합니다. 줄이는 방향만 허용합니다.
 *
 * 참고(래칫 아님): raw `<button>` 개수도 보고합니다 — 공용 Button 을 안 쓴 자리라 hover·focus-visible 이
 *   그 자리에서만 사라집니다. 처분은 check:cmpuse / pattern-promoter 쪽 일이라 여기서는 세기만 합니다.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTROL_HEIGHT } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/height.baseline.json');
const EXCLUDE = ['DashboardShadcnRaw.jsx'];
const AXIS = CONTROL_HEIGHT.map((c) => c.px).sort((a, b) => a - b);
const AXIS_SET = new Set(AXIS);
const KEY_OF = new Map(CONTROL_HEIGHT.map((c) => [c.px, c.key]));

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

// style={{ … }} 를 균형 중괄호로 잘라 낸다(인라인 스타일이라 한 블록이 한 요소다).
function styleBlocks(src) {
  const out = [];
  const re = /style=\{\{/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const i = m.index + m[0].length - 1;   // 내부 객체의 여는 {
    let depth = 0;
    let j = i;
    for (; j < src.length; j += 1) {
      if (src[j] === '{') depth += 1;
      else if (src[j] === '}') { depth -= 1; if (depth === 0) break; }
    }
    // 여는 태그의 머리(`<span className=... ` 부분)도 함께 잡습니다 — 클릭 영역을 CSS 로 넓힌
    //   요소인지 알아야 하기 때문입니다. 600자 안에서 가장 가까운 `<` 를 태그 시작으로 봅니다.
    const back = src.lastIndexOf('<', m.index);
    const head = back >= 0 && m.index - back < 600 ? src.slice(back, m.index) : '';
    out.push({ text: src.slice(i, j + 1), head, line: src.slice(0, i).split(/\r?\n/).length });
  }
  return out;
}

const hits = [];
const hitExpanded = [];   // .pds-hit24 로 클릭 영역을 넓혀 해결한 자리
let onAxis = 0;
let clickBlocks = 0;
let noHeight = 0;
let rawButtons = 0;
for (const p of files) {
  const src = readFileSync(p, 'utf8');
  rawButtons += (src.match(/<button[\s>]/g) || []).length;
  for (const b of styleBlocks(src)) {
    if (!b.text.includes("cursor: 'pointer'")) continue;
    clickBlocks += 1;
    const hs = [...b.text.matchAll(/\b(height|minHeight)\s*:\s*'(-?\d+(?:\.\d+)?)px'/g)];
    if (hs.length === 0) { noHeight += 1; continue; }
    // 클릭 영역을 CSS 로 넓힌 자리(.pds-hit24)는 **보이는 크기가 작아도 누를 수 있는 범위가 24** 입니다.
    //   Seed 가 정확히 그렇게 말합니다 — "아이콘 등의 시각적 요소가 작더라도 터치 가능한 영역은
    //   충분히 넓게 설정합니다." 이걸 못 알아보면 검사가 **보이는 크기를 키우라고** 잘못 몰아갑니다.
    const expanded = b.head.includes('pds-hit24');
    for (const h of hs) {
      const px = Math.abs(parseFloat(h[2]));
      const at = `${relative(root, p).split(String.fromCharCode(92)).join('/')}:${b.line}`;
      if (expanded) { hitExpanded.push({ at, prop: h[1], px }); continue; }
      if (AXIS_SET.has(px)) { onAxis += 1; continue; }
      hits.push({ at, prop: h[1], px });
    }
  }
}

const byPx = {};
hits.forEach((h) => { byPx[h.px] = (byPx[h.px] || 0) + 1; });
const total = hits.length;
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, onAxis, clickBlocks, noHeight, rawButtons, byPx, axis: AXIS, hits, hitExpanded }, null, 2));
  process.exit(0);
}

// 동거리(28 → 24|32)는 **위로** 올립니다 — Seed 의 상호작용 컨트롤 최소가 32(Action Button XSmall ·
//   Chip Small)이고 24 는 "제약이 있을 때의 절대 최소"라서, 가운데를 아래로 내리면 최소를 기본으로 쓰는 셈입니다.
const MIN_TARGET = 24;   // Seed Inclusive Design 의 절대 최소 클릭 영역
const target = (px) => {
  const d = Math.min(...AXIS.map((a) => Math.abs(a - px)));
  const tied = AXIS.filter((a) => Math.abs(a - px) === d);
  return { pick: tied[tied.length - 1], tied: tied.length > 1 };   // 동거리면 큰 쪽
};

const rows = Object.entries(byPx).map(([px, n]) => ({ px: Number(px), n }));
const under = rows.filter((r) => r.px < MIN_TARGET).sort((a, b) => b.n - a.n);
const offAxis = rows.filter((r) => r.px >= MIN_TARGET).sort((a, b) => b.n - a.n);
const sum = (a) => a.reduce((x, r) => x + r.n, 0);

console.log('\n클릭 높이 — 공용 축 밖 raw px\n');
if (under.length) {
  console.log(`Ⓐ 접근성 미달 ${sum(under)}건 — Seed 절대 최소 ${MIN_TARGET}x${MIN_TARGET} 미달 (취향이 아닙니다)`);
  console.log('   보이는 크기는 그대로 두고 **클릭 영역**만 24 이상으로 넓히세요');
  console.log('   (Seed: "아이콘 등의 시각적 요소가 작더라도 터치 가능한 영역은 충분히 넓게 설정합니다")');
  under.forEach(({ px, n }) => console.log(`  ${String(n).padStart(4)}회  ${px}px  → 클릭 영역 ${MIN_TARGET}px 이상 필요`));
  console.log('');
}
console.log(`Ⓑ 축 밖 ${sum(offAxis)}건 — 접근성은 통과, 우리 축만 어긋남`);
offAxis.forEach(({ px, n }) => {
  const t = target(px);
  // 24 로 떨어지는 값에는 단서를 붙입니다 — Seed 에 24 짜리 상호작용 컨트롤은 없고,
  //   24 는 "제약이 있을 때의 절대 최소"입니다. 표 셀 안처럼 좁은 자리가 아니면 32 가 맞습니다.
  const note = t.tied ? '  (가운데 → 위로)'
    : (t.pick === MIN_TARGET ? '  ← 24 는 제약 공간용(표 셀 안 등). 여유가 있으면 CH.sm(32)' : '');
  console.log(`  ${String(n).padStart(4)}회  ${px}px  → CH.${KEY_OF.get(t.pick)}(${t.pick})${note}`);
});
if (hitExpanded.length) {
  console.log(`\n· 해결(클릭 영역 확장) ${hitExpanded.length}건 — .pds-hit24 로 **보이는 크기는 그대로 둔 채** 24×24 를 보장한 자리`);
  const byV = {};
  hitExpanded.forEach((h) => { byV[h.px] = (byV[h.px] || 0) + 1; });
  console.log(`   보이는 크기: ${Object.entries(byV).sort((a, b) => b[1] - a[1]).map(([px, n]) => `${px}px×${n}`).join(' · ')}`);
}
console.log(`\n  클릭 블록 ${clickBlocks}개 — 높이 명시 ${clickBlocks - noHeight}개 (안 준 것 ${noHeight}개는 위반 아님)`);
console.log(`  축 안 ${onAxis}건 / 축 밖 ${total}건 / ${files.length}개 파일`);
console.log('  축: ' + CONTROL_HEIGHT.map((c) => `CH.${c.key}(${c.px})`).join(' · '));
console.log(`\n  · 참고(래칫 아님): raw <button> ${rawButtons}개 — 공용 Button 을 안 쓴 자리(hover·focus-visible 없음)`);

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && total > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${total}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total, byPx, note: '클릭 대상의 축 밖 명시 높이 — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${total}건${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}

if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-height.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (total > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${total} (+${total - prev}). 클릭 대상의 높이는 CH 축에서 고르거나, 아예 주지 마세요.`);
  hits.slice(-10).forEach((h) => console.error(`   ${h.prop}: '${h.px}px'  ${h.at}`));
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${total} ≤ ${prev})${total < prev ? ' — 줄었습니다: --update-baseline 로 기록하세요' : ''}`);
