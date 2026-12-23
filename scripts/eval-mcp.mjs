/**
 * MCP 평가셋 — **도구가 도는가**가 아니라 **부르는 쪽이 원하는 데 닿는가**를 봅니다.
 *
 *   실행:  npm run eval:mcp            (표 + 요약)
 *          npm run eval:mcp -- --json  (기계용)
 *          npm run eval:mcp -- --update-baseline
 *
 * ■ 왜 필요한가 — 우리에겐 `--selftest`(도구가 죽지 않나)와 `verify:deploy`(배포된 게 응답하나)가
 *   있었지만, **"이 요청이 왔을 때 공용에 닿는가"** 는 아무도 안 봤습니다. 그런데 그게 이 서버의 일입니다.
 *   설명 한 줄·별칭 하나·스키마 기본값을 바꾸면 그 능력이 조용히 나빠지는데, 지금까지는
 *   나빠진 걸 알 방법이 없었습니다(좋아진 것도 마찬가지입니다).
 *
 * ■ 무엇을 재나 — 모델을 부르지 않습니다. **도구 선택을 좌우하는 데이터**(별칭·기획 용어 사전·
 *   플랜 매칭·검색 색인·응답 예산)를 직접 찔러 봅니다. 그래서 오프라인·결정적이고, check:all 에 들어갑니다.
 *   ⚠ 모델이 실제로 그 도구를 고르는지까지는 **못 봅니다** — 그건 이 평가셋의 한계이고,
 *     여기서 통과한다고 프롬프트가 옳다는 뜻은 아닙니다.
 *
 * ■ 실패를 다루는 법 — 기준선(scripts/eval-mcp.baseline.json)에 통과 목록과 **알려진 미달**이 있습니다.
 *   ① 통과하던 것이 깨지면 실패(회귀).
 *   ② 알려진 미달이 아닌 새 실패도 실패 — 기대를 낮추려면 baseline 에 이유를 적어 명시하세요.
 *   ③ 알려진 미달이 고쳐지면 **알려 주고 통과시킵니다**(--update-baseline 으로 확정).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TOOLS, callTool, handleRpc, DEFAULT_PROTOCOL, searchKnowledge, SERVER_INSTRUCTIONS, readResource } from '../mcp/tools.mjs';
import { spawnSync } from 'node:child_process';
import { USAGE_BY_TOKEN, USAGE_BY_SCREEN } from '../src/data/usage-index.js';
import { readFeedback, latestByQuery, FEEDBACK_FILE } from './rag-feedback-store.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(root, 'scripts/eval-mcp.baseline.json');
const asJson = process.argv.includes('--json');
const update = process.argv.includes('--update-baseline');

/** 도구 한 번 호출 — 본문은 JSON 문자열이라 여기서 풉니다(평문이면 그대로). */
const call = (name, args = {}) => {
  const r = callTool(name, args);
  const text = r.content?.[0]?.text ?? '';
  let data = null;
  try { data = JSON.parse(text); } catch { data = null; }
  return { isError: Boolean(r.isError), text, data, bytes: JSON.stringify(r).length };
};
const ids = (list) => (list || []).map((x) => (typeof x === 'string' ? x : x.id));

/** 한 번 부르면 얼마나 들어오나 — 20KB(≈5k토큰)를 넘으면 목록 한 번에 컨텍스트가 크게 깎입니다. */
const BUDGET = 20000;

/**
 * 평가 항목 — `ask` 는 **사람이 실제로 던지는 말**이고, `why` 는 이게 왜 중요한지입니다.
 *   run() 은 { ok, note } 를 돌려줍니다. 기대는 전부 **지금 데이터에서 확인한 것**이며 추측이 아닙니다.
 */
