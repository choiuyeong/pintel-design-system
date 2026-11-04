/**
 * MCP 현황 — Updates 탭 · library-mcp
 *
 * ⚠ **숫자는 하나도 여기 없습니다.** 도구 개수·구현 여부·엔드포인트는 생성물
 *   `src/data/mcp-index.js` 에서 오고, 그 근거는 `mcp/tools.mjs` 의 `TOOLS` 와 `handleRpc` 처리부입니다.
 *   여기 숫자를 타이핑하면 서버를 고칠 때 두 곳이 갈립니다 — 이 레포가 이미 적어 둔 실수입니다
 *   (「이 목록은 손으로 유지해서 낙습니다 — 어제 자동 해제를 지운 뒤 그 항목이 하루 동안 거짓이었습니다」).
 *
 * ⚠ 별도 파일인 이유: Library.jsx 가 11,000줄을 넘겼습니다 — 문서형 화면은
 *   `Changelog.jsx`·`AgentSkills.jsx` 처럼 따로 둡니다.
 * ⚠ `Rich` 는 `Changelog.jsx` 에서 **가지고 옵니다.** 다시 짜면 `check:pattern` 이
 *   중복 정의로 잡고, 그것이 맞습니다.
 */
import { useState } from 'react';
import { T, TYPE, SP, SPACE, SEM, N, R, PROSE } from '../data/tokens';
import { Badge } from '../ds/Badge.jsx';
import { Button } from '../ds/Button.jsx';
import { Rich } from './Changelog.jsx';
import { MCP_SERVER, MCP_ELEMENTS, MCP_AUDIT } from '../data/mcp-index.js';

/** 헥스 → rgba — 테두리를 옷게 두를 땐만 씁니다(공용 Badge 와 같은 방식). */
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/**
 * 교재 대조 판정 3단 — 「구현했나」(예·아니오, 초록/주황)와 달리 여기는 **정도**라 칸이 셋입니다.
 *   ⚠ 색만으로 말하지 않습니다 — 배지에 글자(양호·주의·미흡)를 함께 답니다.
 */
const VERDICT = {
  ok:   { label: '양호', tone: T.positive },
  warn: { label: '주의', tone: T.cautionary },
  gap:  { label: '미흡', tone: T.error },
};

