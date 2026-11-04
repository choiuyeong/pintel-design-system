#!/usr/bin/env node
/**
 * Pintel Design System — MCP Server (stdio, JSON-RPC 2.0, newline-delimited)
 *
 * 로컬 Claude Code 연결용 stdio 서버입니다. 도구/데이터 로직은 tools.mjs 공유.
 * 원격(다른 사람의 Claude Code) 연결은 HTTP 엔드포인트(netlify/functions/mcp.mjs)를 사용하세요.
 *
 * 3요소: Tools(11) · Resources(pintel://…) · Prompts(screen-design 등) — 목록은 mcp/README.md.
 * 셀프테스트:  node server.mjs --selftest
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  TOOLS, callTool, allComponentEntries, designTokens, handleRpc, withScreenshot,
  RESOURCES, RESOURCE_TEMPLATES, PROMPTS, readResource, getPrompt,
} from './tools.mjs';

// 화면 캡처는 public/screens 에서 읽습니다 — HTTP 진입점은 같은 파일을 배포물(dist/screens)에서 읽습니다.
const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const loadShot = async (path) => { try { return new Uint8Array(await readFile(join(PUBLIC, path))); } catch { return null; } };

// ───────────────────────── 셀프테스트 ─────────────────────────
if (process.argv.includes('--selftest')) {
  const comps = allComponentEntries();
  console.error('[selftest] tools         :', TOOLS.map((t) => t.name).join(', '));
  console.error('[selftest] component count:', comps.length, '(documented:', comps.filter((c) => c.documented).length + ')');
  console.error('[selftest] get Button     :', JSON.stringify(callTool('get_component', { name: 'Button' })).slice(0, 100), '...');
  console.error('[selftest] search "tab"   :', JSON.parse(callTool('search_components', { query: 'tab' }).content[0].text).count, 'matches');
  const tk = designTokens();
  const colorCount = Object.values(tk.colors).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0);
  console.error('[selftest] token colors   :', colorCount, '(primary:', tk.colors.primary.length,
    'status:', tk.colors.status.length, 'accent:', tk.colors.accent.length, 'neutral:', tk.colors.neutral.length + ')');
  console.error('[selftest] token primary  :', tk.colors.primary[0].value, '(expect #0066FF)');
  console.error('[selftest] typography     :', tk.typography.length, 'styles; spacing foundation:', tk.spacing.foundation.length);
  const semSlots = Object.keys(tk.semantic);
  const semCount = Object.values(tk.semantic).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0);
  console.error('[selftest] semantic tokens :', semCount, 'in', semSlots.length, 'slots (' + semSlots.join('/') + '); primary[0]:', tk.semantic.primary[0].value, '(expect #0066FF)');
  // 자료·템플릿 — **목록에 있는 것을 전부 실제로 읽고 만들어 봅니다.**
  //  목록만 내면 「있다」로 보이고 부를 때서야 죽습니다(이 레포가 배포에서 한 번 겪은 실패 모양).
  let resFail = 0;
  for (const r of RESOURCES) {
    try {
      const kb = Math.round(readResource(r.uri).contents[0].text.length / 1024);
      console.error(`[selftest] resource      : ${r.uri} — ${kb}KB`);
    } catch (e) { resFail++; console.error(`[selftest] resource ✗    : ${r.uri} — ${e.message}`); }
  }
  // 템플릿 URI 는 **목록 자료에서 첫 건을 받아** 부릅니다(여기에 화면 id 를 적어 두면 그 화면을 지울 때 낡습니다).
  if (RESOURCE_TEMPLATES.length) {
    let line = '(목록 없음)';
    try {
      const first = JSON.parse(readResource('pintel://screens').contents[0].text).items[0];
      line = `${first.uri} — ${readResource(first.uri).contents[0].text.length} chars`;
    } catch (e) { resFail++; line = `✗ ${e.message}`; }
    console.error('[selftest] resource tmpl :', line);
  }
  let promptFail = 0;
  for (const p of PROMPTS) {
    const args = {};
    for (const a of (p.arguments || [])) if (a.required) args[a.name] = '(확인용)';
    try {
      const lines = getPrompt(p.name, args).messages[0].content.text.split('\n').length;
      console.error(`[selftest] prompt        : ${p.name} — ${lines}줄`);
    } catch (e) { promptFail++; console.error(`[selftest] prompt ✗      : ${p.name} — ${e.message}`); }
  }
  const caps = Object.keys(handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }).result.capabilities);
  console.error('[selftest] capabilities  :', caps.join(', '), `(resources ${RESOURCES.length} · prompts ${PROMPTS.length})`);
  if (resFail || promptFail) {
    console.error(`[selftest] ❌ 자료 ${resFail}건 · 템플릿 ${promptFail}건 실패`);
    process.exit(1);
  }
  process.exit(0);
}

// ───────────────────────── JSON-RPC over stdio ─────────────────────────
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

let buffer = '';
// 그림 읽기가 비동기라 응답을 **한 줄씩 차례로** 냅니다(순서를 섞지 않으려고 한 줄로 이어 붙입니다).
let queue = Promise.resolve();
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { continue; }
    queue = queue.then(async () => {
      const res = await withScreenshot(handleRpc(msg), loadShot);
      if (res) send(res);
    });
  }
});
process.stdin.on('end', () => { queue.then(() => process.exit(0)); });
process.stderr.write('[pintel-ds-mcp] ready (stdio)\n');
