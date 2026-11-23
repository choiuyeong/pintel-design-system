# Atlassian 디자인 시스템 CLI 글 대조 — 우리에게 옮긴 것 (판단 근거)

출처: Atlassian 「Giving AI agents design system context from the terminal: what we learned building a CLI」
<https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli>
(2026-09-16 게시 · 2026-11-12 확인 · Atlassian 디자인 시스템 팀 3인).

계기: 오너 2026-11-12 「이것도 에이전트가 학습다하고 우리 디자인 시스템에 반영해주고 내가 해야할일이 있을까?」.
⚠ 회사 이름은 이 문서 · 인용에만 씁니다 — 코드 주석에는 쓰지 않습니다(DESIGN.md 「다른 회사 이름은 오너 인용에만」).

## 1. 글이 말하는 것

- 같은 디자인 시스템 콘텐츠를 **세 통로**로 냅니다.
  - 스킬: 길잡이. 맞는 통로로 보냅니다.
  - MCP 서버: 채팅 · IDE 같은 호스트 도구용.
  - CLI: 로컬 개발 · 스크립트 · CI · MCP 클라이언트가 없는 에이전트용.
- 왜 CLI 인가 — 「MCP 서버는 모두에게 닿지 않는다」. 터미널이 있는 에이전트는 명령을 바로 실행할 수 있습니다.
- 구조:
  - 단일 출처 — API · 사용 지침 · 토큰 · 아이콘 · 접근성 · 린트 규칙이 코드 옆 스키마에 있습니다.
  - 검색 · 순위 로직은 공유 모듈 — MCP · 스킬 생성 · CLI 가 모두 import 합니다. CLI 는 핸들러를 다시 짜지 않습니다.
- 기능:
  - 검색(퍼지 · 정확 조회).
  - **batch**(여러 조회를 한 번에).
  - JSON 출력(에이전트) · 읽기 출력(사람).
  - **결과 안의 다음 명령** — 에이전트가 스킬이나 `--help` 를 다시 읽지 않게 합니다.
- 수치:
  - 첫 판 1주(공유 콘텐츠 · 모듈이 이미 있어서) · 지금 판 한 달(벤치마크 · 반복).
  - npx 시작 15초 이상 → 미리 설치로 95% 줄임 · batch 로 남은 오버헤드 50% 더 줄임.
  - MCP 기준 대비 작업 시간 8%↓(352 → 325초) · 토큰 8%↓(218k → 201k) · CLI 사용이 MCP 보다 60% 많음.
- 원칙:
  - 「Don't vibe your agentic tools, keep them in sync」 — 공유 인프라에 투자해 세 통로가 갈라지지 않게.
  - 「Judge the whole task, not only the payload」 — 시작 시간 · 지시 · 재시도 · 해석까지.
  - 「Benchmark and read the transcripts」 — 지표는 어디를 볼지, 기록은 실제 행동을 알려 줍니다(지침 대신 소스를 읽는 에이전트 등).
  - 「Treat skills, CLIs, and MCPs as a product」 — 에이전트는 지시를 글자 그대로 따릅니다.
  - 콘텐츠를 안정적으로 — 새 통로마다 다시 만들지 않습니다.

## 2. 우리와 대조 (2026-11-12)

| 글의 항목 | 우리 | 처분 |
|---|---|---|
| 단일 출처 | `src/data/*.js`(토큰 · 공용 · 화면 · 용어) · 생성물 | 있음 |
| 공유 모듈 | `mcp/tools.mjs` 를 stdio · Cloudflare · Netlify 가 import · 색 판정 `src/data/color-index.js` 를 레포 검사와 MCP 가 공유(같은 날 K-28) | 있음 |
| 스킬 | `.claude/skills/pintel-design` 등(이 레포 안에서만) | 있음 — CLI 안내 한 줄은 **오너 승인 사항**(스킬 수정) |
| MCP | 12 도구 · 자료 · 템플릿 · 접속 안내(instructions · 같은 날) | 있음 |
| **CLI** | 없었음 — MCP 를 못 붙인 에이전트 · CI 는 닿을 길이 없었음 | **옮김** — `npm run ds -- <명령>`(`mcp/cli.mjs` · callTool 그대로) |
| batch | 없었음 | **옮김** — `npm run ds -- batch '[[…],[…]]'` |
| 결과 안 다음 명령 | MCP 응답 `next` 는 있었으나 MCP 호출 문법 | **옮김** — CLI 가 CLI 명령으로 바꿔 냄 · 설계 · 용어는 출발 화면 id 로 |
| 시작 시간 | — | 잼: 0.15 ~ 0.25초(레포 안 · node 직접 — npx 배포와는 조건이 다름) |
| 실제 작업 벤치마크 · 기록 읽기 | eval-mcp 는 **데이터가 닿는지**까지(모델이 실제로 고르는지는 못 봄) · AI Agent › 지식 검색 사람 판정 | **안 옮김(오너 할 일 후보)** — 실제 작업 3 ~ 5개로 MCP · CLI 를 비교하려면 작업 선정 · 판정이 사람 몫 |
| 공개 배포(npm) | 레포 안 명령 · 원격 MCP 엔드포인트 | **안 옮김** — 사내 다른 레포가 쓰려면 배포 방식(사내 레지스트리 · 레포 경로)을 오너가 정해야 함 |

