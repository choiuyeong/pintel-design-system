/**
 * Pintel Design System — MCP over HTTP (Cloudflare Pages Function)
 *
 * 파일 기반 라우팅: functions/mcp.js → 경로 /mcp 에 매핑됩니다.
 * 원격 Claude Code 연결용 공개 엔드포인트.
 *   연결:  claude mcp add --transport http pintel-ds https://<project>.pages.dev/mcp
 *
 * MCP 로직(handleRpc)은 mcp/tools.mjs 공유(웹 표준 Request/Response).
 * 무상태(stateless) — 매 POST를 독립 처리하고 application/json 단건 반환.
 *
 * ⚠ **`Accept: text/event-stream` 인 GET 에는 반드시 405 를 돌려줘야 합니다.** 200 을 주면
 *   클라이언트가 **1초마다 무한 재연결**합니다 — 2026-09-18 Cloudflare 가 「무료 일 한도(10만)의
 *   90% 도달」 알람을 보냈고, 실측하니 한 클라이언트가 평균 1,013ms 간격으로 `GET /mcp` 를
 *   때리고 있었습니다(60초에 56건 → 하루 80,640건, 전부 `accept: text/event-stream`).
 *   이유: streamable-HTTP 의 GET 은 **서버→클라이언트 SSE 스트림을 여는 요청**입니다. 우리는
 *   무상태라 그 스트림이 없는데 헬스체크 JSON 을 200 으로 주고 있었고, 클라이언트는 그걸
 *   「스트림이 열렸다가 즉시 끝났다」로 읽어 곧바로 다시 엽니다. 규격대로 405 를 주면
 *   클라이언트는 **SSE 를 지원하지 않는 서버로 판단하고 POST 만 씁니다.**
 *   ⚠ 그러니 이 분기를 「헬스체크가 편하다」는 이유로 200 으로 되돌리지 마세요. 사이트는 멀쩡하고
 *     한도를 넘는 순간 `/mcp` 만 조용히 죽습니다 — 정적 파일은 계속 떠서 눈으로는 안 보입니다.
 */
import { handleRpc, withScreenshot, warmKnowledge } from '../mcp/tools.mjs';

// 지식 검색 색인은 **전역에서 한 번** — 요청 CPU(무료 10ms) 대신 기동 시간에 치릅니다(mcp/tools.mjs warmKnowledge).
warmKnowledge();

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Authorization',
};

export async function onRequest(context) {
  const { request } = context;

  // CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  if (request.method === 'GET') {
    // SSE 스트림을 열려는 GET — 무상태 서버라 줄 스트림이 없습니다. 405 가 정답입니다(위 주석).
    if ((request.headers.get('accept') || '').includes('text/event-stream')) {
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

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: CORS });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400, headers: CORS },
    );
  }

  // 배치(배열) 또는 단일 메시지 지원
  const messages = Array.isArray(body) ? body : [body];
  // 화면 캡처는 정적 자산(dist/screens)이라 ASSETS 바인딩으로 읽습니다 — 같은 배포물이라 외부 요청이 아닙니다.
  const load = async (path) => {
    const r = await context.env.ASSETS.fetch(new URL(`/${path}`, request.url));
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
