/**
 * Stop 훅 — **오너에게 결정을 묻고 턴을 끝내면서 그 미결을 어디에도 안 적은 것**을 한 번 막습니다.
 *
 * 근거: `docs/opus-prompting-reference.md` ③ — *「진행 보고만으로 작업 완료로 오인하지 말 것 ·
 *   **완료 조건과 작업 목록을 명시**하고 체크리스트로 실제 종료를 판단」*(Anthropic Opus 5.5
 *   프롬프트 가이드). 오너에게 물어본 것은 곧 **미완료 항목**인데, 채팅에만 있으면 다음 세션이
 *   못 읽습니다 — 하네스 원칙 ①(텍스트가 규칙)과 같은 실패입니다.
 *   2026-09-30 하루에 「~할까요?」로 끝난 미결이 다섯 건 쌓였고 일부만 파일에 있었습니다.
 *
 * 판정
 *   ① 디자인 산출물이 바뀐 턴만 봅니다(변경 스탬프 — 대화만 한 턴은 조용히 지나갑니다).
 *   ② 이번 턴(마지막 **진짜** 사용자 메시지 이후)의 어시스턴트 글에서 **결정 요청 문구**를 찾습니다.
 *   ③ 있으면 **미결 기록 파일**이 이번 턴에 함께 바뀌었는지 봅니다. 아니면 종료코드 2.
 *
 * ⚠ **강제가 아니라 1회 리마인더입니다.** 훅은 에이전트에게 글을 쓰게 만들 수 없습니다 —
 *   여기서 그냥 멈추면 다음 Stop 은 `stop_hook_active` 로 통과합니다(`coach-gate` 와 같은 구조).
 *   무시된 횟수는 `.claude/metrics/pending-guard.skipped.jsonl` 에 쌓입니다.
 * ⚠ **「물었다」를 문구로 판별합니다** — 수사의문문도 걸릴 수 있습니다. 느슨하게 거는 쪽이
 *   놓치는 것보다 낫다고 봤습니다.
 * ⚠ **파일이 바뀐 것만 보지 「그 미결이 적혔는지」는 못 봅니다.** 내용 판정은 사람 몫입니다.
 */
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const STAMP = join(root, '.claude/metrics/pending-guard.stamp');
const BLOCKED = join(root, '.claude/metrics/pending-guard.blocked');
// ⚠ `.claude/hooks` 가 빠져 있으면 **훅만 고치는 턴은 이 게이트가 못 봅니다**(coach-gate 가 같은 실수를
//   `.claude/settings.json` 에서 겪고 주석으로 남겨 뒀는데, 목록을 옮기며 `hooks` 를 빠뜨렸습니다).
const WATCH = ['src', 'mcp', 'scripts', 'xaml', 'docs', 'DESIGN.md', 'CLAUDE.md',
  '.claude/settings.json', '.claude/agents', '.claude/skills', '.claude/hooks'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);

/** 미결을 적을 수 있는 자리 — 이 중 하나라도 같은 턴에 바뀌었으면 통과합니다. */
const RECORDS = [
  'docs/design-guide-compliance.md',
  'src/data/changelog.js',
  'DESIGN.md',
  'docs/enforced-components-plan.md',
];

/**
 * 결정 요청 문구 — **물음표만으로는 부족합니다**(설명 중의 수사의문문이 걸립니다).
 *   「오너가 정해야 움직인다」는 뜻이 드러나는 말만 봅니다.
 */
const ASK = /(할까요|하시겠|말씀해\s*주세요|정해\s*주세요|알려\s*주세요|어느\s*쪽|골라\s*주세요|결정이?\s*필요|확인이?\s*필요)/;

/**
 * **절차 확인은 미결이 아닙니다.** 「배포할까요?」·「재생성하고 돌릴까요?」는 그 자리에서 끝나는
 *   물음이라 기록 파일에 적을 것이 없습니다. 실측(2026-08-31~09-30 · 364턴)에서 턴 끝 질문 121건 중
 *   **58건(48%)이 이것**이었습니다 — 거르지 않으면 훅이 절반은 헛울립니다.
 *   ⚠ 원문 ⑥(「포괄적 지시 대신 **피할 패턴을 구체적으로**」)을 이 훅에 적용한 것입니다.
 */
