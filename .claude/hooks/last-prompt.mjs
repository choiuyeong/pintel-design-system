/**
 * UserPromptSubmit 훅 — **사람이 마지막으로 말한 시각**을 남깁니다(유휴 감시 `idle-watch` 의 입력).
 *
 * 왜 필요한가(오너 지시 2026-10-08 「20분 이상 채팅이 없으면 일을 찾아서 제안 · 답장이 10분 없으면 복사본으로 생성」):
 *   에이전트는 「지금 몇 분째 조용한가」를 알 길이 없습니다. 사람이 말할 때마다 이 시각을 적어 두면,
 *   `/loop` 로 깨어난 에이전트가 이 파일만 읽고 「20분 넘었나 · 제안 뒤에 답이 왔나」를 판단합니다.
 *
 * ⚠ **유휴 감시가 스스로 깨운 턴은 세지 않습니다** — 그 프롬프트에는 `[idle-watch]` 표식이 있습니다.
 *   세면 깨어날 때마다 「방금 사람이 말했다」가 되어 영영 20분이 차지 않습니다.
 * ⚠ 실패해도 프롬프트를 막지 않습니다(종료코드 0) — 시각 기록은 부가 기능입니다.
 * 기록: `.claude/metrics/last-prompt.json`(gitignore 된 metrics 폴더) — { at: ISO 시각, ms: epoch }.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(root, '.claude/metrics/last-prompt.json');

try {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
  const prompt = String(input.prompt || '');
  // 진단 — 유휴 감시가 깨운 턴이 표식 없이 들어오는지 확인하려고 마지막 입력의 앞부분만 남깁니다(2026-10-12 · 감시 턴이 「사람이 말함」으로 세어진 것으로 보여서).
  try { writeFileSync(join(root, '.claude/metrics/last-prompt-debug.json'), JSON.stringify({ at: new Date().toISOString(), keys: Object.keys(input), head: prompt.slice(0, 80) }) + String.fromCharCode(10)); } catch { /* 진단 실패는 무시 */ }
  if (!prompt.includes('[idle-watch]')) {
    mkdirSync(dirname(OUT), { recursive: true });
    const now = new Date();
    writeFileSync(OUT, JSON.stringify({ at: now.toISOString(), ms: now.getTime() }) + '\n');
  }
} catch {
  // 기록 실패는 조용히 넘깁니다 — 프롬프트를 막지 않습니다.
}
process.exit(0);
