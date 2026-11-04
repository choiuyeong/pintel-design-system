/**
 * 에이전트 스킬 — 내려받기 목록 (AI Agent 탭 · library-agent-skills)
 *
 * 스킬이란: AI 에이전트가 이 디자인 시스템을 쓸 때 **먼저 로드하는 가이드**입니다.
 *   토큰 값이나 컴포넌트 목록을 스킬에 옮겨 적지 않습니다 — 복사본은 원본보다 먼저 낡습니다.
 *   스킬은 "어디서 찾을지(MCP·문서 인덱스)" 와 "무엇을 지킬지(축·검사)" 만 담습니다.
 *   당근 Seed 의 `seed-design` 스킬이 같은 원칙을 씁니다(문서 라우팅 + 진단 절차만 둠).
 *
 * ⚠ 본문 단일 출처는 `.claude/skills/<name>/SKILL.md` 이고 이 화면은 `?raw` 로 **그 파일을 그대로** 내려줍니다.
 *   화면에 스킬 문구를 다시 적지 마세요 — 두 곳에 있으면 반드시 어긋납니다
 *   (이 레포에서 Spacing 표·Elevation 표가 그렇게 낡았습니다).
 *
 * ⚠ 별도 파일로 둔 이유: Library.jsx 가 11,000줄을 넘겨 `npm run metrics` 가 "단일 파일 위험" 으로
 *   추적하는 중입니다. 새 문서형 화면은 여기처럼 따로 둡니다.
 */
import { T, W, TYPE, SP, SPACE, SEM, ACCENT, R, LAYOUT } from '../data/tokens';
import { Button } from '../ds/Button.jsx';
import { Badge } from '../ds/Badge.jsx';
import { Notice } from '../ds/Notice.jsx';
import skillPintelDesignRaw from '../../.claude/skills/pintel-design/SKILL.md?raw';
import skillPintelShadcnRaw from '../../.claude/skills/pintel-shadcn/SKILL.md?raw';

const SKILLS = [
  {
    slot: 'Skill_1',
    name: 'pintel-design',
    title: 'PINTEL 디자인 시스템 통합 가이드',
    raw: skillPintelDesignRaw,
    desc: '공용 컴포넌트·토큰·화면 예시를 MCP에서 찾고, 기획 용어를 사전으로 맞추고, 지켜야 하는 축 10종과 검사를 안내합니다.',
    origin: '당근 Seed 의 seed-design 스킬 구조를 우리 시스템에 맞게 고친 것',
    covers: [
      '요청 분류 → MCP 도구 선택(lookup_term · plan_screen · get_component · get_design_tokens · where_used)',
      '축 10종과 각 축의 검사 — 색·타이포·간격·모서리·클릭높이·상태·레이어·그림자·아이콘·모션',
      '자주 어기는 조립 규칙(확인/취소 위치 · 역할별 크기 · Breadcrumb · 표 flex:1 금지 · 클릭영역 24)',
      '진단 명령과 “기준선을 올려 통과시키지 말 것” 규칙',
      '판단은 사람이 한다 — 배포 승인 · 근사 치환 금지 · 없는 것은 없다고 보고',
    ],
  },
  {
    slot: 'Skill_2',
    name: 'pintel-shadcn',
    title: 'shadcn/ui → PINTEL 매핑 가이드',
    raw: skillPintelShadcnRaw,
    desc: 'shadcn 구조를 우리 토큰으로 옮길 때의 매핑표와, 옮기면 안 되는 것을 구분합니다.',
    origin: 'shadcn/ui 스킬을 우리 시스템에 맞게 고친 것 — 우리는 Tailwind·Radix 를 쓰지 않습니다',
    covers: [
      '원본을 어디서 읽나 — 레지스트리 JSON(문서 페이지 본문에는 클래스가 실려 있지 않습니다)',
      'Tailwind 클래스 → 우리 토큰 매핑표(bg-* · text-* · rounded-* · shadow-* · z-* · duration-*)',
      '1:1 이 아닌 것 — 그림자 3단(다크 실측) · 모서리 축 · 상태색 -weak 변형 부재',
      '모션은 shadcn 값을 쓰지 않음 — 축의 공용은 Seed(enter/exit 비대칭)',
      '옮기지 않는 것 — data-state 문법 · cn() · 미사용 유틸 · CSS 변수 이름',
    ],
  },
];

const DownloadIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 1v7M3.5 5.5L6 8l2.5-2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1.5 10h9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const INSTALL = [
  '# 받은 파일을 이렇게 둡니다',
  '.claude/skills/pintel-design/SKILL.md',
  '.claude/skills/pintel-shadcn/SKILL.md',
  '',
  '# Claude Code 에서 슬래시로 호출',
  '/pintel-design',
  '/pintel-shadcn',
].join('\n');

