/**
 * 핀텔공방 - 디자인 시스템 컴포넌트 데이터
 */
import { ICONS, COLOR_PRIMARY, COLOR_STATUS, COLOR_ACCENT, COLOR_NEUTRAL,
  MOTION_DURATION, MOTION_EASING, SPACING, Z_LAYERS, SEMANTIC_SHADOW } from './tokens.js';
import { COMPONENT_CODE } from './components-code.js';

/**
 * 색 문서 페이지용 팔레트 파생 — tokens.js 단일 출처에서 만든다.
 *  이전에는 같은 팔레트를 이 파일에 손으로 복사해 뒀고, 그래서 상태색이 3종에서 멈추고
 *  'Native' 오타가 문서에만 남는 일이 생겼다. 표시명은 key 를 사람이 읽는 형태로 바꿔 만든다.
 */
const titleCase = (k) => k
  .replace(/^(primary|accent|neutral)/, '')
  .replace(/([A-Z])/g, ' $1')
  .replace(/^\s+/, '')
  .replace(/^\w/, (c) => c.toUpperCase()) || 'Normal';
// 모션 표도 토큰에서 파생한다(값이 두 곳에 있으면 갈라진다 — 색 팔레트와 같은 이유).
const durationRows = () => MOTION_DURATION.map((d) => [
  `Duration.${d.key.charAt(0).toUpperCase()}${d.key.slice(1)}`, `${d.ms}ms`, d.role, d.xamlKey,
]);
const easingRows = () => MOTION_EASING.map((e) => [
  `Easing.${e.key.charAt(0).toUpperCase()}${e.key.slice(1)}`, e.value, e.role, e.xamlKey,
]);
const paletteDoc = (group, arr) => arr.map((t) => ({
  name: `${group} / ${titleCase(t.key) || 'Normal'}`,
  hex: t.value,
  role: t.role,
  variable: t.variable,
}));

/** 계층 정의 */
export const TIERS = {
  'get-started': {
    id: 'get-started',
    label: 'Get Started',
    description: '핀텔 디자인 시스템 시작하기',
    categories: [
      {
        id: 'guide', name: '가이드',
        children: [
          { id: 'prompting-guide', name: '프롬프트 가이드' },
          { id: 'plan-terms-guide', name: '기획 용어 사전' },
          { id: 'badge-guide', name: 'Badge 사용 가이드' },
        ],
      },
    ],
  },
  foundation: {
    id: 'foundation',
    label: 'Foundation',
    description: '디자인 시스템의 기초가 되는 토큰과 스타일 가이드',
    groups: [
      {
        id: 'foundation-overview-group',
        label: '개요',
        categories: [
          {
            id: 'foundation-overview', name: 'Overview',
            children: [{ id: 'foundation-overview-default', name: 'Overview' }]
          }
        ]
      },
      {
        id: 'design-tokens',
        label: '디자인 토큰',
        categories: [
          {
            id: 'color', name: 'Color',
            children: [
              { id: 'color-primary', name: 'Color.Primary' },
              { id: 'color-status', name: 'Color.Status' },
              { id: 'color-accent', name: 'Color.Accent' },
              { id: 'color-neutral', name: 'Color.Neutral' },
            ],
          },
          {
            id: 'typography', name: 'Typography',
            children: [
              { id: 'typo-style', name: 'Typography.Style' },
              { id: 'typo-wordbreak', name: 'Word break' },
            ],
          },
          {
            id: 'iconography', name: 'Icon',
            children: [
              { id: 'icon-symbol', name: 'Icon' },
            ],
          },
          {
            id: 'brand-logo', name: 'Logo',
            children: [{ id: 'logo-default', name: 'Logo' }]
          },
        ]
      },
      {
        id: 'layout-depth',
        label: '레이아웃 및 깊이',
        categories: [
          { 
            id: 'layout-spacing', name: 'Spacing',
            children: [{ id: 'spacing-style', name: 'Spacing.Style' }] 
          },
          { 
            id: 'layout-elevation', name: 'Elevation',
            children: [{ id: 'elevation-style', name: 'Elevation.Style' }]
          },
        ]
      },
      {
        id: 'motion',
        label: '모션',
        categories: [
          {
            id: 'animation', name: 'Animation',
            children: [
              { id: 'anim-duration', name: 'Animation.Duration' },
              { id: 'anim-easing', name: 'Animation.Easing' },
            ],
          },
        ]
      }
    ],
  },
  component: {
    id: 'component',
    label: 'Component',
    description: '서비스를 구성하는 UI 컴포넌트',
    groups: [
      {
        id: 'actions',
        label: '액션',
        categories: [
          {
            id: 'action-area', name: 'Action area',
            children: [{ id: 'action-area-default', name: 'Action area' }]
          },
          {
            id: 'button', name: 'Button',
            children: [{ id: 'button-primary', name: 'Button' }]
          },
          {
            id: 'chip', name: 'Chip',
            children: [{ id: 'chip-closeable', name: 'Chip' }]
          },
          {
            id: 'text-button', name: 'Text button',
            children: [{ id: 'button-text', name: 'Text button' }]
          },
          {
            id: 'icon-button', name: 'Icon button',
            children: [{ id: 'button-icon', name: 'Icon button' }]
          }
        ]
      },
      {
        id: 'contents',
        label: '콘텐츠',
        categories: [
          {
            id: 'accordion', name: 'Accordion',
            children: [{ id: 'accordion-default', name: 'Accordion' }]
          },
          // Avatar · Avatar group: 관제 도메인 부적합(소셜/협업 태생, 사용 화면 0)으로 네비게이션에서 제외.
          //  COMPONENT_DOCS 정의는 보존 — 필요 시 이 블록에 category를 되살리면 복구됨.
          {
            id: 'card', name: 'Card',
            children: [{ id: 'card-panel', name: 'Card' }]
          },
          {
            id: 'content-badge', name: 'Content badge',
            children: [{ id: 'content-badge-default', name: 'Content badge' }]
          },
          {
            id: 'play-button', name: 'Play button',
            children: [{ id: 'play-button-default', name: 'Play button' }]
          },
          {
            id: 'list-card', name: 'List card',
            children: [{ id: 'list-card-default', name: 'List card' }]
          },
          {
            id: 'list-cell', name: 'List cell',
            children: [{ id: 'list-cell-default', name: 'List cell' }]
          },
          {
            id: 'section-header', name: 'Section header',
            children: [{ id: 'section-header-default', name: 'Section header' }]
          },
          {
            id: 'table', name: 'Table',
            children: [{ id: 'table-default', name: 'Table' }]
          },
          {
            id: 'video', name: 'Video',
            children: [{ id: 'media-video', name: 'Video' }]
          }
        ]
      },
      {
        id: 'selection-input',
        label: '선택 및 입력',
        categories: [
          { id: 'checkmark', name: 'Check mark', children: [{ id: 'control-checkmark', name: 'Check mark' }] },
          { id: 'checkbox', name: 'Checkbox', children: [{ id: 'control-checkbox', name: 'Checkbox' }] },
          { id: 'check-group', name: 'Check group', children: [{ id: 'control-check-group', name: 'Check group' }] },
          { id: 'date-picker', name: 'Date picker', children: [{ id: 'control-datepicker', name: 'Date picker' }] },
          { id: 'filter-button', name: 'Filter button', children: [{ id: 'filter-button-default', name: 'Filter button' }] },
          { id: 'framed-style', name: 'Framed style', children: [{ id: 'framed-style-default', name: 'Framed style' }] },
          { id: 'radio', name: 'Radio', children: [{ id: 'control-radio', name: 'Radio' }] },
          { id: 'search-field', name: 'Search field', children: [{ id: 'field-search', name: 'Search field' }] },
          { id: 'segmented-control', name: 'Segmented control', children: [{ id: 'control-segmented', name: 'Segmented control' }] },
          { id: 'select', name: 'Select', children: [{ id: 'control-select', name: 'Select' }] },
          { id: 'slider', name: 'Slider', children: [{ id: 'control-slider', name: 'Slider' }] },
          { id: 'switch', name: 'Switch', children: [{ id: 'control-switch', name: 'Switch' }] },
          { id: 'text-area', name: 'Text area', children: [{ id: 'field-textarea', name: 'Text area' }] },
          { id: 'text-field', name: 'Text field', children: [{ id: 'field-text', name: 'Text field' }] },
          { id: 'number-field', name: 'Number field', children: [{ id: 'field-number', name: 'Number field' }] },
        ]
      },
      {
        id: 'feedback',
        label: '피드백',
        categories: [
          { id: 'alert', name: 'Alert', children: [{ id: 'alert-default', name: 'Alert' }] },
          { id: 'fallback-view', name: 'Fallback view', children: [{ id: 'feedback-fallback', name: 'Fallback view' }] },
          { id: 'notice', name: 'Notice', children: [{ id: 'feedback-notice', name: 'Notice' }] },
          { id: 'push-badge', name: 'Push badge', children: [{ id: 'feedback-pushbadge', name: 'Push badge' }] },
          { id: 'section-message', name: 'Section message', children: [{ id: 'feedback-section-message', name: 'Section message' }] },
          { id: 'toast', name: 'Toast', children: [{ id: 'toast-default', name: 'Toast' }] },
        ]
      },
      {
        id: 'loading',
        label: '로딩',
        categories: [
          { id: 'loading', name: 'Loading', children: [{ id: 'loading-default', name: 'Loading' }] },
          // Skeleton: 실시간 스트리밍 관제엔 스피너(Loading)가 자연스러워 제외(사용 화면 0). COMPONENT_DOCS 보존.
        ]
      },
      {
        id: 'navigations',
        label: '내비게이션',
        categories: [
          { id: 'category', name: 'Category', children: [{ id: 'category-default', name: 'Category' }] },
          { id: 'breadcrumb', name: 'Breadcrumb', children: [{ id: 'breadcrumb-default', name: 'Breadcrumb' }] },
          { id: 'page-counter', name: 'Page counter', children: [{ id: 'nav-page-counter', name: 'Page counter' }] },
          { id: 'pagination', name: 'Pagination', children: [{ id: 'nav-pagination', name: 'Pagination' }] },
          // Pagination dots: 캐러셀·온보딩용이라 관제 부적합(사용 화면 0)으로 제외. COMPONENT_DOCS 보존.
          { id: 'progress-indicator', name: 'Progress indicator', children: [{ id: 'nav-progress-indicator', name: 'Progress indicator' }] },
          // Progress tracker: 다단계 위저드용으로 관제 사용처 없음(사용 화면 0)으로 제외. COMPONENT_DOCS 보존.
          { id: 'tab', name: 'Tab', children: [{ id: 'nav-tab', name: 'Tab' }] },
          { id: 'top-navigation', name: 'Top navigation', children: [{ id: 'nav-top', name: 'Top navigation' }] },
        ]
      },
      {
        id: 'presentation',
        label: '오버레이',
        categories: [
          { id: 'autocomplete', name: 'Autocomplete', children: [{ id: 'present-autocomplete', name: 'Autocomplete' }] },
          { id: 'menu', name: 'Menu', children: [{ id: 'present-menu', name: 'Menu' }] },
          { id: 'popover', name: 'Popover', children: [{ id: 'present-popover', name: 'Popover' }] },
          { id: 'popup', name: 'Popup', children: [{ id: 'present-popup', name: 'Popup' }] },
          { id: 'tooltip', name: 'Tooltip', children: [{ id: 'present-tooltip', name: 'Tooltip' }] },
        ]
      }
    ],
  },
  'service-domain': {
    id: 'service-domain',
    label: 'Service Domains',
    description: '서비스 도메인별 특화 가이드 및 컴포넌트 명세',
    groups: [
      {
        id: 'selective-control',
        label: '선별관제',
        categories: [
          {
            id: 'selective-overview', name: 'Overview',
            children: [{ id: 'selective-overview-default', name: 'Overview' }]
          },
          {
            id: 'event-badge', name: 'Event Badge',
            children: [{ id: 'event-badge-default', name: 'Event Badge' }]
          },
          {
            // AI 판정 배지 — Event Badge 바로 옆에 둡니다. 한 화면에 동시에 뜨는 **다른 축**이라
            //   문서에서 떨어뜨려 놓으면 "둘 중 뭘 쓰나"를 화면이 매번 다시 판단하게 됩니다.
            id: 'ai-verdict-badge', name: 'AI Verdict Badge',
            children: [{ id: 'ai-verdict-badge-default', name: 'AI Verdict Badge' }]
          },
          {
            id: 'detected-targets', name: 'Detected Target List',
            children: [{ id: 'detected-targets-default', name: 'Detected Target List' }]
          },
          {
            id: 'camera-radius', name: 'Camera Range Controller',
            children: [{ id: 'camera-radius-default', name: 'Camera Range Controller' }]
          },
          {
            id: 'event-grid', name: 'Event Grid',
            children: [{ id: 'event-grid-default', name: 'Event Grid' }]
          }
        ]
      },
      {
        id: 'smart-intersection',
        label: '스마트 교차로',
        categories: [
          {
            id: 'intersection-overview', name: 'Overview',
            children: [{ id: 'intersection-overview-default', name: 'Overview' }]
          },
          {
            id: 'intersection-overlay', name: 'Detection Overlay',
            children: [{ id: 'intersection-overlay-default', name: 'CCTV Detection Overlay' }]
          },
          {
            id: 'signal-queue', name: 'Signal Queue Indicator',
            children: [{ id: 'signal-queue-default', name: 'Signal Queue Indicator' }]
          },
          {
            id: 'traffic-flow', name: 'Traffic Flow Chart',
            children: [{ id: 'traffic-flow-default', name: 'Traffic Flow Chart' }]
          }
        ]
      },
      {
        id: 'pedestrian-actuated',
        label: '보행자 감응',
        categories: [
          {
            id: 'pedestrian-overview', name: 'Overview',
            children: [{ id: 'pedestrian-overview-default', name: 'Overview' }]
          },
          {
            id: 'pedestrian-sensor', name: 'Sensor Status',
            children: [{ id: 'pedestrian-sensor-default', name: 'Sensor Status' }]
          },
          {
            id: 'actuated-countdown', name: 'Countdown Timer',
            children: [{ id: 'actuated-countdown-default', name: 'Countdown Timer' }]
          },
          {
            id: 'audio-control', name: 'Audio Control Panel',
            children: [{ id: 'audio-control-default', name: 'Audio Control Panel' }]
          }
        ]
      },
      {
        id: 'smart-schoolzone',
        label: '스마트 스쿨존',
        categories: [
          {
            id: 'schoolzone-overview', name: 'Overview',
            children: [{ id: 'schoolzone-overview-default', name: 'Overview' }]
          },
          {
            id: 'speed-limit', name: 'Speed Limit Sign',
            children: [{ id: 'speed-limit-default', name: 'Speed Limit Sign' }]
          },
          {
            id: 'illegal-parking', name: 'Illegal Parking Detection',
            children: [{ id: 'illegal-parking-default', name: 'Illegal Parking Detection' }]
          },
          {
            id: 'crosswalk-warning', name: 'Crosswalk Warning Sign',
            children: [{ id: 'crosswalk-warning-default', name: 'Crosswalk Warning Sign' }]
          }
        ]
      }
    ]
  },
  console: {
    id: 'console',
    label: 'Console',
    description: '솔루션 도메인별 콘솔 — 무엇을 어디서 하는지 순서대로',
    groups: [
      {
        id: 'domain-console',
        label: '도메인별 콘솔',
        categories: [
          {
            id: 'selective-console', name: '선별관제',
            children: [{ id: 'selective-console-default', name: '선별관제' }]
          },
          {
            id: 'intersection-console', name: '스마트 교차로',
            children: [{ id: 'intersection-console-default', name: '스마트 교차로' }]
          },
          {
            id: 'pedestrian-console', name: '보행자 감응',
            children: [{ id: 'pedestrian-console-default', name: '보행자 감응' }]
          },
          {
            id: 'schoolzone-console', name: '스마트 스쿨존',
            children: [{ id: 'schoolzone-console-default', name: '스마트 스쿨존' }]
          },
          {
            id: 'vlm-console', name: 'AI 검증 (VLM)',
            children: [{ id: 'vlm-console-default', name: 'AI 검증 (VLM)' }]
          }
        ]
      },
      {
        // ⚠ 위 그룹과 **종류가 다릅니다** — 저 다섯은 관제사가 앉는 콘솔이고,
        //   이건 길에 서 있는 장비가 내는 표출입니다. 같은 탭에 둔 것은 한 솔루션의
        //   양쪽 끝(콘솔에서 정하고 현장이 낸다)이 떨어져 있으면 둘 다 반쪽이기 때문입니다.
        id: 'field-output',
        label: '현장 표출',
        categories: [
          {
            id: 'sdr-board', name: 'SDR 전광판',
            children: [{ id: 'sdr-board-default', name: 'SDR 전광판' }]
          }
        ]
      }
    ]
  },
  updates: {
    id: 'updates',
    label: 'Updates',
    // 사이트 전체의 변경 기록 — AI Agent 탭 안에 있던 것을 꺼냈습니다(내용이 AI Agent 소속이 아니라
    //   사이트 전체에 대한 것). 화면 공용은 library-changelog(src/data/changelog.js) 그대로입니다.
    description: '이 디자인 시스템에서 무엇이 언제 달라졌는지 — 업데이트 노트',
    groups: [
      {
        id: 'updates-log',
        label: '기록',
        categories: [
          { id: 'tpl-mcp', name: 'MCP 현황', children: [{ id: 'library-mcp', name: 'MCP 현황' }] },
          {
            id: 'tpl-changelog', name: '업데이트 노트',
            children: [{ id: 'library-changelog', name: '업데이트 노트' }]
          }
        ]
      },
      {
        // 공용 커버리지 — Component 탭 '현황'에서 옮겨 왔습니다. id 는 그대로 둡니다
        //   (COMPONENT_DOCS 키·기존 링크가 이 id 를 봅니다 — 바꾸면 링크가 끊어집니다).
        id: 'updates-coverage',
        label: '현황',
        categories: [
          {
            id: 'component-overview', name: '디자인시스템 현황',
            children: [{ id: 'component-overview-default', name: '디자인시스템 현황' }]
          },
          {
            // Progress Board — Component 탭 '현황' 에서 옮겨 왔습니다(그 그룹은 이것 하나뿐이라 비웠습니다).
            //   ⚠ id 는 그대로 둡니다: COMPONENT_DOCS 키와 기존 링크가 이 id 를 봅니다.
            //   여기 두는 이유는 「디자인시스템 현황」과 **묻는 질문이 이어지기 때문**입니다 —
            //   앞은 "무엇이 몇 개 있나", 뒤는 "그게 WPF 까지 얼마나 갔나". 둘 다 시간축 질문이고,
            //   업데이트 노트("무엇이 언제 달라졌나")와 같은 탭에 있어야 셋이 한 줄기로 읽힙니다.
            id: 'component-progress', name: 'Progress Board',
            children: [{ id: 'component-progress-default', name: 'Progress Board' }]
          }
        ]
      }
    ]
  },
  library: {
    id: 'library',
    label: 'Library',
    description: '컴포넌트 구성 라이브러리',
    groups: [
      // 신규 업데이트 화면 — 오너 2026-11-04 「맨 위에 신규 화면 목록을 만들어서 GIS 화면, NPU 화면, NVR 화면 이렇게 맨 위로」
      //   → 「신규 업데이트 화면 [ GIS관제 화면, NPU 공군 발표 화면, NVR 관제 화면 ] 이렇게 하위로 넣고 제목을 수정」.
      //   → 2026-11-11 「지금 진행은 다 신규 업데이트 화면 목록에 넣어줘」 — 진행 중인 화면(NVR 넷 · 고속검색)은 이 묶음에 둡니다.
      //   → 「GIS 관제 화면엔 3D화면 만들던걸 적용해줘놔」: GIS관제 화면 = 3D 시안(library-auto-gis-tilt)을 AI Agent › 자동 제안에서 옮김.
      //     원본 GIS 관제 두 화면은 관제 화면 › GIS 관제 로 되돌렸습니다. 한 화면은 사이드바에 한 번만 둡니다(NPU · NVR 도 원래 자리에서 옮김).
      //   ⚠ 3D 시안은 여전히 **승인 전 시안**입니다 — 원본(library-gis-monitor)에 합치지 않았고, Library 탭에 있어도
      //     plan_screen 출발 화면 후보에서는 빠집니다(mcp/tools.mjs PRODUCT_SCREENS 가 library-auto-* 를 제외).
      {
        id: 'library-new', label: '신규 업데이트 화면',
        categories: [
          { id: 'tpl-gis-3d', name: 'GIS관제 화면', children: [{ id: 'library-auto-gis-tilt', name: 'GIS관제 화면 (3D)' }] },
          { id: 'tpl-npu', name: 'NPU 공군 발표 화면', children: [{ id: 'library-selective-ai-npu', name: '공군NPU 슬라이드' }, { id: 'library-selective-ai-npu2', name: '공군NPU 슬라이드2' }] },
          { id: 'tpl-nvr', name: 'NVR 관제 화면', children: [
            { id: 'library-nvr-playback', name: 'NVR 재생' },
            { id: 'library-nvr-status', name: 'NVR 상태' },
            { id: 'library-nvr-log', name: 'NVR 로그' },
            { id: 'library-nvr-settings', name: 'NVR 설정' },{ id: 'library-nvr', name: 'NVR UI' }] },
          // 고속검색 — 오너 2026-11-11 「지금 진행은 다 신규 업데이트 화면 목록에 넣어줘」(처음엔 이벤트 묶음에 등록 · 한 화면은 사이드바에 한 번만이라 거기서 뺌).
          { id: 'tpl-fast-search', name: '고속검색', children: [
            { id: 'library-fast-search', name: '고속검색' }, { id: 'library-fast-search-01', name: '고속검색_01' }, { id: 'library-fast-search-02', name: '고속검색_02' }, { id: 'library-fast-search-03', name: '고속검색_03' }, { id: 'library-fast-search-04', name: '고속검색_04' }] },
        ]
      },
      {
        id: 'library-account', label: '계정',
        categories: [
          { id: 'tpl-landing', name: '시작 화면 설정', children: [
            { id: 'library-landing-noscreen', name: '시작 화면 없음 안내' },{ id: 'library-landing-setting', name: '시작 화면 설정' }] },
          { id: 'tpl-login', name: '로그인', children: [{ id: 'library-login', name: '로그인' }] },
          { id: 'tpl-signup', name: '회원가입', children: [{ id: 'library-signup', name: '회원가입' }] },
        ]
      },
      {
        id: 'library-monitoring', label: '관제 화면',
        categories: [
          { id: 'tpl-selective-ai', name: 'AI 판정', children: [{ id: 'library-selective-ai', name: 'AI 판정' }, { id: 'library-selective-ai-real', name: 'AI판정_실제' }] },
          { id: 'tpl-gis', name: 'GIS 관제', children: [
            { id: 'library-gis-web', name: 'GIS 관제 2 (웹)' },{ id: 'library-gis-monitor', name: 'GIS 관제' }] },
          { id: 'tpl-dashboard3', name: '대시보드 3 (shadcn 원본)', children: [{ id: 'library-dashboard3', name: '관제 대시보드 3 — shadcn 원본 테마' }] },
          { id: 'tpl-dashboard2', name: '대시보드 2 (shadcn)', children: [{ id: 'library-dashboard2', name: '관제 대시보드 2 — shadcn 규격' }] },
          { id: 'tpl-tile-split', name: '타일 분할 레이아웃', children: [{ id: 'library-tile-split', name: '타일 분할 레이아웃' }] },
          { id: 'tpl-dashboard', name: '대시보드', children: [{ id: 'library-dashboard', name: '대시보드' }] },
          {
            id: 'tpl-live', name: '실시간 영상',
            children: [
            { id: 'library-unassigned2', name: '미배치 채널 확인 (F-2) — 2안 공용 조립' },
              { id: 'library-live', name: '기본' },
              { id: 'library-live-web', name: '기본 — web (shadcn)' },
              { id: 'library-live-focus', name: 'Focus (고정)' },
              { id: 'library-auto-switch', name: '이벤트 자동 전환 설정 (F-6)' },
              { id: 'library-unassigned', name: '미배치 채널 확인 (F-2)' },
              { id: 'library-dragnet', name: '투망관제 · 주변 카메라 보기 (F-9)' },
              { id: 'library-event-popup', name: '이벤트 자동 팝업 (D-3)' },
              { id: 'library-event-popup-live', name: '이벤트 자동 팝업 (화면)' },
              { id: 'library-auto-window-unified', name: '이벤트 자동 창 통합안 (제안)' },
            ]
          },
          { id: 'tpl-selective', name: '선별관제 모니터링', children: [
            { id: 'library-selective', name: '선별관제 모니터링' },
            { id: 'library-selective-active', name: '선별관제 모니터링 (운영 중)' },
            { id: 'library-selective-eventdetail', name: '이벤트 상세 · 주변 카메라 보기 (F-9 진입)' },
            { id: 'library-selective-away', name: '자리비움 수신자' },
          ] },
        ]
      },
      {
        id: 'library-event', label: '이벤트',
        categories: [
          { id: 'tpl-event-search-ai', name: '이력조회 — AI 판정 컬럼·필터', children: [{ id: 'library-event-search-ai', name: '이력조회 — AI 판정 컬럼·필터' }] },
          { id: 'tpl-event-search', name: '이벤트 조회', children: [{ id: 'library-event-search', name: '이벤트 조회' }] },
          { id: 'tpl-event-activation', name: '이벤트 활성화 관리', children: [{ id: 'library-event-activation', name: '이벤트 활성화 관리' }] },
          { id: 'tpl-event-def', name: '이벤트 정의', children: [{ id: 'library-event-def', name: '이벤트 정의' }] },
          { id: 'tpl-event-def-add', name: '이벤트 정의 추가', children: [{ id: 'library-event-def-add', name: '이벤트 정의 추가' }] },
          { id: 'tpl-event-display', name: '이벤트 표시 설정', children: [
            { id: 'library-event-display', name: '내 설정 (자가)' },
            { id: 'library-event-display-proxy', name: '대리 설정 (관리자)' },
            { id: 'library-event-display-proxy2', name: '대리 설정 2 (shadcn 원본 조립)' },
            { id: 'library-event-display-simple', name: '간소안 (2단, 비교용)' },
          ] },
        ]
      },
      {
        id: 'library-settings', label: '설정',
        categories: [
          { id: 'tpl-sdr-overlay', name: 'SDR 오버레이', children: [
            { id: 'library-sdr-style', name: '카메라별 표출 스타일' },{ id: 'library-sdr-overlay', name: 'SDR 오버레이 편집기' }] },
          { id: 'tpl-ai-verify', name: 'AI 검증 설정', children: [{ id: 'library-ai-verify', name: 'AI 검증 설정' }] },
          { id: 'tpl-equipment', name: '외부장비', children: [{ id: 'library-vms-display', name: '전광판 화면구성 (VMS)' }] },
          { id: 'tpl-equipment2', name: '외부장비 2', children: [{ id: 'library-vms-display2', name: '전광판 화면구성 — 전체 화면' }] },
          { id: 'tpl-equipment3', name: '외부장비 3', children: [{ id: 'library-vms-display3', name: '전광판 화면구성 — 제품 창 그대로' }] },
          { id: 'tpl-equipment4', name: '외부장비 4', children: [{ id: 'library-vms-display4', name: '전광판 화면구성 — shadcn 원본 조립' }] },
          { id: 'tpl-settings', name: '장비 관리', children: [
            { id: 'library-permission-gates', name: '권한 설정 — 신규 게이트' },
            { id: 'library-menu-setting', name: '메뉴 설정' },{ id: 'library-settings', name: '장비 관리' }] },
          {
            id: 'tpl-camera-form', name: '카메라 정보 관리',
            children: [
              { id: 'library-camera-form', name: '기본 (단일 스크롤)' },
              { id: 'library-camera-form2', name: '탭형' },
            ]
          },
          { id: 'tpl-camera-group', name: '카메라 그룹 관리', children: [{ id: 'library-camera-group', name: '카메라 그룹 관리' }] },
          { id: 'tpl-events', name: '이벤트 관리', children: [{ id: 'library-events', name: '이벤트 관리' }] },
          { id: 'tpl-data-retention', name: '데이터 보관기간 설정', children: [{ id: 'library-data-retention', name: '데이터 보관기간 설정' }] },
          { id: 'tpl-alarm', name: '알림 설정', children: [{ id: 'library-alarm-settings', name: '알림 설정' }] },
          { id: 'tpl-permission', name: '권한 설정', children: [{ id: 'library-permission', name: '권한 설정' }] },
          { id: 'tpl-account-mgmt', name: '계정 관리', children: [
            { id: 'library-account-mgmt', name: '관리자 (대리 진입 가능)' },
            { id: 'library-account-mgmt-noperm', name: '운영자 (권한 없음)' },
          ] },
        ]
      },
      {
        id: 'library-report', label: '이력·통계',
        categories: [
          { id: 'tpl-history', name: '이력 조회', children: [{ id: 'library-history', name: '이력 조회' }] },
          { id: 'tpl-stats', name: '통계 보고서', children: [{ id: 'library-stats', name: '통계 보고서' }] },
        ]
      },
    ]
  },
  'ai-agent': {
    id: 'ai-agent',
    label: 'AI Agent',
    description: 'AI 에이전트 기반 UX 자동화 분석 및 활용성 리뷰',
    groups: [
      {
        id: 'ai-agent-review',
        label: 'UX Review',
        categories: [
          {
            id: 'tpl-ux-agent', name: 'UX Agent 활용성 리뷰',
            children: [{ id: 'library-ux-agent', name: 'UX Agent 활용성 리뷰' }]
          }
        ]
      },
      {
        id: 'ai-agent-skills',
        label: 'Skills',
        categories: [
          {
            id: 'tpl-agent-skills', name: '에이전트 스킬',
            children: [{ id: 'library-agent-skills', name: '에이전트 스킬 (내려받기)' }]
          }
        ]
      },
      {
        // MCP 가 에이전트에게 무엇을 어떻게 찾아 주는가 — 제품 화면이 아니라 이 디자인 시스템의 도구 기록입니다.
        id: 'ai-agent-knowledge',
        label: 'Knowledge',
        categories: [
          { id: 'tpl-agent-rag', name: '지식 검색(RAG)', children: [{ id: 'library-rag-pipeline', name: '지식 검색 파이프라인' }] },
        ]
      },
      {
        // 유휴 감시가 오너 부재 중에 만든 복사본 — 원본 Library 화면은 그대로 두고 여기에만 새 항목을 답니다(2026-10-08 오너 · .claude/skills/idle-watch).
        //   ⚠ Library 탭이 아니라 여기인 이유: Library 에 두면 plan_screen 이 「출발점 화면」으로 추천합니다(eval plan-product-only).
        id: 'ai-agent-auto',
        label: 'Auto',
        categories: [
          { id: 'tpl-agent-auto', name: '자동 제안 (복사본)', children: [{ id: 'library-auto-proposals', name: '자동 제안 기록' }, { id: 'library-auto-batch-count-blue', name: '일괄처리 건수 파랑 (시안)' }, { id: 'library-auto-ai-real-fast', name: 'AI판정_실제 빠른 도착 (시안)' }, { id: 'library-auto-ai-real-fast-full', name: 'AI판정_실제 빠른 도착 · F11 꽉 찬 화면 (시안)' }, { id: 'library-auto-selective-row-keys', name: '선별관제 목록 키보드 (시안)' }, { id: 'library-auto-gis-pin-shape', name: 'GIS 핀 등급 모양 (시안)' }, { id: 'library-auto-gis-legend-lite', name: 'GIS 가벼운 범례 (시안)' }, { id: 'library-auto-gis-mini-stamp', name: 'GIS 미니 카드 판정 표시 (시안)' }, { id: 'library-auto-gis-pin-hit', name: 'GIS 회색 핀 클릭 영역 (시안)' }, { id: 'library-auto-gis-dark-map', name: 'GIS 어두운 지도 (시안 A)' }, { id: 'library-auto-gis-tidy', name: 'GIS 정보 정리 (시안 B)' }] },
        ]
      }
    ]
  },
  // Asset — 빌드된 에셋(3D 미리보기 등)을 그대로 띄우는 탭(오너 2026-12-02 「이것도 상단에 ASSET 탭 만들어서 배포해줘」).
  //   컴포넌트 · 화면이 아니라 **완성된 HTML 한 장**을 iframe 으로 엽니다(src/components/AssetViewer.jsx · 파일은 public/asset3d/ · 출처 표는 그 폴더 README).
  //   mcp: false — MCP list_components · llms.txt 에 싣지 않습니다(공용 컴포넌트가 아니라 결과물이라 · 실으면 「문서 없는 컴포넌트」로 셈해짐).
  asset: {
    id: 'asset',
    label: 'Asset',   // 오너 2026-12-02 「Asset 으로 수정해줘」(처음 ASSET — 다른 탭처럼 첫 글자만 대문자)
    description: '빌드된 3D 미리보기 등 결과물을 그대로 띄워 봅니다',
    mcp: false,
    groups: [
      {
        id: 'asset-3d',
        label: '3D',
        categories: [
          { id: 'asset-3d-preview', name: '3D 미리보기', children: [{ id: 'asset-camera-3d', name: '카메라 3D 미리보기' }] },
        ]
      }
    ]
  }
};

/** 유틸: 모든 카테고리를 flat 배열로 (nameToId 안에서 사용) */
export const CATEGORIES = Object.values(TIERS).flatMap(tier => 
  tier.groups ? tier.groups.flatMap(g => g.categories) : (tier.categories || [])
);

export const SPACING_MAP = ['none', 'px', '25', '50', '100', '200', '250', '300', '400', '500', '600', '800', '1000', '1200', '1300', '1400', '1500'];

export const COMPONENT_DOCS = {
  'prompting-guide': {
    name: '프롬프트 가이드',
    description: 'MCP(공용 코드·토큰·판단 규칙)를 최대한 활용해 관제 화면·컴포넌트를 설계하도록 프롬프트를 작성하는 방법입니다.',
    // 본문 단일 출처는 docs/prompting-guide.md — ComponentDoc.jsx가 ?raw 로 읽어 렌더(단일 출처).
    customLayout: 'markdown',
  },
  'badge-guide': {
    name: 'Badge 사용 가이드',
    description: '배지 종류(Event Badge·Content Badge·상태 칩·Count·Push)가 많아 혼동되기 쉽습니다. 상황별로 어떤 배지를 어떤 형태·색으로 써야 하는지 실제 배지 예시와 함께 정리한 가이드입니다.',
    // 전용 JSX 렌더 — ComponentDoc.jsx가 componentId==='badge-guide'일 때 <BadgeGuidePage/> 반환(마크다운 경로 아님).
    customLayout: 'badge-guide',
  },
  "feedback-fallback": {
    "name": "Fallback view",
    "description": "데이터 로드 실패, 빈 상태, 권한 없음 등 정상 콘텐츠를 표시할 수 없을 때 안내 일러스트와 문구, 액션 버튼을 제공하는 대체 화면 컴포넌트입니다.",
    "overview": "Fallback view는 일러스트(또는 상태 아이콘)와 안내 제목, 보조 설명 문구, 재시도 또는 후속 액션 버튼으로 구성된 대체 화면입니다. variant 속성으로 에러(error), 빈 상태(empty), 권한 없음(forbidden) 등 상황별 변형을 지원하며, 각 변형은 상태색과 문구가 달라집니다. 관제 대시보드의 패널 단위 영역과 전체 페이지 영역 모두에 배치할 수 있도록 컴팩트(compact)와 풀(full) 크기 변형을 제공합니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "error: 위험색 Native(#FF6363) 아이콘과 재시도 버튼을 노출하며 데이터 로드 실패 상황에 사용"
          },
          {
            "condition": "empty: 보조텍스트(#888) 톤의 일러스트로 표시 데이터 없음 상태를 안내"
          },
          {
            "condition": "forbidden: 주의색 Cautionary(#FFA938) 아이콘으로 접근 권한 없음을 표시"
          },
          {
            "condition": "기본값은 empty이며 변형에 따라 아이콘 색상과 문구 구성이 전환됨"
          }
        ]
      },
      {
        "name": "size",
        "title": "크기 (Size)",
        "type": "enum",
        "conditions": [
          {
            "condition": "compact: 패널(#1a1a1a) 내부 배치용으로 아이콘 40px, 제목 14px, 상하 여백 24px (Spacing 24)"
          },
          {
            "condition": "full: 전체 페이지 영역용으로 아이콘 72px, 제목 18px, 상하 여백 64px (Spacing 64)"
          },
          {
            "condition": "공통적으로 다크 배경(#121212) 또는 패널(#1a1a1a) 위에 가운데 정렬되며 모서리 둥글기 8px 적용"
          }
        ]
      },
      {
        "name": "action",
        "title": "액션 버튼 (Action)",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "주요 액션은 Primary(#0066FF) 채움 버튼, 호버 시 Primary Strong(#3385FF)로 전환"
          },
          {
            "condition": "버튼 높이 36px, 모서리 둥글기 8px, 라벨 14px"
          },
          {
            "condition": "error 변형에서는 재시도 라벨이 기본 제공되며 onRetry 콜백과 연결"
          },
          {
            "condition": "액션이 없으면 버튼 영역은 렌더링되지 않음"
          }
        ]
      }
    ],
    "behavior": "정상 콘텐츠가 없을 때 부모 영역을 가득 채워 가운데 정렬로 표시되며, 액션 버튼 클릭 시 연결된 콜백(재시도 등)을 호출합니다. 재시도 진행 중에는 버튼이 로딩 상태로 전환되어 중복 호출을 방지합니다.",
    "usage": "교차로 영상 분석 패널의 데이터 로드 실패 시 compact error 변형으로 재시도 버튼을, 권한이 없는 단속 통계 페이지에는 full forbidden 변형을 배치하세요. 검색 결과가 없는 차량 조회 목록처럼 정상이지만 표시할 데이터가 없는 경우에는 empty 변형을 사용합니다.",
    "code": "function CameraPanel({ status, onRetry }) {\n  if (status === 'error') {\n    return (\n      <FallbackView\n        variant='error'\n        size='compact'\n        title={'영상 데이터를 불러오지 못했습니다'}\n        description={'네트워크 상태를 확인한 뒤 다시 시도하세요'}\n        actionLabel={'재시도'}\n        onRetry={onRetry}\n      />\n    );\n  }\n  return <CameraStream />;\n}"
  },
  "feedback-pushbadge": {
    "name": "Push badge",
    "description": "아이콘이나 메뉴 항목 위에 겹쳐 미확인 알림 개수나 새 이벤트 발생을 표시하는 Primary(브랜드색) 기반의 작은 오버레이 배지이다.",
    "overview": "Push badge는 관제 대시보드의 사이드 메뉴, 툴바 아이콘, 탭 헤더 위에 절대 위치로 겹쳐 미확인 항목을 강조하는 소형 알림 표식이다. 숫자형(count)과 점형(dot, 단순 발생 표시)의 두 가지 변형을 제공한다. 신규·미확인 알림은 Primary(#0066FF)를 배경으로 사용하고, 위험·긴급(예: 장애·사고)을 알릴 때는 상태색(error #FF6363)으로 매핑한다. 개수가 99를 초과하면 99+ 형태로 축약하고, 미확인 항목이 없으면(0) 비표시(hidden) 상태로 전환된다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형(Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "count(숫자형)과 dot(점형) 두 가지 값을 가진다"
          },
          {
            "condition": "count는 미확인 개수를 중앙 정렬로 표시하고 dot은 발생 여부만 표시한다"
          },
          {
            "condition": "기본 배경은 Primary(#0066FF). 위험·긴급 알림은 상태색 error(#FF6363)로 매핑"
          }
        ]
      },
      {
        "name": "count",
        "title": "알림 개수(Count)",
        "type": "number",
        "conditions": [
          {
            "condition": "숫자형 변형에서 표시되는 미확인 항목 수"
          },
          {
            "condition": "값이 0이면 배지를 비표시 처리한다"
          },
          {
            "condition": "99 초과 시 99+ 로 축약 표기하며 최소 너비 18px 를 유지한다"
          },
          {
            "condition": "글자 색상은 흰색 FFFFFF, 글자 크기 11px 굵게"
          }
        ]
      },
      {
        "name": "size",
        "title": "크기(Size)",
        "type": "enum",
        "conditions": [
          {
            "condition": "dot 변형은 지름 8px 원형"
          },
          {
            "condition": "count 변형은 높이 18px 에 모서리 둥글기 9px(완전 둥근 형태)"
          },
          {
            "condition": "아이콘 우측 상단 모서리에 겹치도록 오프셋 배치(top -4px, right -4px)"
          },
          {
            "condition": "다크 패널(1a1a1a) 위 대비를 위해 1px 보더(2e2e2e) 적용 가능"
          }
        ]
      }
    ],
    "behavior": "새 이벤트 수신 시 배지가 페이드인으로 나타나고 개수가 실시간 갱신되며, 사용자가 항목을 확인해 카운트가 0이 되면 자동으로 비표시 상태로 전환된다.",
    "usage": "미확인 돌발관제 이벤트나 신규 교통 사고 접수처럼 운영자의 즉각 대응이 필요한 메뉴 또는 아이콘에 사용한다(예: 좌측 메뉴 돌발관제 항목 위에 미확인 3건을 숫자형으로 표시). 단순 변경 알림에는 점형을 쓰고 정보성 안내에는 위험색 배지를 남용하지 않는다.",
    "code": "import { PushBadge } from '@pintel/ui';\n\nfunction MenuIcon() {\n  return (\n    <div style={{ position: 'relative', display: 'inline-block' }}>\n      <AlertIcon />\n      <PushBadge variant='count' count={3} />\n    </div>\n  );\n}\n\nfunction StatusDot() {\n  return (\n    <div style={{ position: 'relative', display: 'inline-block' }}>\n      <CctvIcon />\n      <PushBadge variant='dot' />\n    </div>\n  );\n}"
  },
  "feedback-notice": {
    "name": "Notice",
    "description": "아이콘 · 상태 문구 · 조치 버튼으로 이루어진 한 줄 알림 띠입니다. 화면·앱 전역에서 무언가 어긋나 있음을 알리고 곧바로 처리하러 갈 경로를 함께 줍니다.",
    "overview": "Notice는 타이틀바 중앙이나 패널 헤더 우측처럼 이미 크롬으로 구분된 줄에 놓여 \"지금 무엇이 어긋나 있고, 누르면 그것을 처리할 수 있다\"를 한 줄로 말하는 컴포넌트입니다. 공용은 src/ds/Notice.jsx 이며, 조치 버튼은 공용 Button(size='xs', 24px)을 그대로 씁니다. 이전에는 같은 아이디어가 화면마다 세 번 갈라져 있었습니다 — PrevaxTitleBar(37화면, 알약 크롬 + 인라인 span 버튼) · 알람 설정 패널 헤더(맨몸 + Tbtn, semibold) · 이벤트 표시 패널 헤더(맨몸 + Tbtn, bold). 문구 색도 label.alternative 와 cautionary 로 엇갈려 같은 상태가 화면마다 다르게 보였습니다. 이 공용이 그 셋을 하나로 흡수합니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형(Variant)",
        "type": "enum",
        "conditions": [
          { "condition": "pill(기본) — 배경 흰색 5% · 보더 Line Solid Alternative · radius 6px 의 알약 크롬. 배경과 구분이 필요한 자리" },
          { "condition": "capsule — iOS 결 알약: 테두리 없음 · 완전한 알약(R.full) · 배경 SEM.fill.alternative · 조치 버튼도 알약(Button shape pill — 확인 대기 축). 타이틀바 중앙 전역 경고(2026-11-11 오너 「여기 스트로크를 빼고 좀더 ios 느낌나게 만들어줘」 · 웹만 — XAML 미반영)" },
          { "condition": "plain — 크롬 없음. 패널 헤더처럼 이미 보더로 구분된 줄 안에 놓일 때" },
          { "condition": "문구 색이 variant 에 따라 달라지는 것은 의도입니다 — pill 은 칩 크롬이 \"구분된 덩어리\"라는 신호를 지므로 문구를 중립색(Label Alternative)으로 두고, plain 은 크롬이 없어 문구 색이 유일한 신호이므로 상태색을 씁니다" }
        ]
      },
      {
        "name": "severity",
        "title": "상태(Severity)",
        "type": "enum",
        "conditions": [
          { "condition": "caution(기본) — Cautionary #FFA938 · warning 아이콘. 조치가 필요하지만 즉시는 아닌 상태(비활성 장비 · 지연)" },
          { "condition": "error — Negative #FF6363 · error 아이콘. 장애 · 연결 끊김 등 즉시 조치" },
          { "condition": "positive — Positive #1ED45A · check_circle 아이콘. 정상 복구 · 완료 확인" },
          { "condition": "info 는 제공하지 않습니다 — Foundation 아이콘 세트에 info 글리프가 없어(warning 과 error 가 같은 글리프를 공유) 잘못된 아이콘이 붙습니다. 아이콘이 생기면 축을 넓히세요" },
          { "condition": "선별관제 3밴드(EVENT_BADGE_SEV, 위험/경고/주의)는 이벤트 위험도 전용이므로 여기로 끌어오지 않습니다 — 이쪽은 시스템 상태 팔레트(SEM.status)입니다" }
        ]
      },
      {
        "name": "action / onAction",
        "title": "조치 버튼",
        "type": "string / function",
        "conditions": [
          { "condition": "action 에 라벨(예: '관리')을 주면 공용 Button(variant='default', size='xs', 24px)이 문구 오른쪽에 붙습니다" },
          { "condition": "action 이 없으면 버튼을 그리지 않고 알약 좌우 여백을 대칭(3px 8px)으로 바꿉니다" },
          { "condition": "인라인 span·화면 전용 Tbtn 으로 버튼을 다시 만들지 마세요 — hover·focus-visible 이 그 자리에서만 사라집니다" }
        ]
      },
      {
        "name": "children",
        "title": "상태 문구",
        "type": "ReactNode",
        "conditions": [
          { "condition": "Caption 1(12px) 한 줄. pill 은 W.medium, plain 은 W.semibold" },
          { "condition": "색만으로 구분하지 않도록 상태를 항상 글로 적습니다(색맹 접근성) — 예: \"3개 카메라 비활성화\"" },
          { "condition": "줄바꿈하지 않습니다(whiteSpace: nowrap) — 여러 줄이 필요하면 Section message 를 쓰세요" }
        ]
      }
    ],
    "behavior": "role=\"status\" 로 노출되어 보조기술이 상태 변화를 읽습니다. severity 를 바꾸면 아이콘과 색이 함께 전환되고, variant 를 바꾸면 알약 크롬과 문구 색이 같이 바뀝니다. 폭은 내용에 맞춰 줄어들며(inline-flex · flexShrink 0) 좁은 자리에서도 줄바꿈 없이 유지됩니다.",
    "usage": "타이틀바 중앙의 전역 경고(예: \"3개 카메라 비활성화\" + 관리)에는 variant='capsule'(2026-11-11 · 그전 pill) 을, 패널 헤더 우측의 화면 범위 경고(예: \"4개 카메라 이벤트 비활성화\" + 관리)에는 variant='plain' 을 씁니다. 카드·폼 **영역 내부**의 인라인 메시지는 이 컴포넌트가 아니라 Section message 입니다 — 경계는 스코프입니다(전역/화면 = Notice, 영역 내부 = Section message). 잠깐 떴다 사라지는 알림은 Toast 를 쓰세요.",
    "tokensUsed": [
      "상태색: caution #FFA938(T.cautionary) · error #FF6363(T.error) · positive #1ED45A(T.positive)",
      "알약 배경 흰색 5%(N.neutral99 5%) · 보더 SEM.line.solidAlternative · radius 6px",
      "capsule: 테 없음 · R.full · 채움 SEM.fill.alternative · 조치 Button shape pill",
      "문구 TYPE.caption1 · pill W.medium / plain W.semibold · pill 문구색 SEM.label.alternative",
      "간격 SP[8] · 아이콘 14px · 조치 버튼 공용 Button size='xs'(24px)"
    ],
    "aliases": ["전역 알림", "전역 경고", "상단 경고", "타이틀바 경고", "경고 띠", "알림 띠", "조치 버튼", "비활성화 알림", "notice", "global notice", "app bar notice", "status strip"],
    "antiPatterns": [
      "카드·폼 영역 내부 메시지로 사용 금지 → Section message 를 쓰세요(스코프가 다릅니다)",
      "일시적으로 떴다 사라지는 알림으로 사용 금지 → Toast",
      "조치 버튼을 인라인 span·Tbtn 으로 다시 만들지 말 것 → action prop(공용 Button)",
      "여러 줄 본문을 넣지 말 것(한 줄 띠 전용)",
      "색만으로 상태를 말하지 말 것 — 문구를 항상 함께 적습니다"
    ],
    "examples": [
      "<Notice variant=\"capsule\" action=\"관리\" onAction={openCameras}>3개 카메라 비활성화</Notice>",
      "<Notice variant=\"plain\" action=\"관리\" onAction={openCameras}>4개 카메라 이벤트 비활성화</Notice>",
      "<Notice severity=\"error\" action=\"확인\">분석서버 1대 연결 끊김</Notice>"
    ]
  },
  "feedback-section-message": {
    "name": "Section message",
    "description": "특정 영역 내부에 인라인으로 표시되어 정보, 주의, 오류, 성공 상태를 좌측 아이콘과 제목 및 본문으로 전달하는 메시지 박스입니다.",
    "overview": "Section message는 관제 대시보드의 패널이나 폼 영역 안에 인라인으로 배치되어 사용자에게 맥락 기반 안내를 전달하는 컴포넌트입니다. 좌측 상태 아이콘과 제목, 본문 텍스트로 구성되며 정보(파랑), 주의(주황), 오류(빨강), 성공(초록)의 네 가지 변형을 제공합니다. 각 변형은 핀텔 다크 테마 토큰을 기반으로 상태별 색상을 적용해 교통 관제 화면에서 위험도를 직관적으로 구분하도록 설계되었습니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형(Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "info(정보)는 Primary Strong(3385FF) 아이콘과 좌측 보더, 본문 텍스트는 기본 흰색 계열 적용"
          },
          {
            "condition": "caution(주의)는 Cautionary(FFA938) 아이콘과 좌측 보더로 경고성 상황을 표시"
          },
          {
            "condition": "error(오류)는 Native 위험(FF6363) 아이콘과 좌측 보더로 장애 또는 실패 상황을 표시"
          },
          {
            "condition": "success(성공)는 Status Positive(1ED45A) 아이콘과 좌측 보더로 정상 처리 완료를 표시"
          }
        ]
      },
      {
        "name": "title",
        "title": "제목",
        "type": "string",
        "conditions": [
          {
            "condition": "변형 상태 색상과 동일한 강조 색상으로 표기되는 한 줄 제목"
          },
          {
            "condition": "Body 기준보다 굵은 가중치를 사용하며 좌측 아이콘과 수직 정렬"
          },
          {
            "condition": "비워 두면 본문만 단독 노출"
          }
        ]
      },
      {
        "name": "children",
        "title": "본문(Content)",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "Body 14px 크기에 보조 텍스트 색상(888) 또는 기본 텍스트 색상으로 표시"
          },
          {
            "condition": "컨테이너 배경은 패널(1a1a1a) 위 입력(1e1e1e) 톤, 보더는 2e2e2e, 모서리 둥글기 8px"
          },
          {
            "condition": "좌측 패딩으로 아이콘 영역과 본문 영역을 분리해 가독성 확보"
          }
        ]
      }
    ],
    "behavior": "변형 값에 따라 좌측 아이콘과 강조 색상이 자동으로 전환되며, 본문은 여러 줄로 늘어나도 박스 높이가 내용에 맞춰 확장됩니다. 인라인 요소이므로 부모 영역의 너비를 따라 가득 차도록 배치됩니다.",
    "usage": "신호 연동 실패나 CCTV 연결 끊김 같은 장애 상황에는 error 변형을, 차량 정체 임계치 접근 등 주의가 필요한 상황에는 caution 변형을 사용하세요. 폼 영역 내 입력 안내에는 info를, 설정 저장 완료 알림에는 success를 활용하면 관제 흐름에서 상태를 일관되게 전달할 수 있습니다.",
    "tokensUsed": ["variant 색: info #3385FF · caution #FFA938 · error #FF6363 · success #1ED45A", "컨테이너 배경 #1e1e1e · 보더 #2e2e2e · radius 8", "좌측 상태색 accent 보더", "본문 Body 14px · 보조 #888"],
    "aliases": ["영역 경고", "인라인 알림", "상태 메시지", "주의 배너", "오류 안내", "정보 안내", "콜아웃", "섹션 메시지", "인라인 안내", "안내 상자", "section message", "inline alert", "banner", "callout"],
    "antiPatterns": ["타이틀바·탭 위 전역 경고 배너로 사용 금지(영역 내부 인라인 전용)", "작은 인라인 칩/배지를 즉흥 제작하지 말 것 → 이 컴포넌트 사용", "잠깐 떴다 사라지는 일시 알림용으로 사용하지 말 것(인라인 지속 메시지 전용)"],
    "examples": ["<SectionMessage variant='caution' title='정체 임계치 접근'>강변북로 평균 속도가 기준치 이하입니다.</SectionMessage>", "<SectionMessage variant='error' title='신호 연동 실패'>제어기 연결이 끊어졌습니다. 네트워크를 확인하세요.</SectionMessage>"],
    "code": "import { SectionMessage } from '@pintel/ui';\n\nfunction SignalPanel() {\n  return (\n    <div>\n      <SectionMessage variant='error' title='신호 연동 실패'>\n        교차로 12번 신호 제어기와의 연결이 끊어졌습니다. 네트워크 상태를 확인하세요.\n      </SectionMessage>\n\n      <SectionMessage variant='caution' title='정체 임계치 접근'>\n        강변북로 구간의 평균 속도가 기준치 이하로 떨어지고 있습니다.\n      </SectionMessage>\n\n      <SectionMessage variant='success' title='설정 저장 완료'>\n        관제 구역 설정이 정상적으로 반영되었습니다.\n      </SectionMessage>\n    </div>\n  );\n}"
  },
  "loading-default": {
    "name": "Loading",
    "description": "처리 또는 데이터 수신 중임을 시각적으로 알리는 로딩 인디케이터 컴포넌트입니다.",
    "overview": "Loading은 관제 대시보드에서 교통 영상 분석, 검지 데이터 조회, 보고서 생성 등 비동기 처리가 진행되는 동안 사용자에게 진행 상태를 전달하는 컴포넌트입니다. 원형 스피너(circular)와 선형 진행 바(linear) 두 가지 변형을 제공하며, 전체화면 오버레이/특정 영역/버튼 인라인 등 적용 범위에 따라 크기와 배치가 달라집니다. 스피너는 핀텔 브랜드 컬러로 회전하여 시스템이 정상 동작 중임을 직관적으로 표현합니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "circular(원형 스피너) · linear(선형 진행 바) · wave(물 채움) 세 가지 값을 가짐"
          },
          {
            "condition": "circular은 회전 트랙으로 트랙은 보더색 #2e2e2e, 활성 호는 Primary Strong #3385FF 적용"
          },
          {
            "condition": "linear은 높이 4px 바로 배경 #1e1e1e 위에 Primary #0066FF 진행색 채움"
          },
          {
            "condition": "wave는 원형 컨테이너(테두리 Primary)에 value%까지 물이 차오르고 표면이 출렁이며 중앙에 퍼센트 표기 — 진행률 시각화에 사용"
          },
          {
            "condition": "무한 회전 또는 진행 시 모서리 둥글기 8px 기준의 라운드 처리"
          }
        ]
      },
      {
        "name": "scope",
        "title": "적용 범위 (Scope)",
        "type": "enum",
        "conditions": [
          {
            "condition": "fullscreen은 배경 #121212 기준 70퍼센트 불투명도 딤 레이어 위 중앙 정렬"
          },
          {
            "condition": "inline은 버튼 내부 텍스트 좌측에 16px 크기 스피너로 배치"
          },
          {
            "condition": "region은 패널 #1a1a1a 내부 중앙에 위치하며 권장 크기 40px"
          },
          {
            "condition": "보조 안내 문구는 보조텍스트 #888, Body 14px로 스피너 하단 표기"
          }
        ]
      },
      {
        "name": "status",
        "title": "상태 색상 (Status)",
        "type": "enum",
        "conditions": [
          {
            "condition": "기본 처리 중은 Primary 계열 (Primary Strong #3385FF) 회전색 사용"
          },
          {
            "condition": "경고성 대기(지연 발생)는 Cautionary #FFA938로 스피너색 전환"
          },
          {
            "condition": "오류 발생 직전 재시도 대기는 Native 위험 #FF6363 적용 가능"
          },
          {
            "condition": "정상 완료 직전 전환 피드백은 Status Positive #1ED45A 사용"
          }
        ]
      }
    ],
    "behavior": "마운트되는 즉시 스피너 회전 또는 바 진행 애니메이션을 시작하며, 처리가 완료되어 언마운트될 때 자연스럽게 사라집니다. 전체화면 변형은 반투명 딤 레이어로 하단 콘텐츠 조작을 차단하고, 영역 변형은 해당 패널 내부 중앙에 정렬됩니다.",
    "usage": "교차로 CCTV 영상 로딩이나 검지 통계 집계처럼 수 초 이상 걸리는 작업에는 원형 스피너를 영역 또는 전체화면으로 사용하고, 진행률을 알 수 있는 데이터 내보내기에는 선형 바를 권장합니다. 조회 버튼 클릭 후 응답 대기 시에는 버튼 인라인 변형으로 중복 클릭을 방지하세요.",
  },
  "loading-skeleton": {
    "name": "Skeleton",
    "description": "콘텐츠 로드 전 실제 레이아웃 형태의 회색 플레이스홀더를 표시하고 shimmer 애니메이션으로 로딩 상태를 암시하는 컴포넌트입니다.",
    "overview": "Skeleton은 데이터가 도착하기 전 화면이 비어 보이는 것을 막기 위해 실제 위젯과 동일한 형태의 회색 블록을 미리 그려 줍니다. 텍스트줄(text), 원형(circle), 카드형(card) 세 가지 변형을 제공하며, 패널 배경(#1a1a1a) 위에서 보더(#2e2e2e)와 자연스럽게 어울리는 명도로 표현됩니다. 로딩 중에는 좌우로 흐르는 shimmer가 반복되고 데이터 수신 시 실제 콘텐츠로 교체됩니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "text 변형은 높이 14px(Body 기준)에 모서리 4px의 가로 막대로 표현하며 width prop으로 폭을 조절한다"
          },
          {
            "condition": "circle 변형은 정원 형태로 관제 운영자 아바타나 상태 아이콘 자리에 사용한다"
          },
          {
            "condition": "card 변형은 모서리 둥글기 8px의 사각 블록으로 교통 흐름 카드나 CCTV 썸네일 영역을 대체한다"
          }
        ]
      },
      {
        "name": "loading",
        "title": "로딩 상태 (Loading)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "true일 때 플레이스홀더와 shimmer를 노출하고 false일 때 자식 콘텐츠를 렌더링한다"
          },
          {
            "condition": "기본 베이스 색은 패널(#1a1a1a)보다 한 단계 밝은 회색 톤으로 보더(#2e2e2e) 근방의 명도를 사용한다"
          },
          {
            "condition": "shimmer 하이라이트는 보조텍스트(#888) 계열의 저채도 광원으로 좌에서 우로 약 1.4초 주기 반복한다"
          }
        ]
      },
      {
        "name": "size",
        "title": "크기 (Size)",
        "type": "string",
        "conditions": [
          {
            "condition": "width와 height를 px 또는 백분율로 받아 대체할 실제 위젯과 동일한 박스 크기로 맞춘다"
          },
          {
            "condition": "값을 생략하면 부모 폭을 100%로 채우고 height는 변형 기본값(text 14px)을 따른다"
          },
          {
            "condition": "여러 줄 텍스트는 마지막 줄 폭을 약 60%로 줄여 자연스러운 단락 형태를 만든다"
          }
        ]
      }
    ],
    "behavior": "loading이 true인 동안 회색 플레이스홀더 위로 shimmer가 반복 재생되며, 데이터가 도착해 loading이 false로 바뀌면 동일한 박스 위치에 실제 콘텐츠가 즉시 교체되어 레이아웃 이동(레이아웃 시프트)을 막습니다.",
    "usage": "관제 대시보드 진입 직후 교통량 차트, CCTV 썸네일, 이벤트 로그 테이블처럼 비동기로 채워지는 영역에 실제 위젯과 같은 크기로 배치해 빈 화면 깜빡임을 줄이세요. 데이터 지연이 길어질 수 있는 영상 스트림 패널에는 card 변형, 운영자 목록에는 circle과 text 조합을 권장합니다.",
    "code": "import { Skeleton } from '@pintel/ui';\n\nfunction TrafficPanel({ loading, data }) {\n  if (loading) {\n    return (\n      <div style={{ padding: 16 }}>\n        <Skeleton variant='card' width='100%' height={180} />\n        <Skeleton variant='text' width='70%' />\n        <Skeleton variant='text' width='40%' />\n      </div>\n    );\n  }\n  return <TrafficChart data={data} />;\n}\n\nfunction OperatorRow({ loading }) {\n  return (\n    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>\n      <Skeleton variant='circle' width={32} height={32} loading={loading} />\n      <Skeleton variant='text' width={120} loading={loading} />\n    </div>\n  );\n}"
  },
  "nav-page-counter": {
    "name": "Page counter",
    "description": "현재 페이지와 전체 페이지 수를 (3 / 12) 형태로 간결히 표시하는 위치 인디케이터 컴포넌트입니다.",
    "overview": "Page counter는 현재 페이지 값, 구분자(슬래시), 전체 페이지 값으로 구성되어 캐러셀이나 리스트, 문서 뷰에서의 현재 위치를 한눈에 안내합니다. 현재 값은 기본 텍스트로, 전체 값과 구분자는 보조 텍스트(#888)로 처리하여 위계를 둡니다. 활성(기본), 비활성(단일 페이지), 강조(현재 값 Primary Strong #3385FF) 변형을 지원하며 다크 패널(#1a1a1a) 위에서 사용됩니다.",
    "properties": [
      {
        "name": "current",
        "title": "현재 페이지 (Current)",
        "type": "number",
        "conditions": [
          {
            "condition": "1 이상 total 이하의 정수값을 표시"
          },
          {
            "condition": "기본 텍스트 14px, 강조 변형 시 Primary Strong #3385FF 적용"
          },
          {
            "condition": "total 초과 값 입력 시 total로 클램프 처리"
          }
        ]
      },
      {
        "name": "total",
        "title": "전체 페이지 (Total)",
        "type": "number",
        "conditions": [
          {
            "condition": "전체 페이지 수를 보조 텍스트(#888)로 표시"
          },
          {
            "condition": "구분자 슬래시도 동일하게 보조 텍스트(#888) 적용"
          },
          {
            "condition": "값이 1일 때 비활성 변형으로 전환되어 흐리게(#888) 단일 표기"
          }
        ]
      },
      {
        "name": "size",
        "title": "크기 (Size)",
        "type": "enum",
        "conditions": [
          {
            "condition": "sm(12px), md(14px 기본), lg(16px) 세 단계 제공"
          },
          {
            "condition": "컨테이너 패딩은 좌우 8px (Spacing 08) 기준 모서리 둥글기 8px 적용"
          },
          {
            "condition": "패널 배경(#1a1a1a) 위 보더(#2e2e2e) 선택적으로 사용"
          }
        ]
      }
    ],
    "behavior": "current 값이 변경되면 숫자만 즉시 갱신되며 구분자와 total은 고정된 채 위치 위계를 유지합니다. total이 1이면 자동으로 비활성 변형이 적용되어 보조 텍스트 색(#888)으로 흐리게 표시됩니다.",
    "usage": "교통 관제 화면에서 다중 CCTV 스냅샷 캐러셀이나 돌발상황 이벤트 리스트의 페이지네이션 위치 안내에 사용합니다. 현재 페이지를 강조해야 하는 경우(예: 우선순위 이벤트 페이지)에는 강조 변형으로 current 값에 Primary Strong(#3385FF)을 적용하세요.",
    "whenToUse": "갤러리·문서 뷰어·슬라이더에서 현재 위치를 '6 / 32'처럼 정확한 숫자로 간결히 보여줄 때(정보성·수동, 인터랙션 없음).",
    "related": [
      { "id": "nav-pagination-dots", "note": "항목이 적고 정확한 번호보다 대략적인 위치면 충분할 때" },
      { "id": "nav-pagination", "note": "특정 페이지로 이동(클릭)이 필요할 때" }
    ],
    "combineRule": "위치 인디케이터는 콘텐츠 영역당 1개. 화살표 등 '이동 컨트롤'과의 병용은 가능하나, 번호 Pagination과 동시 표기는 중복이라 지양.",
    "code": "function PageCounter({ current, total, size = 'md' }) {\n  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;\n  const muted = { color: '#888' };\n  return (\n    <span\n      style={{\n        display: 'inline-flex',\n        alignItems: 'center',\n        gap: 4,\n        padding: '0 8px',\n        borderRadius: 8,\n        background: '#1a1a1a',\n        fontSize,\n        color: '#fff',\n      }}\n    >\n      <strong>{Math.min(current, total)}</strong>\n      <span style={muted}>/</span>\n      <span style={muted}>{total}</span>\n    </span>\n  );\n}\n\n// 사용 예 (교통 관제 CCTV 캐러셀)\n<PageCounter current={3} total={12} size='md' />"
  },
  "nav-pagination": {
    "name": "Pagination",
    "description": "여러 페이지로 나뉜 목록에서 번호 버튼과 이전/다음 화살표로 페이지를 이동하고 현재 페이지를 강조하는 페이지 컨트롤이다.",
    "overview": "Pagination은 페이지 번호 버튼, 이전/다음 화살표, 생략 표시(...)로 구성되며 활성 페이지를 강조해 현재 위치를 알려준다. 다크 테마의 관제 대시보드에서 대량의 이벤트 로그나 장비 목록을 분할 탐색할 때 사용한다. 기본, 활성(선택), 호버, 비활성(첫/끝 페이지의 화살표) 상태를 가진다.",
    "properties": [
      {
        "name": "current-page",
        "title": "현재 페이지 (Current Page)",
        "type": "number",
        "conditions": [
          {
            "condition": "활성 페이지 버튼은 배경 Primary(#0066FF) 흰색 텍스트로 강조한다"
          },
          {
            "condition": "호버 시 Primary Strong(#3385FF)로 밝아진다"
          },
          {
            "condition": "비활성 번호 버튼은 패널 배경(#1a1a1a) 보조텍스트(#888)를 사용한다"
          },
          {
            "condition": "버튼 크기는 32px 정사각, 모서리 둥글기 8px를 적용한다"
          }
        ]
      },
      {
        "name": "sibling-count",
        "title": "표시 번호 개수 (Sibling Count)",
        "type": "number",
        "conditions": [
          {
            "condition": "현재 페이지 좌우로 노출할 번호 개수를 지정한다(기본 1)"
          },
          {
            "condition": "범위를 벗어난 구간은 생략 표시(...)로 접는다"
          },
          {
            "condition": "생략 표시는 보조텍스트(#888) 색상으로 표기한다"
          },
          {
            "condition": "번호 사이 간격은 4px (Spacing 04)로 정렬한다"
          }
        ]
      },
      {
        "name": "on-page-change",
        "title": "페이지 변경 콜백 (On Page Change)",
        "type": "function",
        "conditions": [
          {
            "condition": "번호나 화살표 클릭 시 선택된 페이지 번호를 전달한다"
          },
          {
            "condition": "첫 페이지에서는 이전 화살표, 끝 페이지에서는 다음 화살표를 비활성(보더 #2e2e2e, 텍스트 #888)으로 처리한다"
          },
          {
            "condition": "비활성 화살표는 콜백을 발생시키지 않는다"
          }
        ]
      }
    ],
    "behavior": "번호나 화살표를 클릭하면 해당 페이지로 이동하며 활성 버튼이 Primary(#0066FF)로 강조된다. 페이지 수가 많아 표시 범위를 넘어서면 중간 구간을 생략 표시(...)로 접고 첫/끝 페이지는 항상 노출한다.",
    "usage": "교통 돌발 이벤트 로그나 CCTV 장비 목록처럼 수백 건 이상의 행을 다루는 테이블 하단에 배치해 페이지 단위로 탐색하게 한다. 한 화면 행 수(예: 20건)에 맞춰 총 페이지를 산출하고, 모바일 협폭 화면에서는 sibling-count를 줄여 번호 노출을 최소화한다.",
    "whenToUse": "수백 건 이상의 목록·표에서 특정 페이지로 직접 이동(점프)해야 할 때. 정확한 페이지 번호 탐색이 필요한 데이터 밀도 높은 화면.",
    "related": [
      { "id": "nav-page-counter", "note": "이동은 필요 없고 현재 위치만 숫자로 보여주면 될 때" },
      { "id": "nav-pagination-dots", "note": "항목이 적고(≤7) 슬라이드형 시각 콘텐츠일 때" }
    ],
    "combineRule": "위치 인디케이터는 콘텐츠 영역당 1개 — 같은 표에 Page counter와 동시 표기는 중복이라 지양. 페이지당 개수 선택 등 '컨트롤'과의 병용은 가능.",
    "code": "import { Pagination } from '@pintel/ui';\n\nfunction EventLogFooter() {\n  const [page, setPage] = useState(1);\n\n  return (\n    <Pagination\n      currentPage={page}\n      totalPages={42}\n      siblingCount={1}\n      onPageChange={(next) => setPage(next)}\n    />\n  );\n}"
  },
  "nav-pagination-dots": {
    "name": "Pagination dots",
    "description": "캐러셀이나 온보딩 흐름의 현재 페이지 위치를 점(dot) 묶음으로 표시하고 활성 점을 브랜드 컬러로 강조하는 인디케이터입니다.",
    "overview": "Pagination dots는 전체 페이지 수만큼의 점과 현재 위치를 나타내는 활성 점으로 구성되며, 다크 패널(#1a1a1a) 위에서 위치 맥락을 가볍게 전달합니다. 점은 기본(비활성), 활성, 호버/포커스 상태를 가지며 활성 점은 Primary Strong(#3385FF)로 확대 또는 가로 확장되어 강조됩니다. 관제 대시보드의 좁은 카드형 슬라이드나 온보딩 단계 표시처럼 정보 밀도가 높은 화면에서 최소한의 시각 요소로 진행 상황을 알려 줍니다.",
    "properties": [
      {
        "name": "count",
        "title": "전체 점 개수 (count)",
        "type": "number",
        "conditions": [
          {
            "condition": "슬라이드 또는 온보딩 단계 수만큼 점을 렌더링"
          },
          {
            "condition": "점 사이 간격 8px (Spacing 08) 고정 가로 정렬"
          },
          {
            "condition": "점이 8개를 넘으면 양 끝 점을 축소(4px)해 말줄임 형태로 표시 권장"
          }
        ]
      },
      {
        "name": "activeIndex",
        "title": "활성 인덱스 (activeIndex)",
        "type": "number",
        "conditions": [
          {
            "condition": "현재 페이지에 해당하는 점을 활성 상태로 지정"
          },
          {
            "condition": "활성 점 색상 Primary Strong(#3385FF), 비활성 점 보조텍스트(#888)"
          },
          {
            "condition": "활성 점은 6px 원에서 18px 너비의 라운드 바(둥글기 8px)로 확장되며 전환 200ms"
          },
          {
            "condition": "비활성 점 기본 크기 6px 원형"
          }
        ]
      },
      {
        "name": "interactive",
        "title": "클릭 이동 여부 (interactive)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "true이면 점 클릭으로 해당 페이지 이동, false이면 표시 전용"
          },
          {
            "condition": "호버 시 비활성 점 색상이 보더(#2e2e2e)에서 Primary(#0066FF)로 변경"
          },
          {
            "condition": "키보드 포커스 링 Primary Heavy(#0052CC) 2px"
          }
        ]
      }
    ],
    "behavior": "activeIndex가 변경되면 이전 활성 점은 6px 원으로 축소되고 새 활성 점은 18px 라운드 바로 확장되며 색상이 Primary Strong(#3385FF)로 200ms 전환됩니다. interactive가 true일 때 점 클릭이나 방향키 입력으로 페이지를 이동하고 포커스 링(Primary Heavy #0052CC)으로 현재 대상을 표시합니다.",
    "usage": "교통 관제 카드 슬라이드(예: 교차로별 혼잡도 요약 페이지 전환)나 초기 온보딩 단계 안내에서 페이지 위치를 가볍게 보여줄 때 사용하며, 점 개수가 8개를 넘으면 숫자 페이지네이션으로 대체하는 것을 권장합니다. 표시 전용이 기본이고, 사용자가 직접 페이지를 넘겨야 하는 경우에만 interactive를 활성화하세요.",
    "whenToUse": "항목이 적고(≤7) 순서대로 훑는 시각 콘텐츠(캐러셀·온보딩)에서 '대략 어디쯤'만 가볍게 알릴 때. 화면이 좁아 숫자 UI를 넣기 아까운 관제 카드 슬라이드.",
    "related": [
      { "id": "nav-pagination", "note": "특정 페이지로 이동(클릭)이 필요하거나 항목이 8개를 넘을 때" },
      { "id": "nav-page-counter", "note": "정확한 숫자 위치(6 / 32)가 필요할 때" }
    ],
    "combineRule": "위치 인디케이터는 콘텐츠 영역당 1개. 좌우 화살표·스와이프 같은 '이동 컨트롤'과의 병용은 자연스럽고 권장. dots + Page counter 중복 표기는 지양.",
    "code": "import { PaginationDots } from '@pintel/ui';\n\nfunction CongestionCarousel() {\n  const [page, setPage] = useState(0);\n\n  return (\n    <PaginationDots\n      count={5}\n      activeIndex={page}\n      interactive\n      onChange={setPage}\n    />\n  );\n}"
  },
  "nav-progress-indicator": {
    "name": "Progress indicator",
    "description": "작업 진행률(0~100%)을 선형 또는 원형 형태로 시각화하여 처리 상태를 직관적으로 전달하는 인디케이터입니다.",
    "overview": "Progress indicator는 트랙(배경 바)과 채움(progress fill)으로 구성되며, 선형(Linear)과 원형(Circular) 두 가지 변형을 제공합니다. 진행률이 확정된 작업에는 determinate 상태를, 종료 시점을 알 수 없는 작업에는 흐름 애니메이션이 반복되는 indeterminate 상태를 사용합니다. 채움색은 핀텔 Primary(#0066FF)를 기본으로 하며, 다크 패널(#1a1a1a) 위에서 진행 상태를 명확히 구분합니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "linear(선형) 또는 circular(원형) 중 선택"
          },
          {
            "condition": "선형 트랙 높이는 6px, 모서리 둥글기 8px 적용"
          },
          {
            "condition": "원형은 지름 40px 기준, 스트로크 두께 4px"
          },
          {
            "condition": "트랙 배경은 보더 색(#2e2e2e), 채움은 Primary(#0066FF)"
          }
        ]
      },
      {
        "name": "mode",
        "title": "진행 모드 (Mode)",
        "type": "enum",
        "conditions": [
          {
            "condition": "determinate는 value(0~100) 비율만큼 채움색(#0066FF)으로 표시"
          },
          {
            "condition": "indeterminate는 채움 막대가 트랙을 반복 이동하는 흐름 애니메이션"
          },
          {
            "condition": "완료(100%)는 Status Positive(#1ED45A)로 전환 가능"
          },
          {
            "condition": "지연 또는 경고 상태는 Cautionary(#FFA938)로 채움색 대체"
          }
        ]
      },
      {
        "name": "value",
        "title": "진행 값 (Value)",
        "type": "number",
        "conditions": [
          {
            "condition": "0에서 100 사이의 정수로 진행 비율 지정"
          },
          {
            "condition": "선형 변형에서는 우측에 보조텍스트(#888) 14px로 퍼센트 병기 가능"
          },
          {
            "condition": "determinate 모드에서만 유효하며 indeterminate에서는 무시됨"
          }
        ]
      }
    ],
    "behavior": "determinate 모드에서는 value 변경 시 채움 폭(또는 원호 길이)이 부드럽게 전환되며, indeterminate 모드에서는 채움 막대가 트랙을 따라 반복 이동하는 애니메이션이 동작합니다. 작업 완료 시 채움색을 Primary(#0066FF)에서 Status Positive(#1ED45A)로 바꿔 종료 상태를 시각적으로 강조할 수 있습니다.",
    "usage": "진행 비율을 알 수 있는 작업(예: 교통 영상 분석 작업 큐 처리율, 누적 데이터 마이그레이션)에는 determinate 선형 변형을, 응답 대기처럼 종료 시점을 알 수 없는 작업(예: 관제 서버 연결 시도)에는 indeterminate 원형 변형을 사용합니다. 진행 지연이나 임계 초과가 감지되면 채움색을 Cautionary(#FFA938)로 바꿔 운영자가 즉시 인지하도록 합니다.",
    "code": "import { ProgressIndicator } from '@pintel/ui';\n\nfunction AnalysisQueueStatus() {\n  return (\n    <div>\n      <ProgressIndicator\n        variant='linear'\n        mode='determinate'\n        value={72}\n        showLabel\n      />\n\n      <ProgressIndicator\n        variant='circular'\n        mode='indeterminate'\n      />\n    </div>\n  );\n}"
  },
  "nav-progress-tracker": {
    "name": "Progress tracker",
    "description": "다단계 절차의 진행 상태를 단계 원형과 연결선으로 시각화하는 스텝퍼 컴포넌트입니다.",
    "overview": "Progress tracker는 단계 원형(노드), 노드를 잇는 연결선, 단계 라벨로 구성된 스텝퍼입니다. 각 노드는 완료(체크 아이콘), 현재(강조), 대기(회색) 세 가지 상태를 가지며 가로 또는 세로 방향 변형을 지원합니다. 관제 대시보드의 다단계 작업 흐름에서 사용자가 전체 절차 중 현재 위치를 한눈에 파악하도록 돕습니다.",
    "properties": [
      {
        "name": "steps",
        "title": "단계 목록 (Steps)",
        "type": "array",
        "conditions": [
          {
            "condition": "각 단계 객체는 label(단계명)과 선택적 description(보조 설명)을 가짐"
          },
          {
            "condition": "노드 원형은 지름 28px 둥근 원형이며 노드 간 연결선 두께 2px"
          },
          {
            "condition": "라벨은 Body 14px, 보조 설명은 12px 보조텍스트 색상 (#888) 적용"
          },
          {
            "condition": "가로 방향은 노드와 라벨 세로 정렬, 세로 방향은 노드 우측에 라벨 배치"
          }
        ]
      },
      {
        "name": "activeStep",
        "title": "현재 단계 (Active step)",
        "type": "number",
        "conditions": [
          {
            "condition": "0부터 시작하는 인덱스로 현재 진행 중인 단계를 지정"
          },
          {
            "condition": "완료 단계 노드는 Status Positive (#1ED45A) 배경에 흰색 체크 아이콘 표시"
          },
          {
            "condition": "현재 단계 노드는 Primary Strong (#3385FF) 배경과 0066FF 외곽 글로우로 강조"
          },
          {
            "condition": "대기 단계 노드는 입력 배경 (#1e1e1e)에 보더 (#2e2e2e), 번호 텍스트는 보조텍스트 (#888)"
          }
        ]
      },
      {
        "name": "orientation",
        "title": "배치 방향 (Orientation)",
        "type": "enum",
        "conditions": [
          {
            "condition": "horizontal(기본) 또는 vertical 중 선택"
          },
          {
            "condition": "패널 배경 (#1a1a1a) 위에 배치하며 컨테이너 모서리 둥글기 8px 적용"
          },
          {
            "condition": "완료된 구간의 연결선은 Status Positive (#1ED45A), 미완료 구간은 보더 색 (#2e2e2e)"
          },
          {
            "condition": "좁은 패널이나 사이드 영역에서는 vertical, 상단 헤더 영역에서는 horizontal 권장"
          }
        ]
      }
    ],
    "behavior": "activeStep 값이 변경되면 해당 단계까지의 노드와 연결선이 완료 상태로 전환되고 현재 단계 노드가 강조됩니다. 완료 단계 노드를 클릭하면 onStepClick 콜백으로 이전 단계 이동을 트리거할 수 있습니다.",
    "usage": "교통 신호 제어 배포, 장비 점검 절차, 사고 대응 워크플로우처럼 순차 단계가 명확한 관제 작업에서 화면 상단에 배치해 진행 상황을 표시하세요. 단계 수는 3개에서 6개 사이를 권장하며 라벨은 간결한 명사형으로 작성합니다.",
    "code": "import { ProgressTracker } from '@pintel/ui';\n\nfunction IncidentFlow() {\n  const steps = [\n    { label: 'Detect', description: 'Anomaly detected' },\n    { label: 'Verify', description: 'Confirm event' },\n    { label: 'Dispatch', description: 'Notify units' },\n    { label: 'Resolve', description: 'Clear scene' },\n  ];\n\n  return (\n    <ProgressTracker\n      steps={steps}\n      activeStep={1}\n      orientation='horizontal'\n      onStepClick={(index) => console.log('go to', index)}\n    />\n  );\n}"
  },
  "nav-tab": {
    "name": "Tab",
    "description": "같은 화면 안에서 콘텐츠 섹션을 전환하는 가로형 탭 내비게이션으로, 활성 탭 하단에 브랜드 컬러 언더라인을 표시합니다.",
    "overview": "Tab은 가로로 나열된 라벨과 활성 탭 하단의 브랜드 컬러 언더라인으로 구성되며, 페이지 내 섹션 전환에 사용합니다. 기본(비활성), 활성, 호버, 비활성화(disabled) 상태를 가지며 라벨에 카운트 배지를 함께 표기하는 변형을 지원합니다. 필터 목적의 세그먼트 컨트롤과 달리 화면 레이아웃 수준의 콘텐츠 묶음을 전환하는 용도로 구분해 사용합니다.",
    "properties": [
      {
        "name": "active",
        "title": "활성 상태 (Active State)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "활성 탭 라벨은 기본 텍스트(흰색 계열)와 하단 언더라인 2px 브랜드 컬러(#3385FF Primary Strong) 적용"
          },
          {
            "condition": "비활성 탭 라벨은 보조텍스트(#888) 색상에 언더라인 없음"
          },
          {
            "condition": "호버 시 라벨 색상이 밝아지며 #0066FF(Primary) 톤의 미세한 하단 인디케이터 노출"
          },
          {
            "condition": "disabled 탭은 #888보다 흐린 톤으로 표시되고 포인터 이벤트 차단"
          }
        ]
      },
      {
        "name": "label",
        "title": "탭 라벨 (Label)",
        "type": "string",
        "conditions": [
          {
            "condition": "Body 14px 기준 가로 라벨, 좌우 패딩 16px (Spacing 16) 상하 패딩 8px (Spacing 08)"
          },
          {
            "condition": "라벨 옆 카운트 배지는 패널 톤(#1a1a1a) 위 모서리 둥글기 8px 적용"
          },
          {
            "condition": "이벤트 발생 강조가 필요한 배지는 위험(#FF6363) 또는 주의(#FFA938) 컬러로 표기"
          }
        ]
      },
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "default: 텍스트 라벨만 가진 기본형, 다크 배경(#121212) 위 사용"
          },
          {
            "condition": "with-badge: 라벨 우측에 카운트/상태 배지를 결합한 형태"
          },
          {
            "condition": "underline: 활성 탭 하단 언더라인을 보더(#2e2e2e) 기준선 위에 브랜드 컬러로 강조하는 형태"
          }
        ]
      }
    ],
    "behavior": "탭 라벨을 클릭하면 해당 탭이 활성으로 전환되어 하단 언더라인이 선택 위치로 이동하고 연결된 콘텐츠 패널이 즉시 교체됩니다. 비활성화(disabled)된 탭은 클릭에 반응하지 않고 흐린 톤으로 표시됩니다.",
    "usage": "관제 상세 화면에서 실시간 영상, 검지 이력, 장비 상태처럼 한 화면에 묶인 섹션을 전환할 때 사용합니다(예: 교차로 상세 패널 상단의 영상 / 통계 / 이벤트 전환). 동시에 노출하는 탭은 5개 이내로 유지하는 것을 권장합니다.",
    "code": "import { Tab, TabList, TabPanel } from '@pintel/ui';\n\nfunction IntersectionDetail() {\n  const [active, setActive] = useState('video');\n\n  return (\n    <TabList value={active} onChange={setActive}>\n      <Tab value='video' label='실시간 영상' />\n      <Tab value='stats' label='검지 통계' />\n      <Tab value='events' label='이벤트' badge={3} badgeTone='native' />\n      <Tab value='device' label='장비 상태' disabled />\n\n      <TabPanel value='video'>{/* CCTV 스트림 */}</TabPanel>\n      <TabPanel value='stats'>{/* 검지 통계 차트 */}</TabPanel>\n      <TabPanel value='events'>{/* 이벤트 목록 */}</TabPanel>\n    </TabList>\n  );\n}"
  },
  "nav-top": {
    "name": "Top navigation",
    "description": "PREVAX 전 화면이 공유하는 상단 크롬(앱바)입니다. 공용은 Library의 PrevaxTitleBar 컴포넌트이며, 브랜드·권한(좌) · 경고 배너(중앙) · 상태·시각·언어·계정·창 컨트롤(우)로 구성됩니다.",
    "overview": "Top navigation은 PREVAX의 모든 화면이 공유하는 상단 타이틀바 크롬으로, 공용은 Library.jsx의 PrevaxTitleBar 컴포넌트입니다(타이틀바·탭바 공통 크롬). 구성은 ① 좌측 브랜드 로고·'PREVAX 4'·현재 권한(예: 마스터) ② 중앙 경고 배너(Cautionary, 선택) ③ 우측 상태 표시등·현재 시각·언어 선택·계정 메뉴(자리비움/사용자정보/로그아웃)·창 컨트롤(— ▢ ✕)입니다. 높이 40px, 배경 #141417, 하단 보더로 본문과 구분됩니다. 새 화면을 만들 때는 이 앱바를 새로 그리지 말고 PrevaxTitleBar를 그대로 가져와 시각 일관성을 유지하세요.",
    "properties": [
      {
        "name": "title",
        "title": "타이틀 (Title)",
        "type": "string",
        "conditions": [
          {
            "condition": "좌측에 현재 화면 위치를 표시하는 기본 텍스트"
          },
          {
            "condition": "글자 크기 16px, 색상 기본 텍스트(#fff 계열)로 강조"
          },
          {
            "condition": "뒤로가기 아이콘이 있을 경우 아이콘 우측 8px 간격으로 배치"
          },
          {
            "condition": "교통 관제 맥락에서 교차로 상세나 CCTV 채널명 등을 표기"
          }
        ]
      },
      {
        "name": "showBack",
        "title": "뒤로가기 버튼 (Back button)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "true일 때 좌측에 24px 크기의 뒤로가기 아이콘 노출"
          },
          {
            "condition": "기본 아이콘 색상은 보조 텍스트(#888), 호버 시 Primary Strong(#3385FF)"
          },
          {
            "condition": "상위 화면으로 이동하는 진입점 역할"
          },
          {
            "condition": "최상위 화면에서는 false로 두어 타이틀만 표시"
          }
        ]
      },
      {
        "name": "actions",
        "title": "우측 액션 (Right actions)",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "우측 정렬되는 아이콘 버튼 그룹(권장 최대 3개)"
          },
          {
            "condition": "아이콘 24px, 버튼 영역 둥글기 8px, 아이콘 간 간격 12px (Spacing 12)"
          },
          {
            "condition": "위험 상태 알림 배지는 Native(위험) #FF6363, 주의 알림은 Cautionary #FFA938 사용"
          },
          {
            "condition": "활성(눌림) 상태는 Primary(#0066FF) 배경으로 표시"
          }
        ]
      }
    ],
    "behavior": "뒤로가기 버튼을 누르면 이전 화면으로 이동하고, 우측 액션 아이콘은 호버 시 보조 텍스트(#888)에서 Primary Strong(#3385FF)으로 전환되며 클릭 시 화면 단위 동작(새로고침, 알림 열기 등)을 실행합니다. 화면 스크롤과 무관하게 상단에 고정되어 항상 현재 위치를 노출합니다.",
    "usage": "모든 PREVAX 화면의 최상단에 PrevaxTitleBar를 배치해 통일된 크롬을 유지합니다. 좌측은 브랜드·권한 표시, 중앙은 서버 지연·미조치 등 전역 경고(Cautionary 배너), 우측은 접속 상태·시각·언어·계정 메뉴·창 컨트롤을 담당합니다. 새 화면에서 상단 바를 임의로 다시 만들지 말고 PrevaxTitleBar를 가져와 재사용하세요. 화면 안 콘텐츠 전환은 Top navigation이 아니라 탭(Tab)·Category를 사용합니다.",
    "antiPatterns": ["상단 바를 화면마다 새로 그리지 말 것 → PrevaxTitleBar 재사용", "화면 내 콘텐츠 섹션 전환에는 사용 금지 → Tab/Category 사용", "우측 계정·창 컨트롤 영역을 임의 커스텀하지 말 것(전 화면 통일 유지)"],
    "code": "import { TopNavigation } from '@pintel/ui';\n\nfunction IntersectionDetailHeader() {\n  return (\n    <TopNavigation\n      showBack\n      title='강남대로 12번 교차로'\n      onBack={() => history.back()}\n      actions={[\n        <IconButton key='refresh' icon='refresh' onClick={handleRefresh} />,\n        <IconButton key='alert' icon='alert' badge='danger' onClick={openAlerts} />,\n      ]}\n    />\n  );\n}"
  },
  "present-autocomplete": {
    "name": "Autocomplete",
    "description": "사용자가 입력하는 동안 일치하는 추천 항목을 드롭다운으로 제시해 빠르게 선택하도록 돕는 입력 컴포넌트입니다.",
    "overview": "Autocomplete는 텍스트 입력 필드와 그 아래 펼쳐지는 추천 목록 드롭다운, 그리고 각 추천 항목으로 구성됩니다. 입력 디바운스를 통해 불필요한 호출을 줄이고, 입력값과 일치하는 부분을 강조해 표시하며 키보드 위아래 화살표로 항목을 탐색할 수 있습니다. 기본(닫힘), 입력중(드롭다운 열림), 항목 강조(hover/focus), 비활성, 결과 없음 등의 상태와 단일 선택 변형을 지원합니다.",
    "properties": [
      {
        "name": "input-field",
        "title": "입력 필드 (Input Field)",
        "type": "string",
        "conditions": [
          {
            "condition": "배경 입력 #1e1e1e, 보더 #2e2e2e 1px, 모서리 둥글기 8px"
          },
          {
            "condition": "본문 글자 14px, 입력 텍스트 흰색 계열, 플레이스홀더 보조텍스트 #888"
          },
          {
            "condition": "포커스 시 보더가 Primary Strong #3385FF 로 강조"
          },
          {
            "condition": "비활성 상태에서는 보더 #2e2e2e 유지하고 텍스트 #888 로 흐리게 처리"
          }
        ]
      },
      {
        "name": "suggestion-list",
        "title": "추천 목록 드롭다운 (Suggestion List)",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "패널 배경 #1a1a1a, 보더 #2e2e2e, 모서리 둥글기 8px"
          },
          {
            "condition": "항목 hover 또는 키보드 선택 시 배경 Primary #0066FF"
          },
          {
            "condition": "입력값과 일치하는 텍스트는 Primary Strong #3385FF 로 강조"
          },
          {
            "condition": "결과가 없을 때 보조텍스트 #888 로 안내 문구(검색 결과 없음) 표시"
          }
        ]
      },
      {
        "name": "debounce",
        "title": "입력 디바운스 (Debounce)",
        "type": "number",
        "conditions": [
          {
            "condition": "입력 후 추천 호출까지 대기 시간을 밀리초 단위로 지정 (기본 250)"
          },
          {
            "condition": "연속 입력 시 마지막 입력 기준으로만 추천 목록 갱신"
          },
          {
            "condition": "호출 대기 중에는 기존 목록 유지 또는 로딩 표시 가능"
          }
        ]
      }
    ],
    "behavior": "사용자가 입력하면 디바운스 시간 경과 후 추천 목록을 갱신하고, 위아래 화살표로 항목을 이동하며 Enter 로 선택하고 Esc 로 드롭다운을 닫습니다. 선택된 항목의 값이 입력 필드에 반영되며 드롭다운은 자동으로 닫힙니다.",
    "usage": "교통 관제 대시보드에서 교차로명이나 CCTV 지점명을 빠르게 찾을 때 사용하며(예: 강남대로 입력 시 일치 지점 추천), 항목 수가 많아 일일이 스크롤하기 어려운 검색 입력에 권장합니다.",
    "code": "import { Autocomplete } from '@pintel/ui';\n\nfunction IntersectionSearch() {\n  const options = ['강남대로 교차로', '강남역 사거리', '강변북로 IC'];\n\n  return (\n    <Autocomplete\n      placeholder='교차로 또는 CCTV 지점 검색'\n      options={options}\n      debounce={250}\n      highlightMatch\n      onSelect={(value) => focusOnMap(value)}\n    />\n  );\n}"
  },
  "present-popover": {
    "name": "Popover",
    "description": "여러 오버레이 컴포넌트(Menu·Select·Autocomplete·Filter 패널)가 공유하는 기반 오버레이 프리미티브입니다. 앵커 요소에 위치를 맞춰 떠오르고 임의 콘텐츠를 담으며 외부 클릭 시 닫힙니다.",
    "overview": "Popover는 '앵커에 붙어 뜨는 소형 오버레이'라는 기반 패턴이며, 이 디자인 시스템의 Menu(우클릭 액션 목록)·Select(선택 드롭다운)·Autocomplete(추천 드롭다운)·Filter button(필터 패널)이 모두 이 패턴의 특수형입니다. 구성은 앵커(기준 요소)·본문 콘텐츠·방향 화살표(arrow)이며, 열림/닫힘 상태와 상하좌우 배치(placement)를 지원합니다. 위 특수형에 해당하지 않는 '클릭 시 뜨는 임의 콘텐츠'(빠른 상세 카드·설정 팝 등)가 필요할 때 Popover를 직접 사용하고, 목적이 분명하면 해당 전용 컴포넌트를 우선 사용하세요. 다크 패널(1a1a1a)·보더(2e2e2e)·8px 둥글기로 다른 패널과 시각적 일관성을 맞춥니다.",
    "properties": [
      {
        "name": "look",
        "title": "재질 (Look)",
        "type": "enum",
        "conditions": [
          { "condition": "default — 불투명 공용 표면(POPOVER_SURFACE) · 1px 테 · 모서리 8 · 화살표" },
          { "condition": "glass — 지도 · 영상 위 유리(POPOVER_GLASS) · 테 없음 · 모서리 16 · 화살표 없음 · 투명도 줄이기에서 불투명(Switch · Segmented look 과 같은 축 · 2026-11-18 · 오너 확인 대기)" }
        ]
      },
      {
        "name": "placement",
        "title": "배치 방향 (Placement)",
        "type": "enum",
        "conditions": [
          {
            "condition": "top, bottom, left, right 네 방향과 각 모서리 정렬(start/end)을 지원"
          },
          {
            "condition": "화살표(arrow)는 앵커 중심을 향하도록 8px 크기로 패널 보더(2e2e2e)와 동일 색으로 렌더링"
          },
          {
            "condition": "화면 경계 충돌 시 반대 방향으로 자동 플립되며 앵커와 본문 사이 간격은 8px (Spacing 08) 유지"
          }
        ]
      },
      {
        "name": "open",
        "title": "열림 상태 (Open State)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "true일 때 패널 배경 1a1a1a, 보더 1px 2e2e2e, 둥글기 8px로 페이드인"
          },
          {
            "condition": "본문 기본 텍스트는 14px, 보조 설명은 보조텍스트 색 888 적용"
          },
          {
            "condition": "외부 클릭 또는 Esc 입력 시 false로 전환되며 화살표와 함께 페이드아웃"
          }
        ]
      },
      {
        "name": "variant",
        "title": "강조 변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "default는 패널 배경(1a1a1a) 기반의 정보 표시용"
          },
          {
            "condition": "info 강조 시 좌측 보더 또는 헤더에 Primary Strong(3385FF) 사용"
          },
          {
            "condition": "상태 알림용으로 정상 Positive(1ED45A), 주의 Cautionary(FFA938), 위험 Native(FF6363) 토큰으로 화살표와 헤더 강조 가능"
          }
        ]
      }
    ],
    "behavior": "앵커를 클릭하거나 호버하면 지정된 placement 방향으로 부드럽게 페이드인되며, 화살표가 앵커를 가리키도록 자동 정렬됩니다. 오버레이 외부를 클릭하거나 Esc 키를 누르면 닫히고, 화면 경계에 닿으면 반대 방향으로 위치가 자동 보정됩니다.",
    "usage": "전용 컴포넌트가 없는 범용 오버레이에 직접 사용합니다 — 예: 지도/차트 마커 클릭 시 뜨는 교통 이벤트 상세 카드, 빠른 설정 팝. 목적이 분명한 경우에는 전용 컴포넌트를 쓰세요: 목록 선택=Select, 입력 추천=Autocomplete, 필터 조건 패널=Filter button, 우클릭 액션=Menu. 넓은 정보나 입력 폼이 필요하면 Popover 대신 모달(Popup)을 사용합니다. 본문은 14px Body 텍스트와 8px 둥글기 기준을 유지해 다른 패널과 시각적 일관성을 맞춥니다.",
    "antiPatterns": ["호출부에서 판 표면을 스타일로 덮지 말 것 → look(default | glass)", "드롭다운 선택을 raw Popover로 다시 만들지 말 것 → Select 사용", "추천 드롭다운은 Autocomplete · 필터 패널은 Filter button · 우클릭 메뉴는 Menu 사용", "넓은 콘텐츠·입력 폼에는 Popover 대신 모달(Popup) 사용"],
    "code": "import { Popover } from '@pintel/ui';\n\nfunction IntersectionMarker() {\n  return (\n    <Popover\n      placement='top'\n      variant='info'\n      anchor={<CctvIcon id='C-204' />}\n    >\n      <Popover.Header>교차로 C-204 상태</Popover.Header>\n      <Popover.Body>\n        <p>혼잡도: 높음</p>\n        <p>최근 이벤트: 신호 위반 감지</p>\n      </Popover.Body>\n    </Popover>\n  );\n}"
  },
  "present-popup": {
    "name": "Popup",
    "description": "화면 중앙에 딤 배경과 함께 떠오르며 타이틀, 본문, 확인/취소 액션을 제공하는 모달 대화상자(Dialog) 컴포넌트입니다.",
    "overview": "Popup은 관제 화면 위에 반투명 딤 레이어를 깔고 그 중앙에 패널을 띄워 사용자의 즉각적인 결정을 요구하는 모달입니다. 헤더(타이틀), 본문(메시지 또는 커스텀 콘텐츠), 푸터(확인/취소 액션 버튼)의 3단 구조로 이루어집니다. 변형으로는 일반 안내형과 위험 작업을 강조하는 위험(danger)형이 있으며, 열림/닫힘 상태에 따라 페이드와 스케일 전환 애니메이션을 가집니다.",
    "properties": [
      {
        "name": "variant",
        "title": "변형 (Variant)",
        "type": "enum",
        "conditions": [
          {
            "condition": "default(기본)는 확인 버튼 배경에 Primary(파랑 0066FF)를 사용"
          },
          {
            "condition": "danger(위험)는 확인 버튼 배경에 Native 위험색(빨강 FF6363)을 사용하며 교통 차단이나 장비 강제 종료 같은 비가역 작업에 적용"
          },
          {
            "condition": "타이틀 텍스트는 흰색, 본문 메시지는 보조텍스트(888) 14px"
          },
          {
            "condition": "패널 배경 패널색(1a1a1a), 보더 1px 2e2e2e, 모서리 둥글기 8px"
          }
        ]
      },
      {
        "name": "open",
        "title": "열림 상태 (Open)",
        "type": "boolean",
        "conditions": [
          {
            "condition": "true일 때 딤 배경(검정 60퍼센트 불투명)과 패널이 함께 표시"
          },
          {
            "condition": "열림 시 페이드 인과 함께 패널이 살짝 확대(스케일 0.96에서 1.0)되는 전환"
          },
          {
            "condition": "닫힘 시 동일 전환의 역방향으로 사라짐"
          }
        ]
      },
      {
        "name": "actions",
        "title": "액션 (Actions)",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "푸터 우측 정렬, 취소 버튼은 보더형(보더 2e2e2e, 텍스트 888)"
          },
          {
            "condition": "확인 버튼은 variant에 따라 Primary(0066FF) 또는 Native(FF6363) 채움, 호버 시 Primary Strong(3385FF)으로 강조"
          },
          {
            "condition": "버튼 높이 36px, 모서리 둥글기 8px, 글자 14px"
          }
        ]
      }
    ],
    "behavior": "배경 딤 영역 클릭 또는 ESC 키 입력 시 onClose가 호출되어 모달이 닫히며, 열려 있는 동안 뒤쪽 관제 화면의 스크롤과 포커스는 차단됩니다. 확인/취소 버튼은 각각 onConfirm, onClose 콜백을 실행합니다.",
    "usage": "교차로 신호 강제 전환이나 CCTV 채널 일괄 종료처럼 되돌리기 어려운 작업 전 확인을 받을 때 사용하며, 이때는 위험(danger) 변형으로 경각심을 높이는 것을 권장합니다. 단순 안내나 설정 저장 확인 등 일반적인 상황에는 기본(default) 변형을 사용합니다.",
    "code": "function ConfirmBlockRoad() {\n  const [open, setOpen] = useState(false);\n\n  return (\n    <>\n      <Button onClick={() => setOpen(true)}>도로 차단</Button>\n      <Popup\n        open={open}\n        variant='danger'\n        title='도로 차단 확인'\n        onClose={() => setOpen(false)}\n        onConfirm={() => {\n          blockRoad();\n          setOpen(false);\n        }}\n        actions={\n          <>\n            <Button variant='outline' onClick={() => setOpen(false)}>\n              취소\n            </Button>\n            <Button variant='danger' onClick={() => setOpen(false)}>\n              차단 실행\n            </Button>\n          </>\n        }\n      >\n        선택한 교차로의 모든 진입로를 차단합니다. 계속하시겠습니까?\n      </Popup>\n    </>\n  );\n}"
  },
  "present-tooltip": {
    "name": "Tooltip",
    "description": "요소에 호버 또는 포커스했을 때 짧은 설명을 어두운 말풍선으로 잠깐 보여주는 보조 안내 컴포넌트입니다.",
    "overview": "Tooltip은 어두운 배경의 말풍선 본문과 가리키는 대상을 향한 화살표로 구성되며, 관제 대시보드의 아이콘 버튼이나 축약된 지표 위에 추가 설명을 제공합니다. 표시 방향은 top, bottom, left, right 네 가지 변형을 지원하고, 기본은 숨김 상태에서 지연(delay) 후 페이드 인으로 노출되며 호버 또는 키보드 포커스 해제 시 사라집니다.",
    "properties": [
      {
        "name": "placement",
        "title": "표시 방향",
        "type": "enum",
        "conditions": [
          {
            "condition": "top, bottom, left, right 중 하나를 지정 (기본값 top)"
          },
          {
            "condition": "말풍선 본문은 배경 패널(#1a1a1a), 보더 #2e2e2e, 모서리 둥글기 8px"
          },
          {
            "condition": "대상 요소와 말풍선 사이 간격은 8px (Spacing 08), 화살표 크기는 가로세로 8px"
          },
          {
            "condition": "화살표는 본문과 동일한 배경(#1a1a1a)으로 지정 방향의 대상을 향함"
          }
        ]
      },
      {
        "name": "content",
        "title": "내용 텍스트",
        "type": "ReactNode",
        "conditions": [
          {
            "condition": "Body 14px 기준, 보조 안내 시 보조텍스트(#888) 사용 가능"
          },
          {
            "condition": "위험 경고 맥락에서는 Native 색상(#FF6363) 강조 텍스트 허용"
          },
          {
            "condition": "좌우 여백 12px (Spacing 12), 상하 여백 8px (Spacing 08), 최대 너비 220px에서 줄바꿈"
          },
          {
            "condition": "교통 상황 같은 본문 텍스트는 밝은 기본 텍스트로 표기"
          }
        ]
      },
      {
        "name": "delay",
        "title": "표시 지연",
        "type": "number",
        "conditions": [
          {
            "condition": "호버 또는 포커스 후 노출까지 대기 시간(ms), 기본값 300ms"
          },
          {
            "condition": "노출은 페이드 인, 해제는 즉시 또는 짧은 페이드 아웃"
          },
          {
            "condition": "지연이 0이면 즉시 표시되며 짧은 상호작용 안내에 적합"
          }
        ]
      }
    ],
    "behavior": "대상 요소에 마우스 호버 또는 키보드 포커스가 들어오면 지정한 지연 시간 후 말풍선이 페이드 인으로 나타나고, 호버나 포커스가 해제되면 사라집니다. 화면 경계에 닿으면 지정 방향에서 반대쪽으로 자동 전환하여 항상 화면 안에 표시됩니다.",
    "usage": "아이콘만 있는 버튼이나 축약된 지표(예: 교차로 혼잡도 아이콘, CCTV 상태 배지)의 의미를 보충 설명할 때 사용하며, 길거나 필수적인 정보는 Tooltip 대신 패널이나 모달에 노출하세요. 위험 상태(Native, #FF6363) 안내처럼 즉시 인지가 필요한 경우 지연을 0에 가깝게 낮춰 빠르게 표시합니다.",
    "code": "import { Tooltip } from '@pintel/ui';\n\nfunction TrafficStatusIcon() {\n  return (\n    <Tooltip placement='top' delay={300} content={'교차로 혼잡도 높음 (평균 대기 90초)'}>\n      <button className='icon-btn' aria-label='혼잡도'>\n        <CongestionIcon color='#FFA938' />\n      </button>\n    </Tooltip>\n  );\n}"
  },
  'foundation-overview-default': {
    name: 'Foundation Overview',
    description: '핀텔 디자인 시스템의 Foundation은 브랜드의 가치와 일관된 사용자 경험을 전달하기 위한 시각적 기초 자산(Token)들의 정의입니다.',
    overview: 'Foundation에서는 핀텔 디자인의 기본이 되는 Color, Typography, Spacing, Elevation, Animation(Motion) 등의 시각 가이드를 정의하며, 서비스 개발 시 일관성 있는 화면을 신속하게 설계할 수 있는 기반이 됩니다. 상단의 탭을 통해 개별 명세를 확인하거나, 상단 우측 버튼을 통해 Foundation 전체 마크다운 명세서를 통합 다운로드하실 수 있습니다.',
    usage: '모든 컴포넌트와 화면 레이아웃 정의는 본 Foundation에 기초하여 설계되어야 하며, 정의되지 않은 규격이나 색상을 임의로 사용하는 것을 금지합니다.'
  },
  // ─── Core: Color ──────────────────────────────────
  'color-primary': {
    name: 'Color.Primary',
    description: '화면 내에서 중요한 요소를 표현할 때 사용되는 브랜드 컬러입니다.',
    overview: '핀텔의 브랜드 아이덴티티를 상징하는 프라이머리 컬러는 지능형 영상 분석 시스템의 전문성과 공공 서비스의 신뢰성을 시각적으로 대변합니다. 대시보드의 복잡한 데이터 속에서 사용자가 시각적 질서를 빠르게 파악할 수 있도록 돕는 기준점이 됩니다.',
    customLayout: 'color-palette',
    colors: paletteDoc('Primary', COLOR_PRIMARY),
    behavior: '브랜드 컬러는 인터랙티브 요소(버튼, 선택 탭)의 활성 상태를 나타내며, 대시보드의 주요 지표나 강조해야 할 장비의 하이라이트에 적용됩니다. 관제 서비스 특성상 배경색과의 명도 대비를 4.5:1 이상으로 유지하여 시각적 피로도를 최소화하고 집중도를 높입니다.',
    usage: '공공기관의 신뢰성을 강조하는 주요 지점 마커, 메뉴 활성바, 데이터 강조 등에 사용합니다. 스마트 시티 대시보드의 전문성과 안정감을 전달하는 핵심 시각 요소입니다.',
    code: `/* CSS Variables */\n:root {\n  --pintel-color-primary: #0066FF;\n  --pintel-color-primary-strong: #3385FF;\n  --pintel-color-primary-heavy: #0052CC;\n}\n\n/* Usage Example */\n.ds-button-primary {\n  background-color: var(--pintel-color-primary);\n  color: #ffffff;\n  border: none;\n  padding: 8px 16px;\n  border-radius: 4px;\n  cursor: pointer;\n}`
  },
  'color-status': {
    name: 'Color.Status',
    description: '요소의 상태를 표현할 때 사용합니다.',
    overview: '상태 컬러는 도로 위의 안전 상태와 장비의 가동 현황을 즉각적으로 인지할 수 있게 하는 시스템의 언어입니다. 범용적인 교통 신호 체계와 일치하는 색상 설정을 통해 관제 요원이 별도의 학습 없이도 긴급 상황을 한눈에 식별할 수 있도록 최적화되었습니다.',
    customLayout: 'color-palette',
    colors: paletteDoc('Status', COLOR_STATUS),
    behavior: '실시간 관제 피드백을 직관적으로 전달합니다. 정상(Positive)은 연결됨/안전/정상 작동을, 경고(Cautionary)는 주의/지체/이상 징후를, 위험(Negative)은 사고/신호 위반/장비 장애 등 즉각적 조치가 필요한 상황을 의미합니다. 색상 외에도 심볼(아이콘)을 병기하여 정보 전달의 오류를 방지합니다.',
    usage: '도로 교통 신호 상태, 장비 연결 가용성, 도시 안전 이벤트 발생 여부 등 시스템의 상태를 구분하는 모든 영역에 적용합니다.',
    code: `/* Status Colors Usage */\n.status-positive { color: #1ED45A; }   /* 정상 / 안전 */\n.status-cautionary { color: #FFA938; } /* 주의 / 지체 */\n.status-negative { color: #FF6363; }   /* 위험 / 장애 */\n.status-info { color: #00A9FF; }       /* 정보 / 안내 */\n\n/* Indicator Example */\n.status-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  display: inline-block;\n}\n.status-dot.positive { background-color: #1ED45A; }`
  },
  'color-accent': {
    name: 'Color.Accent',
    description: '데이터 시각화·범례·태그 등에서 항목을 구분하기 위해 쓰는 전경(Foreground) 강조 색상 팔레트입니다.',
    overview: 'Accent는 시각적 대비를 명확히 유지하기 위해 앞쪽 요소(차트 계열, 카테고리 칩, 다중 범례)에 사용하는 11색 팔레트입니다. 빨강~핑크까지 색상환을 따라 배치되어, 여러 항목을 동시에 구분해야 할 때 인접 색과 충분히 구별됩니다. 상태(Status)와 달리 의미가 고정돼 있지 않으며, 데이터 계열 구분 등 "구별"이 목적입니다.',
    customLayout: 'color-palette',
    colors: paletteDoc('Accent', COLOR_ACCENT),
    behavior: '여러 데이터 계열·카테고리를 동시에 표시할 때 팔레트 순서대로 배정해 인접 항목이 구별되게 합니다. 상태 의미(정상/주의/위험)는 Status 색을 쓰고, Accent는 "의미 없는 구분"에만 사용합니다. 다크 배경 위 대비를 고려해 채도·명도를 조정한 값입니다.',
    usage: '차트 계열 색, 다중 범례, 카테고리 태그/칩, 지도 레이어 구분 등 "항목 구별"이 필요한 곳에 사용합니다. 단일 강조나 브랜드 표현에는 Primary를 사용하세요.',
    code: `/* CSS Variables — Accent palette */\n:root {\n  --pintel-color-accent-red: #FF5C5C;\n  --pintel-color-accent-orange: #FF9F2E;\n  --pintel-color-accent-green: #2ED45A;\n  --pintel-color-accent-blue: #5B8DEF;\n  --pintel-color-accent-purple: #C77DFF;\n  /* …red-orange · lime · cyan · light-blue · violet · pink */\n}\n\n/* Chart series example */\nconst SERIES = [\n  'var(--pintel-color-accent-blue)',\n  'var(--pintel-color-accent-green)',\n  'var(--pintel-color-accent-orange)',\n];`
  },
  'color-neutral': {
    name: 'Color.Neutral',
    description: '배경·표면·테두리·텍스트의 명도 위계를 만드는 무채색(그레이) 스케일입니다.',
    overview: 'Neutral은 밝음(99)에서 어둠(5)까지 14단계로 구성된 그레이 램프입니다. 숫자는 명도(Lightness, %)에 대응하며, 다크 테마 관제 UI의 배경·패널·구분선·보조 텍스트 위계를 일관되게 쌓는 기반입니다. 큰 숫자일수록 밝고(텍스트·전경), 작은 숫자일수록 어둡습니다(배경·딥 서피스).',
    customLayout: 'color-palette',
    colors: paletteDoc('Neutral', COLOR_NEUTRAL),
    behavior: '숫자(명도)가 클수록 전경(텍스트·아이콘), 작을수록 배경(서피스)에 사용합니다. 인접 단계 간 대비가 작으므로 텍스트/배경 조합은 충분한 명도 차(권장 4.5:1 이상)를 두고 선택합니다. 단일 의미(예: "패널 배경")에는 같은 단계를 일관되게 재사용합니다.',
    usage: '다크 테마의 배경(5~15)·카드/패널(15~22)·테두리/구분선(20~40)·보조~본문 텍스트(60~90)·강조 텍스트(95~99) 위계에 사용합니다. 화면마다 다른 회색을 임의로 쓰지 말고 이 스케일에서 선택하세요.',
    code: `/* CSS Variables — Neutral scale */\n:root {\n  --pintel-color-neutral-99: #FCFCFC;\n  --pintel-color-neutral-90: #E6E6E6;\n  --pintel-color-neutral-60: #999999;\n  --pintel-color-neutral-20: #333333;\n  --pintel-color-neutral-10: #1A1A1A;\n  --pintel-color-neutral-5:  #0D0D0D;\n}\n\n/* Usage */\n.panel { background: var(--pintel-color-neutral-10); border: 1px solid var(--pintel-color-neutral-20); }\n.text-secondary { color: var(--pintel-color-neutral-70); }`
  },

  // ─── Core: Typography ──────────────────────────────
  // ─── Core: Logo — 목록이지 허가가 아님(DESIGN.md 「식별 표식」 · 코치 K-154) ─────────
  'logo-default': {
    name: 'Logo',
    description: '핀텔 회사 로고(사각 P · 오너 확인 2026-12-09 「사각 P는 회사 로고 맞아」)와 Variety 묶음(육각 P — 지금 로그인 · 제목 막대 로고 · 오너 2026-12-09 「육각 P는 variety로 넣어줘」 · 회사 로고에서 나온 모양이 아니고 조합은 남의 표식에서 옴 · 출처 확인 전)을 한 곳에 모았습니다.',
    customLayout: 'logo',
    logoGroups: [
      { key: 'main', heading: '회사 로고', note: '핀텔 회사 로고 · 대표' },
      { key: 'variety', heading: 'Variety', note: '오너가 Variety 로 둠 · 회사 로고에서 파생 아님 · 출처 확인 전' },
    ],
    overview: '맨 위가 회사 로고(사각 P), 아래 Variety 묶음이 육각 P 입니다(오너 2026-12-09 「육각 P는 variety로 넣어줘」 — 묶음 이름은 진열 자리이지 계보가 아님 · 육각 P 는 회사 로고에서 나온 모양이 아니고 조합은 남의 표식에서 옴). 로그인 화면의 로고는 2026-11-26 에 사각 P(pintel-logo.png)에서 육각 P(brand/favicon-hex.svg)로 바뀌었습니다. 두 파일 모두 레포에 있고 쓰이는 곳이 달라 둘 다 적습니다. 작은 줄은 화면이 실제로 쓰는 크기(14 · 16 · 24 · 40px)입니다. 로고는 파일이 아니라 모양이 자산이라, 출처 · 쓸 수 있는 곳을 파일과 함께 봅니다(육각 P 대장: public/brand/README.md · 사각 P 는 회사 로고 · 대장 밖).',
    usage: '이 페이지는 목록이지 허가가 아닙니다 — 실렸다고 새 자리에 걸어도 된다는 뜻이 아니며, 새 자리에 걸기 전에 오너에게 묻습니다(DESIGN.md 「식별 표식」). 육각 P 는 조합을 남의 표식에서 가져왔고(주인 · 상표 모름) 웹에 쓰기로 했으며(오너 11-26 「웹에 쓸거야」 · 범위 풀이는 에이전트), 제품(WPF)에 쓸지는 결정 대기(favicon-hex ⓕ)라 정해지기 전에는 옮기지 않습니다. 사각 P 는 회사 로고입니다(오너 확인 2026-12-09 「사각 P는 회사 로고 맞아」) — 그래도 새 자리에 거는 것은 오너 지시로 하고, 벡터 원본은 아직 없습니다(PNG 한 장). 이미 건 자리에서 바꿀 때는 새로 그리거나 복사본을 만들지 말고 이 두 파일을 경로로 부릅니다. 새 로고 파일을 들이면 public/brand/README.md 표에 출처 · 사용을 먼저 적습니다.',
    aliases: ['로고', '브랜드', '파비콘', '심볼', '로그인 로고', 'logo', 'brand', 'favicon', 'symbol'],
    logos: [
      {
        group: 'main', name: '사각 P — 회사 로고', file: '/pintel-logo.png', fit: 'cover', rounded: true,
        rows: [
          ['모양', '짙은 파랑 정사각 바탕에 흰 각진 P(왼쪽 위가 화소처럼 끊긴 모양). PNG 900 × 900 한 장 — 쓸 때 모서리를 크기의 20% 로 둥글림(로그인 40px 에서 R[8]).'],
          ['쓰는 곳', 'Library 회원가입 화면 40px. 로그인 화면은 2026-11-26 까지 이 파일이었음(오너 「로그인에도 로고 적용해줘」로 육각 P 로 바뀜).'],
          ['출처', '핀텔 회사 로고(오너 확인 2026-12-09 「사각 P는 회사 로고 맞아」). 파일은 레포 첫 커밋(2026-06-11)부터 있던 PNG — 누가 어디서 받았는지는 기록 없음.'],
          ['쓸 수 있는 곳', '회사 로고라 남의 표식 문제는 없습니다. 새 자리에 거는 것은 오너 지시로(이 페이지는 목록) · 벡터(SVG) 원본이 따로 있는지는 미확인 — 지금은 PNG 900 × 900 한 장이라 크게 쓰면 흐려질 수 있습니다.'],
        ],
      },
      {
        group: 'variety', name: '육각 P — Variety', file: '/brand/favicon-hex.svg', fit: 'contain', rounded: false,
        rows: [
          ['모양', '원 바탕(하늘 → 파랑 → 보라 그라디언트) 안에 채운 흰 육각 · 뚫은 P. SVG 한 장 — 원 모양이라 쓸 때 모서리를 따로 주지 않음.'],
          ['쓰는 곳', 'Library 로그인 화면 40px · 공군NPU 사이드바 로그인 40px · 제품 창 제목 막대(공용 PrevaxTitleBar) 16px · 미배치 채널 2 · 알림 설정 창 14 ~ 16px · 이 사이트 머리 24px · 브라우저 탭 아이콘.'],
          ['출처', '2026-11-26 오너가 보낸 그림 둘을 보고 에이전트가 직접 그린 SVG. 조합(파랑 바탕 · 육각 안 P)은 우리 것이 아닌 표식에서 옴 — 주인 · 상표는 알아보지 않음.'],
          ['쓸 수 있는 곳', '웹에 쓰기로 함 — 오너 2026-11-26 「우리것 아니고 웹에 쓸거야 3번 좋아 svg면 돼」(범위 풀이는 에이전트). 새 자리는 그때마다 오너 지시로 확정. 제품(WPF)에 쓸지는 결정 대기(favicon-hex ⓕ).'],
        ],
      },
    ],
  },
  'icon-symbol': {
    name: 'Icon',
    description: '연상되는 유사한 기능이나 콘텐츠를 시각적으로 표현하는 요소로, 사용자가 인터페이스를 빠르게 탐색할 수 있도록 돕습니다.',
    customLayout: 'iconography',
    overview: 'Figma "디자인 시스템 3" Icon 섹션에서 추출한 핀텔 아이콘 세트입니다. 모든 아이콘은 20×20 그리드에 정렬되며, 활성(#0066FF) · 주의(#FFA938) · 위험(#FF6363) · 비활성(#B1B1B2) 상태 색을 사용합니다. 토큰 단일 출처(tokens.js ICONS)에서 정의되어 화면·MCP가 동일 목록을 공유합니다.',
    icons: ICONS,
    usage: '버튼 · 입력 · 리스트 · 맵 마커 등에서 기능을 직관적으로 전달할 때 사용합니다. 같은 의미에는 같은 아이콘을 일관되게 적용하세요. 코드에서는 <Icon name="search" size={20} /> 형태로 사용합니다.',
  },
  // ─── 기획 용어 사전 — 데이터는 src/data/plan-terms.js(PLAN_TERMS)가 공용 ───────
  'plan-terms-guide': {
    name: '기획 용어 사전',
    customLayout: 'plan-terms',
    description: '기획서에 쓰인 자연어가 제품에서 무엇을 가리키고 어느 공용 화면·컴포넌트로 가는지',
    overview: '기획서·회의에서는 "투망", "자리 비움", "대리 진입", "동적 칼럼" 같은 도메인 자연어를 씁니다. 그 말을 그대로 설계에 옮기면 사람마다 다른 화면을 떠올리게 되고, 결국 있는 화면을 놔두고 새로 상상해서 만드는 일이 생깁니다. 이 사전은 그 말의 뜻을 기획서에 적힌 정의 그대로 옮기고, 각 용어가 도달할 공용 화면·컴포넌트를 지정합니다. 같은 데이터가 MCP lookup_term · plan_screen 으로도 나가므로, AI가 기획 문장을 받아 설계할 때도 같은 어휘를 씁니다.',
    usage: '기획 문장을 설계로 옮기기 전에 등장 용어를 이 표에서 먼저 찾으세요. 공용이 지정된 용어는 그 화면을 출발점으로 삼고(MCP get_component(id)), 공용이 없다고 적힌 용어는 비슷한 화면으로 대체하지 말고 화면 신설이 필요한 항목으로 남겨 두세요. 사전에 없는 말이 나오면 기획서의 정의를 확인해 src/data/plan-terms.js 에 추가합니다 — 뜻을 추측해 화면을 만드는 것이 이 사전이 막으려는 일입니다.'
  },
  // ─── Console 탭: 도메인별 콘솔 가이드 ─────────────────────────
  //  Toss 개발자 가이드 형식(시작 단계 + 카테고리별 작업 표)을 따르되, 각 행이 실제 화면·컴포넌트를
  //  가리키게 해서 "문서에만 있는 기능"이 생기지 않게 한다. 화면이 없으면 ref를 비우고 note로 밝힌다.
  // ─── SDR 전광판 — 현장 표출 케이스 ──────────────────
  'sdr-board-default': {
    name: 'SDR 전광판 (SDR Display Board)',
    description: '보도 위에서 서로 다가오는 넷(보행자 · 차량 · PM · 배달카트)에게 무엇이 오는지 알리는 세로 전광판입니다. 12개 표출 케이스와 그에 딸린 노면 지시를 한곳에 모았습니다.',
    customLayout: 'sdr-board',
    overview: '전광판은 화면이 아니라 길에 서 있는 표지입니다. 그래서 이 페이지의 판들은 우리 UI 팔레트를 쓰지 않고 도로 안전 표지의 색을 씁니다 — 노랑 주의 띠, 빨강 경고 삼각, 흰 픽토그램. 읽는 사람은 앉아서 훑는 관제사가 아니라 걷거나 달리면서 0.5초 안에 판단하는 사람이고, 그 조건이 색과 배치를 전부 정합니다. 한 장치가 전광판과 노면 표출을 같이 내지만 둘은 다른 말을 합니다: 전광판은 무엇이 오는지, 노면은 내가 어떻게 해야 하는지.',
    usage: '케이스를 늘릴 때 노면 지시를 새로 정하지 마세요 — 무게 순서(보행자 < PM · 배달카트 < 차량)만 정하면 지시는 규칙이 냅니다. 반대로 어떤 케이스에서 규칙과 다른 지시를 내야 한다면 그건 예외가 아니라 무게 순서가 틀렸다는 신호입니다. 전광판 문구는 제품 용어가 아니라 길에서 쓰는 말로 적습니다(PM은 「킥보드」).',
    aliases: ['SDR', '전광판', '표지', '노면 표출', '접근주의', '보도 안전', 'display board', 'signage'],
  },

  'selective-console-default': {
    name: '선별관제 콘솔 (Selective Control Console)',
    description: '선별관제 솔루션을 운영·설정하는 데 필요한 콘솔 작업을 한 곳에 정리한 가이드입니다. 운영(관제)과 설정(관리)을 탭으로 나눠, 지금 무엇을 할 수 있고 그 작업이 어느 화면에서 이뤄지는지 바로 찾아갈 수 있습니다.',
    customLayout: 'console-guide',
    overview: '선별관제는 수백 개 채널 중 규칙을 위반한 화면만 골라 올려주는 솔루션이라, 콘솔 작업이 두 층으로 갈립니다 — 관리자가 "무엇을 이벤트로 볼지" 정하는 설정 층과, 관제사가 "올라온 이벤트를 처리하는" 운영 층입니다. 설정을 건너뛰고 운영부터 열면 이벤트가 올라오지 않거나 과다하게 올라옵니다. 아래 시작하기 순서대로 한 번 세팅하면 이후에는 운영 탭만 씁니다.',
    consoleStart: [
      { step: '1', title: '계정·권한 발급', desc: '관제사·운영자·관리자 등급을 정하고 계정을 만듭니다. 등급에 따라 대리 설정·장비 편집 권한이 갈립니다.', ref: 'library-account-mgmt' },
      { step: '2', title: '카메라 등록·그룹 구성', desc: '장비를 등록하고 관제 단위로 그룹을 묶습니다. 그룹이 곧 관제사에게 배정되는 단위입니다.', ref: 'library-camera-group' },
      { step: '3', title: '이벤트 정의', desc: '무엇을 이벤트로 볼지(감지 종류·임계값·알람 등급·녹화)를 정합니다. 이 정의가 선별의 기준입니다.', ref: 'library-event-def' },
      { step: '4', title: '표시·알림 개인화', desc: '관제사별로 볼 이벤트와 알람 등급을 조정하고 알림 방식을 정합니다. 여기까지가 설정 층입니다.', ref: 'library-event-display' },
      { step: '5', title: '관제 시작', desc: '선별관제 모니터링을 열면 정의된 이벤트만 화면에 올라옵니다.', ref: 'library-selective' },
    ],
    consoleTabs: [
      {
        id: 'ops', label: '운영 (관제)',
        note: '관제사가 근무 중 쓰는 작업입니다. 대부분 설정 없이 바로 열립니다.',
        groups: [
          { name: '선별관제', items: [
            { name: '선별관제 모니터링', desc: '규칙을 위반한 채널만 자동 선별해 그리드에 올립니다. 대기 상태와 운영 중 상태가 다릅니다.', ref: 'library-selective' },
            { name: '운영 중 화면', desc: '이벤트가 올라온 상태의 선별관제. 배지·목록·타임라인이 함께 갱신됩니다.', ref: 'library-selective-active' },
            { name: '이벤트 상세 · 주변 카메라', desc: '선별된 이벤트를 눌러 상세를 열고 같은 지점 주변 카메라를 함께 봅니다(F-9).', ref: 'library-selective-eventdetail' },
            { name: '자리비움 수신자 지정', desc: '자리를 비울 때 내 알람을 받을 사람을 지정합니다.', ref: 'library-selective-away' },
          ] },
          { name: '실시간 영상', items: [
            { name: '실시간 영상', desc: '배정된 채널을 분할 화면으로 봅니다. 레이아웃·채널 배치가 사람별로 저장됩니다.', ref: 'library-live' },
            { name: '집중 보기', desc: '한 채널을 크게 보며 주변 채널을 곁에 둡니다.', ref: 'library-live-focus' },
            { name: '자동 전환', desc: '채널을 정해진 주기로 순환 표시합니다(F-6).', ref: 'library-auto-switch' },
            { name: '투망 관제', desc: '특정 지점을 중심으로 주변 카메라를 한 번에 펼쳐 봅니다.', ref: 'library-dragnet' },
            { name: '이벤트 자동 팝업', desc: '이벤트 발생 시 해당 채널을 별도 창으로 띄웁니다(D-3).', ref: 'library-event-popup' },
            { name: '미배치 채널 확인', desc: '어느 관제사에게도 배정되지 않은 채널을 찾습니다(F-2).', ref: 'library-unassigned' },
          ] },
          { name: '지도 · 대시보드', items: [
            { name: 'GIS 관제', desc: '지도 위에서 카메라 위치·감지 반경·이벤트를 함께 봅니다.', ref: 'library-gis-monitor' },
            { name: '대시보드', desc: '실시간 현황과 지표를 한 화면에 모아 봅니다.', ref: 'library-dashboard' },
          ] },
          { name: '이벤트 조회 · 처리', items: [
            { name: '이벤트 조회', desc: '기간·종류·채널로 지난 이벤트를 찾고 영상을 확인합니다.', ref: 'library-event-search' },
            { name: '이벤트 활성화 관리', desc: '어떤 이벤트를 지금 켜둘지 일괄로 켜고 끕니다.', ref: 'library-event-activation' },
          ] },
          { name: '이력 · 통계', items: [
            { name: '이력 조회', desc: '누가 언제 무엇을 조작했는지 감사 이력을 봅니다.', ref: 'library-history' },
            { name: '통계 보고서', desc: '기간별 이벤트·처리 실적을 집계해 보고서로 만듭니다.', ref: 'library-stats' },
          ] },
        ],
      },
      {
        id: 'admin', label: '설정 (관리)',
        note: '관리자 등급에서만 열립니다. 한 번 세팅하면 자주 바뀌지 않는 작업입니다.',
        groups: [
          { name: '장비 · 카메라', items: [
            { name: '장비 관리', desc: '서버·인코더·카메라를 등록하고 연결 상태를 확인합니다.', ref: 'library-settings' },
            { name: '카메라 정보 관리', desc: '카메라별 이름·주소·스트림·인증 정보를 편집합니다.', ref: 'library-camera-form' },
            { name: '카메라 그룹 관리', desc: '카메라를 관제 단위 그룹으로 묶고 사용자에게 배정합니다(H-1).', ref: 'library-camera-group' },
          ] },
          { name: '이벤트', items: [
            { name: '이벤트 정의', desc: '감지 종류·임계값·알람 등급·녹화 옵션을 정의합니다. 선별 기준의 원본입니다.', ref: 'library-event-def' },
            { name: '이벤트 정의 추가', desc: '새 이벤트 종류를 추가하며 임계값과 알람 방식을 지정합니다.', ref: 'library-event-def-add' },
            { name: '이벤트 관리', desc: '정의된 이벤트의 사용 여부와 묶음을 관리합니다.', ref: 'library-events' },
            { name: '이벤트 표시 설정', desc: '사용자별로 볼 이벤트와 알람 등급을 조정합니다. 관리자는 대리 설정도 가능합니다(I-4).', ref: 'library-event-display' },
          ] },
          { name: '계정 · 권한', items: [
            { name: '계정 관리', desc: '사용자를 등록하고 등급·부서를 지정합니다. 행 우클릭으로 대리 설정에 진입합니다.', ref: 'library-account-mgmt' },
            { name: '권한 설정', desc: '등급별로 어느 기능을 쓸 수 있는지 매트릭스로 정합니다.', ref: 'library-permission' },
          ] },
          { name: '알림 · 보관', items: [
            { name: '알림 설정', desc: '소리·팝업·모바일 등 알림 방식과 등급별 동작을 정합니다.', ref: 'library-alarm-settings' },
            { name: '데이터 보관기간 설정', desc: '영상·이벤트·이력을 얼마나 보관할지 정합니다.', ref: 'library-data-retention' },
          ] },
        ],
      },
    ],
    usage: '처음 구축할 때는 시작하기 5단계를 순서대로 따르고, 그 뒤 일상 운영에서는 운영 탭만 사용합니다. 이벤트가 너무 많이 올라오거나 반대로 안 올라오면 화면을 바꾸지 말고 설정 탭의 이벤트 정의·이벤트 표시 설정을 먼저 확인하세요 — 선별의 양은 관제 화면이 아니라 정의에서 결정됩니다.',
  },

  'vlm-console-default': {
    name: 'AI 검증 콘솔 (VLM)',
    description: 'VLM(비전 언어 모델)이 이벤트에 붙이는 판정·설명을 운영·설정하는 콘솔 작업 가이드입니다. 오탐을 걸러내는 알람 게이트 층과, 걸러진 것을 되짚어 보는 조회 층으로 나뉩니다.',
    customLayout: 'console-guide',
    // 문서 머리 장식(ComponentDoc 의 AiJudgedHero). ⚠ 제품 화면용 패턴이 아닙니다 — 그 컴포넌트 주석 참고.
    hero: 'ai-judged',
    overview: 'VLM 은 이벤트를 만들지도 지우지도 않고 "관제사에게 올릴지"와 "뭐라고 설명할지"만 정하는 판정·설명 계층입니다. 그레인이 세 층으로 갈립니다 — 판정·캡션·근거는 이벤트당 1, 검증 대상은 이벤트 유형당 1, 게이트는 현장당 1입니다. 그래서 게이트를 끄면 그 현장 모든 관제사가 함께 꺼집니다. 설정 층 화면(AI 검증 설정)은 공용 화면이 있습니다 — 게이트 스위치와 검증 대상 목록이 한 카드 안에 있고, 게이트를 끄면 목록의 「값」만 흐려집니다.',
    consoleStart: [
      { step: '1', title: '이벤트 정의 확인', desc: '검증 대상 목록에 오를 유형은 이벤트 정의의 사용 여부에서 나옵니다. 안 쓰는 유형은 애초에 목록에 나오지 않습니다.', ref: 'library-event-def' },
      { step: '2', title: 'AI 검증 설정', desc: '게이트를 켜고 어떤 이벤트 유형을 검증할지 고릅니다. 기본값은 전체 켜짐입니다.', ref: 'library-ai-verify' },
      { step: '3', title: '관제 시작', desc: '선별관제에 판정 배지가 붙고, AI 가 오탐이라 한 이벤트는 목록에서 빠집니다.', ref: 'library-selective' },
      { step: '4', title: '걸러진 것 되짚기', desc: '이력조회는 게이트와 무관하게 전건을 조회합니다. 걸러진 것을 여기서 확인할 수 있어야 게이트를 믿고 쓸 수 있습니다.', ref: 'library-history' },
    ],
    consoleTabs: [
      {
        id: 'ops', label: '운영 (관제)',
        note: '관제사가 근무 중 보는 것입니다. VLM 은 별도 화면 없이 기존 관제 화면에 판정과 설명을 얹는 방식으로 나타납니다.',
        groups: [
          { name: '판정 확인', items: [
            { name: '선별관제 모니터링', desc: '이벤트 카드에 판정 배지가 붙습니다. 게이트가 켜져 있으면 AI 오탐은 여기 올라오지 않습니다.', ref: 'library-selective' },
            { name: '운영 중 화면', desc: '이벤트가 올라온 상태. 배지와 한 줄 설명(캡션)이 카드에서 함께 읽힙니다. 좌측 이벤트 로그에는 배지·캡션을 넣지 않습니다 — 캡션 자리가 90px뿐이라 주어만 보이고, 그러면 캡션 대신 배지만 보게 됩니다.', ref: 'library-selective-ai' },
            { name: '이벤트 상세 · AI 근거', desc: 'AI 판정·설명을 메타에서 보고, 그 판정을 내린 근거를 펼쳐 봅니다. 근거는 캡션과 다른 정보이며(실측 94~95%가 다른 문장), 「리뷰 요청」일 때만 기본 펼침입니다.', ref: 'library-selective-ai' },
          ] },
          { name: '걸러진 것 조회', items: [
            { name: '차단 건수', desc: '좌측 총계 줄에서 게이트가 걸러낸 수를 보고, 눌러 이력조회로 넘어갑니다. 문구가 「걸러낸 이벤트」인 것은 의도입니다 — 「오탐」이라 단정하면 확인할 동기를 없앱니다.', ref: 'library-selective-ai' },
            { name: 'AI 판정 필터', desc: 'AI 오탐만 골라 봅니다. 사람 판정 필터 바로 아래에 별개 축으로 놓이고, 기존 「이벤트 판정」은 「사람 판정」으로 주체를 명시합니다.', ref: 'library-event-search-ai' },
            { name: '이력 조회', desc: '게이트와 무관하게 전건을 조회합니다. 게이트는 표출만 막고 데이터를 지우지 않습니다. 표뷰에 AI 판정·AI 설명 2컬럼이 붙습니다(근거 컬럼은 만들지 않습니다).', ref: 'library-event-search-ai' },
          ] },
          { name: '표시 공용', items: [
            { name: 'AI 판정 배지', desc: '판정 4종(AI 검증 · 리뷰 요청 · 미검증 · AI 오탐)을 나타내는 배지. 공용 AiVerdictBadge 를 import 해 쓰세요 — 화면에서 다시 그리지 마세요(폭 54px 고정이 목록 정렬의 근거입니다).', ref: 'ai-verdict-badge-default' },
            { name: '이벤트 위험 배지', desc: '자동 등급(위험·경고·주의)은 VLM 과 무관하게 결정됩니다. 판정 배지와 다른 축입니다.', ref: 'event-badge-default' },
          ] },
        ],
      },
      {
        id: 'admin', label: '설정 (관리)',
        note: '관리자 등급에서만 열립니다. 게이트는 현장 단위라 한 사람이 끄면 그 현장 전체가 함께 꺼집니다.',
        groups: [
          { name: 'AI 검증', items: [
            { name: 'AI 검증 설정', desc: '게이트 스위치와 검증 대상 유형 목록을 함께 둡니다. 설정 > 시스템 설정 아래 신규 화면이며, 비슷한 설정 화면으로 대체하지 마세요.', ref: 'library-ai-verify' },
            { name: '검증 대상 선택', desc: '이벤트 유형별로 VLM 에 태울지 고릅니다. 사람이 끈 것만 기록하므로 빈 상태가 곧 전체 켜짐이며, 위 AI 검증 설정 화면 안에 들어갑니다.', ref: 'library-ai-verify' },
          ] },
          { name: '권한 · 정의', items: [
            { name: '권한 설정', desc: '보기와 변경 두 단으로 나뉩니다. 보기 권한이 없으면 메뉴 항목 자체가 보이지 않습니다.', ref: 'library-permission' },
            { name: '이벤트 정의', desc: '검증 대상 목록의 원본입니다. 여기서 안 쓰는 유형은 AI 검증 설정에도 나오지 않습니다.', ref: 'library-event-def' },
          ] },
        ],
      },
    ],
    usage: '켜고 끄는 층이 둘입니다 — 현장 전체를 여닫는 게이트와, 유형별로 검증할지 고르는 대상 설정입니다. 이벤트가 덜 올라온다고 게이트부터 끄지 말고 대상 설정에서 그 유형만 빼세요. 주의할 점 둘 — 대상 설정은 사람이 끈 것만 기록하므로 행이 없으면 검증 대상(기본 켜짐)이고 빈 상태가 정상입니다. 그리고 게이트가 실제로 도는 데는 세 조건이 모두 필요합니다(현장 설정 켜짐 · 판정 컬럼 존재 · 메뉴 사용 중) — 하나라도 빠지면 게이트가 멈추는데 화면에 증상이 나타나지 않습니다. 용어는 Get Started 의 기획 용어 사전에 12항목으로 정리돼 있습니다.',
  },

  'intersection-console-default': {
    name: '스마트 교차로 콘솔 (Smart Intersection Console)',
    description: '교차로 감지·신호 연동을 운영·설정하는 콘솔 작업 가이드입니다. 감지 결과를 보는 운영 층과 감지 영역·신호 파라미터를 정하는 설정 층으로 나뉩니다.',
    customLayout: 'console-guide',
    overview: '스마트 교차로는 교차로별로 감지 영역과 방향을 먼저 그려야 지표가 의미를 갖습니다. 아직 전용 콘솔 화면은 공용화되지 않았고 표시 컴포넌트만 정의된 상태라, 아래 표에서 화면이 없는 항목은 "화면 미정"으로 표시했습니다 — 문서에만 있는 기능을 만들지 않기 위한 표기입니다.',
    consoleStart: [
      { step: '1', title: '교차로 등록', desc: '교차로 단위로 카메라를 묶습니다. 선별관제의 카메라 그룹 관리를 그대로 씁니다.', ref: 'library-camera-group' },
      { step: '2', title: '감지 영역·방향 설정', desc: '접근로별 감지 영역과 진행 방향을 그립니다.', note: '화면 미정 — 감지 영역 편집 화면이 아직 공용화되지 않았습니다.' },
      { step: '3', title: '지표 확인', desc: '대기 행렬·교통량 지표가 정상 수집되는지 확인합니다.', ref: 'signal-queue-default' },
    ],
    consoleTabs: [
      {
        id: 'ops', label: '운영 (관제)',
        note: '현재는 표시 컴포넌트 단위로 정의돼 있습니다. 조합 화면은 미정입니다.',
        groups: [
          { name: '감지 현황', items: [
            { name: 'CCTV 감지 영역 오버레이', desc: '영상 위에 감지 영역과 검출된 객체를 겹쳐 보여줍니다.', ref: 'intersection-overlay-default' },
            { name: '신호 대기 행렬 인디케이터', desc: '접근로별 대기 차량 수를 막대로 보여줍니다.', ref: 'signal-queue-default' },
          ] },
          { name: '교통 분석', items: [
            { name: '교통량 흐름 차트', desc: '시간대별 통행량 추이를 보여줍니다.', ref: 'traffic-flow-default' },
            { name: '이벤트 조회', desc: '교차로에서 발생한 이벤트를 기간·종류로 찾습니다. 선별관제 화면을 공용합니다.', ref: 'library-event-search' },
          ] },
        ],
      },
      {
        id: 'admin', label: '설정 (관리)',
        note: '교차로 특화 설정 화면은 아직 공용화되지 않았습니다. 공용 설정은 선별관제 콘솔과 같은 화면을 씁니다.',
        groups: [
          { name: '공용 설정', items: [
            { name: '장비 관리', desc: '교차로 카메라·인코더를 등록합니다.', ref: 'library-settings' },
            { name: '카메라 그룹 관리', desc: '교차로 단위로 카메라를 묶습니다.', ref: 'library-camera-group' },
            { name: '이벤트 정의', desc: '역주행·정체 등 교차로 이벤트의 임계값을 정의합니다.', ref: 'library-event-def' },
          ] },
          { name: '교차로 특화 설정', items: [
            { name: '감지 영역·방향 편집', desc: '접근로별 감지 영역 폴리곤과 진행 방향을 지정합니다.', note: '화면 미정' },
            { name: '신호 연동 파라미터', desc: '대기 행렬 임계값과 신호 제어기 연동 조건을 정합니다.', note: '화면 미정' },
          ] },
        ],
      },
    ],
    usage: '교차로 지표가 이상하면 표시 컴포넌트가 아니라 감지 영역 설정을 먼저 의심하세요 — 영역이 접근로를 벗어나면 대기 행렬이 과소·과대 집계됩니다. 감지 영역 편집 화면은 아직 미정이라, 현재는 설계·개발 단계에서 값으로 조정합니다.',
  },

  'pedestrian-console-default': {
    name: '보행자 감응 콘솔 (Pedestrian Actuated Console)',
    description: '보행자 감응 신호를 운영·설정하는 콘솔 작업 가이드입니다. 감응 동작 확인과 음성 안내 제어가 운영 층, 센서 감도·타이머가 설정 층입니다.',
    customLayout: 'console-guide',
    overview: '보행자 감응은 "대기 중인 보행자가 있을 때만 신호를 준다"는 동작이라, 센서 감도와 타이머가 곧 서비스 품질입니다. 감도가 낮으면 보행자를 놓치고, 높으면 지나가는 사람에게도 신호를 줘 차량 흐름을 끊습니다. 현재는 표시·제어 컴포넌트가 정의된 상태이며 조합 화면은 미정입니다.',
    consoleStart: [
      { step: '1', title: '횡단보도 등록', desc: '감응을 적용할 횡단보도와 카메라·센서를 묶습니다.', ref: 'library-camera-group' },
      { step: '2', title: '센서 감도 확인', desc: '대기 구역 센서가 보행자를 잡는지 상태로 확인합니다.', ref: 'pedestrian-sensor-default' },
      { step: '3', title: '타이머·음성 설정', desc: '감응 활성화 시간과 음성 안내를 정합니다.', ref: 'actuated-countdown-default' },
    ],
    consoleTabs: [
      {
        id: 'ops', label: '운영 (관제)',
        groups: [
          { name: '감응 동작', items: [
            { name: '보행 대기 구역 센서 상태', desc: '대기 구역에 보행자가 감지되고 있는지 실시간으로 보여줍니다.', ref: 'pedestrian-sensor-default' },
            { name: '감응 신호 활성화 타이머', desc: '감응이 걸린 뒤 남은 횡단 시간을 카운트다운으로 보여줍니다.', ref: 'actuated-countdown-default' },
          ] },
          { name: '안내', items: [
            { name: '음성 안내 제어 패널', desc: '횡단 안내 음성을 켜고 끄거나 음량을 조정합니다.', ref: 'audio-control-default' },
          ] },
        ],
      },
      {
        id: 'admin', label: '설정 (관리)',
        note: '감응 특화 설정 화면은 아직 공용화되지 않았습니다.',
        groups: [
          { name: '공용 설정', items: [
            { name: '장비 관리', desc: '횡단보도 카메라·센서를 등록합니다.', ref: 'library-settings' },
            { name: '데이터 보관기간 설정', desc: '감응 기록을 얼마나 보관할지 정합니다.', ref: 'library-data-retention' },
          ] },
          { name: '감응 특화 설정', items: [
            { name: '대기 구역·감도 설정', desc: '대기 구역 범위와 감지 감도를 조정합니다.', note: '화면 미정' },
            { name: '감응 타이머 설정', desc: '최소·최대 횡단 시간과 연장 조건을 정합니다.', note: '화면 미정' },
            { name: '음성 안내 스케줄', desc: '시간대별 음성 안내 사용 여부와 음량을 정합니다.', note: '화면 미정' },
          ] },
        ],
      },
    ],
    usage: '감응이 안 걸린다는 신고가 오면 타이머가 아니라 대기 구역 범위와 감도를 먼저 확인하세요. 반대로 차량 흐름이 끊긴다면 감도가 과하거나 최소 횡단 시간이 길게 잡힌 경우입니다. 두 설정 화면은 미정 상태라 현재는 설계·개발 단계에서 값을 조정합니다.',
  },

  'schoolzone-console-default': {
    name: '스마트 스쿨존 콘솔 (Smart School Zone Console)',
    description: '어린이 보호구역의 속도·불법주정차·횡단 위험을 운영·설정하는 콘솔 작업 가이드입니다.',
    customLayout: 'console-guide',
    overview: '스쿨존은 세 가지 감지가 동시에 돌아갑니다 — 제한속도 준수, 불법주정차, 횡단 위험. 세 감지가 같은 카메라를 공유하는 경우가 많아 감지 영역이 겹치면 오탐이 늘어납니다. 또 등·하교 시간대에만 규제가 강화되는 구역이 있어 스케줄 설정이 중요합니다. 현재는 표시 컴포넌트가 정의된 상태이며 조합 화면은 미정입니다.',
    consoleStart: [
      { step: '1', title: '보호구역 등록', desc: '스쿨존 범위와 카메라를 묶습니다.', ref: 'library-camera-group' },
      { step: '2', title: '이벤트 정의', desc: '과속·불법주정차·횡단 위험의 임계값과 알람 등급을 정합니다.', ref: 'library-event-def' },
      { step: '3', title: '규제 시간대 설정', desc: '등·하교 시간대에만 적용할 규제를 스케줄로 정합니다.', note: '화면 미정 — 스쿨존 스케줄 설정 화면이 아직 공용화되지 않았습니다.' },
    ],
    consoleTabs: [
      {
        id: 'ops', label: '운영 (관제)',
        groups: [
          { name: '속도 · 주정차', items: [
            { name: '제한속도 준수 모니터링', desc: '구간 통과 차량의 속도와 위반 여부를 보여줍니다.', ref: 'speed-limit-default' },
            { name: '불법주정차 단속 상태', desc: '주정차 금지 구역의 위반 차량과 경과 시간을 보여줍니다.', ref: 'illegal-parking-default' },
          ] },
          { name: '횡단 안전', items: [
            { name: '보행자 횡단 위험 경보', desc: '횡단 중 위험 상황을 감지해 경보를 표시합니다.', ref: 'crosswalk-warning-default' },
          ] },
          { name: '조회', items: [
            { name: '이벤트 조회', desc: '스쿨존 위반 이벤트를 기간·종류로 찾고 증거 영상을 확인합니다.', ref: 'library-event-search' },
            { name: '통계 보고서', desc: '기간별 위반 건수를 집계해 보고서로 만듭니다.', ref: 'library-stats' },
          ] },
        ],
      },
      {
        id: 'admin', label: '설정 (관리)',
        note: '스쿨존 특화 설정 화면은 아직 공용화되지 않았습니다.',
        groups: [
          { name: '공용 설정', items: [
            { name: '장비 관리', desc: '스쿨존 카메라·표지판 장비를 등록합니다.', ref: 'library-settings' },
            { name: '이벤트 정의', desc: '과속·주정차·횡단 위험의 임계값을 정의합니다.', ref: 'library-event-def' },
            { name: '데이터 보관기간 설정', desc: '단속 증거 영상의 보관기간을 정합니다.', ref: 'library-data-retention' },
          ] },
          { name: '스쿨존 특화 설정', items: [
            { name: '규제 시간대 스케줄', desc: '등·하교 시간대별 제한속도와 단속 강도를 정합니다.', note: '화면 미정' },
            { name: '감지 영역 분리', desc: '과속·주정차·횡단 감지 영역이 겹치지 않게 분리합니다.', note: '화면 미정' },
            { name: '표지판 연동', desc: '제한속도 표지판 표시값과 감지 결과를 연동합니다.', note: '화면 미정' },
          ] },
        ],
      },
    ],
    usage: '오탐이 늘면 임계값을 낮추기 전에 감지 영역이 서로 겹치는지 확인하세요 — 세 감지가 같은 카메라를 공유하는 구조라 영역 중복이 오탐의 흔한 원인입니다. 규제 시간대와 감지 영역 설정 화면은 미정 상태입니다.',
  },

  'typo-style': {
    name: 'Typography.Style',
    description: '타이포그래피는 텍스트를 읽기 쉽고 아름답게 표현하는 시각적 체계로 폰트 선택, 크기, 행간, 자간 등의 요소들을 조합하여 정보의 위계와 가독성을 만들어냅니다.',
    customLayout: 'typography',
    // 스케일 구간 — 어느 크기를 어디에 쓰는지(실사용 분포 기준: Label·Caption 4단계가 화면 사용의 대부분)
    scaleBands: [
      { band: 'Display · Title', sizes: '56 · 40 · 36  /  32 · 28 · 24', where: '문서 사이트 제목, 대시보드 지표 숫자. 관제 화면 본문에는 쓰지 않습니다' },
      { band: 'Heading · Headline', sizes: '22 · 20  /  18 · 17', where: '섹션 제목, 패널 헤더' },
      { band: 'Body', sizes: '16 · 15', where: '여러 줄로 흐르는 설명 문단' },
      { band: 'Label · Caption', sizes: '14 · 13  /  12 · 11', where: '표 헤더=Caption 2 bold · 표 셀·배지·툴팁=Caption 1~2 · 필드 라벨·메뉴=Label 2 · 화면·모달 타이틀=Label 1 이상', core: true },
    ],
    // 줄높이 산출 규칙 — 19개 스타일 전부가 이 규칙으로 재현된다(불일치 0건, npm run check:typo)
    lineHeightRules: [
      { range: '11 ~ 17px', formula: 'line = 2 × size − 8', leading: 'leading = size − 8 (작을수록 조밀)', example: '11→14 · 12→16 · 13→18 · 14→20 · 15→22 · 16→24 · 17→26' },
      { range: '18 ~ 24px', formula: 'line = size + 8', leading: 'leading 8 고정', example: '18→26 · 20→28 · 22→30 · 24→32' },
      { range: '28px 이상', formula: '배율 1.25 ~ 1.38', leading: 'leading 10~16 (절대 여백만 늘림)', example: '28→38 · 32→44 · 36→48 · 40→52 · 56→72' },
    ],
    typoNotes: [
      '두 공식의 교차점은 연속입니다 — 17px → 2×17−8 = 26, 18px → 18+8 = 26. 그래서 Headline 1(18px)과 Headline 2(17px)가 줄높이 26px을 공유합니다.',
      '모든 줄높이는 2px 격자에 정렬합니다(홀수 금지). 반쪽 픽셀 정렬로 텍스트가 흐려지는 것을 막습니다.',
      'Reading 변형 = Normal + 2px (Body 1 · Body 2 · Label 1 3건 동일). 여러 줄로 흐르는 문단에만 쓰고, 한 줄로 끝나는 라벨에는 쓰지 않습니다.',
      '단위는 px 고정입니다. 관제 시스템은 고정 해상도 대형 디스플레이에서 전체화면으로 돌아가고 WPF 이식 시 FontSize도 절대값이라, 사용자 폰트 배율에 반응하는 rem 스케일을 쓰지 않습니다.',
      '작은 글자일수록 행간을 좁히는 이유 — 캡션·표 셀은 한 줄로 끝나 행간이 필요 없고, 관제 화면에서는 세로 밀도가 곧 한 화면에 담는 정보량입니다. 반대로 본문은 여러 줄을 눈으로 되짚어야 해 leading이 커야 합니다.',
    ],
    overview: '스케일은 Display(56·40·36) → Title(32·28·24) → Heading(22·20) → Headline(18·17) → Body(16·15) → Label(14·13) → Caption(12·11) 19단계입니다. 줄높이는 눈대중이 아니라 규칙으로 산출됩니다 — ① 11~17px는 lineHeight = 2 x fontSize - 8 (leading = fontSize - 8, 작을수록 조밀), ② 18~24px는 lineHeight = fontSize + 8 (leading 8 고정), ③ 28px 이상은 배율 1.25~1.38 밴드. ①과 ②의 교차점은 연속입니다(17px → 26px = 18px → 26px)이라 Headline 1과 Headline 2가 줄높이를 공유합니다. 모든 줄높이는 2px 격자에 정렬해 홀수를 두지 않습니다(반쪽 픽셀 정렬로 텍스트가 흐려지는 것을 막음). Reading 변형은 Normal + 2px로, 여러 줄로 흐르는 문단에만 씁니다. 작은 글자일수록 행간을 좁히는 이유는 캡션·표 셀이 한 줄로 끝나 행간이 필요 없고, 관제 화면에서는 세로 밀도가 곧 한 화면에 담는 정보량이기 때문입니다. 반대로 본문은 여러 줄을 눈으로 되짚어야 해 leading이 커야 합니다.',
    fonts: [
      { name: 'Display 1', size: '56px', lineHeight: '72px (1.286)', letterSpacing: '-0.0319em' },
      { name: 'Display 2', size: '40px', lineHeight: '52px (1.3)', letterSpacing: '-0.0282em' },
      { name: 'Display 3', size: '36px', lineHeight: '48px (1.334)', letterSpacing: '-0.027em' },
      { name: 'Title 1', size: '32px', lineHeight: '44px (1.375)', letterSpacing: '-0.0253em' },
      { name: 'Title 2', size: '28px', lineHeight: '38px (1.358)', letterSpacing: '-0.0236em' },
      { name: 'Title 3', size: '24px', lineHeight: '32px (1.334)', letterSpacing: '-0.023em' },
      { name: 'Heading 1', size: '22px', lineHeight: '30px (1.364)', letterSpacing: '-0.0194em' },
      { name: 'Heading 2', size: '20px', lineHeight: '28px (1.4)', letterSpacing: '-0.012em' },
      { name: 'Headline 1', size: '18px', lineHeight: '26px (1.444)', letterSpacing: '-0.002em' },
      { name: 'Headline 2', size: '17px', lineHeight: '26px (1.529)', letterSpacing: '0em' },
      { name: 'Body 1/Normal', size: '16px', lineHeight: '24px (1.5)', letterSpacing: '0.0057em' },
      { name: 'Body 1/Reading', size: '16px', lineHeight: '26px (1.625)', letterSpacing: '0.0057em' },
      { name: 'Body 2/Normal', size: '15px', lineHeight: '22px (1.467)', letterSpacing: '0.0096em' },
      { name: 'Body 2/Reading', size: '15px', lineHeight: '24px (1.6)', letterSpacing: '0.0096em' },
      { name: 'Label 1/Normal', size: '14px', lineHeight: '20px (1.429)', letterSpacing: '0.0145em' },
      { name: 'Label 1/Reading', size: '14px', lineHeight: '22px (1.571)', letterSpacing: '0.0145em' },
      { name: 'Label 2', size: '13px', lineHeight: '18px (1.385)', letterSpacing: '0.0194em' },
      { name: 'Caption 1', size: '12px', lineHeight: '16px (1.334)', letterSpacing: '0.0252em' },
      { name: 'Caption 2', size: '11px', lineHeight: '14px (1.273)', letterSpacing: '0.0311em' }
    ],
    usage: '정보의 위계에 따라 적절한 텍스트 스타일을 적용합니다. 제목(Title, Display)은 시각적 주목도를 높이고, 본문(Body, Label, Caption)은 가독성을 최우선으로 고려합니다. 관제 화면의 상용 구간은 Caption 2(11) / Caption 1(12) / Label 2(13) / Label 1(14) 네 단계이며 실제 화면 사용의 대부분을 차지합니다 — 표 헤더는 Caption 2 bold, 표 셀·배지·툴팁은 Caption 1~2, 필드 라벨·메뉴는 Label 2, 화면·모달 타이틀은 Label 1 이상을 씁니다. Display·Title 구간은 문서 사이트와 대시보드 지표 같은 큰 숫자 표시용이며 관제 화면 본문에는 쓰지 않습니다. 여러 줄로 흐르는 문단에만 Reading 변형(Normal + 2px)을 쓰고, 한 줄로 끝나는 라벨에는 쓰지 않습니다.'
  },
  'typo-wordbreak': {
    name: 'Word break',
    description: '웹(개발) 환경에서는 텍스트가 어절(단어) 단위로 나뉘어 자동으로 줄바꿈됩니다. 따라서 디자인할 때 별도로 줄바꿈을 지정하지 않아도 됩니다.',
    customLayout: 'word-break',
    overview: '줄바꿈 공용 토큰 WRAP = { word-break: keep-all; overflow-wrap: break-word; } 을 전역(body) 기본으로 적용합니다. ① keep-all — 한글은 단어(어절)가 중간에서 끊기지 않고 어절 단위로 줄바꿈되며(아래 예시의 분홍색 덩어리가 최소 단위), 영문 단어도 통째로 유지됩니다. ② overflow-wrap: break-word — 컨테이너보다 긴 단일 토큰(URL·식별자 등)만 예외적으로 끊어 오버플로를 막습니다. 이 조합이 한글 포함 웹 텍스트에서 가장 보편적이고 안전한 기본값입니다.',
    words: ['분석을', '넘어', '실행으로,', '도시의', '내일을', '운영합니다'],
    usage: '제목·본문 등 모든 텍스트에 WRAP 토큰(keep-all + overflow-wrap: break-word)이 전역 기본으로 적용됩니다. 강제 줄바꿈(<br>)이나 고정 너비로 줄을 나누지 말고, 컨테이너 너비에 따라 어절 단위로 자연스럽게 흐르도록 둡니다. 단일 줄 고정이 필요한 곳(라벨·표 셀 등)에서만 white-space: nowrap 으로 개별 예외 처리합니다. 코드에서 개별 강제 적용이 필요하면 인라인에 {...WRAP} 를 스프레드합니다.'
  },

  // ─── Core: Layout & Depth ──────────────────────────
  'spacing-style': {
    name: 'Spacing',
    description: '컴포넌트 및 레이아웃 간의 여백을 정의하는 스페이싱 시스템입니다. 축은 당근 Seed Design 의 19단($dimension.x{n})을 채택했습니다 — 20까지 2px씩, 20~40은 4px씩, 그 위는 48·52·56·64입니다.',
    customLayout: 'custom-table',
    gridTemplate: '1fr 1fr 1fr 2fr',
    tableHeaders: ['명칭 (Name)', '크기 (px)', 'REM 환산', '사용처 (Usage)'],
    // 표는 공용 SPACING 에서 만듭니다 — 손으로 적어 두었더니 6·20 이 스케일에 들어온 뒤에도
    //   문서는 10단만 보여 주고 있었습니다(공용 19단 vs 문서 10단). 값이 두 곳에 있으면 반드시 어긋납니다.
    tableRows: SPACING.map((sp) => [
      `Spacing ${String(sp.px).padStart(2, '0')}`,
      `${sp.px}px`,
      sp.rem,
      sp.usage,
    ]),
    usage: '요소 간의 논리적 그룹화를 위해 이 스케일에서 값을 고릅니다. 관련 있는 요소는 좁게, 다른 그룹과는 넓게 배치하여 구조를 명확히 합니다. 관계에 이름이 있으면 SPACE.*(item·betweenText·gutter·block·section·group·tight)를 쓰고, 없으면 SP[n]을 씁니다. 홀수 px(7·3·5 등)는 축에 없으므로 check:spacing이 잡습니다.',
    note: '※ 스페이싱 레이어 구분\n· 레이아웃·문서 기준 여백: 위 Foundation 스케일(19단, px·rem)을 사용합니다.\n· 컴포넌트 prop 입력 여백: 별도의 SpacingMap 토큰(\'none\' · \'px\' · \'25\' … \'1500\')을 사용하며, WPF에서는 Thickness로 바인딩됩니다.\n· SpacingMap은 px와 선형 비례하지 않는 독립 스케일이므로(예: \'300\' → 24px, \'250\' → 10px) Foundation 표(4/8pt)와 수치를 혼용하지 마세요.'
  },
  'elevation-style': {
    name: 'Elevation',
    description: 'Z-index와 그림자를 통해 사용자에게 컴포넌트의 시각적 위계(깊이)를 직관적으로 전달합니다.',
    customLayout: 'custom-table',
    gridTemplate: '1fr 1fr 2fr 2fr',
    tableHeaders: ['레이어 (Layer)', 'Z-Index', '코드', '용도 (Usage)'],
    // 표는 공용 Z_LAYERS 에서 만듭니다. 전에는 손으로 적은 4행이었고 **숫자가 실재하지 않았습니다**
    //   — 문서는 Z-index 100/200/300/400 과 그림자 4종을 말했는데 공용은 9층(0·1·100·1000·1100·
    //   1200·1300·1400·1500)이고 그림자 값도 다릅니다. 개발자가 이 표를 보고 200 을 쓰면 어긋납니다.
    tableRows: Z_LAYERS.map((l) => [l.key, String(l.value), `Z.${l.key}`, l.usage]),
    usage: '층은 Z.* 토큰에서만 고릅니다 — 숫자를 직접 적으면 새 층이 끼어들 때 순서가 조용히 깨집니다(check:refs 가 순서·중복을 봅니다). 그림자는 아래 목록의 SEM.shadow.* 를 쓰세요.',
    // 그림자는 층(Z)과 다른 축입니다 — 층은 순서를, 그림자는 부양감을 말합니다.
    //   개행은 String.fromCharCode(10) 으로 만듭니다(이 파일의 note 는 문자열이라 이스케이프가 섞이면 깨집니다).
    note: [
      '※ 그림자 공용(SEM.shadow.*) — 층(Z)과 그림자는 별개 축입니다. 층은 순서를, 그림자는 부양감을 말합니다.',
      ...SEMANTIC_SHADOW.map((sh) => `· SEM.shadow.${sh.key} — ${sh.role}`),
      '⚠ 현재 화면들은 box-shadow 를 대부분 직접 적고 있습니다(raw 185건 대 SEM.shadow 참조 0건).',
      '   그림자는 아직 검사가 없는 축입니다.',
    ].join(String.fromCharCode(10))
  },

  // ─── Core: Animation ──────────────────────────────
  'anim-duration': {
    name: 'Animation.Duration',
    description: '애니메이션이 완료되는 데 걸리는 지속 시간(Duration) 토큰입니다.',
    customLayout: 'custom-table',
    previewType: 'animation-duration',
    gridTemplate: '1.3fr 0.8fr 2.4fr 1.6fr',
    tableHeaders: ['명칭 (Name)', '시간', '사용처 (Usage)', 'XAML 키'],
    tableRows: durationRows(),
    usage: '인터랙션의 성격에 맞는 시간을 선택합니다. 단순한 호버는 빠르게(Fast), 일반적인 상태 변화는 Base, 모달 등장 같은 큰 변화는 Slow 로 둡니다. Base(200ms)는 화면에서 가장 많이 쓰이는 값이라 공용에 포함했습니다 — 문서에 없던 시절 20곳이 이름 없이 쓰고 있었습니다. 스케일 밖 값은 npm run check:motion 이 잡습니다. 모션 저감(prefers-reduced-motion)을 켠 사용자에게는 전역 CSS에서 전환이 사실상 제거됩니다.'
  },
  'anim-easing': {
    name: 'Animation.Easing',
    description: '애니메이션의 가속과 감속을 제어하는 가속도 곡선(Easing) 토큰입니다.',
    customLayout: 'custom-table',
    previewType: 'animation-easing',
    gridTemplate: '1fr 1.7fr 2fr 1.3fr',
    tableHeaders: ['명칭 (Name)', '곡선 (Cubic-bezier)', '사용처 (Usage)', 'XAML 키'],
    tableRows: easingRows(),
    usage: '움직임의 자연스러움을 위해 베지어 곡선을 활용합니다. Standard는 일반적인 이동에, Snappy는 빠른 반응이 필요한 경우에 적용하여 생동감을 부여합니다.'
  },

  // ─── Clay: Accordion ──────────────────────────────
  'accordion-default': {
    name: 'Accordion',
    description: '트리거 한 줄을 눌러 그 아래를 펼치는 단독 펼침(disclosure) 컨테이너입니다. 트리거는 진짜 button 이고 aria-expanded / aria-controls 를 냅니다 — 공용이 생긴 가장 큰 이유가 이것입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '한정된 공간에서 정보를 접었다 펴는 자리에 씁니다. ⚠ 트리(Tree)는 담지 않습니다 — 트리 행의 접기는 계층 탐색이지 disclosure 가 아니고, 무엇보다 docs/tree-component-canonicalization.md 의 U-10(기존 Tree.Item / Tree.Accordion 처분 · Montage 0.35s 애니메이션 채택 여부)이 **오너 결정 대기 중**입니다. 그 문서는 기존 Tree.Accordion 을 「Montage 잔재로 관제 사용과 불일치」로 판정해 뒀습니다. 공용이 트리까지 담으면 대기 중인 결정을 코드가 먼저 정해 버립니다.',
    designTokens: [
      { name: 'Height (Trigger)', value: 'CH.lg 40px / CH.sm 32px / inline 없음', role: "크기 축. Seed 최소 24 위이고 옛 문서가 적어 둔 40 과도 같습니다. inline 은 높이를 정하지 않고 글자가 정합니다" },
      { name: 'Padding (Trigger)', value: 'SP[16] / sm SP[12] / inline 0', role: '좌우 여백. 높이가 세로를 정하므로 상하는 0 입니다' },
      { name: 'Padding (Content)', value: 'SP[8] SP[16] SP[16] / sm SP[8] SP[12] SP[12] / inline SP[4] 0 0', role: '펼친 내용 안쪽 여백. 크기 축이 함께 정합니다' },
      { name: 'Hit area (inline)', value: '.pds-hit24', role: 'inline 은 글자가 caption2(12)라 누르는 자리가 24 를 밑돕니다 — ::after 로 클릭 영역만 넓히고 보이는 크기는 그대로입니다' },
      { name: 'Divider', value: 'SEM.line.divider', role: '아이템 아래 구분선(목록으로 쌓을 때)' },
      { name: 'Surface', value: 'SEM.background.elevatedAlternative', role: 'surface 를 켰을 때 콘텐츠 배경' },
      { name: 'Motion', value: 'MO.normal + MO.enter / MO.exit', role: '열림·닫힘 곡선이 다릅니다 — Seed 매크로 모션 원칙' }
    ],
    webProps: [
      { name: 'open', type: 'boolean', defaultValue: 'false', desc: '펼침 여부. 제어 컴포넌트라 상태는 화면이 가집니다' },
      { name: 'onToggle', type: '() => void', defaultValue: '—', desc: '트리거를 눌렀을 때' },
      { name: 'label', type: 'ReactNode', defaultValue: '—', desc: '트리거 글' },
      { name: 'leading', type: 'ReactNode', defaultValue: 'undefined', desc: '트리거 글 앞에 붙는 표식(아이콘 등). label 안에 넣으면 말줄임에 먼저 잘립니다' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', desc: '캐럿 앞에 붙는 것(개수 배지 등)' },
      { name: 'size', type: "'default' | 'sm' | 'inline'", defaultValue: "'default'", desc: '트리거 높이 40 / 32 / 없음(글자 폭만 차지하는 인라인 펼침)' },
      { name: 'divider', type: 'boolean', defaultValue: "size !== 'inline'", desc: '아이템 아래 구분선. inline 은 기본이 꺼짐입니다' },
      { name: 'surface', type: 'boolean', defaultValue: 'false', desc: '콘텐츠에 한 단 짙은 배경' }
    ],
    csProperties: [
      { name: 'Expander', type: 'WPF', desc: 'WPF 는 Expander 가 대응합니다 — IsExpanded / Header / Content. 아직 산출물이 없습니다' }
    ],
    behavior: '트리거는 줄 전체가 눌리는 button 이고 aria-expanded / aria-controls 를 냅니다. ⚠ 화면 전체에서 aria-expanded 가 **0건**이었습니다 — 접힌 자리가 접혀 있다는 것을 보조기술이 알 수 없었고, 공용 Button 에 ariaExpanded prop 을 만들어 뒀는데도 아무도 쓰지 않았습니다. ⚠ 닫혔을 때 콘텐츠에 inert 를 겁니다 — 접힌 내용 안의 링크·버튼이 Tab 순서에 남는 것을 막습니다(overflow:hidden 만으로는 포커스가 들어갑니다). 여닫기는 grid 행 크기를 1fr ↔ 0fr 로 바꿉니다: **높이를 계산하지 않습니다.** 옛 화면 하나는 children.length × 42 + 8 로 콘텐츠 높이를 재고 있었는데, 항목 높이가 바뀌면 조용히 잘립니다. 캐럿은 문자 글리프가 아니라 공용 Icon 하나를 돌립니다 — 삼각형 글리프는 방향마다 폭이 달라 접었다 펼 때 라벨이 좌우로 흔들립니다.',
    usage: "설정 패널의 묶음, 상세 정보의 「판정 근거」처럼 평소엔 접어 두는 보조 정보에 사용합니다. ⚠ 줄 전체를 트리거로 쓸 자리(default·sm)와 남의 칸 안에 들어앉는 자리(inline)를 구분하세요 — 「라벨 | 값」 표의 값 열 안에서 default 를 쓰면 트리거가 열을 다 채우고 캐럿이 오른쪽 끝으로 날아가, 형제 줄과 정렬이 어긋나고 캐럿이 자기 글에서 떨어집니다. ⚠ 기본으로 접어 둘지는 **내용의 중요도**가 정합니다 — 늘 봐야 하는 것을 접어 두면 한 번 더 누르게 만들 뿐입니다. ⚠ 트리 계층에는 쓰지 마세요(위 overview 의 U-10). ⚠ trailing 에 높이 24 컨트롤(접기 알약 등)을 넣으면 sm(32)은 그 위아래가 4px 뿐이라 답답합니다 — default(40)를 쓰고 호출부에서 패딩을 덮지 마세요(2026-10-23 GIS 눕혀 보기 시안 하단 띠 머리).",
    webCode: `import { Accordion } from '../ds';

const [open, setOpen] = useState(false);

<Accordion
  open={open}
  onToggle={() => setOpen((v) => !v)}
  label="판정 근거"
  trailing={<Badge tone={T.primary}>3</Badge>}
  surface
>
  <span style={{ ...TYPE.caption2, color: SEM.label.assistive }}>
    사람 형체가 경계선을 넘어 이동했습니다.
  </span>
</Accordion>`,
    csCode: `<!-- WPF 는 Expander 가 대응합니다. Pintel.* 산출물은 아직 없습니다. -->
<Expander Header="판정 근거" IsExpanded="{Binding IsOpen}">
    <TextBlock Text="{Binding Reason}"/>
</Expander>`,
    aliases: ['아코디언', '접기', '펼치기', '접었다 펴기', '토글 섹션', 'accordion', 'disclosure', 'collapsible'],
  },
  'avatar-default': {
    name: 'Avatar',
    description: '사용자 또는 엔티티를 시각적으로 표현하는 원형/라운드 사각형 컴포넌트입니다. 프로필 이미지, 이니셜 Fallback, 접속 상태(Status Indicator)를 포함합니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '아바타(Avatar)는 사람이나 조직 등 식별 가능한 주체를 대표하는 시각 요소입니다. 관제 대시보드 내 담당자 표시, 팀 구성원 목록, 알림 발신자 식별 등에 사용되며, 이미지가 없을 때 이니셜로 자연스럽게 대체되어 일관된 UI 경험을 유지합니다.',
    properties: [
      {
        name: 'size',
        title: '크기 (Size)',
        type: 'string',
        conditions: [
          { condition: 'Small: 32×32px' },
          { condition: 'Medium: 40×40px (기본)' },
          { condition: 'Large: 48×48px' },
          { condition: 'XL: 56×56px' },
        ],
      },
      {
        name: 'shape',
        title: '형태 (Shape)',
        type: 'string',
        conditions: [
          { condition: 'Circle: border-radius 50% (기본)' },
          { condition: 'Rounded: border-radius 28%' },
        ],
      },
      {
        name: 'status-indicator',
        title: '상태 인디케이터 (Status Indicator)',
        type: 'ColorToken',
        conditions: [
          { condition: 'Online: #1ED45A (Status / Positive)' },
          { condition: 'Idle: #FFA938 (Status / Cautionary)' },
          { condition: 'Busy: #FF6363 (Status / Negative)' },
          { condition: 'Offline: #aaaaaa (비활성)' },
          { condition: '인디케이터 크기: avatarPx × 0.22 (최소 9px)' },
        ],
      },
      {
        name: 'fallback',
        title: '이니셜 Fallback',
        type: 'string',
        conditions: [
          { condition: '이미지 미존재 시 이니셜(예: JD) 자동 표시' },
          { condition: '글자 크기: Small 13px / Medium 16px / Large 20px' },
          { condition: '폰트 굵기: 700 (Bold)' },
        ],
      },
      {
        name: 'transition',
        title: '상태 전이 효과',
        type: 'CSS',
        conditions: [
          { condition: 'transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1)' },
        ],
      },
    ],
    behavior: '이미지가 로드되면 프로필 사진을, 로드 실패 또는 미제공 시 이니셜 Fallback을 자동으로 표시합니다. Status Indicator는 우측 하단에 작은 원형 점(dot)으로 표시되며, 핀텔 Status 컬러 시스템과 연계하여 사용자 접속 상태를 즉각적으로 전달합니다.',
    usage: '관제 대시보드의 담당자 표시, 알림 발신자 식별, 팀 구성원 목록, 채팅 UI의 프로필 표시 등에 사용합니다. 단독 또는 Avatar group과 함께 사용할 수 있습니다.',
    webProps: [
      { name: 'src', type: 'string', defaultValue: 'undefined', desc: '프로필 이미지 URL. 미제공 시 이니셜 Fallback 표시.' },
      { name: 'initials', type: 'string', defaultValue: 'required', desc: '이미지 미존재 시 표시할 이니셜 텍스트 (예: "JD").' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", desc: '아바타 크기. sm=32px, md=40px, lg=48px, xl=56px.' },
      { name: 'shape', type: "'circle' | 'rounded'", defaultValue: "'circle'", desc: '외형 모양. circle=50%, rounded=28% border-radius.' },
      { name: 'status', type: "'online' | 'idle' | 'busy' | 'offline' | 'none'", defaultValue: "'none'", desc: '우하단 상태 인디케이터 표시 여부 및 색상.' },
    ],
    webCode: `// React Avatar 컴포넌트 예제
import React from 'react';

const STATUS_COLORS = {
  online:  '#1ED45A',
  idle:    '#FFA938',
  busy:    '#FF6363',
  offline: '#aaaaaa',
};

const SIZES = { sm: 32, md: 40, lg: 48, xl: 56 };

export function Avatar({ src, initials, size = 'md', shape = 'circle', status = 'none' }) {
  const px = SIZES[size];
  const borderRadius = shape === 'circle' ? '50%' : '28%';
  const dotSize = Math.max(9, Math.round(px * 0.22));

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: px, height: px }}>
      <div style={{
        width: px, height: px,
        borderRadius,
        background: src ? 'transparent' : 'linear-gradient(135deg, #3a4a7a, #5a6a9e)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
        fontSize: px > 48 ? 20 : px > 36 ? 16 : 13,
        fontWeight: 700, color: '#fff',
      }}>
        {src ? <img src={src} alt={initials} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
      </div>
      {status !== 'none' && (
        <div style={{
          position: 'absolute', bottom: 0, right: 0,
          width: dotSize, height: dotSize,
          borderRadius: '50%',
          background: STATUS_COLORS[status],
          border: '2px solid #fff',
        }} />
      )}
    </div>
  );
}`,
    csProperties: [
      { name: 'Avatar.Source', type: 'ImageSource', desc: '프로필 이미지 소스. null 또는 미로드 시 이니셜 표시.' },
      { name: 'Avatar.Initials', type: 'string', desc: '이미지 미존재 시 표시할 이니셜 텍스트.' },
      { name: 'Avatar.Size', type: 'AvatarSize (enum)', desc: 'Small(32) / Medium(40) / Large(48) / XL(56) 열거형.' },
      { name: 'Avatar.Shape', type: 'AvatarShape (enum)', desc: 'Circle / Rounded 열거형으로 외형 제어.' },
      { name: 'Avatar.Status', type: 'UserStatus (enum)', desc: 'Online / Idle / Busy / Offline / None 상태 표시.' },
    ],
  },

  'avatar-group-default': {
    name: 'Avatar group',
    description: '여러 Avatar를 일정 간격으로 중첩(Overlap) 배치하여 팀 또는 참여자 목록을 시각적으로 표현하는 컴포넌트입니다. 표시 한도를 초과하면 +N 배지로 나머지 인원수를 나타냅니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '아바타 그룹(Avatar group)은 한정된 공간 안에서 복수의 사용자를 간결하게 표현합니다. 관제 대시보드의 담당팀 구성, 알림 구독자 목록, 협업 도구의 참여자 표시 등에 활용됩니다. 최대 표시 개수(max)를 지정하면 초과분은 자동으로 +N 버블로 압축됩니다.',
    properties: [
      {
        name: 'max',
        title: '최대 표시 개수 (Max Visible)',
        type: 'number',
        conditions: [
          { condition: '기본값: 4' },
          { condition: '초과 시 +N 배지 자동 표시' },
        ],
      },
      {
        name: 'overlap',
        title: '중첩 간격 (Overlap Gap)',
        type: 'string',
        conditions: [
          { condition: 'Small: -8px (촘촘한 배치)' },
          { condition: 'Medium: -14px (기본)' },
          { condition: 'Large: -20px (넓은 중첩)' },
        ],
      },
      {
        name: 'overflow-badge',
        title: '+N 오버플로 배지',
        type: 'ColorToken',
        conditions: [
          { condition: '배경: #e0e0eb (라이트 테마), #2e2e2e (다크 테마)' },
          { condition: '텍스트: +{초과 인원수}' },
          { condition: '폰트 크기: 13px, 굵기: 700' },
        ],
      },
      {
        name: 'border',
        title: '구분 테두리',
        type: 'string',
        conditions: [
          { condition: '각 아바타: border 2px solid {배경색}' },
          { condition: '중첩 시 겹치는 부분을 자연스럽게 분리' },
        ],
      },
    ],
    behavior: '왼쪽부터 오른쪽으로 쌓이며 z-index가 순차적으로 낮아집니다. 최대 표시 개수를 초과하면 +N 배지가 마지막에 나타납니다. 아바타 위에 호버 시 툴팁으로 이름을 표시하는 것을 권장합니다.',
    usage: '팀원 현황 패널, 이벤트 참여자 미리보기, 채팅방 멤버 표시, 알림 수신자 목록 등에 적용합니다. 최대 5~6개를 초과하는 경우에는 반드시 max 속성으로 제한하여 레이아웃 붕괴를 방지합니다.',
    webProps: [
      { name: 'avatars', type: 'AvatarProps[]', defaultValue: 'required', desc: '표시할 아바타 데이터 배열 (src, initials, status 등).' },
      { name: 'max', type: 'number', defaultValue: '4', desc: '최대 표시 아바타 수. 초과분은 +N 배지로 압축.' },
      { name: 'overlap', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", desc: '아바타 간 중첩 간격. sm=-8px, md=-14px, lg=-20px.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", desc: '그룹 내 모든 아바타의 공통 크기.' },
    ],
    webCode: `// React AvatarGroup 컴포넌트 예제
import React from 'react';
import { Avatar } from './Avatar';

const OVERLAP = { sm: -8, md: -14, lg: -20 };

export function AvatarGroup({ avatars = [], max = 4, overlap = 'md', size = 'md' }) {
  const shown  = avatars.slice(0, max);
  const extra  = avatars.length - shown.length;
  const gap    = OVERLAP[overlap];

  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {shown.map((avatar, i) => (
        <div key={i} style={{ marginLeft: i === 0 ? 0 : gap, zIndex: shown.length - i }}>
          <Avatar {...avatar} size={size} />
        </div>
      ))}
      {extra > 0 && (
        <div style={{
          marginLeft: gap,
          width: { sm:32, md:40, lg:48, xl:56 }[size],
          height: { sm:32, md:40, lg:48, xl:56 }[size],
          borderRadius: '50%',
          background: '#e0e0eb',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, color: '#555',
          border: '2px solid #fff',
          zIndex: 0,
        }}>
          +{extra}
        </div>
      )}
    </div>
  );
}`,
    csProperties: [
      { name: 'AvatarGroup.Avatars', type: 'ObservableCollection<AvatarVM>', desc: '표시할 아바타 뷰모델 컬렉션.' },
      { name: 'AvatarGroup.Max', type: 'int', desc: '최대 표시 아바타 수. 기본값 4.' },
      { name: 'AvatarGroup.Overlap', type: 'AvatarOverlap (enum)', desc: 'Small(-8) / Medium(-14) / Large(-20) 중첩 간격.' },
      { name: 'AvatarGroup.Size', type: 'AvatarSize (enum)', desc: '그룹 내 아바타의 공통 크기 열거형.' },
    ],
  },

  // ─── Search ──────────────────────────────────

  'search-box': {
    name: 'Search.Box',
    description: '검색에 필요한 텍스트를 입력하는 박스입니다.',
    properties: [
      {
        name: '내부 padding',
        title: '내부 padding',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "= size가 small ->내부  8, 4" },
          { condition: "= size가 medium ->내부  8, 12" },
          { condition: "= size가 large ->내부  12, 16" },
        ],
      },
      {
        name: 'background',
        title: '배경 색상',
        type: 'ColorToken',
        conditions: [
          { condition: "기본: #262626" },
          { condition: "focus: #2a2a2a" },
        ],
      },
      {
        name: 'border',
        title: '테두리',
        type: 'string',
        conditions: [
          { condition: "기본: 1px solid #333" },
          { condition: "focus: 1px solid #555" },
        ],
      },
      {
        name: 'font-size',
        title: '글자 크기',
        type: 'number',
        conditions: [
          { condition: "13px" },
        ],
      },
    ],
  },
  'search-button': {
    name: 'Search.Button',
    description: '검색을 실행하는 버튼이에요. Search.Box 옆에 배치됩니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "= size가 small ->내부  6, 12" },
          { condition: "= size가 medium ->내부  8, 16" },
        ],
      },
    ],
  },

  // ─── Button ──────────────────────────────────
  'button-primary': {
    name: 'Button.Primary',
    description: '주요 액션을 실행하고 다양한 상태 변화를 전달하는 기본 버튼입니다. Primary/Secondary 및 Solid/Outline의 조합으로 구성됩니다.',
    overview: '핀텔 디자인 시스템의 핵심 버튼 컴포넌트입니다. 정보 구조와 사용자 조작의 중요도에 맞춰 Primary Solid, Secondary Solid, Primary Outline, Secondary Outline 4가지 종류의 버튼 타입을 제공합니다. 각 타입은 Normal, Hovered, Pressed, Disabled 4가지 시각적 상태(State)가 브랜드 컬러 규격에 따라 정교하게 정의되어 있습니다.',
    properties: [
      {
        name: 'layout',
        title: '기본 규격',
        type: 'string',
        conditions: [
          { condition: "높이: 40px (Display Matrix) / 44px (Playground)" },
          { condition: "모서리 둥글기 (Border-radius): 8px" },
        ],
      },
      {
        name: 'size',
        title: '크기 축 (Size) — 공용 구현 기준',
        type: 'enum',
        conditions: [
          { condition: "xs: 높이 24 · 패딩 0 SP[8] · TYPE.caption1 — 관제 패널의 프리셋·필터 칩" },
          { condition: "sm: 높이 32 · 패딩 0 SP[12] · TYPE.label1 — 관제 화면 기본(패널 하단 액션·툴바 액션)" },
          { condition: "default: 높이 36 · 패딩 0 SP[16] — 폼·모달" },
          { condition: "lg: 높이 40 · 패딩 0 SP[24] — 강조 액션" },
          { condition: "icon / icon-sm / icon-xs: 정사각 36 / 32 / 24 — 각각 default·sm·xs 와 같은 높이라 같은 줄에 섞어도 기준선이 맞습니다" },
          { condition: "⚠ 이 축 밖의 높이(28·30 등)를 호출부에서 적지 마세요 — 그건 치수 조정이 아니라 공용을 비켜 간 것입니다. 필요한 밀도가 없으면 축을 넓히세요" },
        ],
      },
      {
        name: 'variant-quiet',
        title: 'quiet 변형 — 고르는 쌍의 안 고른 쪽',
        type: 'enum',
        conditions: [
          { condition: 'variant="quiet": ghost 모양에 연한 테두리(SEM.line.solidAlternative)를 더한 것(2026-12-01 부터 올림은 ghost 와 다름 — ghost 흰 6% · quiet 불투명 그대로). 둘 중 하나를 고르는 버튼 쌍에서 안 고른 쪽에 씁니다(고른 쪽은 secondary · 상태는 aria-pressed 로도 말함).' },
          { condition: '⚠ 쌍에서 ghost 를 쓰지 마세요 — 테두리가 없어 안 고른 쪽이 사라진 것처럼 보입니다. 호출부에서 borderColor 를 덮지 말고 이 변형을 씁니다(2026-10-08 오너 「선택 안 된 것은 스트로크 연하게」).' },
        ],
      },
      {
        name: 'variant-tonal',
        title: 'tonal 변형 — 테 없는 채움(어두운 덮개 · 사진 위 보조 동작)',
        type: 'enum',
        conditions: [
          { condition: 'variant="tonal": 테 없이 한 단 밝은 채움(SEM.fill.normal · hover SEM.fill.strong). 어두운 덮개 · 사진 · 유리 판 위의 보조 동작(글자 알약 · 아이콘 원) — secondary 의 1px 테가 스트로크로 읽히는 자리(2026-11-16 GIS 3D 시안 「별도 창 열기」 · 오너 확인 전).' },
          { condition: '고르는 쌍의 안 고른 쪽은 여전히 quiet — tonal 을 쌍에 쓰지 마세요.' },
        ],
      },
      {
        name: 'shape',
        title: '모서리 축 (Shape)',
        type: 'enum',
        conditions: [
          { condition: 'default — 전역 .pds-btn 6px' },
          { condition: 'circle — 50% · 정사각 크기(icon · icon-sm · icon-xs)에서만 · 입력 칸 지우기 ×' },
          { condition: 'pill — R.full · 글자 버튼 알약 · iOS 결 조작 줄(NVR UI PTZ 프리셋 이동 · 저장 · 2026-11-10 · 오너 확인 대기) · 모양만 바꾸고 variant · disabled 와 무관 · XAML 미반영' },
        ],
      },
      {
        name: 'labelSize',
        title: '글자 크기 축 (Label size)',
        type: 'enum',
        conditions: [
          { condition: 'default — size 축이 정한 글자(xs · sm 13px / default · lg 14px)' },
          { condition: 'xs — 11px(TYPE.caption2 고정 · Segmented sm 과 같은 글자 · 값 이름은 공용 사이 한 사다리: sm = 12px · xs = 11px). 글자만 줄고 높이 · 좌우 여백은 size 그대로 · variant · disabled 와 무관 · size xs · sm 에서만(default · lg 의 14px 단추에는 쓰지 않음 · icon 크기는 글자가 없어 무효). 같은 판에서 11px 알약 칸(Segmented sm) 바로 아래 · 곁에 서는 단추에만(공군NPU 카메라별 이벤트 「이 카메라 일괄처리」 · 2026-11-26 — 이 경계는 에이전트 해석 · 오너 확인 전) · XAML 은 스타일 없이 FontSize 한 속성' },
        ],
      },
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "가로 패딩: 24px (여백 300)" },
          { condition: "세로 패딩: 10px (여백 250)" },
        ],
      },
      {
        name: 'typography',
        title: '글꼴 사양',
        type: 'string',
        conditions: [
          { condition: "글꼴: Pretendard JP" },
          { condition: "크기: 14px (Body 1)" },
          { condition: "굵기: 600 (SemiBold)" },
        ],
      },
      {
        name: 'colors-primary-solid',
        title: 'Primary Solid (브랜드 솔리드)',
        type: 'ColorToken',
        conditions: [
          { condition: "Normal: 배경 #0066FF (--pintel-color-primary), 글자 #FFFFFF" },
          { condition: "Hovered: 배경 #3385FF (--pintel-color-primary-strong), 글자 #FFFFFF" },
          { condition: "Pressed: 배경 #0052CC (--pintel-color-primary-heavy), 글자 #FFFFFF" },
          { condition: "Disabled: 배경 #F0F0F0, 글자 #B0B0B0" },
        ],
      },
      {
        name: 'colors-secondary-solid',
        title: 'Secondary Solid (뉴트럴 솔리드)',
        type: 'ColorToken',
        conditions: [
          { condition: "Normal: 배경 #F3F4F6, 글자 #1F2937" },
          { condition: "Hovered: 배경 #E5E7EB, 글자 #1F2937" },
          { condition: "Pressed: 배경 #D1D5DB, 글자 #1F2937" },
          { condition: "Disabled: 배경 #F9FAFB, 글자 #D1D5DB" },
        ],
      },
      {
        name: 'colors-primary-outline',
        title: 'Primary Outline (브랜드 아웃라인)',
        type: 'ColorToken',
        conditions: [
          { condition: "Normal: 배경 #FFFFFF, 테두리 #0066FF, 글자 #0066FF" },
          { condition: "Hovered: 배경 #EBF2FF, 테두리 #3385FF, 글자 #3385FF" },
          { condition: "Pressed: 배경 #DCE9FF, 테두리 #0052CC, 글자 #0052CC" },
          { condition: "Disabled: 배경 #FFFFFF, 테두리 #E5E7EB, 글자 #D1D5DB" },
        ],
      },
      {
        name: 'colors-secondary-outline',
        title: 'Secondary Outline (뉴트럴 아웃라인)',
        type: 'ColorToken',
        conditions: [
          { condition: "Normal: 배경 #FFFFFF, 테두리 #E5E7EB, 글자 #1F2937" },
          { condition: "Hovered: 배경 #F9FAFB, 테두리 #D1D5DB, 글자 #1F2937" },
          { condition: "Pressed: 배경 #F3F4F6, 테두리 #9CA3AF, 글자 #1F2937" },
          { condition: "Disabled: 배경 #FFFFFF, 테두리 #E5E7EB, 글자 #D1D5DB" },
        ],
      },
      {
        name: 'transition',
        title: '상태 전이 효과',
        type: 'CSS',
        conditions: [
          { condition: "transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)" },
        ],
      },
    ],
    behavior: '마우스가 버튼 영역에 들어가면 호버(Hovered) 피드백을 통해 컴포넌트가 활성화되었음을 시각적으로 알려주며, 마우스 포인터가 포인팅 형태가 됩니다. 클릭 및 탭 동작 시점(Pressed)에는 명도를 낮춰 즉각적인 상태 반응을 전달합니다. 비활성(Disabled) 상태의 경우 시스템 동작을 보증할 수 없는 조건에서 상호작용 및 포커스가 차단됩니다.',
    usage: 'Primary Solid: 한 화면에서 시각적으로 가장 강력해야 하는 단 하나의 결정적 액션(예: 저장, 등록, 분석 시작)에 활용합니다.\nSecondary Solid: 일반적인 긍정 혹은 주요 동작과 무관한 다수 버튼(예: 새로고침, 목록보기)에 사용합니다.\nPrimary Outline: 메인 솔리드 버튼에 대한 서브 동작(예: 장비 편집, 필터 지정)에 사용하여 시각적 위계를 관리합니다.\nSecondary Outline: 취소, 닫기, 이전 화면 이동 등 정보의 중요도가 가장 낮거나 취소 성격의 액션에 매칭합니다.',
    tokensUsed: ['Primary Solid: #0066FF / hover #3385FF / press #0052CC', '텍스트 #fff', 'TYPE.label1/caption1', 'W.semibold(Primary)/medium', 'SP 패딩 · radius 4~8'],
    whenToUse: '누르면 무언가가 일어나는 모든 자리에 씁니다 — 패널 하단 액션·툴바 아이콘·보기 토글·결과 헤더 액션 전부 포함입니다. "작아서" 또는 "아이콘뿐이라" raw <button> 이나 화면 전용 CSS 클래스로 만들지 마세요. 그 순간 hover·focus-visible·disabled 가 그 자리에서만 사라집니다.',
    combineRule: '선택 상태를 색으로 나타낼 땐 variant 로 표현합니다 — 선택 = default(채움), 비선택 = outline 또는 secondary. 같은 줄에서 선택됨이 두 단계로 겹치면 하위 단계를 heavy 로 눌러 구분합니다(객체 종류의 상위/세부 축). 정사각 아이콘 버튼은 옆에 선 텍스트 버튼과 같은 높이 등급을 고르세요(sm ↔ icon-sm, xs ↔ icon-xs).',
    aliases: ['버튼', '저장', '등록', '적용', '확인', '실행', '분석 시작', '액션 버튼', 'button', 'primary button', 'submit'],
    antiPatterns: [
      '한 화면에 Primary Solid 여러 개 금지 → 결정적 액션 하나만',
      '폐기된 구 파랑 Primary 값 사용 금지 → 확정 #0066FF 세트만',
      '수동 상태 표시(경과 시간·미열람 등)를 버튼처럼 보이게 만들지 말 것(보조 텍스트로)',
      'size 축 밖 높이(28·30) 금지 → 실제로 이벤트 조회 한 패널 안에서 28·30·32 가 섞여 기준선이 흔들렸습니다',
      '화면 전용 CSS 클래스로 버튼 만들지 말 것(.prevax-toolbtn 사례) → 클래스를 남기면 그 자리에서 계속 되살아납니다',
      'style 로 --pds-btn-* 변수를 덮지 말 것 → BUTTON_VARIANT(src/data/button.js)를 고칩니다(예외 0곳 — NVR PTZ 줌의 덮기는 2026-12-01 공용 ghost 올림을 STATE.hoverOverlay 로 고치며 걷음)',
      'style 로 borderRadius 를 덮지 말 것 → shape="circle"(정사각) | "pill"(글자 버튼 알약)',
      'style 로 fontSize 를 덮지 말 것 → labelSize="xs"(11px — 11px 알약 칸 바로 아래 · 곁에 설 때만)',
    ],
    examples: [
      "<button className='ds-btn ds-btn-primary'>저장</button>",
      "// 서브 동작은 Outline, 취소/닫기는 Secondary Outline로 위계 관리",
    ],
    code: `/* CSS Variables */
:root {
  --pintel-color-primary: #0066FF;
  --pintel-color-primary-strong: #3385FF;
  --pintel-color-primary-heavy: #0052CC;
}

/* 1. Primary Solid */
.ds-button.primary-solid {
  background-color: var(--pintel-color-primary);
  color: #FFFFFF;
}
.ds-button.primary-solid:hover {
  background-color: var(--pintel-color-primary-strong);
}
.ds-button.primary-solid:active {
  background-color: var(--pintel-color-primary-heavy);
}
.ds-button.primary-solid:disabled {
  background-color: #F0F0F0;
  color: #B0B0B0;
  cursor: not-allowed;
}

/* 2. Secondary Solid */
.ds-button.secondary-solid {
  background-color: #F3F4F6;
  color: #1F2937;
}
.ds-button.secondary-solid:hover {
  background-color: #E5E7EB;
}
.ds-button.secondary-solid:active {
  background-color: #D1D5DB;
}
.ds-button.secondary-solid:disabled {
  background-color: #F9FAFB;
  color: #D1D5DB;
  cursor: not-allowed;
}

/* 3. Primary Outline */
.ds-button.primary-outline {
  background-color: #FFFFFF;
  border: 1px solid var(--pintel-color-primary);
  color: var(--pintel-color-primary);
}
.ds-button.primary-outline:hover {
  background-color: #EBF2FF;
  border-color: var(--pintel-color-primary-strong);
  color: var(--pintel-color-primary-strong);
}
.ds-button.primary-outline:active {
  background-color: #DCE9FF;
  border-color: var(--pintel-color-primary-heavy);
  color: var(--pintel-color-primary-heavy);
}
.ds-button.primary-outline:disabled {
  background-color: #FFFFFF;
  border-color: #E5E7EB;
  color: #D1D5DB;
  cursor: not-allowed;
}

/* 4. Secondary Outline */
.ds-button.secondary-outline {
  background-color: #FFFFFF;
  border: 1px solid #E5E7EB;
  color: #1F2937;
}
.ds-button.secondary-outline:hover {
  background-color: #F9FAFB;
  border-color: #D1D5DB;
  color: #1F2937;
}
.ds-button.secondary-outline:active {
  background-color: #F3F4F6;
  border-color: #9CA3AF;
  color: #1F2937;
}
.ds-button.secondary-outline:disabled {
  background-color: #FFFFFF;
  border-color: #E5E7EB;
  color: #D1D5DB;
  cursor: not-allowed;
}`
  },
  'button-icon': {
    name: 'Icon button',
    description: '라벨 없이 아이콘만으로 단일 동작을 실행하는 버튼입니다. 좁은 공간이나 도구 모음에서 사용합니다. 별도 컴포넌트가 아니라 공용 Button 의 size 축입니다 — icon(36) / icon-sm(32) / icon-xs(24) 중에서 고릅니다.',
    overview: '아이콘만 남긴 정사각 버튼입니다. ⚠ 이 문서는 컴포넌트가 아니라 **공용 Button 의 축**을 설명합니다 — 구현은 src/ds/Button.jsx 하나이고 IconButton 같은 파일은 없습니다. 얇은 래퍼를 만들면 공용이 갈리고 hover·focus-visible 규칙이 어느 것에 붙는지가 자리마다 달라집니다. 화면 13곳이 이미 이 축을 쓰고 있고, 공용을 안 쓴 raw button 이 8곳 남아 있었습니다(회수 대상).',
    properties: [
      {
        name: 'anatomy', title: '구성 (Anatomy)', type: 'string',
        conditions: [
          { condition: '1. Icon: 동작을 나타내는 단일 아이콘 — Foundation 아이콘 세트(Icon name="...")' },
          { condition: '2. Container: 정사각 클릭 영역 — 공용 Button 의 size 축이 정합니다(36 / 32 / 24)' },
        ],
      },
      {
        name: 'axis', title: '축 (공용 Button 의 prop)', type: 'string',
        conditions: [
          { condition: 'size="icon" — 36px. 툴바·헤더의 주된 아이콘 동작' },
          { condition: 'size="icon-sm" — 32px. 보조 액션·필터 옆' },
          { condition: 'size="icon-xs" — 24px. 표 셀 안·조밀한 자리. 우리 클릭 영역 최소치이기도 합니다' },
          { condition: 'variant — 아이콘 버튼에서는 보통 ghost 또는 outline 입니다(채운 default 는 주된 동작 하나에만)' },
        ],
      },
    ],
    behavior: '클릭 시 연결된 단일 동작을 즉시 실행합니다. 아이콘 의미가 모호할 수 있으면 title 로 툴팁을 함께 줍니다. ⚠ **ariaLabel 이 필수입니다** — 글자가 없어 보조기술이 읽을 것이 아이콘 이름밖에 없습니다. ⚠ 24px 밑으로 내리지 마세요(Seed Inclusive Design 최소). 보이는 글리프가 작아야 하면 글리프만 줄이고 **클릭 영역은 24 를 유지**하세요 — 웹은 .pds-hit24 클래스가 그 일을 합니다(보이는 크기와 레이아웃을 1px 도 바꾸지 않습니다).',
    usage: '툴바, 표 행 액션, 카드 우상단 동작(편집·삭제·더보기) 등 라벨을 둘 공간이 부족한 곳에 사용합니다. 라벨을 둘 수 있으면 아이콘+글자 Button 이 낫습니다 — 아이콘만은 뜻을 아는 사람에게만 읽힙니다.',
    antiPatterns: [
      'ariaLabel 없이 사용 금지(글자가 없어 보조기술이 읽을 것이 없습니다)',
      '의미가 모호한 아이콘 단독 사용 금지 → title 로 툴팁 동반',
      'raw <button> 이나 <span onClick> 으로 그리지 마세요 — hover·focus-visible 이 그 자리에서만 사라지고, span 은 Tab 으로 도달조차 안 됩니다',
      'IconButton.jsx 같은 래퍼를 만들지 마세요 — 공용은 Button 하나입니다',
    ],
    aliases: ['아이콘 버튼', '아이콘만', '툴바 버튼', 'icon button', 'icon only'],
  },
  'category-default': {
    name: 'Category',
    description: '메인 카테고리 탭 아래에서 콘텐츠를 더욱 세분화하여 구분하는 하위 네비게이션 요소입니다. 사용자가 대분류에서 소분류로 자연스럽게 탐색할 수 있도록 돕고, 정보 구조를 명확하게 전달하는 역할을 합니다.',
    overview: '상위 카테고리 탭 하위에서 콘텐츠를 한 단계 더 세분화하는 칩(Chip) 형태의 하위 네비게이션입니다. 선택된 항목은 브랜드 컬러 또는 다크 배경으로 강조(Active)되고 나머지는 비활성(Inactive) 상태로 나열되며, 항목이 가로 영역을 넘어설 경우 우측의 아이콘 버튼을 통해 더보기/펼쳐보기로 확장할 수 있습니다.',
    properties: [
      {
        name: 'layout',
        title: '레이아웃 사양',
        type: 'string',
        conditions: [
          { condition: "칩 내부 여백: 가로 16px (Spacing 16), 세로 8px (Spacing 08)" },
          { condition: "칩 간 간격: 8px (Spacing 08)" },
          { condition: "글자 크기: 14px (Body 1)" },
          { condition: "모서리 둥글기: 8px" },
        ],
      },
      {
        name: 'colors-active',
        title: '활성 칩 (Active Chip)',
        type: 'ColorToken',
        conditions: [
          { condition: "배경 #0066FF (--pintel-color-primary), 글자 #FFFFFF (Bold)" },
          { condition: "대체 스타일: 배경 #18181B, 글자 #FFFFFF (다크 강조형)" },
        ],
      },
      {
        name: 'colors-inactive',
        title: '비활성 칩 (Inactive Chip)',
        type: 'ColorToken',
        conditions: [
          { condition: "배경 #F3F4F6, 글자 #71717A" },
          { condition: "호버 시 배경 #E5E7EB" },
        ],
      },
      {
        name: 'icon-button',
        title: '아이콘 버튼 (Icon Button)',
        type: 'ReactNode',
        conditions: [
          { condition: "카테고리 목록 확장/더보기 트리거 (32x32 ~ 36x36)" },
          { condition: "테두리 없는 투명 배경, 호버 시 배경 #F3F4F6" },
        ],
      },
    ],
    behavior: '항목을 클릭하면 활성(Active) 상태가 해당 칩으로 이동하며, 연결된 콘텐츠 영역이 선택된 하위 카테고리에 맞게 전환됩니다. 한 번에 하나의 항목만 활성화되는 단일 선택(Single-select) 방식이며, 표시 영역을 초과하는 항목은 우측 아이콘 버튼을 통해 펼쳐 볼 수 있습니다.',
    usage: '대시보드 상단의 대분류 탭 아래에서 세부 보기(예: 지점별 / 장비별 / 이벤트별)를 전환하거나, 콘텐츠 페이지에서 하위 분류를 빠르게 이동할 때 사용합니다. 항목 수가 많아 가로 스크롤이 필요한 경우 아이콘 버튼으로 더보기를 제공하세요.',
    code: `<nav className="ds-category">
  <button className="ds-category-chip is-active">Category</button>
  <button className="ds-category-chip">Category</button>
  <button className="ds-category-chip">Category</button>
  <button className="ds-category-more" aria-label="더보기">⋯</button>
</nav>

/* CSS */
.ds-category { display: flex; align-items: center; gap: 8px; }
.ds-category-chip {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  color: #71717a;
  background: #f3f4f6;
  border: none;
  cursor: pointer;
}
.ds-category-chip.is-active {
  background: var(--pintel-color-primary, #0066FF);
  color: #fff;
  font-weight: 700;
}
.ds-category-more {
  width: 36px; height: 36px;
  border-radius: 8px;
  background: transparent;
  border: none;
  cursor: pointer;
}`,
  },
  'button-text': {
    name: 'Text button',
    description: '테두리·배경 없이 글자만으로 동작을 나타내는 버튼입니다. 별도 컴포넌트가 아니라 공용 Button 의 variant 축입니다 — ghost(중립 글자) 또는 link(파란 글자) 중에서 고릅니다.',
    overview: '강조 수준이 가장 낮은 버튼입니다. ⚠ 이 문서는 컴포넌트가 아니라 **공용 Button 의 축**을 설명합니다 — 구현은 src/ds/Button.jsx 하나이고 TextButton 같은 파일은 없습니다. 화면 11곳이 이미 이 축을 쓰고 있고, 글자만 있는 raw button 이 13곳 남아 있었습니다(회수 대상). ⚠ 한때 이 문서에 화면별 사양(EXCEL 내보내기는 #1ED45A 12px bold, 기간 선택은 #cccccd …)이 적혀 있었는데, 그건 **공용이 아니라 그 화면들이 저마다 정한 값**이었습니다. 문서가 그것을 규격처럼 적으면 다음 화면이 또 새 값을 만듭니다.',
    properties: [
      {
        name: 'axis', title: '축 (공용 Button 의 prop)', type: 'string',
        conditions: [
          { condition: 'variant="ghost" — 중립 글자. 되돌리기·더보기처럼 **화면 흐름을 바꾸지 않는** 보조 동작' },
          { condition: 'variant="link" — 파란 글자. 다른 곳으로 **이동**하거나 자세히 보는 동작' },
          { condition: 'size — 다른 버튼과 같은 축(xs 24 · sm 32 · default 36 · lg 40). 글자 크기는 size 가 정합니다(xs·sm 13px · default·lg 14px)' },
        ],
      },
    ],
    behavior: 'hover 에서 배경이 한 단 밝아지고(공용 상태 축의 hover 오버레이) focus-visible 에서 링이 그려집니다 — 둘 다 공용 Button 이 CSS 로 처리하므로 화면이 신경 쓸 것이 없습니다. ⚠ 색으로만 동작을 말하지 마세요: 글자 자체가 무엇을 하는지 말해야 합니다. ⚠ ghost 와 link 를 기분으로 고르지 마세요 — **머무르면 ghost, 떠나면 link** 입니다.',
    usage: '취소·되돌리기·더보기·내보내기처럼 강조가 필요 없는 동작에 사용합니다. 확정 동작(확인·저장)에는 쓰지 마세요 — 공용 ActionArea 가 확정을 default 로 못 박고 있습니다.',
    antiPatterns: [
      'raw <button> 이나 <span onClick> 으로 그리지 마세요 — hover·focus-visible 이 그 자리에서만 사라집니다',
      '화면마다 글자색을 새로 정하지 마세요(전에 이 문서가 그렇게 적혀 있었습니다) — variant 가 색을 정합니다',
      'TextButton.jsx 같은 래퍼를 만들지 마세요 — 공용은 Button 하나입니다',
    ],
    aliases: ['텍스트 버튼', '글자 버튼', '고스트 버튼', '링크 버튼', 'text button', 'ghost button', 'link button'],
  },
  'tree-item': {
    name: 'Tree.Item',
    description: '트리 구조에서 개별 항목을 나타내는 아이템이에요. 좌측 사이드바 지점/카메라 목록에 사용됩니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "기본: 8px 4px (Spacing 08 / Spacing 04)" },
          { condition: "indent-1 (1단계): padding-left 24px (Spacing 24)" },
          { condition: "indent-2 (2단계): padding-left 48px (Spacing 48)" },
        ],
      },
      {
        name: 'hover',
        title: '호버 효과',
        type: 'CSS',
        conditions: [
          { condition: "background-color: #262626" },
          { condition: "color: #fff" },
        ],
      },
      {
        name: 'font-size',
        title: '글자 크기',
        type: 'number',
        conditions: [
          { condition: "13px" },
        ],
      },
    ],
  },
  'tree-accordion': {
    name: 'Tree.Accordion',
    description: '트리 아이템의 하위 목록을 열고 닫히는 래퍼에요. CSS grid 기반 슬라이드 애니메이션을 제공합니다.',
    properties: [
      {
        name: 'animation',
        title: '애니메이션',
        type: 'CSS',
        conditions: [
          { condition: "접힘: grid-template-rows: 0fr" },
          { condition: "열림: grid-template-rows: 1fr" },
          { condition: "transition: 0.35s ease-in-out" },
        ],
      },
      {
        name: 'content-effect',
        title: '콘텐츠 전환 효과',
        type: 'CSS',
        conditions: [
          { condition: "opacity: 0 ->1 (0.3s ease-out)" },
          { condition: "transform: translateY(-6px) ->translateY(0)" },
        ],
      },
    ],
  },

  // ─── Card ──────────────────────────────────
  'card-section': {
    name: 'Card.Section',
    description: '좌측 사이드바의 정보 섹션 영역이에요. 지점정보, 횡단보도 목록 등의 블록을 구성합니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "24px" },
        ],
      },
      {
        name: 'border-bottom',
        title: '하단 구분선',
        type: 'string',
        conditions: [
          { condition: "1px solid #2a2a2a" },
        ],
      },
    ],
  },
  'card-panel': {
    name: 'Card',
    description: '데이터와 필터 컨트롤을 논리적인 영역으로 묶고, 상태 변화에 따라 좌측 컬러 바 지시선 등을 활용하여 정보를 계층적으로 전달하는 기본 컨테이너 카드입니다.',
    overview: '통계 대시보드의 전체 배경 위에 여러 개별 카드 영역을 배치해 정보 구조를 형성합니다. 제목과 엑셀 내보내기 유틸리티를 상단에 배치하는 통계 필터 카드(모서리 둥글기 12px)와, 위험/지체 통계의 이상 징후 등 주의를 끌기 위해 좌측에 4px의 상태 지시선(Border Left #FFA938)을 장착한 요약 알림 배너 카드(모서리 둥글기 4px) 형식을 포함합니다.',
    properties: [
      {
        name: 'layout-stats',
        title: '통계 필터 카드 사양',
        type: 'string',
        conditions: [
          { condition: "배경색: #1a1a1a, 테두리 1px solid #2a2a2a" },
          { condition: "모서리 둥글기 (Border-radius): 12px" },
          { condition: "내부 여백 (Padding): 24px (Spacing 24) 16px (Spacing 16)" },
        ],
      },
      {
        name: 'layout-banner',
        title: '알림 배너 카드 사양',
        type: 'string',
        conditions: [
          { condition: "배경색: #1a1a1a, 테두리 1px solid #2a2a2a" },
          { condition: "좌측 상태 지시선: 4px solid #FFA938 (Cautionary)" },
          { condition: "모서리 둥글기 (Border-radius): 4px" },
          { condition: "내부 여백 (Padding): 16px 16px (Spacing 16)" },
        ],
      },
    ],
    code: `{/* 통계 필터 카드 */}
<section className="ds-card">
  <header className="ds-card-head">
    <h3>위험 통계</h3>
    <button className="ds-card-action">Excel</button>
  </header>
  <div className="ds-card-body">{children}</div>
</section>

{/* 알림 배너 카드 */}
<aside className="ds-card ds-card--banner">
  <p>지체 구간 3건이 감지되었습니다.</p>
</aside>

/* CSS */
.ds-card {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  padding: 24px 16px;        /* Spacing 24 / Spacing 16 */
}
.ds-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ds-card--banner {
  border-left: 4px solid #FFA938;   /* Cautionary */
  border-radius: 4px;
  padding: 16px;             /* Spacing 16 */
}`,
  },

  // ─── Table ──────────────────────────────────
  'table-default': {
    name: 'Table',
    description: '테이블(Table)은 행과 열로 구조화된 데이터를 표시하는 컴포넌트입니다. 헤더, 셀, 선택용 체크박스(Input), 하단 페이지네이션으로 구성되며 장비 목록·이벤트 이력 등 대량 데이터 탐색에 사용됩니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: 'Content 옵션으로 행 선택용 체크박스(Input) 노출 여부를, Pagination 옵션으로 하단 페이지네이션 형태(None · Extended · Compact · Minimize)를 전환할 수 있습니다.',
    designTokens: [
      { name: 'Header Font', value: '13px / 600 / #8a8a8f', role: '헤더(Head) 텍스트' },
      { name: 'Cell Font', value: '14px / #ffffff', role: '본문 셀(Cell) 텍스트' },
      { name: 'Row Divider', value: '1px solid #232325', role: '행 사이 구분선' },
      { name: 'Checkbox', value: '18px / 1.5px #4a4a4e', role: '행 선택 체크박스(Input)' },
      { name: 'Active Page', value: '#3a3a3c / radius 6px', role: '현재 페이지 강조 배경' }
    ],
    properties: [
      {
        name: 'content',
        title: '콘텐츠 형태',
        type: "'Normal' | 'Input'",
        conditions: [
          { condition: "Normal: 헤더 + 셀만 표시" },
          { condition: "Input: 행 좌측에 선택 체크박스 추가" },
        ],
      },
      {
        name: 'pagination',
        title: '페이지네이션',
        type: "'None' | 'Extended' | 'Compact' | 'Minimize'",
        conditions: [
          { condition: "None: 페이지네이션 없음" },
          { condition: "Extended: 모든 페이지 번호 노출" },
          { condition: "Compact: 현재 페이지 주변 + 생략(…) + 마지막" },
          { condition: "Minimize: 현재/전체 페이지만 표시" },
        ],
      },
      {
        name: 'align',
        title: '컬럼 정렬',
        type: "'left'(기본) | 'right' | 'center'",
        conditions: [
          { condition: "기본은 왼쪽 정렬 — 헤더와 셀을 같은 정렬로 맞춘다(헤더만 가운데 두지 않는다)" },
          { condition: "right: 숫자·수량·금액 등 자릿수를 비교하는 값(임계값·개수·용량). tabular-nums와 함께 쓴다" },
          { condition: "center: 폭이 일정한 단일 기호·컨트롤만(체크박스·상태 점·아이콘 버튼)" },
          { condition: "금지 — 폭이 들쭉날쭉한 텍스트·배지 조합을 center로 두면 행마다 시작 x가 달라져 컬럼을 세로로 훑을 수 없다" },
        ],
      },
      {
        name: 'cellLayout',
        title: '셀 내부 배치',
        type: "'값 우선' 규칙",
        conditions: [
          { condition: "한 셀에 값 + 배지/보조 액션이 함께 오면 값을 왼쪽에 고정하고 나머지를 그 뒤에 붙인다" },
          { condition: "값 슬롯은 고정폭으로 잡아 배지의 왼쪽 변까지 정렬한다(값 길이가 달라도 배지 x가 흔들리지 않게)" },
          { condition: "행마다 있고 없고가 갈리는 보조 아이콘(ⓘ·더보기)은 margin-left:auto로 셀 오른쪽 끝에 고정한다" },
        ],
      },
      {
        name: 'stickyHead',
        title: '머리 고정',
        type: 'boolean',
        conditions: [
          { condition: '표 상자가 스스로 세로 스크롤하고 머리 줄은 위에 붙어 남는다(Z.sticky). 높이는 호출부가 style 로 준다(예: flex 1 · minHeight 0) — 긴 목록(NVR 설정 장치 65건)' },
        ],
      },
      {
        name: 'headHeight',
        title: '머리 줄 높이',
        type: 'number(px)',
        conditions: [
          { condition: '기본은 size 의 값(compact 28). rowHeight 와 같은 덮어쓰기 축 — 꺼진 우물 안처럼 머리 위에 그늘이 덮이는 자리에서 CH.default(36)' },
        ],
      },
      {
        name: 'variant',
        title: '면 무게',
        type: "'default' | 'sunken'",
        conditions: [
          { condition: 'default: 바탕 panel · 머리도 같은 색' },
          { condition: 'sunken: 꺼진 우물 안의 표 — 본문 가장 깊은 면(normalAlternative) · 머리 한 단 위 면(elevatedNormal)으로 열 이름이 본문과 갈림(NVR 설정 2026-11-04)' },
        ],
      },
    ],
    antiPatterns: ['열이 많은 표에 글자 열 폭을 고정 px 로 주지 말 것 → columns[].flex 비율 · 고정 width 는 체크 · 아이콘처럼 내용 폭이 정해진 열만(Library 미리보기는 ≈1440 이라 고정 px 합을 남는 한 열이 떠안음 — 2026-11-05 NVR 설정). flex 열은 바닥이 없어 창이 더 좁아지면 비율대로 같이 눌림', '머리 고정 표에 style.background 로 바탕을 덮지 말 것 → variant="sunken"(덮으면 sticky 머리만 옛 색으로 남음)', '바탕 색을 prop 으로 직접 받는 축을 만들지 말 것 — 화면마다 색을 고르게 됨(2026-11-04 surface · headSurface 를 variant 로 접음)'],
    usage: '컬럼 정렬은 데이터 성격으로 정한다 — 텍스트·배지는 왼쪽, 숫자는 오른쪽, 폭이 일정한 기호만 가운데. 정렬은 헤더와 셀에 같이 적용해야 하며, 한 셀에 값과 배지가 섞일 때는 값을 왼쪽에 고정하고 보조 아이콘만 오른쪽 끝으로 보낸다(값 x가 행마다 흔들리면 컬럼 비교가 불가능해진다).',
    whenToUse: '행과 열로 구조화된 데이터를 훑고 비교해야 할 때(장비 목록·이벤트 이력·사용자별 설정). 항목별 상태를 카드로 보여주는 용도라면 List card를 쓴다.',
  },
  'table-row': {
    name: 'Table.Row',
    description: '테이블의 행 컨테이너에요. 장비 목록 등의 아이템을 표시합니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "10px" },
        ],
      },
      {
        name: 'background',
        title: '배경 색상',
        type: 'ColorToken',
        conditions: [
          { condition: "짝수행: #262626" },
          { condition: "홀수행: transparent" },
        ],
      },
      {
        name: 'border-radius',
        title: '모서리',
        type: 'number',
        conditions: [
          { condition: "4px" },
        ],
      },
    ],
  },
  'table-col': {
    name: 'Table.Col',
    description: '테이블의 열이에요. flex: 1로 균등 분배됩니다.',
    properties: [
      {
        name: 'flex',
        title: '크기 비율',
        type: 'number',
        conditions: [
          { condition: "flex: 1 (균등 분배)" },
        ],
      },
    ],
  },

  // ─── Popup ──────────────────────────────────
  'popup-container': {
    name: 'Popup.Container',
    description: '지도 마커 클릭 시 나타나는 팝업 컨테이너에요. 다크 테마에 맞는 커스텀 스타일을 사용합니다.',
    properties: [
      {
        name: 'background',
        title: '배경 색상',
        type: 'ColorToken',
        conditions: [
          { condition: "#262626" },
        ],
      },
      {
        name: 'border',
        title: '테두리',
        type: 'string',
        conditions: [
          { condition: "1px solid #3a3a3a" },
          { condition: "border-radius: 8px" },
        ],
      },
      {
        name: 'shadow',
        title: '그림자',
        type: 'CSS',
        conditions: [
          { condition: "0 8px 24px rgba(0,0,0,0.7)" },
        ],
      },
      {
        name: 'width',
        title: '콘텐츠 너비',
        type: 'number',
        conditions: [
          { condition: "220px" },
        ],
      },
    ],
  },
  'popup-header': {
    name: 'Popup.Header',
    description: '팝업 상단 영역이에요. 제목, 부제목, 닫기 버튼을 포함합니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "12px" },
        ],
      },
      {
        name: 'title',
        title: '제목 구성',
        type: 'CSS',
        conditions: [
          { condition: "font-size: 13px, font-weight: 700, color: #fff" },
        ],
      },
      {
        name: 'subtitle',
        title: '부제목 구성',
        type: 'CSS',
        conditions: [
          { condition: "font-size: 10px, color: #aaa" },
        ],
      },
    ],
  },
  'popup-tab': {
    name: 'Popup.Tab',
    description: '팝업 탭 전환 버튼이에요.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "4px 10px" },
        ],
      },
      {
        name: 'active style',
        title: '활성 상태 스타일',
        type: 'CSS',
        conditions: [
          { condition: "background: #4a5461" },
          { condition: "color: #fff" },
          { condition: "font-weight: 500" },
        ],
      },
    ],
  },
  'popup-list-item': {
    name: 'Popup.ListItem',
    description: '팝업 내 장비 목록의 개별 아이템이에요. 아이콘 + 텍스트 레이아웃을 제공합니다.',
    properties: [
      {
        name: 'icon-wrapper',
        title: '아이콘 래퍼',
        type: 'CSS',
        conditions: [
          { condition: "width: 32px, height: 32px" },
          { condition: "border-radius: 16px (원형)" },
          { condition: "background: #1e2b45, border: 1px solid #3b82f6" },
        ],
      },
      {
        name: 'status-dot',
        title: '상태 표시 점',
        type: 'CSS',
        conditions: [
          { condition: "width: 6px, height: 6px" },
          { condition: "background: #10b981 (초록->= 색상)" },
          { condition: "position: 좌상단 (-2px, -2px)" },
        ],
      },
    ],
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'form-field': {
    name: 'Form.Field',
    description: '필드명(레이블) + 입력 영역 컨테이너예요.',
    properties: [
      {
        name: 'layout',
        title: '레이아웃',
        type: 'CSS',
        conditions: [
          { condition: "display: flex, flex-direction: column" },
          { condition: "gap: 8px (Spacing 08)" },
        ],
      },
      {
        name: 'label',
        title: '라벨 스타일',
        type: 'CSS',
        conditions: [
          { condition: "font-size: 12px, color: #888" },
        ],
      },
    ],
    code: `<div className="ds-field">
  <label className="ds-field-label">지점명</label>
  <input className="ds-input" value={v} onChange={e => setV(e.target.value)} />
</div>

/* CSS */
.ds-field {
  display: flex;
  flex-direction: column;
  gap: 8px;                  /* Spacing 08 */
}
.ds-field-label {
  font-size: 12px;
  color: #888;
}`,
  },
  'form-input': {
    name: 'Form.Input',
    description: '입력 필드 플레이스홀더 영역이에요. 편집 모드에서 깜빡이는 애니메이션을 지원합니다.',
    properties: [
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "pill (완전 둥근 형태) — shadcn rounded-full" },
        ],
      },
      {
        name: 'background',
        title: '배경 색상',
        type: 'ColorToken',
        conditions: [
          { condition: "기본: #222" },
          { condition: "blinking: #222 ->#2a2a2a (0.6s infinite)" },
        ],
      },
      {
        name: 'border',
        title: '테두리',
        type: 'string',
        conditions: [
          { condition: "기본: 1px solid #333" },
          { condition: "blinking: #333 ->#888 (box-shadow 포함)" },
        ],
      },
      {
        name: 'animation',
        title: '깜빡임 애니메이션',
        type: 'CSS',
        conditions: [
          { condition: "blinkFocus 0.6s infinite" },
          { condition: "border-color 전환 + box-shadow glow 효과" },
        ],
      },
    ],
  },
  'form-grid': {
    name: 'Form.Grid',
    description: '필드를 2열 그리드로 배치하는 레이아웃이에요',
    properties: [
      {
        name: 'layout',
        title: '그리드 구성',
        type: 'CSS',
        conditions: [
          { condition: "display: grid" },
          { condition: "grid-template-columns: 1fr 1fr" },
          { condition: "gap: 12px (Spacing 12)" },
        ],
      },
    ],
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'icon-camera': {
    name: 'Icon.Camera',
    description: '카메라 장비를 나타내는 아이콘이에요. 지점 마커와 팝업 등에 사용됩니다.',
    properties: [
      {
        name: 'size',
        title: '크기',
        type: 'number',
        conditions: [
          { condition: "지점 마커: 40px × 40px" },
          { condition: "팝업 내부 22px × 22px (SVG)" },
        ],
      },
      {
        name: 'color',
        title: '색상',
        type: 'ColorToken',
        conditions: [
          { condition: "stroke: currentColor (#93c5fd)" },
          { condition: "fill: none" },
        ],
      },
    ],
  },
  'icon-status': {
    name: 'Icon.Status',
    description: '장비의 연결 상태를 나타내는 원형 인디케이터예요.',
    properties: [
      {
        name: 'size',
        title: '크기',
        type: 'number',
        conditions: [
          { condition: "width: 6px, height: 6px" },
        ],
      },
      {
        name: 'color',
        title: '상태색상',
        type: 'ColorToken',
        conditions: [
          { condition: "색상: #10b981 (초록)" },
          { condition: "연결 끊김: #dc3545 (빨강)" },
        ],
      },
    ],
  },
  'icon-checkbox': {
    name: 'Icon.Checkbox',
    description: '트리 목록에서 선택 상태를 나타내는 체크박스 아이콘이에요.',
    properties: [
      {
        name: 'size',
        title: '크기',
        type: 'number',
        conditions: [
          { condition: "14px × 14px" },
        ],
      },
      {
        name: 'states',
        title: '상태 이미지',
        type: 'image',
        conditions: [
          { condition: "체크 시 Frame 2117905829.png" },
          { condition: "미체크 시 Frame 2117905825.png" },
        ],
      },
    ],
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'iconography': {
    name: 'Iconography',
    description: '아이콘은 개념 또는 픽토그램으로 표현된 시각적 기호입니다. 한눈에 메시지를 전달할 수 있고, 상호작용이 가능한 중요한 정보에 주의를 끄는 역할을 합니다.',
    customLayout: 'iconography',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'how-to-make', label: 'How to make' },
      { id: 'usage', label: 'Usage' },
    ],
    terms: [
      {
        title: 'Grid',
        description: '아이콘을 그릴 도화지입니다.\n크기: 24 x 24px',
      },
      {
        title: 'Angle',
        description: '기울어짐이나 상태를 나타내기 위해 각도를 준수해야 합니다.\nAngle: 45° 기반 (15° 단위로 조정하여 사용)',
      },
      {
        title: 'Trim area',
        description: '시각적 균형을 위해 비워두어야 하는 영역으로 아이콘이 침범하지 않도록 합니다.\n여백: 상하좌우 2px (Spacing 02)',
      },
      {
        title: 'Safe area',
        description: '시각적 균형을 위한 안전 영역으로 아이콘이 이 영역 안에서 위치하도록 합니다.\n영역: 20x20px',
      },
    ],
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'chip-closeable': {
    name: 'Chip.Closeable',
    description: '상단 필터 조건 등에 사용되는 닫기 가능한 칩 컴포넌트예요. (예: "이벤트 종류", "전체 초기화")',
    overview: '사용자가 지정한 필터 조건이나 현재 열려있는 뷰를 나타내는 시각적 인디케이터입니다. 닫기(X) 아이콘을 포함하여 사용자가 직접 해당 조건을 제거하거나 창을 닫을 수 있도록 지원합니다.',
    behavior: '마우스 오버 시 배경색이 살짝 밝아지며(Hover), 닫기 아이콘을 클릭하면 해당 칩이 목록에서 사라짐과 동시에 관련된 필터나 뷰가 해제됩니다.',
    usage: '정보 패널 상단에서 다중 관리 창을 띄운 상태를 보여주거나 사용자가 선택한 여러 필터 조건들을 나열할 때 사용합니다.',
    properties: [
      {
        name: 'background',
        title: '배경 색상',
        type: 'ColorToken',
        conditions: [
          { condition: '기본: #262626' },
          { condition: 'Hover: #333333' }
        ]
      },
      {
        name: 'icon',
        title: '크기 아이콘',
        type: 'Icon',
        conditions: [
          { condition: '측 ->아이콘(크기 12px)' }
        ]
      }
    ]
  },

  'breadcrumb-default': {
    name: 'Breadcrumb',
    description: '지금 보고 있는 것이 어디에 속하는지를 상위 경로와 함께 보여 주는 내비게이션입니다.',
    overview: '관제 설정 창은 대부분 목록 ⊃ 상세 ⊃ 하위 설정 구조라, 화면마다 "↳" 화살표나 들여쓰기로 위계를 각자 그려 왔습니다. 화살표는 한 단계만 말할 수 있어 3단계가 되면 어디서 왔는지가 사라집니다. Breadcrumb 은 경로 전체를 한 줄로 보여 주고 마지막 항목이 현재 위치입니다. 규격은 shadcn/ui Breadcrumb 을 따르고 색·타이포만 우리 토큰을 씁니다.',
    behavior: '마지막 항목이 현재 위치이며 aria-current="page" 가 붙고 본문 색·Semibold 로 강조됩니다. 중간 항목은 보조 색이고, onClick 을 준 항목만 누를 수 있으며 그때만 hover·focus 링이 붙습니다(정적 경로에 포인터를 달면 눌러도 아무 일이 없는 거짓 신호가 됩니다). 구분자는 chevron-right SVG 에 aria-hidden 을 달아 스크린리더가 읽지 않게 합니다 — ">" 나 "/" 문자로 찍으면 읽어 버립니다.',
    usage: '설정 창의 하위 패널 제목(화면 목록 › 기본화면 › 화면 구성 › 스케줄), 상세 화면의 상단 경로에 사용합니다. 창 안 밀집 배치에는 size="sm"(11px), 카드 제목 자리에는 size="lg"(14px, shadcn text-sm)를 씁니다. 경로가 한 화면에 둘 이상이면 ariaLabel 로 서로 구별하세요.',
    antiPatterns: ['정적 경로에 hover·pointer 를 달지 말 것 → onClick 을 준 항목에만 붙습니다', '구분자를 ">" · "/" 문자로 찍지 말 것 → 스크린리더가 읽습니다', '한 단계짜리 위계에 쓰지 말 것 → 그 자리는 제목만으로 충분합니다'],
    properties: [
      {
        name: 'items',
        title: '경로 항목',
        type: 'Array<{ label, onClick?, current? }>',
        conditions: [
          { condition: '마지막 항목이 기본으로 현재 위치(aria-current="page")' },
          { condition: '현재 위치: Label.Normal · Semibold(600)' },
          { condition: '중간 항목: Label.Assistive · Regular(400)' },
          { condition: 'onClick 을 준 항목만 누를 수 있고 그때만 hover·focus 링' }
        ]
      },
      {
        name: 'size',
        title: '크기',
        type: "'sm' | 'default' | 'lg'",
        conditions: [
          { condition: 'sm: Caption 2 (11px) — 창 안 밀집 배치' },
          { condition: 'default: Caption 1 (12px)' },
          { condition: 'lg: Label 1 (14px) — shadcn text-sm, 카드 제목 자리' }
        ]
      },
      {
        name: 'ariaLabel',
        title: '경로 이름',
        type: 'string',
        conditions: [
          { condition: 'nav 요소의 aria-label (기본 "경로")' },
          { condition: '한 화면에 경로가 둘 이상이면 서로 구별되게 지정' }
        ]
      }
    ]
  },

  'section-header-default': {
    name: 'Section header',
    description: '섹션·패널·카드의 상단을 구성하는 헤더입니다. 제목 + 제목 옆 보조 정보(상태·개수 Chip) + 우측 트레일링(액션·메타) 슬롯으로 이루어집니다.',
    overview: '관제 대시보드의 위젯·패널마다 반복되는 가장 사용 빈도가 높은 헤더 패턴입니다. 좌측 Heading으로 영역을 식별하고, 그 옆 Heading content 슬롯에 상태·개수 등 보조 정보(주로 Chip)를 두며, 우측 Trailing content 슬롯에는 "더보기" 링크·새로고침 아이콘·갱신 시각 같은 액션/메타를 배치합니다. 세 슬롯 모두 선택적이며, 트레일링은 항상 우측 끝으로 정렬됩니다.',
    behavior: 'Heading content와 Trailing content는 선택 슬롯으로, 없으면 영역을 차지하지 않습니다(트레일링은 marginLeft:auto 로 항상 우측 끝 정렬). Trailing이 링크·아이콘 버튼 등 인터랙티브 요소이면 Hover/Active 피드백은 해당 컴포넌트(Text button·Icon button)의 규칙을 따릅니다. 헤더 자체는 상태를 갖지 않는 레이아웃 컨테이너입니다.',
    usage: '카드/패널 타이틀("알림" + 개수 Chip + "모두 보기"), 위젯 헤더("이벤트" + LIVE 상태 + 새로고침), 테이블 섹션 제목("접속 기기" + 정상 + 내보내기) 등에 사용합니다. Trailing은 단순 장식 텍스트보다 더보기·필터·갱신 시각 같은 실사용 액션/메타로 채우는 것을 권장합니다. Heading content의 Chip은 자유 텍스트보다 상태·개수·카테고리로 용도를 한정해 Library 화면 간 일관성을 유지하세요.',
    properties: [
      {
        name: 'heading',
        title: '제목 (Heading)',
        type: 'ReactNode',
        conditions: [
          { condition: '타이포: Typography.Style Heading 2 (20px / 27px)' },
          { condition: '굵기: Bold(700)' },
          { condition: '색상: Label.Strong (#ffffff, 다크 표면 위 최상위 텍스트)' }
        ]
      },
      {
        name: 'headingContent',
        title: '헤딩 콘텐츠 (Heading content)',
        type: 'ReactNode',
        conditions: [
          { condition: '제목 우측에 배치되는 보조 정보 슬롯 (선택)' },
          { condition: '주 사용처: 상태·개수·카테고리 Chip' },
          { condition: '제목과의 간격: SP[8] (8px)' }
        ]
      },
      {
        name: 'trailing',
        title: '트레일링 콘텐츠 (Trailing content)',
        type: 'ReactNode',
        conditions: [
          { condition: '우측 끝 정렬(marginLeft: auto)되는 액션·메타 슬롯 (선택)' },
          { condition: '주 사용처: 더보기·필터(Text button) · 새로고침(Icon button) · 갱신 시각(메타 텍스트)' },
          { condition: '메타 텍스트 타이포: Body 2 (15px / 20px), Medium, 보조 텍스트 색' }
        ]
      }
    ]
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'control-checkbox': {
    name: 'Checkbox',
    description: '여러 항목 중 다수를 동시에 선택하거나, 단일 항목의 동의 여부를 표시하는 다중 선택 컨트롤입니다.',
    overview: '체크박스는 독립적인 다중 선택(Multi-select)에 사용됩니다. Library 화면(이벤트 조회·권한 설정 등)은 디자인 시스템 아이콘 check_on/check_off를 그대로 써서 선택(Checked)·미선택(Unchecked)을 표현합니다. 표·그리드의 일괄 선택 헤더와 셀에도 동일 아이콘을 사용하며, 부모(전체 선택)–자식 토글 구조를 지원합니다.',
    properties: [
      {
        name: 'look',
        title: '재질 (Look)',
        type: 'enum',
        conditions: [
          { condition: 'default — 네모 글리프(Foundation check_on · check_off · check_mixed)' },
          { condition: 'glass — iOS 목록 선택 원(빈 원 · 고르면 파란 원 + 흰 체크 · 부분은 흰 막대) · 유리 판 위(Popover look glass) · 2026-11-18 · 오너 확인 대기' },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Unchecked: 아이콘 check_off" },
          { condition: "Checked: 아이콘 check_on (브랜드 컬러 #0066FF 채움 + 흰색 체크)" },
          { condition: "Hovered: 글리프 둘레 4px 빛 고리(흰 6%) + 빈 상자 테가 밝고 굵어짐(SEM.line.normalNormal → label.alternative 불투명 · 두께 1.2 → 1.6 · 2026-11-09 2차) — 파랑이 아니라 밝기(.pds-check:hover)" },
          { condition: "Disabled: 투명도 40%, 클릭 차단" },
          { condition: "Indeterminate(일부 선택): 전용 아이콘 미제공 — 필요 시 매트릭스 사각 변형에서 커스텀 처리" },
        ],
      },
      {
        name: 'variant',
        title: '구현 변형 (Variant)',
        type: 'enum',
        conditions: [
          { condition: "표준: Icon check_on/check_off (라벨과 함께면 18px, 단독이면 16px)" },
          { condition: "매트릭스 사각형: 16px 사각 + 1.5px 테두리(미선택 #4a4a52) → 선택 시 #0066FF 채움 + 흰 체크 (권한 설정 매트릭스 PCell)" },
        ],
      },
      {
        name: 'size',
        title: '크기 (Size)',
        type: 'string',
        conditions: [
          { condition: "라벨 동반 18px / 단독 16px" },
          { condition: "라벨과의 간격 8px (Spacing 08), 글자 14px, 색 미선택 #9a9aa2 · 선택 #e8e8ec" },
        ],
      },
    ],
    behavior: '체크 영역 또는 라벨을 클릭하면 선택 상태가 토글됩니다. "전체 선택"은 하위 항목을 일괄 토글하고, 하위가 모두 선택되면 부모도 선택(check_on)으로 반영됩니다. (아이콘 방식은 일부 선택 상태를 별도 표현하지 않으므로, 일부 선택 시 부모는 미선택으로 둡니다.)',
    usage: '관제 항목 다중 필터(이벤트 종류), 권한 매트릭스, 약관 동의, 옵션 설정 등 두 개 이상을 동시에 선택하는 영역에 사용합니다. 상호 배타적인 단일 택일에는 Radio를 사용하세요.',
    tokensUsed: ['T.primary #0066FF (선택 채움)', '색 선택 #e8e8ec · 미선택 #9a9aa2', 'SP[8] (아이콘-라벨 간격)', 'TYPE.label1/caption1 (라벨)', 'Icon check_on / check_off'],
    aliases: ['체크박스', '체크 목록', '다중 선택', '여러 개 선택', '복수 선택', '옵션 선택', '약관 동의', '전체 선택', 'checkbox', 'multi select'],
    antiPatterns: ['상호 배타적 단일 선택에 사용 금지 → Radio 사용', '즉시 적용되는 On/Off 설정에 사용 금지 → Switch 사용', '사각형·색을 하드코딩해 새 체크박스를 임의 제작하지 말 것 → 공용 아이콘 또는 매트릭스 사각 변형(16px/1.5px #4a4a52 → 선택 시 #0066FF) 사용'],
    examples: [
      "<Checkbox checked={on} onChange={setOn}>이벤트 알림</Checkbox>",
      "// 매트릭스 셀(권한 설정): 16px 사각 + 1.5px 테두리, 선택 시 #0066FF 채움 + 흰 체크",
    ],
  },
  'control-radio': {
    name: 'Radio',
    description: '서로 배타적인 여러 선택지 중 하나만 선택하는 단일 선택(Single-select) 컨트롤입니다.',
    overview: '라디오 버튼은 같은 그룹(name) 내에서 단 하나만 선택되도록 보장합니다. 외곽 원(Control)과 라벨(Label)로 구성되며, 선택 시 외곽 원 전체가 브랜드 컬러(#0066FF)로 채워지고 가운데 흰 점이 표시되며, 다른 항목을 선택하면 이전 선택은 자동으로 해제됩니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Control: 외곽 원 + 내부 점 — 선택 상태를 나타내는 선택 컨트롤" },
          { condition: "2. Label: 옵션을 설명하는 텍스트 라벨 (라벨 클릭으로도 선택)" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Unchecked: 외곽 원 2px SEM.line.normalNormal(#70737c52) 테두리, 내부 비움(투명) — Checkbox check_off 와 같은 선색" },
          { condition: "Checked: 외곽 원 전체 #0066FF 채움 + 가운데 흰색 점" },
          { condition: "Hovered: 컨트롤 뒤 연한 원형 상태 레이어 (.pds-radio:hover — 원을 키우지 않고 바깥 그림자로)" },
          { condition: "Pressed: 컨트롤 뒤 진한 원형 상태 레이어 (.pds-radio:active)" },
          { condition: "Focus-visible: 3px 포커스 링 — 키보드로 도달했을 때만(.pds-radio:focus-visible)" },
          { condition: "Disabled: 투명도 40%, 클릭 차단(pointer-events:none)" },
        ],
      },
      {
        name: 'size',
        title: '크기 (Size)',
        type: 'enum',
        conditions: [
          { condition: "sm: 외곽 원 16x16px, 내부 점 6x6px, 라벨 13px(TYPE.label2), 간격 6px — 관제 패널 기본" },
          { condition: "default: 외곽 원 20x20px, 내부 점 8x8px, 라벨 14px(TYPE.label1), 간격 SP[8] — 폼·모달" },
        ],
      },
    ],
    whenToUse: '한 축에서 **하나만** 고르는 자리에 씁니다(집계 단위, 정렬 기준, 대리 수신자 지정). 고른 값이 즉시 반영되고 되돌릴 수 있어야 합니다. 되돌릴 수 없는 확정 동작은 라디오가 아니라 Button 입니다.',
    combineRule: '같은 폼에서 Checkbox 와 나란히 설 때 **미선택 선색을 맞춥니다**(둘 다 SEM.line.normalNormal). 옵션이 6개를 넘거나 라벨이 길어 줄바꿈되면 Select 로 바꾸세요 — 라디오는 모든 선택지를 동시에 보여 주는 것이 값어치라, 접히거나 스크롤되면 그 값어치가 사라집니다.',
    behavior: '한 그룹에서 하나만 선택되며, 새 항목 선택 시 기존 선택이 해제됩니다. 라벨 클릭으로도 선택할 수 있습니다.',
    usage: '단위/지표 택일, 정렬 기준, 설정값 단일 선택 등 상호 배타적인 옵션 중 하나를 고를 때 사용합니다. 다중 선택에는 Checkbox를 사용하세요.',
    tokensUsed: ['T.primary #0066FF (선택 외곽 원 전체 채움)', '내부 점 N.neutral99', '미선택 테두리 2px SEM.line.normalNormal', '라벨 TYPE.label2(sm) / TYPE.label1(default)', '간격 6px(sm) / SP[8](default)'],
    aliases: ['라디오', '라디오 버튼', '단일 선택', '택일', '하나만 선택', '집계 단위 선택', '정렬 기준 선택', 'radio', 'single select'],
    antiPatterns: [
      '다중 선택에 사용 금지 → Checkbox 사용',
      '선택 시 테두리만 두고 작은 점을 넣지 말 것 → 외곽 원 전체 #0066FF 채움 + 흰 점(공용)',
      '원과 점을 화면에서 직접 그리지 말 것 → 실제로 자리 비움 모달 1.5px vs 통계 보고서 2px 로 갈렸습니다. src/ds/Radio.jsx 를 import 하세요',
      '옵션이 6개를 넘거나 접혀야 하면 Select 사용 고려',
    ],
    examples: [
      "<Radio name='unit' size='sm' checked={unit === '일별'} onChange={() => setUnit('일별')}>일별</Radio>",
      "// 라벨을 호출부에서 배치할 땐 children 을 생략하고 ariaLabel 을 주세요",
    ],
  },
  'control-switch': {
    name: 'Switch',
    description: '켜짐/꺼짐(On/Off) 두 상태를 즉시 전환하는 토글 컨트롤입니다.',
    overview: '스위치는 설정의 활성/비활성을 즉각 반영하는 토글입니다. 좌우로 움직이는 손잡이(Thumb)와 이를 담는 트랙(Container)으로 구성되며, On 상태에서는 트랙이 브랜드 컬러(#0066FF)로 채워지고 손잡이가 우측으로 이동합니다. 별도의 저장 동작 없이 즉시 적용되는 설정에 적합합니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Thumb: 좌우로 이동하는 원형 손잡이 — 18px 흰색 + 그림자" },
          { condition: "2. Container: On/Off를 담는 트랙(pill) — Off #3a3a3a / On #0066FF, 40x22px, 둥글기 11px" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Off: 트랙 #3a3a3a, 손잡이 좌측" },
          { condition: "On: 트랙 #0066FF, 손잡이 우측" },
          { condition: "Hover: 트랙 색 한 단계 강조 (On → #3385FF / Off → 밝은 그레이)" },
          { condition: "Disabled: 투명도 40%, 클릭 차단 (On/Off 모두)" },
        ],
      },
      {
        name: 'size',
        title: '크기 (Size)',
        type: 'enum',
        conditions: [
          { condition: "default(기본): 트랙 40x22px, 손잡이 18px 원형 — 설정 화면" },
          { condition: "sm: 트랙 30x18px, 손잡이 14px 원형 — 관제 툴바(밀도가 높은 띠)" },
          { condition: "클릭 영역: 라벨이 있든 없든 높이 24px 이상(.pds-hit24 — 보이는 크기와 배치는 그대로, 2026-10-01)" },
          { condition: "전환 애니메이션 150ms ease" },
          { condition: "⚠ 36x20 은 축이 아닙니다 — shadcn 규격 비교 화면(library-live-web)이 대조군으로 쓰는 값입니다" },
        ],
      },
      {
        name: 'look',
        title: '모양 (Look)',
        type: 'enum',
        conditions: [
          { condition: "default(기본): 원 손잡이 — 위 크기 그대로" },
          { condition: "glass: iOS 26 결 — 트랙 높이는 같고 폭만 넓음(default 50x22 · sm 40x18) · 알약 손잡이(28x18 · 22x14) · 누르는 동안만 손잡이가 1.45배 유리 렌즈(흰 14% 비침 + 흰 75% 테 · 트랙 위아래로 조금 넘침) → 놓으면 미끄러지며(300ms 등장 강조 곡선) 흰 알약으로. 켬 색은 그대로 파랑. 2026-11-10 NVR UI PTZ 프리셋 줄 · 오너 확인 대기 · XAML 미반영" },
          { condition: "모션 저감이면 렌즈가 부풀지 않고, 투명도 줄이기면 비치지 않습니다(흰 알약 + 테)" },
        ],
      },
    ],
    behavior: '클릭하면 상태가 즉시 토글되고 변경이 곧바로 시스템에 반영됩니다. 손잡이는 부드러운 슬라이드 애니메이션으로 이동합니다(look glass 는 누르는 동안 유리 렌즈로 부풀었다가 놓으면 미끄러지며 돌아옵니다). 키보드는 Tab 으로 도달하고 Space·Enter 로 전환합니다.',
    usage: '오버레이 표시 여부, 알림 수신, 자동 새로고침 등 즉시 적용되는 On/Off 설정에 사용합니다. 새 화면에서는 look="glass"(iOS 26 결)가 기본입니다(오너 2026-11-11 「디자인시스템에서 저장하고있어줘」 — 공용 기본값 look default 는 기존 화면 8곳 때문에 아직 그대로 · 오너 확인 대기). 제출이 필요한 폼 항목에는 Checkbox 가 기본입니다 — 다만 기획 요건이 2상태 토글을 못박은 자리(메뉴 설정의 「사용」 열)에는 저장 버튼이 있어도 Switch 를 씁니다.',
    antiPatterns: [
      '이름(라벨·ariaLabel)에 꺼진 쪽 말(「멈춤」·「숨김」·「끄기」)을 쓰지 말 것 → 켜짐이 그 동작이 되는 뒤집힌 스위치가 됩니다. 이름은 켜진 상태(「실시간 갱신」·「자동 전환」·「사용」)이고, 내부 상태가 반대면 호출부에서 checked={!paused} 처럼 뒤집으세요(선별관제 2026-10-01 · 메뉴 설정).',
      '눌러서 할 일을 이름으로 말해야 하면(「멈춤」↔「재개」) 스위치가 아니라 이름이 바뀌는 버튼을 쓸 것 → 공용 PlayButton 의 「일시정지/재생」 관례.',
      '화면에서 손잡이 · 트랙을 다시 그려 iOS 결을 흉내 내지 말 것 → look="glass"(렌즈 애니메이션은 index.css .pds-switch-lens 가 맡음 — 인라인 background 를 덮으면 렌즈가 안 됩니다)',
    ],
    code: `<Switch checked={on} onChange={setOn}>알림 수신</Switch>
<Switch checked={on} size="sm" onChange={setOn} ariaLabel="자동 전환" />
<Switch look="glass" checked={on} onChange={setOn} ariaLabel="AUX IR" />`,
  },
  'control-slider': {
    name: 'Slider',
    description: '트랙 위 손잡이를 드래그해 수치나 구간(범위)을 조절하는 컨트롤입니다. 손잡이 2개로 시작~끝 구간을 고르는 범위(Range) 모드를 지원하며, 녹화 영상의 구간 선택 등에 사용합니다.',
    overview: '슬라이더는 트랙(Track), 채워진 구간(Fill), 조절 손잡이(Thumb), 현재 값/구간을 보여주는 Heading과 Value 라벨로 구성됩니다. 손잡이를 드래그하면 채워진 구간이 브랜드 컬러(#0066FF)로 표시되며, 범위 모드에서는 두 손잡이 사이가 선택 구간이 됩니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Thumb: 드래그 손잡이 — 18x18 원형 #0066FF + 흰 테두리/그림자 (범위 모드는 2개)" },
          { condition: "2. Heading: 현재 선택 값/구간 표시 (예: 02:18 ~ 12:40)" },
          { condition: "3. Track: 전체 범위 바 — 채워진 구간 #0066FF, 나머지 #3a3a3a(다크)/#d4d4d8(라이트), 높이 4px" },
          { condition: "4. Value: 각 손잡이의 현재 값 라벨" },
        ],
      },
      {
        name: 'mode',
        title: '모드 (Mode)',
        type: 'enum',
        conditions: [
          { condition: "Single: 손잡이 1개로 단일 값 조절(탐지 반경·임계치·재생 위치 등)" },
          { condition: "Highlight(녹화 영상): 시작점(0) 고정 + 손잡이 1개 — 시작부터 손잡이까지 채워진 구간이 하이라이트 시간대" },
          { condition: "Range: 손잡이 2개로 시작~끝 구간 선택" },
        ],
      },
      {
        name: 'value',
        title: '값 (Value)',
        type: 'number',
        conditions: [
          { condition: "min / max / step 지정, 드래그 시 현재 값/시간을 Heading·Value에 표시" },
          { condition: "범위 모드: 두 손잡이가 교차하지 않도록 최소 간격 유지" },
        ],
      },
    ],
    behavior: '손잡이를 드래그하거나 트랙을 클릭하면 값이 변경되며, 키보드 방향키로 step 단위 미세 조정이 가능합니다. 범위 모드에서는 두 손잡이 사이가 선택 구간이 되고, 시작 손잡이가 끝 손잡이를 넘지 못하도록 제한됩니다.',
    usage: '녹화 영상의 구간(시작~끝) 선택, 탐지 반경, 임계치, 투명도, 영상 재생 위치 등 범위 내 수치를 직관적으로 조절할 때 사용합니다.',
    code: `<input type="range" min={0} max={100} step={1}
  value={v} onChange={e => setV(Number(e.target.value))} className="ds-slider" />`,
  },
  'component-progress-default': {
    name: 'Progress Board',
    description: '플랫폼별 컴포넌트 구현 상태를 봅니다 — Figma · WPF · React.',
    overview: '같은 컴포넌트가 플랫폼마다 어디까지 되어 있는지 한 표에서 봅니다. React 열은 src/ds 구현에서 화면을 열 때 다시 세고, WPF 열은 제품 테마(PintelDs*.xaml)의 TargetType 실증이며 각 칸에 근거가 붙습니다. Figma 열은 오너 결정으로 전부 Not Planned 입니다 — Figma 파일에 컴포넌트 라이브러리가 없습니다(페이지 1개, 참조 노드는 전광판 레이아웃 타일 26개).',
    usage: 'WPF 이식을 계획할 때 여기서 이미 제품 테마에 있는 것과 없는 것을 먼저 가르세요. "WPF 에만 있는 것" 절은 반대 방향의 갭이라 공용 문서를 신설할 후보입니다.',
    antiPatterns: [
      'Not Ready 와 Not Planned 를 섞지 말 것 → 앞은 "할 자리는 있는데 아직", 뒤는 "할 계획 없음"으로 처방이 갈립니다',
      '이 표에 상태를 손으로 적지 말 것 → React 는 계산, WPF 는 근거 문자열이 함께 있어야 검증됩니다',
    ],
    customLayout: 'progress-board',
  },

  'component-overview-default': {
    name: '디자인시스템 현황',
    description: '디자인 시스템에 무엇이 몇 개 있는지, 그중 실제로 import 해 쓸 수 있는 것은 몇 개인지 한 화면에서 봅니다.',
    overview: '컴포넌트 종류·문서 수·공용 코드 보유 수·화면·토큰·기획 용어를 한눈에 정리한 현황 페이지입니다. 숫자를 문서에 적어 두지 않고 화면을 열 때마다 데이터에서 다시 세므로(COMPONENT_DOCS · COMPONENT_PROPS · LIBRARY_TEMPLATES · PLAN_TERMS · tokens) 항목이 늘면 자동으로 반영됩니다. 이 페이지가 답하는 질문은 하나입니다 — "문서에 있는 것 중 실제로 import 해 쓸 수 있는 건 몇 개인가". 문서와 공용 코드의 간격이 이 시스템의 현재 상태이고, "문서에 있으니 공용도 있겠지"가 실제로 틀리는 지점입니다.',
    usage: '새 화면·컴포넌트를 만들기 전에 여기서 공용 코드 보유 목록을 먼저 확인하세요. 목록에 없는 것은 문서만 있는 것이므로 "공용"이라고 부르지 말고, 필요하면 공용 신설 절차부터 밟습니다. 같은 판정을 MCP get_component(id) 와 UserPromptSubmit 훅도 씁니다.',
    customLayout: 'ds-inventory',
  },

  'control-check-group': {
    name: 'Check group',
    description: '여러 항목을 동시에 켜고 끄는 체크박스 묶음입니다. 검색 조건 패널의 이벤트 종류·객체 종류·판정처럼 항목 수가 유동적이고 줄바꿈이 필요한 자리에 씁니다.',
    overview: '같은 "여러 개 고르기"를 화면마다 다르게 그리고 있어 공용으로 승격했습니다 — 이벤트 조회는 13×13 사각 체크박스를 줄바꿈 흐름으로, 통계 보고서는 선택 시 Primary 로 채워지는 버튼 칩으로 그렸습니다. 버튼 칩은 "누르면 실행"으로 읽히고 체크박스는 "선택 상태"로 읽히는데, 이 자리는 후자가 맞습니다. 글리프 판정은 공용 Checkbox 한 곳에만 두고 이 컴포넌트는 배치와 전체 선택만 담당합니다.',
    behavior: 'allLabel 을 주면 그 항목이 나머지 전체를 켜고 끕니다(나머지가 모두 켜져 있을 때만 켜진 것으로 표시). 전체 항목을 그냥 목록에 섞어 두면 "전체"를 눌러도 다른 항목이 따라오지 않아, 켜져 있는데 아무것도 안 고른 상태가 만들어집니다 — 이전 두 화면이 그 상태였습니다. columns 를 주면 고정 열 그리드, 없으면 항목 길이에 맞춘 줄바꿈 흐름입니다. 간격은 세로 SP[8] · 가로 SP[12] 고정(CHECK_GROUP_GAP).',
    usage: '검색 조건 패널의 다중 선택 필터에 사용합니다. 항목 이름 길이가 제각각이면 columns 를 주지 말고 줄바꿈 흐름에 맡기세요 — 고정 열은 짧은 항목 옆에 빈 칸을 만듭니다. 단일 선택이면 Radio, 값 하나를 목록에서 고르는 것이면 Select(control-select)를 쓰세요.',
    antiPatterns: [
      '버튼 칩으로 다중 선택을 표현하지 말 것 → "누르면 실행"으로 읽힙니다',
      '전체 항목을 그냥 목록에 섞지 말 것 → allLabel 로 지정해야 나머지가 따라옵니다',
      '체크박스 사각형을 여기서 다시 그리지 말 것 → 글리프는 공용 Checkbox 가 단일 출처입니다',
    ],
    properties: [
      {
        name: 'options',
        title: '항목',
        type: "Array<string | { value, label }>",
        conditions: [
          { condition: '문자열 배열이면 value = label' },
          { condition: '선택된 항목: Label.Normal · 비선택: Label.Assistive' },
          { condition: '라벨은 줄바꿈하지 않습니다(whiteSpace: nowrap) — 묶음이 흐름으로 넘어갑니다' }
        ]
      },
      {
        name: 'allLabel',
        title: '전체 선택 항목',
        type: 'string',
        conditions: [
          { condition: '지정한 값이 나머지 전체를 켜고 끕니다' },
          { condition: '나머지가 모두 켜져 있을 때만 켜진 것으로 표시' }
        ]
      },
      {
        name: 'size · labelSize',
        title: '크기',
        type: 'number · string',
        conditions: [
          { condition: 'size: 글리프 px (기본 14 — 필터 패널 밀도)' },
          { condition: "labelSize: 'sm'(Caption 1 12px, 기본) | 'default'(Label 1 14px)" }
        ]
      },
      {
        name: 'columns',
        title: '열 수',
        type: 'number',
        conditions: [
          { condition: '지정 시 고정 열 그리드' },
          { condition: '미지정 시 줄바꿈 흐름(권장 — 항목 길이가 제각각일 때)' },
          { condition: '간격: 세로 SP[8] · 가로 SP[12] (CHECK_GROUP_GAP)' }
        ]
      }
    ]
  },

  'control-select': {
    name: 'Select',
    description: '정해진 목록에서 값 하나를 고르는 컨트롤입니다. 관제 화면에서는 대부분 "값 + 상태색" 형태로 쓰입니다.',
    overview: '2026-08-13 에 공용으로 승격했습니다(src/ds/Select.jsx). check:pattern 신설 후보 1순위였고 — 화면 5곳이 각자 콤보를 다시 그리고 있었습니다 — 공용 조립 검증 화면 두 곳(전광판 4안 · 이벤트 표시 설정 대리 2)이 이것 때문에 기능을 못 넣었습니다. 읽기 전용 배지로 대체하면 "등급을 정하는 창"에서 등급을 못 바꾸게 되므로 조립 문제가 아니라 기능 누락입니다. 규격은 shadcn/ui Select 를 따르고 색·타이포만 우리 토큰을 씁니다. Radix 를 쓰지 않으므로 포커스·키보드·바깥 클릭을 컴포넌트가 직접 처리합니다.',
    behavior: '트리거를 누르거나 Enter·Space·↓ 로 열리고, 항목 선택·Escape·바깥 클릭으로 닫힙니다. 열려 있는 동안만 document 리스너를 답니다(닫힌 콤보 수십 개가 리스너를 물고 있지 않도록). 목록은 portal 로 document.body 에 fixed 로 그립니다 — 콤보는 대부분 표 셀 안에 있고 표는 스크롤 컨테이너 안에 있어서, 제자리에 그리면 잘립니다(실제로 잘렸습니다). 아래 공간이 부족하면 위로 뒤집고, 스크롤·리사이즈에는 좌표를 다시 잡습니다(표 내부 스크롤러는 버블링하지 않으므로 scroll 을 capture 로 받습니다). onChange 를 주지 않으면 읽기 전용으로 렌더돼 열리지 않고, disabled 는 값은 보이지만 열리지 않습니다. hover·focus-visible 은 index.css 의 .pds-select 가 담당합니다 — 인라인 onMouseEnter 로 흉내 내면 마우스와 키보드 포커스를 구분하지 못합니다.',
    usage: '표 셀 안 콤보(알람 등급·화면 구분·연동 상태), 설정 폼의 단일 선택에 사용합니다. 표 셀에는 라벨이 화면에 없으므로 ariaLabel 을 반드시 지정하세요. 상태색이 필요한 값은 options[].dot 으로 색 칩을 함께 렌더하며, 색만으로 구분하지 않도록 라벨을 항상 병기합니다. 여러 값을 동시에 고르는 자리에는 Checkbox(control-checkbox)를 쓰세요.',
    antiPatterns: [
      '색만으로 값을 구분하지 말 것 → options[].dot 은 라벨과 함께만 씁니다',
      '표 셀 콤보에 ariaLabel 을 빼지 말 것 → 화면에 라벨이 없어 스크린리더가 읽을 것이 없습니다',
      'hover·focus 를 인라인 이벤트로 만들지 말 것 → .pds-select 가 담당합니다',
      '목록을 제자리에 그리지 말 것 → 스크롤 컨테이너에 잘립니다(공용은 portal 로 그립니다)',
      '다중 선택에 쓰지 말 것 → Checkbox 를 씁니다',
      '호출부에서 background · border 를 덮지 말 것 → variant="subtle"(유리 · 밝아지는 판 위)',
    ],
    properties: [
      {
        name: 'options',
        title: '선택 항목',
        type: 'Array<{ value, label, dot? }>',
        conditions: [
          { condition: 'dot: 상태색 칩(8×8, 둥글기 2) — 알람 등급·위험도·연동 상태' },
          { condition: '선택된 항목은 배경 틴트 + 우측 체크 표시 두 채널로 표시' },
          { condition: '배경 틴트만으로 두지 않는 이유 — hover 틴트와 혼동됩니다' },
        ],
      },
      {
        name: 'size',
        title: '크기',
        type: "'sm' | 'default' | 'lg'",
        conditions: [
          { condition: 'sm: 높이 26px · Caption 1 · 둥글기 5 — 표 셀 안' },
          { condition: 'default: 높이 32px · Caption 1 · 둥글기 6' },
          { condition: 'lg: 높이 36px · Label 1 · 둥글기 6 — shadcn h-9 상당, 설정 폼' },
        ],
      },
      {
        name: 'variant',
        title: '바탕 무게',
        type: "'default' | 'subtle'",
        conditions: [
          { condition: 'default: Background.Elevated Alternative(불투명) · 테두리 Line.Solid Alternative — 기본' },
          { condition: 'subtle: Fill.Alternative(반투명) · 테두리 Line.Normal.Alternative — 유리 · 밝아지는 판 위에서 고르기만 짙은 칸으로 튀지 않게(첫 사용 library-nvr 프리셋 판 · 2026-11-04)' },
          { condition: 'disabled 배경은 variant 와 무관하게 Elevated Normal(불투명) · 테두리는 variant 를 따름' },
          { condition: '경계 대비(그 유리 위 계산값) subtle 1.43 · default 1.18~1.28:1 — 식별은 chevron 5.01:1(accessibility-layering.md 1절 예외 ①) · ② 포커스 링 2.10:1 미달은 오너 확인 전' },
        ],
      },
      {
        name: 'trigger',
        title: '트리거',
        type: 'string',
        conditions: [
          { condition: '배경 Background.Elevated Alternative · 테두리 1px Line.Solid Alternative' },
          { condition: '열림: 테두리 Primary Strong · chevron 180° 회전' },
          { condition: '값이 없으면 placeholder 를 Label.Assistive 로 표시' },
        ],
      },
      {
        name: 'disabled',
        title: '비활성',
        type: 'boolean',
        conditions: [
          { condition: '값은 그대로 보이고 열리지 않습니다' },
          { condition: '색: Label.Disable · 배경 Background.Elevated Normal · 상태 칩은 회색조' },
          { condition: '사용처: 표시=숨김인 행의 알람 등급처럼 상위 조건이 값을 무의미하게 만든 경우' },
        ],
      },
      {
        name: 'onChange',
        title: '변경 콜백',
        type: '(value) => void',
        conditions: [
          { condition: '주지 않으면 읽기 전용(열리지 않음)' },
          { condition: '읽기 전용일 때는 role·tabIndex·포커스 링이 붙지 않습니다' },
        ],
      },
    ],
  },
  'field-text': {
    name: 'Text field',
    description: '한 줄의 짧은 텍스트나 숫자를 입력받는 기본 입력 필드입니다.',
    overview: '텍스트 필드는 폼의 가장 기본이 되는 단일 행 입력 컨트롤입니다. 라벨, 입력 영역, 보조 설명/오류 메시지로 구성되며, 포커스·오류·비활성 상태를 명확한 색상으로 구분해 입력 흐름을 안내합니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "라벨(12px #888) + 입력 박스 + 보조 텍스트" },
          { condition: "박스: 배경 #1e1e1e, 테두리 1px #2e2e2e, 둥글기 8px, 높이 40px" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Focus: 테두리 #0066FF + 포커스 링" },
          { condition: "Error: 테두리 및 메시지 #FF6363, Disabled: 투명도 40%" },
        ],
      },
    ],
    behavior: '포커스 시 테두리가 브랜드 컬러로 강조되고, 유효성 검증 실패 시 오류 색상과 메시지를 표시합니다. placeholder는 입력 시 사라집니다.',
    usage: '명칭, 수치, 코드 등 한 줄 입력이 필요한 모든 폼 항목에 사용합니다. 여러 줄 입력에는 Text area를 사용하세요.',
    code: `<div className="ds-field">
  <label>지점명</label>
  <input className="ds-input" value={v} onChange={e => setV(e.target.value)} />
</div>`,
  },
  'field-number': {
    name: 'Number field',
    description: '숫자를 입력하고 우측 ▲▼ 스텝 버튼으로 증감하는 입력 필드입니다. 보관기간·정지시간·임계치 등 단위가 붙는 정수 값 설정에 사용합니다.',
    overview: '넘버 필드는 가운데 정렬된 숫자 입력 영역과, 우측에 위/아래로 분할된 스텝 버튼(▲▼)으로 구성됩니다. 스텝 글리프는 채운 삼각형이 아니라 가벼운 셰브런(Foundation 계열)으로 통일해 시각 부담을 줄이며, min·max로 값을 클램프하고 step 단위로 증감합니다. 단위(초·일·개월 등)와 보조 안내(최소/최대)를 필드 우측 슬롯에 병기할 수 있습니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Label: 필드 상단 라벨(12px #9a9aa2)" },
          { condition: "2. Value: 가운데 정렬 숫자 입력 — 14px Bold, tabular-nums, #fff" },
          { condition: "3. Stepper: 우측 22px 컬럼 — 위/아래 셰브런(가벼운 stroke) 절반 분할, 구분선 1px #2e2e35" },
          { condition: "4. Unit: 값 우측 단위 텍스트(초·일·개월·년 등, 13px #d4d4d8) — 선택" },
          { condition: "5. Hint: 단위 뒤 보조 안내(예: · 최소 1초, 11px #6f6f77) — 선택" },
          { condition: "6. Field: 컨테이너 — 배경 #141417, 테두리 1px #2e2e35, 둥글기 7px, 높이 32px" },
        ],
      },
      {
        name: 'value',
        title: '값 (Value)',
        type: 'number',
        conditions: [
          { condition: "min / max 로 값 클램프(범위 밖 입력·스텝은 경계값으로 고정)" },
          { condition: "step 단위 증감(▲ = +step, ▼ = −step), 기본 step 1" },
          { condition: "직접 입력 시 숫자만 허용(비숫자 제거), 빈 값은 min 으로 보정" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Default: 테두리 #2e2e35" },
          { condition: "Disabled: 투명도 50% · 스텝/입력 비활성" },
        ],
      },
    ],
    behavior: '▲/▼ 클릭 시 step 단위로 증감하며 min·max를 벗어나지 않습니다. 값 영역에 직접 입력하면 숫자만 반영되고, 빈 값은 min으로 보정됩니다. 단위·안내는 필드 밖 우측에 병기해 값 편집을 방해하지 않습니다.',
    usage: '데이터 보관기간(일·개월·년), 추출/정지 시간(초), 분할 수, 임계치 등 단위가 붙는 정수 설정에 사용합니다. 연속 값의 감각적 조절에는 Slider, 자유 텍스트/코드에는 Text field를 사용하세요. 스텝 화살표는 반드시 가벼운 셰브런을 쓰고 채운 삼각형(▲▼ 글리프)은 쓰지 않습니다.',
    code: `import { NumberField } from '../ds';

<NumberField label="추출 정지 시간" value={sec} onChange={setSec}
  min={1} step={1} unit="초" hint="· 최소 1초" />`,
  },
  'media-video': {
    name: 'Video',
    description: '카메라 실시간 영상을 표출하는 셀 컴포넌트입니다. 영상 프레임 + 연결상태(정상·오류·응답없음·스트림없음) + 오버레이(선택·검지 박스·타임스탬프)와 하단 정보 바(카메라명·번호 + 연결상태 칩)로 구성됩니다. 선별관제 미배치 채널 실시간 확인(F-2)의 영상 표출 레이아웃을 공용화했습니다.',
    overview: '영상 프레임은 연결상태에 따라 다르게 그려집니다 — 정상(ok)은 라이브 화면 + 하단 중앙 타임스탬프(옵션: 검지 박스), 오류/응답없음/스트림없음은 빈 박스를 채우지 않고 상태 얼굴(어두운 배경) + 상태 아이콘·문구로 실제 상태를 드러냅니다. 상태 색은 색만으로 가르지 않고 아이콘·글자를 병기합니다(정상=positive·오류=error·응답없음=cautionary·스트림없음=neutral). 배치 대상은 청색 테두리 + "선택" 칩, 미처리 이벤트가 있으면 좌상단 이벤트 배지를 얹습니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Frame: 영상 프레임 — aspect(기본 16:9), 배경 #0a0a0c, 테두리 1px, 둥글기 6px" },
          { condition: "2. Timestamp: 정상 상태 하단 중앙 시각 — Caption 2, 흰색 + 그림자, tabular-nums" },
          { condition: "3. Detection box: 검지 박스(positive) + 라벨 — bbox 지정 시(정상에서만)" },
          { condition: "4. Select chip: 좌상단 '선택' 칩(Primary) — selected 시" },
          { condition: "5. Event badge: 좌상단 '이벤트 N' 배지(accent) — event 지정 시" },
          { condition: "6. Info bar: 하단 카메라명(Caption 1) + 번호(Caption 2) + 연결상태 칩" },
        ],
      },
      {
        name: 'state',
        title: '연결상태 (State)',
        type: 'enum',
        conditions: [
          { condition: "ok(정상): 라이브 화면 + 타임스탬프 · 칩=중립+초록 체크(조용히)" },
          { condition: "error(오류): 상태 얼굴 + error 아이콘 '연결 오류 · 영상 없음' · 칩=error" },
          { condition: "wait(응답없음): cautionary '응답 지연 · 20초 이상 신호 없음' · 칩=cautionary" },
          { condition: "nostream(스트림없음): neutral '스트림 없음 · 스트림 미설정(신규 등록)' · 칩=neutral" },
        ],
      },
    ],
    behavior: '연결상태에 따라 프레임 내용이 전환됩니다. 문제 상태(오류·응답없음·스트림없음)는 빈 화면을 임의로 채우지 않고 상태 얼굴 + 아이콘·문구로 실제 상태를 노출해 방치 카메라가 묻히지 않게 합니다. selected면 청색 테두리·글로우 + 선택 칩, showInfo=false면 정보 바를 숨겨 순수 영상만 표출합니다.',
    usage: '미배치 채널 점검(F-2), 실시간 영상 그리드 셀, 이벤트 추출 창 등 카메라 영상을 표출하는 모든 곳에 사용합니다. 색만으로 상태를 구분하지 말고 항상 아이콘·문구를 병기하세요. 빈 영상 영역을 가짜 이미지로 채우지 않습니다.',
    code: `import { Video } from '../ds';

<Video state="ok" name="정문 카메라" no="CH-101"
  timestamp="2026.07.01 14:22:07" bbox="사람" event={2} />
<Video state="error" name="후문 카메라" no="CH-103" selected />
<Video state="nostream" name="신규 카메라 A" no="CH-201" />`,
  },
  'field-textarea': {
    name: 'Text area',
    description: '여러 줄의 긴 텍스트를 입력받는 멀티라인 입력 필드입니다.',
    overview: '텍스트 영역은 메모, 설명, 조치 사유 등 여러 줄 입력에 사용합니다. 구성은 ① Heading(라벨) + ⑤ Required badge(*), ⑥ Field(입력 박스) 안의 ② Placeholder · ③ Leading content(글자수 카운터) · ⑦ Trailing content(액션 버튼), 그리고 ④ Description(보조 설명)으로 이루어집니다. 어두운 테마에서 충분한 내부 여백과 행간으로 가독성을 확보하고, maxLength 지정 시 카운터로 한도를 안내합니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Heading: 입력 항목 라벨 — Label 1(14px), SemiBold, #e8e8ec" },
          { condition: "2. Placeholder: 입력 전 안내 문구 — #a1a1aa" },
          { condition: "3. Leading content: 좌측 하단 글자수 카운터(N/MAX) — Caption 1, #7a7a7a (초과 시 #FF6363)" },
          { condition: "4. Description: 필드 하단 보조 설명 — Label 2, #8a8a8f (Error 시 메시지로 전환, #FF6363)" },
          { condition: "5. Required badge: Heading 우측 필수 표시(*) — #FF6363" },
          { condition: "6. Field: 입력 박스 — 배경 #161618, 테두리 1px #2e2e2e, 둥글기 8px, 내부 여백 12px(Spacing 12), 행간 1.6, 글자 14px" },
          { condition: "7. Trailing content: 우측 하단 액션 슬롯(텍스트 버튼 등) — #3385FF" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Focus: 테두리 #0066FF + 포커스 링 rgba(0,102,255,0.25)" },
          { condition: "Error: 테두리 #FF6363 + 링 rgba(255,99,99,0.22), Description를 오류 메시지로 표시" },
          { condition: "Disabled: 입력 차단, 투명도 저하" },
        ],
      },
    ],
    webProps: [
      { name: 'label', type: 'string', defaultValue: 'undefined', desc: 'Heading(라벨) 텍스트' },
      { name: 'required', type: 'boolean', defaultValue: 'false', desc: 'Heading 우측 필수 표시(*) 노출' },
      { name: 'value', type: 'string', defaultValue: "''", desc: '입력 값 (controlled)' },
      { name: 'onChange', type: '(e) => void', defaultValue: 'undefined', desc: '입력 변경 콜백' },
      { name: 'placeholder', type: 'string', defaultValue: 'undefined', desc: '입력 전 안내 문구' },
      { name: 'maxLength', type: 'number', defaultValue: 'undefined', desc: '최대 글자수. 지정 시 좌측 하단 카운터(N/max) 표시' },
      { name: 'description', type: 'string', defaultValue: 'undefined', desc: '필드 하단 보조 설명' },
      { name: 'error', type: 'boolean', defaultValue: 'false', desc: '오류 상태(테두리·링·메시지 색 전환)' },
      { name: 'errorMessage', type: 'string', defaultValue: 'undefined', desc: 'error=true일 때 Description 자리에 표시할 메시지' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', desc: '우측 하단 Trailing content 슬롯(액션 버튼 등)' },
      { name: 'rows', type: 'number', defaultValue: '3', desc: '기본 표시 줄 수(이후 resize:vertical)' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: '비활성화' },
    ],
    behavior: '입력에 따라 높이를 수동(드래그, resize:vertical) 또는 자동(auto-grow)으로 조절할 수 있으며, maxLength 지정 시 초과 입력을 막고 카운터로 안내합니다. 포커스 시 테두리가 브랜드 컬러(#0066FF)로 강조되고, Error 상태에서는 Description이 오류 메시지로 전환됩니다.',
    usage: '관제 일지, 조치 사유, 메모, 신고 내용 등 한 줄을 넘는 자유 텍스트 입력에 사용합니다. 글자수 제한이 있으면 Leading content 카운터를, 입력과 함께 즉시 동작(등록·첨부 등)이 필요하면 Trailing content를 사용합니다.',
    webCode: `import { useState } from 'react';
import { SP, TYPE, W, T } from '../data/tokens';

// 멀티라인 입력 — 라벨(필수) + 필드(글자수·액션) + 설명
export function TextArea({
  label, required, value, onChange, placeholder,
  maxLength = 2000, description, error, errorMessage, trailing, rows = 3, disabled,
}) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? T.error : focused ? T.primary : '#2e2e2e';
  return (
    <div>
      {label && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: SP[8], ...TYPE.label1, fontWeight: W.semibold, color: '#e8e8ec' }}>
          {label}
          {required && <span style={{ color: T.error, fontWeight: W.bold }}>*</span>}
        </label>
      )}
      <div style={{
        background: '#161618', border: \`1px solid \${borderColor}\`, borderRadius: 8,
        boxShadow: error ? '0 0 0 3px rgba(255,99,99,0.22)' : focused ? '0 0 0 3px rgba(0,102,255,0.25)' : 'none',
        padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: SP[8],
      }}>
        <textarea
          value={value} onChange={onChange} placeholder={placeholder}
          rows={rows} maxLength={maxLength} disabled={disabled}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ width: '100%', resize: 'vertical', background: 'transparent', border: 'none', outline: 'none', color: '#fff', ...TYPE.label1, lineHeight: 1.6 }}
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ ...TYPE.caption1, color: (value?.length ?? 0) > maxLength ? T.error : '#7a7a7a' }}>
            {value?.length ?? 0}/{maxLength}
          </span>
          {trailing}
        </div>
      </div>
      {(error ? errorMessage : description) && (
        <div style={{ marginTop: SP[8], ...TYPE.label2, color: error ? T.error : '#8a8a8f' }}>
          {error ? errorMessage : description}
        </div>
      )}
    </div>
  );
}`,
  },
  'field-search': {
    name: 'Search field',
    description: '키워드를 입력해 목록이나 데이터를 실시간으로 검색·필터링하는 입력 필드입니다.',
    overview: '검색 필드는 좌측 돋보기 아이콘과 입력 영역, 우측 초기화(×) 버튼으로 구성됩니다. 입력에 따라 결과를 즉시 좁히며, 어두운 대시보드에서 가독성을 위해 옅은 배경(#1e1e1e)과 명확한 포커스 링을 제공합니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Search icon: 좌측 돋보기 아이콘 16~18px, #888" },
          { condition: "2. Placeholder: 입력 전 안내 문구, #71717A" },
          { condition: "3. Value: 입력된 키워드 텍스트, #FFFFFF(다크) / #18181B(라이트)" },
          { condition: "4. Field: 입력 영역 컨테이너 — 배경 #1e1e1e, 테두리 1px #2e2e2e, 둥글기 8px, 높이 40px" },
          { condition: "5. Clear button: 입력값이 있을 때만 노출되는 우측 초기화(×) 버튼" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Empty: Placeholder 글자 #71717A, Clear 버튼 숨김" },
          { condition: "Focus: 테두리 #0066FF + 포커스 링" },
          { condition: "Filled: Value 표기 + 우측 Clear(×) 버튼 노출" },
        ],
      },
    ],
    behavior: '입력 시 결과가 실시간(또는 디바운스 후) 필터링되며, 내용이 있을 때만 우측 초기화 버튼이 나타납니다. Enter로 검색을 확정하거나 ESC로 비울 수 있습니다.',
    usage: '지점/장비 목록, 이벤트 로그, 대용량 테이블 등에서 항목을 빠르게 찾을 때 사용합니다. NVR iPadOS 결 화면(설정 머리 줄 · 로그 사이드바 · 라이브 1 장치 패널 — 라이브 1 은 검정 바탕 위)에서는 shape="pill" · variant="subtle"(쉬는 바탕 · 테 · 모서리가 Button pill · Select subtle 과 같은 값 — 2026-11-10 · 오너 확인 대기). 아직 각진 기본인 곳: library-gis-web 지역 찾기(맞출지 확인 전) · 라이브 1 화면 결 「이전」. 호출부에서 background · borderRadius 를 덮지 마세요.',
    code: `<div className="ds-search">
  <svg>{/* search icon */}</svg>
  <input value={q} onChange={e => setQ(e.target.value)} placeholder="검색" />
  {q && <button onClick={() => setQ('')}>×</button>}
</div>`,
  },
  'filter-button-default': {
    name: 'Filter button',
    description: '목록이나 대시보드 데이터에 적용할 필터 조건을 열고, 적용된 필터 개수를 표시하는 버튼입니다.',
    overview: '필터 버튼은 클릭 시 필터 패널(드롭다운/팝오버)을 열어 조건을 설정하게 합니다. 필터가 적용되면 활성 상태로 강조되고, 적용된 조건 수를 배지로 표시하여 현재 필터링 상태를 명확히 전달합니다.',
    properties: [
      {
        name: 'states',
        title: '상태 (States)',
        type: 'enum',
        conditions: [
          { condition: "Default: 테두리 1px #3a3a3a, 글자 #cccccc" },
          { condition: "Active(필터 적용): 테두리 및 글자 #0066FF, 배경 rgba(0, 102, 255,0.1)" },
        ],
      },
      {
        name: 'badge',
        title: '카운트 배지 (Count Badge)',
        type: 'number',
        conditions: [
          { condition: "적용된 필터 수를 우측 원형 배지(#0066FF, 흰 글자)로 표시" },
          { condition: "0건이면 배지 미표시" },
        ],
      },
    ],
    behavior: '클릭하면 필터 옵션 패널이 열리고, 조건을 적용하면 버튼이 활성 상태로 바뀌며 적용 개수가 배지에 반영됩니다. 다시 눌러 패널을 닫거나 필터를 초기화할 수 있습니다.',
    usage: '관제 리스트, 이벤트 로그, 통계 테이블 상단에서 표시 데이터를 조건별로 좁힐 때 사용합니다.',
  },
  'framed-style-default': {
    name: 'Framed style',
    description: '입력 요소나 콘텐츠 영역을 테두리(Frame)로 감싸 시각적으로 구획하는 컨테이너 스타일입니다.',
    overview: '프레임드 스타일은 배경을 채우지 않고 테두리만으로 영역을 구분하는 아웃라인 방식의 표현입니다. 어두운 대시보드에서 입력 그룹이나 설정 영역을 과도한 색 없이 정돈된 박스로 묶어, 정보 밀도가 높은 화면에서도 구조를 명확히 유지합니다.',
    properties: [
      {
        name: 'frame',
        title: '프레임 사양 (Frame)',
        type: 'string',
        conditions: [
          { condition: "테두리: 1px solid #2e2e2e (기본), 포커스/활성 시 #0066FF" },
          { condition: "모서리 둥글기 8px, 내부 여백 16px (Spacing 16)" },
          { condition: "배경: 투명 또는 #1a1a1a" },
        ],
      },
      {
        name: 'frameLabel',
        title: '프레임 라벨 (Frame label)',
        type: 'ReactNode',
        conditions: [
          { condition: "상단 테두리에 걸치는 라벨 선택적 표기, 글자 12px #888" },
        ],
      },
      {
        name: 'states',
        title: '상태 (States)',
        type: 'string',
        conditions: [
          { condition: "Normal: 기본 — 테두리 #2e2e2e(다크) / 연한 회색(라이트)" },
          { condition: "Hovered: 마우스 오버 — 내부 fill을 한 단계 진하게 표현" },
          { condition: "Selected: 포커스/활성 — 테두리 브랜드 컬러 #0066FF" },
          { condition: "Negative: 오류/경고 — 테두리 #FF6363" },
          { condition: "Disabled: 비활성 — 명도 낮춤, 상호작용 없음" },
          { condition: "Selected는 Normal · Hovered와 조합, Negative · Disabled는 단독 상태" },
        ],
      },
    ],
    behavior: '내부 요소가 포커스되면 프레임 테두리가 브랜드 컬러로 강조되어 현재 작업 중인 영역을 알려줍니다. 펼침/접힘 영역에 적용할 수도 있습니다.',
    usage: '설정 폼의 항목 그룹, 입력 필드 묶음, 필터 조건 영역 등 관련 요소를 하나의 단위로 구획할 때 사용합니다.',
    code: `<fieldset className="ds-framed">
  <legend>설정 그룹</legend>
  {/* inputs */}
</fieldset>`,
  },
  'control-segmented': {
    name: 'Control.Segmented',
    description: '여러 옵션 중 하나를 빠르게 선택하는 세그먼트 버튼 컨트롤입니다. (예: 일별/주별/월별)',
    overview: '기간이나 보기 방식 등 2~4개의 옵션 중 하나를 즉시 선택하는 컨트롤입니다. 드롭다운보다 직관적으로 모든 옵션을 한눈에 보여줍니다.',
    behavior: '선택되지 않은 옵션을 클릭하면 해당 위치로 하이라이트 박스가 부드럽게 이동(Sliding)하며 활성 상태가 변경됩니다. 칸은 모두 같은 폭이고, 줄을 채우지 않을 때는 가장 긴 옵션 글자에 맞춰 넓어집니다(글자 길이가 달라도 넘치지 않음). value 가 items 에 없으면(null) 아직 안 고름입니다 — 손잡이 없이 트랙만 그리고 Tab 은 첫 칸으로 들어옵니다. 처음에 아무것도 고르지 않은 선택(판정)에만 쓰고, 필터와 보기 전환은 항상 값을 줍니다. fit 을 켜면 칸 폭이 글자 폭 + 같은 좌우 여백이 됩니다(글자 길이가 크게 다른 칸 — 같은 폭이면 짧은 쪽 여백만 커 보임).',
    usage: '차트의 데이터 집계 단위(일별/주별/월별)나 목록의 보기 방식 등을 전환할 때 사용합니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: "1. Segment: 개별 선택 항목 — 활성 시 알약 표면(SEM.background.elevatedNormal) + 흰 라벨" },
          { condition: "2. Label: 세그먼트 텍스트 — 활성 SEM.label.strong(흰색), 비활성 SEM.label.secondary. ⚠ 활성을 브랜드 파랑으로 두면 이 표면에서 대비 3.28 로 AA 미달입니다(실측) - 선택은 알약 표면이 말합니다" },
          { condition: "3. Container: 세그먼트를 감싸는 트랙 — 배경 SEM.background.elevatedAlternative + 1px SEM.line.solidAlternative 테두리, 내부 padding 2px(Spacing 02), 둥글기 R[8](알약 R[6] 동심)" },
        ]
      },
      {
        name: 'background',
        title: '컨테너 배경',
        type: 'ColorToken',
        conditions: [
          { condition: 'SEM.background.elevatedAlternative + 1px SEM.line.solidAlternative 테두리(border-box · 2026-10-07 — 패널 위에서 트랙이 사라지던 것) · 내부 padding 2px / SP[2]' }
        ]
      },
      {
        name: 'activeItem',
        title: '선택 아이템',
        type: 'CSS',
        conditions: [
          { condition: 'background: SEM.background.elevatedNormal, color: SEM.label.strong' },
          { condition: 'border-radius: 4px' }
        ]
      }
    ]
  },
  'control-datepicker': {
    name: 'Control.DatePicker',
    description: '날짜 또는 기간을 선택하는 캘린더 팝오버 컨트롤이에요. 시간 입력이 필요하면 달력 하단에 시·분 입력 행을 결합해 일시(日時)를 함께 지정합니다.',
    overview: '월 이동(‹ ›)·요일 헤더(월~일)·날짜 그리드·하단 푸터(오늘/적용)로 구성됩니다. 단일 날짜와 기간(시작~종료)을 모두 지원하며, 시작·종료 끝점은 Primary(#0066FF) 원형, 사이 구간은 연한 파랑 밴드로 표시합니다. 시간까지 필요할 때는 날짜 그리드와 푸터 사이에 시간 입력 행(시작·종료 HH:MM)을 끼워 넣어 한 팝오버에서 일시를 함께 확정합니다.',
    behavior: '버튼을 클릭하면 캘린더 팝오버가 열립니다. 날짜를 한 번 클릭하면 시작, 다시 클릭하면 종료가 지정되어 기간이 선택됩니다. 시간 행에서 시·분을 입력한 뒤 [적용]을 누르면 선택한 날짜+시간이 함께 확정됩니다.',
    usage: '통계·이벤트 조회 등에서 사용자 지정 기간(Custom Range)을 지정할 때 사용합니다. 초 단위까지 필요하거나 기존 관제 화면(Statistics·Event Search)과 통일하려면 날짜 필드 + 시·분·초 드롭다운 방식을 쓰고, 단일 팝오버로 끝내려면 이 시간 결합 방식을 씁니다.',
    properties: [
      {
        name: 'icon',
        title: '입력 아이콘',
        type: 'Icon',
        conditions: [
          { condition: '우측 배치 (크기 16px)' }
        ]
      },
      {
        name: 'mode',
        title: '선택 모드',
        type: 'enum',
        conditions: [
          { condition: 'single(단일 날짜) / range(기간: 시작~종료)' },
          { condition: 'range는 끝점 Primary 원형 + 사이 구간 연한 파랑(#EAF0FF) 밴드' },
        ]
      },
      {
        name: 'time',
        title: '시간 결합 (Time row)',
        type: 'boolean',
        conditions: [
          { condition: '활성 시 날짜 그리드와 푸터 사이에 시간 입력 행(시작·종료 HH:MM) 노출' },
          { condition: '시·분(HH:MM) 입력 · 24시간제 · [적용]으로 날짜+시간 동시 확정' },
        ]
      },
      {
        name: 'disabled',
        title: '꺼짐',
        type: 'boolean',
        conditions: [
          { condition: '흐리게(STATE.disabledOpacity 0.5 — 공용 Button · Switch · Segmented 와 같은 말(STATE.disabledOpacity) — Select 는 흐림 대신 색 바꿈이라 NVR 로그 날짜 줄에 꺼짐 모양 둘이 나란히 보임(결정 대기 · state-seed-reference)) · 누를 수 없음 · Tab 에서 빠짐 · aria-disabled' },
          { condition: '쓰는 곳: NVR 로그 날짜 줄 — 「시작」 · 「끝」 스위치(이전 옵션은 체크)를 끄면 그쪽 날짜 칸이 꺼짐(2026-11-10 · 전에는 축이 없어 화면이 덮어 흉내 낼 수밖에 없었음)' },
        ]
      },
      {
        name: 'variant',
        title: '바탕 무게',
        type: 'enum',
        conditions: [
          { condition: "default(elevatedAlternative · 테 solidAlternative) / subtle(옅은 채움 fill.alternative · 테 line.normalAlternative — 공용 Select variant subtle 과 같은 값)" },
          { condition: '쓰는 곳: NVR 로그 날짜 줄(iOS 결 — 라이브 1 프리셋 줄의 고르기가 subtle · 2026-11-10). 호출부에서 background 를 덮지 말고 이 축을 쓰세요' },
        ]
      }
    ]
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'banner-summary': {
    name: 'Banner.Summary',
    description: '주요 통계나 알림을 요약해서 보여주는 배너 컴포넌트예요. 좌측에 두꺼운 라인 디자인이 들어갑니다.',
    overview: '아이콘의 증감률이나 핵심 인사이트를에 가게 강조크기 가해 사용는 가로형 배너입니다 좌측의 컬러 라인으로 정보의 성격이나 중요도를 시각적으로 나타냅니다.',
    behavior: '특별한 인터랙션보다는 페이지 로드 시 서서히 나타나(Fade-in) 사용자의 시선을 끄는 목적으로 동작합니다.',
    usage: '통계 차트 상단에 배치하여 "16건 +77% 증가"와 같이 차트를 분석하는 주요 결론을 요약 전달할 때 사용합니다.',
    properties: [
      {
        name: 'borderLeft',
        title: '좌측 라인 디자인',
        type: 'ColorToken',
        conditions: [
          { condition: '4px solid #f59e0b (주황->' }
        ]
      },
      {
        name: 'layout',
        title: '레이아웃',
        type: 'Flex',
        conditions: [
          { condition: '내부 요소 가로 정렬 (gap 8px / Spacing 08)' }
        ]
      }
    ]
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'list-checkable': {
    name: 'List.Checkable',
    description: '좌측 사이드바에서 사용하는 체크박스와 텍스트, 숫자 배지가 결합된 리스트 아이템이에요.',
    overview: '다중 선택이 가능한 트리 목록을 표시할 때 사용합니다. 아이템의 이름과 상태(선택 여부), 그리고 부가적인 데이터 건수 등을 한 줄에 압축적으로 보여줍니다.',
    behavior: '행 전체 영역나 체크박스를 클릭하면 선택 상태가 ->며, 선택 시 텍스트와 체크박스 색상->브랜드 컬러(#0066FF)로 하이라이트됩니다.',
    usage: '관제 리스트나 통계 정보 보별에서 여러 개의 지점이나 장비 등을 개별적으로 선택 및 해제하여 메인 차트나 지도의 데이터를 필터링할 때 사용합니다.',
    properties: [
      {
        name: 'components',
        title: '구성 요소',
        type: 'Composition',
        conditions: [
          { condition: '좌측: Checkbox 아이콘' },
          { condition: '중앙: 지점명 텍스트' },
          { condition: '우측: 개수 배지 (숫자)' }
        ]
      },
      {
        name: 'checkedState',
        title: '선택 상태',
        type: 'CSS',
        conditions: [
          { condition: '체크 ->아이템을텍스트색상: #0066FF (브랜드 컬러' }
        ]
      }
    ]
  },

  // ───  ──────────────────────────────────->->->->->->->->->->->->->->->->
  'chart-default': {
    name: 'Chart',
    description: 'recharts 위에 얹은 얇은 래퍼입니다. 시리즈별 label·color 를 담은 config 를 받아 --color-<key> CSS 변수로 내려보내고, 툴팁 내용을 공용 규격으로 그립니다. 막대·축·값 표기 규칙(막대 두께 24 이하 · 데이터 끝만 4px 둥글게 · 축은 실선 hairline · 값은 막대마다 찍지 않고 툴팁이 나름)을 이 파일이 강제합니다.',
    overview: '차트는 화면마다 다시 그리기 쉬운 영역이라, 상자 규격이 아니라 "무엇을 어떻게 표기하는가"를 공용이 쥡니다. 색은 config 한 군데서만 정의하고 마크는 CSS 변수를 참조하므로, 시리즈 색을 바꿀 때 화면을 찾아다니지 않습니다. 글자는 시리즈 색을 입지 않고 텍스트 토큰만 쓰며, 단일 시리즈에는 범례를 두지 않습니다(제목이 이미 무엇인지 말합니다).',
    properties: [
      {
        name: 'chart-spec',
        title: '차트 표기 규격',
        type: 'string',
        conditions: [
          { condition: '막대 두께: 24px 이하(슬롯을 꽉 채우지 않고 여백을 남김)' },
          { condition: '모서리: 데이터 끝만 4px, 기준선 쪽은 각지게 — 네 모서리를 굴리면 기준선에서 떠 보여 길이 비교가 틀어짐' },
          { condition: '축·그리드: 실선 hairline, 표면에서 한 단계 떨어진 회색(점선 금지)' },
          { condition: 'recharts 차트는 ResponsiveContainer(또는 width · height 를 준 차트)로 감쌀 것 — ChartContainer 는 높이만 주는 div 라, 없으면 오류 없이 그래프만 비어 그려집니다(2026-11-11 NVR 상태 첫판 · GIS 관제 2 웹이 올바른 예)' },
          { condition: '값 표기: 막대마다 찍지 않음 — 축과 툴팁이 나름' },
          { condition: '글자 색: 텍스트 토큰만(시리즈 색 금지). 정체성은 옆의 색 마크가 나름' },
          { condition: '범례: 시리즈 2개 이상일 때만. 단일 시리즈는 제목이 대신함' },
        ],
      },
    ],
    aliases: ['차트', '그래프', '막대 차트', 'bar chart', '통계 그래프'],
  },
  'chart-mixed': {
    name: 'Chart.Mixed',
    description: '막대그래프(Bar)와 꺾은선그래프(Line)가 결합된 복합 통계 차트예요. 특정 데이터의 최대/최소 포인트를 강조할 수 있습니다.',
    overview: '정보 보별의 메인 시각화 컴포넌트로, 막대그래프(Bar)와 꺾은선그래프(Line)를 결합하여 현재 데이터와 비교 기준 데이터를 한눈에 대조할 수 있도록 설계된 복합 차트입니다. 상단 필터와 상호작용하여 데이터를 동적으로 표시합니다.',
    behavior: '상단 필터(전체/평일/주말 등) 클릭 시 데이터가 부드럽게 전환(Transition)됩니다. 비교 기준치와 차이가 큰 데이터 지점은 시스템이 자동으로 계산하여 시각적으로 하이라이트(주황색) 처리하며, 마우스 오버 시 상세 툴팁을 제공할 수 있습니다.',
    usage: '통계, 분석 ->보이에요2색상->지->내부 가재 사용자가vs 과거 4->균)시간대별로 빠르게 비교 분석->->주요 컴포트사용됩니다.',
    properties: [
      {
        name: 'barStyle',
        title: '막대 스타일',
        type: 'CSS',
        conditions: [
          { condition: '기본: 브랜드 컬러 그라데이션 (상단 불투명 -> 하단 투명)' },
          { condition: '강조(전일 차이): 주황색 막대 (#f59e0b)' },
          { condition: '상단 둥근 모서리 적용 (border-top-radius: 4px)' }
        ]
      },
      {
        name: 'lineStyle',
        title: '꺾은선 스타일',
        type: 'CSS',
        conditions: [
          { condition: '비교 기준: 흰색 점선 (dashed)' },
          { condition: '데이터 포인트(Dot) 표시' }
        ]
      },
      {
        name: 'legend',
        title: '범례 표시',
        type: 'Content',
        conditions: [
          { condition: '평균(원형 점), 전일 차이(주황 사각형), 비교 기준(점선) 등을 상단 우측에 배치' }
        ]
      }
    ]
  },
  'alert-default': {
    name: 'Alert',
    description: '시스템 상태 변화나 인지해야 하는 주요 이벤트를 사용자에게 즉각 전달하는 피드백 컴포넌트입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '알럿(Alert) 컴포넌트는 도시 안전, 신호 상태 변화, 장비 장애 등 관제 화면에서 즉각적이고 정확한 확인이 필요한 상황을 시각적으로 인지시키기 위해 사용됩니다. 상태의 긴급도에 따라 4가지 의미적 색상(Success, Info, Warning, Error)을 부여하여 정보 가독성을 제어합니다.',
    designTokens: [
      { name: 'Border Radius', value: '6px', role: '컴포넌트 테두리 둥글기' },
      { name: 'Spacing (Inner Padding)', value: '12px 16px (상하 12px, 좌우 16px)', role: '내부 여백 구성' },
      { name: 'Typography (Title)', value: 'Pretendard JP Title (14px, SemiBold)', role: '알럿 제목 위계' },
      { name: 'Typography (Message)', value: 'Pretendard JP Body 2 (12px, Regular)', role: '알럿 메시지 본문' }
    ],
    webProps: [
      { name: 'type', type: "'success' | 'info' | 'warning' | 'error'", defaultValue: "'info'", desc: '알럿의 피드백 유형 및 테마 색상 설정' },
      { name: 'title', type: 'string', defaultValue: 'undefined', desc: '알럿 상단에 굵게 노출될 제목 텍스트' },
      { name: 'message', type: 'string', defaultValue: 'required', desc: '알럿 본문에 들어갈 설명 메시지 텍스트' },
      { name: 'isCloseable', type: 'boolean', defaultValue: 'true', desc: "닫기 버튼 제공 여부 (bottom: 하단 footer의 '닫기' 버튼 / inline: 우측 상단 × )" },
      { name: 'onClose', type: '() => void', defaultValue: 'undefined', desc: '닫기 버튼 클릭 시 호출되는 콜백 함수' },
      { name: 'actionLabel', type: 'string', defaultValue: 'undefined', desc: '추가 조치 액션 버튼 텍스트' },
      { name: 'onAction', type: '() => void', defaultValue: 'undefined', desc: '액션 버튼 클릭 시 호출되는 콜백 함수' },
      { name: 'actionLayout', type: "'bottom' | 'inline'", defaultValue: "'bottom'", desc: "액션 버튼 배치 — 'bottom'은 본문 아래 footer 행 우측 정렬(기본), 'inline'은 닫기 버튼과 같은 우측 열에 배치" }
    ],
    csProperties: [
      { name: 'AlertType', type: 'AlertType (Enum)', desc: '알럿 종류 설정 (Success, Info, Warning, Error)' },
      { name: 'Title', type: 'string', desc: '알럿 제목 문자열' },
      { name: 'Message', type: 'string', desc: '상세 알림 내용 본문 문자열' },
      { name: 'IsCloseable', type: 'bool', desc: '닫기(X) 버튼을 화면에 표시할지 여부' },
      { name: 'CloseCommand', type: 'ICommand', desc: '닫기 버튼 클릭 시 실행될 ViewModel 바인딩 커맨드' },
      { name: 'ActionLabel', type: 'string', desc: '액션 실행을 위한 버튼의 텍스트 콘텐츠' },
      { name: 'ActionCommand', type: 'ICommand', desc: '액션 버튼 클릭 시 실행될 ViewModel 바인딩 커맨드' },
      { name: 'ActionPlacement', type: 'AlertActionPlacement (Enum)', desc: '액션 버튼 배치 (Bottom: 본문 하단 footer 우측 정렬 / Inline: 닫기와 같은 우측 열)' }
    ],
    webCode: `// React Alert Component Example
import React from 'react';
import './Alert.css';

export function Alert({ type = 'info', title, message, isCloseable = true, onClose, actionLabel, onAction, actionLayout = 'bottom' }) {
  const action = actionLabel && onAction && (
    <button className="ds-alert-action" onClick={onAction}>{actionLabel}</button>
  );
  const isBottom = actionLayout === 'bottom';
  return (
    <div className={\`ds-alert \${type} layout-\${actionLayout}\`}>
      {/* 상단 행: 아이콘 + 본문 (+ inline일 땐 우측 상단 × · 액션) */}
      <div className="ds-alert-row">
        <div className="ds-alert-icon" />
        <div className="ds-alert-content">
          {title && <div className="ds-alert-title">{title}</div>}
          <div className="ds-alert-message">{message}</div>
        </div>
        {!isBottom && (
          <div className="ds-alert-aside">
            {isCloseable && (
              <button className="ds-alert-close" onClick={onClose} aria-label="Close alert">×</button>
            )}
            {action}
          </div>
        )}
      </div>
      {/* 하단 footer 행(기본): [닫기][액션] 우측 정렬 */}
      {isBottom && (isCloseable || action) && (
        <div className="ds-alert-footer">
          {isCloseable && (
            <button className="ds-alert-close-text" onClick={onClose}>닫기</button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}`,
    csCode: `<!-- C# WPF / XAML Alert Control Template -->
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
                    xmlns:local="clr-namespace:Pintel.DesignSystem.Controls">

    <Style TargetType="{x:Type local:Alert}">
        <Setter Property="Background" Value="#1E2B45"/>
        <Setter Property="BorderThickness" Value="1"/>
        <Setter Property="BorderBrush" Value="#3B82F6"/>
        <Setter Property="Padding" Value="12,16"/>
        <Setter Property="Template">
            <Setter.Value>
                <ControlTemplate TargetType="{x:Type local:Alert}">
                    <Border CornerRadius="6"
                            Background="{TemplateBinding Background}"
                            BorderBrush="{TemplateBinding BorderBrush}"
                            BorderThickness="{TemplateBinding BorderThickness}"
                            Padding="{TemplateBinding Padding}">
                        <Grid>
                            <Grid.ColumnDefinitions>
                                <ColumnDefinition Width="Auto"/>
                                <ColumnDefinition Width="*"/>
                                <ColumnDefinition Width="Auto"/>
                            </Grid.ColumnDefinitions>
                            
                            <!-- Status Icon Accent -->
                            <Path x:Name="IconPath" Grid.Column="0" Margin="0,0,12,0" 
                                  VerticalAlignment="Top" Width="18" Height="18" ... />
                                  
                            <!-- Content Area -->
                            <StackPanel Grid.Column="1" VerticalAlignment="Center">
                                <TextBlock Text="{TemplateBinding Title}" FontWeight="SemiBold" 
                                           FontSize="14" Foreground="#FFFFFF" Margin="0,0,0,4"
                                           Visibility="{TemplateBinding TitleVisibility}"/>
                                <TextBlock Text="{TemplateBinding Message}" FontSize="12" 
                                           Foreground="#CCCCCC" TextWrapping="Wrap"/>
                                           
                                <Button Content="{TemplateBinding ActionLabel}" Margin="0,8,0,0"
                                        Command="{TemplateBinding ActionCommand}"
                                        Visibility="{TemplateBinding ActionVisibility}"/>
                            </StackPanel>
                            
                            <!-- Close Button -->
                            <Button Grid.Column="2" Command="{TemplateBinding CloseCommand}"
                                    Visibility="{TemplateBinding CloseButtonVisibility}"/>
                        </Grid>
                    </Border>
                </ControlTemplate>
            </Setter.Value>
        </Setter>
    </Style>
</ResourceDictionary>`
  },
  'content-badge-default': {
    name: 'Content badge',
    description: '객체나 상태에 메타 데이터 태그나 추가 상태 정보를 부여할 때 사용되는 컴포넌트입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '콘텐츠 배지(Content badge)는 지점 정보, 장비 목록 등 대시보드 내 리스트나 카드에서 부가적인 분류 태그나 경고/정상 상태 등을 시각적으로 라벨링하여 가독성을 높여줍니다. 전면 아이콘과 후면 아이콘 슬롯을 활성화하여 닫기 액션이나 다양한 식별 심볼을 병기할 수 있습니다. 영상 스냅샷의 재생 진입 버튼은 Play button(play-button-default)을 참고하세요.',
    properties: [
      {
        name: 'color',
        title: '색상 테마',
        type: 'string',
        conditions: [
          { condition: "Neutral: 회색조 비활성/태그" },
          { condition: "Accent: 핀텔 브랜드 컬러 강조 배지" }
        ]
      },
      {
        name: 'size',
        title: '크기',
        type: 'string',
        conditions: [
          { condition: "xs (11px/줄 14 · 세로 패딩 0 · 좌우 6 · 테두리 2 → 높이 16): 높이 24 목록 행 안의 부가 속성 표식(PTZ 같은 능력 · 종류) — 상태 · 등급 · 건수에는 쓰지 않음 · 누를 수 있는 배지에 쓰지 않음(16px 클릭 대상) · EventBadge 는 받지 않음(2026-11-04)" },
          { condition: "sm (11px/줄 14 · 세로 패딩 2 · 테두리 2 → 높이 20): 밀집 그리드·테이블 셀 등 조밀한 영역" },
          { condition: "default (12px/줄 16 · 세로 패딩 2 · 테두리 2 → 높이 22): 기본값. shadcn Badge 기본 규격과 동일. 카드·폼·필터 등 일반 UI" },
          { condition: "lg (14px/줄 20 · 세로 패딩 4 · 좌우 패딩 12 · 테두리 2 → 높이 30): 영상 오버레이·헤더 등 단독 노출되어 멀리서 읽는 영역" },
          { condition: "⚠ lg 만 글자가 한 단 큽니다(14px) — sm·default 는 세로 패딩만 다른 shadcn 방식이고, lg 는 \"멀리서 읽는다\"는 목적 때문에 글자를 키운 의도적 이탈입니다. 세로 4 · 좌우 12 로 바꿔 높이는 30 입니다(pill 곱면 대미 좌우가 너무 좁아 보이는 것을 고침)" },
          { condition: "⚠ 높이를 고정하지 않습니다 — 높이는 세로 패딩이 정합니다(shadcn 형식, 2026-08-10 재정의). 좌우 패딩은 단계별(xs 6 · 나머지 8 — BADGE_SIZE.px)이며 너비만 콘텐츠에 맞춰 가변합니다." }
        ]
      },
      {
        name: 'gap',
        title: '나열 간격',
        type: 'string',
        conditions: [
          { condition: "Badge를 여러 개 나열할 때 간격을 일정하게 사용" },
          { condition: "XSmall · Small: 6px 권장" },
          { condition: "Medium: 8px (Spacing 08) 권장" }
        ]
      },
      {
        name: 'leadingIcon',
        title: '전면 아이콘 여부',
        type: 'boolean',
        conditions: [
          { condition: "True: 라벨 앞 상태/카테고리 아이콘 노출" },
          { condition: "False: 아이콘 숨김" }
        ]
      },
      {
        name: 'trailingIcon',
        title: '후면 아이콘 여부',
        type: 'boolean',
        conditions: [
          { condition: "True: 라벨 뒤 제거 버튼 또는 닫기 아이콘 노출" },
          { condition: "False: 아이콘 숨김" }
        ]
      },
      {
        name: 'padding',
        title: '내부 여백',
        type: 'SpacingMap',
        spacingMap: true,
        conditions: [
          { condition: "가로: xs 6px (Spacing 06) · sm · default · lg 8px (Spacing 08) — BADGE_SIZE.px(shadcn px-2 는 sm · default · lg)" },
          { condition: "세로: xs 0 · sm·default 2px (Spacing 02) · lg 8px (Spacing 08) — 이 값이 높이를 정합니다" }
        ]
      },
      {
        name: 'border-radius',
        title: '테두리 반경',
        type: 'string',
        conditions: [
          { condition: "6px" }
        ]
      }
    ],
    webProps: [
      { name: 'color', type: "'neutral' | 'accent'", defaultValue: "'accent'", desc: '배지 색상 테마' },
      { name: 'leadingIcon', type: "boolean", defaultValue: "false", desc: '전면 아이콘 노출 여부' },
      { name: 'trailingIcon', type: "boolean", defaultValue: "false", desc: '후면 아이콘 노출 여부' }
    ],
    webCode: `// React Content Badge Component Example
import React from 'react';
import './ContentBadge.css';

export function ContentBadge({ color = 'accent', leadingIcon, trailingIcon, label, onRemove }) {
  const isAccent = color === 'accent';
  return (
    <div className={\`ds-content-badge \${isAccent ? 'accent' : 'neutral'}\`}>
      {leadingIcon && (
        <span className="ds-content-badge-icon leading">
          <span className="dot" />
        </span>
      )}
      <span className="ds-content-badge-label">{label}</span>
      {trailingIcon && (
        <button type="button" className="ds-content-badge-icon trailing" onClick={onRemove}>
          ×
        </button>
      )}
    </div>
  );
}`,
    csProperties: [
      { name: 'ContentBadge.ColorMode', type: 'ColorModeEnum', desc: '배지의 색상 모드(Neutral, Accent)' },
      { name: 'ContentBadge.HasLeadingIcon', type: 'bool', desc: '전면 아이콘 가시성 여부' },
      { name: 'ContentBadge.HasTrailingIcon', type: 'bool', desc: '후면 아이콘 가시성 여부' }
    ],
    csCode: `<!-- C# WPF / XAML Content Badge Custom Control Template -->
<Style TargetType="{x:Type controls:ContentBadge}">
    <Setter Property="Background" Value="rgba(0, 194, 255, 0.08)"/>
    <Setter Property="BorderBrush" Value="rgba(0, 194, 255, 0.4)"/>
    <Setter Property="BorderThickness" Value="1"/>
    <Setter Property="Padding" Value="8,4"/>
    <Setter Property="CornerRadius" Value="6"/>
    <Setter Property="Template">
        <Setter.Value>
            <ControlTemplate TargetType="{x:Type controls:ContentBadge}">
                <Border Background="{TemplateBinding Background}"
                        BorderBrush="{TemplateBinding BorderBrush}"
                        BorderThickness="{TemplateBinding BorderThickness}"
                        CornerRadius="{TemplateBinding CornerRadius}"
                        Padding="{TemplateBinding Padding}">
                    <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                        <!-- Leading Icon -->
                        <ContentPresenter x:Name="LeadingIconPresenter" 
                                          Content="{TemplateBinding LeadingIcon}"
                                          Visibility="{TemplateBinding LeadingIconVisibility}"/>
                        
                        <!-- Text Label -->
                        <TextBlock Text="{TemplateBinding Label}" 
                                   Foreground="{TemplateBinding Foreground}"
                                   Margin="4,0" VerticalAlignment="Center"/>
                        
                        <!-- Trailing Icon / Close Button -->
                        <Button x:Name="CloseButton" 
                                Command="{TemplateBinding CloseCommand}"
                                Visibility="{TemplateBinding TrailingIconVisibility}"/>
                    </StackPanel>
                </Border>
            </ControlTemplate>
        </Setter.Value>
    </Setter>
</Style>`
  },
  'play-button-default': {
    name: 'Play button',
    description: '영상 스냅샷(썸네일) 위에 올라오는 원형 재생 버튼 오버레이입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '재생 버튼(Play button)은 관제 영상 스냅샷/썸네일 위에 중앙 정렬로 올라오는 원형 재생 진입 버튼입니다. 클릭하면 해당 채널의 실시간/녹화 영상 재생으로 이동합니다. 프로스트 화이트 원 + Primary(#0066FF) 재생 삼각형으로 구성하며, 어떤 스냅샷 위에서도 잘 보이도록 어두운 스크림(rgba(0,0,0,0.18))을 함께 사용합니다. 재생 중에는 pause 아이콘으로 전환됩니다.',
    properties: [
      {
        name: 'size',
        title: '크기 (Size)',
        type: 'enum',
        conditions: [
          { condition: 'Small 40px: 리스트 썸네일·조밀한 그리드' },
          { condition: 'Medium 56px: 기본값. 카드/패널 미리보기' },
          { condition: 'Large 72px: 단독 히어로·상세 뷰. 아이콘 크기는 지름의 약 42%' },
        ],
      },
      {
        name: 'button',
        title: '버튼 (Button)',
        type: 'string',
        conditions: [
          { condition: '원형 프로스트 화이트: background rgba(255,255,255,0.92)+blur(4px), 그림자 0 4px 14px rgba(0,0,0,0.28)' },
          { condition: '아이콘: Primary(#0066FF) play 삼각형(재생 중 pause). 광학 중심 위해 우측 미세 오프셋' },
          { condition: '호버: 원 100% 불투명 + scale 1.06 + 그림자 강화(0.16s ease)' },
        ],
      },
      {
        name: 'thumbnail',
        title: '썸네일 (Thumbnail)',
        type: 'ReactNode',
        conditions: [
          { condition: '16:9 스냅샷, radius 10px, 어두운 스크림(rgba(0,0,0,0.18))으로 버튼 대비 확보' },
          { condition: '선택: 좌상단 상태 라벨(LIVE 등) 오버레이 병기 가능' },
        ],
      },
    ],
    code: `// 영상 스냅샷 위 재생 버튼 오버레이\n<div className="video-thumb">\n  <img src={snapshotUrl} alt="" />\n  <div className="scrim" />\n  <button className="play-button" onClick={playChannel}>\n    <Icon name={playing ? 'pause' : 'play'} size={24} color="#0066FF" />\n  </button>\n</div>`,
  },
  'list-cell-default': {
    name: 'List cell',
    description: '리스트 셀(List cell)은 수직 리스트 안에서 반복되는 가장 기초적인 행 단위 컴포넌트입니다. 왼쪽의 아이콘/체크박스 등의 Leading 영역, 제목과 설명의 텍스트 영역, 오른쪽의 부가 정보나 액션의 Trailing 영역으로 구성됩니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '주로 CCTV 리스트, 이벤트 이력, 설정 목록 등에서 각 개별 정보를 표시할 때 사용하며, 핀텔 디자인 가이드를 준수하여 텍스트의 정렬과 여백을 규격화했습니다.',
    designTokens: [
      { name: 'Height (Default)', value: '56px', role: '셀의 기본 세로 크기' },
      { name: 'Padding (Container)', value: '12px 16px', role: '셀 내부 상하좌우 여백' },
      { name: 'Font Size (Label)', value: '14px', role: '주요 텍스트의 크기' },
      { name: 'Font Color (Description)', value: '#888888', role: '부연 설명 텍스트 색상' },
      { name: 'Border (Divider)', value: '1px solid #2e2e2e', role: '하단 경계선 색상' }
    ],
    webProps: [
      { name: 'leading', type: 'ReactNode', defaultValue: 'undefined', desc: '좌측 정렬 영역에 들어갈 아이콘 또는 컴포넌트' },
      { name: 'label', type: 'string', defaultValue: 'required', desc: '메인 텍스트 제목' },
      { name: 'description', type: 'string', defaultValue: 'undefined', desc: '하단 부연 설명 텍스트' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', desc: '우측 정렬 영역에 들어갈 텍스트 또는 퀵 액션' },
      { name: 'divider', type: 'boolean', defaultValue: 'true', desc: '하단 구분선 노출 여부' }
    ],
    webCode: `// React ListCell 컴포넌트 예제
import React from 'react';

export function ListCell({ leading, label, description, trailing, divider = true }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      backgroundColor: '#1a1a1a',
      fontFamily: 'Pretendard JP, sans-serif'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        minHeight: '56px',
        boxSizing: 'border-box'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          {leading && <div style={{ display: 'flex', alignItems: 'center' }}>{leading}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff' }}>{label}</span>
            {description && <span style={{ fontSize: '12px', color: '#888888' }}>{description}</span>}
          </div>
        </div>
        {trailing && <div style={{ display: 'flex', alignItems: 'center', color: '#aaaaaa' }}>{trailing}</div>}
      </div>
      {divider && <div style={{ height: '1px', backgroundColor: '#2e2e2e', margin: '0 16px' }} />}
    </div>
  );
}`,
    csProperties: [
      { name: 'ListCell.Leading', type: 'object', desc: '좌측 영역의 컨텐츠 바인딩' },
      { name: 'ListCell.Label', type: 'string', desc: '메인 타이틀 문자열' },
      { name: 'ListCell.Description', type: 'string', desc: '하단 상세 설명 문자열' },
      { name: 'ListCell.Trailing', type: 'object', desc: '우측 영역의 컨텐츠 바인딩' },
      { name: 'ListCell.HasDivider', type: 'bool', desc: '하단 디바이더선 표시 여부' }
    ]
  },
  'list-card-default': {
    name: 'List card',
    description: '리스트 카드(List card)는 리스트 셀에 비해 더 풍부한 정보를 담을 수 있는 카드 형태의 컴포넌트입니다. 썸네일 이미지, 다양한 텍스트 라인(Heading, Caption, Extra caption), 그리고 상단/하단/좌측/우측의 다목적 컨텐츠 영역을 지원합니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '주로 차량 번호 인식 이벤트, 지능형 선별 관제에서 검지된 객체 정보(차량, 사람)를 이미지 썸네일과 함께 그리드나 리스트 형식으로 표출할 때 핵심적으로 사용됩니다.',
    designTokens: [
      { name: 'Border Radius (Container)', value: '8px', role: '전체 외곽선의 둥글기 값' },
      { name: 'Background (Container)', value: '#1a1a1a', role: '카드 기본 다크 테마 배경 색상' },
      { name: 'Width (Thumbnail)', value: '80px', role: '이미지 썸네일의 고정 너비' },
      { name: 'Font Size (Heading)', value: '14px', role: '헤딩 텍스트의 크기 및 Bold 적용' },
      { name: 'Font Color (Caption)', value: '#888888', role: '캡션 및 추가 캡션 텍스트 색상' }
    ],
    webProps: [
      { name: 'thumbnail', type: 'string', defaultValue: 'undefined', desc: '썸네일 이미지 URL' },
      { name: 'leading', type: 'ReactNode', defaultValue: 'undefined', desc: '좌측 영역 아이콘 또는 체크박스 등' },
      { name: 'heading', type: 'string', defaultValue: 'required', desc: '핵심 타이틀' },
      { name: 'caption', type: 'string', defaultValue: 'undefined', desc: '보조 설명' },
      { name: 'extraCaption', type: 'string', defaultValue: 'undefined', desc: '추가 설명' },
      { name: 'topContent', type: 'ReactNode', defaultValue: 'undefined', desc: '상단 뱃지 또는 레이블 영역' },
      { name: 'trailing', type: 'ReactNode', defaultValue: 'undefined', desc: '우측 퀵 액션 버튼 영역' },
      { name: 'bottomContent', type: 'ReactNode', defaultValue: 'undefined', desc: '하단 메타 텍스트 또는 꼬리말 영역' }
    ],
    webCode: `// React ListCard 컴포넌트 예제
import React from 'react';

export function ListCard({
  thumbnail,
  leading,
  heading,
  caption,
  extraCaption,
  topContent,
  trailing,
  bottomContent
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      border: '1px solid #2e2e2e',
      padding: '12px',
      boxSizing: 'border-box',
      fontFamily: 'Pretendard JP, sans-serif'
    }}>
      {/* Top Content */}
      {topContent && (
        <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
          {topContent}
        </div>
      )}

      {/* Main Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Leading Content */}
        {leading && <div style={{ display: 'flex', alignItems: 'center' }}>{leading}</div>}

        {/* Thumbnail */}
        {thumbnail && (
          <div style={{
            width: '80px',
            height: '60px',
            borderRadius: '4px',
            overflow: 'hidden',
            backgroundColor: '#2b2b2b'
          }}>
            <img src={thumbnail} alt={heading} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}

        {/* Text Contents */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff' }}>{heading}</span>
          {caption && <span style={{ fontSize: '12px', color: '#888888' }}>{caption}</span>}
          {extraCaption && <span style={{ fontSize: '11px', color: '#aaaaaa' }}>{extraCaption}</span>}
        </div>

        {/* Trailing Content */}
        {trailing && <div style={{ display: 'flex', alignItems: 'center' }}>{trailing}</div>}
      </div>

      {/* Bottom Content */}
      {bottomContent && (
        <div style={{ marginTop: '8px', borderTop: '1px solid #2e2e2e', paddingTop: '8px' }}>
          {bottomContent}
        </div>
      )}
    </div>
  );
}`,
    csProperties: [
      { name: 'ListCard.Thumbnail', type: 'ImageSource', desc: '썸네일 이미지 소스' },
      { name: 'ListCard.Leading', type: 'object', desc: '좌측 컨텐츠 영역' },
      { name: 'ListCard.Heading', type: 'string', desc: '메인 헤딩 문자열' },
      { name: 'ListCard.Caption', type: 'string', desc: '서브 캡션 문자열' },
      { name: 'ListCard.ExtraCaption', type: 'string', desc: '추가 캡션 문자열' },
      { name: 'ListCard.TopContent', type: 'object', desc: '상단 영역 바인딩' },
      { name: 'ListCard.Trailing', type: 'object', desc: '우측 영역 바인딩' },
      { name: 'ListCard.BottomContent', type: 'object', desc: '하단 영역 바인딩' }
    ]
  },
  'action-area-default': {
    name: 'Action area',
    description: '확정·취소·보조 액션을 한 줄로 묶는 결정 영역입니다. 순서를 컴포넌트가 정합니다 — [보조 액션] [확정] [취소] 이고 확정이 왼쪽입니다. 화면이 순서를 바꿀 수 없는 것이 이 공용의 존재 이유입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '패널·모달·팝업 바닥에서 "이제 정하세요" 를 말하는 자리입니다. 공용이 생기기 전에는 화면 14곳이 이 묶음을 저마다 조립했고 그중 3곳이 순서를 반대로 놨습니다(취소 → 적용 · 취소 → 확인). 취소 변형도 outline 과 secondary 로 갈렸습니다. 반면 gap 은 14곳 전부 SP[8] 이었습니다 — 사람이 눈으로 검산할 수 있는 것은 이미 지켜졌고, 지켜지지 않은 것은 순서처럼 한 화면만 보고는 어긋난 줄 모르는 것이었습니다. 그래서 이 공용이 담는 것도 그쪽입니다.',
    designTokens: [
      { name: 'Gap', value: 'SP[8] (8px)', role: '버튼 사이 간격 — 축입니다. 화면 14곳이 이미 전부 이 값이었습니다' },
      { name: 'Confirm', value: "Button variant='default'", role: '확정 — 채운 Primary' },
      { name: 'Cancel', value: "Button variant='outline'", role: '취소 — 테두리만. 제품 dsBtnDialog 와 같은 성질입니다' },
      { name: 'Size', value: "'xs'(24) | 'sm'(32)", role: '공용 Button 의 size 축을 그대로 넘깁니다' },
      { name: 'Divider', value: 'SEM.line.divider', role: '패널 바닥에 붙을 때의 위쪽 구분선(선택)' }
    ],
    webProps: [
      { name: 'confirm', type: '{ label, onClick, disabled, variant }', defaultValue: '—', desc: '확정 액션. variant 기본은 default 이며 destructive 는 되돌릴 수 없는 작업에만 씁니다' },
      { name: 'cancel', type: '{ label, onClick, disabled }', defaultValue: '—', desc: "취소 액션. variant 는 항상 outline 입니다(호출부가 못 바꿉니다)" },
      { name: 'hint', type: 'ReactNode', defaultValue: 'undefined', desc: '좌측 보조 문구. marginRight:auto 로 버튼 묶음을 오른쪽으로 밉니다' },
      { name: 'children', type: 'ReactNode', defaultValue: 'undefined', desc: '보조 액션(초기화 등) — 확정 **앞**에 놓입니다' },
      { name: 'size', type: "'xs' | 'sm'", defaultValue: "'sm'", desc: '버튼 크기' },
      { name: 'divider', type: 'boolean', defaultValue: 'false', desc: '위쪽 구분선' }
    ],
    csProperties: [
      { name: 'StackPanel Orientation', type: 'Horizontal', desc: 'HorizontalAlignment="Right" — 제품 다이얼로그 6종이 모두 이 형태입니다' },
      { name: 'okBtn', type: 'SimpleButton', desc: 'IsDefault="True" · Style="{StaticResource Pintel.Button.Default}" — **앞에** 옵니다' },
      { name: 'cancelBtn', type: 'SimpleButton', desc: 'IsCancel="True" · Style="{StaticResource Pintel.Button.Outline}"' }
    ],
    behavior: '확정이 왼쪽입니다. 근거 둘이 같은 말을 합니다 — 우리 규칙(DESIGN.md 「Screen assembly」: 확인이 왼쪽 · 확인 default · 취소 outline)과 제품 소스(다이얼로그 6종이 전부 okBtn 다음 cancelBtn 이고 주석도 「우측정렬 [확인 primary / 취소 ghost]」 · UserSeverityWindow.xaml:335 외)입니다. 확정·취소는 children 이 아니라 prop 으로 받습니다 — children 으로 받으면 호출부가 순서를 정하게 되고, 그러면 공용이 생기기 전과 똑같이 갈립니다. 보조 액션(초기화·건너뛰기)은 확정 앞이며(제품 ColumnSettingForm 의 [초기화 / 확인 / 취소]), ⚠ 이것을 cancel 자리에 넣지 마세요 — 취소가 아니라 세 번째 행위라서 「누르면 창이 닫힌다」는 잘못된 기대를 만듭니다. ⚠ 여백·배경은 이 묶음의 성질이 아니라 감싸는 패널의 성질이라 style 로 넘겨받습니다(실제로 14곳의 padding 이 전부 다릅니다). ⚠ 높이를 정하지 않습니다 — 버튼 size 가 정합니다.',
    usage: '패널·모달·팝업 바닥의 확정 영역에 사용합니다. 버튼이 하나뿐이면(확정만) cancel 을 생략하세요. 공용 Button 을 직접 나열해 이 묶음을 흉내 내지 마세요 — 그 자리에서만 순서와 변형이 갈립니다.',
    webCode: `import { ActionArea } from '../ds';

// 확정 + 취소 — 순서는 공용이 정합니다(확정이 왼쪽)
// 여백은 감싸는 패널의 성질이라 style 로 넘깁니다(예: style={{ padding: SPACE.gutter }})
<ActionArea
  hint="표시=숨김이면 알람 등급은 적용되지 않아요"
  confirm={{ label: '확인', onClick: save }}
  cancel={{ label: '취소', onClick: close }}
  divider
/>

// 보조 액션은 children — 확정 앞에 놓입니다
<ActionArea size="xs" confirm={{ label: '적용', onClick: close }}>
  <Button variant="outline" size="xs" onClick={reset}>초기화</Button>
</ActionArea>`,
    csCode: `<!-- 제품 다이얼로그와 같은 형태 — okBtn 이 앞, cancelBtn 이 뒤 -->
<StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
    <Button Style="{StaticResource Pintel.Button.Default}" Content="확인" IsDefault="True"
            Height="{StaticResource Pintel.Control.Sm}" Margin="{StaticResource Pintel.Space.08.Right}"/>
    <Button Style="{StaticResource Pintel.Button.Outline}" Content="취소" IsCancel="True"
            Height="{StaticResource Pintel.Control.Sm}"/>
</StackPanel>`
  },
  'toast-default': {
    name: 'Toast',
    description: '화면의 특정 위치에 플로팅 형태로 표시되어, 사용자의 조작에 대한 즉각적인 피드백이나 간단한 시스템 상태 메시지를 알려주는 일시적 알림 컴포넌트입니다.',
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'web', label: 'Web' },
      { id: 'cs', label: 'Cs' }
    ],
    overview: '토스트(Toast)는 화면 상단 중앙이나 우측 하단 등에 일정 시간 동안 나타났다 자동으로 사라지는 경량 알림 컴포넌트입니다. 화면 흐름을 방해하지 않는 비침입성(Non-disruptive) 설계가 특징이며, 좌측의 상태별 의미 아이콘(Leading Icon)과 메시지(Message)를 결합하여 상태 변화를 명확하게 지시합니다.',
    designTokens: [
      { name: 'Padding', value: '10px 16px', role: '토스트 내부 패딩' },
      { name: 'Height', value: '최소 40px', role: '토스트 높이 규격' },
      { name: 'Border Radius', value: '8px', role: '토스트 테두리 곡률' },
      { name: 'Elevation', value: '0px 4px 12px rgba(0,0,0,0.15)', role: '공중에 떠 있는 효과를 위한 그림자' }
    ],
    webProps: [
      { name: 'type', type: "'neutral' | 'success' | 'warning' | 'error'", defaultValue: "'neutral'", desc: '토스트 유형 및 상태 테마' },
      { name: 'message', type: 'string', defaultValue: "''", desc: '출력할 피드백 메시지 텍스트' },
      { name: 'showIcon', type: 'boolean', defaultValue: 'true', desc: '좌측 상태 아이콘 표시 여부' }
    ],
    csProperties: [
      { name: 'Toast.Type', type: 'ToastType (Enum)', desc: '토스트 메시지 유형 지정' },
      { name: 'Toast.Message', type: 'string', desc: '토스트에 표시할 문자열 바인딩' },
      { name: 'Toast.ShowIcon', type: 'bool', desc: '좌측 상태 아이콘 보이기 속성' }
    ],
    behavior: '토스트는 사용자가 확인 버튼을 누르지 않아도 약 3초에서 5초 이내에 모션 애니메이션과 함께 자동으로 페이드아웃되어 사라집니다. 교통 관제 대시보드 화면에서는 여러 알림이 겹쳐서 표시될 경우 아래에서 위로(혹은 위에서 아래로) 순차적으로 적층(Stacking)되어 나열되는 것이 원칙입니다.',
    usage: '데이터 수동 동기화 완료 알림, 장비 연결 성공/실패 팝업 피드백, 설정값 임시 저장 등 사용자의 실시간 작업에 대한 빠른 안내가 필요할 때 사용합니다.',
    webCode: `// React Toast Component Example
import React, { useEffect } from 'react';
import './Toast.css';

export function Toast({ type = 'neutral', message, showIcon = true, duration = 3000, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={\`ds-toast \${type}\`}>
      {showIcon && <div className="ds-toast-icon" />}
      <span className="ds-toast-message">{message}</span>
    </div>
  );
}`,
    csCode: `<!-- C# WPF / XAML Toast Control Template -->
<Style TargetType="{x:Type local:Toast}">
    <Setter Property="Background" Value="#707580"/>
    <Setter Property="BorderThickness" Value="0"/>
    <Setter Property="Padding" Value="16,10"/>
    <Setter Property="Template">
        <Setter.Value>
            <ControlTemplate TargetType="{x:Type local:Toast}">
                <Border Background="{TemplateBinding Background}"
                        CornerRadius="8"
                        Padding="{TemplateBinding Padding}"
                        Effect="{StaticResource DropShadowEffectLarge}">
                    <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                        <ContentPresenter x:Name="LeadingIcon" Margin="0,0,8,0" Visibility="Collapsed"/>
                        <TextBlock Text="{TemplateBinding Message}" Foreground="#FFFFFF" VerticalAlignment="Center"/>
                    </StackPanel>
                </Border>
            </ControlTemplate>
        </Setter.Value>
    </Setter>
</Style>`
  },
  'intersection-overview-default': {
    name: '스마트 교차로 개요 (Smart Intersection Overview)',
    description: '교차로 내 차량, 보행자 등의 교통 객체를 실시간 감지/분석하여 최적의 신호 효율을 구축하기 위한 가이드라인입니다.',
    overview: '스마트 교차로 서비스는 교차로에 접근하는 방향별 교통량을 수집하고 대기행렬 길이를 산출하여 교통 신호 운영체계를 최적화하는 데 기여합니다. CCTV 영상 분석 엔진에서 검출한 교통 정보를 시각적으로 직관적으로 가시화하는 것이 중요합니다.',
    usage: '스마트 교차로 모듈의 전반적인 레이아웃 및 맵 매핑 기준에 적용합니다.'
  },
  'intersection-overlay-default': {
    name: 'CCTV 감지 영역 오버레이 (CCTV Detection Overlay)',
    description: '실시간 CCTV 영상 프레임 위에 딥러닝 감지 엔진이 찾아낸 차량, 보행자 등의 바운딩 박스를 중첩 표시하는 오버레이 컴포넌트입니다.',
    overview: 'CCTV 화면 내 교통 객체의 탐지 여부를 실시간으로 보여줍니다. 각 객체 유형에 따라 핀텔 고유의 상태 색상 및 테두리 두께 규격을 사용하여 가독성을 보장하고, 화면 전환이나 랙 발생 시에도 떨림 현상이 없도록 모션을 매끄럽게 처리합니다.',
    behavior: '사용자는 오버레이 스위치를 눌러 차량(Car), 버스(Bus), 보행자(Pedestrian) 등의 객체 타입별 바운딩 박스를 개별적으로 켜고 끌 수 있습니다.',
    usage: '실시간 영상 분석 페이지 및 스마트 모니터링 화면에서 CCTV 피드 제어에 사용됩니다.',
    webCode: `// React CCTV Detection Overlay Component Example\nimport React, { useState } from 'react';\n\nexport function CCTVOverlay({ streamUrl, showCar = true, showBus = true, showPed = true }) {\n  return (\n    <div className="cctv-overlay-container">\n      <video src={streamUrl} autoPlay loop muted />\n      <svg className="detection-boxes-layer">\n        {showCar && <rect x="50" y="80" width="120" height="80" className="box-car" />}\n        {showBus && <rect x="220" y="40" width="200" height="140" className="box-bus" />}\n        {showPed && <rect x="450" y="110" width="40" height="90" className="box-pedestrian" />}\n      </svg>\n    </div>\n  );\n}`
  },
  'signal-queue-default': {
    name: '신호 대기 행렬 인디케이터 (Signal Queue Indicator)',
    description: '교차로 차선별 신호등 상태와 대기 중인 차량의 대기행렬 길이를 실시간 수치 및 상태 게이지로 보여주는 UI입니다.',
    overview: '현재 신호 상태(적색/녹색)와 연동되어 차선별 대기 차량 수 및 대기 행렬 길이(미터 단위)를 실시간 업데이트하여 표현합니다. 위험 수준의 대기 행렬이 지속될 시에는 경고(Cautionary/Native) 상태 색상이 적용됩니다.',
    usage: '스마트 교차로 혼잡도 요약 패널 및 모니터링 대시보드 사이드바에 탑재됩니다.',
    webCode: `// React Signal Queue Indicator Component Example\nimport React from 'react';\n\nexport function SignalQueue({ laneName, signal = 'red', queueLengthMeters = 0, vehicleCount = 0 }) {\n  const isWarning = queueLengthMeters > 50;\n  return (\n    <div className="signal-queue-row">\n      <div className="lane-info">{laneName}</div>\n      <div className={\`signal-light \${signal}\`} />\n      <div className="queue-bar-container">\n        <div \n          className={\`queue-bar \${isWarning ? 'warning' : 'normal'}\`} \n          style={{ width: \`\${Math.min(100, queueLengthMeters)}%\` }} \n        />\n      </div>\n      <div className="queue-text">{queueLengthMeters}m ({vehicleCount}대)</div>\n    </div>\n  );\n}`
  },
  'traffic-flow-default': {
    name: '교통량 흐름 차트 (Traffic Flow Chart)',
    description: '시간대별 차량 교통량(직진, 좌회전, 우회전) 및 보행자 통행량을 혼합 막대/선 차트로 시각화하는 위젯입니다.',
    overview: '교차로 분석 데이터의 핵심인 시간별 교통 트렌드를 시각화합니다. 핀텔의 Primary Color를 메인으로 하고 보조 지표는 대비되는 뉴트럴 톤으로 배치하여 핵심 트렌드가 한눈에 파악되도록 정밀 조정합니다.',
    usage: '스마트 교차로 지점별 데이터 분석 및 리포트 화면에 고정식 위젯으로 활용됩니다.',
    webCode: `// React Traffic Flow Chart component mock\nimport React from 'react';\n\nexport function TrafficFlowChart({ data }) {\n  return (\n    <div className="traffic-chart-card">\n      <h3>시간별 통행량 트렌드</h3>\n      {/* SVG or Canvas render block */}\n    </div>\n  );\n}`
  },
  'selective-overview-default': {
    name: '선별관제 개요 (Selective Control Overview)',
    description: '수많은 관제 화면 중 위험 상황이나 특정 감지 규칙을 위반한 이벤트 화면만 자동 선별하여 관제 요원에게 노출하는 스마트 시스템 가이드입니다.',
    // ⚠ 이 페이지는 **화면 한 장에서 시작합니다**(2026-09-30, 오너 지시 「메인 화면으로 크게 보여주고 상세로 들어가는 UIUX」).
    //   Anatomy 자리에 실제 화면(library-selective-ai)을 설계 크기로 그려 본문 폭에 맞춰 축소해 띄우고,
    //   그 카드를 누르면 화면 예시로 들어갑니다. 그 아래가 거기서 갈라지는 공용·다른 화면입니다.
    //   ⚠ 전에 여기 있던 「룰 엔진」 목업(빨간 점선 + Intrusion Triggered)은 **제품에 없는 그림**이었고
    //     색도 선별관제 3밴드가 아니라 T.error 였습니다 — 개요가 그 도메인에 없는 시각 언어를 가르치고 있었습니다.
    overview: '지능형 영상 분석 시스템을 활용하여 이상 행동(쓰러짐, 침입, 배회 등)이나 수색 대상 객체가 포착되었을 때 관제 요원이 가장 빠르게 대응할 수 있는 화면 배치를 구성하는 가이드라인을 제공합니다. 이 페이지는 실제 화면 「선별관제 — AI 판정 표출」에서 시작합니다 — 아래 미리보기를 누르면 그 화면의 실제 크기와 동작 설명으로 들어가고, 그다음 절에서 그 화면을 이루는 공용과 같은 도메인의 다른 화면으로 갈라집니다.',
    // behavior — 이 도메인의 **축 요약 + 정본 가리키기**입니다(형제 항목 event-badge·ai-verdict-badge 와 같은 자리).
    //   ⚠ 동작 규칙을 여기 **복사하지 마세요.** 선별관제 동작의 단일 출처는 `src/data/templates.js` 의
    //     `selectiveInteractions` 이고(두 화면이 같은 코드라 한 번만 적습니다), MCP `get_component` 가 그것을 실어 보냅니다.
    //     복사본은 정본이 바뀌어도 조용히 낡습니다 — 실제로 그 함수가 생기기 전에는 두 화면에 복제돼 이미 어긋나 있었습니다.
    //   ⚠ 초·px 를 타이핑하지 않습니다(같은 이유 — 코드가 바뀌면 조용히 낡습니다). 값이 필요하면 상수를 가리킵니다.
    behavior: '동작 규칙(도착 → 분석 → 판정 → 주목, 선택·상세 연동, 모션 저감)은 여기 옮겨 적지 않습니다 — 단일 출처는 화면 예시 「선별관제 모니터링(운영 중)」·「선별관제 — 이벤트 상세」의 interactions 이고(templates.js 의 selectiveInteractions), 두 화면이 같은 코드라 한 번만 적혀 있습니다. 이 페이지가 정하는 것은 그 위의 축 셋입니다. ① 상태는 채널을 하나씩 나눠 씁니다 — 선택 = 표면 · 주목 = 테두리 · 분석 중 = 썸네일 안(DESIGN.md 「한 요소의 상태는 채널을 하나씩 나눠 쓴다」). 자리가 겹치면 색을 달리해도 같은 종류의 표시로 읽히고, 실제로 선택과 주목이 둘 다 테두리였을 때 파랑 테두리가 나란히 서서 구분되지 않았습니다. ② 위험 단계 색은 선별관제 3밴드 공용 팔레트 하나만 씁니다(src/data/event-severity.js 의 EVENT_BADGE_SEV — 사이드바·칩·카드·배지가 같은 값을 봅니다). 연결 상태 같은 일반 상태는 표준 상태 토큰(positive·cautionary·error)을 그대로 두고 두 팔레트를 섞지 않습니다. ③ 등급을 색 하나로 말하지 않습니다 — 한글 라벨을 항상 병기하고 굵기 축이 한 번 더 겹칩니다(색각 이상·흑백 출력에서도 위계가 남습니다).',
    usage: '선별관제 서비스 화면 설계 및 이벤트 모니터링 센터 구축 기준이 됩니다.'
  },
  'detected-targets-default': {
    name: '관심 객체 감지 리스트 (Detected Target List)',
    description: '수색 조건(성별, 의상 색상, 가방 소지 여부 등)에 일치하는 대상이 감지되었을 때 해당 스냅샷과 시간 정보를 실시간 갱신하는 피드형 리스트입니다.',
    // ⚠ 이 두 줄은 **구현에 없는 동작을 설명하고 있었습니다**(2026-09-30 정정).
    //   overview: 「스냅샷은 호버 시 줌 애니메이션 효과와 함께 확대 보기가 지원됩니다」 — 확대 보기도 호버 줌도 없습니다.
    //   behavior: 「리스트 상단에 슬라이드-인 애니메이션이 작동하며」 — 애니메이션이 없습니다(새 건은 즉시 꽂힙니다).
    //   **문서를 구현에 맞췄습니다(㉠).** 반대로 애니메이션을 넣는 것은 기능 추가이고, 넣으면 계약이 둘 따라붙습니다 —
    //   ① JS 가 「언제 나타날지」를 정하면 전역 CSS 저감이 닿지 않아 `prefersReducedMotion()`(src/ds/useReducedMotion.js)을
    //   스스로 봐야 하고 ② 지속 시간이 그 애니메이션 주기의 정수배여야 합니다(아니면 마지막 바퀴가 도중에 잘립니다).
    //   둘 다 오너가 결정할 일이라 여기서는 사실을 적는 데까지만 했습니다.
    overview: '검출된 객체의 식별 정보(대상 이름·장비 ID·감지 시각)를 피드 리스트로 보여 줍니다. 최신 건이 리스트 맨 위이고 아래로 갈수록 과거이며, 일정 건수를 넘으면 가장 오래된 건이 밀려납니다. 등급은 항목 왼쪽 세로 띠 색과 대상 이름 글자로 함께 말합니다(색 하나로만 말하지 않습니다). ⚠ 섬네일 자리는 현재 「자리표시 글리프」입니다 — 실제 스냅샷 이미지·확대 보기는 아직 붙어 있지 않습니다.',
    behavior: '새 감지가 들어오면 리스트 맨 위에 즉시 꽂히고 기존 항목이 한 칸씩 아래로 내려갑니다 — 등장 애니메이션은 없습니다. 시선 유도는 움직임이 아니라 「위치(맨 위)」와 「등급 띠 색」이 맡습니다. ⚠ 「슬라이드-인」이 필요하다고 판단되면 연출만 얹지 말고 두 가지를 함께 정하세요: 모션 저감 설정에서는 연출을 건너뛰고 결과 상태로 그릴 것(전역 CSS 규칙은 JS 가 정하는 타이밍에 닿지 않습니다), 그리고 지속 시간을 그 애니메이션 주기의 정수배로 둘 것(아니면 마지막 바퀴가 도중에 잘려 움직임이 끝나지 않은 채 사라집니다).',
    usage: '미아/치매노인 수색, 용의 차량 실시간 관제 사이드 패널에 적용합니다.',
    webCode: `// React Detected Target List Component\nimport React from 'react';\n\nexport function DetectedTargetItem({ timestamp, cameraId, targetType, glyph }) {\n  return (\n    <div className="target-item-card">\n      {/* 섬네일 자리 — 스냅샷 이미지는 아직 붙어 있지 않습니다(자리표시 글리프) */}
      <span className="target-thumb" aria-hidden="true">{glyph}</span>\n      <div className="target-info">\n        <div className="target-meta">{timestamp} | {cameraId}</div>\n        <div className="target-label">{targetType} 검출됨</div>\n      </div>\n    </div>\n  );\n}`
  },
  'camera-radius-default': {
    name: '카메라 반경 제어기 (Camera Range Controller)',
    description: 'GIS 지도 위에 마커로 표시된 CCTV 카메라의 탐지 및 분석 유효 반경(Radius)을 가변 제어하는 대화형 도구입니다.',
    overview: '지도 연동 시 카메라의 분석 경계를 시각적인 서클로 시각화하고, 슬라이더나 직접 핸들을 드래그하여 감지 거리를 미터(m) 단위로 조절할 수 있습니다. 범위 확장 시 지도의 고도 및 투영비에 맞추어 스케일이 정교하게 보간됩니다.',
    usage: '관제 구역 설정, GIS 지도기반 카메라 분석 조건 설정 툴에 내장됩니다.',
    webCode: `// React Camera Range Slider component\nimport React, { useState } from 'react';\n\nexport function CameraRangeController({ min = 10, max = 200, defaultValue = 50, onChange }) {\n  const [val, setVal] = useState(defaultValue);\n  return (\n    <div className="range-ctrl-widget">\n      <label>분석 유효 반경 설정: {val}m</label>\n      <input \n        type="range" \n        min={min} \n        max={max} \n        value={val} \n        onChange={(e) => {\n          const v = parseInt(e.target.value);\n          setVal(v);\n          if (onChange) onChange(v);\n        }}\n      />\n    </div>\n  );\n}`
  },
  'event-badge-default': {
    name: '이벤트 배지 (Event Badge)',
    description: '영상 셀 위에 이벤트 발생과 위험 단계를 알리는 오버레이 배지입니다. 위치는 항상 좌상단, 색상으로 위험 단계(위험/경고/주의)를 구분하며 크기는 sm·default·lg 3단계입니다(상자 규격은 공용 Badge 에서 재수출).',
    overview: '선별관제 영상 그리드에서 이벤트가 검지된 셀을 즉시 식별하기 위한 표기 규칙입니다. 표기법은 두 가지로 고정됩니다 — (1) 위치: 항상 좌상단(카메라 식별 정보는 우상단으로 분리), (2) 색상: 위험 단계를 색으로 표현합니다. 위험 단계는 위험(#F5483C)·경고(#FF9408)·주의(#F3F4F5) 3색으로, 선별관제 모니터링 위험도 3밴드와 동일한 팔레트를 사용합니다. 배경은 컬러 채움이며 글씨는 대비 색(밝은 배경엔 어두운 글씨)입니다. 색만으로 구분하지 않도록 한글 라벨(위험/경고/주의)을 항상 함께 표기합니다(색맹 접근성). 기본은 텍스트 전용이며, 필요 시 showIcon으로 아이콘을 켤 수 있습니다.',
    behavior: '상자 규격(padding·radius·border·gap)은 공용 Badge 에서 그대로 재수출합니다(BADGE_BOX·BADGE_SIZE) — 두 배지가 각자 수치를 들면 반드시 어긋나기 때문입니다. 높이를 고정하지 않고 줄 상자 + 세로 패딩 + 1px 투명 테두리가 높이를 정하며, 모서리는 pill 입니다. 실측 높이는 sm 20 · default 22 · lg 30 이고, 글자는 sm 11px · default 12px · lg 14px 입니다. lg 만 글자를 한 단 키운 것은 "영상 위에서 멀리서 읽는" 목적 때문이며(세로 패딩을 6 으로 줄여 높이 34 는 유지 — 오버레이 배지를 쓰는 화면 레이아웃이 안 움직입니다), sm·default 는 세로 패딩만 다른 shadcn 방식 그대로입니다. 그래서 같은 화면에서 영상 위 배지(lg 30 · 14px · 좌우 12)와 창 헤더 배지(default 22 · 12px · 좌우 8)는 높이와 글자가 함께 한 단 차이 납니다. 배지는 부모 영상 셀의 좌상단에 고정 배치되며, 셀 가장자리에서 여백은 12px(SP[12]) 기준입니다(카메라 식별·타임스탬프 등 OSD 오버레이도 동일 12px).',
    usage: '선별관제 실시간 영상 그리드(F-2·F-6·F-9)에서 이벤트가 발생한 카메라 셀 좌상단에 배치합니다. 카메라명·CH 등 식별 정보는 우상단, 타임스탬프는 하단 중앙에 두어 코너 역할을 분리합니다.',
    properties: [
      {
        name: 'severity', title: '위험 단계', type: "'danger' | 'warning' | 'caution'",
        conditions: [
          { condition: 'danger — 위험(#F5483C · 어두운 글씨). 침입·사고 등 즉시 조치 대상' },
          { condition: 'warning — 경고(#FF9408 · 어두운 글씨). 배회·이상 징후 등 확인 필요' },
          { condition: 'caution — 주의(#F3F4F5 · 어두운 글씨). 참고·낮은 우선순위' },
          { condition: '글자색·굵기는 정본 EVENT_BADGE_SEV[sev].tx · .weight 에서만 옵니다 — ⚠ 여기에 숫자를 베껴 적지 마세요(흰 글씨는 2026-08-19 에 폐기됐는데 이 줄에 한 달 넘게 남아 있었습니다)' },
        ]
      },
      {
        name: 'size', title: '크기', type: "'sm' | 'default' | 'lg'",
        conditions: [
          { condition: 'sm — 밀집. 11px/줄 14 · 세로 패딩 2 → 높이 20 (3×3+ 그리드)' },
          { condition: 'default — 기본. 12px/줄 16 · 세로 패딩 2 → 높이 22 (창 헤더·패널 등 일반 자리)' },
          { condition: 'lg — 영상 오버레이. 14px/줄 20 · 세로 패딩 4 · 좌우 12 → 높이 30 (1×1·2×2 뷰). 글자가 한 단 크고, pill 곱면에 글자가 파고들지 않도록 좌우도 넓힙니다' },
          { condition: '예전 키 M·S 도 받습니다(M→default · S→sm). 새 코드에서는 쓰지 마세요' },
        ]
      },
      {
        name: 'label', title: '라벨', type: 'string',
        conditions: [
          { condition: '**이벤트명만** 넘깁니다(예: "침입"). 등급 글자는 컴포넌트가 항상 뒤에 붙여 "침입 · 경고" 가 됩니다' },
          { condition: '미지정 시 등급 글자만 렌더합니다(위험/경고/주의)' },
          { condition: '⚠ 라벨에 등급을 직접 적지 마세요("침입 · 위험" → "침입 · 위험 · 위험" 으로 중복). 이전에는 label 이 등급 글자를 덮어써서, label 을 주는 순간 등급이 **색으로만** 남고 색맹 접근성 규칙이 깨졌습니다' },
        ]
      },
      { name: 'showIcon', title: '아이콘 표시', type: 'boolean', conditions: [{ condition: '기본 false — 텍스트 전용. true 일 때만 상태 아이콘을 붙입니다. 글리프는 정본 `src/data/event-severity.js` 의 `EVENT_BADGE_SEV[sev].icon` 에서만 옵니다 — ⚠ 여기에 이름을 베껴 적지 마세요(정본이 바뀌면 이 줄만 낡고, 이 필드는 MCP 가 다른 에이전트에게 구현 근거로 실어 보냅니다). 산문 설명은 DESIGN.md 「등급 띠」 한 곳에 둡니다. ⚠ 폴백(`|| 기본 아이콘`)을 두지 마세요 — 매핑이 빠지면 위험에 경고 글리프를 조용히 그립니다' }] },
    ],
    webCode: `// React Event Badge — 위치: 항상 좌상단 · 색상(배경): 위험 단계(선별관제 3밴드 팔레트)\n//  ⚠ 이 스니펫은 공용(src/ds/EventBadge.jsx)의 규격을 그대로 옮긴 것입니다.\n//     레포 안에서는 베끼지 말고 import 해서 쓰세요 — 옮겨 적으면 수치가 갈립니다.\n//     실제로 이 스니펫은 height 28/24 · radius 10 · lineHeight 1, 그리고 흰 글씨·굵기 500 고정으로 공용과 어긋나 있었습니다(2026-09-30 정정).\n\n// 위험 단계별 컬러 채움 배경 + 어두운 글씨 (그림자 없음) · 굵기도 등급이 정합니다\nconst SEV = {\n  danger:  { label: '위험', bg: '#F5483C', tx: '#1a1a1f', weight: 700 },\n  warning: { label: '경고', bg: '#FF9408', tx: '#1a1a1f', weight: 600 },\n  caution: { label: '주의', bg: '#F3F4F5', tx: '#1a1a1f', weight: 600 },\n};\n\n// 높이는 고정하지 않습니다 — 줄 상자 + 세로 패딩 + 테두리 2 가 높이를 정합니다.\n//   sm 14+4+2 = 20 · default 16+4+2 = 22 · lg 20+8+2 = 30\n//   ⚠ lineHeight 를 1 로 누르면 줄 상자가 글자 크기와 같아져 높이가 4px 낮아집니다.\nconst SIZE = {\n  sm:      { fontSize: 11, lineHeight: '14px', py: 2, px: 8 },\n  default: { fontSize: 12, lineHeight: '16px', py: 2, px: 8 },\n  lg:      { fontSize: 14, lineHeight: '20px', py: 4, px: 12 },   // 글자 한 단 큼 + 좌우 넓음(pill 곱면 보정) → 높이 30\n};\n\nexport function EventBadge({ severity = 'danger', size = 'default', label }) {\n  const s = SEV[severity], z = SIZE[size] || SIZE.default;\n  return (\n    <span style={{\n      position: 'absolute', top: 12, left: 12,         // 항상 좌상단(여백 12px)\n      display: 'inline-flex', alignItems: 'center', gap: 4,\n      padding: z.py + 'px ' + z.px + 'px', borderRadius: 9999,   // pill — 좌우는 단계별(pill 곱면 보정)\n      border: '1px solid transparent',                 // 자리를 잡아 색만 바뀌어도 크기가 안 흔들립니다\n      background: s.bg, color: s.tx,                   // 색 = 위험 단계\n      fontSize: z.fontSize, lineHeight: z.lineHeight, fontWeight: s.weight, whiteSpace: 'nowrap',\n    }}>\n      {label || s.label}\n    </span>\n  );\n}`
  },
  'ai-verdict-badge-default': {
    name: 'AI 판정 배지 (AI Verdict Badge)',
    // uses 선언이 이 별칭으로 이 문서에 닿아야 check:cmpuse 가 "선언만 하고 안 쓴 것"을 잡습니다.
    //   별칭이 없으면 선언이 어느 공용도 가리키지 않아 **검사에서 조용히 빠집니다**.
    aliases: ['AI Verdict Badge', 'AI 판정 배지'],
    description: 'VLM(비전 언어 모델)이 이벤트에 내린 판정을 나타내는 배지입니다. AI 검증 · 리뷰 요청 · 미검증 · AI 오탐 4종이며, 12px · 높이 20 · 모서리 R[4] 로 공용 Badge 와 같은 상자를 씁니다. 폭만 다릅니다 — 목록에서는 54px 고정이라 캡션 시작이 세로로 정렬되고, 한 줄에 값 하나인 자리에서는 width="auto" 로 내용 폭을 씁니다.',
    overview: '이 배지가 답하는 질문은 하나입니다 — "AI 가 이 이벤트를 뭐라고 했나". 위험 등급(위험·경고·주의)은 VLM 과 무관하게 자동으로 정해지므로 이벤트 배지(Event Badge)와 다른 축이며, 한 화면에 나란히 뜹니다. 그래서 색이 겹치면 두 축이 하나로 읽히고, 실제로 등급 3색을 피해 대역을 골랐습니다(초안의 Orange 는 등급 「경고」와 R 동일·G+10·B−10 으로 거의 같은 색이라 폐기하고 Violet 으로 바꿨습니다). 4종이지만 한 화면에 동시에 나타나는 것은 보통 3종입니다 — 게이트가 정상이고 사람 판정이 아직 없는 건에서는 AI 검증·리뷰 요청·미검증만 나오고, AI 오탐은 게이트가 꺼졌거나 사람이 정탐으로 뒤집은 건에서 더해집니다(이력조회에서는 상시). 「조건부 3종 ⊂ 전체 4종」입니다.',
    behavior: '시각 위계를 3단으로 만들되 **면적을 쓰지 않습니다** — 폭이 54px 고정이라 면적으로는 위계를 줄 수 없고, 그것이 "위계는 텍스트 크기로, 면적 위계 금지" 원칙과 자동으로 맞습니다. 대신 세 축(채움 알파 · 굵기 · 글자색)을 같은 방향으로 겹칩니다. ⚠ **테두리 축은 없습니다**(2026-09-02) — 공용 Badge 가 오너 지시로 스트로크를 없앴는데 이 배지만 테두리가 셋이었고, 그 결과 선별관제 카드에서 「리뷰 요청」이 화면에서 유일하게 테두리를 두른 요소가 돼 바로 옆 닫기(✕)와 같은 **누를 수 있는 것**으로 읽혔습니다. 1단 리뷰 요청 = Violet 채움 22% + 700 + 가장 밝은 글자(행동이 필요한 유일한 상태). 2단 AI 검증 = Cyan 채움 10% + 600(정보일 뿐이라 시선을 끌 필요가 없습니다 — 이전 4% 는 테두리가 상자를 잡아 줄 때만 성립하던 값이고, 10% 는 공용 Badge 의 tone 과 같은 값입니다). 3단 미검증 = 채움도 테두리도 없음 + 400 + 회색 하한 — **장식이 하나도 없는 것이 3단입니다**(잡은 것: 점선이 말하던 「확정되지 않음」은 사라졌고 지금은 낱말만 말합니다). 높이 20 · 모서리 R[4] 는 **공용 Badge 축과 같은 값**입니다(BADGE_SIZE.default = caption1 12/16 + py 2 = 20). 전에는 h18 · R[6] 이라, 상세 패널에서 같은 블록에 서는 알람 등급·그룹 배지(둘 다 20 · R[4])와 높이·모서리가 어긋나 **셋이 나란히 있을 때 형태가 뜻을 만들지 못했습니다**. ⚠ HI-FI 는 `.aib { height:18px }` 이라 명세와 2px 다릅니다(오너 확정 2026-09-02). 폭만 이 배지의 고유 축이고 그것이 공용 Badge 의 padding 축을 쓰지 않는 이유입니다 — 문구 3종의 실측 폭이 44.8 · 51.5 · 34px 라 규약대로면 배지 폭이 3가지가 되고, 배지 오른쪽 경계와 뒤 요소(캡션)의 시작이 행마다 흔들려 목록을 훑는 눈이 좌우로 흔들립니다.',
    usage: '선별관제 이벤트 카드 · 이벤트 상세 패널 · 이력조회 표뷰(AI 판정 컬럼) · AI 검증 설정 네 화면에 씁니다. ⚠ 판정이 없을 때 **빈칸으로 두지 마세요** — 이 컴포넌트가 존재하는 이유가 그것입니다. 게이트가 조용히 죽으면 화면에는 "판정이 하나도 없는 목록"이 뜨는데, 배지 없음이 정상 상태이면 아무도 이상을 눈치채지 못합니다. 전 행이 미검증이면 관제사가 "AI 가 안 도는 것 같다"고 보고할 근거가 생깁니다. ⚠ 예외는 하나입니다 — 같은 카드가 진행을 형태로 말하는 동안(선별관제 분석 중의 훑는 선)은 배지 자리를 크기만 잡고 비워 둡니다. 「미검증」·「대기」는 「AI 가 아직 안 봤다」는 뜻이라 보는 중인 건에 붙이면 거짓입니다(DESIGN.md 「아직 결과가 없는 상태를 결과값으로 대신 채우지 않는다」). 진행 표시가 없는 빈칸은 여전히 금지입니다. 그리고 미검증은 reason 으로 "왜 없는지"까지 말합니다(2026-09-16) — 대기 · 판정 불가 · 대상 아님. 전에는 셋이 한 낱말이어서, 검증 대상이 몇 유형뿐인 정상 현장에서도 전 행이 "미검증"이 돼 고장 신호 자체가 믿을 수 없게 됐습니다. ⚠ 그래서 고장을 세는 자리에서는 "대상 아님"을 분모에서 제외하세요 — 그건 고장이 아니라 설정입니다. ⚠ 사유에 색을 주지 마세요: 셋 다 3단이고, 장식을 주면 과다 노출 위험이 가장 큰 칸이 목록에서 "리뷰 요청"과 경쟁합니다. ⚠ 판정을 지우는 값(null)은 공용에 두지 않습니다 — 제품에 없는 판정을 시안에서 빼는 일은 호출부에서 배지를 그리지 않는 것으로 합니다. 공용이 null 을 받으면 백엔드의 「모름」이 빈칸이 됩니다(2026-11-04 F11 시안에서 넣었다가 되돌림).',
    properties: [
      {
        name: 'verdict', title: 'AI 판정', type: "'verified' | 'review' | 'unverified' | 'falseAlarm'",
        conditions: [
          { condition: 'review — 리뷰 요청(1단). Violet #9B8CFA 채움 22% · 700 · 글자 #D6CEFF. AI 가 판단을 유보해 사람이 봐야 하는 건' },
          { condition: 'verified — AI 검증(2단). Cyan #1FC8E6 채움 10% · 600 · 글자 #5FB8C9. AI 가 보고 참이라 한 건' },
          { condition: 'unverified — 미검증(3단). 채움도 테두리도 없음 · 400 · 글자 #8a8a92(회색 하한). **기본값**이며, 판정을 모를 때 "모른다"고 말합니다. 상자가 없어도 「미검증」이라는 **낱말은 모든 행에 남습니다** — 빈칸이 아니어야 한다는 것은 글자가 있어야 한다는 뜻입니다(분석 중 예외는 usage 에 있습니다)' },
          { condition: 'falseAlarm — AI 오탐(조건부). Pink #FF7AD4 채움 10% · 600 · 글자 #FFAFE5(2026-11-16 — 등급 경고가 산호 #FF7847 로 바뀌어 옮김). 게이트 꺼짐 또는 사람이 정탐으로 뒤집은 건' },
        ]
      },
      {
        name: 'reason', title: '미검증 사유', type: "'pending' | 'failed' | 'notTarget'",
        conditions: [
          { condition: 'pending — 대기. AI 가 아직 보지 않았습니다. 개별 건에서는 정상이고, 전 행이 이 상태로 멈춰 있으면 검증 줄이 막힌 것입니다' },
          { condition: 'failed — 판정 불가. AI 가 돌았으나 결과를 못 낸 건(시간 초과 · 오류). ⚠ "리뷰 요청"과 헷갈리지 마세요 — 그건 모형이 낸 판단(유보)이고 이건 운영상의 실패입니다' },
          { condition: 'notTarget — 대상 아님. 그 이벤트 유형을 검증 대상으로 안 켜 둔 결과이고 고장이 아닙니다. 고장을 세는 자리에서 분모에서 제외해야 하는 유일한 칸입니다' },
          { condition: '생략하면 "미검증" 그대로입니다. ⚠ 모르는 사유를 골라 채우지 마세요 — 화면이 백엔드보다 더 아는 척을 하게 되고, 그것이 이 배지가 피하려는 바로 그 거짓말입니다' },
          { condition: '⚠ 문구만 바뀝니다 — 색 · 채움 · 굵기는 그대로 입니다(셋 다 3단). ⚠ unverified 가 아닌 판정에는 무시됩니다 — "AI 검증 · 대기" 같은 모순된 짝을 만들 수 없게 합니다' },
        ]
      },
      {
        name: 'label', title: '문구 덮어쓰기', type: 'string',
        conditions: [
          { condition: '⚠ 거의 쓰지 마세요 — 4종 문구는 기획 확정이고 폭 54px 이 그 문구 실측(최대 「리뷰 요청」 51.5px)에서 나왔습니다' },
        ]
      },
      {
        name: 'width', title: '폭 축', type: "54(기본) | 'auto'",
        conditions: [
          { condition: '생략 — **54px 고정**. 목록(선별관제 카드 · 이력조회 표뷰)에서 캡션 시작이 세로로 정렬됩니다' },
          { condition: "'auto' — 내용 폭 + 좌우 패딩 8. **한 줄에 값 하나인 자리**(상세 패널 메타 행)용입니다" },
          { condition: '⚠ 정렬할 상대가 없는 자리에 54 를 그대로 두면 좌우 여백이 1.25px 라 옆에 선 다른 배지(패딩 8)와 형태가 어긋납니다' },
          { condition: '긴 글자를 넣으면 폭이 고정이라 **잘립니다**. 폭을 늘려 맞추면 목록 정렬이 깨져 이 배지의 존재 이유가 사라집니다' },
        ]
      },
      {
        name: 'shape', title: '모서리 축', type: "'rounded'(기본) | 'pill'",
        conditions: [
          { condition: '생략 — 모서리 4(공용 Badge 와 같은 낱말 · 같은 값). 목록 · 메타 행처럼 등급 · 그룹 배지와 나란한 자리는 이대로' },
          { condition: "'pill' — 완전한 알약. 홀로 서는 자리(사진 위)에서 둘레가 알약일 때만(2026-11-16 GIS 3D 시안 장면 · 오너 확인 전)" },
        ]
      },
      {
        name: 'onClick', title: '클릭', type: 'function',
        conditions: [
          { condition: '주면 누를 수 있는 배지가 됩니다 — 그때만 tabIndex · role="button" · 포커스 링이 붙습니다' },
          { condition: '정적 라벨에 focus 링을 달면 절대 발동하지 않는 죽은 스타일이 됩니다(공용 Badge 와 같은 규칙)' },
        ]
      },
      {
        name: 'title', title: '툴팁', type: 'string',
        conditions: [
          { condition: '미지정이면 그 판정의 뜻이 자동으로 들어갑니다(AI_VERDICT[*].desc) — 배지 문구 3~5자만으로는 뜻이 전달되지 않습니다' },
        ]
      },
    ],
  },
  'event-grid-default': {
    name: '이상행동 이벤트 그리드 (Event Grid)',
    description: '배회, 침입, 투척, 차량 단속 등 긴급 상황 이벤트를 목록화하고, 경보 상태 및 조치 결과를 모니터링하는 실시간 데이터 테이블입니다.',
    overview: '실시간으로 감지되는 보안 이상 이벤트들을 중요도(높음, 보통, 낮음)에 따라 그리드로 배열하고 경보음 및 깜박임 모션으로 긴급성을 환기합니다. 각 로우에는 조치 및 CCTV 영상 보기 퀵 액션이 제공됩니다.',
    usage: '통합관제실 실시간 상황 모니터링 및 이벤트 로그 조회 페이지의 중심을 구성합니다.',
    webCode: `// React Event Grid Table\nimport React from 'react';\n\nexport function EventGrid({ events, onAcknowledge }) {\n  return (\n    <table className="ds-event-table">\n      <thead>\n        <tr>\n          <th>시간</th>\n          <th>유형</th>\n          <th>카메라</th>\n          <th>상태</th>\n          <th>액션</th>\n        </tr>\n      </thead>\n      <tbody>\n        {events.map(ev => (\n          <tr key={ev.id} className={\`event-row \${ev.severity}\`}>\n            <td>{ev.time}</td>\n            <td>{ev.type}</td>\n            <td>{ev.location}</td>\n            <td>{ev.status}</td>\n            <td>\n              <button onClick={() => onAcknowledge(ev.id)}>확인</button>\n            </td>\n          </tr>\n        ))}\n      </tbody>\n    </table>\n  );\n}`
  },
  'pedestrian-overview-default': {
    name: '보행자 감응 개요 (Pedestrian Actuated Overview)',
    description: '보행자 통행량이 적은 횡단보도에서 대기 중인 보행자가 있을 때만 감지하여 횡단 신호를 활성화하는 보행자 중심 교통 제어 시스템 가이드입니다.',
    overview: '보행자 감응 시스템은 무분별한 차량 신호 정체를 막는 동시에 보행자 안전을 돕습니다. 보행 대기 구역 검지 상태를 모니터링 시스템에서 직관적으로 파악할 수 있도록 표준 색상 및 알림 상태를 규정합니다.',
    usage: '보행자 감응 횡단보도 모니터링 화면 및 신호 제어 인터페이스 설계에 사용됩니다.'
  },
  'pedestrian-sensor-default': {
    name: '보행 대기 구역 센서 상태 (Sensor Status)',
    description: '횡단보도 진입 전 대기 구역 내에 보행자의 진입 여부를 감지하는 가상 센서 존의 실시간 점유 상태를 시각화합니다.',
    overview: '보행자 대기 구역에 객체 진입 시 활성 상태로 표시되며, 감지 시간 누적 게이지 및 감지 구역(Zone A/B) 채우기 모션을 통해 센서 가동 현황을 나타냅니다.',
    usage: '보행자 감응 시스템 개별 지점 상세 모니터링 UI 및 센서 디버깅 패널에 사용됩니다.',
    webCode: `// React Pedestrian Sensor Zone Status\nimport React from 'react';\n\nexport function SensorZone({ isOccupied, zoneName = 'A' }) {\n  return (\n    <div className={\`sensor-zone-card \${isOccupied ? 'occupied' : 'empty'}\`}>\n      <h4>Zone {zoneName}</h4>\n      <span className="status-label">{isOccupied ? '감지됨 (Occupied)' : '대기 (Clear)'}</span>\n    </div>\n  );\n}`
  },
  'actuated-countdown-default': {
    name: '감응 신호 활성화 타이머 (Countdown Timer)',
    description: '보행자 감지 완료 후 횡단 보도 보행 신호등이 녹색으로 켜지기까지 남은 대기 시간 및 신호 유지 시간을 큰 디지털 카운트다운 타이머로 표현합니다.',
    overview: '감응 시스템이 보행자를 확인하고 신호 컨트롤러에 전달하는 과정을 "대기 중", "감지됨", "카운트다운 중" 상태로 명확히 분리하여 시각화합니다. 디지털 숫자는 글씨 크기와 높은 명도 대비를 주어 멀리서도 식별이 쉽도록 설계되었습니다.',
    usage: '현장 제어기 키오스크 화면 피드백 및 원격 관제 대시보드 상태 모니터링용 카드로 장착됩니다.',
    webCode: `// React Actuation Countdown Timer\nimport React, { useState, useEffect } from 'react';\n\nexport function CountdownTimer({ activeSeconds = 15, onFinished }) {\n  const [seconds, setSeconds] = useState(activeSeconds);\n  useEffect(() => {\n    if (seconds <= 0) {\n      if (onFinished) onFinished();\n      return;\n    }\n    const timer = setInterval(() => setSeconds(s => s - 1), 1000);\n    return () => clearInterval(timer);\n  }, [seconds]);\n\n  return (\n    <div className="countdown-box">\n      <div className="number">{seconds}</div>\n      <div className="unit">초 후 보행신호 전환</div>\n    </div>\n  );\n}`
  },
  'audio-control-default': {
    name: '음성 안내 제어 패널 (Audio Control Panel)',
    description: '무단횡단 방지 및 안전 보행 유도를 위해 현장 스피커에서 송출되는 안내 음성의 소스 선택, 볼륨 크기 조절, 실시간 수동 송출 기능이 결합된 제어 위젯입니다.',
    overview: '횡단보도 대기선 침범 시 자동 경고방송이 나가는 스피커를 제어합니다. 데시벨 수준을 시각 게이지로 제공하며, 경고 메시지 카테고리별로 원클릭 퀵 테스트 방송 전송 기능이 구현되어 있습니다.',
    usage: '교통 보행자 안전 관리용 현장 스피커 조절 화면에 삽입되어 가동을 돕습니다.',
    webCode: `// React Audio Volume and Trigger Panel\nimport React, { useState } from 'react';\n\nexport function AudioControlPanel({ deviceId }) {\n  const [volume, setVolume] = useState(70);\n  return (\n    <div className="audio-ctrl-card">\n      <h4>음성스피커 {deviceId}</h4>\n      <input type="range" min="0" max="100" value={volume} onChange={e => setVolume(e.target.value)} />\n      <span>볼륨: {volume}%</span>\n    </div>\n  );\n}`
  },
  'schoolzone-overview-default': {
    name: '스마트 스쿨존 개요 (Smart School Zone Overview)',
    description: '어린이 보호구역 내 보행 안전을 확보하고 교통사고를 방지하기 위해 속도 감지, 불법주정차 단속, 횡단보도 위험 경보 등의 가이드를 정의합니다.',
    overview: '스마트 스쿨존 서비스는 어린이들이 안전하게 등하교할 수 있는 안심 보행환경 조성을 목적으로 합니다. 어린이 보호구역 내 차량 속도를 시각화하여 감속을 유도하고, 불법 주정차 차량을 즉시 검지하여 안전 사각지대를 해소하는 기능을 모니터링 시스템에서 직관적으로 나타냅니다.',
    usage: '스마트 스쿨존 모듈의 표준 레이아웃 가이드 및 속도/주차 단속 현황판 설계에 적용합니다.'
  },
  'speed-limit-default': {
    name: '제한속도 준수 모니터링 (Speed Limit Sign)',
    description: '스쿨존 진입 차량의 실시간 주행 속도를 탐지하여 LED 안내 전광판처럼 도로 위 차량 감속을 유도하는 디지털 신호 패널입니다.',
    overview: '어린이 보호구역 제한 속도 규격(30km/h)과 연동됩니다. 규정 속도 이하로 주행 시 녹색 안전 알림을, 30km/h 초과 과속 시 적색 경고 알림을 표시하여 운전자와 관제 요원에게 위험 상황을 실시간 환기합니다.',
    usage: '스쿨존 주요 진입로 모니터링 화면 및 차량 감속 피드백 대시보드 카드로 장착합니다.',
    webCode: `// React Speed Limit Indicator Mock\nimport React from 'react';\n\nexport function SpeedLimitSign({ currentSpeed, limit = 30 }) {\n  const isOver = currentSpeed > limit;\n  return (\n    <div className={\`speed-sign-card \${isOver ? 'danger' : 'normal'}\`}>\n      <div className="speed-limit-circle">{limit}</div>\n      <div className="speed-number">{currentSpeed} km/h</div>\n      <span className="alert-text">{isOver ? '과속 경고 (SLOW DOWN)' : '안전 운행 중'}</span>\n    </div>\n  );\n}`
  },
  'illegal-parking-default': {
    name: '불법주정차 단속 상태 (Illegal Parking Detection)',
    description: '스쿨존 내 주정차 금지 구역에 차량이 정차했을 때 시간을 누적 측정하고, 단속 경고 및 과태료 부과 대기 상태를 관리하는 알림 컴포넌트입니다.',
    overview: '주정차 금지 영역에 차량 진입 시 카메라 센서가 이를 즉시 감지하여 옐로우 경고 테두리를 표시하고, 단속 유예 시간(예: 5분) 타이머 카운트다운을 표시합니다. 유예 시간 초과 시 자동으로 단속 확정 상태로 전이됩니다.',
    usage: '스쿨존 불법주정차 실시간 단속 뷰 및 단속 차량 내역 데이터 그리드에 적용합니다.',
    webCode: `// React Illegal Parking Watcher\nimport React, { useState, useEffect } from 'react';\n\nexport function ParkingWatcher({ vehicleNo, parkingDurationSeconds, limitSeconds = 300 }) {\n  const remaining = Math.max(0, limitSeconds - parkingDurationSeconds);\n  return (\n    <div className="parking-alert-bar">\n      <div className="vehicle-num">{vehicleNo}</div>\n      <div className="timer">단속 대기: {remaining}초</div>\n      <span className="badge">경고방송 송출 중</span>\n    </div>\n  );\n}`
  },
  'crosswalk-warning-default': {
    name: '보행자 횡단 위험 경보 (Crosswalk Warning Sign)',
    description: '스쿨존 내 신호등이 없는 횡단보도나 맹점 구역에서 어린이가 도로변으로 다가올 때 활성화되는 위험 방지 알림 부재판입니다.',
    overview: '인도 측 어린이 감지 센서가 차량 접근 시점과 연동하여 운전자 전방 전광판에 "보행자 감지" 점멸 경보를 보냄과 동시에, 어린이에게는 "차량 접근 중" 음성 경보를 내보내는 횡단 안전 보조 시스템 상태를 시각화합니다.',
    usage: '스쿨존 교차로 안전 마커 연동 및 실시간 경보 로그 대시보드에 탑재됩니다.',
    webCode: `// React Crosswalk Collision Warning Sign\nimport React from 'react';\n\nexport function CrosswalkWarning({ childDetected = false, carApproaching = false }) {\n  const triggerAlert = childDetected && carApproaching;\n  return (\n    <div className={\`warning-sign \${triggerAlert ? 'active-pulse' : 'idle'}\`}>\n      <div className="icon">⚠️</div>\n      <h3>어린이 보행자 주의</h3>\n      {triggerAlert && <div className="blink-label">보행자 감지 / 차량 접근 위험!</div>}\n    </div>\n  );\n}`
  },
  'control-checkmark': {
    name: 'Control.Checkmark',
    description: 'Checkbox 하위에서 체크된 콘텐츠임을 나타내는 체크(✓) 표시 컴포넌트입니다. 사각형 박스 없이 체크마크만으로 "선택됨" 상태를 보여줍니다.',
    overview: '체크마크는 Checkbox 컨트롤의 선택(checked) 상태를 표현하는 표시 요소입니다. 박스 테두리를 두지 않고 체크마크의 유무만으로 해당 콘텐츠가 선택·완료되었음을 정돈된 비주얼로 전달합니다. 사용자가 직접 켜고 끄는 단독 토글 컨트롤이 아니라, Checkbox의 상태에 종속되어 "체크된 콘텐츠"를 라벨/항목과 함께 나타낼 때 사용합니다. 단독으로 켜고 끄는 입력이 필요하면 Checkbox를 사용하세요.',
    behavior: 'Checkbox의 checked 상태에 연동되어 표시/숨김됩니다. 체크된 콘텐츠에는 체크마크가 노출되고, 해제되면 숨겨지며 라벨 색상도 비활성 톤으로 반전됩니다. 비활성화(Disabled) 상태에서는 투명하게 흐려지고 상호작용이 차단됩니다.',
    usage: '체크박스로 선택된 리스트 항목·옵션·약관 동의 등 "체크된 콘텐츠"에 선택됨/완료 표시를 노출할 때 사용합니다. 켜고 끄는 입력 컨트롤 자체가 필요하면 Checkbox(control-checkbox)를 사용하세요.',
    properties: [
      {
        name: 'checked',
        title: '체크 상태 (Checkbox 연동)',
        type: 'boolean',
        conditions: [
          { condition: 'true (체크된 콘텐츠 - Primary 혹은 화이트 체크마크 노출 + 라벨 굵기 600)' },
          { condition: 'false (미선택 - 체크마크 숨김 및 라벨 색상 비활성 반전)' }
        ]
      },
      {
        name: 'color',
        title: '체크마크 색상',
        type: 'Enum',
        conditions: [
          { condition: 'Accent (T.primary #0066FF - 일반 선택 강조. 공용 Checkbox 의 체크 상자와 같은 색입니다)' },
          { condition: 'Neutral (SEM.static.white - 강조가 불필요한 맥락)' },
          { condition: '⚠ 전에는 #00A9FF 로 적혀 있었습니다. 그 값은 우리 토큰에서 T.info(상태: 정보)라, 쓰면 한 화면에서 「선택됨」과 「정보」가 같은 색이 됩니다 - 상자를 그리느냐 마느냐가 색을 바꿀 이유는 되지 않습니다' }
        ]
      },
      {
        name: 'size',
        title: '크기 분류',
        type: 'Enum',
        conditions: [
          { condition: 'Small (텍스트 13px, 체크마크 14px)' },
          { condition: 'Medium (텍스트 15px, 체크마크 18px)' },
          { condition: 'Large (텍스트 17px, 체크마크 22px)' }
        ]
      }
    ]
  },
  'present-menu': {
    name: 'Menu',
    description: '요소를 마우스 오른쪽 버튼으로 클릭했을 때 커서 위치에 뜨는 컨텍스트(우클릭) 메뉴입니다. 해당 대상에 실행 가능한 동작을 아이콘 + 라벨 목록으로 제공합니다.',
    overview: '컨텍스트 메뉴는 대상(영상 셀, 카메라 등)에 대한 동작을 커서 근처에 모아 보여주는 팝업 목록입니다. 각 항목은 의미가 맞는 Foundation 아이콘과 한국어 라벨로 구성되며, 성격이 다른 동작 그룹 사이에는 구분선을 두어 위계를 정리합니다. 상태를 토글하는 대표 동작(예: 고정)은 강조색으로 최상단에 배치합니다.',
    behavior: '대상 위에서 마우스 오른쪽 버튼을 누르면 커서 위치에 열리고, 컨테이너 경계를 벗어나지 않도록 위치가 보정됩니다. 항목을 선택하거나 바깥 영역을 클릭하면 닫힙니다. 상태 토글 항목(고정 ↔ 고정 해제)은 현재 상태에 따라 라벨이 바뀝니다.',
    usage: '실시간 영상 셀의 동작 메뉴(영상 분석 설정·재연결·웹 연결·점검모드 전환 등)처럼, 특정 대상에 종속된 동작을 커서 근처에서 빠르게 실행할 때 사용합니다. 화면 전역 동작이나 폼 제출용 버튼 묶음에는 사용하지 않습니다.',
    properties: [
      {
        name: 'anatomy',
        title: '구성 (Anatomy)',
        type: 'string',
        conditions: [
          { condition: '패널: 배경 #1E2229, 테두리 1px #2c3540, 모서리 8px, 그림자 0 18px 48px rgba(0,0,0,0.72), 폭 216px' },
          { condition: '항목: 좌측 14px 아이콘 + 라벨, 좌우 padding SP[12] · 상하 7px, 아이콘·라벨 간격 SP[8]' },
          { condition: '아이콘: Foundation 아이콘 세트(Icon), 뉴트럴 #8a8a92' },
          { condition: '구분선: 동작 그룹 사이 1px #2c3540' },
        ],
      },
      {
        name: 'emphasis',
        title: '강조 항목 (Emphasis)',
        type: 'string',
        conditions: [
          { condition: '대표 토글 동작은 최상단 배치 + 주의색(#ffd699 라벨, keep 아이콘 T.cautionary)' },
          { condition: '상태에 따라 라벨 전환: 고정 ↔ 고정 해제' },
        ],
      },
      {
        name: 'items',
        title: '항목 구성 (Items)',
        type: 'Array',
        conditions: [
          { condition: '{ label, icon, sepBefore?, sepAfter? } 형태의 항목 배열' },
          { condition: '아이콘·순서는 Figma "Component 24"(783:1750) videoContext 세트를 따름' },
        ],
      },
    ],
  }
};

// 공용 컴포넌트(src/ds/*.jsx) → code·importPath 병합(단일 출처).
//  src/ds 모듈이 원본이며, gen-component-code.mjs 가 생성한 COMPONENT_CODE 로
//  문서 사이트·MCP가 동일한 공용 코드를 공유합니다. (아래 병합이 인라인 값보다 우선)
for (const [id, c] of Object.entries(COMPONENT_CODE)) {
  if (COMPONENT_DOCS[id]) {
    COMPONENT_DOCS[id].code = c.code;
    COMPONENT_DOCS[id].importPath = c.file;
  }
}

// 자연어(한글·영문) 검색 별칭 — MCP search_components/plan_screen 이 name·description 외에
//  aliases 도 매칭 대상으로 삼는다. "다중 선택","삭제 버튼"처럼 사용자가 부르는 표현으로 공용에 도달.
//  이미 인라인 aliases 가 있는 항목은 건드리지 않는다(아래 병합의 가드).
const COMPONENT_ALIASES = {
  // 액션 (Actions)
  'action-area-default': ['액션 영역', '버튼 영역', '하단 액션 바', '확인 취소 버튼', '주요 동작 버튼 묶음', 'action area', 'button bar', 'action bar'],
  'chip-closeable': ['칩', '필터 칩', '태그', '닫기 가능 태그', '선택 조건 칩', '제거 가능 태그', 'chip', 'tag', 'filter chip', 'removable tag'],
  'button-text': ['텍스트 버튼', '링크 버튼', '보조 버튼', '가벼운 버튼', '유틸리티 버튼', '더보기 링크', 'text button', 'link button', 'ghost button'],
  // 콘텐츠 (Content)
  'accordion-default': ['아코디언', '접기 펼치기', '펼침 목록', '토글 목록', '확장 패널', 'accordion', 'collapse', 'expand', 'disclosure'],
  'avatar-default': ['아바타', '프로필 이미지', '프로필 사진', '사용자 아이콘', '이니셜 이미지', '접속 상태 표시', 'avatar', 'profile image', 'user icon'],
  'avatar-group-default': ['아바타 그룹', '프로필 묶음', '참여자 목록', '팀원 표시', '중첩 아바타', '+N 배지', 'avatar group', 'stacked avatars', 'participants'],
  'card-panel': ['카드', '패널', '정보 카드', '컨테이너 카드', '박스', 'card', 'panel', 'container'],
  'breadcrumb-default': ['브레드크럼', '경로', '경로 표시', '탐색 경로', '위계', '계층 경로', 'breadcrumb', 'path'],
  'content-badge-default': ['배지', '상태 배지', '라벨 태그', '메타 태그', '상태 표시', 'new 배지', 'badge', 'status badge', 'label'],
  'play-button-default': ['재생 버튼', '플레이 버튼', '영상 재생', '재생 오버레이', 'play button', 'video play', 'play overlay'],
  'list-card-default': ['리스트 카드', '목록 카드', '썸네일 카드', '이미지 목록 항목', 'list card', 'media card', 'list item card'],
  'list-cell-default': ['리스트 셀', '목록 행', '리스트 항목', '행 아이템', '목록 줄', 'list cell', 'list row', 'list item'],
  'section-header-default': ['섹션 헤더', '패널 제목', '영역 제목', '제목 줄', '카드 헤더', 'section header', 'panel header', 'title bar'],
  'table-default': ['테이블', '표', '데이터 표', '목록 표', '그리드', '장비 목록', '이벤트 이력', 'table', 'data grid', 'datagrid'],
  // 선택 및 입력 (Selection & Input)
  'control-checkmark': ['체크마크', '체크 표시', '선택됨 표시', '체크 아이콘', 'check mark', 'checkmark', 'tick', 'selected mark'],
  'control-datepicker': ['날짜 선택', '달력', '캘린더', '기간 선택', '일시 선택', '날짜 입력', 'date picker', 'calendar', 'date range'],
  'filter-button-default': ['필터 버튼', '필터', '조건 필터', '필터 열기', '적용 필터 개수', 'filter', 'filter button'],
  'framed-style-default': ['테두리 스타일', '프레임', '박스 테두리', '구획 컨테이너', 'frame', 'framed', 'bordered container'],
  'field-search': ['검색창', '검색 필드', '검색 입력', '키워드 검색', '찾기', 'search', 'search field', 'search box'],
  'control-segmented': ['세그먼트 컨트롤', '분절 버튼', '보기 전환', '일별 주별 월별', 'segmented control', 'toggle group', 'view switch'],
  'control-check-group': ['체크 그룹', '체크박스 묶음', '다중 선택', '여러 개 선택', '필터 체크', '전체 선택', 'check group', 'checkbox group'],
  'control-select': ['셀렉트', '드롭다운', '선택 상자', '콤보박스', '목록 선택', 'select', 'dropdown', 'combobox'],
  'control-slider': ['슬라이더', '범위 조절', '구간 선택', '값 조절', '레인지', 'slider', 'range', 'range slider'],
  'control-switch': ['스위치', '토글', '켜기 끄기', 'on off', '활성 비활성', 'switch', 'toggle'],
  'field-textarea': ['텍스트 영역', '여러 줄 입력', '멀티라인 입력', '메모 입력', '긴 텍스트 입력', 'textarea', 'text area', 'multiline'],
  'field-text': ['텍스트 필드', '입력창', '입력 필드', '한 줄 입력', '텍스트 입력', 'input', 'text field', 'text input'],
  // 피드백 (Feedback)
  'alert-default': ['얼럿', '경고', '알림', '경고창', '상태 알림', '이벤트 알림', 'alert', 'warning'],
  'feedback-fallback': ['폴백 화면', '빈 화면', '데이터 없음', '오류 화면', '권한 없음 화면', 'fallback', 'empty state', 'error state'],
  'feedback-pushbadge': ['푸시 배지', '알림 배지', '알림 개수', '미확인 표시', '닷 배지', '숫자 배지', 'push badge', 'notification badge', 'dot badge'],
  'toast-default': ['토스트', '스낵바', '임시 알림', '플로팅 알림', '완료 알림', 'toast', 'snackbar', 'notification'],
  // 로딩 (Loading)
  'loading-default': ['로딩', '로딩 스피너', '진행중 표시', '처리중', '스피너', 'loading', 'spinner', 'loader'],
  'loading-skeleton': ['스켈레톤', '로딩 자리표시자', '플레이스홀더', 'shimmer', '콘텐츠 로딩', 'skeleton', 'placeholder'],
  // 내비게이션 (Navigation)
  'category-default': ['카테고리', '하위 탭', '소분류 탭', '분류 내비', '카테고리 탭', 'category', 'sub navigation', 'subtab'],
  'nav-page-counter': ['페이지 카운터', '페이지 표시', '현재 페이지', '페이지 위치', 'page counter', 'page indicator'],
  'nav-pagination': ['페이지네이션', '페이지 이동', '페이지 번호', '이전 다음', '쪽 넘김', 'pagination', 'pager', 'paging'],
  'nav-pagination-dots': ['페이지 점', '닷 인디케이터', '캐러셀 점', '슬라이드 위치', 'pagination dots', 'carousel dots'],
  'nav-progress-indicator': ['진행률', '프로그레스 바', '진행 표시줄', '퍼센트 표시', '원형 진행', 'progress', 'progress bar', 'progress indicator'],
  'nav-progress-tracker': ['진행 단계', '스텝퍼', '단계 표시', '절차 진행', '다단계', 'progress tracker', 'stepper', 'steps'],
  'nav-tab': ['탭', '탭 메뉴', '섹션 전환', '탭 내비게이션', 'tab', 'tabs', 'tab navigation'],
  'nav-top': ['상단바', '앱바', '타이틀바', '헤더바', '상단 내비게이션', 'top navigation', 'app bar', 'title bar', 'header'],
  // 오버레이 (Overlays)
  'present-autocomplete': ['자동완성', '추천 입력', '검색 추천', '자동 완성 드롭다운', 'autocomplete', 'typeahead', 'suggest'],
  'present-menu': ['메뉴', '우클릭 메뉴', '컨텍스트 메뉴', 'context menu', 'menu', 'right click menu'],
  'present-popover': ['팝오버', '말풍선 패널', '앵커 오버레이', '떠있는 패널', 'popover', 'overlay', 'floating panel'],
  'present-popup': ['팝업', '모달', '대화상자', '다이얼로그', '확인 창', 'popup', 'modal', 'dialog'],
  'present-tooltip': ['툴팁', '말풍선', '도움말', '힌트', '설명 풍선', 'tooltip', 'hint'],
};
for (const [id, a] of Object.entries(COMPONENT_ALIASES)) {
  if (COMPONENT_DOCS[id] && !Array.isArray(COMPONENT_DOCS[id].aliases)) {
    COMPONENT_DOCS[id].aliases = a;
  }
}

