/**
 * MCP 현황 — **생성물입니다. 손으로 고치지 마세요.**
 *   만든 것: node mcp/gen-mcp-index.mjs   (검사: --check · npm run check:all 에 포함)
 *   근거: mcp/tools.mjs 의 TOOLS 배열과 handleRpc 처리부 · mcp/README.md 의 엔드포인트.
 *
 * ⚠ 개수·구현 여부는 **기계가** 셉니다(도구를 더하면 여기도 따라옵니다).
 *   후보 목록만 사람이 정하고, 그건 생성기 안의 CANDIDATES 에 있습니다 —
 *   「이게 Resource 로 나갈 만한가」는 판단이라 기계가 못 정합니다.
 */
export const MCP_SERVER = {
  "name": "pintel-design-system",
  "version": "1.1.0",
  "endpoint": "https://pintel-design-system.pages.dev/mcp",
  "declared": [
    "tools",
    "resources",
    "prompts"
  ],
  "handled": [
    "tools/list",
    "resources/list",
    "resources/templates/list",
    "resources/read",
    "prompts/list",
    "prompts/get",
    "tools/call"
  ]
};

export const MCP_ELEMENTS = [
  {
    "key": "tools",
    "label": "Tools",
    "purpose": "LLM 이 호출해 **부수 효과**를 일으키거나 계산을 맡기는 함수",
    "example": "create_issue · send_email",
    "method": "tools/list",
    "count": 12,
    "items": [
      {
        "name": "list_components",
        "desc": "핀텔 디자인 시스템의 모든 항목 목록을 반환합니다"
      },
      {
        "name": "list_templates",
        "desc": "Library 화면 예시(Templates) 페이지 목록을 반환합니다"
      },
      {
        "name": "get_component",
        "desc": "특정 컴포넌트 또는 Library 화면 예시(template) 문서를 반환합니다"
      },
      {
        "name": "search_components",
        "desc": "이름·설명·Overview·자연어 별칭에서 **키워드로** 공용을 찾습니다(부분일치, 띄어쓰기 무시)"
      },
      {
        "name": "search_docs",
        "desc": "지식 검색 — 규칙·이유를 묻는 질문(「버튼 높이 28 써도 돼?」 「그림자 써도 돼?」 「확인 취소 버튼 순서」)이나 공용 이름이 섞인 문장(「Push badge 이것도 진행해줘」)을 **문서(DESIGN"
      },
      {
        "name": "plan_screen",
        "desc": "화면/기능을 만들 때 필요한 것만 최소로 안내하는 설계 플랜 도구입니다"
      },
      {
        "name": "check_contrast",
        "desc": "두 색의 WCAG 대비비(contrast ratio)를 계산하고 접근성 등급을 판정합니다"
      },
      {
        "name": "audit_code",
        "desc": "토큰 감사 — JSX · CSS 코드 조각을 받아 **토큰 밖 값**을 줄 번호와 함께 찾습니다: hex 색(같은 값 토큰이 있으면 그 이름 · 가까운 토큰이 있으면 「거의 같은 색」) · 간격(padding · m"
      },
      {
        "name": "get_xaml_tokens",
        "desc": "WPF/XAML용 토큰 ResourceDictionary를 반환합니다"
      },
      {
        "name": "where_used",
        "desc": "역참조 — 토큰이나 컴포넌트를 바꿀 때 검수해야 할 화면 목록을 반환합니다"
      },
      {
        "name": "lookup_term",
        "desc": "기획 용어 사전 — 기획서·회의에서 쓰는 도메인 자연어가 제품에서 무엇을 가리키고 어느 공용 화면·컴포넌트로 가는지 반환합니다"
      },
      {
        "name": "get_design_tokens",
        "desc": "디자인 토큰을 단일 출처(src/data/tokens"
      }
    ],
    "candidates": [],
    "implemented": true,
    "declared": true
  },
  {
    "key": "resources",
    "label": "Resources",
    "purpose": "LLM 이 **읽어 들이는** 참조 데이터",
    "example": "file://… · db://table/…",
    "method": "resources/list",
    "count": 6,
    "items": [
      {
        "name": "pintel://tokens",
        "desc": "디자인 토큰 전체(웹) — 37KB"
      },
      {
        "name": "pintel://tokens/xaml",
        "desc": "WPF 토큰 ResourceDictionary — 99KB"
      },
      {
        "name": "pintel://terms",
        "desc": "기획 용어 사전 — 37KB"
      },
      {
        "name": "pintel://usage-index",
        "desc": "토큰·컴포넌트 역참조 인덱스 — 284KB"
      },
      {
        "name": "pintel://components",
        "desc": "공용 컴포넌트·화면 색인 — 36KB"
      },
      {
        "name": "pintel://screens",
        "desc": "Library 화면 목록 — 44KB"
      },
      {
        "name": "pintel://screens/{id}",
        "desc": "화면 JSX 전문 — 템플릿(id 마다 한 건)"
      }
    ],
    "candidates": [
      {
        "path": "public/llms.txt",
        "why": "JS 모듈이 아니라 서버가 못 읽습니다(fs 없음). .js 로 내리는 생성기가 필요합니다"
      },
      {
        "path": "public/llms-full.txt",
        "why": "같은 이유. 본문 전체라 Resource 로 내면 부분 읽기가 됩니다"
      },
      {
        "path": "src/styles/tokens.generated.css",
        "why": "CSS 변수 산출물. 값 자체는 pintel://tokens 가 이미 내지만 CSS 문법 그대로는 아직 못 꺼냅니다"
      }
    ],
    "implemented": true,
    "declared": true
  },
  {
    "key": "prompts",
    "label": "Prompts",
    "purpose": "재사용 가능한 **프롬프트 템플릿**",
    "example": "code-review · bug-triage",
    "method": "prompts/list",
    "count": 4,
    "items": [
      {
        "name": "screen-design",
        "desc": "관제 화면 설계(공용 먼저) — 인자 intent · 15줄"
      },
      {
        "name": "design-review",
        "desc": "디자인 가이드 점검 — 인자 screen · 9줄"
      },
      {
        "name": "port-to-xaml",
        "desc": "WPF/XAML 이식 — 인자 screen · 12줄"
      },
      {
        "name": "token-change",
        "desc": "토큰 변경 전 영향 범위 — 인자 token · 8줄"
      }
    ],
    "candidates": [
      {
        "path": "docs/prompting-guide.md",
        "why": "prompts 는 도구 순서만 싣습니다 — 작성법 본문은 아직 MCP 밖입니다"
      },
      {
        "path": ".claude/skills/screen-add/SKILL.md",
        "why": "screen-design 템플릿이 순서를 대신하지만 절차 본문은 Claude Code 스킬로만 쓰입니다"
      },
      {
        "path": ".claude/skills/pintel-design/SKILL.md",
        "why": "같은 이유 — 공용 조회 → 설계 순서의 본문"
      }
    ],
    "implemented": true,
    "declared": true
  }
];

