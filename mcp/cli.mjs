#!/usr/bin/env node
/**
 * Pintel Design System — CLI (터미널에서 디자인 시스템 맥락 받기)
 *
 * 왜 있나: MCP 클라이언트가 붙지 않은 에이전트(다른 레포 · CI · 스크립트 · MCP 를 못 쓰는 도구)도 **터미널은 있습니다.**
 *   근거: docs/atlassian-cli-reference.md(다른 디자인 시스템 팀의 CLI 글 · 회사 이름 · 수치는 그 문서에만).
 *
 * ⚠ **도구를 다시 구현하지 않고, 인자를 고르는 판정도 하지 않습니다** — mcp/tools.mjs 의 callTool · whereArgsOf 를 그대로 부릅니다
 *   (MCP stdio · Cloudflare · Netlify 와 같은 모듈). CLI 에 정규식 · 접두사 목록을 두면 통로가 갈라집니다(처음 판: where LAYOUT.frame 이 CLI 0 · MCP 70 — 코치 K-31).
 *   판정 일치는 eval cli-mcp-parity(표본은 색인에서 뽑음)가 봅니다.
 *
 * 쓰는 법:  npm run ds -- <명령> [인자] [--json]
 *   search <말>            공용 · 화면 · 용어 · 문서 · 토큰을 한 순위로(search_docs)
 *   doc <ref>              문서 결과의 절 전문(search_docs ref)
 *   component <id|이름>    공용 · 화면 문서 + 공용 코드 + derivedProps(get_component)
 *   plan <만들 것>         출발 화면 · 필요한 공용(plan_screen)
 *   term <기획 말>         기획 용어 → 공용 화면(lookup_term)
 *   tokens [section]       토큰(get_design_tokens · 없으면 색인)
 *   xaml [section]         WPF 토큰(get_xaml_tokens)
 *   where <토큰|컴포넌트>   영향 화면(where_used · SP[12] · T.primary 는 토큰, 그 밖은 컴포넌트)
 *   contrast <전경> <배경>  WCAG 대비(check_contrast)
 *   audit <파일...>        토큰 밖 값 감사(audit_code · 파일을 읽어서)
 *   batch '<JSON 배열>'    여러 조회를 한 번에 — [["component","button-primary"],["tokens","spacing"]] (stdin 도 됨)
 *   tools                  MCP 도구 이름 그대로 부르기 목록 · call <도구> '<JSON 인자>'
 *   --json                 에이전트 · 스크립트용(한 줄 JSON). 없으면 사람용(들여쓴 JSON + 「다음」 명령).
 *
 * 「다음」: 도구 응답의 next(MCP 호출 문법 — get_component({id:"x"}))를 **이 CLI 명령으로 바꿔** 함께 냅니다 —
 *   에이전트가 스킬 · --help 를 다시 읽지 않고 이어서 부르게(그 글의 「follow-up commands in results」).
 */
import { readFileSync } from 'node:fs';
import { callTool, TOOLS, warmKnowledge, whereArgsOf } from './tools.mjs';

const argv = process.argv.slice(2);
const JSON_OUT = argv.includes('--json');
const args = argv.filter((a) => a !== '--json');

const CMD = {
  search: (q) => ['search_docs', { query: q.join(' ') }],
  doc: (q) => ['search_docs', { ref: q.join(' ') }],
  // id 로 먼저 부르고 못 찾으면 같은 값을 name 으로 한 번 더(run 의 재시도) — 판정(별칭 매칭)은 도구가 합니다. 「badge」 「checkbox」 가 처음엔 id 로만 가 실패했음(K-31).
  component: (q) => ['get_component', q.length === 1 ? { id: q[0] } : { name: q.join(' ') }],
  plan: (q) => ['plan_screen', { intent: q.join(' ') }],
  term: (q) => ['lookup_term', q.length ? { term: q.join(' ') } : {}],
  tokens: (q) => ['get_design_tokens', q[0] ? { section: q[0] } : {}],
  xaml: (q) => ['get_xaml_tokens', q[0] ? { section: q[0] } : {}],
  where: (q) => ['where_used', whereArgsOf(q[0])],
  contrast: (q) => ['check_contrast', { foreground: q[0], background: q[1] }],
  audit: (q) => ['__audit', q],
  call: (q) => [q[0], q[1] ? JSON.parse(q[1]) : {}],
};

