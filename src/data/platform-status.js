/**
 * 플랫폼별 구현 현황 — Progress Board(Component ▸ Progress Board)가 읽는 데이터.
 *
 * 세 플랫폼의 성격이 다르고 **알 수 있는 정도도 다릅니다.** 그래서 열마다 출처를 달리 둡니다.
 *
 *  · React — **살아 있는 계산.** 여기 적지 않습니다. `COMPONENT_PROPS`(= src/ds 구현)에 있으면 done,
 *    문서만 있으면 not-ready 입니다. 화면이 열릴 때 다시 셉니다.
 *
 *  · WPF — **제품 테마의 실증.** 아래 `WPF` 표가 각 항목이 어느 `TargetType` 으로 뒷받침되는지 적습니다.
 *    근거(`by`)를 함께 두는 이유: "done" 이라고만 적으면 나중에 아무도 검증할 수 없습니다.
 *    출처는 `C:/…/PREVAXCommon/Themes/PintelDs*.xaml` 이고 `npm run check:xaml` 이 같은 파일을 봅니다.
 *    ⚠ 제품 레포는 이 레포 밖이라 자동 생성으로 두지 않았습니다 — 다른 머신에서 경로가 없으면
 *      생성물이 전부 "미확인" 으로 덮여 오히려 거짓이 됩니다. 대신 근거를 적어 사람이 검증하게 합니다.
 *
 *  · Figma — **전부 `not-planned`.** 오너 결정(2026-08-27)입니다.
 *    사실 확인: 우리 Figma 파일에는 **컴포넌트 라이브러리가 없습니다**(최상위 페이지가 `Page 1` 하나,
 *    참조하는 노드는 전광판 레이아웃 타일 26개뿐). 라이브러리가 생기면 이 상수를 지우고 열을 채웁니다.
 *
 * 상태 값은 Seed Progress Board 와 같은 어휘를 씁니다:
 *   done · in-progress · not-ready · not-planned
 *   ⚠ `not-ready`(할 예정인데 아직) 와 `not-planned`(할 계획이 없음) 를 섞지 마세요 — 처방이 다릅니다.
 */

/** Figma 열 — 오너 결정으로 전 항목 동일 값. 라이브러리가 생기면 이 상수를 없애고 항목별로 채웁니다. */
export const FIGMA_STATUS = 'not-planned';
export const FIGMA_REASON = 'Figma 파일에 컴포넌트 라이브러리가 없습니다(페이지 1개 · 참조 노드는 전광판 레이아웃 타일 26개). 오너 결정으로 계획 없음 처리.';

/**
 * WPF 열 — 제품 테마(PintelDs*.xaml)에서 실제로 스타일이 있는 것만 done.
 *   키는 우리 문서 id(COMPONENT_DOCS) 이고, `by` 는 그 판단의 근거입니다.
 *   여기 없는 문서 id 는 자동으로 `not-ready`(제품 테마에 스타일 없음)로 읽힙니다.
 */
