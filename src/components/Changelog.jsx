/**
 * 업데이트 노트 — Updates 탭 · library-changelog
 *
 * ⚠ **본문 단일 출처는 `src/data/changelog.js` 입니다.** 이 화면은 그 배열을 읽어 그리기만 합니다.
 *   여기에 항목을 직접 적지 마세요 — 두 곳에 있으면 반드시 어긋납니다
 *   (에이전트 스킬 화면이 SKILL.md 를 `?raw` 로 그대로 내려주는 것과 같은 이유입니다).
 *
 * ⚠ 별도 파일로 둔 이유: Library.jsx 가 11,000줄을 넘겨 `npm run metrics` 가 "단일 파일 위험"으로
 *   추적하는 중입니다. 새 문서형 화면은 AgentSkills.jsx 처럼 따로 둡니다.
 *
 * 이 페이지가 답하는 질문은 하나입니다 — **"무엇이 언제 달라졌고, 그게 어디서 보이나"**.
 *   그래서 항목마다 그 변경이 실제로 보이는 화면·컴포넌트로 가는 링크가 붙습니다.
 *   git 로그가 못 하는 것이 그 연결이고, git 이 이미 하는 것(커밋 메시지)은 여기 옮기지 않습니다.
 *
 * ── 왜 접혀 있나 (2026-09-02) ────────────────────────────────────────────────
 *   개발자가 이 페이지에 오는 목적은 읽기가 아니라 **판정**입니다 — "이번 것이 내 코드에 걸리나".
 *   그런데 전에는 카드 하나가 항목 6~8개 + 「확인한 것」 + 「남긴 것」을 전부 펼쳐 놓아
 *   한 화면에 날짜 하나가 겨우 들어갔고, 판정에 필요한 신호(성격·개수)가 본문에 섞여 있었습니다.
 *   그래서 **요약 층**과 **상세 층**을 나눴습니다.
 *     요약 = 날짜 · 제목 · 한 문장 · **성격별 개수 배지** · 남긴 것 수.  ← 판정은 여기서 끝납니다
 *     상세 = 근거 문서 · 항목별 「무엇을·왜」 · 확인한 것 · 남긴 것.     ← 「자세히 보기」로 폅니다
 *   성격별 개수를 요약에 올린 이유: `공용 신설`·`화면 변경`은 코드를 다시 봐야 하고 `문서`는 아닙니다.
 *   처방이 갈리는 축이 성격이므로, **성격이 곧 판정 신호**입니다.
 *
 * ⚠ 접으면 브라우저 Ctrl+F 가 접힌 본문을 못 찾습니다 — 그래서 「모두 펼치기」를 맨 위에 뒀습니다.
 *   접기를 도입하면서 검색을 잃는 것은 교환이 아니라 손실입니다.
 *
 * ── 위계는 **크기**로 만듭니다 (2026-09-16 · 오너 지시) ─────────────────────────
 *   상세 층을 긴 글로 바꾸면서 굵은 줄과 본문을 **둘 다 14px** 로 뒀습니다. 그러면 층이
 *   굵기 하나에만 실리고, 굵은 줄이 문단마다 오니 **글 전체가 무거워집니다** — 강조가 많으면
 *   강조가 아닙니다. 지금은 크기가 먼저 가릅니다:
 *     제목 20(medium) → 항목 머리 17(regular) → 본문 14(regular) → 머리표 11(regular)
 *   ★ **항목 머리와 본문은 굵기가 같습니다**(둘 다 400). 갈리는 것은 크기 3px 과 글자색뿐이고,
 *     그걸로 충분합니다 — 굵기를 쓰지 않았으니 위계가 몇 단이든 **글의 무게는 그대로**입니다.
 *     이 페이지에서 700·800 을 쓰는 곳은 이제 하나도 없습니다.
 *   ⚠ **굵기를 올려 층을 만들지 마세요.** 이 레포의 오너 원칙이 「위계는 텍스트 크기로」이고
 *     같은 이유로 AI 판정 배지도 면적 대신 세 축으로 위계를 만듭니다. 크기가 모자라면
 *     타이포 축에서 **한 칸 위를 고르세요** — 700·800 은 그 위가 없을 때 쓰는 것입니다.
 *   ⚠ 본문 안의 `**강조**` 도 medium(500)입니다. 색이 이미 한 번 올려 주므로(secondary → strong)
 *     굵기까지 올리면 문단 안에 검은 덩어리가 생겨 **본문이 아니라 목록처럼** 읽힙니다.
 */
