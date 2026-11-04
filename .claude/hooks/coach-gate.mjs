/**
 * Stop 훅 — 디자인 산출물이 바뀐 턴에 **design-harness-coach 를 부르지 않았으면 턴을 멈춥니다.**
 *
 * 왜 필요한가: 코치는 `.claude/agents/` 에 정의만 있고 **부르는 트리거가 사람(=에이전트)뿐**이었습니다.
 *   CLAUDE.md 가 「능동적으로 부르세요」라고 적어 두었지만, 2026-09-29 세션에서 실제로는
 *   **두 번만 불렀고 그 뒤 세 턴을 연달아 빠뜨렸습니다.** 그중 한 턴에서 같은 날 자기가 넣은 조건이
 *   유효기간을 넘긴 것을 놓쳤고, 사용자가 화면에서 먼저 발견했습니다.
 *   불렀던 두 번은 **둘 다 실제 결함을 잡았습니다**(중복 정의 · 틀린 계측). 효과는 있는데
 *   트리거가 없던 것이므로, 규율이 아니라 **구조**로 바꿉니다. `check-all.mjs` 와 같은 자리입니다.
 *
 * 가드 셋(없으면 무한 루프이거나 대화 턴마다 잔소리가 됩니다):
 *   1. stop_hook_active — 이미 이 훅으로 멈춘 뒤면 통과시킵니다(한 턴에 한 번만 막습니다).
 *   2. 변경 스탬프 — 감시 대상의 최신 수정시각이 지난 통과 이후로 바뀐 턴만 봅니다.
 *      질문만 한 턴, 서버를 띄운 턴은 조용히 지나갑니다.
 *   3. 판별 불가 시 **보류** — 기록을 못 읽거나 이번 턴의 사용자 메시지를 못 찾으면 막지 않되
 *      **스탬프도 쓰지 않습니다.** 잘못 막는 비용이 한 번 놓치는 비용보다 크지만, 스탬프까지 쓰면
 *      그 변경분이 **영구 면제**되어 다음 턴에도 안 봅니다.
 *
 * ⚠ **강제 장치가 아닙니다.** 훅은 에이전트에게 도구를 부르게 만들 수 없습니다 — 막힌 뒤 코치를
 *   부르지 않고 그냥 멈추면 두 번째 Stop 은 `stop_hook_active` 로 통과합니다. **1회 리마인더**입니다.
 *
 * ⚠ 기록 파일은 수백 MB 가 됩니다 — **꼬리만** 읽습니다. 한 턴에 큰 도구 출력이 많으면
 *   2MB 로는 이번 턴 시작점에 못 닿아서, 사용자 메시지를 찾을 때까지 늘려 가며 읽되 상한을 둡니다.
 */
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STAMP = join(root, '.claude/metrics/coach-gate.stamp');
// 내가 멈췄다는 표식 — `stop_hook_active` 만으로는 **누가** 멈췄는지 알 수 없습니다(아래 참고).
const BLOCKED = join(root, '.claude/metrics/coach-gate.blocked');
// ⚠ **규칙을 담는 자리도 감시합니다** — 하네스 원문이 `.claude/*` 를 규칙 파일의 대응물로 봅니다
//   (docs/design-harness-reference.md). 이것이 빠져 있어서 **게이트를 만든 턴 자체가 게이트를 안 탔습니다.**
const WATCH = ['src', 'mcp', 'scripts', 'xaml', 'docs', 'DESIGN.md', 'CLAUDE.md',
  '.claude/settings.json', '.claude/agents', '.claude/skills', '.claude/hooks'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const AGENT = 'design-harness-coach';

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* stdin 없음 = 수동 실행 */ }

