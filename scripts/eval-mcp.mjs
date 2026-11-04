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
import { TOOLS, callTool, handleRpc, DEFAULT_PROTOCOL, searchKnowledge } from '../mcp/tools.mjs';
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
