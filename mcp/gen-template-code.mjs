/**
 * Library 화면 예시(Templates)의 JSX 소스를 추출해 src/data/templates-code.js 로 생성합니다.
 *
 * MCP가 각 화면의 "실제 코드"를 문서로 노출하기 위한 데이터입니다.
 * 빌드 시 자동 실행되어(package.json build 훅) 원본과 어긋나지 않습니다.
 *   직접 실행:  node mcp/gen-template-code.mjs
 *              node mcp/gen-template-code.mjs --check   (낡으면 종료코드 1)
 *
 * 추출 방식: 이 코드베이스는 모든 최상위 함수가 0열(column 0)의 `}` 로 닫히므로,
 *   `function Name(` 부터 그 뒤 첫 번째 0열 `}` 까지를 잘라냅니다. (중첩 블록의 닫는 괄호는 들여쓰기됨)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pruneFlags } from './prune-flags.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const OUT = 'src/data/templates-code.js';
const checkOnly = process.argv.includes('--check');

// 템플릿 id → { 소스 파일, 함수명, include?: 같은 파일의 헬퍼 컴포넌트명[] }
//
// include 를 쓰는 이유 — 화면 본체가 **다른 함수에 들어 있는** 경우가 있습니다.
//   resolveWrapper 는 "본문이 <X/> 하나만 반환하는 얇은 래퍼"만 따라가므로,
//   화면이 배경 + 얹은 창처럼 두 조각으로 되어 있으면 창 쪽을 놓칩니다.
//   그러면 두 가지가 조용히 틀립니다:
//     ① MCP 가 주는 "공용 코드"가 껍데기라 그것만 보고는 화면을 만들 수 없습니다.
//     ② usage-index·check:cmpuse 가 창 안의 공용 컴포넌트를 세지 못해
//        "공용을 쓰는데 안 쓴다"고 판정합니다(이벤트 자동 팝업이 실제 사례).
//   자동으로 모든 헬퍼를 따라가지 않는 것은 의도입니다 — PrevaxTitleBar 처럼 37화면이 공유하는
//   크롬까지 끌어오면 화면마다 코드가 부풀고 usage-index 가 전 화면을 다 걸어 영향 범위가 무의미해집니다.
//   그래서 **화면 본체가 실제로 그 안에 있는 경우만** 손으로 지정합니다.
const SCREENS = {
  'library-dashboard':    { file: 'src/components/Library.jsx', fn: 'PrevaxDashboardScreen' },
  'library-signup':       { file: 'src/components/Library.jsx', fn: 'SignupScreen' },
  'library-login':        { file: 'src/components/Library.jsx', fn: 'LoginScreen', include: ['Field', 'EyeIcon', 'ClearButton'] },
  'library-selective':    { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveScreen', include: ['actionFilters', 'BatchActionRow'] },
  'library-selective-active': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-selective-eventdetail': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveEventDetailScreen', include: ['actionFilters'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-selective-away': { file: 'src/components/Library.jsx', fn: 'PrevaxAwayReceiverScreen', include: ['actionFilters', 'BatchActionRow', 'BatchActionWindow'] },
  'library-unassigned':   { file: 'src/components/Library.jsx', fn: 'PrevaxUnassignedScreen' },
  'library-dragnet':      { file: 'src/components/Library.jsx', fn: 'DragnetInvestigationWindow' },
  'library-live':         { file: 'src/components/Library.jsx', fn: 'PrevaxLiveScreen' },
  'library-live-focus':   { file: 'src/components/Library.jsx', fn: 'PrevaxLiveFocusScreen' },
  'library-live-web':     { file: 'src/components/Library.jsx', fn: 'PrevaxLiveWebScreen' },
  'library-auto-switch':  { file: 'src/components/Library.jsx', fn: 'PrevaxAutoSwitchScreen' },
  'library-auto-window-unified': { file: 'src/components/Library.jsx', fn: 'PrevaxAutoWindowUnifiedScreen' },
  // 두 화면의 본체는 EventPopupWindow(팝업 창) 안에 있습니다 — 4컷 페이지는 그것을 상태별로 4번,
  //   화면 표시 페이지는 실시간 영상 위에 한 번 얹습니다. 창을 빼면 남는 건 배치 코드뿐입니다.
  'library-event-popup':  { file: 'src/components/Library.jsx', fn: 'PrevaxEventPopupScreen', include: ['EventPopupWindow'] },
  'library-event-popup-live': { file: 'src/components/Library.jsx', fn: 'PrevaxEventPopupLiveScreen', include: ['EventPopupWindow'] },
  // GIS 관제 하단 띠는 가로형 미니 카드(GisMiniCard · 2026-10-02)이고, 선택 표면 · 사진 배정은 모듈 함수에서 받습니다 — 함께 싣지 않으면 MCP 코드에 카드가 빠집니다.
  // 지도 그림(GisMapArt)과 3D 카메라(Camera3DArt)도 모듈 함수입니다 — 빼면 MCP 코드에 이름만 있고 그림이 없습니다(2026-10-21).
  // prune — 원본 GIS 는 시안 8개와 같은 함수라 **시안 분기를 걷어 내고** 싣습니다(mcp/prune-flags.mjs · 2026-11-16 오너 「개발자가 MCP 링크 가지고 있으니까 잘 반영되도록」).
  //   이 이름들은 원본(RENDERERS 의 <PrevaxGisScreen />)에서 늘 비어 있는 시안 prop 입니다 — 시안을 하나 더 만들면 그 prop 을 여기 더하세요.
  //   tilt 는 상태지만 바꾸는 단추(3D 보기)가 시안에만 있어 원본에서 늘 false 입니다.
  'library-gis-monitor':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'GisCardFrameEdge', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox', 'GisMapArt'], prune: ['autoTilt', 'autoTidy', 'autoPinShape', 'autoLegendLite', 'autoMiniStamp', 'autoPinHit', 'mapImage', 'tilt'] },
  'library-auto-gis-pin-shape':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  'library-auto-gis-legend-lite':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  'library-auto-gis-mini-stamp':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  'library-auto-gis-pin-hit':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  'library-auto-gis-dark-map':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  'library-auto-gis-tidy':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisMiniCard', 'cardMotion', 'selectionStyles', 'assignScenes', 'gisCamPinBox'] },
  // 시안에만 얹은 그림(GisCamFaultTag 등)은 **이 시안의 include 에는 넣고 원본(library-gis-monitor)에는 넣지 않습니다**(DESIGN.md 「Library 시안 옵션」 · 2026-10-22).
  // ⚠ Camera3DGL 은 src/components/gisCamGL.js(+ three)가 있어야 그립니다 — 그 파일은 MCP 코드에 안 실립니다. 그래서 PrevaxGisScreen 함수 기본값은 camLook 'soft' 로 둡니다(Library 시안 기본만 'gl').
  'library-auto-gis-tilt':  { file: 'src/components/Library.jsx', fn: 'PrevaxGisScreen', include: ['GisDensityLayer', 'GisDensityLegend', 'gisDensityGrid', 'gisDensityCells', 'gisDensitySeats', 'gisDensitySeatAt', 'gisDensityRamp', 'gisFloorFade', 'gisDensityFloorInk', 'gisHsl', 'gisDensityMats', 'gisDensityMatOf', 'gisDensityDraw', 'gisPoleEquip', 'gisPickInk', 'gisBurst', 'gisBurstRoll', 'gisBatch', 'gisNearDelay', 'gisSlotFrom', 'gisSlotWait', 'GisLegendMarks', 'GisClipProgress', 'Camera3DClay', 'Camera3DSoft', 'Camera3DGL', 'GisSlotText', 'gisCountStyle', 'GisTileLayer', 'gisLonLatPx', 'GisFaceDetail', 'GisComplexLots', 'gisInkGray', 'GisMiniCard', 'GisCardFrameEdge', 'GisStripPager', 'GisPoleBox', 'gisPoleBox', 'cardMotion', 'selectionStyles', 'assignScenes', 'GisMapArt', 'Camera3DArt', 'cam3dDims', 'cam3dRot', 'cam3dLens', 'gisCamPinBox', 'gisCamAim', 'gisCamFov', 'gisCamHeads', 'GisLightLayer', 'gisLightFrame', 'gisLightMarks', 'hull2d', 'gisGroundEllipse', 'GisCamFaultTag', 'GisMapTag', 'GisEventTimeline', 'GisEventStats', 'GisCamListHead', 'GisCamNo', 'GisEvtLines', 'GisPanelRule', 'GisPanelHead', 'gisFrost', 'gisBackdrop', 'gisLift', 'gisMute', 'gisPersp', 'gisTagDepthK', 'GisEventHud', 'gisHudStats', 'gisMapGlass', 'gisSolidSkin', 'gisPalantirSkin', 'gisPalBrand', 'gisPalMono', 'GisPalMarquee', 'GisPalGrid', 'GisPalReticle', 'GisPalReadout', 'GisPalIdx', 'gisRaycastSkin', 'gisRayBrand', 'gisRayKeyLook', 'GisRayKey', 'GisRayGlowStripe', 'GisRayKeys', 'GisRayActionBar', 'GisRayStripHints', 'GisRayHint', 'GisRaySearch', 'GisRayRowTail', 'GisRayDots', 'GisRayFocus', 'GisRayPalette', 'GisRayTile', 'GisRayTag', 'gisGothamSkin', 'gisGxBrand', 'GisGxNavbar', 'GisGxRail', 'GisGxPanelHead', 'GisGxInspector', 'GisGxExplorer', 'GisGxMapBar', 'GisGxStrip', 'GisGxCard', 'gisGxTone', 'gisGxDot', 'gisGxSec', 'GisRaySearchBar', 'GisRayListTitle', 'GisRayCamTile', 'GisRayFooter', 'GisRayDetail', 'GisRayExplorer', 'GisRayMapBar', 'GisRayStrip', 'GisRayEvtRow', 'LiquidRim', 'gisMemoArt', 'gisPaintPan'] },
  'library-settings':     { file: 'src/components/Library.jsx', fn: 'PrevaxSettingsScreen' },
  'library-data-retention': { file: 'src/components/Library.jsx', fn: 'PrevaxSettingsScreen' },
  'library-events':       { file: 'src/components/Library.jsx', fn: 'PrevaxSettingsScreen' },
  'library-alarm-settings': { file: 'src/components/Library.jsx', fn: 'PrevaxAlarmSettingsScreen' },
  'library-history':      { file: 'src/components/Library.jsx', fn: 'PrevaxHistoryScreen' },
  'library-stats':        { file: 'src/components/Library.jsx', fn: 'PrevaxStatsScreen', include: ['twoDigits'] },
  'library-ux-agent':     { file: 'src/components/Library.jsx', fn: 'UxAgentReportScreen' },
  'library-changelog':    { file: 'src/components/Changelog.jsx', fn: 'ChangelogScreen' },
  'library-agent-skills': { file: 'src/components/AgentSkills.jsx', fn: 'AgentSkillsScreen' },
  'library-event-search': { file: 'src/components/Library.jsx', fn: 'PrevaxEventSearchScreen', include: ['twoDigits'] },
  'library-camera-form':  { file: 'src/components/Library.jsx', fn: 'PrevaxCameraFormScreen' },
  'library-camera-form2': { file: 'src/components/Library.jsx', fn: 'PrevaxCameraFormScreen2' },
  'library-event-def-add': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDefAddScreen' },
  'library-camera-group': { file: 'src/components/Library.jsx', fn: 'PrevaxCameraGroupScreen' },
  'library-event-activation': { file: 'src/components/Library.jsx', fn: 'PrevaxEventActivationScreen' },
  'library-event-def': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDefScreen' },
  'library-event-display': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDisplayScreen' },
  'library-event-display-simple': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDisplaySimpleScreen' },
  'library-event-display-proxy': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDisplayScreen' },
  'library-event-display-proxy2': { file: 'src/components/Library.jsx', fn: 'PrevaxEventDisplayProxy2Screen' },
  'library-account-mgmt': { file: 'src/components/Library.jsx', fn: 'PrevaxAccountMgmtScreen' },
  'library-account-mgmt-noperm': { file: 'src/components/Library.jsx', fn: 'PrevaxAccountMgmtScreen' },
  'library-permission':   { file: 'src/components/PermissionSettings.jsx', fn: 'PrevaxPermissionScreen' },
  'library-permission2':  { file: 'src/components/PermissionSettings.jsx', fn: 'PrevaxPermissionScreen2' },
  'library-vms-display': { file: 'src/components/Library.jsx', fn: 'PrevaxVmsDisplayScreen' },
  'library-vms-display2': { file: 'src/components/Library.jsx', fn: 'PrevaxVmsDisplayScreen2' },
  'library-vms-display3': { file: 'src/components/Library.jsx', fn: 'PrevaxVmsDisplayScreen3' },
  'library-vms-display4': { file: 'src/components/Library.jsx', fn: 'PrevaxVmsDisplayScreen4' },
  'library-tile-split': { file: 'src/components/Library.jsx', fn: 'PrevaxTileSplitScreen' },
  'library-dashboard2': { file: 'src/components/Library.jsx', fn: 'PrevaxDashboard2Screen', include: ['npuGlass', 'gisBackdrop', 'LiquidRim', 'PadLargeTitle'] },
  'library-dashboard3': { file: 'src/components/DashboardShadcnRaw.jsx', fn: 'PrevaxDashboard3Screen' },
  'library-unassigned2': { file: 'src/components/Library.jsx', fn: 'PrevaxUnassigned2Screen' },
  'library-ai-verify': { file: 'src/components/Library.jsx', fn: 'PrevaxAiVerifyScreen' },
  // ⚠ EvtCard·TypedCaption 은 **모듈 스코프**라 화면 함수 본문에 없습니다 — include 로 함께 담지 않으면
  //   MCP 가 주는 공용 코드에 카드가 통째로 빠집니다(check:cmpuse 가 AiVerdictBadge 누락으로 잡았습니다).
  // ⚠ EvtOccurLine(상세정보 발생 문장 판 · 2026-11-24)도 모듈 스코프입니다 — 첫 판에 호출만 실리고 정의가 0 이었습니다(코치 K-65). AiDetailMeta 는 아직 정의가 안 실립니다(AI_VERDICT 를 따라가야 함 · 남은 부채).
  // ⚠ ArriveRow(좌측 목록 줄의 열림)도 모듈 스코프입니다 — 2026-10-01 에 빠진 채 실려 태그만 있고 정의가 없었습니다(하네스 코치 지적).
  'library-selective-ai': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['SeverityBand', 'gisBackdrop', 'actionFilters', 'EvtOccurLine', 'EvtCard', 'NeoCaptionWrap', 'NeoDetailFacts', 'neoVerdict', 'neonOf', 'neoBadge', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-selective-ai-real': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['SeverityBand', 'gisBackdrop', 'actionFilters', 'EvtOccurLine', 'EvtCard', 'LiveText', 'realPastRows', 'yangjaeCams', 'EvtHeroBody', 'urgentOrder', 'NeoCaptionWrap', 'NeoDetailFacts', 'neoVerdict', 'neonOf', 'neoBadge', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'] },
  'library-selective-ai-npu': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes', 'SideBarColumn', 'NpuLoginPanel', 'NpuIosSpinner', 'Field', 'EyeIcon', 'ClearButton', 'NpuAlertPanel', 'NpuToggleSet', 'NpuSettingsPage', 'NpuSettingsWindow', 'NpuSettingsBody', 'NpuSettingRow', 'npuSettingsGroups', 'npuDefaultPrefs', 'npuAlertCounts', 'NpuCamEventList', 'npuCamEvents', 'GisPanelHead', 'useNpuClip', 'NpuClipControls', 'NpuEventVideoWindow', 'npuGlass', 'npuClipInset', 'npuSideInset', 'GisCamNo', 'GisEvtLines', 'gisFrost', 'GisPanelRule'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-selective-ai-npu2': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes', 'SideBarColumn', 'NpuLoginPanel', 'NpuIosSpinner', 'Field', 'EyeIcon', 'ClearButton', 'NpuAlertPanel', 'NpuToggleSet', 'NpuSettingsPage', 'NpuSettingsWindow', 'NpuSettingsBody', 'NpuSettingRow', 'npuSettingsGroups', 'npuDefaultPrefs', 'npuAlertCounts', 'NpuCamEventList', 'npuCamEvents', 'GisPanelHead', 'useNpuClip', 'NpuClipControls', 'NpuEventVideoWindow', 'npuGlass', 'npuClipInset', 'npuSideInset', 'GisCamNo', 'GisEvtLines', 'gisFrost', 'GisPanelRule', 'NpuCamGrid', 'VideoGridBar', 'LiquidRim'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-auto-selective-row-keys': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-auto-batch-count-blue': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-auto-ai-real-fast': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-auto-ai-real-fast-full': { file: 'src/components/Library.jsx', fn: 'PrevaxSelectiveActiveScreen', include: ['actionFilters', 'EvtOccurLine', 'EvtCard', 'TypedCaption', 'ArriveRow', 'BatchActionRow', 'BatchActionWindow', 'cardMotion', 'selectionStyles', 'aiRingVars', 'assignScenes'], prune: ['neo', 'liveClock', 'singleBox', 'realPast', 'heroFirst', 'seqNext', 'heroTs', 'heroNow', 'heroWhy', 'urgent', 'dangerPend'] },
  'library-event-search-ai': { file: 'src/components/Library.jsx', fn: 'PrevaxEventSearchScreen', include: ['twoDigits'] },
  'library-menu-setting': { file: 'src/components/Library.jsx', fn: 'PrevaxMenuSettingScreen' },
  'library-permission-gates': { file: 'src/components/Library.jsx', fn: 'PrevaxPermissionGatesScreen' },
  'library-landing-setting': { file: 'src/components/Library.jsx', fn: 'PrevaxLandingSettingScreen' },
  'library-landing-noscreen': { file: 'src/components/Library.jsx', fn: 'PrevaxLandingNoScreen' },
  'library-sdr-overlay': { file: 'src/components/Library.jsx', fn: 'PrevaxSdrOverlayScreen' },
  'library-sdr-style': { file: 'src/components/Library.jsx', fn: 'PrevaxSdrStyleScreen' },
  'library-mcp':          { file: 'src/components/McpStatus.jsx', fn: 'McpStatusScreen' },
  'library-rag-pipeline': { file: 'src/components/RagPipeline.jsx', fn: 'RagPipelineScreen' },
  'library-auto-proposals': { file: 'src/components/AutoProposals.jsx', fn: 'AutoProposalsScreen' },
  'library-gis-web': { file: 'src/components/Library.jsx', fn: 'PrevaxGisWebScreen', include: ['GisMapArt', 'Camera3DArt', 'GisSlotText', 'gisCountStyle', 'cam3dDims', 'cam3dRot'] },
  'library-nvr': { file: 'src/components/Library.jsx', fn: 'PrevaxNvrScreen', include: ['PadLargeTitle', 'nvrTabs', 'nvrPageIn', 'VideoGridBar', 'gisFrost', 'gisBackdrop', 'GisCardFrameEdge', 'npuGlass', 'nvrTool', 'NvrWellEdge', 'NvrWellLight', 'LiquidRim'] },
  'library-nvr-settings': { file: 'src/components/Library.jsx', fn: 'PrevaxNvrSettingsScreen', include: ['nvrNum', 'nvrTabs', 'nvrPageIn', 'nvrTabGo', 'nvrTabScreen', 'nvrTool', 'npuGlass', 'gisFrost', 'gisBackdrop', 'LiquidRim', 'NvrWellEdge', 'NvrWellLight', 'GisCardFrameEdge'] },
  'library-nvr-log': { file: 'src/components/Library.jsx', fn: 'PrevaxNvrLogScreen', include: ['PadLargeTitle', 'twoDigits', 'nvrTabs', 'nvrPageIn', 'nvrTabGo', 'nvrTabScreen', 'npuGlass', 'gisFrost', 'gisBackdrop', 'LiquidRim', 'NvrWellEdge', 'NvrWellLight', 'GisCardFrameEdge'] },
  'library-nvr-status': { file: 'src/components/Library.jsx', fn: 'PrevaxNvrStatusScreen', include: ['PadLargeTitle', 'nvrNum', 'nvrTabs', 'nvrPageIn', 'nvrTabGo', 'nvrTabScreen', 'npuGlass', 'gisFrost', 'gisBackdrop', 'LiquidRim', 'NvrWellEdge', 'NvrWellLight', 'GisCardFrameEdge'] },
  'library-fast-search': { file: 'src/components/Library.jsx', fn: 'PrevaxFastSearchScreen', include: ['GisMapArt'] },
  'library-nvr-playback': { file: 'src/components/Library.jsx', fn: 'PrevaxNvrPlaybackScreen', include: ['nvrTabs', 'nvrPageIn', 'nvrTabGo', 'nvrTabScreen', 'nvrTool', 'VideoGridBar', 'gisBackdrop', 'npuGlass', 'LiquidRim'] },
  // 고속검색_01 — 같은 함수에 _02 · _03 의 「처음 판」 결(autoRaycast · autoPalantir)이 남아 있어 _01 코드에서는 두 분기를 걷어 냅니다(prune · GIS 원본과 같은 방식).
  'library-fast-search-01': { file: 'src/components/FastSearch01.jsx', fn: 'PrevaxFastSearch01Screen', include: ['FsFigure', 'FsPhoto', 'FsGlyph'], prune: ['autoRaycast', 'autoPalantir'] },
  // 고속검색_02 · _03 · _04 는 저마다 따로 짠 화면입니다(명령 창 · 분석판 · 장면 넷 · 2026-12-23) — 찾기 규칙은 src/data/fast-search-find.js, 사진 칸은 Fs04Photo 를 같이 씁니다.
  'library-fast-search-02': { file: 'src/components/FastSearch02.jsx', fn: 'PrevaxFastSearch02Screen', include: ['fs02Skin'] },
  'library-fast-search-03': { file: 'src/components/FastSearch03.jsx', fn: 'PrevaxFastSearch03Screen', include: ['fs03Skin'] },
  'library-fast-search-04': { file: 'src/components/FastSearch04.jsx', fn: 'PrevaxFastSearch04Screen', include: ['fs04Skin', 'Fs04Photo'] },
};

function extractFn(srcRaw, fn) {
  // ⚠️ 줄바꿈 정규화 필수 — 원본은 CRLF다. 이전 구현은 '\n}\n' 로 닫는 괄호를 찾아
  //   CRLF 파일에서 단 한 번도 매칭되지 않았고, 그래서 모든 화면이 "함수 시작 ~ 파일 끝"으로
  //   잘려 300~530KB 덩어리가 코드로 노출됐다(함수 수십 개 포함). 아래 검증이 재발을 막는다.
  const src = srcRaw.replace(/\r\n/g, '\n');
  const re = new RegExp(`^(?:export\\s+(?:default\\s+)?)?function\\s+${fn}\\s*\\(`, 'm');
  const m = re.exec(src);
  if (!m) return null;
  const bodyFrom = m.index + m[0].length;
  // 본문 이후 첫 0열 `}` (= 이 최상위 함수의 닫는 괄호). 중첩 블록의 `}` 는 들여쓰기돼 있다.
  const rel = src.slice(bodyFrom).indexOf('\n}\n');
  const stop = rel === -1
    ? (src.endsWith('\n}') ? src.length : -1)     // 파일 마지막 함수(끝 개행 없음)
    : bodyFrom + rel + 2;                          // `}` 포함
  if (stop === -1) return null;
  // data-asset — Library 페이지 「요소 내려받기」 판의 꼬리표(2026-11-11 · 화면 동작 · 이식 대상 아님 · WPF 로 옮기지 않음) — 원본 공유 함수에 달려 있어도 MCP 코드에서는 걷어냅니다(코치 K-23).
  return src.slice(m.index, stop).trimEnd().replace(/\s+data-asset=\{`[^`]*`\}/g, '');
}

// 얇은 래퍼(본문이 다른 컴포넌트 하나만 반환)면 그 컴포넌트 정의까지 함께 싣는다.
//   래퍼만 주면 MCP가 받는 "공용 코드"가 3줄짜리 껍데기라 설계에 쓸 수 없다.
//   같은 파일에 선언된 함수 1단계만 따라간다(추정 확장 금지).
function resolveWrapper(srcRaw, code) {
  if (code.length > 400) return null;
  const m = /return\s*\(?\s*<([A-Z]\w*)\b[^>]*\/>\s*\)?\s*;/.exec(code);
  if (!m) return null;
  const inner = extractFn(srcRaw, m[1]);
  return inner ? { name: m[1], code: inner } : null;
}

// 추출 결과 검증 — 과다 추출(다른 함수까지 삼킴)을 즉시 실패로 만든다.
function validate(id, fn, code, wrapped, included = 0) {
  const decls = (code.match(/^(?:export\s+(?:default\s+)?)?function\s+\w+\s*\(/gm) || []).length;
  // 래퍼를 펼쳤으면 +1, include 로 실어 온 헬퍼마다 +1. 그 외에 더 있으면 과다 추출이다.
  const want = 1 + (wrapped ? 1 : 0) + included;
  if (decls !== want) return `함수 선언 ${decls}개 포함(${want}개여야 함) — 과다 추출`;
  if (!new RegExp(`^(?:export\\s+(?:default\\s+)?)?function\\s+${fn}\\s*\\(`).test(code)) return `첫 줄이 ${fn} 선언이 아님`;
  if (!code.endsWith('}')) return '닫는 괄호로 끝나지 않음';
  return null;
}

const fileCache = {};
const TEMPLATE_CODE = {};
const problems = [];
for (const [id, { file, fn, include = [], prune = null }] of Object.entries(SCREENS)) {
  const src = fileCache[file] || (fileCache[file] = readFileSync(join(root, file), 'utf8'));
  const code = extractFn(src, fn);
  if (!code) { problems.push(`${id}: ${fn} 추출 실패(함수 선언을 못 찾음)`); continue; }
  const w = resolveWrapper(src, code);
  let full = w ? `${code}\n\n// ── 실제 화면 본체 (${fn} 이 감싸는 컴포넌트)\n${w.code}` : code;
  // include — 화면 본체를 담고 있는 같은 파일의 헬퍼를 함께 싣는다.
  //   선언한 이름이 화면 코드에 실제로 안 나오면 오타이므로 실패시킨다(조용히 안 실리는 것을 막는다).
  let ok = true;
  for (const name of include) {
    // 컴포넌트(<Name) 또는 **함수 호출(Name()** 로 쓰여야 합니다 — 선택 표면 · 링 색 같은 값 헬퍼는 함수로 둡니다(2026-10-02 selectionStyles · aiRingVars).
    //   + 조건으로 고른 컴포넌트 값(`cond ? Camera3DClay : Camera3DArt` — 2026-11-12 클레이 카메라). 이름만 한 번 나오는 것(주석)은 여전히 안 셉니다.
    if (!new RegExp(`<${name}\\b|\\b${name}\\(|[?:]\\s*${name}\\b`).test(full)) {
      problems.push(`${id}: include 로 지정한 ${name} 이 화면 코드에 없습니다 — 이름을 확인하세요`);
      ok = false; break;
    }
    const helper = extractFn(src, name);
    if (!helper) { problems.push(`${id}: include 헬퍼 ${name} 추출 실패`); ok = false; break; }
    full += `\n\n// ── 화면이 쓰는 헬퍼 컴포넌트 (${name})\n${helper}`;
  }
  if (!ok) continue;
  if (prune) {
    try { full = pruneFlags(full, prune); } catch (e) { problems.push(`${id}: 시안 분기 걷어 내기 실패 — ${e.message}`); continue; }
  }
  const bad = validate(id, fn, full, Boolean(w), include.length);
  if (bad) { problems.push(`${id}: ${bad}`); continue; }
  TEMPLATE_CODE[id] = { fn, file, code: full, ...(w ? { wraps: w.name } : {}), ...(include.length ? { includes: include } : {}), ...(prune ? { pruned: prune } : {}) };
}
if (problems.length > 0) {
  console.error(`[gen-template-code] ❌ 추출 문제 ${problems.length}건`);
  for (const p of problems) console.error(`  · ${p}`);
  process.exit(1);
}

const out = `/* 자동 생성 파일 — 직접 수정 금지. 'node mcp/gen-template-code.mjs' 로 재생성됩니다. */
/* Library 화면 예시(Templates)의 JSX 소스. MCP get_component(code) 로 노출됩니다. */
export const TEMPLATE_CODE = ${JSON.stringify(TEMPLATE_CODE, null, 2)};
`;

// --check: 화면 소스를 고쳤는데 생성물이 낡으면, 이 파일에 기대는 것들(MCP 공용 코드 · usage-index ·
//   check:pattern 의 화면 귀속)이 조용히 옛 화면을 근거로 삼는다. 그래서 낡음을 실패로 만든다.
if (checkOnly) {
  const p = join(root, OUT);
  if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== out) {
    console.error(`[gen-template-code] ❌ ${OUT} 이 화면 소스와 어긋납니다. node mcp/gen-template-code.mjs 로 재생성하세요.`);
    process.exit(1);
  }
  console.error(`[gen-template-code] ✅ ${OUT} 최신 (${Object.keys(TEMPLATE_CODE).length}개 화면)`);
  process.exit(0);
}

writeFileSync(join(root, OUT), out, 'utf8');
console.error(`[gen-template-code] ✅ ${Object.keys(TEMPLATE_CODE).length}개 화면 코드 생성 → src/data/templates-code.js`);
