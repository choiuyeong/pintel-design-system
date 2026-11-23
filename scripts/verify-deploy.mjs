/**
 * 배포 검증 — **프로덕션을 실제로 찔러 봅니다.**
 *   실행: npm run verify:deploy            (프로덕션)
 *         npm run verify:deploy -- <url>   (프리뷰 URL 지정)
 *
 * 왜 필요한가: 2026-08-28 배포에서 사이트는 200 인데 **MCP 도구가 죽어 있었습니다.**
 *   `get_xaml_tokens({section:'radius'})` 가 "Cannot read properties of undefined" 로 실패했는데,
 *   원인은 도구 안의 섹션 목록이 5종에 멈춰 있어 새로 생긴 축을 부르면 정규식이 undefined 였던 것입니다.
 *   `check:all` 은 전부 통과했습니다 — **로컬 검사로는 배포된 함수의 런타임을 볼 수 없습니다.**
 *   그때는 사람이 손으로 curl 해서 발견했습니다. 손에 의존하면 다음엔 놓칩니다.
 *
 * 무엇을 보나 — "빌드가 올라갔나" 가 아니라 **"쓸 수 있나"** 입니다.
 *   ① 사이트·문서 인덱스가 200 인가
 *   ② MCP 도구가 **실제로 값을 돌려주는가**(isError·error 필드까지 확인)
 *   ③ get_xaml_tokens 의 **모든 섹션**이 응답하는가 — 섹션이 늘어날 때 여기가 자동으로 함께 늘어납니다
 *      (도구가 available 목록을 돌려주므로 이 스크립트에 목록을 적어 두지 않습니다.
 *       적어 두면 그 목록이 또 낡습니다 — 이 사고의 원인이 바로 그것이었습니다.)
 *   ④ 3요소 중 나머지 둘 — capabilities 선언 · resources 전수 읽기 · prompts 전수 생성.
 *      **여기도 목록을 서버에서 받아** 부릅니다. 자료 하나가 죽으면 클라이언트는 목록에 있는 것을
 *      붙이려다 실패하고, 그건 도구가 죽는 것과 똑같이 「올라갔지만 못 쓰는」 상태입니다.
 *
 * ⚠ 배포 직후 프로덕션 별칭 전파에 수십 초 걸릴 수 있습니다(첫 호출 not-found 가능).
 *   실패하면 잠시 뒤 다시 돌리세요.
 */
const BASE = (process.argv[2] || 'https://pintel-design-system.pages.dev').replace(/\/$/, '');
const MCP = `${BASE}/mcp`;

let fail = 0;
const line = (ok, label, note = '') => {
  if (!ok) fail += 1;
  console.log(`  ${ok ? '✅' : '❌'} ${label}${note ? ` — ${note}` : ''}`);
};

async function head(path) {
  try {
    const r = await fetch(`${BASE}${path}`);
    line(r.ok, `GET ${path}`, `${r.status}`);
  } catch (e) {
    line(false, `GET ${path}`, e.message);
  }
}

/** MCP 도구 호출 — 전송 실패·JSON-RPC error·isError·본문의 error 필드를 **모두** 실패로 봅니다.
 *   isError 만 보면 도구가 error 를 본문에 담아 200 으로 돌려주는 경우를 놓칩니다. */
async function callTool(name, args = {}) {
  const r = await fetch(MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`rpc: ${j.error.message}`);
  const text = j.result?.content?.[0]?.text ?? '';
  if (j.result?.isError) throw new Error(text.slice(0, 120));
  let parsed = null;
  try { parsed = JSON.parse(text); } catch { /* 도구가 평문을 주는 경우도 있습니다 */ }
  if (parsed?.error) throw new Error(String(parsed.error).slice(0, 120));
  return { text, parsed };
}

const guard = async (label, fn) => {
  try {
    const note = await fn();
    line(true, label, note);
  } catch (e) {
    line(false, label, e.message);
  }
};

console.log(`배포 검증 — ${BASE}`);
console.log('─'.repeat(78));

await head('/');
await head('/llms.txt');
await head('/llms-full.txt');

/**
 * SSE 스트림 GET — **200 이면 실패입니다.**
 *   streamable-HTTP 의 GET 은 서버→클라이언트 스트림을 여는 요청이고, 우리는 무상태라 줄 것이 없습니다.
 *   200 을 주면 클라이언트가 「열렸다가 즉시 끝났다」로 읽고 **1초마다 영원히 다시 붙습니다** —
 *   2026-09-18 에 하루 80,640건(무료 한도의 81%)으로 실측됐고, 한도를 넘으면 사이트는 멀쩡한 채
 *   `/mcp` 만 조용히 죽습니다. 즉 **증상이 눈에 안 보이는 고장**이라, 사람이 아니라 이 검사가 봐야 합니다.
 *   ⚠ 일반 GET(브라우저·모니터)은 200 이 맞습니다 — 둘을 함께 봅니다.
 */
