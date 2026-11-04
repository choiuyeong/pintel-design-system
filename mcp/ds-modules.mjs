/**
 * 공용 컴포넌트 id → src/ds 모듈 파일명 (단일 출처).
 * gen-component-code.mjs(소스 문자열)와 gen-component-props.mjs(AST prop 추출)가 공유합니다.
 * 새 공용 컴포넌트를 src/ds 에 추가하면 이 맵에만 등록하면 두 생성기가 함께 처리합니다.
 */
export const DS_MODULES = {
  'button-primary': 'Button.jsx',
  // Text button · Icon button 은 **별도 컴포넌트가 아닙니다** — 공용 Button 의 축입니다.
  //   text = variant 'ghost'|'link' · icon = size 'icon'|'icon-sm'|'icon-xs'.
  //   세 문서가 같은 파일을 가리키는 것이 맞습니다: 구현이 정말 하나이기 때문입니다.
  //   ⚠ 얇은 래퍼(TextButton.jsx 등)를 만들지 마세요 — 공용이 셋으로 갈리고
  //     hover·focus-visible 규칙이 어느 것에 붙는지가 자리마다 달라집니다.
  //   ⚠ 등록하지 않으면 Progress Board 가 **구현이 있는데도 미구현으로 세고**
  //     MCP get_component 이 공용 코드를 못 줍니다(2026-09-08 ActionArea 에서 겪은 그 함정).
  'button-text': 'Button.jsx',
  'button-icon': 'Button.jsx',
  'action-area-default': 'ActionArea.jsx',
  'accordion-default': 'Accordion.jsx',
  'control-checkbox': 'Checkbox.jsx',
  'control-radio': 'Radio.jsx',
  'control-switch': 'Switch.jsx',
  'control-select': 'Select.jsx',
  'control-check-group': 'CheckGroup.jsx',
  'filter-button-default': 'FilterButton.jsx',
  'control-datepicker': 'DateField.jsx',
  'table-default': 'DataTable.jsx',
  'present-menu': 'ContextMenu.jsx',
  'section-header-default': 'SectionHeader.jsx',
  'card-panel': 'Card.jsx',
  'chart-default': 'Chart.jsx',
  'loading-default': 'Loading.jsx',
  'content-badge-default': 'Badge.jsx',
  'breadcrumb-default': 'Breadcrumb.jsx',
  'event-badge-default': 'EventBadge.jsx',
  'ai-verdict-badge-default': 'AiVerdictBadge.jsx',
  // 아래 둘은 src/ds 와 배럴(index.js)에는 있었지만 이 맵에 빠져 있었다.
  //  그 결과 실제 API(derivedProps)도, 생성된 공용 코드도 나가지 않았고
  //  문서가 "import 해서 쓰라"고 말하지 않아 재사용 대상인지 알 수 없었다.
  'field-number': 'NumberField.jsx',
  'media-video': 'Video.jsx',
  // 전역 상태 알림 띠(아이콘 + 문구 + 조치 버튼). 피드백 카테고리의 첫 공용 코드입니다 —
  //  Alert·Fallback view·Push badge·Section message·Toast 는 아직 문서만 있고 src/ds 구현이 없습니다.
  'feedback-notice': 'Notice.jsx',
  // 문서만 있고 코드가 없던 항목 — 화면이 네이티브 <input type="range"> 를 직접 쓰고 있었습니다.
  'control-slider': 'Slider.jsx',
  // WPF(xaml/components/PintelDsPlayButton.xaml)가 **먼저** 나온 첫 공용입니다.
  //  두 파일이 같은 축·오프셋·그림자 판단을 공유하므로 값을 바꿀 때는 함께 고치세요.
  'play-button-default': 'PlayButton.jsx',
  'control-checkmark': 'Checkmark.jsx',
  // 화면 12곳이 저마다 그리던 것(높이 26·28·30 · 아이콘 12·13·14)을 공용으로 모았습니다.
  'field-search': 'SearchField.jsx',
  'control-segmented': 'Segmented.jsx',
  // ⚠ 새로 만든 것이 아니라 **있던 것을 옮겼습니다.** 화면 46곳이 쓰는 상단 크롬이
  //  Library.jsx(화면 파일) 안에 있어서 정본 목록에 잡히지 않았고, 그래서 Progress Board 가
  //  「React Not Ready」라고, MCP 가 「공용 코드 없음」이라고 답하고 있었습니다.
  'nav-top': 'TopNavigation.jsx',
  'framed-style-default': 'Framed.jsx',
  'feedback-pushbadge': 'PushBadge.jsx',
  'feedback-section-message': 'Message.jsx',
  'toast-default': 'Toast.jsx',
  // 규격이 **Popover 를 기반 프리미티브**라고 못박았습니다 — Tooltip·Popup·Autocomplete 가
  //  그 표면(POPOVER_SURFACE)을 가져다 씁니다. 표면을 한 곳에서만 정하려는 것입니다.
  'present-popover': 'Popover.jsx',
  'present-tooltip': 'Tooltip.jsx',
  'present-popup': 'Popup.jsx',
  'present-autocomplete': 'Autocomplete.jsx',
};
