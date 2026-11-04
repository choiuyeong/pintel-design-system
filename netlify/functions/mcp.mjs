/**
 * Pintel Design System — MCP over HTTP (Netlify Function, Streamable HTTP transport)
 *
 * 원격 Claude Code 연결용 공개 엔드포인트입니다.
 *   연결:  claude mcp add --transport http pintel-ds https://<site>/mcp
 *
 * 무상태(stateless) 구현 — 매 POST 요청을 독립적으로 처리하고
 * JSON-RPC 응답을 application/json 단건으로 반환합니다. (세션/SSE 불필요)
 */
import { handleRpc, withScreenshot, warmKnowledge } from '../../mcp/tools.mjs';

// 지식 검색 색인은 **전역에서 한 번** — Cloudflare 쪽(functions/mcp.js)과 같게 둡니다(mcp/tools.mjs warmKnowledge).
warmKnowledge();

// Functions API v2: 커스텀 경로로 /mcp 에 직접 매핑 (SPA fallback보다 우선)
export const config = { path: '/mcp' };

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Authorization',
};

export default async function handler(req) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  if (req.method === 'GET') {
    // ⚠ **`Accept: text/event-stream` 인 GET 에는 405.** 200 을 주면 클라이언트가 1초마다 무한
    //   재연결합니다 — 2026-09-18 Cloudflare 쪽에서 하루 80,640건(무료 한도의 81%)으로 실측됐습니다.
    //   ⚠ 그때 고친 것은 `functions/mcp.js`(Cloudflare) **한쪽뿐이었고 이 파일은 그대로였습니다.**
    //     두 엔드포인트가 모두 살아 있으므로(둘 다 SSE GET 에 200 응답 실측 · 2026-09-18),
    //     한쪽만 고치면 그쪽을 보고 있는 클라이언트만 멎습니다. 무상태 서버에 줄 스트림이 없다는
    //     사실은 양쪽이 같습니다 — 분기도 같아야 합니다.
    if ((req.headers.get('accept') || '').includes('text/event-stream')) {
      return Response.json(
        {
          jsonrpc: '2.0',
          id: null,
          error: {
            code: -32000,
            message: 'SSE 스트림을 제공하지 않습니다(무상태 서버). 요청은 POST /mcp 로 보내세요.',
          },
        },
        { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS' } },
      );
    }
    // 사람·모니터용 헬스체크(브라우저·curl). Accept 에 event-stream 이 없을 때만 여기로 옵니다.
    return Response.json(
      { server: 'pintel-design-system', transport: 'streamable-http', status: 'ok' },
      { headers: CORS },
    );
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: CORS });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400, headers: CORS },
    );
  }

  // 배치(배열) 또는 단일 메시지 모두 지원
  const messages = Array.isArray(body) ? body : [body];
  // 화면 캡처는 같은 사이트의 정적 자산(dist/screens)입니다 — Cloudflare 쪽 ASSETS 와 같은 그림을 읽습니다.
  const load = async (path) => {
    const r = await fetch(new URL(`/${path}`, req.url));
    return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
  };
  const responses = (await Promise.all(messages.map((m) => withScreenshot(handleRpc(m), load)))).filter(Boolean);

  // 알림만 있어 응답이 없으면 202 Accepted (본문 없음)
  if (responses.length === 0) {
    return new Response(null, { status: 202, headers: CORS });
  }

  const payload = Array.isArray(body) ? responses : responses[0];
  return Response.json(payload, { headers: { ...CORS, 'Content-Type': 'application/json' } });
}
