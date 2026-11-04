/**
 * 모서리(radius) 하드코딩 검사 — 공용 스케일(R) 밖의 raw px 를 세어 **기준선 래칫**으로 막습니다.
 *   실행:  node scripts/check-radius.mjs                 (기준선보다 늘면 종료코드 1)
 *          node scripts/check-radius.mjs --update-baseline  (줄었을 때만 기준선을 낮춰 기록)
 *
 * 왜 필요한가: 색·타이포·간격·굵기·레이어는 토큰이 있고 검사가 강제하는데 **모서리만 없었습니다.**
 *   그래서 src 전체에서 borderRadius 가 21종으로 흩어졌고, 한 화면 안에서 6종이 섞이기도 했습니다.
 *   R 토큰을 신설하고 스케일에 맞는 값(0·2·4·6·8·10·12·16)은 기계적으로 치환했으므로,
 *   여기 남는 것은 **스케일 밖 값** = 사람이 판단해 어느 단계로 보낼지 정해야 하는 것들입니다.
 *
 * 규칙:
 *   · `borderRadius: 'Npx'` 중 R 스케일에 없는 N 을 셉니다.
 *   · '50%'(원)와 9999(pill)는 반경이 아니라 **형태**라 세지 않습니다.
 *   · DashboardShadcnRaw.jsx 는 우리 토큰을 쓰지 않는 **대조군**이라 제외합니다(check:tokens 와 같은 예외).
 *   · 기준선보다 늘면 실패합니다. 줄이는 방향만 허용합니다 — 통과시키려고 기준선을 올리지 마세요.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RADIUS } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/radius.baseline.json');
const EXCLUDE = ['DashboardShadcnRaw.jsx'];   // 토큰 미적용 대조군
const SCALE = new Set(RADIUS.filter((r) => r.key !== 'full').map((r) => String(r.px)));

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
// 분모(전체 borderRadius 지정 횟수)도 셉니다 — "178건"만으로는 나쁜지 알 수 없고,
//   178/1186(15%) 처럼 비율이어야 다른 축(간격 29% · 클릭높이 79%)과 견줄 수 있습니다.
// ⚠ 전에는 **토큰 참조와 스케일 안 raw px 를 한 통(onScale)에** 넣었습니다. 그러면
//   스케일에 칸을 넣는 것만으로 이탈률이 좋아지고(간격에서 실제로 겪었습니다), 토큰을 실제로
//   쓰고 있는지는 알 수 없습니다. 세 통으로 나눕니다: 토큰 / 형태(pill·원) / 스케일 안 raw px.
let tokenized = 0;
let shape = 0;
let rawOnScale = 0;
for (const p of files) {
  const src = readFileSync(p, 'utf8');
  src.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(/borderRadius: (?:'(\d+)px'|R\[(\d+)\]|R\.full|'9999px'|'50%')/g)) {
      if (m[1] === undefined) {
        if (m[0].includes('R[') || m[0].includes('R.full')) tokenized += 1; else shape += 1;
        continue;
      }
      if (SCALE.has(m[1])) { rawOnScale += 1; continue; }        // 값은 맞지만 토큰이 아닌 자리
      hits.push({ at: `${relative(root, p).split(String.fromCharCode(92)).join("/")}:${i + 1}`, px: m[1] });
    }
  });
}

const byPx = {};
hits.forEach((h) => { byPx[h.px] = (byPx[h.px] || 0) + 1; });
const total = hits.length;
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).total : null;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ total, tokenized, shape, rawOnScale, onScale: rawOnScale + tokenized + shape, byPx, scale: [...SCALE].map(Number).sort((a, b) => a - b), hits }, null, 2));
  process.exit(0);
}

console.log('\n모서리 스케일 밖 raw radius\n');
Object.entries(byPx).sort((a, b) => b[1] - a[1]).forEach(([px, n]) => {
  const near = [...SCALE].map(Number).sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0];
  console.log(`  ${String(n).padStart(4)}회  ${px}px  → 가까운 단계 R[${near}]`);
});
const allDecl = total + tokenized + shape + rawOnScale;
console.log(`  스케일 밖 raw radius ${total}건 — borderRadius 지정 전체 ${allDecl}건의 ${Math.round((total / allDecl) * 100)}%  ← 래칫이 보는 숫자`);
console.log(`  토큰으로 쓴 모서리 ${tokenized}건 — **토큰화율 ${Math.round((tokenized / allDecl) * 100)}%** · 형태(pill·원) ${shape}건 · 스케일 안 raw px ${rawOnScale}건`);
console.log('  ⚠ "스케일 안 raw px" 는 토큰이 아닙니다 — 스케일에 칸을 넣으면 코드가 안 바뀌어도 이 통으로 옮겨갑니다.');
console.log(`  ${files.length}개 파일`);
console.log('  스케일: ' + [...SCALE].map(Number).sort((a, b) => a - b).map((n) => `R[${n}]`).join(' · ') + ' · R.full');

if (process.argv.includes('--update-baseline')) {
  if (prev !== null && total > prev) {
    console.error(`\n❌ 늘었습니다(${prev} → ${total}) — 기준선을 올릴 수 없습니다.`);
    process.exit(1);
  }
  writeFileSync(BASELINE, `${JSON.stringify({ total, byPx, note: 'radius 스케일 밖 raw px — 줄이는 방향만' }, null, 2)}\n`);
  console.log(`\n✅ 기준선 기록: ${total}건${prev !== null ? ` (이전 ${prev})` : ''}`);
  process.exit(0);
}

if (prev === null) {
  console.log('\n⚠ 기준선 없음 — node scripts/check-radius.mjs --update-baseline 로 기록하세요.');
  process.exit(0);
}
if (total > prev) {
  console.error(`\n❌ 기준선 악화: ${prev} → ${total} (+${total - prev}). 새로 넣은 값은 R 스케일에서 고르세요.`);
  hits.slice(0, 10).forEach((h) => console.error(`   ${h.px}px  ${h.at}`));
  process.exit(1);
}
console.log(`\n✅ 기준선 대비 악화 없음 (${total} ≤ ${prev})${total < prev ? ' — 줄었습니다: --update-baseline 로 기록하세요' : ''}`);
