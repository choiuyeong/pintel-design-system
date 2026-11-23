/**
 * 모션 스케일 검사 — transition/animation 에 쓰인 시간·가속 곡선이 공용 스케일 안에 있는지 봅니다.
 *   실행:  node scripts/check-motion.mjs            (보고, 스케일 밖이 있으면 종료코드 1)
 *          node scripts/check-motion.mjs --report    (보고만, 항상 0)
 *
 * 왜 필요한가: 색·타이포·간격은 검사가 있는데 모션만 없었습니다. 그 결과
 *   문서에는 150/250/350 세 값만 있는데 실제 코드는 200ms 를 20곳에서 쓰고 있었고
 *   0.16s·0.18s·0.28s·0.3s 처럼 아무 데도 없는 값이 섞여 있었습니다.
 *   "이름 없는 값이 최다 사용"인 상태는 규격이 현실을 못 담았다는 뜻이라 스케일을 먼저 고쳤고,
 *   이 검사가 다시 벌어지는 것을 막습니다.
 *
 * 검사 대상: src/**\/*.jsx · *.js · src/index.css 의
 *   · transition / transition-duration / animation 의 시간 값
 *   · cubic-bezier(...) 곡선
 * 제외: 문서 표면(토큰을 "설명·표시"하는 파일)과 자동 생성물.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { MOTION_DURATION, MOTION_EASING } from '../src/data/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const reportOnly = process.argv.includes('--report');

// 토큰 "정의처"와 생성물은 검사 대상이 아니다(값 자체를 적는 곳).
const SKIP = [
  'src/data/tokens.js',
  'src/data/components.js',      // 문서 데이터(모션 표·설명 산문)
  'src/data/templates-code.js',
  'src/data/components-code.js',
  'src/data/xaml-tokens.js',
  'src/data/usage-index.js',
];

const okMs = new Set(MOTION_DURATION.map((d) => d.ms));
// duration 토큰 참조(${MO.fast} …) — 키 목록을 손으로 적으면 축이 바뀔 때 낡습니다(micro · quick · settle 이 빠지고 없는 slow 가 남아 있었음 · 코치 2026-11-09).
const DUR_TOKEN_RE = new RegExp(`\\$\\{MO\\.(?:${MOTION_DURATION.map((d) => d.key).join('|')})\\}|var\\(--pintel-duration-`);
const okEase = new Set(MOTION_EASING.map((e) => e.value.replace(/\s+/g, '')));

// MO 는 duration 키와 easing 키를 한 객체에 평탄화한다(MO.base · MO.standard).
//  이름이 겹치면 한쪽이 조용히 덮여 **시간 자리에 곡선이, 곡선 자리에 시간이** 들어간다.
//  타입이 달라 에러도 안 나므로 여기서 막는다.
{
  const dur = MOTION_DURATION.map((d) => d.key);
  const ease = MOTION_EASING.map((e) => e.key);
  const clash = dur.filter((k) => ease.includes(k));
  if (clash.length) {
    console.error(`[check-motion] ❌ MO 키 충돌: ${clash.join(', ')} — duration 과 easing 이 같은 이름을 씁니다.`);
    process.exit(1);
  }
}

// 주목 링 한 쌍 — CSS 키프레임 선택자는 var() 를 못 받아 `AI_SPIN`(Library.jsx)과 `@keyframes pds-ai-window`(index.css)를
//   손으로 맞춥니다. 주석으로만 지켜 온 관계 넷(turn 이 cycle 을 나눔 · 앞 비움 = leadMs · 꺼짐 = spinMs · 100% 꺼짐)과
//   **묶음 경계 위상**(예약된 도착이 앞 링의 다시 켜진 구간에 떨어지지 않는가)을 대조합니다(2026-10-01 · 하네스 코치 제안).
//   ⚠ --report 여도 실패합니다 — 위 MO 키 충돌과 같은 종류(어기면 화면이 조용히 틀립니다).
//   ⚠ 이 블록은 Library.jsx 의 도착 간격 공식을 그대로 믿습니다 — 공식이 바뀌면 아래 세 간격도 고치세요.
{
  const jsx = readFileSync(join(root, 'src/components/Library.jsx'), 'utf8');
  const css = readFileSync(join(root, 'src/index.css'), 'utf8');
  const num = (name) => Number(new RegExp(`const ${name} = ([0-9]+);`).exec(jsx)?.[1]);
  const S = Object.fromEntries([...(/^const AI_SPIN = \{([^}]*)\}/m.exec(jsx)?.[1] ?? '').matchAll(/(\w+):\s*(\d+)/g)].map((m) => [m[1], Number(m[2])]));
  const stops = [...(/@keyframes pds-ai-window \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '').matchAll(/([\d.]+)%\s*\{\s*opacity:\s*([\d.]+)/g)]
    .map((m) => ({ at: Number(m[1]), op: Number(m[2]) }));
  const rest = num('REST_MS');
  const after = num('AFTER_CAPTION_MS');
  const pct = (ms) => (ms / S.cycleMs) * 100;
  const rise = stops.findIndex((s) => s.op > 0);
  const fall = stops.findIndex((s, i) => i > rise && s.op === 0);
  const bad = [];
  if (!S.cycleMs || !S.leadMs || !rest || !after || stops.length < 4) {
    bad.push('AI_SPIN · REST_MS · AFTER_CAPTION_MS · @keyframes pds-ai-window 중 하나를 못 읽었습니다 — 모양을 바꿨으면 이 블록도 고치세요');
  } else {
    if (S.cycleMs % S.turnMs) bad.push(`turnMs ${S.turnMs} 가 cycleMs ${S.cycleMs} 를 나누지 못합니다 — 쉬는 동안 각도가 흘러 켜질 때마다 색 배치가 달라집니다`);
    if (rise < 1 || Math.abs(stops[rise - 1].at - pct(S.leadMs)) > 0.05) bad.push(`앞 비움 끝 ${stops[rise - 1]?.at ?? '없음'}% ≠ leadMs/cycleMs ${pct(S.leadMs).toFixed(2)}%`);
    if (fall < 0 || Math.abs(stops[fall].at - pct(S.spinMs)) > 0.05) bad.push(`꺼짐 ${stops[fall]?.at ?? '없음'}% ≠ spinMs/cycleMs ${pct(S.spinMs).toFixed(2)}%`);
    if (stops[stops.length - 1].op !== 0) bad.push('100% 가 켜져 있습니다 — 켜짐 페이드는 바퀴 앞에(DESIGN.md 「상태 변화가 끝내는 반복 연출」)');
    // 앞 링 켜짐 → 예약된 다음 도착(Library.jsx ARRIVE_STEP · LAST_SETTLED · CYCLE_MS 에서):
    //   AI 묶음 안 = spinMs + AFTER_CAPTION_MS · AI 묶음 경계 = spinMs + REST_MS · 운영 중 묶음 경계 = REST_MS.
    //   한 주기를 넘겨 「다시 켜진 구간」(leadMs ~ spinMs)에 떨어지면 이미 분석이 끝난 카드에서 링이 새어 보입니다.
    for (const d of [S.spinMs + after, S.spinMs + rest, rest]) {
      const ph = d % S.cycleMs;
      if (d >= S.cycleMs && ph >= S.leadMs && ph < S.spinMs) bad.push(`예약된 도착이 앞 링의 ${ph}ms(다시 켜진 구간)에 떨어집니다 — 앞 링 켜짐 → 도착 ${d}ms`);
    }
  }
  if (bad.length) {
    console.error(`[check-motion] ❌ 주목 링 한 쌍(AI_SPIN ↔ pds-ai-window):\n   ${bad.join('\n   ')}`);
    process.exit(1);
  }
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(jsx?|css)$/.test(name)) acc.push(p);
  }
  return acc;
}

/** '0.2s' | '200ms' → 200 */
const toMs = (raw) => {
  const m = /^([\d.]+)(ms|s)$/.exec(raw.trim());
  if (!m) return null;
  return Math.round(Number(m[1]) * (m[2] === 's' ? 1000 : 1));
};