/**
 * 교재(CCA-F) 구성 대조 — **판정문의 숫자까지 생성기가 잽니다**(응답 크기는 도구를 실제로 호출해 측정).
 *   사람이 정하는 것은 기준과 처방뿐이고, 그건 생성기 안 CRITERIA 에 있습니다.
 */
export const MCP_AUDIT = {
  "source": "CCA-F(Claude Certified Architect – Foundations) 교재 구성 — 4부 툴과 MCP(7~14장, 배점 18%) · 3부 구조화 출력(20%) · 6부 컨텍스트와 신뢰성(15%)",
  "caveat": "교재 본문은 유료라 **목차·도메인 배점까지만** 봤고, 항목은 그 장 구성에 MCP 스펙(2025-06-18)을 붙여 우리가 폈습니다. 자기 채점이므로 「항목을 잘 골랐나」는 이 표가 답하지 못합니다. 판정과 수치는 기계가 재지만, **무엇을 잴지 고른 것은 사람**입니다.",
  "summary": {
    "ok": 12,
    "warn": 0,
    "gap": 0,
    "total": 12
  },
  "criteria": [
    {
      "key": "elements",
      "label": "3요소(Tools·Resources·Prompts) 커버리지",
      "source": "8~9장 — MCP 입문 · 서버 설계",
      "verdict": "ok",
      "finding": "3요소를 모두 냅니다 — Tools 12 · Resources 6(+템플릿 1) · Prompts 4. 선언(capabilities)과 처리부가 tools·resources·prompts 로 일치하고, 어긋나면 이 생성기가 멈춥니다. 아직 못 꺼내는 것은 6건이고 전부 **JS 모듈이 아닌 파일**입니다(서버에 파일 시스템이 없습니다).",
      "fix": "남은 후보는 감싸기만으로는 안 됩니다 — .txt·.css 를 .js 로 내리는 생성기를 하나 더 만들어야 서버가 읽을 수 있습니다(fs 를 쓰면 배포된 /mcp 가 통째로 죽습니다)."
    },
    {
      "key": "transport",
      "label": "전송 계층과 도구 로직 분리",
      "source": "10~11장 — 서버 구축 · 확장",
      "verdict": "ok",
      "finding": "도구 로직은 mcp/tools.mjs 한 곳이고 진입점 3개(mcp/server.mjs · functions/mcp.js · netlify/functions/mcp.mjs)가 같은 handleRpc 를 씁니다 — stdio 와 HTTP 가 갈리지 않습니다.",
      "fix": "유지. 새 진입점을 더할 때도 handleRpc 를 그대로 부르세요."
    },
    {
      "key": "naming",
      "label": "도구 설명이 “언제 고르나”를 말하나",
      "source": "9장 — 도구 이름 · 설명 설계",
      "verdict": "ok",
      "finding": "설명 평균 529자 · 가장 짧은 것도 258자(list_components). 역할이 겹치는 도구들은 설명에 **“언제 이걸 고르나 / 대신 무엇을 부르나”** 를 적어 첫 수를 가릅니다.",
      "fix": "유지. ⚠ 설명은 길수록 좋은 것이 아닙니다 — tools/list 는 매 대화에 실립니다(지금 전체 7KB 남짓)."
    },
    {
      "key": "schema",
      "label": "입력 스키마가 규칙을 강제하나",
      "source": "6장 구조화 출력 · 9장 스키마 설계",
      "verdict": "ok",
      "finding": "12/12 도구가 additionalProperties:false 로 닫혀 있고, “둘 중 하나” 규칙이 있는 2개(get_component · search_docs)는 anyOf 로 **스키마가 막습니다** — 설명 문장이 아니라. 인자가 모두 선택인 도구(list_*·where_used)는 무인자 모드가 정의돼 있어 위반이 아닙니다.",
      "fix": "유지. 새 도구가 “A 또는 B” 를 요구하면 설명에만 적지 말고 anyOf 로 함께 막으세요."
    },
    {
      "key": "payload",
      "label": "응답이 컨텍스트 예산 안에 드나",
      "source": "17장 — 컨텍스트 관리",
      "verdict": "ok",
      "finding": "필수 인자 없이 부를 수 있는 6개 **전부** 20KB(≈5k토큰) 안입니다 — 가장 큰 list_components 16KB(≈4.2k토큰). 목록·토큰 도구는 기본이 요약·색인이고, 전부는 detail:\"full\" · section:\"all\" 로 **부르는 쪽이 고릅니다.**",
      "fix": "유지. 새 도구를 더할 때도 “인자 없이 부른 응답”이 이 선 안에 들어오는지 eval:mcp 의 budget-no-args 가 봅니다."
    },
    {
      "key": "narrow",
      "label": "응답을 좁힐 손잡이가 있나",
      "source": "9장 — 응답 형식 제어",
      "verdict": "ok",
      "finding": "전부 아니면 전무인 도구가 없습니다 — 목록은 detail·kind·group·query 로, 토큰은 section 으로 좁힙니다. 인자 없이 부르면 **색인**이 오고, 색인은 무엇이 더 있는지와 다음에 부를 호출을 함께 말합니다(덜 주면서 덜 준다고 말하지 않는 것이 가장 나쁩니다).",
      "fix": "유지. 손잡이를 더할 때는 **스키마와 설명에도** 올리세요 — 에이전트가 보는 것은 tools/list 뿐입니다."
    },
    {
      "key": "structured",
      "label": "구조화 출력(outputSchema · structuredContent)",
      "source": "6장 구조화 출력 — 배점 20%",
      "verdict": "ok",
      "finding": "12/12 도구가 outputSchema 를 선언하고 structuredContent 로도 돌려줍니다(text 는 그대로 함께 냅니다 — 모르는 클라이언트에게는 그쪽이 본문입니다). required 는 분기 전부가 공통으로 내는 키에만 겁니다 — 한 분기라도 어기면 클라이언트가 응답 전체를 버립니다.",
      "fix": "유지. 응답 모양을 바꿀 때 스키마도 같이 고치세요 — eval:mcp 의 structured-output 이 선언과 실제 반환을 대조합니다."
    },
    {
      "key": "annotations",
      "label": "도구 어노테이션(읽기 전용 · 파괴적 표식)",
      "source": "7장 Tool Use · 18장 휴먼 인 더 루프",
      "verdict": "ok",
      "finding": "12/12 도구가 readOnlyHint:true · destructiveHint:false 를 답니다. 쓰기 경로는 하나도 없습니다 — 힌트가 사실과 맞습니다. 값은 한 곳에서 붙이므로 나중에 쓰기 도구가 생기면 **그 하나만** 달라져 눈에 띕니다.",
      "fix": "⚠ 힌트는 **보증이 아닙니다** — 클라이언트가 이걸 믿고 자동 승인을 넓힙니다. 쓰기를 하는 도구를 더하면 그 도구의 값을 반드시 바꾸세요."
    },
    {
      "key": "errors",
      "label": "오류가 다음 수를 알려주나",
      "source": "9장 오류 설계 · 18장 신뢰성",
      "verdict": "ok",
      "finding": "isError 로 돌려주는 자리 8곳 **전부** 다음에 부를 도구를 구체적인 호출 형태로 지목합니다(못 찾은 이름에는 근접 후보도 함께 냅니다). 모르는 도구 이름을 부르면 가진 도구 목록을 돌려줍니다.",
      "fix": "유지. 오류 본문은 **구조가 아니라 읽을 문장**으로 둡니다 — structuredContent 로 감싸면 받는 쪽이 실패를 데이터로 오해합니다."
    },
    {
      "key": "protocol",
      "label": "프로토콜 처리(initialize 협상 · ping · 알림)",
      "source": "8장 — MCP 프로토콜",
      "verdict": "ok",
      "finding": "ping 응답 있음 · notifications/* 는 응답 없이 넘깁니다(맞습니다). initialize 는 **아는 버전 목록과 대조**해 협상합니다 — 모르는 버전을 보내오면 우리가 아는 2025-06-18 을 내려 클라이언트가 맞추게 합니다.",
      "fix": "유지. 새 버전을 지원하면 SUPPORTED_PROTOCOLS 에 더하세요 — 목록에 없는 값은 협상에서 떨어집니다."
    },
    {
      "key": "verify",
      "label": "배포된 서버가 쓸 수 있는 상태인지 확인하나",
      "source": "18장 신뢰성 · 21장 CI/CD",
      "verdict": "ok",
      "finding": "셀프테스트 있음 · verify:deploy 가 프로덕션 엔드포인트를 실제로 호출합니다 · 이 대시보드의 최신성도 check:all 에 들어 있습니다. 로컬 검사가 전부 통과해도 배포된 함수는 죽을 수 있다는 걸 한 번 겪고 만든 장치입니다.",
      "fix": "유지. 도구를 더해도 verify:deploy 가 목록을 서버에서 받아 전수로 부르는 성질은 그대로 두세요."
    },
    {
      "key": "eval",
      "label": "도구 선택을 검증하는 평가셋",
      "source": "9장 평가 주도 개선 · 24~30장 시나리오",
      "verdict": "ok",
      "finding": "평가 스크립트 1개 · 항목 66건(npm run eval:mcp — check:all 에 포함). 「투망 관제 화면 만들어줘」가 library-dragnet 에 닿는지, 공용이 없는 말이 **없다고** 답하는지, 인자 없이 부른 응답이 예산 안인지를 기준선과 견줍니다. 모델을 부르지 않으므로 오프라인·결정적입니다.",
      "fix": "⚠ 이 평가셋은 **모델이 실제로 그 도구를 고르는지까지는 못 봅니다** — 데이터가 닿는지까지입니다. 항목을 늘릴 때 기대를 낮추려고 known 을 늘리지 마세요."
    }
  ],
  "sizes": [
    {
      "name": "list_components",
      "bytes": 16753,
      "knobs": 3,
      "kb": "16KB",
      "tok": "≈4.2k토큰"
    },
    {
      "name": "list_templates",
      "bytes": 8331,
      "knobs": 3,
      "kb": "8KB",
      "tok": "≈2.1k토큰"
    },
    {
      "name": "get_xaml_tokens",
      "bytes": 4460,
      "knobs": 1,
      "kb": "4KB",
      "tok": "≈1.1k토큰"
    },
    {
      "name": "lookup_term",
      "bytes": 4430,
      "knobs": 2,
      "kb": "4KB",
      "tok": "≈1.1k토큰"
    },
    {
      "name": "where_used",
      "bytes": 3773,
      "knobs": 3,
      "kb": "4KB",
      "tok": "≈0.9k토큰"
    },
    {
      "name": "get_design_tokens",
      "bytes": 1438,
      "knobs": 1,
      "kb": "1KB",
      "tok": "≈0.4k토큰"
    }
  ]
};
