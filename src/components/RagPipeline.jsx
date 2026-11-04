/**
 * 지식 검색(RAG) 파이프라인 — 기록 + 잘 돌고 있는지 보는 판 (AI Agent 탭 · library-rag-pipeline)
 *
 * 무엇인가: MCP 가 에이전트에게 문서·공용·화면·기획 용어·토큰을 **모델 없이** 한 순위로 찾아 주고(search_docs ·
 *   search_components 의 순위 대체), 화면은 요청하면 캡처 그림으로도 주는(get_component screenshot) 파이프라인입니다.
 *   계획·결정·남은 한계의 단일 출처는 docs/multimodal-rag-plan.md 입니다.
 *
 * ⚠ 이 페이지는 숫자를 **적어 두지 않습니다** — 열릴 때 MCP 와 **같은 엔진**(mcp/tools.mjs → mcp/rag.mjs)을 브라우저에서
 *   돌려 다시 셉니다. 판정 기준값(덮은 비율 50%·70%)도 엔진에서 받아 씁니다. 적어 두면 엔진을 고칠 때 이 페이지만 낡습니다.
 * ⚠ 엔진과 재료(공용 코드·화면 소스·문서 조각, 합쳐 수 MB)는 **이 페이지를 열 때만** 받습니다(동적 import) —
 *   사이트 첫 화면 번들에 싣지 않으려는 것입니다.
 * ⚠ 이 페이지가 보증하는 것은 **로컬 데이터**입니다. 배포된 /mcp 가 같은 답을 내는지는 npm run verify:deploy 가 봅니다.
 *
 * ⚠ 별도 파일로 둔 이유: AgentSkills.jsx 와 같습니다 — Library.jsx 가 단일 파일 위험으로 추적되는 중입니다.
 */
import { useEffect, useMemo, useState } from 'react';
import { T, W, TYPE, SP, SPACE, SEM, ACCENT, R, LAYOUT } from '../data/tokens';
import { Badge } from '../ds/Badge.jsx';
import { Button } from '../ds/Button.jsx';
import { Notice } from '../ds/Notice.jsx';
import { SearchField } from '../ds/SearchField.jsx';
import { Spinner } from '../ds/Loading.jsx';
import { SCREEN_SHOTS } from '../data/screen-shots.js';
import { CHANGELOG, CHANGELOG_EARLIER } from '../data/changelog.js';
import planRaw from '../../docs/multimodal-rag-plan.md?raw';

const KIND_LABEL = { component: '공용', screen: '화면', term: '용어', doc: '문서', token: '토큰' };

// 품질판의 질문 — **오너의 실제 지시**(변경 기록 source 의 「…」)입니다. 지어낸 질문으로 재면 엔진이 잘하는 말만 고르게 됩니다.
//   지시가 기록에 쌓이면 판도 저절로 늘어납니다.
const REAL_ASKS = [...new Set([...CHANGELOG, ...(CHANGELOG_EARLIER || [])]
  .flatMap((e) => [...String(e.source || '').matchAll(/「([^」]{4,60})」/g)].map((m) => m[1])))];

