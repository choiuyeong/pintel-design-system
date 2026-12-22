/**
 * 공개판 정책 — 무엇이 나가고 무엇이 막히는지 **한 곳**에 둡니다.
 *   gen-public-registry.mjs(생성 · 검사)와 sync-public-registry.mjs(공개 저장소로 옮기기 · 이력 검사)가 함께 import 합니다.
 *   목록을 두 파일에 따로 적으면 한쪽만 고쳐져 막던 것이 새어 나갑니다.
 *
 * 무엇이 나가는지는 **계산이 아니라 결정**입니다(코치 K-157) — 넣고 빼는 것은 오너 결정입니다.
 *   PUBLIC  : 공개하는 공용(src/ds 파일 이름)
 *   EXCLUDE : 내보내지 않는 공용과 그 이유
 *   CORE    : 공용이 import 해도 되는 src/ds 밖 파일(src/ 기준 경로). 목록 밖 파일을 import 하면 생성이 실패합니다.
 *   FORBIDDEN : 주석을 걷고 난 뒤에도 나오면 실패하는 말. ⚠ 통과는 「사내 내용 없음」이 아니라 「이 몇 종 없음」입니다.
 *   금지어에 걸렸는데 정본에 있어야 하는 것(오너 결정)은 FORBIDDEN 을 풀지 말고 EXCLUDE 로 항목째 뺍니다.
 */
export const PUBLIC = [
  'Accordion', 'ActionArea', 'Autocomplete', 'Badge', 'Breadcrumb', 'Button', 'Card', 'Chart',
  'CheckGroup', 'Checkbox', 'Checkmark', 'DataTable', 'DateField', 'EventBadge', 'FilterButton', 'Framed',
  'Loading', 'Message', 'Notice', 'NumberField', 'PlayButton', 'Popover', 'Popup', 'PushBadge', 'Radio', 'SearchField',
  'SectionHeader', 'Segmented', 'Select', 'Slider', 'Switch', 'Toast', 'Tooltip', 'TopNavigation', 'Video', 'useExitAnim', 'useReducedMotion',
]; // 2026-12-09 「39종 중 EXCLUDE 를 뺀 전부」로 시작 · 확정 전 · 지금 37종
// TopNavigation(PREVAX 제목줄)은 화면을 보내려면 함께 가야 해서 넣었습니다(오너 2026-12-09 확정) — 출처 확인 전 로고 그림은 STRIP_IMG_SRC 로 걷어 냅니다.

export const EXCLUDE = {
  ContextMenu: '항목 prop 없음 · 제품 메뉴 8항목이 고정 — 받는 쪽이 쓸 수 없고 제품 기능 목록만 나감',
  AiVerdictBadge: '제품 성격이 짙은 공용(AI 판정 7종 설명 · data/ai-verdict.js) — 아직 제품에 없는 기능의 이름 · 동작이 담김 — 오너 2026-12-09 「빼줘」(제외 확정)',
};