const CASES = [
  // ── 기획 용어 → 공용 (lookup_term)
  {
    key: 'term-dragnet',
    ask: '"투망 관제 화면 만들어줘"',
    why: '기획서 말투 그대로 던져도 공용 화면에 닿아야 합니다(문장째 매칭).',
    run: () => {
      const { data } = call('lookup_term', { term: '투망 관제 화면 만들어줘' });
      const maps = data?.matches?.[0]?.maps || [];
      return { ok: maps.includes('library-dragnet'), note: maps.join(', ') || '매칭 없음' };
    },
  },
  {
    key: 'term-away',
    ask: '"자리 비움"',
    why: '사전에 있는 용어는 한 번에 화면으로 가야 합니다 — 추측 설계의 출발점이 여기입니다.',
    run: () => {
      const { data } = call('lookup_term', { term: '자리 비움' });
      const maps = data?.matches?.[0]?.maps || [];
      return { ok: maps.includes('library-selective-away'), note: maps.join(', ') || '매칭 없음' };
    },
  },
  {
    key: 'term-nvr',
    ask: '"NVR 화면 만들어줘" · 별칭 "녹화기"',
    why: '오너 지시로 기획 문서 없이 등록한 용어(2026-11-04) — 문장째 · 별칭 둘 다 library-nvr 에 닿아야 합니다.',
    run: () => {
      const a = call('lookup_term', { term: 'NVR 화면 만들어줘' }).data?.matches?.[0]?.maps || [];
      const b = call('lookup_term', { term: '녹화기' }).data?.matches?.[0]?.maps || [];
      return { ok: a.includes('library-nvr') && b.includes('library-nvr'), note: `문장 ${a.join(', ') || '없음'} · 별칭 ${b.join(', ') || '없음'}` };
    },
  },
  {
    key: 'term-no-screen',
    ask: '"다중 모니터 관제"',
    why: '공용이 **없다**는 사실이 그대로 전해져야 합니다. 여기서 비슷한 화면을 주면 대체 설계가 시작됩니다.',
    run: () => {
      const { data } = call('lookup_term', { term: '다중 모니터 관제' });
      const hit = data?.matches?.[0];
      const ok = Boolean(hit) && (hit.maps || []).length === 0 && Boolean(hit.note);
      return { ok, note: hit ? `maps ${(hit.maps || []).length}건 · note ${hit.note ? '있음' : '없음'}` : '매칭 없음' };
    },
  },
  {
    key: 'term-no-screen-twin',
    ask: '"디지털 트윈 지도 관제 화면 만들어줘"',
    why: '기획도 공용도 없는 말 — 사전에 넣기 전에는 plan_screen 이 planTerms 없이 library-gis-web 을 출발점으로 줬습니다(2026-10-22 실측). 「없다」는 말이 같이 나가야 합니다.',
    run: () => {
      const { data } = call('plan_screen', { intent: '디지털 트윈 지도 관제 화면 만들어줘' });
      const t = (data?.planTerms || []).find((x) => x.term === '디지털 트윈');
      const ok = Boolean(t) && (t.maps || []).length === 0 && Boolean(t.note);
      return { ok, note: t ? `planTerms 「${t.term}」 · maps ${(t.maps || []).length}건` : '용어 없음' };
    },
  },
  {
    key: 'term-unknown-guides',
    ask: '사전에 없는 말("초광속엔진")',
    why: '모르면 모른다고 하고 **다음에 뭘 부를지**를 알려 줘야 합니다(뜻을 지어내면 화면이 틀립니다).',
    run: () => {
      const { data } = call('lookup_term', { term: '초광속엔진' });
      const hint = data?.hint || '';
      return { ok: data?.count === 0 && /search_components|plan_screen/.test(hint), note: hint.slice(0, 60) || '안내 없음' };
    },
  },
  {
    key: 'term-word-boundary',
    ask: '"멀티모달 RAG 파이프라인 만들어줘"',
    why: '낱말 **안쪽**의 용어에 걸리면 엉뚱한 공용에서 설계가 시작됩니다 — 실제로 "멀티모달"이 "모달"(팝업 창)로 답했습니다(2026-09-30).',
    run: () => {
      const intent = '멀티모달 RAG 파이프라인 만들어줘';
      const { data } = call('lookup_term', { term: intent });
      const plan = call('plan_screen', { intent }).data;
      const bad = [...(data?.matches || []), ...(plan?.planTerms || [])].map((m) => m.term).filter((t) => t === '모달');
      return { ok: bad.length === 0, note: `lookup ${(data?.matches || []).map((m) => m.term).join(', ') || '없음'} · plan ${(plan?.planTerms || []).map((m) => m.term).join(', ') || '없음'}` };
    },
  },

  // ── 자연어 별칭 → 공용 (get_component)
  {
    key: 'alias-multi-select',
    ask: '"다중 선택" 컴포넌트 줘',
    why: 'get_component 설명이 예로 드는 별칭입니다 — 설명이 약속한 건 실제로 닿아야 합니다.',
    run: () => {
      const { data, isError } = call('get_component', { name: '다중 선택' });
      return { ok: !isError && data?.id === 'control-checkbox', note: data?.id || '못 찾음' };
    },
  },
  {
    key: 'alias-context-menu',
    ask: '"우클릭 메뉴" 줘',
    why: '관제에서 가장 자주 쓰는 말 중 하나입니다(ContextMenu 를 이 이름으로 부릅니다).',
    run: () => {
      const { data, isError } = call('get_component', { name: '우클릭 메뉴' });
      return { ok: !isError && data?.id === 'present-menu', note: data?.id || '못 찾음' };
    },
  },
  {
    key: 'error-on-unknown-name',
    ask: '없는 이름("초광속엔진")으로 컴포넌트 요청',
    why: '없는 것을 빈 문서로 돌려주면 그대로 그립니다 — 실패는 실패로 말해야 합니다.',
    run: () => {
      const { isError, text } = call('get_component', { name: '초광속엔진' });
      return { ok: isError, note: text.slice(0, 40) };
    },
  },

  // ── 역할 서술 → 출발 화면 (plan_screen)
  {
    key: 'plan-login',
    ask: '"로그인 화면"',
    why: '가장 단순한 요청조차 **기존 화면에서 출발**해야 합니다(상상해서 만들지 않기).',
    run: () => {
      const { data } = call('plan_screen', { intent: '로그인 화면' });
      const list = ids(data?.startFrom);
      return { ok: list[0] === 'library-login', note: list.slice(0, 3).join(', ') || '없음' };
    },
  },
  {
    key: 'plan-permission',
    ask: '"권한 설정 화면"',
    why: '같은 화면이 여러 변형으로 있을 때 정본 계열이 후보에 들어와야 합니다.',
    run: () => {
      const { data } = call('plan_screen', { intent: '권한 설정 화면' });
      const list = ids(data?.startFrom);
      return { ok: list.includes('library-permission'), note: list.slice(0, 3).join(', ') || '없음' };
    },
  },
  {
    key: 'plan-rightclick',
    ask: '"우클릭 메뉴"',
    why: '컴포넌트 이름을 모르고 역할만 말해도 쓰이는 화면으로 가야 합니다.',
    run: () => {
      const { data } = call('plan_screen', { intent: '우클릭 메뉴' });
      const list = ids(data?.startFrom);
      return { ok: list.includes('library-live'), note: list.slice(0, 3).join(', ') || '없음' };
    },
  },

  {
    key: 'plan-product-only',
    ask: '"멀티모달 RAG 검색 화면"',
    why: '출발 화면은 제품 화면이어야 합니다 — 이 말에 AI Agent 탭의 지식 검색 기록 페이지가 1순위로 나왔습니다(2026-10-02).',
    run: () => {
      const list = ids(call('plan_screen', { intent: '멀티모달 RAG 검색 화면' }).data?.startFrom);
      const bad = list.filter((id) => ['library-rag-pipeline', 'library-ux-agent', 'library-agent-skills', 'library-mcp', 'library-changelog'].includes(id));
      return { ok: bad.length === 0, note: list.join(', ') || '없음' };
    },
  },
  {
    key: 'plan-no-auto-draft',
    ask: '"GIS 3D 눕혀 보기 지도 관제 화면"',
    why: '승인 전 시안(library-auto-*)은 Library 탭(신규 업데이트 화면)에 걸려 있어도 출발 화면이 아닙니다 — 2026-11-04 GIS 3D 시안을 Library 에 올리며 탭 기준에서 id 기준으로 바꿨습니다(mcp/tools.mjs PRODUCT_SCREENS).',
    run: () => {
      const list = ids(call('plan_screen', { intent: 'GIS 3D 눕혀 보기 지도 관제 화면' }).data?.startFrom);
      const bad = list.filter((id) => id.startsWith('library-auto-'));
      return { ok: list.length > 0 && bad.length === 0, note: list.join(', ') || '없음' };
    },
  },
  {
    key: 'plan-no-brand-look',
    ask: '"고속검색 화면" · "사람 찾기 화면"',
    why: '브랜드 결 실험(고속검색_02 · _03 · _04 — 색 토큰 밖 값 · 탭 막대 없음)은 출발 화면이 아니고, 제품 결인 고속검색_01 은 나와야 합니다(mcp/tools.mjs BRAND_LOOK · 2026-12-23).',
    run: () => {
      const lists = ['고속검색 화면', '사람 찾기 화면'].map((intent) => ids(call('plan_screen', { intent }).data?.startFrom));
      return { ok: lists.every((l) => l.includes('library-fast-search-01') && !l.some((id) => /^library-fast-search-0[234]$/.test(id))), note: lists.map((l) => l.join(', ') || '없음').join(' / ') };
    },
  },

  // ── 키워드 검색 (search_components)
  {
    key: 'search-checkbox',
    ask: '"체크박스" 검색',
    why: '한국어 일반명사로도 공용이 나와야 합니다.',
    run: () => {
      const { data } = call('search_components', { query: '체크박스' });
      const list = ids(data?.matches);
      return { ok: list.includes('control-checkbox'), note: `${data?.count}건` };
    },
  },
  {
    key: 'search-badge',
    ask: '"배지" 검색',
    why: '임의 배지를 그리기 전에 공용 배지가 먼저 보여야 합니다.',
    run: () => {
      const { data } = call('search_components', { query: '배지' });
      const list = ids(data?.matches);
      return { ok: list.includes('content-badge-default'), note: `${data?.count}건` };
    },
  },
  {
    key: 'search-name-in-sentence',
    ask: '"Push badge 이것도 진행해줘"',
    why: '오너의 실제 지시 29개 중 27개가 search_components 0건이었습니다 — 공용 이름이 문장 안에 그대로 있어도 못 찾았습니다(2026-09-30).',
    run: () => {
      const { data } = call('search_components', { query: 'Push badge 이것도 진행해줘' });
      const list = ids(data?.matches);
      return { ok: list[0] === 'feedback-pushbadge', note: `${data?.ranked ? '순위 ' : ''}${list.slice(0, 3).join(', ') || '없음'}` };
    },
  },
  {
    key: 'search-two-names',
    ask: '"Search field랑 Control.Segmented 이거 진행해줘"',
    why: '한 문장에 공용 둘 — 둘 다 후보에 있어야 하나만 만들고 끝내지 않습니다.',
    run: () => {
      const list = ids(call('search_components', { query: 'Search field랑 Control.Segmented 이거 진행해줘' }).data?.matches);
      return { ok: list.includes('field-search') && list.includes('control-segmented'), note: list.slice(0, 3).join(', ') || '없음' };
    },
  },
  {
    key: 'search-unknown-stays-empty',
    ask: '없는 말("초광속엔진") 공용 검색',
    why: '순위 검색은 무엇이든 1위를 냅니다 — 약한 1위를 공용으로 내주면 그걸로 대체합니다. 없으면 0건 + 다음 도구여야 합니다.',
    run: () => {
      const { data } = call('search_components', { query: '초광속엔진' });
      return { ok: data?.count === 0 && /search_docs/.test(data?.hint || ''), note: `${data?.count}건` };
    },
  },

  // ── 지식 검색 (search_docs) — 규칙·이유를 묻는 말
  {
    key: 'docs-rule-shadow',
    ask: '"그림자 써도 돼?"',
    why: '규칙과 그 이유는 문서에만 있습니다 — 이 질문에 Elevation 규칙이 먼저 닿아야 그림자를 덧칠하지 않습니다.',
    run: () => {
      const hits = call('search_docs', { query: '그림자 써도 돼?', limit: 3 }).data?.hits || [];
      return { ok: hits.some((h) => /elevation/i.test(`${h.id} ${h.title}`)), note: hits.map((h) => h.id.slice(0, 32)).join(' | ') || '없음' };
    },
  },
  {
    key: 'docs-rule-height',
    ask: '"버튼 높이 28 써도 돼?"',
    why: '28 은 24·32 사이라 가장 흔히 새는 값입니다 — 높이 축 규칙(DESIGN.md)이 상위에 있어야 합니다.',
    run: () => {
      const hits = call('search_docs', { query: '버튼 높이 28 써도 돼?', limit: 3 }).data?.hits || [];
      return { ok: hits.some((h) => h.kind === 'doc' && /컨트롤 높이/.test(h.title)), note: hits.map((h) => h.kind).join(', ') || '없음' };
    },
  },
  {
    key: 'docs-action-order',
    ask: '"확인 취소 버튼 순서"',
    why: '순서를 정한 공용(Action area)이 1위여야 합니다 — 화면 14곳이 저마다 조립하다 3곳이 반대로 놨습니다.',
    run: () => {
      const hits = call('search_docs', { query: '확인 취소 버튼 순서' }).data?.hits || [];
      return { ok: hits[0]?.id === 'action-area-default', note: hits[0]?.id || '없음' };
    },
  },
  {
    key: 'docs-question-ending',
    ask: '"디자인 책임자는 누구인가"',
    why: '의문 어미(「누구인가」)가 질의 무게를 가져가 답이 있는 문서가 weak 로 버려졌습니다(2026-10-07) — 「써도 돼?」와 같은 원인입니다.',
    run: () => {
      const { data } = call('search_docs', { query: '디자인 책임자는 누구인가', limit: 3 });
      const hit = (data?.hits || []).some((h) => h.id.startsWith('docs/design-ownership-reference.md'));
      return { ok: !data?.weak && hit, note: (data?.hits || []).map((h) => h.id.slice(0, 36)).join(' | ') || '없음' };
    },
  },
  {
    key: 'docs-unknown-weak',
    ask: '없는 말("초광속엔진") 지식 검색',
    why: '모르면 모른다고 합니다(weak) — 순위 검색이 가장 쉽게 어기는 약속입니다.',
    run: () => {
      const { data } = call('search_docs', { query: '초광속엔진' });
      return { ok: data?.weak === true && data?.count === 0 && Boolean(data?.hint), note: `weak ${data?.weak} · ${data?.count}건` };
    },
  },
  {
    key: 'docs-ref-roundtrip',
    ask: '검색 결과의 문서 절 전문 받기',
    why: 'RAG 의 「가져오기」 단계 — 결과가 가리키는 절이 실제로 열려야 하고, 한 번에 컨텍스트를 크게 먹지 않아야 합니다.',
    run: () => {
      const hit = (call('search_docs', { query: '그림자 써도 돼?', kind: 'doc', limit: 1 }).data?.hits || [])[0];
      const full = hit ? call('search_docs', { ref: hit.id }) : null;
      const len = full?.data?.text?.length || 0;
      return { ok: len > 0 && full.bytes < BUDGET, note: `${len}자 · ${Math.round((full?.bytes || 0) / 1024)}KB` };
    },
  },
  {
    key: 'docs-budget',
    ask: '넓은 말("버튼") 지식 검색 한 번의 응답량',
    why: '결과 8건 + 근거 문장까지가 한 번입니다 — 전문은 ref 로 따로 받습니다.',
    run: () => {
      const r = call('search_docs', { query: '버튼' });
      return { ok: r.bytes < BUDGET && (r.data?.count || 0) > 0, note: `${Math.round(r.bytes / 1024)}KB · ${r.data?.count}건` };
    },
  },

  {
    key: 'human-judged',
    ask: '사람이 「맞음」으로 판정한 지식 검색 답',
    why: '지식 검색 페이지에서 사람이 확인한 답은 **회귀 검사**가 됩니다 — 엔진·별칭·문서를 고치다 그 답이 바뀌면 여기서 실패합니다. 더 나은 답으로 바뀐 것이면 페이지에서 다시 판정하세요. 「틀림」은 실패로 치지 않고 npm run rag:feedback 이 고칠 목록으로 냅니다(2026-10-08).',
    run: () => {
      const latest = [...latestByQuery(readFeedback(root)).values()];
      const okOnes = latest.filter((r) => r.verdict === 'ok');
      const wrong = latest.filter((r) => r.verdict === 'wrong');
      const broken = okOnes.filter((r) => {
        const s = searchKnowledge(r.query, { limit: 1 });
        return r.weak ? !s.weak : (s.weak || !s.hits[0] || s.hits[0].id !== r.top?.id);
      });
      // 래칫 — 맞음 건수가 기준선 아래로 내려가면 실패합니다. 파일이 지워지면 readFeedback 은 [] 를 돌려주므로
      //   이 줄이 없으면 「0건 지킴」으로 **조용히 통과**합니다(코치 지적, 2026-10-08). 기준선은 --update-baseline 이 올립니다.
      const min = Number(JSON.parse(readFileSync(BASELINE, 'utf8')).humanJudgedMin || 0);
      const dropped = okOnes.length < min;
      return {
        ok: broken.length === 0 && !dropped,
        note: `맞음 ${okOnes.length}건 지킴(하한 ${min})${dropped ? ` · ❗하한 미달 — 판정 파일(${FEEDBACK_FILE})이 지워졌거나 맞음이 줄었습니다` : ''}${broken.length ? ` · ❗바뀜 ${broken.length}: ${broken.map((b) => `「${b.query.slice(0, 18)}」`).join(' ')}` : ''} · 틀림 ${wrong.length}건(rag:feedback)`,
      };
    },
  },

  // ── 화면 그림 (멀티모달) — 요청할 때만
  {
    key: 'screenshot-on-request',
    ask: '선별관제 화면을 그림으로도 받기',
    why: '배치·밀도는 코드보다 그림이 빨리 전합니다. 다만 **요청할 때만** — 기본 응답에 그림이 붙으면 매번 100KB 가 넘게 들어옵니다.',
    run: () => {
      const on = call('get_component', { id: 'library-selective-active', screenshot: true }).data?.screenshot;
      const off = call('get_component', { id: 'library-selective-active' }).data;
      const file = on?.path ? existsSync(join(root, 'public', on.path)) : false;
      // ⚠ stale 여부는 기대하지 않습니다 — 화면을 고칠 때마다 이 항목이 깨지면 캡처가 check:all 의 필수가 됩니다.
      return { ok: Boolean(on?.available) && file && typeof on.stale === 'boolean' && !('screenshot' in (off || {})), note: on?.available ? `${on.w}×${on.h}${on.stale ? ' · stale' : ''}` : '캡처 없음' };
    },
  },

  // ── 영향 범위 (where_used)
  {
    key: 'used-token',
    ask: 'SP[12] 를 바꾸면 어느 화면을 봐야 하나',
    why: '토큰을 고치기 전에 검수 범위를 알아야 합니다 — 근거는 실제 화면 소스입니다.',
    run: () => {
      const { data } = call('where_used', { token: 'SP[12]' });
      return { ok: (data?.count || 0) > 0, note: `${data?.count}개 화면` };
    },
  },
  {
    key: 'used-component',
    ask: 'Icon 을 고치면 어느 화면이 영향받나',
    why: '공용 컴포넌트 변경도 같은 질문을 받습니다.',
    run: () => {
      const { data } = call('where_used', { component: 'Icon' });
      return { ok: (data?.count || 0) > 0, note: `${data?.count}개 화면` };
    },
  },
  {
    key: 'used-missing',
    ask: '없는 토큰(SP[999]) 영향 범위',
    why: '0건과 "표기가 틀렸다"를 구분해 줘야 합니다 — 안 그러면 없는 토큰을 그대로 씁니다.',
    run: () => {
      const { data } = call('where_used', { token: 'SP[999]' });
      return { ok: data?.count === 0 && Boolean(data?.hint), note: data?.hint ? '안내 있음' : '안내 없음' };
    },
  },

  // ── 접근성 (check_contrast)
  {
    key: 'contrast-verdict',
    ask: '#8a8a92 글자를 #111318 위에 써도 되나',
    why: '색을 고를 때 판정이 숫자로 나와야 합니다(눈으로 정하지 않기).',
    run: () => {
      const { data } = call('check_contrast', { foreground: '#8a8a92', background: '#111318' });
      return { ok: data?.passes?.AA === true, note: `ratio ${data?.ratio}` };
    },
  },
  {
    key: 'contrast-bad-input',
    ask: '색이 아닌 값을 넣었을 때',
    why: '해석 못 한 값을 통과시키면 **틀린 판정**이 나갑니다 — 조용한 통과가 가장 나쁩니다.',
    run: () => {
      const { isError } = call('check_contrast', { foreground: 'zzz', background: '#111318' });
      return { ok: isError, note: isError ? 'isError' : '통과시킴' };
    },
  },

  // ── 응답 예산과 손잡이
  {
    key: 'budget-no-args',
    ask: '인자 없이 부르는 도구들의 한 번 응답량',
    why: '목록을 훑으려던 것뿐인데 컨텍스트가 크게 깎이면, 정작 화면을 만들 여유가 없습니다.',
    run: () => {
      const rows = TOOLS
        .filter((t) => !(t.inputSchema?.required || []).length)
        .map((t) => ({ name: t.name, ...call(t.name) }))
        .filter((r) => !r.isError);
      const over = rows.filter((r) => r.bytes > BUDGET);
      const worst = rows.slice().sort((a, b) => b.bytes - a.bytes)[0];
      return {
        ok: over.length === 0,
        note: over.length
          ? `초과 ${over.map((r) => `${r.name} ${Math.round(r.bytes / 1024)}KB`).join(' · ')}`
          : `최대 ${worst.name} ${Math.round(worst.bytes / 1024)}KB`,
      };
    },
  },
  {
    key: 'slice-design-tokens',
    ask: 'spacing 토큰만 받기',
    why: '핵심 기반 둘(spacing·typography)만 필요한 경우가 대부분입니다 — 전부를 받을 이유가 없습니다.',
    run: () => {
      const part = call('get_design_tokens', { section: 'spacing' });
      const all = call('get_design_tokens', { section: 'all' });
      return {
        ok: Boolean(part.data?.spacing) && part.bytes < all.bytes / 3,
        note: `${Math.round(part.bytes / 1024)}KB / 전부 ${Math.round(all.bytes / 1024)}KB`,
      };
    },
  },
  {
    key: 'index-tells-sections',
    ask: '인자 없이 토큰 도구를 불렀을 때',
    why: '덜 주려면 **무엇이 더 있는지**를 반드시 같이 말해야 합니다. 안 그러면 덜 받은 줄 모릅니다.',
    run: () => {
      const web = call('get_design_tokens');
      const xaml = call('get_xaml_tokens');
      const ok = Array.isArray(web.data?.sections) && web.data.sections.length > 3
        && Array.isArray(xaml.data?.available) && xaml.data.available.includes('all');
      return { ok, note: `web ${web.data?.sections?.length || 0}절 · xaml ${xaml.data?.available?.length || 0}절` };
    },
  },
  {
    key: 'unknown-section-guides',
    ask: '없는 section 을 불렀을 때',
    why: '모르는 섹션에 죽지 않고 **고를 수 있는 목록**을 줘야 합니다(실제로 이걸로 배포가 죽은 적이 있습니다).',
    run: () => {
      const web = call('get_design_tokens', { section: 'colour' });
      const xaml = call('get_xaml_tokens', { section: '__probe__' });
      const ok = Boolean(web.data?.error) && Array.isArray(web.data?.available)
        && Boolean(xaml.data?.error) && Array.isArray(xaml.data?.available);
      return { ok, note: `web ${web.data?.available?.length || 0} · xaml ${xaml.data?.available?.length || 0}` };
    },
  },
  {
    key: 'filter-templates',
    ask: '"권한" 들어간 화면만',
    why: '59개를 다 받아 훑는 대신 걸러 받을 수 있어야 합니다.',
    run: () => {
      const { data, bytes } = call('list_templates', { query: '권한' });
      const hit = (data?.templates || []).some((t) => String(t).startsWith('library-permission'));
      return { ok: hit && data.count < 20, note: `${data?.count}개 · ${Math.round(bytes / 1024)}KB` };
    },
  },
  {
    key: 'filter-components',
    ask: '화면(template)만 목록으로',
    why: '컴포넌트와 화면이 한 목록에 섞여 나오면 훑는 사람이 매번 걸러야 합니다.',
    run: () => {
      const { data } = call('list_components', { kind: 'template', detail: 'full' });
      const ok = data?.count > 0 && (data.components || []).every((c) => c.kind === 'template');
      return { ok, note: `${data?.count}개` };
    },
  },

  // ── 프로토콜·선언이 사실을 말하나
  {
    key: 'protocol-negotiation',
    ask: '모르는 프로토콜 버전으로 접속했을 때',
    why: '모르는 버전에 "안다"고 답하면 클라이언트는 그 시절 필드를 기대합니다 — 협상은 되돌려주기가 아닙니다.',
    run: () => {
      const ask = (v) => handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: v } }).result.protocolVersion;
      const unknown = ask('2099-01-01');
      const known = ask('2024-11-05');
      return { ok: unknown === DEFAULT_PROTOCOL && known === '2024-11-05', note: `모르는 값 → ${unknown} · 아는 값 → ${known}` };
    },
  },
  // ── Penpot MCP 글에서 옮긴 것(docs/penpot-mcp-reference.md · 2026-11-12) — 규칙을 접속에 싣고 · 감사를 도구로 · 도구 표면을 재고
  {
    key: 'instructions-present',
    ask: '처음 접속한 에이전트가 무엇부터 불러야 하는지 아나',
    why: 'MCP 는 데이터를 주지 이해를 주지 않습니다 — 규칙 요지 없이 붙이면 그럴듯하지만 규칙을 깨는 화면이 나옵니다(Penpot 글 「understanding gap」).',
    run: () => {
      const ins = handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }).result.instructions || '';
      const need = ['읽기 전용', 'lookup_term', 'plan_screen', 'get_component', 'audit_code'];
      const miss = need.filter((w) => !ins.includes(w));
      return { ok: ins.length > 200 && ins.length < 1500 && miss.length === 0, note: `${ins.length}자${miss.length ? ` · 빠짐: ${miss.join(', ')}` : ''}` };
    },
  },
  {
    key: 'instructions-tools-exist',
    ask: '안내문이 없는 도구를 부르라고 하지 않나',
    why: '안내에 적힌 도구 이름이 낡으면 에이전트가 -32601 을 받습니다(선언과 처리부가 갈리던 것과 같은 함정).',
    run: () => {
      const named = [...new Set((SERVER_INSTRUCTIONS.match(/\b[a-z]+_[a-z_]+\b/g) || []))];
      const have = new Set(TOOLS.map((t) => t.name));
      const ghost = named.filter((n) => !have.has(n));
      return { ok: named.length >= 5 && ghost.length === 0, note: ghost.length ? `없는 도구: ${ghost.join(', ')}` : `${named.length}개 전부 있음` };
    },
  },
  {
    key: 'audit-offscale',
    ask: '"내가 쓴 코드 토큰 밖 값 있나 봐줘" (padding 7px · #0066ff · borderRadius 7px)',
    why: 'Penpot 글이 꼽은 가장 실용적인 쓰임은 생성이 아니라 감사입니다 — 축 밖 값은 가까운 단계를, 같은 값 토큰은 이름을 줘야 합니다.',
    run: () => {
      const { data } = call('audit_code', { code: "const s = { padding: '7px 12px', color: '#0066ff', borderRadius: '7px', fontWeight: 600 };" });
      const f = data?.findings || [];
      const sp = f.find((x) => x.kind === 'spacing' && x.value === '7px');
      const c = f.find((x) => x.kind === 'color');
      const r = f.find((x) => x.kind === 'radius');
      const ok = sp?.verdict === 'offScale' && sp.suggest.includes('SP[6]') && c?.verdict === 'exact' && c.suggest.includes('T.primary') && r?.verdict === 'offScale';
      return { ok, note: f.map((x) => `${x.kind}:${x.value}→${x.verdict}`).join(' · ') };
    },
  },
  {
    key: 'audit-mixed-template',
    ask: '토큰과 raw px 를 섞은 자리(padding: `7px ${SP[12]}`)',
    why: '토큰을 쓴 절반은 정상이고 raw 절반만 잡아야 합니다(check:spacing 이 레포 안에서 잡는 그 자리).',
    run: () => {
      const { data } = call('audit_code', { code: 'const s = { padding: `7px ${SP[12]}`, gap: SP[8] };' });
      const f = data?.findings || [];
      return { ok: f.length === 1 && f[0].value === '7px' && f[0].verdict === 'offScale', note: f.map((x) => `${x.kind}:${x.value}`).join(' · ') || '0건' };
    },
  },
  {
    key: 'audit-near-color',
    ask: '거의 같은 색(#1B1B1C)',
    why: '같은 뜻인데 1 ~ 2 차이로 갈라진 색이 팔레트를 흩뜨립니다 — 「거의 같음」으로 짚어야 합쳐집니다.',
    run: () => {
      const { data } = call('audit_code', { code: "const s = { background: '#1B1B1C' };" });
      const c = (data?.findings || [])[0];
      return { ok: c?.verdict === 'near' && c.suggest[0] === 'N.neutral10', note: c ? `${c.verdict} → ${c.suggest.join(',')}` : '0건' };
    },
  },
  {
    key: 'instructions-order-matches-prompt',
    ask: '접속 안내와 screen-design 템플릿이 같은 순서를 말하나',
    why: '같은 요약이 서버 안에 두 벌입니다(정본은 CLAUDE.md) — 한쪽에만 도구를 넣으면 에이전트가 받는 길이 둘로 갈립니다(코치 K-28).',
    run: () => {
      const order = (txt) => [...new Set((txt.match(/\b(lookup_term|plan_screen|get_component|get_design_tokens|check_contrast|audit_code)\b/g) || []))];
      const body = handleRpc({ jsonrpc: '2.0', id: 1, method: 'prompts/get', params: { name: 'screen-design', arguments: { intent: 'x' } } }).result.messages.map((m) => m.content.text).join('\n');
      const a = order(SERVER_INSTRUCTIONS).join(' > '), b = order(body).join(' > ');
      // 순서만이 아니라 받는 법 두 줄(조각 · 시안)도 둘 다에 있어야 합니다(2026-11-16 코치 K-38 — 안내문만 고치고 템플릿이 빠졌었음).
      const words = ['codePart', 'library-auto-'].filter((w) => !(SERVER_INSTRUCTIONS.includes(w) && body.includes(w)));
      return { ok: a === b && a.includes('audit_code') && words.length === 0, note: (a === b ? a : `안내: ${a} / 템플릿: ${b}`) + (words.length ? ` · 한쪽에 없는 말: ${words.join(', ')}` : '') };
    },
  },
  {
    key: 'audit-sem-alpha',
    ask: '알파 붙은 면 색(#70737c1f)',
    why: 'check:tokens --strict 가 위반으로 잡는 값(= SEM.fill.alternative)을 audit_code 가 다른 뜻(글자 색)으로 안내하면 안 됩니다 — 두 판정은 같은 모듈(K-28).',
    run: () => {
      const { data } = call('audit_code', { code: "const s = { background: '#70737c1f', borderColor: '#70737c52' };" });
      const f = data?.findings || [];
      return { ok: f[0]?.verdict === 'exact' && f[0].suggest.includes('SEM.fill.alternative') && f.every((x) => !x.suggest.some((t) => t.startsWith('SEM.label'))), note: f.map((x) => `${x.value}→${x.verdict}:${x.suggest[0]}`).join(' · ') };
    },
  },
  {
    key: 'audit-rgba',
    ask: '우리 코드에서 가장 흔한 raw 색 표기 rgba()',
    why: 'Library.jsx 에만 rgba 리터럴이 130개 — hex 만 보면 「토큰 밖 값 없음」이라고 거짓으로 답합니다(K-28).',
    run: () => {
      const { data } = call('audit_code', { code: "const s = { background: 'rgba(255,255,255,0.08)', color: 'rgba(0, 102, 255, 1)' };" });
      const f = data?.findings || [];
      return { ok: f.length === 2 && f[0].verdict === 'offScale' && /SEM\.static\.white/.test(f[0].suggest[0]), note: f.map((x) => `${x.value}→${x.verdict}:${x.suggest[0]}`).join(' · ') || '0건' };
    },
  },
  {
    key: 'audit-xaml-context',
    ask: 'WPF 미리보기 문자열 속 hex(Background="#16161A")',
    why: 'XAML 자리도 규칙 위반이지만 고칠 이름이 다릅니다(StaticResource 키) — JS 토큰 이름을 권하면 WPF 에서 쓸 수 없습니다.',
    run: () => {
      const { data } = call('audit_code', { code: '<Border Background="#16161A" />' });
      const f = (data?.findings || [])[0];
      return { ok: f?.context === 'xaml' && /get_xaml_tokens/.test(f.suggest[0]) && data.summary.xaml === 1, note: f ? `${f.context} · ${f.suggest[0]}` : '0건' };
    },
  },
  // ── Atlassian CLI 글에서 옮긴 것(docs/atlassian-cli-reference.md · 2026-11-12) — 터미널 통로 · 같은 모듈 · batch · 다음 명령
  {
    key: 'cli-batch-shared',
    ask: 'MCP 가 없는 에이전트가 터미널에서 「용어 · 토큰 · 대비」를 한 번에 묻기(npm run ds -- batch)',
    why: '같은 콘텐츠를 CLI 로도 내면 MCP 를 못 쓰는 에이전트에 닿습니다 — 단 CLI 가 판정을 다시 짜면 통로가 갈라지므로 같은 모듈(mcp/tools.mjs)만 부르는지도 봅니다.',
    run: () => {
      const r = spawnSync(process.execPath, [join(root, 'mcp/cli.mjs'), 'batch', '[["term","투망"],["tokens","spacing"],["contrast","#CCCCCC","#1A1A1A"]]', '--json'], { encoding: 'utf8' });
      let out = null; try { out = JSON.parse(r.stdout); } catch { out = null; }
      const src = readFileSync(join(root, 'mcp/cli.mjs'), 'utf8');
      const ownData = /from '\.\.\/src\/data\//.test(src);
      const ok = r.status === 0 && out?.ok && out.data.map((x) => x.tool).join(',') === 'lookup_term,get_design_tokens,check_contrast' && !ownData && out.next.some((n) => n.includes('component library-dragnet'));
      return { ok, note: out ? `${out.data.map((x) => `${x.tool}:${x.ok}`).join(' · ')} · 다음 ${out.next.length} · 자체 데이터 import ${ownData ? '있음(✗)' : '없음'}` : `실행 실패 ${r.stderr?.slice(0, 120)}` };
    },
  },
  {
    key: 'cli-mcp-parity',
    ask: 'CLI 로 물어도 MCP 와 같은 답인가(where · component)',
    why: '처음 CLI 는 인자 판별을 정규식으로 따로 들고 있어 `where LAYOUT.frame` 이 0(MCP 70) · `component badge` 가 실패했습니다 — 「바꿔도 된다」로 읽히는 0 은 위험한 오답입니다(K-31). 표본은 만든 쪽이 고르지 않고 색인에서 뽑습니다(K-28 교훈).',
    run: () => {
      const firstByPrefix = new Map();
      for (const k of Object.keys(USAGE_BY_TOKEN)) { const p = k.split(/[.[]/)[0]; if (!firstByPrefix.has(p)) firstByPrefix.set(p, k); }
      const samples = [...[...firstByPrefix.values()].map((k) => ['where', k]), ['where', Object.keys(USAGE_BY_SCREEN)[0]], ['component', 'badge'], ['component', 'checkbox'], ['component', 'button-primary']];
      const r = spawnSync(process.execPath, [join(root, 'mcp/cli.mjs'), 'batch', JSON.stringify(samples), '--json'], { encoding: 'utf8' });
      let out = null; try { out = JSON.parse(r.stdout); } catch { out = null; }
      if (!out) return { ok: false, note: `실행 실패 ${(r.stderr || '').slice(0, 120)}` };
      const bad = [];
      samples.forEach(([cmd, v], i) => {
        const c = out.data[i];
        if (cmd === 'where') {
          const direct = USAGE_BY_TOKEN[v] ? USAGE_BY_TOKEN[v].length : (USAGE_BY_SCREEN[v] ? 'screen' : null);
          if (direct === 'screen' ? !c.ok || c.args.screen !== v : c.data?.count !== direct) bad.push(`${v}(CLI ${c.data?.count ?? c.args?.screen} ↔ 색인 ${direct})`);
        } else {
          const direct = call('get_component', { name: v }).data?.id || call('get_component', { id: v }).data?.id;
          if (!c.ok || c.data?.id !== direct) bad.push(`component ${v}(CLI ${c.data?.id} ↔ MCP ${direct})`);
        }
      });
      return { ok: bad.length === 0, note: bad.length ? bad.join(' · ') : `표본 ${samples.length}개(토큰 접두사 ${firstByPrefix.size} · 화면 1 · 이름 3) 전부 같음` };
    },
  },
  {
    key: 'cli-next-runnable',
    ask: 'CLI 결과의 「다음」 명령을 그대로 쳐도 되나',
    why: '에이전트는 지시를 글자 그대로 따릅니다 — 자리표시(<위 id>)는 셸에서 입력 재지정이 되고, 문서 결과의 ref 전문 명령이 빠지면 「규칙 · 이유는 search_docs」 경로가 끊깁니다(K-31).',
    run: () => {
      const runCli = (args) => { const r = spawnSync(process.execPath, [join(root, 'mcp/cli.mjs'), ...args, '--json'], { encoding: 'utf8' }); try { return JSON.parse(r.stdout); } catch { return null; } };
      const outs = [runCli(['search', '그림자', '써도', '돼']), runCli(['component', 'badge']), runCli(['plan', '카메라 그룹 화면']), runCli(['term', '투망'])];
      const nexts = outs.flatMap((o) => o?.next || []);
      const angle = nexts.filter((n) => /[<>]/.test(n));
      const hasDoc = (outs[0]?.next || []).some((n) => n.includes('-- doc '));
      const src = readFileSync(join(root, 'mcp/cli.mjs'), 'utf8');
      const cliOf = [...src.slice(src.indexOf('const CLI_OF = {'), src.indexOf('};', src.indexOf('const CLI_OF = {'))).matchAll(/^  ([a-z_]+):/gm)].map((m) => m[1]);
      const ghost = cliOf.filter((n) => !TOOLS.some((t) => t.name === n));
      return { ok: outs.every(Boolean) && angle.length === 0 && hasDoc && ghost.length === 0, note: `다음 ${nexts.length}건 · 꺾쇠 ${angle.length} · doc 있음 ${hasDoc} · 없는 도구 ${ghost.join(',') || 0}` };
    },
  },
  {
    key: 'tools-list-budget',
    ask: '접속할 때 도구 목록(tools/list)이 컨텍스트를 얼마나 먹나',
    why: '도구 스키마는 매 대화에 실립니다 — Penpot 글: 15개 넘는 스키마가 작은 컨텍스트의 10 ~ 15% 를 먹음. 도구를 늘릴 때 이 값이 같이 늡니다(래칫 · 2026-11-12 실측 22.0KB · 12개).',
    run: () => {
      const bytes = Buffer.byteLength(JSON.stringify(handleRpc({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }).result));
      return { ok: bytes <= 24000, note: `${(bytes / 1000).toFixed(1)}KB · ${TOOLS.length}개(상한 24KB)` };
    },
  },
  {
    key: 'annotations-read-only',
    ask: '이 서버의 도구가 안전한지 클라이언트가 알 수 있나',
    why: '전부 읽기 전용인데 말하지 않으면 안전한 도구도 위험한 도구와 같게 다뤄집니다.',
    run: () => {
      const missing = TOOLS.filter((t) => !t.annotations || t.annotations.readOnlyHint !== true);
      return { ok: missing.length === 0, note: missing.length ? `${missing.map((t) => t.name).join(', ')} 누락` : `${TOOLS.length}개 전부 readOnlyHint` };
    },
  },
  {
    key: 'structured-output',
    ask: '응답을 파싱하지 않고 받을 수 있나',
    why: 'outputSchema 를 선언했으면 structuredContent 로도 줘야 합니다 — 선언만 하고 안 주면 그게 더 나쁩니다.',
    run: () => {
      const declared = TOOLS.filter((t) => t.outputSchema);
      const probes = [
        ['list_components', {}], ['list_templates', {}], ['get_design_tokens', {}], ['get_xaml_tokens', {}],
        ['lookup_term', {}], ['where_used', {}], ['get_component', { id: 'button-primary' }],
        ['search_components', { query: '배지' }], ['plan_screen', { intent: '로그인 화면' }],
        ['check_contrast', { foreground: '#fff', background: '#000' }],
      ];
      const bad = probes.filter(([n, a]) => !callTool(n, a).structuredContent);
      return { ok: declared.length === TOOLS.length && bad.length === 0, note: bad.length ? `${bad.map(([n]) => n).join(', ')} 없음` : `선언 ${declared.length}/${TOOLS.length} · 실제 반환 전부` };
    },
  },
  {
    key: 'schema-requires-one-of',
    ask: '인자를 아무것도 안 주고 문서를 요청했을 때',
    why: '"id 또는 name 중 하나" 가 설명에만 있으면 클라이언트가 막아 주지 못합니다 — 규칙은 스키마에 있어야 합니다.',
    run: () => {
      const t = TOOLS.find((x) => x.name === 'get_component');
      const one = Array.isArray(t.inputSchema.anyOf) && t.inputSchema.anyOf.length === 2;
      const stillErrors = callTool('get_component', {}).isError === true;
      return { ok: one && stillErrors, note: one ? 'anyOf(id|name) + 런타임 오류' : 'anyOf 없음' };
    },
  },
  {
    key: 'error-tells-next',
    ask: '못 찾았을 때 다음에 뭘 부를지 알려주나',
    why: '"없습니다"로 끝나면 이름만 바꿔 가며 다시 부릅니다 — 옆에 맞는 도구가 있는데도.',
    run: () => {
      const cases = [
        [callTool('get_component', { name: '초광속엔진' }), 'search_components'],
        [callTool('where_used', { screen: 'library-없는화면' }), 'list_templates'],
        [callTool('check_contrast', { foreground: 'zzz', background: '#000' }), 'get_design_tokens'],
      ];
      const bad = cases.filter(([r, expect]) => !r.isError || !String(r.content?.[0]?.text || '').includes(expect));
      return { ok: bad.length === 0, note: bad.length ? `${bad.length}곳이 다음 수를 말하지 않음` : '3곳 전부 다음 도구를 지목' };
    },
  },

  // ── 이식에 필요한 것이 실제로 실려 있나
  {
    key: 'screen-source',
    ask: '로그인 화면의 실제 JSX 소스',
    why: 'WPF 이식자는 스크린샷과 토큰만 받습니다 — 소스와 동작 규칙이 도구에 실려야 전달됩니다.',
    run: () => {
      const { data } = call('get_component', { id: 'library-login' });
      return { ok: Boolean(data?.code) && Boolean(data?.sourceFile), note: data?.sourceFile || '소스 없음' };
    },
  },
  {
    key: 'screen-devlist',
    ask: 'NVR UI 를 부르면 개발 목록이 같이 오나(목록 없는 화면엔 안 오나)',
    why: '오너 2026-11-06 「mcp 에서 호출될 때 같이 호출되게」 — DOCS 의 스프레드 순서 · 조건이 바뀌면 조용히 빠집니다. 화면 위 목록은 보이는데 MCP 만 비는 종류라 눈으로 못 잡습니다.',
    run: () => {
      const a = call('get_component', { id: 'library-nvr' }).data;
      const b = call('get_component', { id: 'library-login' }).data;
      const ok = Array.isArray(a?.devList) && a.devList.length > 0 && a.devList.every((d) => typeof d === 'string') && !b?.devList;
      return { ok, note: `library-nvr devList ${a?.devList?.length ?? 0}건 · library-login ${b?.devList ? '있음(틀림)' : '없음'}` };
    },
  },
  {
    key: 'resources-hide-drafts',
    ask: 'resources 통로(pintel://screens)로도 시안이 표시 없이 나가지 않나 · 긴 화면에 조각 안내가 붙나',
    why: '시안 숨김 · 조각을 tools 통로에만 걸어, 같은 원인이 resources 로 그대로 남았습니다(코치 K-38).',
    run: () => {
      const list = JSON.parse(readResource('pintel://screens').contents[0].text);
      const leaked = (list.items || []).filter((x) => String(x.id).startsWith('library-auto-')).length;
      const draft = readResource('pintel://screens/library-auto-gis-tilt').contents[0].text;
      const gis = readResource('pintel://screens/library-gis-monitor').contents[0].text;
      const ok = leaked === 0 && (list.draftsHidden || 0) > 0 && draft.startsWith('// ⚠') && /codePart/.test(gis.slice(0, 600));
      return { ok, note: `목록 시안 ${leaked} · 숨김 ${list.draftsHidden ?? 0} · 시안 본문 경고 ${draft.startsWith('// ⚠') ? '있음' : '없음'} · GIS 조각 안내 ${/codePart/.test(gis.slice(0, 600)) ? '있음' : '없음'}` };
    },
  },
  // ── 개발자가 받아 간 화면이 다르게 나온 원인(2026-11-16 오너 「개발자가 MCP 링크 가지고 있으니까 잘 반영되도록 수정해줘」) — 현장 장애에서 나온 항목들
  {
    key: 'screen-code-fits',
    ask: '원본 GIS 관제 화면 코드를 받으면 잘리지 않나',
    why: '원본 GIS 코드가 165k자 한 덩어리라 클라이언트 상한(≈25k토큰)에서 잘려, 개발자는 앞부분(시안 3D 지도 장치)만 받고 가운데 패널 · 목록 배치는 못 받았습니다. 조각(codePart)마다 상한 안이고 조각 수를 말해야 합니다.',
    run: () => {
      const first = call('get_component', { id: 'library-gis-monitor' });
      const parts = first.data?.codeParts || 1;
      const sizes = [first.bytes, ...Array.from({ length: parts - 1 }, (_, i) => call('get_component', { id: 'library-gis-monitor', codePart: i + 2 }).bytes)];
      const max = Math.max(...sizes);
      return { ok: parts > 1 && max <= 60000 && /codePart/.test(first.data?.codeNote || ''), note: `${parts}조각 · 가장 큰 응답 ${max}B(상한 60000)` };
    },
  },
  {
    key: 'screen-no-draft-branch',
    ask: '원본 GIS 관제 코드에 승인 전 시안 분기가 섞여 있나',
    why: '원본과 시안 8개가 같은 함수라 원본 코드에 holoUI 분기 111곳이 실려, 제품 GIS 에 시안 부품(핀 목록 · 판정 색 근거 글)이 들어갔습니다. 생성기(mcp/prune-flags.mjs)가 걷어 낸 코드여야 합니다.',
    run: () => {
      const first = call('get_component', { id: 'library-gis-monitor' }).data;
      const parts = first?.codeParts || 1;
      const code = [first?.code || '', ...Array.from({ length: parts - 1 }, (_, i) => call('get_component', { id: 'library-gis-monitor', codePart: i + 2 }).data?.code || '')].join('\n');
      // 주석 안의 이름(「시안 autoTidy — …」 내력)은 세지 않습니다 — 블록 주석 · 줄 끝 주석을 걷고 셉니다.
      const live = code.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
      const hits = (live.match(/\b(holoUI|autoTilt|autoTidy|autoPinShape|autoLegendLite|autoMiniStamp|autoPinHit)\b/g) || []).length;
      // 값 변수를 참 · 거짓으로 접으면 「true === 'live'」가 남습니다(2026-11-16 코치 K-36) — 그런 비교도 0 이어야 합니다.
      const litCmp = (live.match(/\b(true|false)\s*[!=]==?\s*['"]/g) || []).length;
      return { ok: hits === 0 && litCmp === 0 && Boolean(first?.prunedNote), note: `주석 밖 시안 이름 ${hits}곳 · 불리언과 글자 비교 ${litCmp}곳` };
    },
  },
  {
    key: 'screen-original-no-draft-fn',
    ask: '원본 GIS 관제 코드가 시안에만 싣는 모듈 함수를 부르나(받는 쪽에서 정의 없음으로 죽나)',
    why: '2026-11-23 시안 범례를 화면 함수 안 const JSX 로 만들었더니 걷어 낸 원본 코드에 gisMapGlass() · <LiquidRim> 이 정의 없이 남아 첫 렌더에서 ReferenceError 였습니다(코치 K-57 · K-41 · K-45 · K-52 와 같은 줄기 네 번째). 시안 include 에만 있는 이름이 원본 코드(주석 밖)에 0곳이어야 합니다.',
    run: () => {
      const gen = readFileSync(join(root, 'mcp/gen-template-code.mjs'), 'utf8');
      const incOf = (id) => { const m = gen.match(new RegExp(`'${id}':\\s*\\{[^\\n]*?include:\\s*\\[([^\\]]*)\\]`)); return m ? [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]) : null; };
      const orig = incOf('library-gis-monitor'), tilt = incOf('library-auto-gis-tilt');
      if (!orig || !tilt) return { ok: false, note: 'gen-template-code.mjs 에서 include 를 못 읽음' };
      const draftOnly = tilt.filter((n) => !orig.includes(n));
      const first = call('get_component', { id: 'library-gis-monitor' }).data;
      const parts = first?.codeParts || 1;
      const code = [first?.code || '', ...Array.from({ length: parts - 1 }, (_, i) => call('get_component', { id: 'library-gis-monitor', codePart: i + 2 }).data?.code || '')].join('\n');
      const live = code.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
      const hits = draftOnly.filter((n) => new RegExp(`\\b${n}\\b`).test(live) && !new RegExp(`function\\s+${n}\\s*\\(`).test(live));
      return { ok: hits.length === 0, note: `시안 전용 이름 ${draftOnly.length}개 중 원본 코드에서 정의 없이 쓰인 것 ${hits.length}개${hits.length ? ` (${hits.slice(0, 5).join(', ')})` : ''}` };
    },
  },
  {
    key: 'list-hides-drafts',
    ask: 'list_templates("GIS") 에 승인 전 시안이 원본과 나란히 나오나 · 시안을 직접 부르면 경고가 붙나',
    why: '시안이 원본과 같은 목록에 「채택」 표기까지 달고 나와 개발자가 출발점으로 받아 갔습니다. 기본 목록은 원본만 · 시안은 includeDrafts 로만 · get_component 는 draft 경고.',
    run: () => {
      const list = call('list_templates', { query: 'GIS' }).data;
      const leaked = (list?.templates || []).filter((t) => String(t).startsWith('library-auto-'));
      const d = call('get_component', { id: 'library-auto-gis-tilt' }).data;
      return { ok: leaked.length === 0 && (list?.draftsHidden || 0) > 0 && d?.draft === true && Boolean(d?.warning), note: `숨김 ${list?.draftsHidden ?? 0} · 새어 나옴 ${leaked.length} · 시안 경고 ${d?.draft ? '있음' : '없음'}` };
    },
  },
  {
    key: 'plan-gis-detailed',
    ask: '"GIS 지도 관제 화면 — 카메라 선택 시 이벤트 스냅샷 · 정탐 오탐 판정 · 이벤트 목록"',
    why: '요청을 자세히 쓰면 흔한 말(이벤트 · 카메라 · 목록)을 많이 가진 선별관제 상세가 이겨 GIS 관제가 후보 셋에도 없었습니다 — 낱말을 드문 정도(idf)로 셉니다.',
    run: () => {
      const list = ids(call('plan_screen', { intent: 'GIS 지도 관제 화면 — 카메라 선택 시 이벤트 스냅샷 · 정탐 오탐 판정 · 이벤트 목록' }).data?.startFrom);
      return { ok: list.includes('library-gis-monitor'), note: list.join(', ') || '없음' };
    },
  },
];

// ───────────────────────── 실행 ─────────────────────────
const results = CASES.map((c) => {
  let r;
  try { r = c.run(); } catch (e) { r = { ok: false, note: `예외: ${e.message}` }; }
  return { key: c.key, ask: c.ask, why: c.why, ok: Boolean(r.ok), note: r.note || '' };
});

const base = JSON.parse(readFileSync(BASELINE, 'utf8'));
const known = new Set(Object.keys(base.known || {}));
const passing = new Set(base.passing || []);

const failed = results.filter((r) => !r.ok);
const regressions = failed.filter((r) => passing.has(r.key));          // 통과하던 게 깨짐
const newFails = failed.filter((r) => !passing.has(r.key) && !known.has(r.key)); // 이유 없이 실패
const fixed = results.filter((r) => r.ok && known.has(r.key));          // 알려진 미달이 고쳐짐
const missing = [...passing].filter((k) => !results.some((r) => r.key === k)); // 항목이 사라짐

if (update) {
  const next = {
    note: base.note,
    passing: results.filter((r) => r.ok).map((r) => r.key),
    known: Object.fromEntries(Object.entries(base.known || {}).filter(([k]) => !fixed.some((f) => f.key === k))),
    // 사람 「맞음」 판정 건수의 하한(human-judged 래칫). 지금 건수로 확정합니다 — 줄이는 것도 이 명령을 **명시적으로** 돌려야 합니다.
    humanJudgedMin: [...latestByQuery(readFeedback(root)).values()].filter((r) => r.verdict === 'ok').length,
  };
  writeFileSync(BASELINE, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log(`[eval-mcp] 기준선 갱신 — 통과 ${next.passing.length}/${results.length} · 알려진 미달 ${Object.keys(next.known).length}건`);
  process.exit(0);
}

if (asJson) {
  console.log(JSON.stringify({ results, regressions, newFails, fixed, missing }, null, 2));
} else {
  console.log('MCP 평가셋 — 부르는 쪽이 원하는 데 닿는가');
  console.log('─'.repeat(96));
  for (const r of results) {
    const mark = r.ok ? '✅' : (known.has(r.key) ? '⚠️' : '❌');
    console.log(`  ${mark} ${r.key.padEnd(22)} ${r.ask}${r.note ? `  — ${r.note}` : ''}`);
    if (!r.ok && known.has(r.key)) console.log(`     알려진 미달: ${base.known[r.key]}`);
  }
  console.log('─'.repeat(96));
  console.log(`통과 ${results.filter((r) => r.ok).length}/${results.length} · 알려진 미달 ${failed.filter((r) => known.has(r.key)).length}건`);
  for (const r of regressions) console.log(`  ❌ 회귀 — ${r.key}: 기준선에서는 통과하던 항목입니다.`);
  for (const r of newFails) console.log(`  ❌ 새 실패 — ${r.key}: 기대를 낮추려면 baseline 의 known 에 이유를 적으세요.`);
  for (const r of fixed) console.log(`  ▸ 고쳐짐 — ${r.key}: npm run eval:mcp -- --update-baseline 으로 확정하세요.`);
  for (const k of missing) console.log(`  ❌ 사라진 항목 — ${k}: 기준선에 있는데 평가셋에 없습니다.`);
}

if (regressions.length || newFails.length || missing.length) process.exit(1);
