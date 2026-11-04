/**
 * MCP 현황 인덱스 생성 — "우리 MCP 서버가 3요소(Tools / Resources / Prompts) 중 무엇을 내고 있나"에
 *   답하는 데이터입니다.
 *   실행:  node mcp/gen-mcp-index.mjs          →  src/data/mcp-index.js
 *          node mcp/gen-mcp-index.mjs --check  (낡으면 종료코드 1)
 *
 * ■ 왜 생성물인가 — **손으로 적으면 반드시 낡습니다**
 *   이 레포는 그 실수를 이미 기록해 뒀습니다: 「이 목록은 손으로 유지해서 낡습니다 — 어제 자동 해제를
 *   지운 뒤 그 항목이 하루 동안 거짓이었습니다.」 도구 목록·개수는 `mcp/tools.mjs` 가 정본이고,
 *   대시보드가 그걸 **다시 적으면** 서버를 고칠 때마다 두 곳이 갈립니다.
 *
 * ■ 무엇을 근거로 세나
 *   ① 도구 — `TOOLS` 배열을 **import** 합니다(문자열을 긁지 않습니다).
 *   ② 요소별 구현 — `handleRpc` 가 실제로 처리하는 **JSON-RPC 메서드**를 소스에서 찾습니다.
 *      `resources/list` 가 없으면 Resources 는 0 입니다 — 선언(`capabilities`)이 아니라 **처리부**를 봅니다.
 *      ⚠ 선언만 보면 안 됩니다. 이 레포에는 「xamlKey 가 있었는데 생성기가 내지 않아 산출이 0」이던
 *        전례가 있습니다 — 선언과 산출은 다른 것이고, 쓰는 사람에게 중요한 것은 산출입니다.
 *   ③ 후보 — 이미 레포에 있는데 MCP 로는 못 꺼내는 것들(생성물 파일·스킬·프롬프트 가이드).
 *      이건 **판단이 섞인 목록**이라 아래 상수에 손으로 적습니다. 개수·구현 여부와 달리
 *      「이게 Resource 로 나갈 만한가」는 기계가 못 정합니다.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  TOOLS, SERVER_INFO, callTool, DEFAULT_PROTOCOL,
  RESOURCES, RESOURCE_TEMPLATES, PROMPTS, readResource, getPrompt, handleRpc,
} from './tools.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'src/data/mcp-index.js';
const checkOnly = process.argv.includes('--check');

const src = readFileSync(join(root, 'mcp/tools.mjs'), 'utf8');
/**
 * `case 'x/y':` 로 처리되는 메서드 — 처리부가 근거입니다(위 ② 참고).
 *   ⚠ 슬래시가 **둘 이상**인 것도 셉니다(`resources/templates/list`) — 한 칸짜리 정규식이면
 *     처리부가 있는데 없다고 세고, 그러면 대시보드가 거짓말을 합니다.
 */
const handled = [...src.matchAll(/case '([a-z]+(?:\/[a-z]+)+)':/g)].map((m) => m[1]);
/**
 * initialize 가 선언하는 capabilities 키 — 선언과 처리부를 **견주려고** 따로 뽑습니다.
 *   ⚠ 소스를 긁지 않고 **initialize 를 실제로 부릅니다.** 전에는 `capabilities:\s*\{([^}]*)\}` 로
 *     읽었는데, 그 정규식은 중첩 객체(`{ tools: {}, resources: {} }`)의 첫 `}` 에서 끊겨
 *     키를 하나만 봤습니다 — 요소를 셋 다 선언해도 「tools 만 선언」으로 보고했을 자리입니다.
 */
const declared = Object.keys(
  (handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }).result || {}).capabilities || {},
);
/** 선언했는데 처리부가 없으면 **여기서 멈춥니다** — 클라이언트는 「있다」고 읽고 부르다가 -32601 을 받습니다. */
const declaredNotHandled = declared.filter((k) => !handled.some((m) => m.startsWith(`${k}/`)));
if (declaredNotHandled.length) {
  console.error(`[gen-mcp-index] ❌ capabilities 에 선언만 있고 처리부가 없습니다: ${declaredNotHandled.join(', ')}`);
  process.exit(1);
}

/**
 * 후보 — 이미 있는데 MCP 로는 못 꺼내는 것. **경로가 실제로 있는지 확인**합니다:
 *   없는 파일을 후보로 적어 두면 대시보드가 거짓말을 합니다.
 */