export default function McpStatusScreen() {
  /**
   * MCP 3요소 현황 — **문서형 화면**입니다(프레임 안의 관제 창이 아닙니다).
   *   ⚠ 숫자는 **하나도 손으로 적지 않았습니다.** 도구 개수·구현 여부·엔드포인트는
   *     `src/data/mcp-index.js`(생성물)에서 오고, 그 근거는 `mcp/tools.mjs` 의 `TOOLS` 와
   *     `handleRpc` 처리부입니다. 여기 숫자를 타이핑하면 서버를 고칠 때 두 곳이 갈립니다 —
   *     이 레포는 그 실수를 이미 기록해 뒀습니다(「손으로 유지해서 낡습니다」).
   *   ⚠ **선언(capabilities)과 처리부를 따로 보여 줍니다.** 선언만 보면 「있다」고 읽히는데
   *     정작 쓰는 사람에게 중요한 것은 **산출**입니다 — Radius·State 색이 「xamlKey 는 있는데
   *     생성기가 내지 않아 산출이 0」이던 것과 같은 함정입니다.
   */
  const done = MCP_ELEMENTS.filter((e) => e.implemented).length;
  const call = `claude mcp add --transport http pintel-ds ${MCP_SERVER.endpoint}`;
  const [copied, setCopied] = useState('');
  const copy = (text, key) => {
    // ⚠ 클립보드는 거부될 수 있습니다(권한·비보안 컨텍스트). 실패를 삼키면 눌러도 아무 일이
    //   없는 버튼이 되므로 실패도 말해 줍니다 — 죽은 버튼은 「안 만든 곳」이 아니라 「고장」으로 읽힙니다.
    if (!navigator.clipboard) { setCopied(`${key}:fail`); return; }
    navigator.clipboard.writeText(text).then(() => setCopied(`${key}:ok`), () => setCopied(`${key}:fail`));
  };

  const card = {
    background: SEM.background.panel, border: `1px solid ${SEM.line.border}`,
    borderRadius: R[10], padding: SPACE.block, display: 'flex', flexDirection: 'column', gap: SPACE.item,
  };
  const mono = { fontFamily: 'Consolas, monospace', fontSize: '12px', color: SEM.label.alternative };
  /** 요소 상태 색 — 초록/주황 **둘뿐**입니다. 「구현했나」는 예·아니오라 세 번째 칸이 없습니다. */
  const tone = (ok) => (ok ? T.positive : T.cautionary);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.section, maxWidth: '980px' }}>
      {/* ⚠ 제목·설명을 여기서 다시 적지 않습니다 — Library 가 이 화면 위에 이미 그립니다. */}

      {/* ── 요약 — 「3요소 중 몇을 내고 있나」 한 줄. 이 화면에 온 목적이 이 숫자입니다. */}
      <div style={{ ...card, borderColor: done < MCP_ELEMENTS.length ? hexA(T.cautionary, 0.35) : undefined }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <h2 style={{ ...PROSE.caption, margin: 0 }}>{MCP_SERVER.name} · v{MCP_SERVER.version}</h2>
          <span style={PROSE.title}>3요소 중 {done} 구현 · 도구 {MCP_ELEMENTS[0].count}개</span>
          <p style={{ ...PROSE.caption, fontStyle: 'italic', margin: 0 }}>
            개수와 구현 여부는 mcp/tools.mjs 에서 생성기가 셉니다 — 손으로 적은 숫자가 아닙니다.
          </p>
        </div>

        {/* 연결 — 링크와 한 줄 명령. 받는 사람이 **복사해 붙이는 것**이 이 절의 일입니다. */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8], paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
          <span style={{ ...PROSE.sectionHead, color: SEM.label.normal }}>연결</span>
          {[
            { key: 'ep', label: '엔드포인트', value: MCP_SERVER.endpoint, href: MCP_SERVER.endpoint },
            { key: 'cmd', label: '한 줄 등록', value: call, href: null },
          ].map((row) => (
            <div key={row.key} style={{ display: 'flex', alignItems: 'center', gap: SP[8], flexWrap: 'wrap' }}>
              <span style={{ ...TYPE.caption1, color: SEM.label.secondary, width: '74px', flexShrink: 0 }}>{row.label}</span>
              {row.href
                ? (
                  <a
                    href={row.href} target="_blank" rel="noreferrer"
                    style={{ ...mono, color: T.primaryStrong, textDecoration: 'underline', minWidth: 0, wordBreak: 'break-all' }}
                  >{row.value}</a>
                )
                : <code style={{ ...mono, minWidth: 0, wordBreak: 'break-all' }}>{row.value}</code>}
              <Button size="xs" variant="outline" onClick={() => copy(row.value, row.key)}>
                {copied === `${row.key}:ok` ? '복사됨' : copied === `${row.key}:fail` ? '복사 실패' : '복사'}
              </Button>
            </div>
          ))}
          {/*
            ⚠ 선언과 처리부를 **나란히** 보여 줍니다. 선언만 보면 「tools 가 있다」로 끝나는데,
              쓰는 사람에게 중요한 것은 **어느 메서드가 실제로 응답하나**입니다.
          */}
          <div style={{ display: 'flex', gap: SP[16], flexWrap: 'wrap', marginTop: SP[4] }}>
            <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>
              선언 <code style={mono}>capabilities: {MCP_SERVER.declared.join(', ')}</code>
            </span>
            <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>
              응답하는 메서드 <code style={mono}>{MCP_SERVER.handled.join(' · ')}</code>
            </span>
          </div>
        </div>
      </div>

      {/* ── 3요소 — 목적·예·구현 여부·후보. */}
      {MCP_ELEMENTS.map((e) => (
        <div key={e.key} style={card}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[10], flexWrap: 'wrap' }}>
            <span style={{ ...PROSE.title, color: tone(e.implemented) }}>{e.label}</span>
            <Badge tone={tone(e.implemented)} size="sm" dot>
              {e.implemented ? `구현 · ${e.count}개` : '미구현'}
            </Badge>
            <code style={mono}>{e.method}</code>
          </div>
          <p style={{ ...PROSE.body, margin: 0 }}><Rich text={e.purpose} /></p>
          <p style={{ ...PROSE.caption, margin: 0 }}>보기 — {e.example}</p>

          {/* 구현된 요소: 실제로 내고 있는 것. 이름만 적고 설명은 첫 문장까지만 — 목록이 본문을 삼키면 안 됩니다. */}
          {e.items.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4], paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
              {e.items.map((it) => (
                <div key={it.name} style={{ display: 'flex', gap: SP[10], alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <code style={{ ...mono, color: SEM.label.normal, flexShrink: 0 }}>{it.name}</code>
                  <span style={{ ...TYPE.caption1, color: SEM.label.secondary, minWidth: 0 }}>{it.desc}</span>
                </div>
              ))}
            </div>
          )}

          {/*
            미구현 요소: **이미 레포에 있는데 MCP 로는 못 꺼내는 것**을 후보로 냅니다.
              ⚠ 「없다」로 끝내면 할 일이 안 보입니다. 후보에 경로를 적어 두면 무엇을 감싸면 되는지가
                바로 보이고, 경로는 생성기가 **실재 여부를 확인**하고 냅니다(없는 파일을 적으면 거짓말이 됩니다).
          */}
          {e.candidates.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8], paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
              <span style={{ ...PROSE.sectionHead, color: T.cautionary }}>후보 {e.candidates.length}건 — 이미 있는데 MCP 로는 못 꺼냅니다</span>
              {e.candidates.map((c) => (
                <div key={c.path} style={{ display: 'flex', flexDirection: 'column', gap: SP[2] }}>
                  <code style={{ ...mono, color: SEM.label.normal }}>{c.path}</code>
                  <span style={{ ...TYPE.caption1, color: SEM.label.secondary }}>{c.why}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/*
        ── 교재 구성 대조 — 「우리 MCP 가 정석대로 서 있나」.
          ⚠ 위 3요소 카드가 **무엇을 내는가**라면 여기는 **어떻게 내는가**입니다.
            3요소를 다 내도 응답이 한 번에 24k토큰이면 쓰는 쪽에서는 못 씁니다.
          ⚠ 여기도 **숫자는 하나도 손으로 적지 않았습니다.** 응답 크기는 생성기가 도구를
            실제로 호출해서 재고, 판정(양호·주의·미흡)도 그 잰 값에서 갈립니다.
            사람이 정한 것은 「무엇을 볼 것인가(기준)」와 「그럼 뭘 하나(처방)」뿐입니다.
      */}
      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[8], flexWrap: 'wrap' }}>
          <span style={PROSE.title}>교재 구성 대조</span>
          <Badge tone={T.positive} size="sm" dot>양호 {MCP_AUDIT.summary.ok}</Badge>
          <Badge tone={T.cautionary} size="sm" dot>주의 {MCP_AUDIT.summary.warn}</Badge>
          <Badge tone={T.error} size="sm" dot>미흡 {MCP_AUDIT.summary.gap}</Badge>
          <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>기준 {MCP_AUDIT.summary.total}개</span>
        </div>
        <p style={{ ...PROSE.caption, margin: 0 }}>{MCP_AUDIT.source}</p>
        {/* ⚠ 자기 채점이라는 사실을 **표 옆에** 둡니다 — 따로 두면 숫자만 읽힙니다. */}
        <p style={{ ...PROSE.caption, margin: 0, color: SEM.label.assistive }}><Rich text={MCP_AUDIT.caveat} /></p>

        {MCP_AUDIT.criteria.map((c) => (
          <div
            key={c.key}
            style={{ display: 'flex', flexDirection: 'column', gap: SP[4], paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: SP[8], flexWrap: 'wrap' }}>
              <Badge tone={VERDICT[c.verdict].tone} size="sm" dot>{VERDICT[c.verdict].label}</Badge>
              <span style={{ ...PROSE.sectionHead, color: SEM.label.normal }}>{c.label}</span>
              <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>{c.source}</span>
            </div>
            <p style={{ ...PROSE.body, margin: 0 }}><Rich text={c.finding} /></p>
            {/* 처방 — 「그래서 뭘 하나」가 없으면 판정은 잔소리로 끝납니다. */}
            <p style={{ ...PROSE.caption, margin: 0 }}>→ {c.fix}</p>
          </div>
        ))}

        {/*
          응답 크기 실측 — 판정 두 건(무게·손잡이)의 근거를 표로 다시 보여 줍니다.
            ⚠ `knobs` 는 **응답을 좁힐 인자가 몇 개인가**입니다. 0 이면 전부 아니면 전무라,
              같은 크기라도 훨씬 나쁩니다(get_xaml_tokens 는 95KB 지만 section 으로 잘라 받습니다).
        */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[4], paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
          <span style={{ ...PROSE.sectionHead, color: SEM.label.alternative }}>응답 크기 실측 — 필수 인자 없이 한 번 부를 때</span>
          {MCP_AUDIT.sizes.map((s) => (
            <div key={s.name} style={{ display: 'flex', gap: SP[10], alignItems: 'baseline', flexWrap: 'wrap' }}>
              <code style={{ ...mono, color: SEM.label.normal, flexShrink: 0 }}>{s.name}</code>
              <span style={{ ...TYPE.caption1, color: s.bytes > 20000 ? T.cautionary : SEM.label.secondary }}>{s.kb} · {s.tok}</span>
              <span style={{ ...TYPE.caption2, color: s.knobs === 0 ? T.error : SEM.label.assistive }}>
                {s.knobs === 0 ? '좁힐 인자 없음' : `좁힐 인자 ${s.knobs}개`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/*
        ⚠ 공용 `Notice` 를 쓰지 않습니다 — inline-flex + nowrap 인 **칩**이라 여러 줄 문구가 삐져나갑니다
          (업데이트 노트·SDR 편집기가 같은 이유로 인라인 상자를 씁니다).
      */}
      <div style={{ ...card, background: N.neutral5 }}>
        <span style={{ ...PROSE.sectionHead, color: SEM.label.alternative }}>이 현황판을 믿을 수 있는 이유</span>
        <p style={{ ...PROSE.body, margin: 0 }}>
          <Rich text={'도구 목록·개수·응답 메서드는 **`mcp/tools.mjs` 에서 읽습니다**(문자열을 긁지 않고 `TOOLS` 를 import 합니다). 그래서 서버에 도구를 더하면 이 화면이 **따라옵니다** — 대신 생성물이 낡으면 `npm run check:all` 이 실패합니다.'} />
        </p>
        <p style={{ ...PROSE.body, margin: 0 }}>
          <Rich text={'⚠ 사람이 정하는 것은 **후보 목록**뿐입니다(생성기 안 `CANDIDATES`). 「이게 Resource 로 나갈 만한가」는 판단이라 기계가 못 정합니다 — 그 대신 **경로가 실재하는지**는 기계가 확인합니다.'} />
        </p>
      </div>
    </div>
  );
}
