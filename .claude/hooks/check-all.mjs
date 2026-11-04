/**
 * Stop 훅 — 턴이 끝날 때 디자인 시스템 자동 검사(npm run check:all)를 돌립니다.
 *
 * 왜: 검사는 "실행하면 반드시 걸리는" 상태였지만 실행 트리거가 사람뿐이었습니다.
 *   화면을 고치고 검사를 잊으면 등록 누락·생성물 낡음·반복 재구현 증가가 그대로 남습니다.
 *
 * 두 가지 가드가 있습니다(둘 다 없으면 매 턴 8초를 태우거나 무한 루프가 납니다):
 *   1. stop_hook_active — 이미 이 훅 때문에 계속 도는 중이면 다시 돌지 않습니다(루프 차단).
 *   2. 변경 스탬프 — 감시 대상(src·mcp·scripts·package.json·docs·DESIGN.md)의 최신 수정시각이
 *      마지막 성공 검사 이후로 바뀌었을 때만 돕니다. 대화만 한 턴은 조용히 건너뜁니다.
 *
 * 실패하면 종료코드 2로 stderr 를 돌려주어 턴을 멈추고 Claude 가 고치게 합니다.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STAMP = join(root, '.claude/metrics/check-all.stamp');
// 내가 막았다는 표식 — `stop_hook_active` 만으로는 **누가** 멈췄는지 알 수 없습니다(아래 분기).
//   ⚠ 「몇 번째인가」도 같이 적습니다 — 구멍을 막으면 루프가 열리기 때문입니다.
const BLOCKED = join(root, '.claude/metrics/check-all.blocked');
const MAX_BLOCK = 3;   // 같은 변경분을 이 횟수까지만 막습니다(넘으면 경고만 내고 통과)
// docs · DESIGN.md 도 봅니다(2026-09-30) — 문서는 search_docs 의 색인 재료(생성물 docs-chunks.js)라, 문서만 고친
//   턴에서 검사가 안 돌면 조각이 낡은 채 남아 **상관없는 다음 턴**에서 check:docs-chunks 가 터집니다.
const WATCH = ['src', 'mcp', 'scripts', 'package.json', 'docs', 'DESIGN.md'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* stdin 없음 = 수동 실행 */ }
// ⚠ `stop_hook_active` 분기는 **아래 `last` 계산 뒤**에 있습니다 — 여기서 `latest`·`acc` 를 읽으면
//   `const` TDZ 라 ReferenceError 가 나고, Stop 훅의 비정상 종료는 exit 2 가 아니라서
//   **턴을 막지 않고 조용히 지나갑니다**(검사가 꺼진 줄 아무도 모릅니다).

/** 감시 대상의 최신 수정시각(ms). 생성물도 포함해야 "재생성 안 함"을 잡는다. */
function latestMtime(p, acc = { t: 0 }) {
  let st;
  try { st = statSync(p); } catch { return acc.t; }
  if (st.isDirectory()) {
    for (const name of readdirSync(p)) {
      if (SKIP_DIRS.has(name)) continue;
      latestMtime(join(p, name), acc);
    }
  } else if (st.mtimeMs > acc.t) acc.t = st.mtimeMs;
  return acc.t;
}

const acc = { t: 0 };
for (const w of WATCH) latestMtime(join(root, w), acc);
const latest = acc.t;
const last = existsSync(STAMP) ? Number(readFileSync(STAMP, 'utf8').trim()) || 0 : 0;
if (latest <= last) process.exit(0);                  // 디자인 파일 변경 없음 → 건너뜀

// ⚠ **`stop_hook_active` 는 세션 플래그라 누가 멈췄는지 말하지 않습니다.** 같은 Stop 에
//   `coach-gate`·`pending-guard` 가 함께 붙어 있고 그쪽도 exit 2 를 냅니다. 전에는 여기서 **무조건**
//   빠졌는데, 그러면 **그 훅들이 멈춘 턴에서 이어서 고친 것이 `check:all` 을 한 번도 안 탄 채**
//   턴이 끝납니다. 그래서 「내가 막았나」를 표식으로 가릅니다.
//   ⚠ 다만 **구멍을 막으면 루프가 열립니다** — 막고 → 모델이 고치고 → mtime 이 바뀌어 다시 검사하고 →
//     또 실패하면 또 막습니다. 종료 조건이 「성공할 때까지」뿐이라 회차 상한을 함께 둡니다.
if (input.stop_hook_active) {
  let blockedAt = 0; let blockedN = 0;
  try {
    const [a, b] = readFileSync(BLOCKED, 'utf8').trim().split(/\s+/);
    blockedAt = Number(a) || 0; blockedN = Number(b) || 0;
  } catch { /* 표식 없음 = 내가 막은 적 없음 */ }
  if (blockedAt === latest) process.exit(0);          // 내가 막은 **그 변경분** → 루프 차단
  if (blockedN >= MAX_BLOCK) {
    console.error(`[check-all] ⚠ 같은 턴에서 ${blockedN}번 막았습니다 — 이번에는 통과시킵니다(상한 ${MAX_BLOCK}).`);
    process.exit(0);
  }
  // 다른 훅이 멈춘 것 → 검사를 건너뛰지 않고 이어서 돕니다.
}


const r = spawnSync('npm', ['run', 'check:all', '--silent'], { cwd: root, shell: true, encoding: 'utf8' });
const out = `${r.stdout || ''}${r.stderr || ''}`;

if (r.status === 0) {
  mkdirSync(dirname(STAMP), { recursive: true });
  writeFileSync(STAMP, String(latest), 'utf8');
  process.exit(0);                                    // 통과 — 조용히 끝냄
}

// 실패 — 실패한 검사 주변만 추려 돌려준다(전문은 길어서 문맥을 잡아먹는다).
const lines = out.split('\n');
const hit = lines.findIndex((l) => l.includes('❌'));
const excerpt = (hit === -1 ? lines.slice(-25) : lines.slice(Math.max(0, hit - 3), hit + 22)).join('\n');
// ⚠ 내가 막았다는 표식 — 다음 Stop 에서 「다른 훅이 멈춘 것」과 구별하는 데 씁니다(위 분기).
try { mkdirSync(dirname(BLOCKED), { recursive: true });
  let n = 0;
  try { const [a, b] = readFileSync(BLOCKED, 'utf8').trim().split(/\s+/); if (Number(a) === latest) n = Number(b) || 0; } catch { /* 첫 차단 */ }
  writeFileSync(BLOCKED, `${latest} ${n + 1}`); } catch { /* 표식 실패는 무시 */ }
console.error(`[check-all] ❌ 디자인 시스템 검사 실패 — 고치고 다시 'npm run check:all' 로 확인하세요.\n${excerpt}`);
process.exit(2);