/** MCP 호출 문법을 CLI 명령으로 — 응답의 next · 오류 안내가 MCP 를 전제로 쓰여 있어 터미널 에이전트가 그대로 따라 할 수 있게. */
// 셸 인자 감싸기 — 문서 ref 에는 공백 · ** · › 가 들어 있어 그대로 치면 쪼개지거나 파일 이름 패턴(*)으로 풀립니다.
const sh = (v) => (/[^\w.\-[\]#/가-힣]/.test(String(v ?? '')) ? `'${String(v).replace(/'/g, `'\\''`)}'` : String(v ?? ''));
const CLI_OF = {
  search_docs: (a) => (a.ref ? `npm run ds -- doc ${sh(a.ref)}` : `npm run ds -- search ${sh(a.query ?? '')}`),
  get_component: (a) => `npm run ds -- component ${sh(a.id ?? a.name ?? '')}`,
  plan_screen: (a) => `npm run ds -- plan ${sh(a.intent ?? '')}`,
  lookup_term: (a) => `npm run ds -- term ${sh(a.term ?? '')}`,
  get_design_tokens: (a) => `npm run ds -- tokens ${a.section ?? ''}`,
  get_xaml_tokens: (a) => `npm run ds -- xaml ${a.section ?? ''}`,
  where_used: (a) => `npm run ds -- where ${a.token ?? a.component ?? a.screen ?? ''}`,
  check_contrast: (a) => `npm run ds -- contrast ${a.foreground ?? ''} ${a.background ?? ''}`,
  audit_code: () => 'npm run ds -- audit <파일>',
};
function nextToCli(text) {
  const out = [];
  for (const m of String(text).matchAll(/\b([a-z_]+)\(\{([^)]*)\}\)/g)) {
    const f = CLI_OF[m[1]];
    if (!f) continue;
    const a = {};
    for (const kv of m[2].matchAll(/([a-zA-Z]+)\s*:\s*"([^"]*)"/g)) a[kv[1]] = kv[2];
    const cmd = f(a).trim();
    // 실행할 수 없는 명령은 내지 않습니다 — 자리표시(<위 id>)는 셸에서 입력 재지정이 되고, 인자가 빈 명령은 엉뚱한 결과를 냅니다(K-31).
    //   에이전트는 지시를 글자 그대로 따르므로 차라리 안 내는 편이 낫습니다. audit 은 파일을 받는 명령이라 예외 없이 빠집니다.
    if (/[<>]/.test(cmd) || Object.values(a).every((x) => !String(x).trim())) continue;
    out.push(cmd);
  }
  return [...new Set(out)];
}

// 감사 — 파일을 읽어 audit_code 를 부릅니다. 한 번에 40,000자까지라(도구 한도) 긴 파일은 줄 단위로 나눠 부르고
//   줄 번호를 원래 파일 기준으로 되돌립니다. 판정은 도구가 합니다(여기서 다시 판정하지 않음) — 나누기 · 합치기만.
function auditFiles(files) {
  const all = [];
  const sum = {};
  for (const f of files) {
    const lines = readFileSync(f, 'utf8').split(/\r?\n/);
    let start = 0;
    while (start < lines.length) {
      let end = start, len = 0;
      while (end < lines.length && len + lines[end].length + 1 <= 38000) { len += lines[end].length + 1; end += 1; }
      if (end === start) end = start + 1;   // 한 줄이 한도보다 길면 그 줄만(잘라서)
      const r = callTool('audit_code', { code: lines.slice(start, end).join('\n').slice(0, 40000) });
      const d = r.structuredContent ?? JSON.parse(r.content?.[0]?.text || '{}');
      for (const x of d.findings || []) all.push({ file: f, ...x, line: x.line + start });
      for (const [k, v] of Object.entries(d.summary || {})) sum[k] = (sum[k] || 0) + v;
      start = end;
    }
  }
  return {
    ok: true, tool: 'audit_code', args: { files },
    data: { summary: sum, findings: all.slice(0, 200), truncated: Math.max(0, all.length - 200), note: '파일을 38,000자 단위로 나눠 audit_code 를 부른 합계 · 한 조각 안 표시는 도구가 80건까지라 summary 가 정확한 수 · 레포 안 정본은 npm run check:tokens --strict' },
    next: ['npm run ds -- tokens spacing', 'npm run ds -- tokens semantic'],
  };
}

function run(cmd, rest) {
  if (cmd === 'audit') { try { return auditFiles(rest); } catch (e) { return { ok: false, tool: 'audit_code', error: e.message }; } }
  const make = CMD[cmd];
  if (!make) return { ok: false, error: `모르는 명령: ${cmd} — 명령: ${[...Object.keys(CMD), 'batch', 'tools'].join(' · ')}` };
  let tool, targs;
  try { [tool, targs] = make(rest); } catch (e) { return { ok: false, error: `인자 오류: ${e.message}` }; }
  if (tool === 'search_docs') warmKnowledge();
  let r;
  try {
    r = callTool(tool, targs);
    if (r.isError && tool === 'get_component' && targs.id) { const r2 = callTool(tool, { name: targs.id }); if (!r2.isError) { r = r2; targs = { name: targs.id }; } }
  } catch (e) { return { ok: false, tool, error: e.message }; }
  const text = r.content?.[0]?.text ?? '';
  let data = r.structuredContent ?? null;
  if (!data) { try { data = JSON.parse(text); } catch { data = text; } }
  // 다음 호출은 응답 맨 위(next · nextSteps)와 검색 결과마다(hits[].next — 문서 결과의 ref 전문) 있습니다.
  const nextSrc = typeof data === 'object' && data ? [data.next, data.nextSteps, ...(data.hits || []).map((h) => h.next)].flat().filter(Boolean).join('\n') : text;
  const next = nextToCli(r.isError ? text : nextSrc);
  // 구조로 오는 다음 대상 — 화면 설계의 출발 화면 · 용어의 대응 화면 id 로 다음 명령을 만듭니다(문장 속 호출만 보면 비어 있었음).
  if (tool === 'plan_screen' && Array.isArray(data?.startFrom)) for (const sf of data.startFrom.slice(0, 2)) next.push(`npm run ds -- component ${sf.id}`);
  if (tool === 'lookup_term' && Array.isArray(data?.matches)) for (const m of data.matches.slice(0, 1)) for (const id of (m.maps || []).slice(0, 2)) next.push(`npm run ds -- component ${id}`);
  return { ok: !r.isError, tool, args: targs, data, next: [...new Set(next)] };
}

function print(res) {
  if (JSON_OUT) { process.stdout.write(`${JSON.stringify(res)}\n`); return; }
  if (!res.ok && res.error) { process.stdout.write(`✖ ${res.error}\n`); return; }
  const body = typeof res.data === 'string' ? res.data : JSON.stringify(res.data, null, 2);
  process.stdout.write(`${res.ok ? '' : '✖ '}${body}\n`);
  if (res.next?.length) process.stdout.write(`\n다음:\n${res.next.map((n) => `  ${n}`).join('\n')}\n`);
}

const [cmd, ...rest] = args;
if (!cmd || cmd === 'help' || cmd === '--help') {
  process.stdout.write(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\*\n?/, '').replace(/^ \* ?/gm, ''));
  process.exit(0);
}
if (cmd === 'tools') {
  print({ ok: true, data: TOOLS.map((t) => `${t.name} — ${t.annotations?.title || ''}`), next: ['npm run ds -- call <도구> \'{"인자":"값"}\''] });
} else if (cmd === 'batch') {
  // 여러 조회를 한 번에 — 그 글: 에이전트가 왕복을 반복해 batch 로 남은 오버헤드를 50% 더 줄임.
  const raw = rest.length ? rest.join(' ') : readFileSync(0, 'utf8');
  let list;
  try { list = JSON.parse(raw); } catch (e) { print({ ok: false, error: `batch 는 JSON 배열입니다 — 예: [["component","button-primary"],["tokens","spacing"]] (${e.message})` }); process.exit(1); }
  const results = list.map((item) => (Array.isArray(item) ? run(item[0], item.slice(1).map(String)) : { ok: false, error: '항목은 ["명령", 인자...] 배열' }));
  print({ ok: results.every((r) => r.ok), data: results.map(({ next, ...r }) => r), next: [...new Set(results.flatMap((r) => r.next || []))] });
  process.exit(results.every((r) => r.ok) ? 0 : 1);
} else {
  const res = run(cmd, rest);
  print(res);
  process.exit(res.ok ? 0 : 1);
}