export const WPF = {
  // ⚠ 이 항목은 **done 이 될 수 없는 종류**입니다 — 웹 공용의 존재 이유가 순서 강제인데
  //   XAML Style 은 형제 순서를 정하지 못합니다(순서는 개발자가 StackPanel 에 적는 대로).
  //   Chart 와 같이 스타일이 아니라 **규격**만 냅니다.
  'action-area-default':   { status: 'in-progress', by: 'xaml/components/PintelDsActionArea.xaml (이 레포 산출물) — 간격(제품과 같은 8px)·정렬·변형 고정 + IsDefault/IsCancel 은 냅니다. **순서는 XAML 이 강제하지 못합니다** · 제품 미병합 · 높이가 제품(30)과 2px 다름(우리 축 32)' },
  'button-primary':        { status: 'done',        by: 'PintelDsButtons.xaml · Button / PintelDsButtonsDx.xaml · dx:SimpleButton (제품 소유·hex 직접) + xaml/components/PintelDsButton.xaml (토큰 파생 산출물, 제품 미병합)' },
  // ⚠ 아래 둘은 **별도 파일이 아닙니다** — 공용 Button 의 축입니다(text = variant ghost/link,
  //   icon = size icon/icon-sm/icon-xs). 웹 쪽 DS_MODULES 도 세 문서가 같은 파일을 가리킵니다.
  //   전에는 이 표에 항목이 없어 **만들어져 있는데 Not Ready 로** 세고 있었습니다(nav-top 과 같은 종류의 누락).
  'button-text':           { status: 'in-progress', by: 'xaml/components/PintelDsButton.xaml · Pintel.Button.Ghost / Pintel.Button.Link (토큰 파생 산출물, 제품 미병합) — 제품 테마에는 대응 변형이 없습니다' },
  'button-icon':           { status: 'in-progress', by: 'xaml/components/PintelDsButton.xaml · Pintel.Button.Padding.Icon / .IconSm / .IconXs + Control.Default/Sm/Xs (정사각은 Width 를 Height 와 같게 지정) · 제품 미병합' },
  'control-checkbox':      { status: 'done',        by: 'PintelDsCheckBox.xaml · CheckBox (+ PintelDsForm.xaml)' },
  'control-select':        { status: 'done',        by: 'PintelDsForm.xaml · dxe:ComboBoxEdit · ComboBoxEditItem · ListBoxEdit · PopupContentContainer' },
  'field-number':          { status: 'done',        by: 'PintelDsForm.xaml · dxe:SpinEdit' },
  'table-default':         { status: 'done',        by: 'PintelDsGrid.xaml · dxg:GridControl · TableView · GridColumnHeader · RowControl · stickyHead · variant sunken · headHeight 미대응(2026-11-04)' },
  'control-datepicker':    { status: 'in-progress', by: 'PintelDsGrid.xaml · dxe:DateEditSettings — 표 셀 안 편집기만 있고 단독 입력 스타일은 없습니다' },
  'section-header-default': { status: 'in-progress', by: 'PintelDsForm.xaml · GroupBox · Label — 제목 띠는 있으나 우리 공용의 trailing 슬롯이 없습니다' },
  'card-panel':            { status: 'in-progress', by: 'PintelDsForm.xaml · Border · ContentControl — 표면은 있으나 헤더/푸터 구조가 없습니다' },
  'present-menu':          { status: 'in-progress', by: 'PintelDsForm.xaml · dxe:PopupContentContainer — 팝업 표면만 있고 메뉴 항목 스타일이 없습니다' },
  // ⚠ 이 항목만 근거의 성격이 다릅니다 — **제품 테마가 아니라 우리 레포의 WPF 산출물**입니다.
  //   done 으로 두지 않은 이유: 제품이 아직 PintelTokens.generated.xaml 을 병합하지 않아
  //   이 스타일을 참조할 수 없습니다(전달 경로 부재). 스타일은 있고 소비처가 없는 상태입니다.
  'loading-default':       { status: 'in-progress', by: 'xaml/components/PintelDsLoading.xaml — 스피너·determinate 바 완료 · indeterminate 는 이동 거리가 컨테이너 폭 비례라 순수 XAML 불가(컨버터 필요)' },
  'control-check-group':   { status: 'in-progress', by: 'xaml/components/PintelDsCheckBox.xaml (CheckBox 포함) — "전체" 연동은 ViewModel 몫 · ⚠ 미선택 테두리가 웹 Checkbox(알파 0.52)와 다름(토큰 0.322 채택, 오너 결정 대기)' },
  'control-slider':        { status: 'in-progress', by: 'xaml/components/PintelDsSlider.xaml — Single/Highlight·readOnly 완료 · Range(썸 2개)·markers 는 WPF Slider 로 불가(커스텀 컨트롤 필요)' },
  'chart-default':         { status: 'in-progress', by: 'xaml/components/PintelDsChart.xaml — **규격 리소스만**(축선·눈금·막대 반경/두께). 컨트롤은 recharts 대응물이 없어 라이브러리별 구현(제품은 DevExpress)' },
  'media-video':           { status: 'not-ready',   by: '⚠ 색 12종 중 3종만 토큰입니다(상태 tint/테두리/문구색·그라데이션이 축 밖). 먼저 VIDEO_STATE 팔레트를 토큰화해야 이식 가능 — 그 전에는 XAML 에 hex 12개를 손으로 적게 됩니다' },
  'control-radio':         { status: 'in-progress', by: 'xaml/components/PintelDsRadio.xaml (이 레포 산출물) — 제품 테마에는 RadioButton 스타일이 0건 · 제품 미병합' },
  'feedback-notice':       { status: 'in-progress', by: 'xaml/components/PintelDsNotice.xaml (이 레포 산출물) — 웹 variant capsule(2026-11-11 타이틀바) 미반영 · 조치 버튼은 Pintel.Button.* 가 없어 소비자 몫 · 아이콘 Geometry 는 Tag 로 받음(Pintel.Icon.* 부재)' },
  'breadcrumb-default':    { status: 'in-progress', by: 'xaml/components/PintelDsBreadcrumb.xaml (이 레포 산출물) — 제품 테마 미병합 · ViewModel 이 IsCurrent 를 채워야 함(XAML 은 마지막 항목을 셀 수 없음) · aria-current 대응 WPF 속성 없음' },
  'event-badge-default':   { status: 'in-progress', by: 'xaml/components/PintelDsEventBadge.xaml (이 레포 산출물) — 제품 테마는 아직 Pintel.* 를 병합하지 않아 참조 불가 · 등급 글자 합성은 ViewModel 몫(XAML 이 못 함)' },
  // ── 2026-09-21 에 **WPF 를 먼저 만들고 웹이 따라온** 네 항목입니다(아래 4줄).
  //   순서가 반대였던 것은 이때가 처음이고, 그래서 축·색 판단이 XAML 쪽에 먼저 적혔습니다.
  //   ⚠ 두 산출물이 같은 판단을 공유하므로 **값을 바꿀 때는 두 파일을 같이** 고치세요.
  // ── 오버레이 묶음 — 규격이 **Popover 를 기반**이라 못박아 표면을 한 곳에서만 정했습니다.
  'present-popover':       { status: 'in-progress', by: 'xaml/components/PintelDsOverlay.xaml · Pintel.Overlay.Surface (이 레포 산출물) — 떠 있는 판의 표면 정본 · 경계 플립은 WPF Popup 이 해 줍니다 · 제품 미병합 · ⚠ **방향 화살표는 내지 못했습니다**(앵커·판의 실제 좌표가 필요한데 순수 XAML 에 그 계산이 없습니다 — 웹은 그립니다)' },
  'present-tooltip':       { status: 'in-progress', by: 'xaml/components/PintelDsOverlay.xaml · Pintel.Tooltip (ToolTip 컨트롤 스타일 + 지연 300 · 최대 너비 220) · 제품 미병합 · 키보드 포커스 노출은 WPF 가 처리' },
  'present-popup':         { status: 'in-progress', by: 'xaml/components/PintelDsOverlay.xaml · Pintel.Popup.Panel/Title/Body/Dimmer (이 레포 산출물) · 제품 미병합 · ⚠ 모달의 **가두기는 창(ShowDialog)** 이 합니다 — 웹은 네이티브 dialog 가 포커스 가두기까지 해 주므로 두 산출물의 구현이 다릅니다 · 버튼은 Pintel.Button.* + ActionArea' },
  'present-autocomplete':  { status: 'in-progress', by: 'xaml/components/PintelDsOverlay.xaml · Pintel.Overlay.Surface (목록 판) + PintelDsSearchField.xaml (입력) — 조각을 새로 만들지 않고 둘을 조립합니다 · 제품 미병합 · ⚠ 디바운스·일치 강조·키보드 이동은 ViewModel 몫(웹 공용은 컴포넌트가 처리)' },
  'feedback-section-message': { status: 'in-progress', by: 'xaml/components/PintelDsMessage.xaml (이 레포 산출물) — 4톤 상자 + 제목/본문 글자 스타일 · 표면은 **대비 실측으로** Elevated.Alternative(Elevated.Normal 위에서는 info 가 4.49 로 AA 미달) · 제품 미병합 · ⚠ 제목 색은 톤마다 달라 화면이 Foreground 로 넣습니다(Style 이 자식 색을 톤별로 못 바꿉니다) · ⚠ info 는 아이콘 없음(세트에 info 글리프 부재)' },
  'toast-default':         { status: 'in-progress', by: 'xaml/components/PintelDsMessage.xaml · Pintel.Toast (상자와 같은 톤 규칙 + 부양 그림자) · 제품 미병합 · ⚠ **스스로 사라지기(3~5초)와 쌓기는 화면 몫**입니다 — 순수 XAML 에 타이머가 없습니다(웹 공용은 컴포넌트가 처리하므로 두 산출물이 이 점에서 다릅니다)' },
  'control-switch':        { status: 'in-progress', by: 'xaml/components/PintelDsSwitch.xaml (이 레포 산출물) — 2축(40×22 · 30×18, 트랙은 글리프라 클릭 높이 축 밖이 맞습니다) · 제품 미병합 · ⚠ **손잡이가 미끄러지지 않습니다**(이동 거리가 축마다 다른 상수인데 WPF 애니메이션 To 는 TemplateBinding 불가) — 웹은 미끄러집니다' },
  'accordion-default':     { status: 'in-progress', by: 'xaml/components/PintelDsAccordion.xaml (이 레포 산출물) — Expander 기반(IsExpanded·키보드·자동화 피어가 기본) · 2축(40·32) · 제품 미병합 · ⚠ 웹의 세 번째 칸 inline(높이를 정하지 않음)은 만들지 않았습니다(쓰는 곳 없음) · ⚠ 캐럿 회전이 즉시(각도 애니메이션 To 를 템플릿에서 못 받음)' },
  'feedback-pushbadge':    { status: 'in-progress', by: 'xaml/components/PintelDsPushBadge.xaml (이 레포 산출물) — 4축(숫자·점 × 기본·위험) · 알약 · 어두운 패널 대비 테두리 · 제품 미병합 · ⚠ **「0이면 비표시」와 「99+ 축약」은 ViewModel 몫**(순수 XAML 에 값 비교가 없습니다 — 웹 공용은 컴포넌트가 처리하므로 두 산출물이 이 점에서 다릅니다) · 겹치기는 배치(Margin 0,-4,-4,0)가 합니다' },
  'framed-style-default':  { status: 'in-progress', by: 'xaml/components/PintelDsFramed.xaml (이 레포 산출물) — GroupBox 기반(라벨이 테두리에 걸치는 것·그룹 자동화 피어가 기본) · 3톤(기본·Selected·Negative) · 포커스는 IsKeyboardFocusWithin · 제품 미병합 · ⚠ 제품 테마의 GroupBox(제목 띠 있는 폼 그룹)와 **다른 것**이니 합치지 마세요' },
  'nav-top':               { status: 'in-progress', by: 'xaml/components/PintelDsTopNavigation.xaml (이 레포 산출물) — **스타일이 아니라 부품·규격**(띠 높이 40 · 표면 · 아래 검정 구분선 · 브랜드/보조 글자 · 창 컨트롤 1칸). 상단 크롬은 창의 일부라 조립은 제품(ThemedWindow)이 합니다 · 계정·언어 팝업과 시계는 제품 몫 · 제품 미병합' },
  'field-search':          { status: 'in-progress', by: 'xaml/components/PintelDsSearchField.xaml (이 레포 산출물) — 2크기(32·40, 둘 다 클릭 높이 축) · 좌측 돋보기 고정 · 값이 있을 때만 초기화 노출 · 제품 미병합 · ⚠ 초기화 동작과 Enter/ESC 는 화면 몫(순수 XAML 로는 불가)' },
  'control-segmented':     { status: 'in-progress', by: 'xaml/components/PintelDsSegmented.xaml (이 레포 산출물) — ListBox 기반(SelectedItem·키보드 이동을 WPF 가 줌) · 2크기(24·32) · 제품 미병합 · ⚠ 규격의 Sliding 하이라이트는 항목 좌표 계산이 필요해 순수 XAML 불가(전환이 즉시) · ⚠ 활성 라벨은 대비 실측(3.28)으로 브랜드 파랑 대신 흰색' },
  'control-checkmark':     { status: 'in-progress', by: 'xaml/components/PintelDsCheckmark.xaml (이 레포 산출물) — 3크기(글자 13·15·17이 축이고 체크·간격이 따라옴) · 표시 전용(IsHitTestVisible=False) · 제품 미병합 · ⚠ 강조색은 규격의 #00A9FF(=상태 info)가 아니라 Primary 로 냈습니다(선택색은 Checkbox 와 같아야 합니다)' },
  'play-button-default':   { status: 'in-progress', by: 'xaml/components/PintelDsPlayButton.xaml (이 레포 산출물) — 3크기·play/pause 토글·호버 확대 완료 · 제품 미병합 · 프로스트 blur 는 이식 불가(WPF 에 배경 흐리기 없음 — 흰 원 92%만 옮김) · 썸네일/스크림 배치는 화면 몫' },
  'content-badge-default': { status: 'in-progress', by: 'xaml/components/PintelDsBadge.xaml (이 레포 산출물) — 제품 테마는 아직 Pintel.* 를 병합하지 않아 참조 불가 · tone 은 XAML 로 못 냄(런타임 알파 계산)' },
  'chip-closeable':        { status: 'in-progress', by: 'xaml/components/PintelDsChip.xaml (이 레포 산출물) — 제품 테마는 아직 Pintel.* 를 병합하지 않아 참조 불가' },
  'filter-button-default': { status: 'in-progress', by: 'xaml/components/PintelDsFilterButton.xaml (이 레포 산출물) — 트리거 + 인라인 개수 칩 · 제품 미병합 · ⚠ 제품의 PintelDsSearch.xaml 은 dxg:GridSearchControl(표 검색)이라 근거가 아닙니다 · ⚠ 높이를 **32(축)** 로 냈습니다 — 웹 공용이 34(축 밖)라 **웹 쪽이 2px 내려와야** 맞습니다(별도 승인 건) · 조건 패널은 화면의 Popup 몫' },
};