import { useState, Fragment } from 'react';
import { T, W, TYPE, SP, SPACE, SEM, N, ACCENT, R, PROSE, PROSE_EMPHASIS } from '../data/tokens';
import { Badge } from '../ds/Badge.jsx';
import { Button } from '../ds/Button.jsx';
import { Icon } from './icons';
import { CHANGELOG, CHANGELOG_EARLIER, CHANGELOG_KIND, CHANGELOG_PENDING, PENDING_GROUP } from '../data/changelog.js';

// 성격 색 — 데이터는 토큰 **이름**만 들고 있고 값 해석은 여기서 합니다.
//   데이터에 hex 를 적으면 팔레트를 바꿔도 기록만 옛 색으로 남습니다.
const TONE = {
  // 따뜻한 두 단 — 우리 팔레트에 실제로 구분되는 주황은 이 둘뿐입니다(데이터 머리말의 실측 참고).
  accentRedOrange: ACCENT.accentRedOrange,
  accentOrange: ACCENT.accentOrange,
  neutral: SEM.label.secondary,
  // ↓ 아래 셋은 **이 페이지에서 더 안 씁니다**(주황 계열로 모았습니다). 데이터에 옛 tone 이름이
  //   남아 있어도 화면이 죽지 않게 남겨 둡니다 — 없는 키를 읽으면 색이 undefined 가 되고,
  //   그러면 배지가 조용히 투명해집니다(없는 토큰이 스프레드로 사라지던 것과 같은 실패).
  accentViolet: ACCENT.accentViolet,
  accentCyan: ACCENT.accentCyan,
  primary: T.primary,
  positive: T.positive,
  cautionary: T.cautionary,
};

/**
 * 날짜를 「2026. 9. 2 (화)」처럼 읽히게 — 목록을 훑을 때 ISO 문자열은 눈에 안 들어옵니다.
 * ⚠ ISO 원문(e.date)은 표시에서 빼고 **key·펼침 상태**에만 쓰세요 — 표시 문자열로 상태를 관리하면
 *   포맷을 바꿀 때 펼침이 통째로 풀립니다.
 * ⚠ 요일을 남긴 이유: 작업 기록이라 "금요일에 뭘 했나"로 되짚는 일이 실제로 있습니다.
 *   괄호 3자라 자리를 거의 안 먹고, 날짜와 같은 단이라 따로 읽히지 않습니다.
 */
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
function readableDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  // ⚠ UTC 로 만들고 UTC 로 읽습니다 — 로컬 타임존으로 만들면 자정 근처에서 하루가 밀립니다.
  const dt = new Date(Date.UTC(y, m - 1, d));
  return { full: `${y}. ${m}. ${d} (${DOW[dt.getUTCDay()]})` };
}

/**
 * 성격별 개수 — 요약 층의 판정 신호입니다.
 * ⚠ 개수 순으로 정렬하지 않습니다. 정렬하면 같은 성격이 카드마다 다른 자리에 와서
 *   「공용이 늘었나」를 눈으로 훑을 수 없게 됩니다. 선언 순서(canon→screen→change→check→docs)를 고정합니다.
 */
function kindCounts(items) {
  const n = new Map();
  for (const it of items) {
    const key = CHANGELOG_KIND[it.kind] ? it.kind : 'docs';
    n.set(key, (n.get(key) || 0) + 1);
  }
  return Object.keys(CHANGELOG_KIND)
    .filter((k) => n.has(k))
    .map((k) => ({ k: CHANGELOG_KIND[k], n: n.get(k) }));
}