const badDur = new Map();    // transition 시간 중 스케일 밖
const loopDur = new Map();   // animation(반복) 시간 — 참고 집계, 실패시키지 않음
const badEase = new Map();   // curve → [{file,line}]
let scanned = 0;

for (const file of walk(join(root, 'src'))) {
  const rel = relative(root, file).replace(/\\/g, '/');
  if (SKIP.includes(rel)) continue;
  scanned += 1;
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  let reduced = 0;   // prefers-reduced-motion 블록 안인지(중괄호 깊이로 추적)
  lines.forEach((text, i) => {
    // ⚠ transition 과 animation 을 같은 잣대로 재면 안 된다.
    //   transition = 상태 변화(스케일 대상) / animation = 반복·앰비언트(스피너 1.2s, shimmer 1.8s …).
    //   처음엔 둘을 같이 세서 58건이 나왔는데 대부분이 루프 애니메이션이었다 — 규격 위반이 아니다.
    // 모션 저감 블록(prefers-reduced-motion)의 1ms 는 접근성 장치다 — 스케일 대상이 아니다.
    if (/prefers-reduced-motion/.test(text)) reduced = 1;
    if (reduced > 0) {
      reduced += (text.match(/\{/g) || []).length - (text.match(/\}/g) || []).length;
      if (reduced <= 0) reduced = 0;
      return;
    }
    // ⚠ transition 축약형의 **두 번째** 시간 값은 delay 다(`stroke 0.14s ease 0.08s`).
    //   delay 를 duration 으로 세면 스케일 밖으로 오인한다 — 선언마다 첫 시간만 본다.
    for (const m of text.matchAll(/\btransition(?:-duration)?\s*[:=]\s*[^;,\n]*/gi)) {
      const first = /(?<![\w.])([\d.]+m?s)\b/.exec(m[0]);
      if (!first) continue;
      // duration 자리가 이미 토큰(${MO.fast} · var(--pintel-duration-*))이면,
      //  그 뒤의 리터럴 시간은 delay 다. 이걸 duration 으로 세면 또 오탐이 난다.
      const before = m[0].slice(0, first.index);
      if (DUR_TOKEN_RE.test(before)) continue;
      const ms = toMs(first[1]);
      if (ms == null || ms === 0) continue;
      if (!okMs.has(ms)) {
        const k = `${ms}ms`;
        if (!badDur.has(k)) badDur.set(k, []);
        badDur.get(k).push(`${rel}:${i + 1}`);
      }
    }
    for (const m of text.matchAll(/\banimation(?:-duration)?\s*[:=]\s*[^;\n]*/gi)) {
      for (const t of m[0].matchAll(/(?<![\w.])([\d.]+m?s)\b/g)) {
        const ms = toMs(t[1]);
        if (ms == null || ms === 0) continue;
        const k = `${ms}ms`;
        if (!loopDur.has(k)) loopDur.set(k, []);
        loopDur.get(k).push(`${rel}:${i + 1}`);
      }
    }
    for (const m of text.matchAll(/cubic-bezier\([^)]*\)/g)) {
      const norm = m[0].replace(/\s+/g, '');
      if (!okEase.has(norm)) {
        if (!badEase.has(m[0])) badEase.set(m[0], []);
        badEase.get(m[0]).push(`${rel}:${i + 1}`);
      }
    }
  });
}