// 화면(Library)을 어디서 골랐나 — 오너 2026-12-09 「라이브러리에서는 계정이랑 설정 이벤트만 넣어줘」를 사이드바 세 묶음으로 읽은 것(에이전트 해석 · 오너 확인 대기).
// 이것은 **기록**이지 입구가 아닙니다 — 나가는 화면은 아래 SCREENS 명시 목록뿐이고, 묶음에 SCREENS · SCREEN_EXCLUDE 어디에도 없는 화면이 생기면 생성이 실패합니다(새 화면이 조용히 따라 나가지 않게).
export const SCREEN_GROUPS = ['library-account', 'library-event', 'library-settings'];
export const SCREENS = [
  // 계정
  'library-landing-noscreen', 'library-landing-setting', 'library-login', 'library-signup',
  // 이벤트
  'library-event-activation', 'library-event-def', 'library-event-def-add', 'library-event-display', 'library-event-display-proxy',
  'library-event-display-proxy2', 'library-event-display-simple', 'library-sdr-style', 'library-sdr-overlay',
  // 설정
  'library-vms-display', 'library-vms-display2', 'library-vms-display3', 'library-vms-display4', 'library-permission-gates',
  'library-menu-setting', 'library-settings', 'library-camera-form', 'library-camera-form2', 'library-camera-group', 'library-events',
  'library-data-retention', 'library-alarm-settings', 'library-permission', 'library-account-mgmt', 'library-account-mgmt-noperm',
]; // 2026-12-09 · 29종 · 같은 화면의 다른 버전(전광판 3 · 간소안 · 대리 설정 2 · 권한 신규 게이트)까지 넣음 — 오너 「다 넣어줘」(같은 날)
// 묶음 안이지만 내보내지 않는 화면과 이유.
export const SCREEN_EXCLUDE = {
  'library-event-search': 'AI 판정 배지(AiVerdictBadge)를 씀 — 그 공용을 빼기로 함(오너 2026-12-09 「빼줘」)',
  'library-event-search-ai': 'AI 판정 배지(AiVerdictBadge)를 씀 — 그 공용을 빼기로 함(오너 2026-12-09 「빼줘」)',
  'library-ai-verify': 'AI 판정 정의(AI_VERDICT)를 씀 — 그 공용을 빼기로 함(오너 2026-12-09 「빼줘」)',
};
// 화면이 import 해도 되는 도움 파일(src/ 기준). 목록 밖 파일을 끌고 가면 생성이 실패합니다.
export const SUPPORT = [
  'data/permissions.js', 'data/sdr.js', 'components/SdrBoard.jsx', 'components/SdrScene.jsx',
  'components/sdrStage.js', 'components/sdrRibbon.js', 'components/gif89a.js',
];
// 내보낼 때 바꾸는 문자열 — 목업 데이터의 사내 메일 도메인.
// 목업의 실존 기관명 · 공인 IP · 휴대전화 형식도 바꿉니다(실제 고객 · 서버 · 사람일 수 있음 — 원래 값을 살릴지는 오너 확인 대기).
export const SANITIZE = [
  [/@pintel\.co\.kr/g, '@example.com'],
  [/인천공항 분석서버/g, '분석서버 A'],
  [/112\.216\.142\.34/g, '10.0.0.34'],
  [/\b010-\d{4}-(\d{4})\b/g, '010-0000-$1'],
];
// 이 경로를 src 로 부르는 <img> 는 걷어 냅니다(출처 확인 전 식별 표식 · DESIGN.md 「식별 표식」).
export const STRIP_IMG_SRC = /^\/(brand\/|pintel-logo\.png$)/; // 회사 로고 그림도 새 자리에 거는 것은 지시로(public/brand/README.md)

export const CORE = [
  'components/icons.jsx', 'data/badge.js', 'data/button.js',
  'data/contrast.js', 'data/event-severity.js', 'data/icons.js', 'data/tokens.js',
];

export const FORBIDDEN = [
  [/공군|NPU/, '고객 화면 이름'],
  [/prevax_gui/, '사내 기획 레포 경로'],
  [/docs\//, '사내 문서 경로'],
  [/library-[a-z0-9]/, '사내 화면 id'],
  [/\bK-\d+\b|\bC-\d+\b/, '사내 사례 번호'],
  [/오너|승인 전 시안/, '사내 결정 기록'],
  [/KPI/, '사내 평가 기록'],
  [/@pintel\.co\.kr|pages\.dev|[A-Za-z]:\\Users\\/, '사내 주소 · 경로'],
  [/["'`(]\/brand\/|pintel-logo\.png/, '식별 표식 경로 — STRIP_IMG_SRC 로 걷거나 그 공용을 EXCLUDE 로(DESIGN.md 「식별 표식」)'],
  // 목업 데이터 — 금지어가 아니라 **형식**으로 봅니다(세 번째 칸 = 이 경로에서만 봄 · 아이콘 경로 숫자가 IP 처럼 보여서).
  [/인천공항/, '실존 기관명 — SANITIZE 로 바꾸거나 화면을 뺄 것'],
  [/01[016789]-(?!0000-)\d{3,4}-\d{4}/, '휴대전화 형식 — SANITIZE 로 바꾸거나 화면을 뺄 것'],
  [/(?<![\d.])(?!10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)(?:1[1-9]|[2-9]\d|1\d\d|2[0-4]\d|25[0-5])(?:\.\d{1,3}){3}(?![\d.])/, '사설 대역 밖 IP — SANITIZE 로 바꾸거나 화면을 뺄 것', /\/screens\//],
];

/** 공용 파일 이름 → 레지스트리 항목 이름(TopNavigation → top-navigation) */
export const kebab = (s) => s.replace(/\.(jsx?|mjs)$/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();