/**
 * 데이터의 강조 표기를 글자로 그리기 — `**굵게**` 와 백틱 `코드` 둘만 봅니다.
 *
 * ⚠ **이 페이지는 그 표기를 해석한 적이 없었습니다.** 데이터는 처음부터 `**` 로 강조를 적어 왔는데
 *   (기록 382곳 · 코드 표기 144곳) 화면이 문자열을 그대로 내보내서, 업데이트 노트 전체에
 *   **별표가 글자로 보였습니다.** 레포 규칙이 「데이터 문자열에 마크다운을 쓰지 말라」면서
 *   changelog.js 만 예외로 둔 것은 **여기서 해석한다는 전제**였는데, 그 해석이 없었습니다.
 *
 * ⚠ 마크다운 라이브러리를 들이지 않습니다. 필요한 것은 두 표기뿐이고, 라이브러리는
 *   링크·이미지·HTML 까지 해석해 **데이터에 적은 것이 화면에서 무엇이 될지** 예측할 수 없게 만듭니다.
 *   기록은 사람이 읽는 문장이지 문서 포맷이 아닙니다.
 * ⚠ `dangerouslySetInnerHTML` 을 쓰지 마세요 — 기록 문자열에 꺾쇠가 들어가면 그대로 태그가 됩니다.
 *   아래는 쪼개서 React 원소로 만들므로 그럴 일이 없습니다.
 * ⚠ 표기가 **짝이 안 맞으면 손대지 않고 그대로 둡니다**(별표가 보입니다). 삼키면 기록이 조용히
 *   사라지고, 보이면 사람이 고칩니다 — 이 페이지에서 틀린 쪽은 언제나 글이지 화면이 아닙니다.
 * ⚠ 둘을 겹쳐 쓰지 마세요(`**\`x\`**`). 굵게를 먼저 가르므로 동작은 하지만, 데이터에 그렇게 적힌
 *   자리가 없고 규칙을 늘리면 다음 사람이 더 복잡한 것도 될 거라고 기대합니다.
 */
// ⚠ MCP 현황 화면도 이걸 씁니다 — 다시 짜면 `check:pattern` 이 중복 정의로 잡습니다(그것이 맞습니다).
export function Rich({ text }) {
  if (typeof text !== 'string') return text ?? null;
  const code = (chunk, key) => {
    const parts = chunk.split('`');
    // 짝이 안 맞으면(홀수 개) 원문 그대로 — 위 ⚠ 참고.
    if (parts.length % 2 === 0) return <Fragment key={key}>{chunk}</Fragment>;
    return (
      <Fragment key={key}>
        {parts.map((s, i) => (i % 2 === 1
          ? <code key={i} style={{ fontFamily: 'Consolas, monospace', fontSize: '0.92em', color: SEM.label.alternative }}>{s}</code>
          : <Fragment key={i}>{s}</Fragment>))}
      </Fragment>
    );
  };
  const bold = text.split('**');
  // 여는 표기만 있고 닫는 것이 없으면 굵게를 아예 적용하지 않습니다(조각 수가 짝수일 때).
  if (bold.length % 2 === 0) return code(text, 0);
  return (
    <>
      {bold.map((chunk, i) => (i % 2 === 1
        ? <b key={i} style={PROSE_EMPHASIS}>{code(chunk, i)}</b>
        : code(chunk, i)))}
    </>
  );
}

function RefLinks({ refs, onNavigate }) {
  if (!refs || refs.length === 0) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[6], marginTop: SP[8] }}>
      {refs.map((r) => (
        <Badge key={r.id} variant="outline" size="sm" onClick={onNavigate ? () => onNavigate(r.id) : undefined}>
          {r.label} ›
        </Badge>
      ))}
    </div>
  );
}