const nDur = [...badDur.values()].reduce((n, a) => n + a.length, 0);
const nEase = [...badEase.values()].reduce((n, a) => n + a.length, 0);

console.log(`[check-motion] 파일 ${scanned}개 · 공용 duration ${MOTION_DURATION.map((d) => `${d.ms}`).join('/')}ms · easing ${MOTION_EASING.length}종`);

if (badDur.size) {
  console.log(`\n  ▸ 스케일 밖 duration ${nDur}건 (${badDur.size}종)`);
  for (const [ms, at] of [...badDur.entries()].sort((a, b) => b[1].length - a[1].length)) {
    const near = MOTION_DURATION.reduce((b, d) => (Math.abs(d.ms - toMs(ms)) < Math.abs(b.ms - toMs(ms)) ? d : b));
    console.log(`     ${ms.padStart(6)} ${String(at.length).padStart(3)}건 → 가까운 공용 ${near.ms}ms(${near.key})   ${at.slice(0, 3).join(', ')}${at.length > 3 ? ' …' : ''}`);
  }
}
if (loopDur.size) {
  const n = [...loopDur.values()].reduce((x, arr) => x + arr.length, 0);
  console.log(`
  ▸ 반복 애니메이션 ${n}건 (${loopDur.size}종) — 스피너·shimmer 등. 전환 스케일 대상이 아니라 참고만 합니다`);
  const rows = [...loopDur.entries()].sort((x, y) => y[1].length - x[1].length).slice(0, 6);
  for (const [ms, at] of rows) console.log(`     ${ms.padStart(7)} ${String(at.length).padStart(3)}건  ${at.slice(0, 2).join(', ')}`);
  if (loopDur.size > 6) console.log(`     … 외 ${loopDur.size - 6}종`);
}
if (badEase.size) {
  console.log(`\n  ▸ 공용 밖 easing ${nEase}건 (${badEase.size}종)`);
  for (const [c, at] of badEase) console.log(`     ${c} — ${at.length}건  ${at.slice(0, 2).join(', ')}`);
}
if (!badDur.size && !badEase.size) {
  console.log('\n[check-motion] ✅ 스케일 밖 값 없음');
  process.exit(0);
}
// 안내 목록은 축에서 만듭니다 — 손으로 적어 두었더니 settle(2026-10-23)을 넣은 날 바로 낡았습니다.
console.log(`\n  MO.${MOTION_DURATION.map((d) => d.key).join('/')} · MO.${MOTION_EASING.map((e) => e.key).join('/')} 를 쓰세요(src/data/tokens.js).`);
if (reportOnly) process.exit(0);
console.error(`[check-motion] ❌ duration ${nDur}건 · easing ${nEase}건이 공용 밖입니다.`);
process.exit(1);