// 남은 한계 — 계획 문서의 「남은 것:」 목록을 그대로 읽습니다(두 곳에 적으면 어긋납니다).
const LIMITS = (() => {
  const lines = planRaw.replace(/\r\n/g, '\n').split('\n');
  const at = lines.findIndex((l) => l.trim() === '남은 것:');
  if (at < 0) return [];
  const out = [];
  for (const l of lines.slice(at + 1)) {
    if (!l.startsWith('- ')) { if (out.length) break; continue; }
    out.push(l.slice(2).replace(/\*\*|`/g, ''));
  }
  return out;
})();

const pct = (x) => `${Math.round(x * 100)}%`;

const card = {
  display: 'flex', flexDirection: 'column', gap: SPACE.block,
  padding: SP[24], borderRadius: R[12], boxSizing: 'border-box',
  background: SEM.background.elevatedAlternative,
  border: `1px solid ${SEM.line.border}`,
};
const label = { ...TYPE.caption1, fontWeight: W.bold, color: SEM.label.assistive };
// 고정폭 글꼴 토큰은 없습니다 — 다른 문서형 페이지처럼 <code> 의 기본 글꼴을 씁니다(여기서 글꼴을 새로 정하지 않습니다).
const mono = { ...TYPE.caption1, color: ACCENT.accentLightBlue };

/** 덮은 비율 막대 — 기준선 두 개(버림·weak)를 같이 그려 「왜 weak 인가」가 눈에 보이게 합니다. */
function Coverage({ value, rules }) {
  const tone = value >= rules.WEAK_COVERAGE ? T.positive : value >= rules.MIN_COVERAGE ? T.cautionary : SEM.label.faint;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: SPACE.tight }} title={`질의 무게 중 ${pct(value)} 를 덮었습니다`}>
      <span style={{ position: 'relative', width: '80px', height: SP[6], borderRadius: R[2], background: SEM.fill.normal, overflow: 'hidden' }}>
        <span style={{ position: 'absolute', inset: 0, width: pct(Math.min(1, value)), background: tone }} />
        <span style={{ position: 'absolute', top: 0, bottom: 0, left: pct(rules.MIN_COVERAGE), width: '1px', background: SEM.line.solidNormal }} />
        <span style={{ position: 'absolute', top: 0, bottom: 0, left: pct(rules.WEAK_COVERAGE), width: '1px', background: SEM.line.solidNormal }} />
      </span>
      <span style={{ ...TYPE.caption2, color: SEM.label.assistive, fontVariantNumeric: 'tabular-nums', minWidth: '32px' }}>{pct(value)}</span>
    </span>
  );
}

/** 결과 한 줄 — 직접 쳐 보기와 품질판이 같이 씁니다. */
function Hit({ h, rules }) {
  const shot = h.kind === 'screen' ? SCREEN_SHOTS[h.id] : null;
  return (
    <div style={{ display: 'flex', gap: SP[16], padding: `${SP[12]} 0`, borderTop: `1px solid ${SEM.line.divider}` }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText, flex: 1, minWidth: 0 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: SPACE.item, flexWrap: 'wrap' }}>
          <Badge variant="secondary" size="sm">{KIND_LABEL[h.kind] || h.kind}</Badge>
          <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.strong }}>{h.title}</span>
          {h.nameHit && <Badge tone={T.positive} size="sm">이름 일치</Badge>}
          {h.noScreen && <Badge tone={T.cautionary} size="sm">공용 없음</Badge>}
          <Coverage value={h.coverage} rules={rules} />
        </span>
        <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{h.snippet}</span>
        <code style={mono}>{h.next}</code>
      </div>
      {shot && (
        <img
          src={`/${shot.path}`} alt={`${h.title} 캡처`} loading="lazy"
          style={{ width: '200px', height: 'auto', alignSelf: 'flex-start', borderRadius: R[6], border: `1px solid ${SEM.line.border}` }}
        />
      )}
    </div>
  );
}

/**
 * 사람 판정 — 이 페이지에서 유일하게 사람이 **손을 대는** 자리입니다(scripts/rag-feedback-store.mjs).
 *   맞음 → eval:mcp `human-judged` 가 회귀 검사로 지킵니다. 틀림 → npm run rag:feedback 이 고칠 목록으로 냅니다.
 *   판정 대상은 **그 질의의 1위(또는 weak 라는 답)** 입니다 — MCP 가 실제로 내주는 첫 답이 그것이기 때문입니다.
 * ⚠ 저장은 개발 서버에서만 됩니다(canSave). 배포본에서는 버튼을 그리지 않습니다 — 눌러도 남지 않는 버튼은 거짓말입니다.
 */
function Judge({ query, top, weak, judged, canSave, onJudge }) {
  const [asking, setAsking] = useState(false);
  const [expected, setExpected] = useState('');
  if (!canSave) return null;
  const v = judged && judged.verdict;
  const base = { query, weak, top: top ? { kind: top.kind, id: top.id } : null, coverage: top ? top.coverage : null };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: SPACE.tight, flexWrap: 'wrap' }}>
      <Button size="xs" variant={v === 'ok' ? 'default' : 'outline'} ariaPressed={v === 'ok'}
        title="이 답(1위 또는 weak)이 맞습니다 — 평가셋이 회귀 검사로 지킵니다"
        onClick={() => { setAsking(false); onJudge({ ...base, verdict: 'ok' }); }}>맞음</Button>
      <Button size="xs" variant={v === 'wrong' ? 'destructive' : 'outline'} ariaPressed={v === 'wrong'}
        title="틀렸습니다 — 어디에 닿아야 했는지 적으면 고칠 목록에 오릅니다"
        onClick={() => { setAsking(true); onJudge({ ...base, verdict: 'wrong', expected: judged?.expected }); }}>틀림</Button>
      {asking && (
        <span style={{ minWidth: '240px' }}>
          <SearchField size="sm" value={expected} onChange={setExpected}
            placeholder="어디에 닿아야 했나 — id · 문서 · 「없음」 (Enter)" ariaLabel="기대한 답"
            onSubmit={() => { onJudge({ ...base, verdict: 'wrong', expected }); setAsking(false); }} />
        </span>
      )}
      {v === 'wrong' && judged.expected && !asking && (
        <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>→ {judged.expected}</span>
      )}
    </span>
  );
}

export default function RagPipelineScreen() {
  const [mod, setMod] = useState(null);
  const [error, setError] = useState(null);
  const [buildMs, setBuildMs] = useState(null);
  const [q, setQ] = useState('그림자 써도 돼?');

  useEffect(() => {
    let alive = true;
    import('../../mcp/tools.mjs')
      .then((m) => {
        // 색인은 첫 호출에서 만들어집니다 — MCP HTTP 진입점이 기동 때 치르는 그 비용을 여기서 잽니다.
        const t0 = performance.now();
        m.warmKnowledge();
        if (alive) { setBuildMs(Math.round(performance.now() - t0)); setMod(m); }
      })
      .catch((e) => { if (alive) setError(String(e && e.message || e)); });
    return () => { alive = false; };
  }, []);

  const stats = useMemo(() => (mod ? mod.knowledgeStats() : null), [mod]);

  // 신선도 — 찍을 때의 화면 소스 해시 vs 지금. MCP 응답의 stale 과 같은 판정입니다.
  const fresh = useMemo(() => {
    if (!mod) return null;
    const shots = Object.entries(SCREEN_SHOTS);
    return {
      total: shots.length,
      stale: shots.filter(([id, s]) => s.srcHash !== mod.screenSrcHash(id)).map(([id]) => id),
      cropped: shots.filter(([, s]) => s.cropped).map(([id]) => id),
      kb: Math.round(shots.reduce((a, [, s]) => a + s.bytes, 0) / 1024),
    };
  }, [mod]);

  // 품질판 — 실제 지시마다 공용 검색(search_components)과 지식 검색 1위를 같이 봅니다.
  const board = useMemo(() => {
    if (!mod) return null;
    return REAL_ASKS.map((ask) => {
      const sc = mod.callTool('search_components', { query: ask }).structuredContent || {};
      const sd = mod.searchKnowledge(ask, { limit: 1 });
      return { ask, scCount: sc.count || 0, scTop: (sc.matches || [])[0]?.id || null, ranked: Boolean(sc.ranked), weak: sd.weak, top: sd.hits[0] || null };
    });
  }, [mod]);

  const live = useMemo(() => (mod && q.trim() ? mod.searchKnowledge(q, { limit: 6 }) : null), [mod, q]);

  // 사람 판정 — 개발 서버에서만 읽고 씁니다. 질의마다 마지막 판정이 이깁니다(저장소와 같은 규칙).
  const canSave = Boolean(import.meta.env && import.meta.env.DEV);
  const [judged, setJudged] = useState(() => new Map());
  const [saveError, setSaveError] = useState(null);
  useEffect(() => {
    if (!canSave) return;
    fetch('/__rag-feedback').then((r) => r.json())
      .then((j) => setJudged(new Map((j.records || []).map((x) => [x.query, x]))))
      .catch((e) => setSaveError(`판정 목록을 못 읽었습니다 — ${e.message}`));
  }, [canSave]);
  const onJudge = (rec) => {
    fetch('/__rag-feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec) })
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(j.error);
        setSaveError(null);
        setJudged((m) => new Map(m).set(j.record.query, j.record));
      })
      .catch((e) => setSaveError(`판정을 저장하지 못했습니다 — ${e.message}`));
  };
  const judgedList = [...judged.values()];

  return (
    <div style={{
      ...LAYOUT.frame, background: SEM.background.normalNormal, fontFamily: T.font,
      boxSizing: 'border-box', padding: `${SP[48]} ${SP[64]}`, overflow: 'auto',
    }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: SP[32] }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <span style={{ ...TYPE.display3, fontWeight: W.bold, color: SEM.label.strong }}>지식 검색(RAG) 파이프라인</span>
          <span style={{ ...TYPE.body2Reading, color: SEM.label.secondary }}>
            MCP 가 에이전트에게 문서·공용·화면·기획 용어·토큰을 <strong>모델 없이</strong> 한 순위로 찾아 주고, 화면은 요청하면
            캡처 그림으로도 줍니다. 아래 숫자는 적어 둔 값이 아니라 <strong>지금 MCP 와 같은 엔진</strong>을 이 페이지에서 돌려 다시 센 것입니다.
          </span>
        </div>

        <Notice severity="caution">
          이 페이지가 보증하는 것은 <strong>로컬 데이터</strong>입니다. 배포된 /mcp 가 같은 답을 내는지는{' '}
          <code style={{ color: ACCENT.accentLightBlue }}>npm run verify:deploy</code> 가 봅니다(질의 → 절 전문 · 그림 항목).
        </Notice>

        {error && <Notice severity="error">엔진을 불러오지 못했습니다 — {error}</Notice>}
        {!mod && !error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: SPACE.item }}>
            <Spinner size={20} thickness={3} />
            <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>엔진과 재료를 불러오는 중…</span>
          </div>
        )}

        {mod && stats && fresh && board && (
          <>
            {/* ── 1. 흐름 ── */}
            <div style={card}>
              <span style={label}>1 · 흐름 — 질문 하나가 지나가는 길</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: SP[12] }}>
                {[
                  ['재료', `공용 ${stats.byKind.component} · 화면 ${stats.byKind.screen} · 용어 ${stats.byKind.term} · 문서 조각 ${stats.byKind.doc} · 토큰 ${stats.byKind.token}`],
                  ['색인', `한국어 2글자·라틴 낱말 ${stats.terms.toLocaleString()}종 · BM25 · 이 페이지에서 ${buildMs}ms`],
                  ['순위', `이름 통째 일치 ×${stats.rules.NAME_BONUS} · 덮은 비율 ${pct(stats.rules.MIN_COVERAGE)} 미만 버림 · 1위가 ${pct(stats.rules.WEAK_COVERAGE)} 미만이면 weak`],
                  ['가져오기', '문서 결과는 search_docs({ref}) 로 그 절 전문'],
                  ['그림', `get_component({id, screenshot:true}) · ${fresh.total}장 · ${fresh.kb.toLocaleString()}KB`],
                ].map(([t, d], i) => (
                  <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText, padding: SP[12], borderRadius: R[8], background: SEM.background.normalAlternative }}>
                    <span style={{ ...TYPE.caption1, color: T.primaryStrong, fontWeight: W.bold }}>{i + 1} {t}</span>
                    <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── 2. 잘 돌고 있나 — 신선도 ── */}
            <div style={card}>
              <span style={label}>2 · 신선도 — 주는 그림이 지금 화면과 같은가</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: SPACE.item, flexWrap: 'wrap' }}>
                <Badge tone={fresh.stale.length ? T.cautionary : T.positive}>낡음 {fresh.stale.length} / {fresh.total}</Badge>
                <Badge variant="secondary">잘림 {fresh.cropped.length}</Badge>
                <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>
                  낡음은 찍을 때의 화면 소스와 지금 소스를 견줍니다 — 공용 컴포넌트·토큰만 바뀐 경우는 못 잡습니다.
                </span>
              </span>
              {fresh.stale.length > 0 && (
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>
                  {fresh.stale.join(' · ')} — <code style={mono}>npm run capture:screens -- --id &lt;화면id&gt;</code>
                </span>
              )}
            </div>

            {/* ── 3. 잘 돌고 있나 — 품질판 ── */}
            <div style={card}>
              <span style={label}>3 · 품질 — 실제 지시가 맞는 곳에 닿나, 없는 말엔 없다고 하나</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: SPACE.item, flexWrap: 'wrap' }}>
                <Badge tone={T.positive}>공용 검색 결과 있음 {board.filter((r) => r.scCount).length} / {board.length}</Badge>
                <Badge tone={T.cautionary}>weak {board.filter((r) => r.weak).length}</Badge>
                <Badge variant="secondary">
                  사람 판정 {judgedList.length} · 맞음 {judgedList.filter((x) => x.verdict === 'ok').length} · 틀림 {judgedList.filter((x) => x.verdict === 'wrong').length}
                </Badge>
                <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>
                  질문은 지어낸 것이 아니라 변경 기록에 남은 오너의 실제 지시입니다. weak 는 대화 맥락 없이는 가리키는 대상이 없는 말이면 맞는 답입니다.
                </span>
              </span>
              {canSave ? (
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>
                  각 줄의 <strong>1위(또는 weak)</strong>가 맞는지 눌러 주세요. 맞음은 평가셋이 회귀 검사로 지키고, 틀림은{' '}
                  <code style={mono}>npm run rag:feedback</code> 이 고칠 목록으로 냅니다 — 판정은 <code style={mono}>docs/metrics/rag-feedback.jsonl</code> 에 남습니다.
                </span>
              ) : (
                <Notice severity="caution">판정은 개발 서버(npm run dev)에서만 저장됩니다 — 이 배포본에서는 결과를 볼 수만 있습니다.</Notice>
              )}
              {saveError && <Notice severity="error">{saveError}</Notice>}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {board.map((r) => (
                  <div key={r.ask} style={{ display: 'grid', gridTemplateColumns: canSave ? '1.3fr 0.8fr 1.1fr 1.2fr' : '1.4fr 1fr 1.2fr', gap: SP[12], alignItems: 'center', padding: `${SP[8]} 0`, borderTop: `1px solid ${SEM.line.divider}` }}>
                    <span style={{ ...TYPE.caption1, color: SEM.label.normal }}>「{r.ask}」</span>
                    <span style={{ ...TYPE.caption1, color: r.scCount ? SEM.label.alternative : SEM.label.faint }}>
                      {r.scCount ? `${r.ranked ? '순위 ' : ''}${r.scTop}` : '공용 0건'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: SPACE.item, minWidth: 0 }}>
                      {r.weak
                        ? <Badge tone={T.cautionary} size="sm">weak</Badge>
                        : <Badge variant="secondary" size="sm">{KIND_LABEL[r.top.kind]}</Badge>}
                      {r.top && <Coverage value={r.top.coverage} rules={stats.rules} />}
                      {!r.weak && r.top && (
                        <span style={{ ...TYPE.caption2, color: SEM.label.assistive, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.top.title}</span>
                      )}
                    </span>
                    <Judge query={r.ask} top={r.top} weak={r.weak} judged={judged.get(r.ask)} canSave={canSave} onJudge={onJudge} />
                  </div>
                ))}
              </div>
            </div>

            {/* ── 4. 직접 쳐 보기 ── */}
            <div style={card}>
              <span style={label}>4 · 직접 쳐 보기 — MCP search_docs 와 같은 결과</span>
              <SearchField value={q} onChange={setQ} placeholder="질문을 그대로 넣으세요 (예: 확인 취소 버튼 순서)" ariaLabel="지식 검색 질의" />
              {live && live.weak && (
                <Notice severity="caution">확신이 낮습니다(weak) — 찾는 것이 이 시스템에 없을 수 있습니다. 비슷한 결과로 대체하지 마세요.</Notice>
              )}
              {live && canSave && (
                <span style={{ display: 'flex', alignItems: 'center', gap: SPACE.item, flexWrap: 'wrap' }}>
                  <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>이 질의의 1위{live.weak ? '(weak)' : ''}가 맞나요?</span>
                  <Judge query={q.trim()} top={live.hits[0] || null} weak={live.weak} judged={judged.get(q.trim())} canSave={canSave} onJudge={onJudge} />
                </span>
              )}
              {live && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {live.hits.map((h) => <Hit key={`${h.kind}:${h.id}`} h={h} rules={stats.rules} />)}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── 남은 한계 — 계획 문서에서 그대로 ── */}
        <div style={{ ...card, gap: SPACE.item }}>
          <span style={label}>남은 한계 — docs/multimodal-rag-plan.md 「남은 것」</span>
          {/* 못 찾으면 빈 칸이 아니라 경고 — 빈 목록은 「남은 한계가 없다」로 읽힙니다. */}
          {LIMITS.length === 0 && (
            <Notice severity="caution">계획 문서에서 「남은 것:」 줄을 찾지 못했습니다 — 줄 제목이 바뀌었는지 확인하세요(한계가 없다는 뜻이 아닙니다).</Notice>
          )}
          {LIMITS.map((t) => (
            <span key={t} style={{ display: 'flex', gap: SPACE.item, ...TYPE.caption1, color: SEM.label.alternative }}>
              <span style={{ color: T.primaryStrong, flexShrink: 0 }}>·</span>
              <span>{t}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