const CANDIDATES = {
  resources: [
    // ⚠ 남은 셋의 공통점은 **JS 모듈이 아니라는 것**입니다. `mcp/tools.mjs` 는 Cloudflare Pages
    //   Function 에서도 로드되고 거기엔 파일 시스템이 없어 `readFileSync` 를 쓸 수 없습니다
    //   (쓰면 배포된 /mcp 가 통째로 죽고, 로컬에서는 통과하므로 더 위험합니다).
    //   그래서 「감싸면 끝」이 아니라 **생성기를 하나 더 만들어 .js 로 내려야** 합니다.
    { path: 'public/llms.txt', why: 'JS 모듈이 아니라 서버가 못 읽습니다(fs 없음). .js 로 내리는 생성기가 필요합니다' },
    { path: 'public/llms-full.txt', why: '같은 이유. 본문 전체라 Resource 로 내면 부분 읽기가 됩니다' },
    { path: 'src/styles/tokens.generated.css', why: 'CSS 변수 산출물. 값 자체는 pintel://tokens 가 이미 내지만 CSS 문법 그대로는 아직 못 꺼냅니다' },
  ],
  prompts: [
    // ⚠ 템플릿은 「순서」만 싣고 **본문은 싣지 않았습니다**(정본이 두 곳이 되고 fs 가 없어 동기화도 못 합니다).
    //   그래서 이 문서들은 여전히 Claude Code 안에서만 읽힙니다.
    { path: 'docs/prompting-guide.md', why: 'prompts 는 도구 순서만 싣습니다 — 작성법 본문은 아직 MCP 밖입니다' },
    { path: '.claude/skills/screen-add/SKILL.md', why: 'screen-design 템플릿이 순서를 대신하지만 절차 본문은 Claude Code 스킬로만 쓰입니다' },
    { path: '.claude/skills/pintel-design/SKILL.md', why: '같은 이유 — 공용 조회 → 설계 순서의 본문' },
  ],
};
const alive = (list) => list.filter((c) => existsSync(join(root, c.path)));

/**
 * 리소스 크기 — **실제로 읽어서** 잽니다(도구 응답 바이트를 재는 것과 같은 이유).
 *   Resource 는 클라이언트가 골라 붙이는 것이라 도구보다 커도 되지만, **얼마나 큰지는 알려야** 합니다.
 *   읽다가 던지면 목록에 있는 URI 가 죽은 것이므로 **여기서 멈춥니다.**
 */
const resourceItems = RESOURCES.map((r) => {
  let bytes;
  try {
    bytes = readResource(r.uri).contents[0].text.length;
  } catch (e) {
    console.error(`[gen-mcp-index] ❌ resources/list 에 있는 ${r.uri} 를 읽을 수 없습니다: ${e.message}`);
    process.exit(1);
  }
  return {
    name: r.uri,
    desc: `${r.title} — ${Math.round(bytes / 1024)}KB`,
  };
}).concat(RESOURCE_TEMPLATES.map((t) => ({ name: t.uriTemplate, desc: `${t.title} — 템플릿(id 마다 한 건)` })));

/**
 * 프롬프트 — **실제로 만들어 봅니다.** 필수 인자를 채워 한 번 빌드해 보지 않으면
 *   목록에는 있는데 부르면 던지는 템플릿이 남습니다(대시보드가 「구현」이라고 말한 채로).
 */
const promptItems = PROMPTS.map((p) => {
  const args = {};
  for (const a of (p.arguments || [])) if (a.required) args[a.name] = '(확인용)';
  let lines;
  try {
    lines = getPrompt(p.name, args).messages[0].content.text.split('\n').length;
  } catch (e) {
    console.error(`[gen-mcp-index] ❌ prompts/list 에 있는 ${p.name} 을 만들 수 없습니다: ${e.message}`);
    process.exit(1);
  }
  const req = (p.arguments || []).filter((a) => a.required).map((a) => a.name);
  return { name: p.name, desc: `${p.title} — 인자 ${req.length ? req.join('·') : '없음'} · ${lines}줄` };
});

const ELEMENTS = [
  {
    key: 'tools',
    label: 'Tools',
    purpose: 'LLM 이 호출해 **부수 효과**를 일으키거나 계산을 맡기는 함수',
    example: 'create_issue · send_email',
    method: 'tools/list',
    count: TOOLS.length,
    items: TOOLS.map((t) => ({ name: t.name, desc: (t.description || '').split('.')[0].slice(0, 120) })),
    candidates: [],
  },
  {
    key: 'resources',
    label: 'Resources',
    purpose: 'LLM 이 **읽어 들이는** 참조 데이터',
    example: 'file://… · db://table/…',
    method: 'resources/list',
    count: RESOURCES.length,
    items: resourceItems,
    candidates: alive(CANDIDATES.resources),
  },
  {
    key: 'prompts',
    label: 'Prompts',
    purpose: '재사용 가능한 **프롬프트 템플릿**',
    example: 'code-review · bug-triage',
    method: 'prompts/list',
    count: PROMPTS.length,
    items: promptItems,
    candidates: alive(CANDIDATES.prompts),
  },
].map((e) => ({ ...e, implemented: handled.includes(e.method), declared: declared.includes(e.key) }));

