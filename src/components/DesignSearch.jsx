import { useEffect, useMemo, useState } from 'react';
import { T, SEM, R, SP, TYPE, W, SPACE } from '../data/tokens';
import { SearchField, Badge } from '../ds';
import { SCREEN_SHOTS } from '../data/screen-shots';

/**
 * Get Started 「디자인 검색」 — 한 단어(예: 「판정」)로 그와 관련된 **디자인 결과**를 한 목록으로 보여 줍니다
 *   (오너 지시 2026-10-08 「Designing Better Together 위에 검색창 · 판정이라고 치면 관련 디자인 결과를 리스트로」).
 *
 * ⚠ 검색 엔진을 새로 만들지 않습니다 — MCP `search_docs` 와 **같은 함수**(`mcp/tools.mjs` searchKnowledge ·
 *   한국어 bigram + BM25)를 씁니다. 사이트와 MCP 가 같은 질문에 다른 답을 하면 어느 쪽도 믿을 수 없습니다.
 *   AI Agent › Knowledge 「지식 검색(RAG) 파이프라인」(RagPipeline.jsx)의 「직접 쳐 보기」와 같은 방식입니다.
 * ⚠ 엔진 모듈은 **처음 입력할 때** 불러옵니다 — Get Started 첫 화면이 색인(문서 · 공용 · 화면 · 용어 · 토큰)을 짊어지지 않게.
 * ⚠ 묶음 순서 = 화면 → 공용 → 규칙 문서 → 기획 용어 → 토큰. 「디자인 결과」가 먼저이고, 화면은 캡처(public/screens)를 같이 보여 줍니다.
 * ⚠ weak 면 「없을 수 있다」고 말합니다 — 비슷한 결과로 대신 채우지 않는다(CLAUDE.md search_docs 규칙)와 같은 이유입니다.
 */
const GROUPS = [
  { kind: 'screen', label: '화면' },
  { kind: 'component', label: '공용 컴포넌트' },
  { kind: 'doc', label: '규칙 · 문서' },
  { kind: 'term', label: '기획 용어' },
  { kind: 'token', label: '토큰' },
];
const LIMIT = 24;
const SHOT_BASE = import.meta.env.BASE_URL || '/';

// 문서 절 제목은 「문서 › 절 › 하위 절」이라 길어서 마지막 두 단계만 보여 줍니다(전체는 title 툴팁).
const shortDocTitle = (t) => {
  const parts = String(t).split(' › ');
  return parts.slice(-2).join(' › ').replace(/\*\*/g, '');
};

export default function DesignSearch({ onOpen }) {
  const [q, setQ] = useState('');
  const [mod, setMod] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!q.trim() || mod || error) return undefined;
    let alive = true;
    import('../../mcp/tools.mjs')
      .then((m) => { m.warmKnowledge(); if (alive) setMod(m); })
      .catch((e) => { if (alive) setError(String((e && e.message) || e)); });
    return () => { alive = false; };
  }, [q, mod, error]);

  const res = useMemo(() => (mod && q.trim() ? mod.searchKnowledge(q.trim(), { limit: LIMIT }) : null), [mod, q]);
  const groups = useMemo(() => {
    if (!res) return [];
    return GROUPS.map((g) => ({ ...g, hits: res.hits.filter((h) => h.kind === g.kind) })).filter((g) => g.hits.length);
  }, [res]);

  // 누르면 갈 곳 — 화면 · 공용은 그 문서, 용어는 기획 용어 사전. 문서 절 · 토큰은 사이트에 그 절만 여는 페이지가 없어 누를 수 없습니다(어포던스를 거짓말하지 않게).
  const targetOf = (h) => (h.kind === 'screen' || h.kind === 'component' ? h.id : h.kind === 'term' ? 'plan-terms-guide' : null);

  const row = (h) => {
    const to = targetOf(h);
    const shot = h.kind === 'screen' ? SCREEN_SHOTS[h.id] : null;
    const title = h.kind === 'doc' ? shortDocTitle(h.title) : h.title;
    const body = (
      <>
        {h.kind === 'screen' && (
          <span style={{ flexShrink: 0, width: '128px', aspectRatio: '16 / 9', borderRadius: R[4], overflow: 'hidden', background: SEM.background.elevatedAlternative, border: `1px solid ${SEM.line.border}` }}>
            {shot && <img src={`${SHOT_BASE}${shot.path}`} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
          </span>
        )}
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.strong, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
          {h.snippet && <span style={{ ...TYPE.caption1, color: SEM.label.alternative, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{String(h.snippet).replace(/\*\*/g, '')}</span>}
        </span>
      </>
    );
    const style = { display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[8]} ${SP[12]}`, borderRadius: R[6], textAlign: 'left', width: '100%', boxSizing: 'border-box' };
    return to ? (
      <button key={h.kind + h.id} type="button" className="pds-focus ds-search-hit" title={h.title} onClick={() => onOpen && onOpen(to)}
        style={{ ...style, background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: T.font, color: 'inherit' }}>
        {body}
      </button>
    ) : (
      <div key={h.kind + h.id} title={h.title} style={style}>{body}</div>
    );
  };

  return (
    <div style={{ maxWidth: '800px', marginTop: SP[56], marginBottom: SP[48] }}>
      <SearchField value={q} onChange={setQ} placeholder="디자인 검색 — 예: 판정 · 그림자 · 버튼 높이" ariaLabel="디자인 검색" />
      {q.trim() && (
        <div role="region" aria-label="디자인 검색 결과" aria-live="polite" style={{ marginTop: SP[16], display: 'flex', flexDirection: 'column', gap: SP[20] }}>
          {error && <span style={{ ...TYPE.caption1, color: T.error }}>검색 엔진을 불러오지 못했습니다 — {error}</span>}
          {!error && !res && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>색인을 불러오는 중…</span>}
          {res && res.weak && (
            <span style={{ ...TYPE.caption1, color: T.cautionary }}>
              「{q.trim()}」은(는) 이 디자인 시스템에 없을 수 있습니다 — 아래는 글자가 겹치는 결과일 뿐이니 비슷한 것으로 대신 쓰지 마세요.
            </span>
          )}
          {res && !res.hits.length && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>결과가 없습니다.</span>}
          {groups.map((g) => (
            <section key={g.kind} aria-label={g.label} style={{ display: 'flex', flexDirection: 'column', gap: SP[4] }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], padding: `0 ${SP[12]}` }}>
                <span style={{ ...TYPE.caption1, fontWeight: W.semibold, color: SEM.label.neutral }}>{g.label}</span>
                <Badge variant="secondary" size="sm" shape="rounded">{g.hits.length}</Badge>
              </div>
              {g.hits.map(row)}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