await guard('mcp SSE GET 405 (재연결 폭주 방지)', async () => {
  const sse = await fetch(MCP, { headers: { Accept: 'text/event-stream' } });
  if (sse.status !== 405) {
    throw new Error(`SSE GET 이 ${sse.status} 입니다 — 405 가 아니면 클라이언트가 1초마다 재연결합니다`);
  }
  const plain = await fetch(MCP);
  if (!plain.ok) throw new Error(`일반 GET 헬스체크가 ${plain.status} 입니다`);
  return `SSE 405 · 헬스체크 ${plain.status} · Allow: ${sse.headers.get('allow') || '없음'}`;
});

await guard('mcp list_components', async () => {
  const { parsed } = await callTool('list_components');
  const n = parsed?.count ?? parsed?.components?.length;
  if (!n) throw new Error('컴포넌트가 0개입니다');
  return `${n}종`;
});

await guard('mcp list_templates', async () => {
  const { parsed } = await callTool('list_templates');
  const n = parsed?.count ?? parsed?.templates?.length;
  if (!n) throw new Error('화면이 0개입니다');
  return `${n}개`;
});

await guard('mcp get_design_tokens', async () => {
  const { text } = await callTool('get_design_tokens');
  if (text.length < 500) throw new Error(`응답이 너무 짧습니다(${text.length}자)`);
  return `${Math.round(text.length / 1024)}KB`;
});

// search_docs — 색인을 **전역에서** 만듭니다(≈60ms). 로컬 평가셋은 이걸 못 봅니다: 기동 한도·요청 CPU(무료 10ms)는
//   배포된 함수에서만 걸립니다. 그래서 질의 → 결과 → ref 로 전문까지 한 바퀴를 실제로 돕니다.
await guard('mcp search_docs (지식 검색 · 전문 가져오기)', async () => {
  const { parsed } = await callTool('search_docs', { query: '그림자 써도 돼?', kind: 'doc', limit: 1 });
  const hit = parsed?.hits?.[0];
  if (!hit) throw new Error('결과 0건 — 문서 조각(docs-chunks)이 번들에 안 실렸거나 색인이 비었습니다');
  const full = await callTool('search_docs', { ref: hit.id });
  if (!full.parsed?.text) throw new Error(`ref 전문이 비었습니다: ${hit.id}`);
  return `${parsed.count}건 · 전문 ${full.parsed.text.length}자`;
});

// 화면 그림 — 그림 바이트는 **진입점이** 정적 자산에서 읽어 붙입니다(Cloudflare ASSETS · Netlify fetch).
//   목록만 있고 파일이 dist 에 없거나, 진입점이 후처리를 빠뜨리면 JSON 은 멀쩡한데 image 만 사라집니다.
await guard('mcp get_component 화면 그림(image)', async () => {
  const r = await fetch(MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'tools/call',
      params: { name: 'get_component', arguments: { id: 'library-login', screenshot: true } },
    }),
  }).then((x) => x.json());
  const img = (r.result?.content || []).find((c) => c.type === 'image');
  if (!img) throw new Error('image 항목이 없습니다 — dist/screens 누락이거나 진입점이 withScreenshot 을 거치지 않습니다');
  return `${img.mimeType} · ${Math.round(img.data.length / 1024)}KB(base64)`;
});

// get_xaml_tokens — 섹션 목록을 **도구에서 받아** 전부 돌립니다.
//   여기에 목록을 적어 두지 않는 이유: 그 목록이 낡는 것이 이 스크립트가 생긴 원인입니다.
await guard('mcp get_xaml_tokens 섹션 전수', async () => {
  const probe = await fetch(MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'tools/call',
      params: { name: 'get_xaml_tokens', arguments: { section: '__probe__' } },
    }),
  }).then((r) => r.json());
  const listed = JSON.parse(probe.result?.content?.[0]?.text ?? '{}').available;
  if (!Array.isArray(listed) || !listed.length) {
    throw new Error('도구가 섹션 목록을 돌려주지 않습니다 — 모르는 섹션 방어가 빠진 낡은 배포일 수 있습니다');
  }
  const bad = [];
  for (const section of listed) {
    try {
      const { parsed } = await callTool('get_xaml_tokens', { section });
      if (!parsed?.xaml) bad.push(`${section}(빈 응답)`);
    } catch (e) {
      bad.push(`${section}(${e.message})`);
    }
  }
  if (bad.length) throw new Error(bad.join(' · '));
  return `${listed.length}종 전부 응답`;
});

await guard('mcp lookup_term', async () => {
  // ⚠ 인자 이름은 `term` 입니다. 전에 `query` 로 보내고 있었는데, 서버가 스키마를 강제하지 않아
  //   **사전 전체를 돌려받고도 통과**했습니다 — 찾는 동작은 한 번도 검증되지 않았습니다.
  const { parsed } = await callTool('lookup_term', { term: '투망' });
  if (!parsed?.count) throw new Error(`「투망」을 찾지 못했습니다(count=${parsed?.count})`);
  return `${parsed.count}건`;
});

