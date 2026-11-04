/**
 * 지식 검색 사람 판정 보고 — 「틀림」을 고칠 목록으로 냅니다.
 *   npm run rag:feedback          # 표
 *   npm run rag:feedback -- --json
 *
 * 판정은 「지식 검색 파이프라인」 페이지(AI Agent › Knowledge, 개발 서버)에서 사람이 누른 것입니다
 *   (저장: docs/metrics/rag-feedback.jsonl · 규칙: scripts/rag-feedback-store.mjs).
 *
 * 처분 — 틀림 한 건을 고치는 방법은 셋 중 하나입니다(어느 쪽인지는 사람이 정합니다):
 *   ① 별칭: 기대한 답이 있는 공용·용어인데 말이 달라 못 닿았다 → components.js aliases · plan-terms.js aliases
 *   ② 문서: 답이 문서 어디에도 없다 → 규칙 문서에 적는다(그 뒤 gen:docs-chunks)
 *   ③ 없음이 맞다: 공용이 없는 말인데 weak 가 아니었다 → 기준값(rag.mjs)이 아니라 그 말을 평가셋에 「없다고 해야 함」으로 추가
 *   고친 뒤 페이지에서 **다시 「맞음」** 을 누르면 그때부터 eval:mcp `human-judged` 가 지킵니다.
 * ⚠ 이 스크립트는 실패시키지 않습니다 — 틀림은 「알려진 미달」이지 회귀가 아닙니다.
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { searchKnowledge } from '../mcp/tools.mjs';
import { readFeedback, latestByQuery, FEEDBACK_FILE } from './rag-feedback-store.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const all = readFeedback(root);
const latest = [...latestByQuery(all).values()];
const wrong = latest.filter((r) => r.verdict === 'wrong');
const okOnes = latest.filter((r) => r.verdict === 'ok');

const rows = wrong.map((r) => {
  const now = searchKnowledge(r.query, { limit: 1 });
  const nowTop = now.weak ? 'weak' : (now.hits[0] ? `${now.hits[0].kind}:${now.hits[0].id}` : '없음');
  const then = r.weak ? 'weak' : (r.top ? `${r.top.kind}:${r.top.id}` : '없음');
  return { query: r.query, at: r.at.slice(0, 10), then, now: nowTop, changed: nowTop !== then, expected: r.expected || null };
});

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ file: FEEDBACK_FILE, records: all.length, ok: okOnes.length, wrong: rows }, null, 2));
  process.exit(0);
}

console.log(`지식 검색 사람 판정 — ${FEEDBACK_FILE} (기록 ${all.length}줄 · 질의 ${latest.length}개 · 맞음 ${okOnes.length} · 틀림 ${wrong.length})`);
console.log('─'.repeat(96));
if (!rows.length) {
  console.log('  틀림 0건 — 페이지(AI Agent › 지식 검색 파이프라인, npm run dev)에서 판정을 더 모으세요.');
} else {
  for (const r of rows) {
    console.log(`  ✗ 「${r.query}」  (${r.at})`);
    console.log(`     그때 1위 ${r.then}  →  지금 ${r.now}${r.changed ? '  ← 답이 바뀌었습니다. 페이지에서 다시 판정하세요' : ''}`);
    console.log(`     기대 ${r.expected || '(적지 않음 — 페이지에서 「틀림」 뒤 입력란에 id·문서·「없음」을 적으면 처분이 빨라집니다)'}`);
  }
  console.log('─'.repeat(96));
  console.log('  처분: ① 별칭 추가  ② 문서에 규칙 적기  ③ 「없다고 해야 함」 평가 항목 — 고친 뒤 페이지에서 다시 「맞음」');
}