/**
 * 엔드포인트 — **`scripts/verify-deploy.mjs` 의 기본 BASE** 가 정본입니다. 그 스크립트가
 *   「프로덕션을 실제로 찔러 보는」 곳이라, 거기 적힌 주소가 이 레포가 프로덕션으로 여기는 주소입니다.
 *
 *   ⚠ 전에는 `mcp/README.md` 에서 먼저 찾았고, 그래서 **죽지 않은 옛 배포**(netlify)를 광고하고 있었습니다.
 *     두 주소 모두 200 을 주는데 tools/list 가 5개 대 10개였습니다 — 「200이니 살아 있다」로는 안 걸립니다.
 *     문서에 적힌 주소를 근거로 쓰면 문서가 낡는 만큼 대시보드도 낡습니다.
 */
const verifySrc = readFileSync(join(root, 'scripts/verify-deploy.mjs'), 'utf8');
const ENDPOINT = `${(verifySrc.match(/process\.argv\[2\]\s*\|\|\s*'(https:\/\/[a-z0-9.-]+)'/) || [])[1] || ''}/mcp`;
if (ENDPOINT === '/mcp') {
  console.error('[gen-mcp-index] ❌ scripts/verify-deploy.mjs 에서 프로덕션 주소를 찾지 못했습니다.');
  process.exit(1);
}

// ───────────────────────── 교재 구성 대조(CCA-F) ─────────────────────────
/**
 * ■ 무엇과 견주나 — CCA-F(Claude Certified Architect – Foundations) 교재 구성 중
 *   **4부 툴과 MCP(7~14장, 배점 18%)** · 3부 구조화 출력(20%) · 6부 컨텍스트와 신뢰성(15%).
 *   특히 9장 「MCP 서버 설계 베스트 프랙티스」가 묻는 것들을 항목으로 폈습니다.
 *
 * ■ 왜 생성기에서 재나 — **판정문의 숫자를 화면에 타이핑하면 서버를 고칠 때 대시보드가 거짓말을 합니다**
 *   (이 파일 맨 위에 적어 둔 실수와 같은 종류). 그래서 응답 크기는 추정하지 않고 **도구를 실제로 호출해서**
 *   바이트를 잽니다. 사람이 정하는 것은 「무엇을 볼 것인가(기준)」와 「그럼 뭘 하나(처방)」뿐입니다.
 *
 * ⚠ 날짜를 넣지 마세요 — `--check` 가 매번 실패합니다(생성물은 결정적이어야 합니다).
 */
const propsOf = (t) => (t.inputSchema && t.inputSchema.properties) || {};
const reqOf = (t) => (t.inputSchema && t.inputSchema.required) || [];

/** 응답 크기 — 필수 인자가 없는 도구를 **실제로 호출**해 잽니다(오류를 내는 건 제외). */
const measured = TOOLS
  .filter((t) => reqOf(t).length === 0)
  .map((t) => {
    try {
      const r = callTool(t.name, {});
      return r && r.isError
        ? null
        : { name: t.name, bytes: JSON.stringify(r).length, knobs: Object.keys(propsOf(t)).length };
    } catch { return null; }
  })
  .filter(Boolean)
  .sort((a, b) => b.bytes - a.bytes)
  .map((s) => ({ ...s, kb: `${Math.round(s.bytes / 1024)}KB`, tok: `≈${(s.bytes / 4000).toFixed(1)}k토큰` }));

/** 한 번 부르면 컨텍스트를 크게 먹는 선 — 20KB(≈5k토큰). */
const HEAVY = 20000;
const heavy = measured.filter((s) => s.bytes > HEAVY);
const heavyNoKnob = heavy.filter((s) => s.knobs === 0);

const descLens = TOOLS.map((t) => ({ name: t.name, len: (t.description || '').length })).sort((a, b) => a.len - b.len);
const thinDesc = descLens.filter((d) => d.len < 80);
const avgDesc = Math.round(descLens.reduce((n, d) => n + d.len, 0) / descLens.length);

const strict = TOOLS.filter((t) => t.inputSchema && t.inputSchema.additionalProperties === false);
/**
 * 「둘 중 하나」 규칙이 **스키마가 아니라 설명 문장에만** 있는 도구.
 *   ⚠ 인자가 전부 선택인 것 자체는 위반이 아닙니다 — list_* 는 인자 없이 부르면 요약을 주는 것이 정상이고,
 *     where_used 도 무인자 모드(상위 요약)가 정의돼 있습니다. 한때 이 검사가 그 둘까지 세어
 *     **고친 쪽을 벌주고 있었습니다.** 그래서 설명이 실제로 "중 하나" 를 요구하는 것만 셉니다.
 */
