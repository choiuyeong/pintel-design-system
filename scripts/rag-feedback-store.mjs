/**
 * 지식 검색 사람 판정 — 저장소 한 곳(개발 서버 플러그인 · 평가셋 · 보고 스크립트가 같이 읽습니다).
 *
 * 왜: 「지식 검색 파이프라인」 페이지는 보기만 했습니다. 품질판에서 「이 결과 틀렸다」를 봐도 그걸 평가 항목이나
 *   별칭으로 넘길 길이 채팅뿐이었습니다(2026-10-08). 이제 사람이 페이지에서 맞음/틀림을 누르면 여기에 한 줄씩 쌓이고,
 *   - 맞음 → eval:mcp 의 `human-judged` 가 **회귀 검사**로 지킵니다(사람이 확인한 답이 바뀌면 실패).
 *   - 틀림 → `npm run rag:feedback` 이 고칠 목록으로 냅니다(실패로 치지 않습니다 — 기대를 낮추지 않되 알려진 미달로 둡니다).
 *
 * 저장 위치는 docs/metrics/rag-feedback.jsonl — 덧붙이기만 합니다(같은 질의는 **마지막 판정**이 이깁니다).
 * ⚠ 사이트가 정적이라 **개발 서버(npm run dev)에서만** 저장됩니다. 배포본은 버튼을 끄고 그 이유를 보여 줍니다.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const FEEDBACK_FILE = 'docs/metrics/rag-feedback.jsonl';
const KINDS = new Set(['component', 'screen', 'term', 'doc', 'token']);
const MAX = 300;

/** 받은 판정을 검사합니다 — 모르는 필드는 버리고, 형식이 틀리면 throw. */
export function validateFeedback(body) {
  const b = body || {};
  const query = String(b.query || '').trim().slice(0, MAX);
  if (!query) throw new Error('query 가 비었습니다');
  if (b.verdict !== 'ok' && b.verdict !== 'wrong') throw new Error('verdict 는 ok | wrong 입니다');
  const top = b.top && KINDS.has(b.top.kind) ? { kind: b.top.kind, id: String(b.top.id || '').slice(0, MAX) } : null;
  return {
    at: new Date().toISOString(),
    query,
    verdict: b.verdict,
    weak: Boolean(b.weak),
    top,
    coverage: typeof b.coverage === 'number' ? Math.round(b.coverage * 100) / 100 : null,
    ...(b.expected ? { expected: String(b.expected).trim().slice(0, MAX) } : {}),
  };
}

export function readFeedback(root) {
  const p = join(root, FEEDBACK_FILE);
  if (!existsSync(p)) return [];
  return readFileSync(p, 'utf8').split('\n').filter(Boolean).flatMap((l) => {
    try { return [JSON.parse(l)]; } catch { return []; }
  });
}

/** 질의마다 마지막 판정 — 마음을 바꾼 기록은 파일에 남되 판단은 최신 것으로 합니다. */
export function latestByQuery(records) {
  const m = new Map();
  for (const r of records) m.set(r.query, r);
  return m;
}

export function appendFeedback(root, rec) {
  const p = join(root, FEEDBACK_FILE);
  mkdirSync(dirname(p), { recursive: true });
  appendFileSync(p, `${JSON.stringify(rec)}\n`, 'utf8');
}

/** Vite 개발 서버 전용 — GET 은 판정 목록, POST 는 한 건 덧붙이기. 빌드에는 들어가지 않습니다(apply:'serve'). */
export function ragFeedbackPlugin(root) {
  return {
    name: 'pintel-rag-feedback',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__rag-feedback', (req, res) => {
        const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
        if (req.method === 'GET') return send(200, { records: readFeedback(root) });
        if (req.method !== 'POST') return send(405, { error: 'GET 또는 POST' });
        let raw = '';
        req.on('data', (c) => { raw += c; if (raw.length > 4096) req.destroy(); });
        req.on('end', () => {
          try {
            const rec = validateFeedback(JSON.parse(raw || '{}'));
            appendFeedback(root, rec);
            send(200, { ok: true, record: rec });
          } catch (e) { send(400, { error: e.message }); }
        });
        return undefined;
      });
    },
  };
}