// ⚠ **모두 물음꼴이어야 합니다.** 처음엔 `재생성` 을 낱말째 넣었는데, 이 레포는 거의 모든 작업
//   보고 끝에 「생성물 재생성」을 적습니다 — 그 서술 하나가 게이트를 조용히 껐습니다
//   (실측: 걸러진 66건 중 33건이 `재생성` 매치, 그중 17건은 **물음이 아닌 완료 보고**였고
//   그 안에 「기록할까요?」·「확정할까요?」 같은 진짜 미결이 들어 있었습니다).
const ROUTINE = /(배포\S*\s*(할까요|하시겠)|올릴까요|커밋할까요|재생성\S*\s*(할까요|하시겠|드릴까요)|돌릴까요|진행\S*\s*할까요|계속할까요|이어서\s*\S*\s*할까요|보여\s*드릴까요|열어\s*드릴까요)/;

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* stdin 없음 = 수동 실행 */ }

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
if (acc.t <= last) process.exit(0);                     // 디자인 변경 없음 → 볼 일 없음

const pass = () => {
  mkdirSync(dirname(STAMP), { recursive: true });
  writeFileSync(STAMP, String(acc.t));
  process.exit(0);
};
/**
 * 판별을 못 했을 뿐이므로 **스탬프를 쓰지 않습니다** — 다음 턴에 다시 봅니다.
 *   ⚠ 횟수는 남깁니다. 판별 불가가 늘어도 아무 데도 안 남으면 이 게이트가 **영구 무동작**이 돼도
 *     아무도 모릅니다(coach-gate 가 같은 자리에 같은 이유로 `holds.jsonl` 을 씁니다).
 */
const hold = (why) => {
  try {
    mkdirSync(dirname(STAMP), { recursive: true });
    appendFileSync(join(root, '.claude/metrics/pending-guard.holds.jsonl'),
      `${JSON.stringify({ t: new Date().toISOString(), why, mtime: acc.t })}
`);
  } catch { /* 기록 실패가 턴을 막을 이유는 없습니다 */ }
  process.exit(0);
};

// ⚠ **기준선이 없으면 판정하지 않습니다.** `last === 0` 이면 「이번 턴에 바뀌었나」를 잴 수 없어
//   기록 파일 전부가 「바뀜」으로 잡히고, 그러면 이 훅은 **영원히 통과만** 합니다(첫 테스트에서 실제로 그랬습니다).
//   첫 실행은 스탬프만 남기고 다음 턴부터 봅니다.
if (!last) pass();

// ⚠ `stop_hook_active` 는 **세션 플래그**라 누가 멈췄는지 말하지 않습니다(같은 Stop 의 다른 훅도
//   exit 2 를 냅니다). 내가 멈춘 그 변경분일 때만 통과시킵니다 — 아니면 이어서 평가합니다.
if (input.stop_hook_active) {
  const blockedAt = existsSync(BLOCKED) ? Number(readFileSync(BLOCKED, 'utf8').trim()) || 0 : 0;
  if (blockedAt === acc.t) {
    try {
      mkdirSync(dirname(STAMP), { recursive: true });
      appendFileSync(join(root, '.claude/metrics/pending-guard.skipped.jsonl'),
        `${JSON.stringify({ t: new Date().toISOString(), mtime: acc.t })}\n`);
    } catch { /* 기록 실패가 턴을 막을 이유는 없습니다 */ }
    pass();
  }
}

const tpath = input.transcript_path;
if (!tpath || !existsSync(tpath)) hold('transcript 없음');

/** 파일 끝에서 n 바이트. 앞쪽이 잘린 줄 하나는 버립니다. */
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
 * 이번 턴의 어시스턴트 글에 결정 요청이 있나.
 *   ⚠ 도구 결과(`tool_result` 뿐인 줄)와 `isMeta`(서브에이전트 보고·훅 알림)는 사용자 메시지가
 *     아닙니다 — 그것을 턴 시작점으로 세면 창이 직전 도구 호출로 좁혀져 **항상 「안 물었다」**가 됩니다.
 */