// ───────── 3요소 중 나머지 둘 — 도구와 **같은 방식**으로 목록을 서버에서 받아 전수로 부릅니다.
async function rpc(method, params) {
  const r = await fetch(MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`rpc: ${j.error.message}`);
  return j.result || {};
}

await guard('mcp initialize capabilities', async () => {
  const caps = Object.keys((await rpc('initialize', {})).capabilities || {});
  for (const need of ['tools', 'resources', 'prompts']) {
    if (!caps.includes(need)) throw new Error(`${need} 선언이 없습니다 — 낡은 배포입니다(caps: ${caps.join(',') || '없음'})`);
  }
  return caps.join(' · ');
});

// Penpot MCP 글에서 옮긴 둘(2026-11-12) — 접속 안내 · 감사 도구. 로컬 eval 이 통과해도 배포된 함수가 낡으면 없습니다.
await guard('mcp initialize instructions', async () => {
  const ins = (await rpc('initialize', {})).instructions || '';
  if (!ins.includes('audit_code')) throw new Error(`안내문이 없거나 낡았습니다(${ins.length}자)`);
  return `${ins.length}자`;
});
// 받아 가는 법(2026-11-16 · 코치 K-38) — 조각 · 시안 숨김 · 안내 두 줄. 로컬 eval 은 배포된 함수를 못 봅니다.
await guard('mcp 받는 법(조각 · 시안 숨김 · 안내)', async () => {
  const ins = (await rpc('initialize', {})).instructions || '';
  if (!ins.includes('codePart') || !ins.includes('library-auto-')) throw new Error('안내문에 조각 · 시안 줄이 없습니다 — 낡은 배포');
  const { parsed: g } = await callTool('get_component', { id: 'library-gis-monitor' });
  if (!(g?.codeParts > 1) || !g?.prunedNote) throw new Error(`GIS 원본이 조각 · 걷어 냄 없이 나갑니다(codeParts ${g?.codeParts})`);
  const { parsed: l } = await callTool('list_templates', { query: 'GIS' });
  if (!(l?.draftsHidden > 0)) throw new Error('list_templates 가 시안을 숨기지 않습니다');
  return `GIS ${g.codeParts}조각 · 시안 숨김 ${l.draftsHidden}`;
});
await guard('mcp audit_code', async () => {
  const { parsed } = await callTool('audit_code', { code: "const s = { padding: '7px', color: '#0066ff' };" });
  const f = parsed?.findings || [];
  if (!f.some((x) => x.kind === 'spacing' && x.verdict === 'offScale') || !f.some((x) => x.kind === 'color' && x.verdict === 'exact')) throw new Error(`판정이 기대와 다릅니다: ${JSON.stringify(f).slice(0, 160)}`);
  return `${f.length}건(간격 축 밖 · 색 토큰 일치)`;
});

await guard('mcp resources 전수 읽기', async () => {
  const list = (await rpc('resources/list', {})).resources || [];
  if (!list.length) throw new Error('자료가 0건입니다');
  const bad = [];
  for (const r of list) {
    try {
      const text = (await rpc('resources/read', { uri: r.uri })).contents?.[0]?.text;
      if (!text) bad.push(`${r.uri}(빈 본문)`);
    } catch (e) { bad.push(`${r.uri}(${e.message})`); }
  }
  // URI 템플릿도 한 건 뚫어 봅니다 — 목록 자료에서 첫 id 를 받아서(여기에 화면 id 를 적으면 낡습니다).
  try {
    const first = JSON.parse((await rpc('resources/read', { uri: 'pintel://screens' })).contents[0].text).items[0];
    const one = (await rpc('resources/read', { uri: first.uri })).contents?.[0]?.text;
    if (!one) bad.push(`${first.uri}(빈 본문)`);
  } catch (e) { bad.push(`템플릿(${e.message})`); }
  if (bad.length) throw new Error(bad.join(' · '));
  return `${list.length}건 + 템플릿 전부 응답`;
});

await guard('mcp prompts 전수 생성', async () => {
  const list = (await rpc('prompts/list', {})).prompts || [];
  if (!list.length) throw new Error('템플릿이 0건입니다');
  const bad = [];
  for (const p of list) {
    const args = {};
    for (const a of (p.arguments || [])) if (a.required) args[a.name] = '(확인용)';
    try {
      const text = (await rpc('prompts/get', { name: p.name, arguments: args })).messages?.[0]?.content?.text;
      if (!text) bad.push(`${p.name}(빈 본문)`);
    } catch (e) { bad.push(`${p.name}(${e.message})`); }
  }
  if (bad.length) throw new Error(bad.join(' · '));
  return `${list.length}건 전부 생성`;
});

console.log('─'.repeat(78));
if (fail) {
  console.error(`[verify-deploy] ❌ ${fail}건 실패 — 배포가 "올라갔지만 안 쓰이는" 상태일 수 있습니다`);
  process.exit(1);
}
console.log('[verify-deploy] ✅ 사이트·문서·MCP 도구 전부 정상');