export default function AgentSkillsScreen() {
  // 내려받기 — Blob 으로 만들어 a[download] 로 넘깁니다(서버에 파일을 따로 두지 않습니다).
  const dl = (fileName, text) => {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  // 두 벌을 한 번에 — 파일명이 같으면(SKILL.md) 브라우저가 덮어쓰므로 이름에 스킬명을 넣습니다.
  const dlAll = () => SKILLS.forEach((sk, i) => setTimeout(() => dl(`${sk.name}.SKILL.md`, sk.raw), i * 250));

  const kb = (t) => `${Math.round((new Blob([t]).size / 1024) * 10) / 10} KB`;
  const lines = (t) => String(t).split('\n').length;

  const card = {
    display: 'flex', flexDirection: 'column', gap: SPACE.block,
    padding: SP[24], borderRadius: R[12], boxSizing: 'border-box',
    background: SEM.background.elevatedAlternative,
    border: `1px solid ${SEM.line.border}`,
  };

  return (
    <div style={{
      ...LAYOUT.frame, background: SEM.background.normalNormal, fontFamily: T.font,
      boxSizing: 'border-box', padding: `${SP[48]} ${SP[64]}`, overflow: 'auto',
    }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: SP[32] }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText }}>
          <span style={{ ...TYPE.display3, fontWeight: W.bold, color: SEM.label.strong }}>에이전트 스킬</span>
          <span style={{ ...TYPE.body2Reading, color: SEM.label.secondary }}>
            AI 에이전트가 이 디자인 시스템을 쓸 때 먼저 로드하는 가이드입니다. 받은 파일을 프로젝트의{' '}
            <code style={{ color: ACCENT.accentLightBlue }}>.claude/skills/&lt;이름&gt;/SKILL.md</code> 에 두면
            Claude Code 가 자동으로 인식합니다.
          </span>
        </div>

        <Notice severity="caution">
          스킬에는 토큰 값이나 컴포넌트 목록을 <strong>옮겨 적지 않습니다</strong> — 복사본은 원본보다 먼저 낡습니다.
          스킬이 담는 것은 “어디서 찾을지(MCP·문서 인덱스)” 와 “무엇을 지킬지(축·검사)” 뿐입니다.
        </Notice>

        <div style={{ display: 'flex', alignItems: 'center', gap: SPACE.item }}>
          <span style={{ ...TYPE.caption1, color: SEM.label.assistive }}>스킬 {SKILLS.length}종</span>
          <Button variant="secondary" size="xs" onClick={dlAll} title="두 스킬을 순서대로 모두 내려받습니다">
            <DownloadIcon />전체 내려받기
          </Button>
        </div>

        {SKILLS.map((sk) => (
          <div key={sk.name} style={card}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: SP[16], flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.betweenText, minWidth: '320px', flex: 1 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: SPACE.item }}>
                  <Badge variant="outline">{sk.slot}</Badge>
                  <span style={{ ...TYPE.heading2, fontWeight: W.bold, color: SEM.label.strong }}>{sk.title}</span>
                </span>
                <code style={{ ...TYPE.label2, color: ACCENT.accentLightBlue }}>{sk.name}</code>
                <span style={{ ...TYPE.label1Reading, color: SEM.label.alternative }}>{sk.desc}</span>
                <span style={{ ...TYPE.caption1, color: SEM.label.faint }}>출처 — {sk.origin}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: SPACE.item }}>
                <Button variant="default" size="sm" onClick={() => dl(`${sk.name}.SKILL.md`, sk.raw)} title={`${sk.name} 의 SKILL.md 를 내려받습니다`}>
                  <DownloadIcon />SKILL.md 내려받기
                </Button>
                <span style={{ ...TYPE.caption2, color: SEM.label.faint, fontVariantNumeric: 'tabular-nums' }}>
                  {kb(sk.raw)} · {lines(sk.raw)}줄
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: SPACE.item, paddingTop: SP[16], borderTop: `1px solid ${SEM.line.divider}` }}>
              <span style={{ ...TYPE.caption1, fontWeight: W.bold, color: SEM.label.assistive }}>담긴 것</span>
              {sk.covers.map((c) => (
                <span key={c} style={{ display: 'flex', gap: SPACE.item, ...TYPE.caption1, color: SEM.label.alternative }}>
                  <span style={{ color: T.primaryStrong, flexShrink: 0 }}>·</span>
                  <span>{c}</span>
                </span>
              ))}
            </div>
          </div>
        ))}

        <div style={{ ...card, gap: SPACE.item }}>
          <span style={{ ...TYPE.caption1, fontWeight: W.bold, color: SEM.label.assistive }}>설치</span>
          <pre style={{
            ...TYPE.label2, color: SEM.label.normal, margin: 0,
            background: SEM.background.normalAlternative, padding: SP[16], borderRadius: R[8], overflowX: 'auto',
          }}>{INSTALL}</pre>
          <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>
            두 스킬은 이 레포의 `.claude/skills/` 에 이미 들어 있습니다 — 이 페이지는 <strong>다른 프로젝트로 옮길 때</strong> 쓰는 창구입니다.
          </span>
        </div>
      </div>
    </div>
  );
}