/** 제품 테마에 있으나 우리 문서에 대응 항목이 없는 것 — 반대 방향의 갭. 보고용입니다. */
export const WPF_ONLY = [
  { name: 'ScrollBar / Thumb', by: 'PintelDsScrollBar.xaml', note: '웹은 CSS ::-webkit-scrollbar 로 처리해 문서 항목이 없습니다' },
  { name: 'ThemedWindow', by: 'PintelDsWindow.xaml', note: '창 크롬은 WPF 전용 — 웹에는 대응물이 없습니다' },
  { name: 'ToggleButton(아이콘)', by: 'PintelDsIcons.xaml', note: '아이콘 토글 — 우리 문서에는 Icon button 으로만 있습니다' },
  { name: 'PasswordBoxEdit', by: 'PintelDsForm.xaml', note: '비밀번호 입력 — 로그인 화면 예시에만 있고 공용 문서가 없습니다' },
  { name: 'LayoutItem / LayoutItemLabel', by: 'PintelDsForm.xaml · dxlc:*', note: 'DevExpress 폼 레이아웃 — 웹은 flex 로 조립합니다' },
];

export const STATUS_LABEL = {
  done: 'Done',
  'in-progress': 'In Progress',
  'not-ready': 'Not Ready',
  'not-planned': 'Not Planned',
};

/** 상태의 뜻 — 표 아래 범례에 그대로 노출합니다. 섞이면 처방이 달라집니다. */
export const STATUS_MEANING = {
  done: '그 플랫폼에서 바로 쓸 수 있습니다',
  'in-progress': '일부만 있습니다 — 근거 칸에 무엇이 빠졌는지 적혀 있습니다',
  'not-ready': '할 자리는 있는데 아직 없습니다',
  'not-planned': '할 계획이 없습니다 — 없는 것과 다릅니다',
};
