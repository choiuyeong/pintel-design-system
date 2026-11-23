/**
 * AI Agent › 자동 제안 — 「자동 제안 기록」.
 *   유휴 감시(`.claude/skills/idle-watch`)가 오너 부재 중에 찾은 일을 제안하고, 10분 동안 답이 없으면 **원본은 그대로 둔 채**
 *   복사본(원본 화면의 꺼진 축을 켠 새 항목)을 이 탭에 만듭니다. 이 페이지는 그 기록과 동작 규칙을 보여 줍니다
 *   (오너 지시 2026-10-08). 제품 화면이 아니라 이 디자인 시스템의 도구 기록이라 Library 가 아니라 AI Agent 탭에 둡니다.
 * 데이터: `src/data/auto-proposals.js`(AUTO_PROPOSALS).
 */
import { T, W, TYPE, SP, SPACE, SEM, R, LAYOUT } from '../data/tokens';
import { Badge } from '../ds/Badge.jsx';
import { AUTO_PROPOSALS } from '../data/auto-proposals.js';

const STATUS = {
  copy: { label: '복사본', variant: 'secondary' },
  adopted: { label: '원본 반영', tone: T.positive },
  dropped: { label: '버림', variant: 'secondary' },
};

const RULES = [
  ['20분', '오너가 20분 넘게 말이 없으면 에이전트 idle-proposer 가 할 일을 3건 이내로 찾아 채팅에 제안합니다(근거 파일 · 줄 함께).'],
  ['10분', '제안 뒤 10분 동안 답이 없으면 「복사본 실행 가능」 1건만 실행합니다 — 원본 화면에 꺼진 축을 더하고, 그 축을 켠 새 항목을 이 탭에 등록합니다.'],
  ['원본', '원본 화면의 기본 동작은 바뀌지 않습니다. 검사나 원본 화면 확인이 깨지면 복사본을 통째로 되돌립니다.'],
  ['금지', '배포 · 커밋 · 기준선 갱신 · 공용 컴포넌트 · 토큰 · 규칙 결정은 자동으로 하지 않습니다 — 오너가 정할 일로 남깁니다.'],
  ['시안', '무응답은 동의가 아닙니다 — 여기 쌓인 복사본은 승인 전 시안입니다. 오너가 반영하라고 하기 전에는 원본에 합치거나 다른 화면의 출발점으로 복제하지 않습니다.'],
];

export default function AutoProposalsScreen({ onNavigate }) {
  return (
    <div style={{ ...LAYOUT.frame, background: SEM.background.normalNormal, fontFamily: T.font, boxSizing: 'border-box', padding: `${SP[48]} ${SP[64]}`, overflow: 'auto' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: SP[32] }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <span style={{ ...TYPE.title3, fontWeight: W.bold, color: SEM.label.strong }}>자동 제안 기록</span>
          <span style={{ ...TYPE.label1, color: SEM.label.alternative }}>오너가 자리를 비운 동안 에이전트가 찾은 일과, 답이 없어 복사본으로 만들어 둔 결과입니다.</span>
        </div>

        <section aria-label="동작 규칙" style={{ display: 'flex', flexDirection: 'column', gap: SP[8] }}>
          {RULES.map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: SP[12], alignItems: 'baseline' }}>
              <span style={{ flexShrink: 0, width: '48px', ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.neutral }}>{k}</span>
              <span style={{ ...TYPE.label1, color: SEM.label.normal }}>{v}</span>
            </div>
          ))}
        </section>

        <section aria-label="기록" style={{ display: 'flex', flexDirection: 'column', gap: SP[12] }}>
          <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.neutral }}>기록 {AUTO_PROPOSALS.length}건</span>
          {AUTO_PROPOSALS.length === 0 && (
            <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>아직 복사본으로 만든 제안이 없습니다. 유휴 감시는 세션이 열려 있는 동안만 돕니다(idle-watch 스킬).</span>
          )}
          {AUTO_PROPOSALS.map((p) => {
            const st = STATUS[p.status] || STATUS.copy;
            return (
              <div key={p.slug} style={{ display: 'flex', flexDirection: 'column', gap: SP[8], padding: SP[16], borderRadius: R[8], background: SEM.background.elevatedAlternative, border: `1px solid ${SEM.line.border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: SP[8] }}>
                  <span style={{ ...TYPE.label1, fontWeight: W.semibold, color: SEM.label.strong }}>{p.title}</span>
                  <Badge variant={st.variant} tone={st.tone} size="sm" shape="rounded">{st.label}</Badge>
                  <span style={{ marginLeft: 'auto', ...TYPE.caption1, color: SEM.label.assistive, fontVariantNumeric: 'tabular-nums' }}>{p.at}</span>
                </div>
                <span style={{ ...TYPE.caption1, color: SEM.label.normal }}>{p.what}</span>
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}>왜: {p.why}</span>
                <div style={{ display: 'flex', gap: SP[12], ...TYPE.caption1 }}>
                  {p.copyId && <button type="button" className="pds-focus" onClick={() => onNavigate && onNavigate(p.copyId)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: T.primaryStrong, fontFamily: T.font, ...TYPE.caption1 }}>복사본 열기</button>}
                  {p.sourceId && <button type="button" className="pds-focus" onClick={() => onNavigate && onNavigate(p.sourceId)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: SEM.label.alternative, fontFamily: T.font, ...TYPE.caption1 }}>원본 열기</button>}
                </div>
                {p.note && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{p.note}</span>}
                {p.review && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: SP[6], marginTop: SP[4], padding: SP[12], borderRadius: R[6], background: SEM.background.normalNormal, border: `1px solid ${SEM.line.border}`, borderLeft: `3px solid ${T.primaryStrong}` }}>
                    <span style={{ ...TYPE.caption1, fontWeight: W.semibold, color: SEM.label.neutral }}>리뷰 · {p.review.at} ({p.review.by})</span>
                    <span style={{ ...TYPE.caption1, color: SEM.label.normal }}>{p.review.verdict}</span>
                    <ul style={{ margin: 0, paddingLeft: SP[16], display: 'flex', flexDirection: 'column', gap: SP[2] }}>
                      {p.review.points.map((pt, i) => (
                        <li key={i} style={{ ...TYPE.caption1, color: SEM.label.alternative }}>{pt}</li>
                      ))}
                    </ul>
                    {p.review.caveat && <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>{p.review.caveat}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