function askedThisTurn(lines) {
  const parsed = [];
  let found = false;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    let d;
    try { d = JSON.parse(lines[i]); } catch { continue; }
    parsed.unshift(d);
    if (d.type !== 'user') continue;
    const c = d.message?.content;
    const onlyToolResult = Array.isArray(c) && c.length > 0 && c.every((b) => b && b.type === 'tool_result');
    if (onlyToolResult || d.isMeta) continue;
    found = true;
    break;
  }
  if (!found) return null;                              // 턴 시작점을 못 찾음 → 판별 불가
  // ⚠ **마지막 글 하나만** 봅니다. 턴 안의 아무 글이나 보면 중간 보고의 「~확인이 필요합니다」가
  //   걸립니다 — 실측 14/135 가 그것이었습니다. 판정 대상은 「물으며 **끝냈나**」입니다.
  let lastText = '';
  for (const d of parsed) {
    if (d.type !== 'assistant' || !Array.isArray(d.message?.content)) continue;
    for (const b of d.message.content) if (b?.type === 'text' && b.text) lastText = b.text;
  }
  // 절차 확인은 대개 글 끝에 붙습니다 — 뒤쪽만 봅니다(앞에서 설명 중 언급된 것까지 면제하지 않으려고).
  // ⚠ **판정 범위가 비대칭입니다** — ASK 는 글 전문, ROUTINE 은 끝 400자만 봅니다. 즉 끝문장 하나가
  //   글 전체의 판정을 거부권으로 덮습니다. 「긴 보고 → 마지막에 다음 단계 묻기」가 이 레포 기본형이라
  //   앞쪽의 실질 결정이 꼬리의 절차어에 삼켜질 수 있습니다(실측 6건). 문장 단위로 바꾸면 총량이
  //   오히려 늘어(80 → 97) 지금은 이 비대칭을 **알고** 둡니다 — 줄이려면 ROUTINE 을 늘리지 말고
  //   ASK 에서 맺음말(`말씀해 주세요`·`알려 주세요`)을 빼는 쪽이 맞습니다.
  return ASK.test(lastText) && !ROUTINE.test(lastText.slice(-400));
}

let asked = null;
for (const bytes of [2_000_000, 12_000_000, 40_000_000]) {
  try { asked = askedThisTurn(tail(tpath, bytes)); } catch { asked = null; }
  if (asked !== null) break;
}
if (asked === null) hold('턴 시작점 못 찾음');
if (asked !== true) pass();                             // 아무것도 안 물었으면 볼 일 없음

// 물었다면 — 미결이 파일에도 남았는지 봅니다.
const recordTouched = RECORDS.some((rel) => {
  try { return statSync(join(root, rel)).mtimeMs > last; } catch { return false; }
});
if (recordTouched) pass();

try { mkdirSync(dirname(BLOCKED), { recursive: true }); writeFileSync(BLOCKED, String(acc.t)); } catch { /* 표식 실패는 무시 */ }
console.error(`오너에게 결정을 물었는데 **그 미결이 파일에 없습니다.**

  물어본 것은 곧 **미완료 항목**입니다 — 채팅에만 있으면 다음 세션이 못 읽습니다.
  아래 중 한 곳에 한 줄로 적고 끝내세요(어디가 맞는지는 성격이 정합니다):
    · ${RECORDS.join('\n    · ')}

  근거: docs/opus-prompting-reference.md ③ — 「완료 조건과 작업 목록을 명시하고 체크리스트로
  실제 종료를 판단」(Anthropic Opus 5.5 프롬프트 가이드). 하네스 원칙 ①(텍스트가 규칙)의 같은 얼굴입니다.

  ⚠ **강제가 아니라 1회 리마인더**입니다 — 여기서 그냥 멈추면 다음 Stop 은 통과하고,
  그 횟수는 .claude/metrics/pending-guard.skipped.jsonl 에 쌓입니다.
  끄려면 .claude/settings.json 의 Stop 훅에서 pending-guard.mjs 를 빼세요.`);
process.exit(2);
