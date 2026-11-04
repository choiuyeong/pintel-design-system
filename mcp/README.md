# Pintel Design System — MCP Server

`src/data/*`(디자인 시스템 데이터)를 읽어 공용 스펙·토큰·화면 소스를 **MCP 3요소(Tools · Resources · Prompts)** 로 노출하는 무의존성(zero-dependency) 서버입니다. Claude Code 같은 MCP 클라이언트가 이걸로 정확한 핀텔 스펙/코드를 가져와 화면을 만듭니다.

**두 가지 연결 방식**
- **로컬(stdio)** — 내 PC에서 `mcp/server.mjs` 직접 실행. (아래 "Claude Code 연결")
- **원격(HTTP)** — Cloudflare Pages 에 배포된 `/mcp` 엔드포인트로 **누구나** 자기 Claude Code에서 연결. 로직은 `mcp/tools.mjs` 공유, transport만 다릅니다. (아래 "원격 연결")

> ⚠ **이 문서의 목록은 손으로 유지합니다 — 정본은 코드입니다.**
> 개수·구현 여부를 기계가 센 현황은 문서 사이트 **Updates → MCP 현황**(생성물 `src/data/mcp-index.js`)에 있고,
> `npm run check:mcp-index` 가 그 최신성을 검사합니다. 여기 표와 코드가 어긋나면 **코드가 맞습니다.**

## 도구 (Tools) — LLM 이 호출하는 함수

`*` 는 필수 인자입니다.

| 도구 | 입력 | 설명 |
|---|---|---|
| `list_components` | `detail` / `kind` / `group` | 공용 항목 목록. 기본은 그룹별 한 줄 요약, 전체 필드는 `detail:"full"` |
| `list_templates` | `detail` / `query` | Library 화면 예시 목록. 기본은 한 줄 요약, 설명 전문은 `detail:"full"` |
| `get_component` | `id` / `name` / `screenshot` | 공용 또는 화면 예시 상세(description·overview·properties·behavior·usage·code·derivedProps). 화면은 `screenshot:true` 면 캡처를 `image` 로 함께 줍니다(요청할 때만 · 낡았으면 `stale`) |
| `search_components` | `query*` | 이름/설명/Overview 키워드 검색(한글 별칭 포함). 부분일치 0건이면 순위 검색으로 한 번 더(`ranked`) — 문장 속 이름(「Push badge 이것도 진행해줘」)도 닿습니다 |
| `search_docs` | `query` / `ref` / `kind` / `limit` | 지식 검색 — 문서(DESIGN.md·docs)·공용·화면·기획 용어·토큰을 한 순위로(한국어 bigram + BM25, 모델 없음). 문서 결과는 `ref` 로 절 전문. `weak:true` 면 없을 수 있습니다 |
| `plan_screen` | `intent*` / `limit` | 의도에 맞는 화면·공용 후보와 다음 단계만 최소로 반환. 출발 화면은 **Library 탭 제품 화면만**(AI Agent·Updates 기록 페이지 제외) |
| `check_contrast` | `foreground*` / `background*` / `large` | WCAG 대비비 계산·등급 판정 |
| `get_xaml_tokens` | `section` | WPF 토큰 ResourceDictionary. 인자 없이 부르면 섹션 색인, 전부는 `section:"all"`(≈24k토큰) |
| `where_used` | `token` / `component` / `screen` | 역참조 — 바꾸기 전 검수할 화면 목록 |
| `lookup_term` | `term` / `detail` | 기획 용어 사전(투망·자리 비움…) → 공용 화면 대응. 생략하면 용어 색인 |
| `get_design_tokens` | `section` | 색·타이포·간격·상태·레이아웃 토큰. 인자 없이 부르면 색인, 전부는 `section:"all"`(≈9.6k토큰) |

## 자료 (Resources) — 클라이언트가 골라 대화에 붙이는 참조 데이터

도구와 내용이 겹치는 것은 일부러입니다. **도구는 LLM 이 판단해 부르고, 자료는 사람·클라이언트가 고릅니다.**
그래서 전문(全文)처럼 큰 것은 도구가 아니라 여기가 제자리입니다.

| URI | 내용 |
|---|---|
| `pintel://tokens` | 디자인 토큰 전체(웹). 각 항목에 `key`·`xamlKey`·`role` |
| `pintel://tokens/xaml` | `xaml/PintelTokens.generated.xaml` 전문(색은 `#AARRGGBB`) |
| `pintel://terms` | 기획 용어 사전 — `maps` 가 비면 공용 화면이 없다는 뜻 |
| `pintel://usage-index` | 토큰·컴포넌트 역참조 인덱스(화면 소스 추출) |
| `pintel://components` | 공용·화면 색인(Tier·그룹·카테고리까지 펼침) |
| `pintel://screens` | Library 화면 목록(id·제목·소스 경로) |
| `pintel://screens/{id}` | 그 화면의 JSX 전문 |