/** 감시 대상의 최신 수정시각(ms). */
function latestMtime(p, acc) {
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
const last = existsSync(STAMP) ? Number(readFileSync(STAMP, 'utf8').trim()) || 0 : 0;
if (acc.t <= last) process.exit(0);                    // 디자인 파일 변경 없음 → 볼 일 없음

/** 통과 + 스탬프 — 이 변경분은 본 것으로 칩니다. */
const pass = () => {
  mkdirSync(dirname(STAMP), { recursive: true });
  writeFileSync(STAMP, String(acc.t));
  process.exit(0);
};
/**
 * 통과하되 **스탬프를 쓰지 않습니다** — 판별을 못 했을 뿐이라 다음 턴에 다시 봅니다.
 *   ⚠ 횟수는 남깁니다. 판별 창이 「마지막 진짜 사용자 메시지」까지 넓어져 판별 불가가 늘 수 있는데,
 *     그게 아무 데도 안 남으면 게이트가 **영구 무동작**이 돼도 아무도 모릅니다.
 */
const hold = (why) => {
  try {
    mkdirSync(dirname(STAMP), { recursive: true });
    appendFileSync(join(root, '.claude/metrics/coach-gate.holds.jsonl'),
      `${JSON.stringify({ t: new Date().toISOString(), why, mtime: acc.t })}
`);
  } catch { /* 기록 실패가 턴을 막을 이유는 없습니다 */ }
  process.exit(0);
};

// 한 턴에 한 번만 막습니다. ⚠ 여기서 스탬프를 **써야** 합니다 — 안 쓰면 막힌 다음 턴이
//   디자인 파일을 건드리지 않았는데도 `acc.t > last` 가 유지돼 무고하게 또 막힙니다(실제로 그랬습니다).
// ⚠ 다만 그 면제는 **조용하면 안 됩니다** — 울렸다가 무시당한 것이 아무 데도 안 남으면
//   「1회 리마인더」가 「0회 효과」로 떨어져도 아무도 셀 수 없습니다. 한 줄 적고 통과시킵니다.
// ⚠ **`stop_hook_active` 는 세션 플래그입니다 — 누가 멈췄는지는 말하지 않습니다.**
//   같은 Stop 에 붙은 `check-all.mjs` 도 실패하면 exit 2 를 냅니다. 그때 여기서 무조건 스탬프를 쓰면
//   **그 턴의 디자인 변경이 이 게이트를 한 번도 안 타고 영구 면제**됩니다(실제로 그 구멍이 있었습니다).
//   그래서 「내가 멈췄나」를 표식으로 가릅니다 — 내가 멈춘 그 변경분일 때만 통과시킵니다.
if (input.stop_hook_active) {
  const blockedAt = existsSync(BLOCKED) ? Number(readFileSync(BLOCKED, 'utf8').trim()) || 0 : 0;
  if (blockedAt === acc.t) {
    try {
      mkdirSync(dirname(STAMP), { recursive: true });
      appendFileSync(join(root, '.claude/metrics/coach-gate.skipped.jsonl'),
        `${JSON.stringify({ t: new Date().toISOString(), mtime: acc.t })}
`);
    } catch { /* 기록 실패가 턴을 막을 이유는 없습니다 */ }
    pass();
  }
  // 다른 훅이 멈춘 것 → 그냥 이어서 평가합니다(막으면 최대 한 번 더이고 루프는 나지 않습니다).
}

const tpath = input.transcript_path;
if (!tpath || !existsSync(tpath)) hold('transcript 없음');              // 판별 불가 → **보류**(가드 3)

/** 파일 끝에서 n 바이트를 읽습니다. 앞쪽이 잘린 줄 하나는 버립니다. */
function tail(path, n) {
  const size = statSync(path).size;
  const from = Math.max(0, size - n);
  const len = size - from;
  const buf = Buffer.alloc(len);
  const fd = openSync(path, 'r');
  try { readSync(fd, buf, 0, len, from); } finally { closeSync(fd); }
  const text = buf.toString('utf8');
  return (from > 0 ? text.slice(text.indexOf('\n') + 1) : text).split('\n').filter(Boolean);
}

/**
 * 이번 턴(마지막 **실제** 사용자 메시지 이후)에 코치를 불렀나.
 *   ⚠ 도구 결과도 `role:"user"` 로 기록됩니다 — 그것까지 사용자 메시지로 세면
 *     "이번 턴"이 직전 도구 호출로 좁혀져 **항상 「안 불렀다」**가 됩니다. content 의
 *     블록 종류가 `tool_result` 뿐인 줄은 제외합니다.
 *   ⚠ **원문 부분일치로 보지 마세요.** 처음에는 줄에 `"subagent_type":"design-harness-coach"` 가
 *     들어 있는지만 봤는데, 그러면 그 문자열이 든 파일을 읽거나 grep 한 **도구 결과가 대화에
 *     실리기만 해도 통과**합니다(이 훅 파일 자체가 그 문자열을 가지고 있습니다).
 *     그래서 assistant 의 `tool_use` 블록을 파싱해 `input.subagent_type` 을 봅니다.
 */
function calledCoach(lines) {
  let at = -1;
  const parsed = [];
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    let d;
    try { d = JSON.parse(lines[i]); } catch { continue; }
    parsed.unshift(d);
    if (d.type !== 'user') continue;
    const c = d.message?.content;
    const onlyToolResult = Array.isArray(c)
      && c.length > 0 && c.every((b) => b && b.type === 'tool_result');
    if (onlyToolResult) continue;
    // ⚠ **`isMeta` 는 사용자 메시지가 아닙니다.** 서브에이전트 보고·훅 알림이 `role:"user"` 로
    //   실리는데 이걸 「새 턴의 시작」으로 보면, **코치 보고를 반영한 턴이 매번 다시 막힙니다**
    //   (보고가 기준점이 되어 그 뒤에는 당연히 코치 호출이 없습니다). 실제로 그랬습니다.
    if (d.isMeta) continue;
    at = i;
    break;
  }
  if (at < 0) return null;                             // 이번 턴 시작점을 못 찾음 → 판별 불가
  // ⚠ 「코치 보고를 반영하는 턴」을 자동으로 면제하려고 hand-back 을 찾아봤지만 **기록에서 그 모양을
  //   못 찾았습니다**(보고는 일반 사용자 턴으로 들어옵니다). 추측으로 느슨한 분기를 두면 **게이트가 자기
  //   경고문에도 통과**할 수 있어(그 경고문이 `isMeta` 사용자 항목이고 에이전트 이름을 담습니다) 넣지 않았습니다.
  //   그 턴은 한 번 더 울리고 `coach-gate.skipped.jsonl` 에 남습니다 — **그 파일은 이제 내가 멈춘 것만**
//   셉니다(`coach-gate.blocked` 표식으로 가립니다). 판별 불가는 `coach-gate.holds.jsonl` 에 따로 남습니다.
  // 통과 조건은 하나입니다 — 이 턴에 코치를 **불렀나**(assistant `tool_use` 의 `input.subagent_type` 파싱).
  //   ⚠ **원문 부분일치로 보지 않습니다**: 그 문자열이 든 파일을 읽기만 해도 통과합니다(이 훅이 그렇습니다).
  //
  // ⚠ **알려진 되돌이 — 「코치 보고를 반영하는 턴」이 다시 막힙니다.**
  //   보고는 `isMeta` 사용자 항목으로 들어와 기준점 뒤에 놓이는데, 그 본문에는 **어느 에이전트인지가
  //   적혀 있지 않습니다**(`from=` 은 임의 ID이고 본문에 에이전트 이름 0건 — 실측). 그래서 「코치 보고가
  //   왔다」를 정확히 가릴 수 없고, `[Subagent hand-back]` 만 보면 **아무 서브에이전트의 보고**나 통과합니다.
  //   느슨하게 여는 대신 **한 번 더 울리게** 두었습니다 — 그 횟수는 `coach-gate.skipped.jsonl` 에 쌓입니다
  //   (2026-09-30 기준 8건). 이 숫자가 계속 늘면 「리마인더가 0회 효과」라는 근거이므로 그때 다시 보세요.
  return parsed.some((d) => d.type === 'assistant'
    && Array.isArray(d.message?.content)
    && d.message.content.some((b) => b?.type === 'tool_use' && b.input?.subagent_type === AGENT));
}