const enforcesChoice = (t) => {
  const alts = t.inputSchema && (t.inputSchema.anyOf || t.inputSchema.oneOf);
  return Array.isArray(alts) && alts.every((a) => Array.isArray(a.required) && a.required.length);
};
const looseChoice = TOOLS.filter((t) => Object.keys(propsOf(t)).length >= 2 && reqOf(t).length === 0
  && /중 하나/.test(t.description || '') && !enforcesChoice(t));
/** 스키마로 "적어도 하나" 를 강제한 도구 — 문장이 아니라 기계가 막습니다. */
const choiceEnforced = TOOLS.filter(enforcesChoice);

const withOutputSchema = TOOLS.filter((t) => t.outputSchema);
const withAnnotations = TOOLS.filter((t) => t.annotations);
const hasStructured = /structuredContent/.test(src);
/** 쓰기 경로가 있나 — 「전부 읽기 전용」이라는 주장을 근거로 뒷받침합니다. */
const hasWritePath = /writeFileSync|unlinkSync|fetch\(/.test(src);

const errLines = src.split('\n').filter((l) => l.includes('isError: true'));
/**
 * 오류 문구가 **다음에 부를 도구**를 알려주나.
 *   ⚠ 한 줄만 보면 안 됩니다 — 안내를 여러 줄로 쓰면 한 줄 잣대는 「안내가 없다」고 답합니다
 *     (실제로 이 검사가 고쳐진 뒤에도 주의를 유지했습니다). 그 자리 **둘레**를 봅니다.
 */
const errSites = [];
for (let i = src.indexOf('isError: true'); i >= 0; i = src.indexOf('isError: true', i + 1)) errSites.push(i);
const errWithNext = errSites.filter((i) => {
  const around = src.slice(Math.max(0, i - 900), i + 200);
  return TOOLS.some((t) => around.includes(`${t.name}({`));
});

const echoesProtocol = /protocolVersion:\s*\(params/.test(src);
const handlesPing = /case 'ping':/.test(src);

/** 전송 계층 — 핵심 로직(handleRpc)을 공유하는 진입점. 실재 확인 후 셉니다. */
const TRANSPORTS = ['mcp/server.mjs', 'functions/mcp.js', 'netlify/functions/mcp.mjs'];
const transports = TRANSPORTS.filter((p) => existsSync(join(root, p)) && readFileSync(join(root, p), 'utf8').includes('handleRpc'));

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const scripts = pkg.scripts || {};
const hasSelftest = /--selftest/.test(readFileSync(join(root, 'mcp/server.mjs'), 'utf8'));
const hasVerifyDeploy = Boolean(scripts['verify:deploy']);
const indexChecked = (scripts['check:all'] || '').includes('check:mcp-index');
/** 평가셋 — 「도구를 제대로 고르나」를 검증하는 것. 이름에 eval 이 든 스크립트로 봅니다. */
const evalScripts = Object.keys(scripts).filter((k) => /eval/i.test(k));
/** 평가셋 규모 — 기준선 파일에서 셉니다(개수를 손으로 적으면 또 낡습니다). */
const evalBaselinePath = join(root, 'scripts/eval-mcp.baseline.json');
const evalCases = existsSync(evalBaselinePath)
  ? (JSON.parse(readFileSync(evalBaselinePath, 'utf8')).passing || []).length
  : 0;
const evalInCheckAll = (scripts['check:all'] || '').includes('eval:mcp');

const candTotal = ELEMENTS.reduce((n, e) => n + e.candidates.length, 0);
const doneCount = ELEMENTS.filter((e) => e.implemented).length;
const listNames = (arr, n = 3) => arr.slice(0, n).map((x) => x.name || x).join(' · ') + (arr.length > n ? ` 외 ${arr.length - n}` : '');

/**
 * 기준 — `verdict` 는 위에서 잰 값으로 갈립니다(문장 안 숫자도 전부 잰 값입니다).
 *   ok 양호 · warn 주의 · gap 미흡.
 */
const CRITERIA = [
  {
    key: 'elements',
    label: '3요소(Tools·Resources·Prompts) 커버리지',
    source: '8~9장 — MCP 입문 · 서버 설계',
    verdict: doneCount === 3 ? 'ok' : 'warn',
    finding: doneCount === 3
      ? `3요소를 모두 냅니다 — Tools ${TOOLS.length} · Resources ${RESOURCES.length}(+템플릿 ${RESOURCE_TEMPLATES.length}) · Prompts ${PROMPTS.length}. 선언(capabilities)과 처리부가 ${declared.join('·')} 로 일치하고, 어긋나면 이 생성기가 멈춥니다. 아직 못 꺼내는 것은 ${candTotal}건이고 전부 **JS 모듈이 아닌 파일**입니다(서버에 파일 시스템이 없습니다).`
      : `3요소 중 ${doneCount}만 냅니다 — Tools ${TOOLS.length}개. 처리부가 없는 요소가 있고, 이미 레포에 있어 그대로 감쌀 수 있는 후보가 ${candTotal}건 대기 중입니다.`,
    fix: doneCount === 3
      ? '남은 후보는 감싸기만으로는 안 됩니다 — .txt·.css 를 .js 로 내리는 생성기를 하나 더 만들어야 서버가 읽을 수 있습니다(fs 를 쓰면 배포된 /mcp 가 통째로 죽습니다).'
      : '읽기 전용 산출물(llms.txt·토큰 딕셔너리)은 Tool 보다 Resource 가 맞습니다. 프롬프트 가이드·스킬을 Prompts 로 내면 Claude Code 밖에서도 같은 절차를 씁니다.',
  },
  {
    key: 'transport',
    label: '전송 계층과 도구 로직 분리',
    source: '10~11장 — 서버 구축 · 확장',
    verdict: transports.length >= 2 ? 'ok' : 'warn',
    finding: `도구 로직은 mcp/tools.mjs 한 곳이고 진입점 ${transports.length}개(${transports.join(' · ')})가 같은 handleRpc 를 씁니다 — stdio 와 HTTP 가 갈리지 않습니다.`,
    fix: '유지. 새 진입점을 더할 때도 handleRpc 를 그대로 부르세요.',
  },
  {
    key: 'naming',
    label: '도구 설명이 “언제 고르나”를 말하나',
    source: '9장 — 도구 이름 · 설명 설계',
    verdict: thinDesc.length === 0 ? 'ok' : 'warn',
    finding: thinDesc.length
      ? `설명 평균 ${avgDesc}자. 다만 ${thinDesc.length}개가 80자 미만입니다 — ${listNames(thinDesc)}(${descLens[0].len}자). 역할이 겹치는 도구(plan_screen · lookup_term · get_component)와 어떻게 갈리는지가 설명에 없어 에이전트가 첫 수를 잘못 고를 수 있습니다.`
      : `설명 평균 ${avgDesc}자 · 가장 짧은 것도 ${descLens[0].len}자(${descLens[0].name}). 역할이 겹치는 도구들은 설명에 **“언제 이걸 고르나 / 대신 무엇을 부르나”** 를 적어 첫 수를 가릅니다.`,
    fix: thinDesc.length
      ? '짧은 설명에 “언제 이걸 고르나 / 대신 무엇을 부르나”를 한 줄씩 넣기.'
      : '유지. ⚠ 설명은 길수록 좋은 것이 아닙니다 — tools/list 는 매 대화에 실립니다(지금 전체 7KB 남짓).',
  },
  {
    key: 'schema',
    label: '입력 스키마가 규칙을 강제하나',
    source: '6장 구조화 출력 · 9장 스키마 설계',
    verdict: looseChoice.length === 0 ? 'ok' : 'warn',
    finding: looseChoice.length
      ? `${strict.length}/${TOOLS.length} 도구가 additionalProperties:false 로 닫혀 있습니다. 그런데 ${looseChoice.length}개(${listNames(looseChoice)})는 인자가 둘 이상인데 required 가 비어 있어 “id 또는 name 중 하나” 규칙이 스키마가 아니라 설명 문장에만 있습니다(인자가 모두 선택인 것 자체는 위반이 아닙니다 — 무인자 모드가 정의된 도구는 세지 않습니다).`
      : `${strict.length}/${TOOLS.length} 도구가 additionalProperties:false 로 닫혀 있고, “둘 중 하나” 규칙이 있는 ${choiceEnforced.length}개(${listNames(choiceEnforced)})는 anyOf 로 **스키마가 막습니다** — 설명 문장이 아니라. 인자가 모두 선택인 도구(list_*·where_used)는 무인자 모드가 정의돼 있어 위반이 아닙니다.`,
    fix: looseChoice.length
      ? 'anyOf/oneOf 로 “적어도 하나”를 스키마에 적기 — 지금은 빈 인자로 불러 오류를 받아야 알게 됩니다.'
      : '유지. 새 도구가 “A 또는 B” 를 요구하면 설명에만 적지 말고 anyOf 로 함께 막으세요.',
  },
  {
    key: 'payload',
    label: '응답이 컨텍스트 예산 안에 드나',
    source: '17장 — 컨텍스트 관리',
    verdict: heavy.length === 0 ? 'ok' : 'gap',
    finding: heavy.length
      ? `필수 인자 없이 부를 수 있는 ${measured.length}개 중 ${heavy.length}개가 한 번에 20KB(≈5k토큰)를 넘습니다 — ${measured.slice(0, 3).map((s) => `${s.name} ${s.kb}(${s.tok})`).join(' · ')}. 가장 큰 ${measured[0] ? measured[0].name : ''} 는 인자 없이 부르면 한 번에 ${measured[0] ? measured[0].tok : ''} 입니다.`
      : `필수 인자 없이 부를 수 있는 ${measured.length}개 **전부** 20KB(≈5k토큰) 안입니다 — 가장 큰 ${measured[0] ? `${measured[0].name} ${measured[0].kb}(${measured[0].tok})` : ''}. 목록·토큰 도구는 기본이 요약·색인이고, 전부는 detail:"full" · section:"all" 로 **부르는 쪽이 고릅니다.**`,
    fix: heavy.length
      ? 'plan_screen 처럼 “필요한 것만 주고 id 로 다시 받게” 하는 방향. 목록 도구에 요약/상세 모드를 두면 첫 호출이 가벼워집니다.'
      : '유지. 새 도구를 더할 때도 “인자 없이 부른 응답”이 이 선 안에 들어오는지 eval:mcp 의 budget-no-args 가 봅니다.',
  },
  {
    key: 'narrow',
    label: '응답을 좁힐 손잡이가 있나',
    source: '9장 — 응답 형식 제어',
    verdict: heavyNoKnob.length === 0 ? 'ok' : 'gap',
    finding: heavyNoKnob.length
      ? `무거운 도구 ${heavy.length}개 중 ${heavyNoKnob.length}개는 인자가 아예 없어 전부 아니면 전무입니다 — ${listNames(heavyNoKnob)}. 같은 레포의 get_xaml_tokens 는 section 열거형으로 부분만 주는데, 같은 토큰을 웹 쪽에서 주는 get_design_tokens 에는 그 손잡이가 없습니다.`
      : `전부 아니면 전무인 도구가 없습니다 — 목록은 detail·kind·group·query 로, 토큰은 section 으로 좁힙니다. 인자 없이 부르면 **색인**이 오고, 색인은 무엇이 더 있는지와 다음에 부를 호출을 함께 말합니다(덜 주면서 덜 준다고 말하지 않는 것이 가장 나쁩니다).`,
    fix: heavyNoKnob.length
      ? 'get_design_tokens 에 section(colors|typography|spacing|…) 붙이기 — 답은 이미 옆 도구에 있습니다. list_* 에는 group · kind 필터.'
      : '유지. 손잡이를 더할 때는 **스키마와 설명에도** 올리세요 — 에이전트가 보는 것은 tools/list 뿐입니다.',
  },
  {
    key: 'structured',
    label: '구조화 출력(outputSchema · structuredContent)',
    source: '6장 구조화 출력 — 배점 20%',
    verdict: withOutputSchema.length > 0 || hasStructured ? 'ok' : 'warn',
    finding: withOutputSchema.length === TOOLS.length && hasStructured
      ? `${withOutputSchema.length}/${TOOLS.length} 도구가 outputSchema 를 선언하고 structuredContent 로도 돌려줍니다(text 는 그대로 함께 냅니다 — 모르는 클라이언트에게는 그쪽이 본문입니다). required 는 분기 전부가 공통으로 내는 키에만 겁니다 — 한 분기라도 어기면 클라이언트가 응답 전체를 버립니다.`
      : `outputSchema 를 가진 도구 ${withOutputSchema.length}개 · structuredContent ${hasStructured ? '사용' : '미사용'}. ${TOOLS.length}개 전부 JSON 을 문자열로 말아 text 한 덩이로 돌려줍니다 — 받는 쪽이 파싱해야 하고, 응답 모양이 바뀌어도 아무도 못 잡습니다.`,
    fix: withOutputSchema.length === TOOLS.length && hasStructured
      ? '유지. 응답 모양을 바꿀 때 스키마도 같이 고치세요 — eval:mcp 의 structured-output 이 선언과 실제 반환을 대조합니다.'
      : '스펙 2025-06-18 의 outputSchema + structuredContent 로 올리기. 최소한 자주 쓰는 get_component · where_used 부터.',
  },
  {
    key: 'annotations',
    label: '도구 어노테이션(읽기 전용 · 파괴적 표식)',
    source: '7장 Tool Use · 18장 휴먼 인 더 루프',
    verdict: withAnnotations.length === TOOLS.length ? 'ok' : 'warn',
    finding: withAnnotations.length === TOOLS.length
      ? `${withAnnotations.length}/${TOOLS.length} 도구가 readOnlyHint:true · destructiveHint:false 를 답니다. 쓰기 경로는 ${hasWritePath ? '있습니다(값을 다시 보세요)' : '하나도 없습니다'} — 힌트가 사실과 맞습니다. 값은 한 곳에서 붙이므로 나중에 쓰기 도구가 생기면 **그 하나만** 달라져 눈에 띕니다.`
      : `annotations 를 단 도구 ${withAnnotations.length}/${TOOLS.length}. 쓰기 경로는 ${hasWritePath ? '있습니다' : '하나도 없습니다'} — 즉 전부 읽기 전용인데 readOnlyHint 로 그 사실을 말하지 않습니다. 클라이언트는 안전한 도구도 위험한 도구와 같게 다룹니다.`,
    fix: withAnnotations.length === TOOLS.length
      ? '⚠ 힌트는 **보증이 아닙니다** — 클라이언트가 이걸 믿고 자동 승인을 넓힙니다. 쓰기를 하는 도구를 더하면 그 도구의 값을 반드시 바꾸세요.'
      : '전 도구에 readOnlyHint:true · destructiveHint:false 달기. 한 줄이고, 나중에 쓰기 도구가 생겼을 때 그 하나만 눈에 띕니다.',
  },
  {
    key: 'errors',
    label: '오류가 다음 수를 알려주나',
    source: '9장 오류 설계 · 18장 신뢰성',
    verdict: errSites.length === 0 || errWithNext.length === errSites.length ? 'ok' : 'warn',
    finding: errWithNext.length === errSites.length
      ? `isError 로 돌려주는 자리 ${errSites.length}곳 **전부** 다음에 부를 도구를 구체적인 호출 형태로 지목합니다(못 찾은 이름에는 근접 후보도 함께 냅니다). 모르는 도구 이름을 부르면 가진 도구 목록을 돌려줍니다.`
      : `isError 로 돌려주는 자리 ${errSites.length}곳 중 ${errWithNext.length}곳만 다음에 부를 도구를 말합니다. “컴포넌트를 찾을 수 없습니다”로 끝나면 에이전트는 이름을 바꿔 가며 다시 부릅니다 — 옆에 search_components 가 있는데도.`,
    fix: errWithNext.length === errSites.length
      ? '유지. 오류 본문은 **구조가 아니라 읽을 문장**으로 둡니다 — structuredContent 로 감싸면 받는 쪽이 실패를 데이터로 오해합니다.'
      : '못 찾은 오류에 근접 후보 3건과 부를 도구 이름을 함께 싣기.',
  },
  {
    key: 'protocol',
    label: '프로토콜 처리(initialize 협상 · ping · 알림)',
    source: '8장 — MCP 프로토콜',
    verdict: echoesProtocol ? 'warn' : 'ok',
    finding: echoesProtocol
      ? `ping 응답 ${handlesPing ? '있음' : '없음'} · notifications/* 는 응답 없이 넘깁니다(맞습니다). 다만 initialize 가 클라이언트가 보낸 protocolVersion 을 **그대로 되돌려줍니다** — 우리가 모르는 버전을 말해도 안다고 답하는 셈이라 협상이 아닙니다.`
      : `ping 응답 ${handlesPing ? '있음' : '없음'} · notifications/* 는 응답 없이 넘깁니다(맞습니다). initialize 는 **아는 버전 목록과 대조**해 협상합니다 — 모르는 버전을 보내오면 우리가 아는 ${DEFAULT_PROTOCOL} 을 내려 클라이언트가 맞추게 합니다.`,
    fix: echoesProtocol
      ? `서버가 아는 버전(${DEFAULT_PROTOCOL})만 돌려주고, 모르는 버전이면 그 값을 내려 클라이언트가 맞추게 하기.`
      : '유지. 새 버전을 지원하면 SUPPORTED_PROTOCOLS 에 더하세요 — 목록에 없는 값은 협상에서 떨어집니다.',
  },
  {
    key: 'verify',
    label: '배포된 서버가 쓸 수 있는 상태인지 확인하나',
    source: '18장 신뢰성 · 21장 CI/CD',
    verdict: hasVerifyDeploy && indexChecked ? 'ok' : 'warn',
    finding: `셀프테스트 ${hasSelftest ? '있음' : '없음'} · verify:deploy 가 프로덕션 엔드포인트를 실제로 호출${hasVerifyDeploy ? '합니다' : '하지 않습니다'} · 이 대시보드의 최신성도 check:all 에 ${indexChecked ? '들어 있습니다' : '없습니다'}. 로컬 검사가 전부 통과해도 배포된 함수는 죽을 수 있다는 걸 한 번 겪고 만든 장치입니다.`,
    fix: '유지. 도구를 더해도 verify:deploy 가 목록을 서버에서 받아 전수로 부르는 성질은 그대로 두세요.',
  },
  {
    key: 'eval',
    label: '도구 선택을 검증하는 평가셋',
    source: '9장 평가 주도 개선 · 24~30장 시나리오',
    verdict: evalScripts.length > 0 ? 'ok' : 'gap',
    finding: evalScripts.length
      ? `평가 스크립트 ${evalScripts.length}개 · 항목 ${evalCases}건(npm run eval:mcp${evalInCheckAll ? ' — check:all 에 포함' : ''}). 「투망 관제 화면 만들어줘」가 library-dragnet 에 닿는지, 공용이 없는 말이 **없다고** 답하는지, 인자 없이 부른 응답이 예산 안인지를 기준선과 견줍니다. 모델을 부르지 않으므로 오프라인·결정적입니다.`
      : `평가 스크립트 ${evalScripts.length}개. 도구가 도는지는(selftest · verify:deploy) 보지만 “이 요청에 에이전트가 plan_screen 을 먼저 부르는가” 같은 **고르는 능력**은 아무도 안 봅니다. 설명·스키마를 고칠 때 좋아졌는지 나빠졌는지 알 방법이 없습니다.`,
    fix: evalScripts.length
      ? '⚠ 이 평가셋은 **모델이 실제로 그 도구를 고르는지까지는 못 봅니다** — 데이터가 닿는지까지입니다. 항목을 늘릴 때 기대를 낮추려고 known 을 늘리지 마세요.'
      : '요청 20개 정도에 기대 호출 순서를 적은 작은 평가셋 만들기 — 설명 문구를 바꿀 때마다 돌릴 것.',
  },
];

const AUDIT = {
  source: 'CCA-F(Claude Certified Architect – Foundations) 교재 구성 — 4부 툴과 MCP(7~14장, 배점 18%) · 3부 구조화 출력(20%) · 6부 컨텍스트와 신뢰성(15%)',
  /** ⚠ 자기 채점입니다 — 이 줄이 없으면 12/12 가 「검증됐다」로 읽힙니다. */
  caveat: '교재 본문은 유료라 **목차·도메인 배점까지만** 봤고, 항목은 그 장 구성에 MCP 스펙(2025-06-18)을 붙여 우리가 폈습니다. 자기 채점이므로 「항목을 잘 골랐나」는 이 표가 답하지 못합니다. 판정과 수치는 기계가 재지만, **무엇을 잴지 고른 것은 사람**입니다.',
  summary: {
    ok: CRITERIA.filter((c) => c.verdict === 'ok').length,
    warn: CRITERIA.filter((c) => c.verdict === 'warn').length,
    gap: CRITERIA.filter((c) => c.verdict === 'gap').length,
    total: CRITERIA.length,
  },
  criteria: CRITERIA,
  sizes: measured,
};

const body = `/**
 * MCP 현황 — **생성물입니다. 손으로 고치지 마세요.**
 *   만든 것: node mcp/gen-mcp-index.mjs   (검사: --check · npm run check:all 에 포함)
 *   근거: mcp/tools.mjs 의 TOOLS 배열과 handleRpc 처리부 · mcp/README.md 의 엔드포인트.
 *
 * ⚠ 개수·구현 여부는 **기계가** 셉니다(도구를 더하면 여기도 따라옵니다).
 *   후보 목록만 사람이 정하고, 그건 생성기 안의 CANDIDATES 에 있습니다 —
 *   「이게 Resource 로 나갈 만한가」는 판단이라 기계가 못 정합니다.
 */
export const MCP_SERVER = ${JSON.stringify({ ...SERVER_INFO, endpoint: ENDPOINT, declared, handled }, null, 2)};

export const MCP_ELEMENTS = ${JSON.stringify(ELEMENTS, null, 2)};

/**
 * 교재(CCA-F) 구성 대조 — **판정문의 숫자까지 생성기가 잽니다**(응답 크기는 도구를 실제로 호출해 측정).
 *   사람이 정하는 것은 기준과 처방뿐이고, 그건 생성기 안 CRITERIA 에 있습니다.
 */
export const MCP_AUDIT = ${JSON.stringify(AUDIT, null, 2)};
`;

const outPath = join(root, OUT);
const prev = existsSync(outPath) ? readFileSync(outPath, 'utf8') : '';
if (checkOnly) {
  if (prev !== body) {
    console.error(`[gen-mcp-index] ❌ ${OUT} 이 mcp/tools.mjs 와 어긋납니다. node mcp/gen-mcp-index.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.log(`[gen-mcp-index] ✅ ${OUT} 최신`);
} else {
  writeFileSync(outPath, body, 'utf8');
  const done = ELEMENTS.filter((e) => e.implemented).length;
  console.log(`[gen-mcp-index] ✅ ${OUT} — 3요소 중 ${done} 구현 · 도구 ${TOOLS.length}개 · 교재 대조 양호 ${AUDIT.summary.ok} · 주의 ${AUDIT.summary.warn} · 미흡 ${AUDIT.summary.gap}`);
  ELEMENTS.filter((e) => !e.implemented).forEach((e) => {
    console.log(`  ▸ ${e.label} 미구현 (${e.method} 처리부 없음) — 후보 ${e.candidates.length}건`);
  });
}
