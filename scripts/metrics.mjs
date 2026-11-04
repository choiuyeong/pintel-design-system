/**
 * 지표 스냅샷 — "부채가 줄고 있나"에 답하는 시계열을 남깁니다.
 *   실행:  node scripts/metrics.mjs            (표로 출력 + 직전 행과 비교)
 *          node scripts/metrics.mjs --record    (docs/metrics/history.jsonl 에 한 줄 append)
 *
 * 왜 필요한가: 기준선 래칫은 **악화를 막을 뿐** 줄고 있는지는 말하지 않습니다.
 *   래칫이 기록하는 것은 "지금 몇 건"이고, 우리가 알아야 하는 것은 "지난 배포보다 줄었나"입니다.
 *
 * 무엇을 기록하나 — 기준은 하나입니다: **그 숫자를 보고 다음에 할 일이 달라지는가.**
 *   ① 축별 이탈률(분모 포함)  — 색·모서리·간격·클릭높이. 분자만으로는 나쁜지 알 수 없습니다.
 *   ② 공용 성숙도            — L3(import 해서 쓰는 것) 비율. 없어서 못 쓰는 몫.
 *   ③ 공용 채택률            — 있는데 안 쓰는 몫. ②와 원인이 다릅니다.
 *   ④ 재구현·선언 부채        — check:pattern · check:cmpuse
 *   ⑤ 단일 파일 위험          — 화면당 줄 수(줄 수 자체가 아님)
 *   ⑥ 이식 불가              — 웹·WPF 단일 공용 목표의 진척
 *
 * 무엇을 기록하지 않나: **토큰 개수 · 검사 개수 · 줄 수·커밋 수.**
 *   토큰이 늘어난 것은 개선이 아니라 칸이 비어 있었다는 증거이고(SP 10→12단),
 *   검사를 늘려도 ①~④가 줄지 않으면 아무것도 나아지지 않았습니다.
 *
 * 언제 기록하나: **배포할 때 한 줄.** 답해야 할 질문이 "이번 릴리스가 바늘을 움직였나"라서입니다.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HISTORY = join(root, 'docs/metrics/history.jsonl');
const record = process.argv.includes('--record');

const runJson = (script, args = []) => {
  try {
    const out = execFileSync(process.execPath, [join(root, script), '--json', ...args], {
      encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
    return JSON.parse(out);
  } catch (e) {
    // 검사가 종료코드 1 로 끝나도 stdout 은 유효합니다(래칫 실패 상태에서도 재야 하므로).
    try { return JSON.parse(e.stdout || ''); } catch { return null; }
  }
};
const pct = (n, d) => (d ? Math.round((n / d) * 100) : null);

// ── ① 축별 이탈률
const radius = runJson('scripts/check-radius.mjs');
const spacing = runJson('scripts/check-spacing.mjs');
const height = runJson('scripts/check-height.mjs');
// 상태 축 — 누를 수 있는 공용 중 focus-visible 이 없는 것. 분모는 "자체 클릭 요소를 가진 공용" 수입니다.
//   키보드 도달 불가는 focus-visible 보다 심한 단계라 따로 셉니다(링이 없는 게 아니라 Tab 이 지나갑니다).
const state = runJson('scripts/check-state.mjs');

// 색은 "대응 토큰이 있는데 안 쓴 하드코딩" 만 위반입니다(경고·정보는 대응 토큰이 없는 값).
//  --json 이 없어 텍스트에서 뽑습니다. 형식이 바뀌면 null 이 되고, 그때 고치면 됩니다.
let colorViolations = null;
try {
  const out = execFileSync(process.execPath, [join(root, 'scripts/check-tokens.mjs'), '--strict'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  const m = out.match(/위반\(즉시 교체 가능\)\s*(\d+)/);
  if (m) colorViolations = Number(m[1]);
} catch (e) {
  const m = (e.stdout || '').match(/위반\(즉시 교체 가능\)\s*(\d+)/);
  if (m) colorViolations = Number(m[1]);
}

// ── ②③ 컴포넌트 커버리지·채택
const comp = runJson('scripts/report-components.mjs');

// ── ④ 재구현·선언 부채
// 래칫이 지키는 값은 --json 출력이 아니라 **기준선 파일**입니다 — 거기 적힌 수를 그대로 씁니다.
//   (check:pattern --json 은 clusters/shared 원자료를 주고, 래칫 대상인 A(중복 정의) 합계는 기준선에 있습니다.)
const readCount = (f) => {
  const fp = join(root, f);
  if (!existsSync(fp)) return null;
  const j = JSON.parse(readFileSync(fp, 'utf8'));
  return typeof j.count === 'number' ? j.count : (typeof j.total === 'number' ? j.total : null);
};
const patternDup = readCount('scripts/pattern.baseline.json');
const cmpuseDebt = readCount('scripts/component-use.baseline.json');

// ── ⑤ 단일 파일 위험
const LIB = join(root, 'src/components/Library.jsx');
const libLines = readFileSync(LIB, 'utf8').split(/\r?\n/).length;
const { LIBRARY_TEMPLATES } = await import('../src/data/templates.js');
const screens = Object.keys(LIBRARY_TEMPLATES).length;

// ── ⑥ 이식 불가 — 생성물 하단 주석의 **합계 숫자**를 그대로 읽습니다.
//   ⚠ 전에는 이유 문자열('자간 속성 없음' 등)을 화이트리스트로 걸러 셌는데,
//     **새 이유가 생기면 조용히 빠집니다.** 실제로 합성(2색) 아이콘 3건이 추가됐을 때
//     21건을 18건으로 기록했습니다(지표가 개선된 것처럼 보였습니다).
//     생성기가 이미 합계를 적고 있으니 그 숫자를 읽는 것이 단일 출처입니다.
const xaml = readFileSync(join(root, 'xaml/PintelTokens.generated.xaml'), 'utf8');
const npMatch = xaml.match(/생성하지 않은 항목 (\d+)건/);
const notPortable = npMatch ? Number(npMatch[1]) : null;

const dsFiles = readdirSync(join(root, 'src/ds')).filter((f) => f.endsWith('.jsx')).length;

const row = {
  date: new Date().toISOString().slice(0, 10),
  axes: {
    color: { off: colorViolations, of: null, pct: colorViolations === 0 ? 0 : null },
    radius: radius && { off: radius.total, of: radius.total + (radius.onScale || 0), pct: pct(radius.total, radius.total + (radius.onScale || 0)) },
    spacing: spacing && (() => {
      const decl = spacing.total + (spacing.onScale || 0) + (spacing.tokenized || 0);
      return { off: spacing.total, of: decl, pct: pct(spacing.total, decl), tokenPct: pct(spacing.tokenized || 0, decl) };
    })(),
    clickHeight: height && { off: height.total, of: height.total + (height.onAxis || 0), pct: pct(height.total, height.total + (height.onAxis || 0)) },
    state: state && { off: state.total, of: state.interactive, pct: pct(state.total, state.interactive) },
  },
  a11y: state && {
    interactive: state.interactive,
    noFocusVisible: state.noFocus?.length ?? null,
    noKeyboard: state.rows ? state.rows.filter((r) => !r.keyboard).length : null,
    noHover: state.noHover?.length ?? null,
    noPressed: state.noPressed?.length ?? null,
  },
  component: comp && {
    total: comp.total,
    l3: comp.byLevel[3],
    l3Pct: pct(comp.byLevel[3], comp.total),
    dsFiles,
    usedInScreens: comp.adoption?.usedInScreens,
    adoptionPct: pct(comp.adoption?.usedInScreens, comp.byLevel[3]),
    unusedAnywhere: comp.adoption?.unusedAnywhere?.length,
    canonButton: comp.adoption?.canonButton,
    rawButton: comp.adoption?.rawButton,
    buttonCanonPct: pct(comp.adoption?.canonButton, (comp.adoption?.canonButton || 0) + (comp.adoption?.rawButton || 0)),
  },
  debt: {
    patternDup,
    cmpuse: cmpuseDebt,
  },
  file: { libLines, screens, linesPerScreen: Math.round(libLines / screens) },
  xaml: { notPortable },
};

// ── 출력
const prev = existsSync(HISTORY)
  ? readFileSync(HISTORY, 'utf8').trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)).pop()
  : null;

const arrow = (now, before, lowerIsBetter = true) => {
  if (before == null || now == null || now === before) return '';
  const better = lowerIsBetter ? now < before : now > before;
  return ` (${before} → ${now} ${better ? '↓ 개선' : '↑ 악화'})`;
};

console.log(`\n지표 스냅샷 ${row.date}${prev ? ` — 직전 ${prev.date} 대비` : ' (첫 행)'}\n`);
console.log('① 축별 이탈률 — 분자만으로는 나쁜지 알 수 없습니다');
const axisRow = (label, a, before) => {
  if (!a) { console.log(`   ${label.padEnd(10)} —`); return; }
  const p = a.pct === null ? '—' : `${a.pct}%`;
  console.log(`   ${label.padEnd(10)} ${String(a.off).padStart(4)} / ${String(a.of ?? '—').padStart(5)}  ${p.padStart(4)}${arrow(a.off, before?.off)}`);
};
axisRow('색', row.axes.color, prev?.axes?.color);
axisRow('모서리', row.axes.radius, prev?.axes?.radius);
axisRow('간격', row.axes.spacing, prev?.axes?.spacing);
// 간격만 토큰화율을 함께 냅니다 — 이 축은 스케일에 칸을 넣으면 **코드가 안 바뀌어도** 이탈률이
//   좋아집니다(6·20 을 넣었을 때 약 223건이 밖 → 안 으로 이동). 토큰화율은 그렇게 움직이지 않습니다.
if (row.axes.spacing?.tokenPct !== null && row.axes.spacing?.tokenPct !== undefined) {
  console.log(`   └ 간격 토큰화율 ${row.axes.spacing.tokenPct}%`
    + (prev?.axes?.spacing?.tokenPct != null ? ` (직전 ${prev.axes.spacing.tokenPct}%)` : ''));
}
axisRow('클릭높이', row.axes.clickHeight, prev?.axes?.clickHeight);
axisRow('상태', row.axes.state, prev?.axes?.state);
if (row.a11y) {
  console.log(`   └ 접근성: 키보드 도달 불가 ${row.a11y.noKeyboard}종${arrow(row.a11y.noKeyboard, prev?.a11y?.noKeyboard)}`
    + ` · focus-visible 없음 ${row.a11y.noFocusVisible}종${arrow(row.a11y.noFocusVisible, prev?.a11y?.noFocusVisible)}`
    + ` · hover 없음 ${row.a11y.noHover} · pressed 없음 ${row.a11y.noPressed}`);
}

console.log('\n② 공용 성숙도 — 없어서 못 쓰는 몫');
console.log(`   L3 공용 구현 ${row.component.l3} / ${row.component.total} (${row.component.l3Pct}%)${arrow(row.component.l3, prev?.component?.l3, false)}`);
console.log(`   src/ds 모듈 파일 ${row.component.dsFiles}개`);

console.log('\n③ 공용 채택률 — 있는데 안 쓰는 몫 (②와 원인이 다릅니다)');
console.log(`   화면이 실제로 쓰는 공용 ${row.component.usedInScreens} / ${row.component.l3} (${row.component.adoptionPct}%)${arrow(row.component.usedInScreens, prev?.component?.usedInScreens, false)}`);
console.log(`   아무 데서도 안 쓰는 공용 ${row.component.unusedAnywhere}개${arrow(row.component.unusedAnywhere, prev?.component?.unusedAnywhere)}`);
console.log(`   공용 <Button> ${row.component.canonButton} vs raw <button> ${row.component.rawButton} → ${row.component.buttonCanonPct}%${arrow(row.component.rawButton, prev?.component?.rawButton)}`);

console.log('\n④ 재구현·선언 부채');
console.log(`   중복 재구현(check:pattern) ${row.debt.patternDup ?? '—'}${arrow(row.debt.patternDup, prev?.debt?.patternDup)}`);
console.log(`   선언 불일치(check:cmpuse) ${row.debt.cmpuse ?? '—'}${arrow(row.debt.cmpuse, prev?.debt?.cmpuse)}`);

console.log('\n⑤ 단일 파일 위험 — 줄 수가 아니라 화면당 줄 수');
console.log(`   Library.jsx ${row.file.libLines}줄 / 화면 ${row.file.screens}개 = 화면당 ${row.file.linesPerScreen}줄${arrow(row.file.linesPerScreen, prev?.file?.linesPerScreen)}`);

console.log('\n⑥ WPF 이식 불가');
// 이유도 생성물에서 읽습니다 — 손으로 적어 두었더니 그림자가 이식 가능해진 뒤에도
//   "다중 레이어 그림자" 가 남아 있었습니다(라벨이 사실과 어긋난 채로 출력됐습니다).
const npReasons = [...xaml.matchAll(/^\s+Pintel\.[^:]+: ([^—]+) —/gm)]
  .map((m) => m[1].trim());
const npLabel = [...new Set(npReasons)].join(' · ') || '—';
console.log(`   ${row.xaml.notPortable ?? '—'}건 (${npLabel})${arrow(row.xaml.notPortable, prev?.xaml?.notPortable)}`);

if (record) {
  mkdirSync(dirname(HISTORY), { recursive: true });
  if (!existsSync(HISTORY)) writeFileSync(HISTORY, '');
  appendFileSync(HISTORY, `${JSON.stringify(row)}\n`);
  console.log(`\n✅ 기록: docs/metrics/history.jsonl (${row.date})`);
} else {
  console.log('\n· 기록하려면: npm run metrics -- --record  (배포할 때 한 줄)');
}