## 3. 옮긴 것

- `mcp/cli.mjs` · `package.json` `ds`.
- 명령: `search` · `component` · `plan` · `term` · `tokens` · `xaml` · `where` · `contrast` · `audit <파일...>` · `batch` · `tools` · `call`.
- `--json`: 에이전트 · 스크립트용 한 줄 JSON `{ok, tool, args, data, next}`. 없으면 사람용입니다.
- `audit` 은 도구 한도(40,000자) 때문에 파일을 38,000자 단위로 나눠 부르고 줄 번호를 원래 파일 기준으로 되돌립니다. **판정은 다시 하지 않습니다.**
- 지키는 것: eval-mcp `cli-batch-shared` · `cli-mcp-parity` · `cli-next-runnable`.
- ⚠ **CLI 는 인자를 고르는 판정도 하지 않습니다** — 「이 값이 토큰인가 · id 인가」는 `mcp/tools.mjs` 가 정본 색인 키로 정해 export 하고(`whereArgsOf`), CLI 에는 정규식 · 접두사 목록을 두지 않습니다. 판정 일치는 eval `cli-mcp-parity`(표본은 색인에서 뽑음)가 봅니다 — 첫 판 `where LAYOUT.frame` 이 CLI 0 · MCP 70 이었습니다(코치 K-31). `component` 는 id 로 못 찾으면 같은 값을 이름으로 한 번 더(별칭 매칭은 도구가).
- 「다음」 명령은 실행할 수 있는 것만 — 자리표시(`<…>`) · 빈 인자 명령은 버리고, 공백 · `*` 가 든 인자는 따옴표로 감쌉니다. 문서 결과는 `doc <ref>`(절 전문)로.
  - batch 세 조회가 같은 도구로 돎.
  - 다음 명령이 나옴.
  - **CLI 가 `src/data` 를 직접 import 하지 않음**(자체 데이터 · 판정 0).

## 4. 오너가 할 일 (에이전트가 대신 못 하는 것)

1. **CLAUDE.md · 스킬에 두 줄 승인** — 「`audit_code` 를 호출 순서 끝에」 · 「MCP 가 없으면 `npm run ds`」. 둘 다 오너 승인 후 수정하는 파일입니다.
2. **배포 여부** — 접속 안내 · `audit_code` · CLI · 카메라 같은 크기 · 클레이 카메라 · 호버는 로컬에만 있습니다(지도 이미지 · 면 기둥 · 「그 외」 칸 · 기둥 그림자는 11-12 배포 29ea627d 에 실림). 원격 `/mcp` 를 쓰는 사람은 접속 안내 · `audit_code` 를 아직 못 봅니다.
3. **콜드 스타트 시험(docs/design-harness-reference.md 4절)에 통로 열 추가** — 이미 있는 시험(대상 지시만 있는 프롬프트 3개 · 네 칸 기록)을 MCP · CLI 로 각각 돌려 네 칸 + 시간 · 토큰을 적습니다. 새 벤치마크를 따로 만들지 않습니다(측정이 두 벌이 됨 · 코치 K-31). 판정은 사람 몫입니다(지금 eval 은 데이터가 닿는지만 봄).
4. **CLI 를 다른 레포에 줄지** — 사내 레지스트리에 올릴지, 레포 경로로 둘지(`node <경로>/mcp/cli.mjs`). ⚠ 지금 시작 0.15 ~ 0.25초는 레포 안에서 node 를 직접 띄운 값입니다 — 레지스트리 + npx 로 나가면 그 글이 겪은 설치 · 시작 지연이 다시 생길 수 있습니다.
5. **커밋** — 오늘 변경이 전부 미커밋입니다(커밋은 오너 지시 때만).