⚠ `public/llms.txt` · `src/styles/tokens.generated.css` 는 아직 자료가 **아닙니다.** JS 모듈이 아니어서
서버가 읽을 수 없습니다 — `mcp/tools.mjs` 는 **파일 시스템이 없는** Cloudflare Pages Function 에서도
로드됩니다. `readFileSync` 를 쓰면 배포된 `/mcp` 가 통째로 죽고, **로컬에서는 통과하므로 더 위험합니다.**

## 템플릿 (Prompts) — 사용자가 골라 꽂는 프롬프트

| 이름 | 필수 인자 | 하는 일 |
|---|---|---|
| `screen-design` | `intent` | 상상해서 만들지 않도록 `lookup_term → plan_screen → get_component → get_design_tokens → check_contrast` 순서를 꽂습니다 |
| `design-review` | `screen` | 있는 화면을 가이드 기준으로 감사(근거는 `file:line`·실측) |
| `port-to-xaml` | `screen` | WPF 이식 — 토큰 키 참조 + 변환 함정(`#AARRGGBB`·Viewbox·pill·XAML 주석) |
| `token-change` | `token` | 토큰을 바꾸기 전 `where_used` 로 검수 범위부터 |

⚠ 템플릿은 **얇습니다 — 「어느 도구를 어떤 순서로」 + 「어기면 안 되는 규칙」만** 싣습니다.
절차 본문(`docs/prompting-guide.md` · `.claude/skills/*/SKILL.md`)은 복사하지 않습니다. 복사하면 정본이
두 곳이 되고, 파일 시스템이 없어 자동 동기화도 못 합니다.

## 실행 / 검증

```bash
node mcp/server.mjs --selftest     # 데이터 로드 + 3요소 동작 확인
node mcp/server.mjs                # stdio MCP 서버로 실행 (Claude Code가 자동 기동)
npm run check:mcp-index            # 대시보드 생성물이 tools.mjs 와 맞나
npm run verify:deploy              # 배포된 엔드포인트를 실제로 찔러 봄
```

## Claude Code 연결 (이미 설정됨)

사용자 범위(`~/.claude.json`)에 등록되어 있습니다:

```json
{
  "mcpServers": {
    "pintel-design-system": {
      "command": "node",
      "args": ["C:/Users/user/antigravity/pintel-design-system/mcp/server.mjs"]
    }
  }
}
```

권한은 `~/.claude/settings.json`의 `permissions.allow`에 `mcp__pintel-design-system`로 허용됨.

> ⚠️ MCP 서버는 **Claude Code 시작 시 로드**됩니다. 등록 후에는 Claude Code를 **재시작**해야 연결됩니다. 연결 확인: `/mcp` 또는 `claude mcp list`.

## 원격 연결 (다른 사람의 Claude Code → 공개 HTTP 엔드포인트)

배포 사이트와 같은 도메인에 MCP HTTP 엔드포인트가 함께 올라갑니다:

```
https://pintel-design-system.pages.dev/mcp
```

다른 사용자는 자신의 터미널에서 아래 한 줄이면 연결됩니다 (설치/클론 불필요):

```bash
claude mcp add --transport http pintel-ds https://pintel-design-system.pages.dev/mcp
```

연결 확인은 Claude Code 안에서 `/mcp` 또는 `claude mcp list`. 동작 점검(브라우저/curl):

```bash
# 헬스체크
curl https://pintel-design-system.pages.dev/mcp
# 도구 목록 (JSON-RPC)
curl -X POST https://pintel-design-system.pages.dev/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### 구조 / 배포

| 파일 | 역할 |
|---|---|
| `mcp/tools.mjs` | 도구·데이터·JSON-RPC 핸들러 (transport 비의존, 공유) |
| `mcp/server.mjs` | 로컬 **stdio** 서버 (tools.mjs 사용) |
| `netlify/functions/mcp.mjs` | 원격 **HTTP** 엔드포인트 (Streamable HTTP, `path:/mcp`) |
| `netlify.toml` | 빌드(`dist`) + functions 디렉터리 설정 |

- 무상태(stateless): 매 POST를 독립 처리하고 `application/json` 단건 응답. 세션/SSE 불필요.
- 배포: 이 저장소를 연결한 Netlify가 push 시 자동 재빌드 → `/mcp` 갱신. (수동: `netlify deploy --prod`)
- ⚠️ 데이터(`src/data/components.js`)를 그대로 노출하므로 **공개해도 되는 정보만** 담겨 있어야 합니다.

## 사용 예

연결 후 Claude에게: *"pintel-design-system MCP로 Button과 Text field를 조회해서 로그인 페이지를 만들어줘"* → Claude가 `get_component`로 정확한 스펙/코드를 가져와 생성합니다.