export default function ChangelogScreen({ onNavigate }) {
  // 접힌 상태가 기본입니다 — 판정은 요약에서 끝나야 하고, 상세는 필요한 사람만 폅니다.
  const [open, setOpen] = useState(() => new Set());
  const allOpen = CHANGELOG.length > 0 && CHANGELOG.every((e) => open.has(e.date));
  const toggle = (date) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(date)) next.delete(date); else next.add(date);
    return next;
  });
  const toggleAll = () => setOpen(allOpen ? new Set() : new Set(CHANGELOG.map((e) => e.date)));

  const card = {
    background: SEM.background.panel, border: `1px solid ${SEM.line.border}`,
    borderRadius: R[10], padding: SPACE.block, display: 'flex', flexDirection: 'column', gap: SPACE.item,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.section, maxWidth: '980px' }}>
      {/* ⚠ 제목·설명을 여기서 다시 적지 않습니다 — Library 가 이 화면 위에 제목과 설명을 이미 그립니다.
          같은 문장이 두 번 읽히면 어느 쪽이 공용인지 알 수 없게 됩니다. */}

      {/* ── 판단 대기 ──────────────────────────────────────────────────────
          **기록보다 위입니다.** 아래는 「무엇이 언제 달라졌나」이고 이건 「아직 정해지지 않았다」인데,
            정해지지 않은 것 위에 코드를 올리면 뒤집힐 때 같이 뒤집힙니다 — 그게 더 급한 소식입니다.
          ⚠ **접지 않습니다.** 아래 카드들은 접는 것이 기본인데(판정은 요약에서 끝납니다)
            이 절은 그 자체가 요약이고, 접으면 Ctrl+F 에도 안 걸려 있으나 마나가 됩니다.
          ⚠ 비면 절을 통째로 그리지 않습니다 — 「판단 대기 0건」이라는 빈 상자는
            **다 정해졌다**가 아니라 **아무도 안 적었다**로도 읽힙니다. */}
      {CHANGELOG_PENDING.length > 0 && (
        <div style={{ ...card, borderColor: hexA(T.cautionary, 0.35), maxWidth: '720px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
            <h2 style={{ ...TYPE.label2, color: SEM.label.secondary, margin: 0 }}>판단 대기</h2>
            <span style={PROSE.title}>
              오너가 정해야 움직이는 것 {CHANGELOG_PENDING.length}건
            </span>
            <p style={{ ...PROSE.caption, fontStyle: 'italic', margin: 0 }}>
              날짜가 없는 유일한 목록입니다 — 정해지면 여기서 빠지고 그날 기록으로 내려갑니다.
            </p>
          </div>

          {Object.values(PENDING_GROUP).map((g) => {
            const list = CHANGELOG_PENDING.filter((x) => x.group === g.key);
            if (list.length === 0) return null;
            return (
              <section key={g.key} style={{ display: 'flex', flexDirection: 'column', gap: SPACE.item, paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
                {/* 묶음 머리 — **처방이 다른 것을 섞지 않습니다.** 답만 주면 끝나는 것과
                    우리가 답할 수 없는 것이 한 덩어리면 「왜 안 정해지나」가 통째로 흐려집니다. */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
                  <h3 style={{ ...PROSE.sectionHead, color: TONE[g.tone], margin: 0 }}>
                    {g.label} {list.length}
                  </h3>
                  <p style={{ ...PROSE.body, margin: 0 }}><Rich text={g.desc} /></p>
                </div>

                {list.map((x) => (
                  <div key={x.id} style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
                    <p style={{ ...PROSE.lead, margin: 0 }}><Rich text={x.title} /></p>
                    {/* 지금 / 정하면 — **사실과 약속을 갈라 적습니다.**
                        「정하면」을 비우면 답을 받고도 무엇을 할지 다시 의논하게 됩니다. */}
                    <p style={{ ...PROSE.body, margin: 0 }}>
                      <b style={{ color: SEM.label.alternative, fontWeight: W.regular }}>지금 </b><Rich text={x.now} />
                    </p>
                    <p style={{ ...PROSE.body, margin: 0 }}>
                      <b style={{ color: SEM.label.alternative, fontWeight: W.regular }}>정하면 </b><Rich text={x.then} />
                    </p>
                    <RefLinks refs={x.refs} onNavigate={onNavigate} />
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}

      {/* 범례 + 전체 펼치기 — 한 줄에 둡니다. 범례는 요약 층의 배지를 읽는 열쇠라 요약 바로 위가 제자리입니다. */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[8], alignItems: 'center' }}>
        {Object.values(CHANGELOG_KIND).map((k) => (
          <span key={k.key} style={{ display: 'inline-flex' }} title={k.desc}>
            <Badge tone={TONE[k.tone]} dot>{k.label}</Badge>
          </span>
        ))}
        <span style={{ flex: 1, minWidth: SP[16] }} />
        <Button
          variant="outline" size="xs" onClick={toggleAll} ariaExpanded={allOpen}
          title="접힌 본문은 브라우저 검색(Ctrl+F)에 걸리지 않습니다 — 전체에서 찾으려면 펼치세요."
        >
          {allOpen ? '모두 접기' : '모두 펼치기'}
        </Button>
      </div>

      {CHANGELOG.map((e) => {
        const d = readableDate(e.date);
        const isOpen = open.has(e.date);
        const counts = kindCounts(e.items);
        return (
          <div key={e.date} style={card}>
            {/* 머리 3단 위계 — 날짜 / 제목 / 요약.
                ⚠ 세 줄의 **크기와 색이 모두 달라야** 층이 섭니다. 전에는 셋 다 label1(14px)이라
                  굵기로만 갈렸고, 게다가 날짜가 primaryStrong 이라 **제목보다 먼저 눈에 띄었습니다**
                  — 날짜는 훑는 축이지 강조 대상이 아닙니다.
                  날짜 label2(13)·보조색 → 제목 headline1(18)·굵게·강조색 → 요약 label1(14)·보조색.
                ⚠ 크기로 먼저 가르세요. 굵기만으로는 카드가 여러 장 쌓일 때 층이 안 보입니다(이 페이지가 그랬습니다).
                ⚠ **h2 는 날짜에 그대로 둡니다** — 우측 목차(Toc)가 `.ds-main` 의 h2 텍스트를 읽고(Toc.jsx:27),
                  훑는 축이 날짜이므로 목차에 서는 것도 날짜여야 합니다(제목은 목차에 담기엔 깁니다).
                  그래서 **시각적으로 가장 큰 줄(제목)과 문서 구조상의 제목(h2)이 일부러 다릅니다.**
                  제목을 h2 로 올리지 마세요 — 목차가 긴 문장으로 뒤덮입니다. */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
              <h2 style={{ ...TYPE.label2, color: SEM.label.secondary, fontVariantNumeric: 'tabular-nums', margin: 0 }}>
                {d.full}
              </h2>
              <span style={PROSE.title}><Rich text={e.title} /></span>
              <p style={{ ...TYPE.label1, color: SEM.label.secondary, margin: 0 }}><Rich text={e.summary} /></p>
            </div>

            {/* 판정 줄 — 요약 층은 여기서 끝납니다. 성격별 개수가 "내 코드에 걸리나"에 답합니다. */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP[6], alignItems: 'center' }}>
              {counts.map(({ k, n }) => (
                <span key={k.key} style={{ display: 'inline-flex' }} title={k.desc}>
                  <Badge tone={TONE[k.tone]} size="sm" dot>{k.label} {n}</Badge>
                </span>
              ))}
              {e.caveats?.length ? (
                <span
                  style={{ ...TYPE.caption1, color: T.cautionary, display: 'inline-flex', alignItems: 'center', gap: SP[4] }}
                  title="확인하지 못한 채 남긴 것입니다. 이 날짜의 변경을 신뢰하기 전에 자세히 보기에서 읽으세요."
                >
                  <Icon name="warning" size={12} color={T.cautionary} />
                  남긴 것 {e.caveats.length}
                </span>
              ) : null}
              <span style={{ flex: 1, minWidth: SP[16] }} />
              <Button
                variant="ghost" size="xs" onClick={() => toggle(e.date)} ariaExpanded={isOpen}
                ariaLabel={`${e.date} ${e.title} — ${isOpen ? '자세히 접기' : '자세히 보기'}`}
              >
                {isOpen ? '접기' : '자세히 보기'}
                <Icon
                  name="arrow_drop_down" size={12}
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 120ms ease' }}
                />
              </Button>
            </div>

            {/* ── 상세 층 ─────────────────────────────────────────────────────
                **긴 글 형식입니다**(오너 지시 2026-09-16). 전에는 성격 배지 76px 열 + 본문의 표였는데,
                  자세히 보기를 누르는 사람은 **판정을 끝내고 이유를 읽으러** 온 것이라 표가 아니라 글이 맞습니다.
                  표는 훑는 도구이고 훑기는 이미 위의 요약 층이 합니다 — 같은 일을 두 번 하고 있었습니다.
                ⚠ 폭을 **720px 로 잡습니다.** 카드가 980 이라 그대로 두면 한 줄이 너무 길어 눈이 다음 줄
                  첫 글자를 놓칩니다(긴 글에서만 생기는 문제라 요약 층에는 이 제한이 없습니다).
                ⚠ 본문은 `label1Reading` 입니다 — 줄높이를 손으로 1.7·1.8 로 적던 자리입니다.
                  축에 **읽기용 칸이 이미 있습니다**(14/22). 숫자를 적으면 축 밖으로 나갑니다. */}
            {isOpen ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.section, maxWidth: '720px', paddingTop: SP[8] }}>
                {/* 부제 — 제목 아래 이탤릭 한 줄. 본문이 아니라 **출처**라 톤을 가장 낮춥니다. */}
                {e.source && (
                  <p style={{ ...PROSE.caption, fontStyle: 'italic', margin: 0 }}>
                    근거 문서 — {e.source}
                  </p>
                )}

                {/* 항목 — 성격(작은 머리표) · 무엇(굵은 줄) · 왜(문단).
                    ⚠ 성격을 배지에서 **머리표**로 내렸습니다. 배지는 요약 층에서 개수로 이미 말했고,
                      여기서 또 상자를 두르면 글 흐름이 매 항목 끊깁니다. 색은 그대로라 신호는 남습니다. */}
                {e.items.map((it, i) => {
                  const k = CHANGELOG_KIND[it.kind] || CHANGELOG_KIND.docs;
                  return (
                    <section key={i} style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
                      <span style={{ ...PROSE.kicker, color: TONE[k.tone] }} title={k.desc}>
                        {k.label}
                      </span>
                      <p style={{ ...PROSE.lead, margin: 0 }}><Rich text={it.text} /></p>
                      {it.why && (
                        <p style={{ ...PROSE.body, margin: 0 }}><Rich text={it.why} /></p>
                      )}
                      <RefLinks refs={it.refs} onNavigate={onNavigate} />
                    </section>
                  );
                })}

                {/* 확인한 것 · 남긴 것 — **한 열로 이어 씁니다.**
                    전에는 좌우 두 열이었는데, 긴 글에서 두 열은 어느 쪽을 먼저 읽을지 매번 정하게 합니다.
                    ⚠ 성격이 반대인 두 절이라 **제목 색으로 가릅니다**(초록/주황). 순서도 뜻입니다 —
                      확인한 것을 먼저 읽고 남긴 것으로 끝나야 "무엇을 아직 모르나"가 마지막에 남습니다.
                    ⚠ 「남긴 것」이 비면 절을 그리지 않습니다. 빈 절을 두면 안 본 것과 없는 것이 같아 보입니다. */}
                {e.verified?.length ? (
                  <section style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText, paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
                    <h3 style={{ ...PROSE.sectionHead, color: T.positive, margin: 0 }}>확인한 것</h3>
                    {e.verified.map((v, i) => (
                      <p key={i} style={{ ...PROSE.body, margin: 0 }}><Rich text={v} /></p>
                    ))}
                  </section>
                ) : null}
                {e.caveats?.length ? (
                  <section style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText, paddingTop: SP[12], borderTop: `1px solid ${SEM.line.divider}` }}>
                    <h3 style={{ ...PROSE.sectionHead, color: T.cautionary, margin: 0 }}>남긴 것 · 확인하지 못한 것</h3>
                    {e.caveats.map((c, i) => (
                      <p key={i} style={{ ...PROSE.body, margin: 0 }}><Rich text={c} /></p>
                    ))}
                  </section>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}

      {/* 이전 — 밀도가 다른 것을 위 목록에 섞지 않습니다(섞으면 앞의 것이 부실해 보입니다). */}
      <div style={{ ...card, background: N.neutral5 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <h2 style={{ ...PROSE.sectionHead, color: SEM.label.alternative, margin: 0 }}>이전</h2>
          <span style={{ ...TYPE.caption1, color: SEM.label.secondary }}>
            이 기록은 <b style={{ color: SEM.label.alternative }}>2026-08-31 부터</b>입니다. 그 이전은 git 이력에 있고, 작업 시점을 확인할 수 없는 것에
            날짜를 소급해 붙이지 않았습니다 — 아래는 <b style={{ color: SEM.label.alternative }}>커밋 날짜가 확인되는 것만</b> 실물 링크와 함께 남긴 것입니다.
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8], marginTop: SP[4] }}>
          {CHANGELOG_EARLIER.map((e, i) => (
            <div key={i} style={{ display: 'flex', gap: SPACE.gutter, alignItems: 'baseline', flexWrap: 'wrap', paddingTop: SP[8], borderTop: `1px solid ${SEM.line.divider}` }}>
              <span style={{ ...TYPE.caption1, color: SEM.label.secondary, fontVariantNumeric: 'tabular-nums', width: '112px', flexShrink: 0 }}>{readableDate(e.date).full}</span>
              <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                <span style={{ ...TYPE.caption1, color: SEM.label.alternative }}><Rich text={e.text} /></span>
                <RefLinks refs={e.refs} onNavigate={onNavigate} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