let called = null;
for (const bytes of [2_000_000, 12_000_000, 40_000_000]) {
  try { called = calledCoach(tail(tpath, bytes)); } catch { called = null; }
  if (called !== null) break;
}
if (called === null) hold('턴 시작점 못 찾음');                           // 판별 불가 → 보류(면제하지 않습니다)
if (called === true) pass();

try { mkdirSync(dirname(BLOCKED), { recursive: true }); writeFileSync(BLOCKED, String(acc.t)); } catch { /* 표식 실패는 무시 */ }
console.error(`design-harness-coach 를 아직 안 불렀습니다 — 이 턴은 디자인 산출물을 바꿨습니다.

  Agent 도구로 subagent_type "${AGENT}" 를 호출하고, 코치가 지목한 한 줄은 **같은 턴에** 파일로 내리세요
  (CLAUDE.md: 「질문에 답하거나 무언가를 만든 뒤에는 능동적으로 부르세요」).

  이 게이트가 있는 이유: 코치는 부르는 트리거가 사람뿐이라 계속 빠졌고, 불렀을 때는 실제 결함을
  잡았습니다. 대화만 한 턴·서버만 띄운 턴은 막지 않습니다(감시 대상: ${WATCH.join(' · ')}).
  ⚠ 이것은 **강제가 아니라 1회 리마인더**입니다 — 훅은 에이전트에게 도구를 부르게 만들 수 없어서,
  여기서 그냥 멈추면 다음 Stop 은 통과합니다(stop_hook_active).
  끄려면 .claude/settings.json 의 Stop 훅에서 coach-gate.mjs 를 빼세요.`);
process.exit(2);
