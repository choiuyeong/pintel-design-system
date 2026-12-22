/**
 * Pintel Design System — 디자인 토큰 단일 출처 (Single Source of Truth)
 * ─────────────────────────────────────────────────────────────────────────
 * color / spacing / typography(+weight) 토큰을 한 곳에서 정의합니다.
 * 화면(Library.jsx · PermissionSettings.jsx)·MCP(mcp/tools.mjs)·WPF 포팅이
 * 모두 이 모듈을 기준으로 삼습니다.
 *
 * 핵심 기반(Foundation):
 *   - SPACING        : 여백·간격·패딩의 4/8pt 스케일. 모든 레이아웃의 기준.
 *   - TYPOGRAPHY     : Typography.Style 19종. 모든 텍스트 위계의 기준.
 * 이 두 토큰이 디자인 시스템의 가장 핵심적인 기반이며, 다른 모든 토큰/컴포넌트는
 * 이 두 토큰을 기준으로 설계됩니다.
 *
 * 각 토큰은 값(value)뿐 아니라 코드 키(key) · xamlKey(WPF) · role(의미)을 병기합니다.
 *
 * 사용 단축 객체(화면 인라인 스타일용): T · TYPE · W · SP · PALETTE_DARK · PALETTE_LIGHT
 *  - T    : 시맨틱 색상(primary/positive/cautionary/error + font)
 *  - TYPE : Typography.Style 19종 ({fontSize, lineHeight, letterSpacing})
 *  - W    : font-weight 위계
 *  - SP   : Spacing 스케일(4/8pt) — '2px' 등 CSS 문자열
 */

// ─────────────────────────────────────────────────────────────────────────
// COLOR (Foundation > Color)
//  Primary 정답값은 #0066FF (오너 확정). 모든 출처를 #0066FF 계열로 통일.
// ─────────────────────────────────────────────────────────────────────────

// 브랜드(Primary) 3단계 — Normal / Strong(hover) / Heavy(pressed)
export const COLOR_PRIMARY = [
  { key: 'primary',       value: '#0066FF', xamlKey: 'Pintel.Color.Primary',       variable: '--pintel-color-primary',        role: '브랜드 대표색, 주요 버튼 및 활성 상태 하이라이트' },
  { key: 'primaryStrong', value: '#3385FF', xamlKey: 'Pintel.Color.PrimaryStrong', variable: '--pintel-color-primary-strong', role: '호버(Hover) 또는 강조가 필요한 텍스트/아이콘' },
  { key: 'primaryHeavy',  value: '#0052CC', xamlKey: 'Pintel.Color.PrimaryHeavy',  variable: '--pintel-color-primary-heavy',  role: '클릭(Active) 또는 배경과의 높은 대비가 필요한 요소' },
];

// 상태(Status) — 교통 신호 체계와 일치
export const COLOR_STATUS = [
  { key: 'positive',   value: '#1ED45A', xamlKey: 'Pintel.Color.Positive',   variable: '--pintel-color-positive',   role: '성공, 안전, 연결됨, 정상 작동 상태' },
  { key: 'cautionary', value: '#FFA938', xamlKey: 'Pintel.Color.Cautionary', variable: '--pintel-color-cautionary', role: '주의, 대기, 데이터 지연, 이상 징후' },
  // xamlKey/variable 은 Negative — 시맨틱 계층(Pintel.Semantic.Status.Negative)과 같은 어휘로 통일.
  //  (이전 표기 Native 는 오타였고 XAML 소비자가 0이던 시점에 교정했다.)
  { key: 'error',      value: '#FF6363', xamlKey: 'Pintel.Color.Negative',   variable: '--pintel-color-negative',   role: '위험, 장애, 사고 발생, 긴급 조치 필요' },
  // info 는 뒤늦게 공용화했다 — 웹(33곳)과 제품 테마(dsInfo)가 이미 같은 값을 쓰는데
  //  상태색이 3종뿐이라 토큰 없이 hex 로 박혀 있었다. 4번째 상태(정보·안내)로 승격.
  { key: 'info',       value: '#00A9FF', xamlKey: 'Pintel.Color.Info',       variable: '--pintel-color-info',       role: '정보·안내, 진행 상황 알림(위험도 없음)' },
];

// 강조(Accent) 11색 — 데이터 계열·범례·태그 "구별"용 (의미 고정 아님)
export const COLOR_ACCENT = [
  { key: 'accentRed',       value: '#FF5C5C', xamlKey: 'Pintel.Color.AccentRed',       variable: '--pintel-color-accent-red',        role: '전경 강조 — 빨강' },
  { key: 'accentRedOrange', value: '#FF7847', xamlKey: 'Pintel.Color.AccentRedOrange', variable: '--pintel-color-accent-red-orange', role: '전경 강조 — 레드 오렌지' },
  { key: 'accentOrange',    value: '#FF9F2E', xamlKey: 'Pintel.Color.AccentOrange',    variable: '--pintel-color-accent-orange',    role: '전경 강조 — 주황' },
  { key: 'accentLime',      value: '#8CD929', xamlKey: 'Pintel.Color.AccentLime',      variable: '--pintel-color-accent-lime',      role: '전경 강조 — 라임' },
  { key: 'accentGreen',     value: '#2ED45A', xamlKey: 'Pintel.Color.AccentGreen',     variable: '--pintel-color-accent-green',     role: '전경 강조 — 초록' },
  { key: 'accentCyan',      value: '#1FC8E6', xamlKey: 'Pintel.Color.AccentCyan',      variable: '--pintel-color-accent-cyan',      role: '전경 강조 — 시안' },
  { key: 'accentLightBlue', value: '#45A6F5', xamlKey: 'Pintel.Color.AccentLightBlue', variable: '--pintel-color-accent-light-blue', role: '전경 강조 — 라이트 블루' },
  { key: 'accentBlue',      value: '#5B8DEF', xamlKey: 'Pintel.Color.AccentBlue',      variable: '--pintel-color-accent-blue',      role: '전경 강조 — 파랑' },
  { key: 'accentViolet',    value: '#9B8CFA', xamlKey: 'Pintel.Color.AccentViolet',    variable: '--pintel-color-accent-violet',    role: '전경 강조 — 바이올렛' },
  { key: 'accentPurple',    value: '#C77DFF', xamlKey: 'Pintel.Color.AccentPurple',    variable: '--pintel-color-accent-purple',    role: '전경 강조 — 퍼플' },
  { key: 'accentPink',      value: '#FF7AD4', xamlKey: 'Pintel.Color.AccentPink',      variable: '--pintel-color-accent-pink',      role: '전경 강조 — 핑크' },
];

// 무채색(Neutral) 14단계 — 배경/표면/테두리/텍스트 명도 위계
export const COLOR_NEUTRAL = [
  { key: 'neutral99', value: '#FCFCFC', xamlKey: 'Pintel.Color.Neutral99', variable: '--pintel-color-neutral-99', role: '최상위 전경 텍스트 / 라이트 표면' },
  { key: 'neutral95', value: '#F2F2F2', xamlKey: 'Pintel.Color.Neutral95', variable: '--pintel-color-neutral-95', role: '강조 텍스트 / 밝은 표면' },
  { key: 'neutral90', value: '#E6E6E6', xamlKey: 'Pintel.Color.Neutral90', variable: '--pintel-color-neutral-90', role: '기본 텍스트(다크 위)' },
  { key: 'neutral80', value: '#CCCCCC', xamlKey: 'Pintel.Color.Neutral80', variable: '--pintel-color-neutral-80', role: '본문 텍스트' },
  { key: 'neutral70', value: '#B3B3B3', xamlKey: 'Pintel.Color.Neutral70', variable: '--pintel-color-neutral-70', role: '보조 텍스트' },
  { key: 'neutral60', value: '#999999', xamlKey: 'Pintel.Color.Neutral60', variable: '--pintel-color-neutral-60', role: '비활성 텍스트 / 플레이스홀더' },
  { key: 'neutral50', value: '#808080', xamlKey: 'Pintel.Color.Neutral50', variable: '--pintel-color-neutral-50', role: '중간 그레이 (아이콘·디바이더 강)' },
  { key: 'neutral40', value: '#666666', xamlKey: 'Pintel.Color.Neutral40', variable: '--pintel-color-neutral-40', role: '약한 아이콘 / 테두리 강조' },
  { key: 'neutral30', value: '#4D4D4D', xamlKey: 'Pintel.Color.Neutral30', variable: '--pintel-color-neutral-30', role: '테두리 / 구분선(밝은 편)' },
  { key: 'neutral22', value: '#383838', xamlKey: 'Pintel.Color.Neutral22', variable: '--pintel-color-neutral-22', role: '테두리 / 컨트롤 외곽' },
  { key: 'neutral20', value: '#333333', xamlKey: 'Pintel.Color.Neutral20', variable: '--pintel-color-neutral-20', role: '카드·패널 테두리' },
  { key: 'neutral15', value: '#262626', xamlKey: 'Pintel.Color.Neutral15', variable: '--pintel-color-neutral-15', role: '카드·표면 배경' },
  { key: 'neutral10', value: '#1A1A1A', xamlKey: 'Pintel.Color.Neutral10', variable: '--pintel-color-neutral-10', role: '패널 배경 / 베이스 서피스' },
  { key: 'neutral5',  value: '#0D0D0D', xamlKey: 'Pintel.Color.Neutral5',  variable: '--pintel-color-neutral-5',  role: '최하위 딥 배경' },
];

// 색상 토큰 통합(MCP 노출용) — 의미별 그룹
export const COLORS = {
  primary: COLOR_PRIMARY,
  status: COLOR_STATUS,
  accent: COLOR_ACCENT,
  neutral: COLOR_NEUTRAL,
};

// 폰트 패밀리 — 여기가 웹·WPF 양쪽의 단일 출처입니다.
//   웹: src/index.css 첫 줄의 @import 가 **같은 변형**을 실어야 합니다(이름만 바꾸면 폰트가 없어 조용히 폴백).
//   WPF: gen-xaml-tokens.mjs 가 이 값의 첫 이름을 Pintel.FontFamily 로 냅니다 —
//        제품 PC 에 설치(또는 리소스 패키징)돼 있지 않으면 조용히 시스템 폰트로 폴백합니다.
//   GOV → JP 로 옮긴 이유: 자형 선택(오너 결정). 실측상 한글·영문·숫자 폭은 표준 Pretendard 와 완전히 같고
//        GOV 보다 한글이 1.2% · 영문이 1.6% 좁습니다(잘림 위험은 줄어드는 방향).
//        JP 변형이라 **한자는 일본식 자형**으로 나갑니다 — 한자를 쓰는 자리가 생기면 이 점을 먼저 확인하세요.
export const FONT_FAMILY = "'Pretendard JP', sans-serif";

// ─────────────────────────────────────────────────────────────────────────
// FONT WEIGHT (글자 굵기 위계, Pretendard JP)
// ─────────────────────────────────────────────────────────────────────────
export const WEIGHTS = [
  { key: 'light',     value: 300, xamlKey: 'Pintel.Weight.Light',     role: '보조 설명 (가장 약한 위계)' },
  { key: 'regular',   value: 400, xamlKey: 'Pintel.Weight.Regular',   role: '본문·입력·라벨' },
  { key: 'medium',    value: 500, xamlKey: 'Pintel.Weight.Medium',    role: '강조 라벨 (구조 식별)' },
  { key: 'semibold',  value: 600, xamlKey: 'Pintel.Weight.SemiBold',  role: '인터랙티브 강조: 버튼·링크 (DS Button 스펙)' },
  { key: 'bold',      value: 700, xamlKey: 'Pintel.Weight.Bold',      role: '카드 타이틀 (히어로)' },
  { key: 'extrabold', value: 800, xamlKey: 'Pintel.Weight.ExtraBold', role: '페이지 타이틀 (최상위)' },
];

// ─────────────────────────────────────────────────────────────────────────
// ICON (Foundation > Icon) — 렌더 가능한 아이콘 세트 (icons.jsx 레지스트리와 1:1)
//  Figma "디자인 시스템 3" Icon 섹션에서 추출. name=코드 식별자, label=의미, usage=사용처.
//  상태 색: 활성 #0066FF · 주의 #FFA938 · 위험 #FF6363 · 비활성 #B1B1B2 (size 기본 20px)
// ─────────────────────────────────────────────────────────────────────────
export const ICONS = [
  { name: 'search',             label: '검색',             usage: '검색 입력·필터 영역' },
  { name: 'calendar_today',     label: '기간 / 날짜',      usage: '날짜·기간 선택(Date picker)' },
  { name: 'notifications',      label: '알림',             usage: '알림 · 미확인 표식(공군NPU 사이드바 닫힌 탭 · library-selective-ai-npu)' },
  { name: 'add',                label: '더하기',           usage: '확대 · 늘리기(지도 확대 버튼 — 승인 전 시안 library-auto-gis-tilt 만)' },
  { name: 'remove',             label: '빼기',             usage: '축소 · 줄이기(지도 축소 버튼 — 승인 전 시안 library-auto-gis-tilt 만)' },
  { name: 'videocam',           label: '녹화',             usage: '수동 녹화 켬/끔 · library-nvr' },
  { name: 'videocam_off',       label: '연결 끊김',        usage: '연결 끊긴 영상 채널 · library-nvr' },
  { name: 'image',              label: '스냅샷',           usage: '스냅샷(정지 화면 저장) · library-nvr' },
  { name: 'volume_up',          label: '소리',             usage: '영상 소리 켬/끔 · library-nvr' },
  { name: 'mic',                label: '마이크',           usage: '양방향 음성 켬/끔 · library-nvr' },
  { name: 'fullscreen',         label: '전체 화면',        usage: '영상 전체 화면 · library-nvr' },
  { name: 'desktop_windows',    label: '모니터',           usage: '모니터별 장치 보기 — 뜻 가정(목업) · library-nvr 만' },
  { name: 'label',              label: '태그',             usage: '태그별 장치 보기 — 뜻 가정(목업) · library-nvr 만' },
  { name: 'place',              label: '위치',             usage: '위치별 장치 보기 — 뜻 가정(목업) · library-nvr 만' },
  { name: 'file_download',      label: '내보내기',         usage: '목록을 파일로 내보내기(엑셀) · library-nvr-settings' },
  { name: 'file_upload',        label: '가져오기',         usage: '파일에서 목록 가져오기(엑셀 일괄 등록) · library-nvr-settings' },
  { name: 'vertical_align_top', label: '맨 위로',          usage: '긴 목록을 보다가 처음으로 올라가는 떠 있는 버튼 · library-nvr-settings' },
  { name: 'dome_cam',           label: '돔 카메라',        usage: '카메라 표식 — 단추 · 목록 · 폴 상자 · 칩(승인 전 시안 library-auto-gis-tilt 만 · 2026-12-02 「카메라 관련해서 아이콘들은 이걸로 써줘」)' },
  { name: 'dome_cam_off',       label: '돔 카메라 끊김',   usage: '연결 끊긴 카메라 — 지도 끊김 원 · 범례(승인 전 시안 library-auto-gis-tilt 만 · 빗금은 에이전트 판단 · 오너 확인 전)' },
  { name: 'notifications_off',  label: '비상벨 끊김',      usage: '연결 끊긴 폴 비상벨 — 지도 폴 상자 · 패널 「폴 장비」(승인 전 시안 library-auto-gis-tilt 만)' },
  { name: 'volume_off',         label: '스피커 끊김',      usage: '연결 끊긴 폴 스피커 — 지도 폴 상자 · 패널 「폴 장비」(승인 전 시안 library-auto-gis-tilt 만)' },
  { name: 'schedule',           label: '시간 / 일정',      usage: '시간 입력·스케줄' },
  { name: 'lock',               label: '잠김 / 변경 불가',  usage: '바꿀 수 없는 항목 표시(메뉴 설정 고정 항목). 일시 대기는 schedule 로 가릅니다' },
  { name: 'arrow_drop_down',    label: '드롭다운',         usage: '셀렉트·드롭다운 펼침' },
  { name: 'arrow_back_ios',     label: '이전 / 뒤로',      usage: '뒤로가기·페이지네이션 이전' },
  { name: 'arrow_forward',      label: '다음 / 앞으로',    usage: '페이지네이션 다음·앞으로(arrow_back_ios 180° 회전)' },
  { name: 'cancel',             label: '취소 / 지우기',    usage: '입력 지우기·닫기' },
  { name: 'check_circle',       label: '확인 / 완료',      usage: '완료·성공 표시' },
  { name: 'check',              label: '체크',             usage: '체크된 콘텐츠 표시(동그라미 없는 순수 체크마크, Control.Checkmark)' },
  { name: 'check_on',           label: '체크 ON',          usage: '체크박스 선택 상태' },
  { name: 'check_off',          label: '체크 OFF',         usage: '체크박스 미선택 상태' },
  { name: 'sort_updown',        label: '정렬',             usage: '표 정렬(오름/내림)' },
  { name: 'cycle',              label: '새로고침 / 순환',  usage: '데이터 갱신·재조회' },
  { name: 'trending_up',        label: '추세 상승',        usage: '통계·증감 지표' },
  { name: 'sensors',            label: '센서 / 탐지',      usage: '센서·이벤트 탐지' },
  { name: 'error',              label: '오류 / 위험',      usage: '오류·위험 상태(위험 색 #FF6363)' },
  { name: 'warning',            label: '경고 / 주의',      usage: '경고·주의 상태(주의 색 #FFA938, error와 동일 글리프)' },
  { name: 'warning_triangle', label: '위험 / 즉시 조치', usage: '등급 띠·배지의 **위험** 단계 전용(`EVENT_BADGE_SEV.danger`). ⚠ `error` 와 `warning` 은 이름만 둘이고 path 가 같아(기본색만 다름) 3단을 가르지 못합니다 — 그래서 세모를 따로 그렸습니다. 일반 경고에는 `warning` 을 쓰세요' },
  { name: 'nest_cam_outdoor',   label: 'CCTV 카메라',      usage: '카메라·영상 장비' },
  { name: 'nest_cam_outdoor_in', label: 'CCTV 카메라 (실내)', usage: '실내 카메라·영상 장비(외곽선형)' },
  { name: 'location_searching', label: '위치 추적 / 경로', usage: '위치·경로 탐색' },
  { name: 'brightness_4',       label: '다크 모드 / 밝기', usage: '테마·밝기 전환' },
  { name: 'analyzer',           label: '분석기 / 데이터베이스', usage: '분석기 장비·데이터 저장소(Figma 분석기_icon)' },
  { name: 'sparkle',            label: 'AI 판단 / 생성',   usage: 'AI 가 만들거나 판단한 것 앞에 붙입니다(AI 판정 근거·VLM 문서). ⚠ 장식으로 뿌리지 마세요 — 붙은 자리가 곧 「여기는 AI 산출물」이라는 뜻입니다' },
  { name: 'keep',               label: '고정 / 핀',        usage: '카메라·항목 고정(pin) 상태 표시(Figma keep)' },
  { name: 'edit',               label: '수정 / 편집',      usage: '항목 편집·이름 변경' },
  { name: 'visibility',         label: '보기 / 표시',      usage: '비밀번호·내용 표시(눈)' },
  { name: 'visibility_off',     label: '숨김',             usage: '비밀번호·내용 가리기(눈 빗금)' },
  { name: 'delete_forever',     label: '영구 삭제',        usage: '항목 완전 삭제(휴지통)' },
  { name: 'folder_open',        label: '폴더 열기',        usage: '폴더·디렉터리 열기' },
  { name: 'code',               label: '코드',             usage: '코드·개발자 메뉴(<>)' },
  { name: 'menu',               label: '메뉴 / 목록',      usage: '메뉴 펼침·목록 보기(햄버거)' },
  { name: 'settings',           label: '설정',             usage: '영상 분석 설정 등 설정 메뉴(톱니, Figma settings)' },
  { name: 'settings_video_camera', label: '카메라 설정',   usage: '카메라 연동 분석 설정(톱니+비디오카메라, Figma settings_video_camera)' },
  { name: 'replace_video',      label: '영상 재연결 / 교체', usage: '선택 영상 재연결(화면+회전 화살표, Figma replace_video)' },
  { name: 'automation',         label: '자동화 / 연동',    usage: '카메라 연결 테스트 등 자동화·연동(이중 나선, Figma automation)' },
  { name: 'language',           label: '웹 / 언어',        usage: '카메라 웹 연결(지구본, Figma language)' },
  { name: 'flip_camera_ios',    label: '카메라 전환',      usage: '카메라 점검모드로 전환(카메라+회전, Figma flip_camera_ios)' },
  { name: 'play',               label: '재생',             usage: '영상 재생(삼각형). 스냅샷 위 원형 재생 버튼(Play button) 및 재생 컨트롤에 사용' },
  { name: 'pause',              label: '일시정지',         usage: '영상 일시정지(두 세로 바). 재생 중 Play button 전환 상태 및 일시정지 컨트롤에 사용' },
  { name: 'skip_previous',      label: '이전 건너뛰기',    usage: '재생 조작의 이전 구간 · 이전 녹화로 건너뛰기(⏮). play 의 둥근 삼각을 뒤집고 세로 바 — NVR 재생 2026-11-11' },
  { name: 'skip_next',          label: '다음 건너뛰기',    usage: '재생 조작의 다음 구간 · 다음 녹화로 건너뛰기(⏭). skip_previous 의 짝' },
];

// ─────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY (Foundation > Typography.Style) — 핵심 기반 토큰 19종
//  각 항목: 코드키(key) · fontSize · lineHeight · letterSpacing · xamlSizeKey · xamlLineKey · role
// ─────────────────────────────────────────────────────────────────────────
// ── 줄높이(lineHeight) — **당근 Seed 의 `$line-height` 스케일을 그대로 채택**(2026-09-02)
//   전에는 우리 자체 산출식 3구간(①2×size−8 ②size+8 ③배율밴드) + **2px 격자(홀수 금지)** 였습니다.
//   Seed 와 대조해 보니 겹치는 12종 중 **6종만 값이 같았고**, 나머지는 우리가 더 느슨했습니다
//   (14px 20 vs 19 · 16px 24 vs 22 · 18px 26 vs 24 · 20px 28 vs 27 · 32px 44 vs 42).
//   축을 둘로 두는 대신 **Seed 쪽으로 통일**했습니다 — 19종 중 11종이 바뀌었습니다.
//
//   Seed `$line-height` 14단: 15 · 16 · 18 · 19 · 22 · 24 · 27 · 30 · 32 · 35 · 38 · 42 · 52 · 60
//   Seed `$font-size`  14단: 11 · 12 · 13 · 14 · 16 · 18 · 20 · 22 · 24 · 26 · 28 · 32 · 40 · 48
//   같은 번호끼리 짝입니다(t1 11/15 … t14 48/60).
//
//   ⚠ **홀수 줄높이가 이제 정상입니다**(15 · 19 · 23 · 27 · 35 · 47). 전에 홀수를 막던 이유는
//     "반쪽 픽셀 정렬로 글자가 흐려진다" 였는데, 그건 **줄 상자를 반으로 나눠 위아래로 배분할 때**의
//     이야기이고 실제 렌더에서 줄 상자 자체는 정수 픽셀에 놓입니다. Seed 가 15·19·27·35 를 쓰는 것이
//     그 근거입니다. `check:typography` 에서 홀수 금지 규칙을 **삭제**했습니다.
//
//   ⚠ **Seed 에 없는 크기 4종**(15 · 17 · 36 · 56)은 Seed 가 답을 주지 않습니다. 이웃 두 칸을
//     선형 보간하고 **Seed 배율 밴드(1.25~1.38) 안으로 떨어지는 쪽으로 반올림**했습니다:
//       15 → 20 (t4 19 · t5 22 보간 20.5 → 20. 21 이면 배율 1.40 으로 밴드 밖)
//       17 → 23 (t5 22 · t6 24 보간)
//       36 → 47 (t12 42 · t13 52 보간)
//       56 → 70 (Seed 최대 t14 가 배율 1.25 이고 그보다 큰 크기는 Seed 에 없어 **밴드 하한 1.25 적용**)
//     ★ 이 넷은 **Seed 준수가 아니라 Seed 곡선 추정**입니다. 값을 옮겨 적지 말고 이 근거를 함께 보세요.
//
//   ⚠ **Reading 변형 규칙이 바뀌었습니다**: 「Normal + 2px」 → **「Seed 줄높이 스케일에서 다음 칸」**.
//     Seed 자신이 `articleBody` 를 `size t5(16) + line t6(24)` 로 **엇갈려 조합**하는 것과 같은 방식입니다.
//       label1Reading 14 → 19 의 다음 칸 22 (값 그대로 — Seed 조합과 정확히 일치)
//       body1Reading  16 → 22 의 다음 칸 24 (**Seed articleBody 와 정확히 같은 짝**)
//       body2Reading  15 → 20(보간) 위의 첫 Seed 칸 22
//
//   · 잃은 것: 「17 → 2×17−8 = 26 = 18+8 ← 18」 이던 **Headline 1/2 의 줄높이 공유**가 사라졌습니다(23 vs 24).
//     그 공유는 우리 산출식 두 구간의 교차점이 만든 우연이었고 Seed 에는 대응하는 성질이 없습니다.
//   · 자간(letterSpacing)은 **바꾸지 않았습니다** — Seed 는 자간 토큰이 아예 없어(0) 그대로 가면
//     전 화면 시각이 바뀌고 XAML 이식 불가 18건의 정체가 여기입니다. 별건입니다.
//   · 새 스타일을 추가하면 scripts/check-typography.mjs 가 Seed 스케일 이탈을 잡습니다(npm run check:typo).
export const TYPOGRAPHY = [
  { key: 'display1',      name: 'Display 1',      fontSize: '56px', lineHeight: '70px', letterSpacing: '-0.0319em', xamlSizeKey: 'Pintel.Size.Display1', xamlLineKey: 'Pintel.Line.Display1', role: '최상위 디스플레이' },
  { key: 'display2',      name: 'Display 2',      fontSize: '40px', lineHeight: '52px', letterSpacing: '-0.0282em', xamlSizeKey: 'Pintel.Size.Display2', xamlLineKey: 'Pintel.Line.Display2', role: '대형 디스플레이' },
  { key: 'display3',      name: 'Display 3',      fontSize: '36px', lineHeight: '47px', letterSpacing: '-0.027em',  xamlSizeKey: 'Pintel.Size.Display3', xamlLineKey: 'Pintel.Line.Display3', role: '디스플레이' },
  { key: 'title1',        name: 'Title 1',        fontSize: '32px', lineHeight: '42px', letterSpacing: '-0.0253em', xamlSizeKey: 'Pintel.Size.Title1',   xamlLineKey: 'Pintel.Line.Title1',   role: '페이지 타이틀' },
  { key: 'title2',        name: 'Title 2',        fontSize: '28px', lineHeight: '38px', letterSpacing: '-0.0236em', xamlSizeKey: 'Pintel.Size.Title2',   xamlLineKey: 'Pintel.Line.Title2',   role: '섹션 타이틀' },
  { key: 'title3',        name: 'Title 3',        fontSize: '24px', lineHeight: '32px', letterSpacing: '-0.023em',  xamlSizeKey: 'Pintel.Size.Title3',   xamlLineKey: 'Pintel.Line.Title3',   role: '서브 섹션 타이틀' },
  { key: 'heading1',      name: 'Heading 1',      fontSize: '22px', lineHeight: '30px', letterSpacing: '-0.0194em', xamlSizeKey: 'Pintel.Size.Heading1', xamlLineKey: 'Pintel.Line.Heading1', role: '헤딩' },
  { key: 'heading2',      name: 'Heading 2',      fontSize: '20px', lineHeight: '27px', letterSpacing: '-0.012em',  xamlSizeKey: 'Pintel.Size.Heading2', xamlLineKey: 'Pintel.Line.Heading2', role: '헤딩' },
  { key: 'headline1',     name: 'Headline 1',     fontSize: '18px', lineHeight: '24px', letterSpacing: '-0.002em',  xamlSizeKey: 'Pintel.Size.Headline1', xamlLineKey: 'Pintel.Line.Headline1', role: '헤드라인' },
  { key: 'headline2',     name: 'Headline 2',     fontSize: '17px', lineHeight: '23px', letterSpacing: '0em',       xamlSizeKey: 'Pintel.Size.Headline2', xamlLineKey: 'Pintel.Line.Headline2', role: '헤드라인' },
  { key: 'body1',         name: 'Body 1/Normal',  fontSize: '16px', lineHeight: '22px', letterSpacing: '0.0057em',  xamlSizeKey: 'Pintel.Size.Body1',   xamlLineKey: 'Pintel.Line.Body1',   role: '본문(기본)' },
  { key: 'body1Reading',  name: 'Body 1/Reading', fontSize: '16px', lineHeight: '24px', letterSpacing: '0.0057em',  xamlSizeKey: 'Pintel.Size.Body1',   xamlLineKey: null,                  role: '본문(가독형, 넓은 행간)' },
  { key: 'body2',         name: 'Body 2/Normal',  fontSize: '15px', lineHeight: '20px', letterSpacing: '0.0096em',  xamlSizeKey: 'Pintel.Size.Body2',   xamlLineKey: 'Pintel.Line.Body2',   role: '본문(보조)' },
  { key: 'body2Reading',  name: 'Body 2/Reading', fontSize: '15px', lineHeight: '22px', letterSpacing: '0.0096em',  xamlSizeKey: 'Pintel.Size.Body2',   xamlLineKey: null,                  role: '본문(보조, 가독형)' },
  { key: 'label1',        name: 'Label 1/Normal', fontSize: '14px', lineHeight: '19px', letterSpacing: '0.0145em',  xamlSizeKey: 'Pintel.Size.Label1',  xamlLineKey: 'Pintel.Line.Label1',  role: '라벨' },
  { key: 'label1Reading', name: 'Label 1/Reading',fontSize: '14px', lineHeight: '22px', letterSpacing: '0.0145em',  xamlSizeKey: 'Pintel.Size.Label1',  xamlLineKey: null,                  role: '라벨(가독형)' },
  { key: 'label2',        name: 'Label 2',        fontSize: '13px', lineHeight: '18px', letterSpacing: '0.0194em',  xamlSizeKey: 'Pintel.Size.Label2',  xamlLineKey: 'Pintel.Line.Label2',  role: '라벨(작음)' },
  { key: 'caption1',      name: 'Caption 1',      fontSize: '12px', lineHeight: '16px', letterSpacing: '0.0252em',  xamlSizeKey: 'Pintel.Size.Caption1', xamlLineKey: 'Pintel.Line.Caption1', role: '캡션' },
  { key: 'caption2',      name: 'Caption 2',      fontSize: '11px', lineHeight: '15px', letterSpacing: '0.0311em',  xamlSizeKey: 'Pintel.Size.Caption2', xamlLineKey: 'Pintel.Line.Caption2', role: '캡션(작음)' },
];

// ─────────────────────────────────────────────────────────────────────────
// SPACING (Foundation > Spacing) — 핵심 기반 토큰. **당근 Seed Design 의 19단 스케일을 그대로 채택**
//  각 항목: 코드키(key, SP[key]로 접근) · px · rem · xamlKey · usage · seed(대응 Seed 토큰)
// ─────────────────────────────────────────────────────────────────────────
// ── 2026-08-26: **4px 격자를 버렸습니다.** 축은 이제 Seed 의 `$dimension.x{n}` 19단입니다
//   (20 까지 2px 씩 · 20~40 은 4px 씩 · 그 위는 48·52·56·64).
//
//   왜: 우리 축은 4px 격자(+ 6·20 예외)로 12단이었고, Seed 는 **2px 기반 19단**이었습니다.
//     처음 대조할 때 Seed 표를 13단으로 잘못 옮겨 적어(10·14·18·28·36·52 누락) "10px·14px 은
//     Seed 에도 없는 격자 파괴값" 인 것처럼 판단했습니다 — 실제로는 Seed 의 x2_5 · x3_5 입니다.
//     그 오기를 바로잡자, 스케일 밖 450건 중 **201건**이 "Seed 에는 있는데 우리에게만 없는 칸"
//     이었습니다(10px 130 · 14px 49 · 28px 13 · 18px 6 · 36px 2 · 56px 1).
//
//   대가(알고 채택했습니다): 칸이 12 → 19 로 늘어 **검사의 신호가 약해집니다.**
//     작은 짝수는 거의 다 합법이 되므로, `check:spacing` 이 남기는 것은 주로
//     **홀수 px**(7·1·3·5·9·11·13 = 222건)과 22·26·30, 그리고 상한(64) 초과 레이아웃 오프셋입니다.
//     즉 "격자에서 벗어났나" 가 아니라 "축에 아예 없는 값인가" 를 보는 검사로 성격이 바뀌었습니다.
//
//   ⚠ 칸을 늘리면 **코드를 한 줄 안 바꿔도** 이탈률이 좋아집니다(6·20 을 넣었을 때 223건이
//     밖 → 안 으로 이동). 그래서 이번에는 칸 추가와 **raw px 치환을 같은 턴에** 했고,
//     `check:spacing` 이 이탈률과 별도로 **토큰화율**을 냅니다. 근거: docs/spacing-seed-reference.md.
export const SPACING = [
  { key: 2,  px: 2,  rem: '0.125rem', xamlKey: 'Pintel.Space.02', usage: '헤어라인 인접 미세 여백, 보더 간격' },
  { key: 4,  px: 4,  rem: '0.25rem',  xamlKey: 'Pintel.Space.04', usage: '미세한 컴포넌트 내부 여백' },
  { key: 6,  px: 6,  rem: '0.375rem', xamlKey: 'Pintel.Space.06', usage: '텍스트끼리의 간격 — 한 생각 안에서 낱말/값을 띄울 때(Seed between-text)' },
  { key: 8,  px: 8,  rem: '0.5rem',   xamlKey: 'Pintel.Space.08', usage: '기본적인 아이템 간격' },
  { key: 10, px: 10, rem: '0.625rem', xamlKey: 'Pintel.Space.10', usage: '표 셀·칩 안쪽 여백 — 8 로는 좁고 12 로는 넓을 때(Seed x2_5, 실사용 130건 최다)' },
  { key: 12, px: 12, rem: '0.75rem',  xamlKey: 'Pintel.Space.12', usage: '아이콘·라벨 간격, 조밀한 내부 여백' },
  { key: 14, px: 14, rem: '0.875rem', xamlKey: 'Pintel.Space.14', usage: '카드·패널 안쪽 여백의 중간 단(Seed x3_5, 실사용 49건)' },
  { key: 16, px: 16, rem: '1rem',     xamlKey: 'Pintel.Space.16', usage: '일반적인 섹션 내부 간격' },
  { key: 18, px: 18, rem: '1.125rem', xamlKey: 'Pintel.Space.18', usage: '16 과 20 사이 — 좁은 폼의 행 간격(Seed x4_5, 실사용 6건)' },
  { key: 20, px: 20, rem: '1.25rem',  xamlKey: 'Pintel.Space.20', usage: '제목과 그 아래 내용 사이 — 16 으로는 붙고 24 로는 벌어질 때(Seed nav-to-title)' },
  { key: 24, px: 24, rem: '1.5rem',   xamlKey: 'Pintel.Space.24', usage: '컴포넌트 그룹 간 간격' },
  { key: 28, px: 28, rem: '1.75rem',  xamlKey: 'Pintel.Space.28', usage: '24 와 32 사이 — 카드 안쪽 큰 여백(Seed x7, 실사용 13건)' },
  { key: 32, px: 32, rem: '2rem',     xamlKey: 'Pintel.Space.32', usage: '대형 섹션 여백' },
  { key: 36, px: 36, rem: '2.25rem',  xamlKey: 'Pintel.Space.36', usage: '32 와 40 사이(Seed x9, 실사용 2건)' },
  { key: 40, px: 40, rem: '2.5rem',   xamlKey: 'Pintel.Space.40', usage: '관제 대시보드 패널 간 여백' },
  { key: 48, px: 48, rem: '3rem',     xamlKey: 'Pintel.Space.48', usage: '페이지 주요 영역 구분 여백' },
  { key: 52, px: 52, rem: '3.25rem',  xamlKey: 'Pintel.Space.52', usage: '48 과 56 사이(Seed x13). ⚠ 현재 실사용 0 — 축의 빈칸을 남기지 않으려 둔 rung 입니다(규칙이 아니라 발판이라 미사용이 오해를 만들지 않습니다)' },
  { key: 56, px: 56, rem: '3.5rem',   xamlKey: 'Pintel.Space.56', usage: '화면 하단 여백(Seed spacing-y.screen-bottom = x14, 실사용 1건)' },
  { key: 64, px: 64, rem: '4rem',     xamlKey: 'Pintel.Space.64', usage: '전체 페이지 상하 여백, 최상위 레이아웃' },
];

// ─────────────────────────────────────────────────────────────────────────
// STATE (상호작용 상태) — 당근 Seed Design 의 State 개념틀 + 우리 실측값
// ─────────────────────────────────────────────────────────────────────────
//  Seed 는 상태를 넷으로 봅니다 — **Enabled · Pressed**(상호작용 상태)와
//    **Selected · Disabled**(옵션 상태, 다른 상태와 겹쳐 쓰임). 여기에 우리는 **hover** 를 더합니다:
//    Seed 는 모바일 우선이라 hover 가 없지만 우리는 마우스 기반 데스크톱 관제입니다.
//  ⚠ Seed 는 **수치를 주지 않습니다**(오버레이 불투명도·포커스 링 규격·토큰 이름 전부 없음).
//    그래서 값은 베끼지 않고 **우리 공용에서 실측**했습니다 — 출처를 각 항목에 적었습니다.
//
//  왜 토큰이 필요한가: 상태가 컴포넌트마다 흩어져 있었습니다.
//    · 포커스 링 두께는 6곳 모두 3px 로 일관됐지만 **색 산출식이 3가지**였습니다
//      (`${T.primaryStrong}80` 4곳 · hexA(...,0.5) 2곳 · Radio 는 rgba 하드코딩 — primary 를 바꿔도 안 따라옴).
//    · 선택 틴트는 같은 뜻인데 **0.15 · 0.16 · 0.18 · 0.22** 네 값이 섞여 있었습니다.
//    · 상호작용 공용 20종 중 hover 6 · focus-visible 8 · pressed 2 뿐이었습니다.
export const STATE = {
  // hover — 표면 위 흰색 오버레이. 출처: `.pds-select-item:hover`(공용 CSS)가 쓰는 값.
  //   채움 버튼처럼 배경색이 있는 것은 오버레이가 아니라 **variant 별 bgHover** 로 바꿉니다(BUTTON_VARIANT).
  hoverOverlay: 'rgba(255, 255, 255, 0.06)',
  // pressed — **표면 위 오버레이로 눌림을 표현하는 것들** 용(공용 Radio 의 `.pds-radio:active`).
  //   pressedShift(위치 밀기)와 둘 다 있는 이유: 원형 컨트롤은 0.5px 을 밀어도 보이지 않아
  //   Radio 는 처음부터 오버레이를 썼습니다. 값(0.12)은 hoverOverlay 의 정확히 2배입니다.
  //   ⚠ 흰색 알파 오버레이는 이 둘 말고도 index.css 에만 14단계가 raw 로 흩어져 있습니다
  //     (0.018 같은 값까지). 축을 세우는 것은 별건이고, 여기 둘은 **상태**라 STATE 에 둡니다.
  pressedOverlay: 'rgba(255, 255, 255, 0.12)',
  // pressed — 공용 Button 의 눌림(`.pds-btn:active { transform: translateY(0.5px) }`).
  //   색을 바꾸지 않고 위치만 미는 이유: 색까지 바꾸면 hover 와 구분이 안 되고 버튼이 두 번 깜빡입니다.
  pressedShift: '0.5px',
  // selected — 선택 상태의 틴트. **면적에 따라 두 단**입니다(2026-09-02).
  //   ⚠ 같은 알파라도 **덮는 면적이 넓을수록 훨씬 강하게 읽힙니다.** 22% 는 공용 DataTable 의
  //     한 줄(높이 38px 띠)에서 실측한 값이라, 카드 한 장(약 196×240px) 전체에 얹으면 화면이 파래집니다.
  //     그래서 값을 호출부에서 낮추지 않고 **축을 한 단 넓혔습니다** — 낮춰 쓰기 시작하면
  //     예전처럼 0.15·0.16·0.18·0.22 로 다시 흩어집니다.
  //
  //   selectedTint        22% — 행·항목(표 행 · 목록 항목 · 작은 창 후보). 출처: 공용 DataTable.
  //   selectedTintSurface 10% — 카드·패널처럼 **넓은 면**. 값 10% 는 눈대중이 아니라
  //                             공용 Badge 의 tone 채움(10%)과 같은 단입니다 — 이 시스템이 이미
  //                             「옅은 채움」으로 쓰는 값이라 새 숫자를 만들지 않았습니다.
  //   ⚠ 화면 **9곳**이 0.15·0.16·0.18 로 흩어져 있습니다(같은 뜻, 다른 값) — 두 토큰으로 모으는 것이 목표입니다.
  //     (2026-09-30 실측. 세는 법: `hexA(T.primary|T.primaryStrong, 0.15|0.16|0.18)`.
  //      전에 「4곳」이라 적혀 있었는데 두 배가 넘었습니다 — 이 줄은 `get_design_tokens` 와
  //      `llms-full.txt` 로 나가므로, 세는 법을 적지 않으면 다시 낡습니다.)
  selectedTint: 'rgba(0, 102, 255, 0.22)',
  selectedTintSurface: 'rgba(0, 102, 255, 0.10)',
  // disabled — 공용 Button(`opacity: 0.5; pointer-events: none`).
  //   색을 따로 두지 않는 이유: 모든 variant 에 각각 흐린 색을 정의하면 8배로 늘어납니다.
  disabledOpacity: 0.5,
  // focus-visible — **키보드로 도달했을 때만**. 마우스 클릭에는 링이 뜨지 않습니다.
  //   두께는 이미 6곳이 3px 로 일관됐고, 색만 여기서 하나로 모읍니다.
  focusWidth: '3px',
  focusColor: 'rgba(51, 133, 255, 0.5)',   // = T.primaryStrong 50% — variant 가 없는 컴포넌트의 기본 링
  // variant 를 가진 공용(Button·Badge)은 **자기 색**으로 링을 만듭니다(파괴 배지엔 빨간 링).
  //   그때도 투명도는 같아야 해서 알파만 여기서 냅니다: hexA(v.ring, STATE.focusAlpha)
  focusAlpha: 0.5,
};

// ─────────────────────────────────────────────────────────────────────────
// LAYOUT (화면 골격) — 당근 Seed Design 의 Layout 을 우리 전제로 옮긴 것
// ─────────────────────────────────────────────────────────────────────────
//  Seed 는 레이아웃을 둘로 나눕니다 — **Dashboard**(데이터 관리 화면)와 **Contents**(정보 중심 페이지).
//    우리도 산출물이 둘입니다: **관제 제품 화면**(Dashboard 자리)과 **이 문서 사이트**(Contents 자리).
//
//  ⚠ Seed 에서 가져오지 **않은** 것과 이유:
//    · 12열 그리드 · gutter 24 · margin 32 — 우리 관제 화면은 열 수가 아니라 **역할별 고정 폭**으로
//      나뉩니다(화면 목록 530 · 캔버스 flex 등). 열 그리드를 토큰으로 만들면 아무도 안 쓰는 축이 됩니다.
//      실측 gutter 도 12px 이라 Seed 의 24 와 다릅니다(관제 밀도 — docs/spacing-seed-reference.md).
//    · 브레이크포인트 5단(480·768·1280·1440) — 제품 화면은 **1920 고정**이라 반응형이 없고,
//      문서 사이트는 실사용 미디어 쿼리가 768 하나뿐입니다. 안 쓰는 4단을 넣지 않습니다.
//      (CSS 미디어 쿼리는 CSS 변수를 받지 못해서 토큰으로 넣어도 쓸 수 없습니다.)
export const LAYOUT = {
  // 화면 프레임 — 관제 화면은 1920×1080 설계이고, 컨테이너 폭에 맞춰 **비율을 지키며** 줄어듭니다.
  //   31곳이 이 세 속성을 글자 그대로 반복하고 있었습니다: `...LAYOUT.frame` 으로 펼쳐 쓰세요.
  //   Seed 의 Dashboard "Fluid + max-width" 와 같은 성격입니다.
  //   marginLeft/Right auto — 프레임이 **스스로 중앙에 섭니다.** 바깥에서 폭을 가두어 가운데를 만들면
  //     그 컨테이너의 padding 만큼 프레임이 좁아집니다(실측: 1920 캡 + padding 32×2 → 프레임 1854 로 축소,
  //     설계 폭 1920 이 깨져 잘림이 새로 생겼습니다). 프레임이 스스로 가운데 서면 그 문제가 없습니다.
  frame: { width: '100%', maxWidth: '1920px', aspectRatio: '16 / 9', marginLeft: 'auto', marginRight: 'auto' },
  designWidth: 1920,
  designHeight: 1080,

  // 제품 셸 영역 높이 — 컴포넌트가 한 번만 정의하지만 **WPF 쪽에서도 같은 값**이어야 합니다.
  //   Seed 의 Layout regions(Header/GNB · Side navigation · Main · Aside)에 대응하는 자리입니다.
  shell: {
    titleBar: 40,   // PrevaxTitleBar — 창 제목 + 시각
    tabBar: 32,     // PrevaxTabBar — 상단 탭(GNB)
    toolBar: 44,    // 관제 툴바(공용 Button lg 40 보다 한 단 높음 — Seed 의 "이상적 터치 44" 와 같은 값)
  },
  // 문서 사이트 상단 바 높이 — **붙박이(sticky) 열의 기준선**입니다.
  //   사이드바 top · 목차 top · 둘의 max-height · 제목의 scroll-margin 이 전부 이 값에서 나옵니다.
  //   전에는 CSS 네 곳에 숫자가 따로 적혀 있어, 바 높이를 바꾸면 열들이 조용히 어긋났습니다.
  //   값은 Seed 실측에 맞췄습니다(seed-design.io, 1920: header 76 · sticky top 76 — 우리는 72 였습니다).
  docsHeader: '76px',

  // ⚠ Seed 의 **Content Layout**(기본 1040 · 넓은 탐색 1280)은 여기에 토큰으로 두지 않습니다.
  //   한동안 `content: { default: '1040px', wide: '1280px', screen: '1920px' }` 로 들고 있었는데
  //   **참조가 0** 이었습니다 — 실제 상한을 정하는 것은 아래 `docs.content`(900) · `docs.index`(1248) ·
  //   `shellMax` 입니다. 쓰이지 않는 값을 토큰 자리에 두면 MCP `get_design_tokens` 가 그것을
  //   유효한 규칙처럼 내보내고, 에이전트가 1040 을 근거로 화면을 만듭니다(readWidth 가 같은 실패였습니다).
  //   왜 적용할 곳이 없나: Seed 의 1040/1280 은 **제품 화면**(판매자센터·당근닷컴) 권고인데
  //   우리 제품 화면은 1920 고정이고, 우리 문서 사이트 폭은 Seed **사이트 실측**(900·1248)을 따릅니다.
  //   근거 전문: docs/layout-seed-reference.md.
  // 셸 폭 상한 — Seed 처럼 **사이드바까지 한 덩어리로 중앙 정렬**할 때 쓰는 값입니다.
  //   Seed 의 Layout 페이지를 보면 좌측 내비·본문·우측 목차가 통째로 가운데 서고
  //   양쪽에 같은 여백이 남습니다(사이드바가 화면 왼쪽 끝에 붙어 있지 않습니다).
  //
  //   값 = 사이드바 240(문서와 같은 폭) + 1920(화면 설계 폭)
  //     + 96(.ds-main 패딩 48×2) + 64(화면 래퍼 패딩 32×2) + 2(래퍼 테두리 1×2) = 2322
  //   Library 가 1920 짜리 제품 화면을 담아야 해서 가장 넓은 탭이 기준이 됩니다.
  //
  //   왜 탭마다 다르게 두지 않았나(실측 근거):
  //     · 문서 탭을 1760 으로 좁혔더니 탭을 옮길 때 사이드바가 **2560 폭에서 301px 튀었습니다.**
  //     · 그런데 문서 콘텐츠가 서는 자리는 셸 폭과 **무관합니다** — 콘텐츠는 1040/1280 으로 따로
  //       갇혀 가운데 서므로, 셸을 1760 → 2362 로 넓혀도 위치가 900~1940 으로 **똑같았습니다**(2560 기준).
  //     · 즉 탭마다 셸을 달리해서 얻는 것은 "문서 탭의 넓은 바깥 여백" 뿐이고, 잃는 것은 탭 전환의 안정감입니다.
  //   ⚠ 사이드바가 있는 한 콘텐츠 중심은 뷰포트 중심에서 **항상 140px(280/2) 오른쪽**입니다.
  //     Seed 는 오른쪽에 목차가 있어 좌우가 상쇄되지만 우리는 그것이 없습니다. 셸 폭으로는 못 고칩니다.
  //   ⚠ 마지막 두 항(래퍼의 padding 32×2 와 border 1×2)을 빼먹으면 프레임이 줄어듭니다 — 실측으로
  //     (내비 280 시절) 2296 일 때 1854, 2360 일 때 1918 이 나왔습니다. 설계 폭 1920 이 깨지면
  //     `library-selective-away` 에 잘림이 3건 생깁니다(verify:screen 이 잡아 줍니다).
  //   ⚠ 사이드바 280 은 index.css 의 `.ds-sidebar { width: 280px }` 와 같은 값입니다.
  // ── 문서 페이지 레이아웃 — 당근 Seed 의 foundations 페이지를 **실측해서** 맞춘 값입니다.
  //   1920 과 2560 에서 재보니 Seed 는 **폭 1540 고정 + 중앙 정렬**이었습니다:
  //     1920 → 좌 196 / 우 184 · 2560 → 좌 516 / 우 504 (양쪽이 거의 같음 = 그룹 중앙 정렬)
  //     구성: 좌측 내비 216 · 본문 1112(그 안의 콘텐츠 900) · 우측 목차 200
  //   ⚠ **우측 목차가 레이아웃의 일부**입니다 — 좌 216 과 우 200 이 서로 상쇄해서 본문이
  //     뷰포트 정중앙에 섭니다. 목차가 없으면 본문이 사이드바 절반만큼 오른쪽으로 치우칩니다.
  //   ⚠ Library 는 이 치수를 쓸 수 없습니다 — 1540 셸에서는 본문이 1124 뿐이라 1920 설계 화면이
  //     55% 로 찌그러집니다(12px 글자 → 6px). 그래서 Library 만 shellMax(2362)를 씁니다.
  docs: {
    // ⚠ 처음에 216 으로 잡았던 것은 Seed 의 **메뉴 항목**(<a>, padding 8/8) 폭이었습니다.
    //   내비 열 자체(<nav class="seed-side-navigation__root">)는 **240**(padding 12/12)입니다.
    //   240 으로 고치면 Seed 의 본문 폭과 정확히 맞습니다: 240 + 1112 + 200 = 1552 (실측 184..1736).
    nav: '240px',        // 좌측 내비 열
    content: '900px',    // 본문 콘텐츠 상한 (Seed h1 실측 900)
    toc: '200px',        // 우측 목차 폭
    shell: '1552px',     // 내비 + 본문 + 목차 = 셸 전체(고정)
    // 인덱스(컴포넌트 갤러리) 콘텐츠 폭 — **목차가 없는 페이지**의 본문 폭입니다.
    //   Seed 실측(seed-design.io/components, 1920): 레이아웃 격자가 `184 · 240 · 1312 · **0** · 184` 로
    //   상세 페이지(`184 · 240 · 1112 · 200 · 184`)와 달리 **목차 열이 0** 이고, 본문이 그 폭을 씁니다.
    //   main 1312 안에서 좌우 32 를 빼 1248 — 카드 3열(400×3 + 열간격 24×2 = 1248)이 정확히 들어갑니다.
    //   목차에 담을 것이 없는 페이지에서 200 을 비워 두면 본문만 좁아집니다(우리가 그 상태였습니다).
    index: '1248px',
  },
  shellMax: '2322px',
  // 최소 좌우 여백 — 상한(2362)에 **못 미치는 폭에서도** 셸이 화면 끝에 붙지 않게 합니다.
  //   ⚠ 이것이 없으면 1920 모니터에서 여백이 **0** 이 됩니다(셸이 1920 < 2362 라 그대로 꽉 참).
  //     2560 만 보고 "여백 99px" 이라고 판단하면 이 경우를 놓칩니다 — 실제로 놓쳐서 되돌린 적이 있습니다.
  //   대가: 1920 에서 화면 프레임이 1478 → 1398 로 5% 작아집니다(이미 77% → 73% 로 축소된 구간이라
  //     설계 폭 1920 을 지키는 문제는 아닙니다. 원본 크기는 화면의 "확대(1920×1080)" 버튼이 담당합니다).
  shellGutterMin: '40px',
  // 문서 사이트 읽기 폭 — 한 줄이 너무 길면 눈이 되짚을 자리를 잃습니다(Seed Contents 의 max-width 자리).
  //   우리는 760 입니다. Seed 는 1040 이지만 본문 글자가 우리보다 큽니다(t5 16px vs 우리 body2 15px).
  //   실측: body2 15px 의 한글 자간 포함 글립 폭이 13.11px 이라 760 은 **58자/줄** 입니다.
  //     이전에는 CSS 가 800(61자)을 따로 들고 있었고, 그마저 get-started 에서만 걸렸습니다 —
  //     문서·컴포넌트 페이지의 설명문은 옆 열이 248 을 가져가 **구조상 652(50자)** 로 이미 좁습니다.
  //     즉 같은 클래스가 라우트마다 50자·61자로 갈렸습니다. 지금은 App.jsx 가 이 값을
  //     `--ds-read-max` 로 한 번만 내보내고 CSS 는 그것만 읽습니다(값의 거처는 여기 하나).
  //   ⚠ `.btn-matrix-container` 등의 800px 은 **읽기 폭이 아니라 상자 폭**입니다 — 숫자가 같아도 뜻이 달라 합치지 않았습니다.
  readWidth: '760px',
};

// ─────────────────────────────────────────────────────────────────────────
// SPACING SEMANTIC (관계에 이름을 붙인 층) — 당근 Seed Design 의 spacing-x / spacing-y 형식
// ─────────────────────────────────────────────────────────────────────────
//  위의 SPACING 은 **값의 스케일**이고 이 층은 **관계의 이름**입니다.
//    `gap: SP[8]` 은 "8px 띄운다"만 말하고, `gap: SPACE.item` 은 "요소 사이 기본 간격"이라고 말합니다.
//    나중에 기본 간격을 8→12 로 옮기기로 하면 이름을 쓴 자리만 따라옵니다(8px 이라고 적은 자리는 안 따라옵니다).
//
//  ⚠ 값은 전부 위 SPACING 에서 받습니다 — 새 숫자를 만들지 않습니다. 이름은 값의 별칭이 아니라 **의도**입니다.
//  ⚠ 값이 같은 항목이 있습니다(gutter 12 · block 12). 중복이 아니라 **축이 다릅니다**(가로 여백 vs 세로 간격).
//    Seed 도 같은 방식입니다(between-chips 8 은 가로 · component-default 12 는 세로).
//
//  언제 무엇을 쓰나: **관계에 이름이 있으면 SPACE, 없으면 SP[n]**.
//    기존 SP[n] 을 일괄 치환하지 않았습니다 — 같은 뜻을 두 방식으로 적는 과도기가 생기지만,
//    1600곳을 기계로 바꾸면 "이 자리가 정말 그 관계인가"를 아무도 검토하지 않은 채 이름이 붙습니다.
//    새로 쓰는 자리부터 이름을 쓰고, 화면을 고칠 때 그 자리만 옮기세요.
//
//  각 항목의 px 는 **실측 최다값**입니다(2026-08, src 전체 .jsx). 상상해서 정하지 않았습니다.
export const SPACING_SEMANTIC = [
  { key: 'tight',       px: 4,  axis: '가로·세로', xamlKey: 'Pintel.Space.Tight',       usage: '아이콘↔라벨 · 칩 내부처럼 붙어 있어야 하는 것', evidence: 'gap 213건(20%)' },
  { key: 'betweenText', px: 6,  axis: '가로·세로', xamlKey: 'Pintel.Space.BetweenText', usage: '한 생각 안의 낱말·값 사이(Seed between-text)',     evidence: 'gap 61건 — SP[6] 신설 후 D-3 팝업 상단 바가 첫 사용' },
  { key: 'item',        px: 8,  axis: '가로·세로', xamlKey: 'Pintel.Space.Item',        usage: '요소 사이 **기본** 간격 — 정할 근거가 없으면 이것', evidence: 'gap 407건(37%) — 최다' },
  { key: 'gutter',      px: 12, axis: '가로',      xamlKey: 'Pintel.Space.Gutter',      usage: '창·패널·카드 안쪽 좌우 여백(제품 창 헤더·푸터가 이 값)', evidence: 'padding 363건(20%)' },
  { key: 'block',       px: 12, axis: '세로',      xamlKey: 'Pintel.Space.Block',       usage: '블록(표·띠·문단) 아래 — 같은 섹션 안의 다음 블록까지',   evidence: 'marginBottom 100건(30%)' },
  { key: 'section',     px: 16, axis: '세로',      xamlKey: 'Pintel.Space.Section',     usage: '섹션 사이 — 제목이 붙는 단위가 바뀔 때',              evidence: 'marginBottom 43건(13%) · padding 177건(10%)' },
  { key: 'group',       px: 24, axis: '세로',      xamlKey: 'Pintel.Space.Group',       usage: '컴포넌트 그룹 사이 — 확정 액션과 그 위 블록 사이가 이것', evidence: 'SPACING[24] 의 원래 usage 와 같음 · 외부장비3 스케줄↔저장/취소' },
];
// 값은 문자열('8px')입니다 — SP 와 같은 형태라 그대로 섞어 쓸 수 있습니다.
export const SPACE = SPACING_SEMANTIC.reduce((acc, s) => { acc[s.key] = `${s.px}px`; return acc; }, {});

// ─────────────────────────────────────────────────────────────────────────
// CONTROL HEIGHT (누를 수 있는 것의 높이) — 공용 Button 의 size 축이 곧 이 축입니다.
// ─────────────────────────────────────────────────────────────────────────
//  왜 토큰이 여기 있나: 높이 값이 Button.jsx 안에만 있어서, **버튼이 아닌 클릭 대상**
//    (칩·셀 콤보·요일 토글·탭·메뉴 항목)은 참조할 것이 없었습니다. 그래서 화면마다 다시 정했고
//    실측 결과 클릭 대상의 명시 높이가 **15종 · 축 밖 82건**으로 흩어졌습니다
//    (28px 43회 · 30px 13회 · 18px 9회 · 26px 5회 · 34px 4회 …).
//  값은 shadcn 버튼 축 그대로이고 Button.jsx 가 이 값을 물려받습니다(정의는 한 곳).
//  ⚠ 28·30·44 를 축에 넣지 않았습니다 — 넣으면 "축"이 사라집니다. 축 밖 값은
//    npm run check:height 가 기준선 래칫으로 잡고, 어느 단계로 보낼지는 사람이 정합니다.
//  ⚠ 높이를 안 주고 내용 높이로 두는 것은 위반이 아닙니다 — 실측 273개 클릭 블록 중 169개가 그렇고,
//    글자·패딩이 높이를 정하는 쪽이 오히려 타이포 스케일과 어긋나지 않습니다.
export const CONTROL_HEIGHT = [
  { key: 'xs',      px: 24, xamlKey: 'Pintel.Control.Xs',      usage: '조밀 — 표 셀 안 컨트롤·작은 칩·정사각 icon-xs' },
  { key: 'sm',      px: 32, xamlKey: 'Pintel.Control.Sm',      usage: '보조 액션·필터·정사각 icon-sm' },
  { key: 'default', px: 36, xamlKey: 'Pintel.Control.Default', usage: '기본 — 폼 액션·정사각 icon' },
  { key: 'lg',      px: 40, xamlKey: 'Pintel.Control.Lg',      usage: '주요 액션(로그인 등 한 화면의 대표 버튼)' },
];
// 숫자입니다(문자열이 아님) — 인라인 style 의 height 는 숫자를 받고, WPF Height 도 Double 입니다.
export const CH = CONTROL_HEIGHT.reduce((acc, c) => { acc[c.key] = c.px; return acc; }, {});

export const SPACING_NOTE =
  '※ 스페이싱 레이어 구분\n' +
  '· 레이아웃·문서 기준 여백: 위 Foundation 스케일(4/8pt, px·rem)을 사용합니다.\n' +
  '· 컴포넌트 prop 입력 여백: 별도의 SpacingMap 토큰을 사용하며, WPF에서는 Thickness로 바인딩됩니다.\n' +
  '· SpacingMap은 px와 선형 비례하지 않는 독립 스케일이므로(예: \'300\' → 24px, \'250\' → 10px) Foundation 표(4/8pt)와 수치를 혼용하지 마세요.';

// ─────────────────────────────────────────────────────────────────────────
// SPACING MAP (컴포넌트 prop 입력 여백 — WPF Thickness 바인딩용 독립 스케일)
//  token → px 매핑. px가 확인되지 않은 항목은 null(추정 금지). 확정 시 채울 것.
//  ※ 알려진 매핑: '300' → 24px, '250' → 10px (spacing-style note 근거). 그 외 미확정.
// ─────────────────────────────────────────────────────────────────────────
export const SPACING_MAP = [
  { token: 'none', px: 0 },
  { token: 'px',   px: 1 },
  { token: '25',   px: null },
  { token: '50',   px: null },
  { token: '100',  px: null },
  { token: '200',  px: null },
  { token: '250',  px: 10 },   // note 근거
  { token: '300',  px: 24 },   // note 근거
  { token: '400',  px: null },
  { token: '500',  px: null },
  { token: '600',  px: null },
  { token: '800',  px: null },
  { token: '1000', px: null },
  { token: '1200', px: null },
  { token: '1300', px: null },
  { token: '1400', px: null },
  { token: '1500', px: null },
];

// SpacingMap의 토큰 키 배열 (기존 SPACING_MAP 문자열 배열 형태 호환용)
export const SPACING_MAP_TOKENS = SPACING_MAP.map((s) => s.token);

// ─────────────────────────────────────────────────────────────────────────
// 화면 인라인 스타일용 단축 객체 — 위 토큰에서 파생(중복 정의 금지)
// ─────────────────────────────────────────────────────────────────────────

// T: 시맨틱 색상 + 폰트. (기존 Library.jsx/PermissionSettings.jsx의 T와 동일 형태)
//    primary 계열은 오너 확정값 #0066FF로 통일.
export const T = {
  primary:       COLOR_PRIMARY[0].value,
  primaryStrong: COLOR_PRIMARY[1].value,
  primaryHeavy:  COLOR_PRIMARY[2].value,
  positive:      COLOR_STATUS[0].value,
  cautionary:    COLOR_STATUS[1].value,
  error:         COLOR_STATUS[2].value,
  info:          COLOR_STATUS[3].value,
  font:          FONT_FAMILY,
};

// W: font-weight 위계
export const W = WEIGHTS.reduce((acc, w) => { acc[w.key] = w.value; return acc; }, {});

// TYPE: Typography.Style — {fontSize, lineHeight, letterSpacing}만 추려 인라인 스프레드용
export const TYPE = TYPOGRAPHY.reduce((acc, t) => {
  acc[t.key] = { fontSize: t.fontSize, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing };
  return acc;
}, {});

// SP: Spacing 스케일 — CSS 문자열('2px' 등). 여백·간격·패딩은 항상 이 토큰으로.
export const SP = SPACING.reduce((acc, s) => { acc[s.key] = `${s.px}px`; return acc; }, {});

// ─────────────────────────────────────────────────────────────────────────
// Z-INDEX (레이어 위계) — 오버레이가 많은 관제 UI의 겹침 순서를 토큰으로 고정.
//  웹: style.zIndex(정수) · WPF: Panel.ZIndex(정수) — 값이 그대로 매핑되어 양 플랫폼 동일.
//  ⚠ z-index는 이 스케일(Z.*)만 사용 — 임의 정수 금지. 새 레이어가 필요하면 여기에 추가.
// ─────────────────────────────────────────────────────────────────────────
export const Z_LAYERS = [
  { key: 'base',            value: 0,    xamlKey: 'Pintel.Layer.Base',            usage: '기본 흐름' },
  { key: 'raised',          value: 1,    xamlKey: 'Pintel.Layer.Raised',          usage: '셀·카드 내부 오버레이(검지 박스·OSD 라벨)' },
  { key: 'sticky',          value: 100,  xamlKey: 'Pintel.Layer.Sticky',          usage: '고정 헤더·툴바' },
  { key: 'dropdown',        value: 1000, xamlKey: 'Pintel.Layer.Dropdown',        usage: '드롭다운·셀렉트·영상옵션 팝오버' },
  { key: 'overlayBackdrop', value: 1100, xamlKey: 'Pintel.Layer.OverlayBackdrop', usage: '모달·팝오버 뒤 백드롭(클릭 차단막)' },
  { key: 'modal',           value: 1200, xamlKey: 'Pintel.Layer.Modal',           usage: '모달·확대(전체화면) 오버레이' },
  { key: 'popover',         value: 1300, xamlKey: 'Pintel.Layer.Popover',         usage: '컨텍스트 메뉴·팝오버(모달 위 포함)' },
  { key: 'toast',           value: 1400, xamlKey: 'Pintel.Layer.Toast',           usage: '토스트·실시간 알림' },
  { key: 'tooltip',         value: 1500, xamlKey: 'Pintel.Layer.Tooltip',         usage: '툴팁(항상 최상단)' },
];
// Z: 레이어 스케일 — style.zIndex(웹)·Panel.ZIndex(WPF)에 정수 그대로 사용. 예: zIndex: Z.popover
export const Z = Z_LAYERS.reduce((acc, l) => { acc[l.key] = l.value; return acc; }, {});

// ────────────────────────────────────────────────────────────────────────────
// RADIUS (모서리) — border-radius 공용 스케일.
//  ⚠ 이 스케일(R[*] · R.full)만 사용 — 임의 px 금지.
//
//  왜 신설했나: 색·타이포·간격·굵기·레이어는 토큰이 있고 검사가 강제하는데
//  **모서리만 토큰도 검사도 없었습니다.** 그 결과 src 전체에서 borderRadius 가
//  1·2·3·4·5·6·7·8·9·10·11·12·13·14·15·16·18·20·24·30·40px **21종**으로 흩어졌고,
//  한 화면(F-2 미배치 채널) 안에서만 6종이 섞여 있었습니다.
//  기준이 코드에 없으면 화면마다 눈대중이 되고, 같은 컴포넌트도 화면마다 달라집니다.
//
//  스케일은 **실사용을 세어** 잡았습니다(MOTION 에서 배운 방식 — 이름 없는 값이 최다면 규격이 현실을 못 담은 것):
//    4px 277회 · 6px 237회 · 8px 201회 · 2px 183회 · 10px 128회 · 12px 99회 · 16px 55회
//    → 이 7단계가 전체 1,521건 중 1,180건(78%)입니다.
//  스케일 밖(3·5·7·1·9·20·40 등 약 339건)은 가장 가까운 단계로 이관할 대상입니다.
//
//  키를 숫자로 둔 이유: SP 와 같은 방식이라 값이 곧 이름입니다(R[8] = 8px). 별도 암기가 없습니다.
//  원(borderRadius:'50%')은 반경이 아니라 **형태**라 이 스케일에 넣지 않습니다 — 그대로 '50%' 를 씁니다.
//
//  WPF: CornerRadius 에 그대로 매핑됩니다(px→DIP 1:1). full 은 WPF 에 대응 개념이 없어
//       높이의 절반을 직접 계산해야 합니다(생성물에서 제외).
// ────────────────────────────────────────────────────────────────────────────
// ── 2026-08-26: **Seed 의 radius 11단을 축으로 채택**했습니다($radius.r{n}).
//   간격 축과 같은 이유입니다 — 우리 9단(0·2·4·6·8·10·12·16·full)에 **14·20·24 가 없어서**
//   위반 168건 중 15건이 "Seed 에는 있는데 우리에게만 없는 칸" 이었습니다(20px 12 · 24px 2 · 14px 1).
//   0 은 Seed 에 없지만 남깁니다 — "모서리 없음"은 값이 아니라 의도이고 표 셀·전체폭 띠가 씁니다.
//   ⚠ 칸 추가와 raw px 치환을 **같은 턴에** 했습니다. 칸만 늘리면 코드가 안 바뀌어도 이탈률이
//     좋아집니다(간격에서 실제로 겪었습니다 — docs/spacing-seed-reference.md 7장).
//   남은 것은 대부분 **홀수 px**(3px 46 · 5px 45 · 7px 24 …)과 상한(24) 초과 15건입니다.
export const RADIUS = [
  { key: 0,    px: 0,    xamlKey: 'Pintel.Radius.None', usage: '모서리 없음(표 셀·전체폭 띠)' },
  { key: 2,    px: 2,    xamlKey: 'Pintel.Radius.02',   usage: '미세 요소 — BBox 라벨·검지 박스·작은 태그' },
  // ⚠ '작은 칩' 을 뺐습니다(2026-08-28) — 관찰이 아니라 그냥 적힌 말이었습니다.
  //   실사용 187곳은 16/18px 아이콘 상자·버튼·표 셀이고 칩은 한 건도 없었습니다.
  //   Chip 은 pill 입니다(Seed: Chip = $radius.full · Badge = r1/r1_5 — 모양이 둘을 가릅니다).
  { key: 4,    px: 4,    xamlKey: 'Pintel.Radius.04',   usage: '표 셀·아이콘 상자·입력 — 실사용 최다(칩은 pill)' },
  { key: 6,    px: 6,    xamlKey: 'Pintel.Radius.06',   usage: '버튼·배지(lg)·셀렉트 — 컨트롤 기본' },
  { key: 8,    px: 8,    xamlKey: 'Pintel.Radius.08',   usage: '카드·팝업·모달' },
  { key: 10,   px: 10,   xamlKey: 'Pintel.Radius.10',   usage: '창(Window)·패널 컨테이너' },
  { key: 12,   px: 12,   xamlKey: 'Pintel.Radius.12',   usage: '대형 카드·섹션 블록' },
  { key: 14,   px: 14,   xamlKey: 'Pintel.Radius.14',   usage: '12 와 16 사이(Seed r3_5, 실사용 1건)' },
  { key: 16,   px: 16,   xamlKey: 'Pintel.Radius.16',   usage: '프리뷰 캔버스·최상위 컨테이너' },
  { key: 20,   px: 20,   xamlKey: 'Pintel.Radius.20',   usage: '대형 컨테이너(Seed r5, 실사용 12건)' },
  { key: 24,   px: 24,   xamlKey: 'Pintel.Radius.24',   usage: '최상위 카드(Seed r6, 실사용 2건 — Get Started 구조 카드)' },
  { key: 'full', px: 9999, xamlKey: null,               usage: 'pill(알약) — 높이의 절반으로 완전히 둥근 형태' },
];
// R: 모서리 스케일 — style.borderRadius 에 px 문자열로 사용. 예: borderRadius: R[8]
//   full 은 pill 이므로 숫자 9999 를 그대로 넣습니다(브라우저가 높이 절반으로 잘라 줍니다).
export const R = RADIUS.reduce((acc, r) => {
  acc[r.key] = r.key === 'full' ? 9999 : `${r.px}px`;
  return acc;
}, {});

// ─────────────────────────────────────────────────────────────────────────
// MOTION (모션) — 전환 시간과 가속 곡선.
//  ⚠ 이 스케일만 사용 — 임의 초·베지어 금지(npm run check:motion 이 잡습니다).
//
//  스케일을 실사용에 맞춰 잡은 이력: 문서에는 150/250/350 세 단계만 있었는데
//  실제 코드에서 가장 많이 쓰인 값은 **200ms(20곳)** 였고 문서엔 그 이름이 없었습니다.
//  이름 없는 값이 최다 사용이면 규격이 현실을 못 담은 것이라, base(200)를 공용에 넣었습니다.
//  (색 회색조 15종에서 겪은 것과 같은 실패 — 실사용을 세어 보고 스케일을 고칩니다.)
//
//  WPF: cubic-bezier 의 두 제어점이 KeySpline 과 1:1 대응합니다(암묵 시작점 0,0 · 끝점 1,1).
//       duration 은 Duration("0:0:0.15"), easing 은 KeySpline("0.4,0 0.2,1") 로 나갑니다.
//       다만 CSS transition 축약형에 해당하는 개념은 WPF 에 없어 Storyboard 를 따로 짜야 합니다.
// ─────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────
// MOTION — **당근 Seed Design 의 모션 축을 그대로 채택**(2026-08-27)
// ─────────────────────────────────────────────────────────────────────────
//  Seed 원칙: **마이크로 모션은 0.2초 이하 · 매크로 모션은 0.2초 초과.**
//    마이크로 = 버튼 클릭·입력창 포커스처럼 요소 하나가 반응하는 것.
//    매크로 = 다이얼로그·시트·페이지처럼 **면이 나타나고 사라지는** 것.
//
//  ⚠ 곡선이 마이크로/매크로로 갈립니다 — Seed 의 핵심이고 우리에게 없던 축입니다:
//    · 마이크로 → `easing`(우리 `standard`)
//    · 매크로 등장 → `enter`  · 매크로 퇴장 → `exit`   ← **비대칭**
//    shadcn 은 등장·퇴장에 같은 곡선을 쓰지만(docs/motion-shadcn-reference.md),
//    Seed 는 가릅니다. 우리는 **Seed 를 따릅니다**(오너 결정 2026-08-27).
//
//  바뀐 값(참조는 이름으로 하므로 코드는 그대로이고 감각만 달라집니다):
//    · `standard` cubic-bezier(0.4,0,0.2,1) → **(0.35,0,0.35,1)** — Seed `easing`. 234곳 + CSS 42곳.
//    · `decel` (0,0,0.2,1) → **제거**, `enter` (0,0,0.15,1) 로 이관(16곳). 뜻이 같고 Seed 이름이 공용입니다.
//    · `snappy` (오버슈트 1.28) → **제거**. 참조가 0이었고, Seed 의 강조 곡선은 오버슈트하지 않습니다.
//      대응물은 `enterExpressive` 입니다.
//    · `slow` 350ms → **제거**, `layout`(300) 으로 이관(5곳). Seed 축에 350 이 없습니다.
//    · 신설 rung `micro`(50) · `quick`(100) — Seed d1·d2. 지금 참조 0 이지만 **축의 발판**입니다
//      (칸이 비면 그 자리를 raw 값이 메웁니다 — 간격에서 6·20 이 그랬습니다).
export const MOTION_DURATION = [
  { key: 'micro',  ms: 50,  xamlKey: 'Pintel.Duration.Micro',  role: '순간 반응 — 눌림 피드백(Seed d1). ⚠ 현재 참조 0, 축의 발판' },
  { key: 'quick',  ms: 100, xamlKey: 'Pintel.Duration.Quick',  role: '짧은 상태 변화(Seed d2). ⚠ 현재 참조 0, 축의 발판' },
  { key: 'fast',   ms: 150, xamlKey: 'Pintel.Duration.Fast',   role: '호버·토글·버튼 눌림 (Seed d3 · 색 전환·pressed-scale 의 기본값)' },
  { key: 'base',   ms: 200, xamlKey: 'Pintel.Duration.Base',   role: '기본 상태 변화 — 화면에서 가장 많이 쓰는 값(Seed d4 · 마이크로의 상한)' },
  { key: 'normal', ms: 250, xamlKey: 'Pintel.Duration.Normal', role: '툴팁 등장·드롭다운 메뉴(Seed d5 · 여기서부터 매크로)' },
  { key: 'layout', ms: 300, xamlKey: 'Pintel.Duration.Layout', role: '크기·위치가 바뀌는 전환 — 아코디언·마커 이동·카드 확대·모달(Seed d6)' },
  // settle — **오너가 「잘 보이게」 늘린 박자**(축의 상한 · Seed 에 없는 우리 칸). 세 자리가 같은 값을 따로 적다가 칸으로 올렸습니다(2026-10-23):
  //   ① Library.jsx EvtCard 의 PHOTO_SETTLE(사진이 가라앉는 박자 · 오너 「너무 빠르다」 두 번) ② PrevaxGisScreen 의 CAM_MOVE(눕혀 보기 시안 다가가기 · 2026-10-19)
  //   ③ 공군NPU 사이드바 손잡이(빨간 탭 ↔ 바 버튼이 줄고 자람 · 열 폭 · 오너 「인터랙션이 좀 잘 보이게 듀레이션을 늘려 줘」).
  //   전에는 ①② 가 calc(MO.layout × 2) 로 적혀 check:motion 이 못 봤고 「세 번째 복제 금지」 주석만 있었습니다(docs/design-guide-compliance.md 16 ㉠).
  //   ⚠ 보통의 크기 · 위치 전환은 여전히 layout(300) 입니다 — 이 칸은 **움직임 자체를 보여 줘야 하는 자리**만(관제 화면은 빠른 응답이 기본).
  { key: 'settle', ms: 600, xamlKey: 'Pintel.Duration.Settle', role: '움직임을 보여 줘야 하는 전환 — 사진이 가라앉음 · 3D 다가가기 · 손잡이가 바뀌며 사이드바가 열림(우리 칸 · 축의 상한)' },
];

export const MOTION_EASING = [
  { key: 'linear',          value: 'cubic-bezier(0, 0, 1, 1)',          spline: '0,0 1,1',          xamlKey: 'Pintel.Easing.Linear',          role: '등속 — 회전·진행 표시처럼 가감속이 없어야 하는 것(Seed linear)' },
  { key: 'standard',        value: 'cubic-bezier(0.35, 0, 0.35, 1)',    spline: '0.35,0 0.35,1',    xamlKey: 'Pintel.Easing.Standard',        role: '마이크로 기본 — 버튼 클릭·입력창 포커스 등 기능적 반응(Seed easing)' },
  { key: 'enter',           value: 'cubic-bezier(0, 0, 0.15, 1)',       spline: '0,0 0.15,1',       xamlKey: 'Pintel.Easing.Enter',           role: '매크로 **등장** — 다이얼로그·시트·메뉴가 나타날 때(Seed enter). pressed-scale 도 같은 곡선' },
  { key: 'exit',            value: 'cubic-bezier(0.35, 0, 1, 1)',       spline: '0.35,0 1,1',       xamlKey: 'Pintel.Easing.Exit',            role: '매크로 **퇴장** — 사라질 때. 등장보다 빠르게 빠집니다(Seed exit)' },
  { key: 'enterExpressive', value: 'cubic-bezier(0.03, 0.4, 0.1, 1)',   spline: '0.03,0.4 0.1,1',   xamlKey: 'Pintel.Easing.EnterExpressive', role: '등장 강조 — 특히 주목시켜야 할 때(Seed enter-expressive). 오버슈트하지 않습니다' },
  { key: 'exitExpressive',  value: 'cubic-bezier(0.35, 0, 0.95, 0.55)', spline: '0.35,0 0.95,0.55', xamlKey: 'Pintel.Easing.ExitExpressive',  role: '퇴장 강조(Seed exit-expressive)' },
];

// MO: 화면 인라인 스타일용 단축 객체. 예: transition: `background ${MO.base} ${MO.standard}`
export const MO = {
  ...MOTION_DURATION.reduce((acc, d) => { acc[d.key] = `${d.ms}ms`; return acc; }, {}),
  ...MOTION_EASING.reduce((acc, e) => { acc[e.key] = e.value; return acc; }, {}),
};

// MO_MS: 같은 시간을 **숫자(ms)** 로. `setTimeout` 처럼 문자열을 못 받는 자리에 씁니다.
//   왜 따로 두는가: 퇴장 모션은 애니메이션 길이만큼 언마운트를 늦춰야 하는데(useExitAnim),
//   그 지연을 손으로 250 이라고 적으면 `MO.normal` 을 바꿀 때 **조용히 어긋납니다**
//   (짧으면 퇴장이 잘리고 길면 사라진 뒤에도 투명한 판이 클릭을 먹습니다).
//   같은 배열에서 파생하므로 두 값이 갈릴 수 없습니다.
export const MO_MS = MOTION_DURATION.reduce((acc, d) => { acc[d.key] = d.ms; return acc; }, {});

// WRAP: 줄바꿈 공용 — 웹에서 가장 보편적·안전한 기본값.
//  · word-break: keep-all  → 한글은 어절(단어) 단위로만 줄바꿈(중간에서 끊기지 않음), 영문 단어도 통째 유지
//  · overflow-wrap: break-word → 컨테이너보다 긴 단일 토큰(URL·식별자 등)은 끊어서 오버플로 방지
//  전역 기본은 index.css body에 적용(상속). 강제 적용이 필요한 인라인 요소엔 {...WRAP}.
export const WRAP = { wordBreak: 'keep-all', overflowWrap: 'break-word' };

// ─────────────────────────────────────────────────────────────────────────
// 화면 팔레트 (다크/라이트) — 다크 테마 관제 UI가 실제 렌더에 사용.
//  Primary/Status는 위 시맨틱 토큰(T) 기준. 표면/테두리 등 다크 전용값은 Neutral 기반.
// ─────────────────────────────────────────────────────────────────────────
export const PALETTE_LIGHT = {
  cardBg: '#FFFFFF', cardBorder: 'rgba(112,115,124,0.22)', divider: 'rgba(112,115,124,0.22)',
  brandText: '#171719', title: '#171719', subtitle: 'rgba(55,56,60,0.61)', muted: 'rgba(55,56,60,0.61)',
  fieldLabel: '#171719', inputBg: '#FFFFFF', inputBorder: 'rgba(112,115,124,0.22)', inputText: '#171719',
  clearBg: 'rgba(112,115,124,0.16)', clearIcon: '#37383C', eyeColor: 'rgba(55,56,60,0.61)',
  primary: T.primary, primaryStrong: T.primaryStrong, primaryHeavy: T.primaryHeavy, onPrimary: '#FFFFFF', link: T.primary,
  errorBorder: '#FF4242', errorText: '#E52222', focusRing: 'rgba(0,102,255,0.20)', errorRing: 'rgba(255,66,66,0.18)',
  tooltipBg: '#FFFFFF', tooltipBorder: 'rgba(112,115,124,0.22)', tooltipText: '#171719', tooltipIcon: '#FF4242',
  checkBorderOff: 'rgba(112,115,124,0.52)', checkLabel: 'rgba(55,56,60,0.61)',
  positive: T.positive, cardShadow: '0 24px 64px rgba(15,23,42,0.28)',
};
export const PALETTE_DARK = {
  cardBg: '#1e1e1e', cardBorder: '#2c2c30', divider: '#2a2a2e',
  brandText: '#ffffff', title: '#ffffff', subtitle: '#9a9a9f', muted: '#8a8a8f',
  fieldLabel: '#888', inputBg: '#161618', inputBorder: '#2e2e2e', inputText: '#ffffff',
  clearBg: '#3a3a40', clearIcon: '#d4d4d8', eyeColor: '#888',
  primary: T.primary, primaryStrong: T.primaryStrong, primaryHeavy: T.primaryHeavy, onPrimary: '#FFFFFF', link: T.primaryStrong,
  errorBorder: '#FF4242', errorText: '#FF6B6B', focusRing: 'rgba(0,102,255,0.25)', errorRing: 'rgba(255,66,66,0.20)',
  tooltipBg: '#2b2b31', tooltipBorder: '#3a3a42', tooltipText: '#eaeaec', tooltipIcon: '#FF4242',
  checkBorderOff: '#4a4a4f', checkLabel: '#bbb',
  positive: T.positive, cardShadow: '0 24px 64px rgba(0,0,0,0.5)',
};

// ─────────────────────────────────────────────────────────────────────────
// SEMANTIC TOKENS (Foundation > Semantic) — Wanted 디자인 시스템 구조 채택
// ─────────────────────────────────────────────────────────────────────────
//  Wanted의 시맨틱 계층 "구조"를 채택하고, PREVAX(다크 테마 관제 시스템)에 맞춰
//  **다크값을 기본(value)** 으로 사용합니다. 라이트값은 향후 라이트 테마 대응을 위해
//  semanticLight 메타로 함께 기록합니다(현재 렌더에는 미사용, 참고용).
//
//  ※ 이 계층은 기존 T/TYPE/W/SP/PALETTE_* 와 독립된 **추가(additive)** 계층입니다.
//    기존 화면 렌더는 기존 단축 객체를 그대로 사용하므로 무영향입니다.
//
//  ※ Primary 계열은 Wanted 다크값이 아니라 **Pintel 오너 확정값** 을 사용합니다
//    (Normal #0066FF / Strong #3385FF / Heavy #0052CC). COLOR_PRIMARY 를 재사용.
//
//  각 색상 토큰: { key, value(다크 기본), xamlKey, role, semanticLight(라이트 참고값) }
// ─────────────────────────────────────────────────────────────────────────

// ── 토큰 명명 원칙 (중복 방지)
//   **값 하나 = 토큰 하나.** 이름은 그 값이 화면에서 가장 많이 하는 일로 정하고,
//   다른 용도(예: 보더 색을 원형 배경 채움으로도 씀)는 role 문구에 적는다.
//   같은 값에 역할별 토큰을 여럿 만들면 "어느 걸 써야 하나"가 영구 질문으로 남고,
//   한쪽만 값을 고쳐 조용히 갈라진다. 그게 이 파일에서 가장 피해야 할 상태다.

// Label — 텍스트 위계 8단계 (Strong → Disable, 점차 약해짐)
//
// ⚠️ 값의 출처가 바뀐 이력: 원래 Wanted 시맨틱의 **알파 기반** 값(#c2c4c8e0 등)을 그대로 채택했으나,
//    관제 화면들은 전부 **불투명 회색**을 직접 썼다(#8A8A92 410곳 · #D4D4D8 304곳 · #9A9AA2 275곳 …).
//    어두운 패널 위에서 알파 회색이 탁해 보여 화면 쪽이 불투명 값을 택한 결과다.
//    → 알파 계층은 실제 참조가 0이었고, 두 체계를 함께 두면 "어느 걸 써야 하나"가 영구 질문으로 남는다.
//    그래서 **역할 이름은 유지하고 값만 실사용 불투명 값으로 정렬**했다. 역할 체계는 SEM 하나뿐이다.
export const SEMANTIC_LABEL = [
  { key: 'strong',      value: '#ffffff', xamlKey: 'Pintel.Semantic.Label.Strong',      role: '최상위 강조 텍스트(타이틀/핵심 수치)', semanticLight: '#000000' },
  { key: 'normal',      value: '#e8e8ec', xamlKey: 'Pintel.Semantic.Label.Normal',      role: '기본 본문 텍스트',                     semanticLight: '#171719' },
  { key: 'neutral',     value: '#d4d4d8', xamlKey: 'Pintel.Semantic.Label.Neutral',     role: '중간 위계 텍스트 (슬라이더 트랙·스켈레톤 바 채움도 같은 값)', semanticLight: '#2E2F33' },
  { key: 'alternative', value: '#c4c4cc', xamlKey: 'Pintel.Semantic.Label.Alternative', role: '표 셀·보조 본문',                      semanticLight: '#37383C' },
  { key: 'assistive',   value: '#9a9aa2', xamlKey: 'Pintel.Semantic.Label.Assistive',   role: '필드 라벨·캡션',                       semanticLight: '#37383C' },
  { key: 'secondary',   value: '#8a8a92', xamlKey: 'Pintel.Semantic.Label.Secondary',   role: '보조 설명(화면에서 가장 많이 쓰이는 회색)', semanticLight: '#4A4B51' },
  { key: 'faint',       value: '#7f7f87', xamlKey: 'Pintel.Semantic.Label.Faint',       role: '흐린 보조(비강조 메타)',               semanticLight: '#5A5C63' },
  { key: 'disable',     value: '#6f6f77', xamlKey: 'Pintel.Semantic.Label.Disable',     role: '비활성·플레이스홀더',                  semanticLight: '#70737C' },
];

// Primary — Pintel 오너 확정값 재사용(다크/라이트 동일 정책: #0066FF 계열)
export const SEMANTIC_PRIMARY = [
  { key: 'normal', value: COLOR_PRIMARY[0].value, xamlKey: 'Pintel.Semantic.Primary.Normal', role: '주요 액션·활성 하이라이트(브랜드 대표색)', semanticLight: COLOR_PRIMARY[0].value },
  { key: 'strong', value: COLOR_PRIMARY[1].value, xamlKey: 'Pintel.Semantic.Primary.Strong', role: '강조/호버 단계',                            semanticLight: COLOR_PRIMARY[1].value },
  { key: 'heavy',  value: COLOR_PRIMARY[2].value, xamlKey: 'Pintel.Semantic.Primary.Heavy',  role: '눌림/고대비 단계',                          semanticLight: COLOR_PRIMARY[2].value },
];

// Status — 다크값 기본 (Positive/Cautionary/Negative)
export const SEMANTIC_STATUS = [
  { key: 'positive',   value: '#1ed45a', xamlKey: 'Pintel.Semantic.Status.Positive',   role: '성공·정상·연결됨',         semanticLight: '#00BF40' },
  { key: 'cautionary', value: '#ffa938', xamlKey: 'Pintel.Semantic.Status.Cautionary', role: '주의·대기·이상 징후',      semanticLight: '#FF9200' },
  { key: 'negative',   value: '#ff6363', xamlKey: 'Pintel.Semantic.Status.Negative',   role: '위험·장애·긴급 조치',      semanticLight: '#FF4242' },
  { key: 'info',       value: '#00a9ff', xamlKey: 'Pintel.Semantic.Status.Info',       role: '정보·안내(위험도 없음)',   semanticLight: '#0091DB' },
];

// Background — 화면·패널·표면 (값은 관제 화면 실사용값으로 정렬 — 위 Label 주석의 이력과 같은 이유)
export const SEMANTIC_BACKGROUND = [
  { key: 'normalNormal',      value: '#1a1a1f', xamlKey: 'Pintel.Semantic.Background.Normal.Normal',      role: '기본 화면 배경(창 바탕)',            semanticLight: '#FFFFFF' },
  { key: 'normalAlternative', value: '#0f0f10', xamlKey: 'Pintel.Semantic.Background.Normal.Alternative', role: '기본 배경의 대체(더 깊은) 영역',     semanticLight: '#F7F7F8' },
  { key: 'panel',               value: '#16161a', xamlKey: 'Pintel.Semantic.Background.Panel',               role: '패널·좌측 목록 배경(화면보다 한 단 어둡게)', semanticLight: '#FAFAFB' },
  { key: 'elevatedNormal',      value: '#212227', xamlKey: 'Pintel.Semantic.Background.Elevated.Normal',      role: '떠 있는 표면(카드/폼/모달)',       semanticLight: '#FFFFFF' },
  { key: 'elevatedAlternative', value: '#141417', xamlKey: 'Pintel.Semantic.Background.Elevated.Alternative', role: '입력창·최심층 영역',               semanticLight: '#F7F7F8' },
  // selectedSurface — **지금 보고 있는 대상**의 표면(선택된 카드 · 열려 있는 상세정보 패널).
  //   오너 지정값(2026-09-02). 우리 표면 5종이 전부 중성 회색인데 이것만 **푸른 슬레이트**입니다 —
  //   그래서 팔레트에 대응이 없고, 화면에 hex 로 적으면 두 자리가 따로 흩어지므로 토큰으로 올렸습니다.
  //   ⚠ 평평하게 칠하지 말고 **약한 그라데이션**으로 얹습니다(사용처의 SELECTED_BG 참고) —
  //     이 값을 그대로 채우면 #212227(elevatedNormal)보다 밝아 카드가 떠 보입니다.
  //   ⚠ 선택 '틴트'(STATE.selectedTint*)와 다릅니다: 저쪽은 파랑을 **덧씌우는 알파**이고
  //     이쪽은 표면 자체의 **색**입니다. 둘을 같은 자리에 겹쳐 쓰지 마세요.
  { key: 'selectedSurface',     value: '#2A3F58', xamlKey: 'Pintel.Semantic.Background.SelectedSurface',    role: '지금 보고 있는 대상의 표면(선택 카드·상세 패널)', semanticLight: '#E9EFF7' },
];

// Line — Normal(투명 보더) / Solid(불투명 보더) 각 단계
export const SEMANTIC_LINE = [
  { key: 'normalNormal',      value: '#70737c52', xamlKey: 'Pintel.Semantic.Line.Normal.Normal',      role: '기본 보더(투명형)',          semanticLight: '#70737C' },
  { key: 'normalStrong',      value: '#c2c4c885', xamlKey: 'Pintel.Semantic.Line.Normal.Strong',      role: '강조 보더(투명형)',          semanticLight: '#70737C' },
  { key: 'normalNeutral',     value: '#70737c47', xamlKey: 'Pintel.Semantic.Line.Normal.Neutral',     role: '중간 보더(투명형)',          semanticLight: '#70737C' },
  { key: 'normalAlternative', value: '#70737c38', xamlKey: 'Pintel.Semantic.Line.Normal.Alternative', role: '약한 보더(투명형)',          semanticLight: '#70737C' },
  { key: 'solidNormal',       value: '#3a3a42',   xamlKey: 'Pintel.Semantic.Line.Solid.Normal',       role: '강한 보더·스크롤바(불투명형)', semanticLight: '#E1E2E4' },
  { key: 'solidNeutral',      value: '#333438',   xamlKey: 'Pintel.Semantic.Line.Solid.Neutral',      role: '중간 보더(불투명형)',        semanticLight: '#EAEBEC' },
  { key: 'solidAlternative',  value: '#2e2e35',   xamlKey: 'Pintel.Semantic.Line.Solid.Alternative',  role: 'ghost 버튼·약한 보더',       semanticLight: '#F4F4F5' },
  // 아래 2단계는 화면에서 가장 많이 쓰이는 보더인데 대응 토큰이 없어 hex 로 박혀 있었다(각 467곳·226곳).
  { key: 'border',            value: '#2a2a30',   xamlKey: 'Pintel.Semantic.Line.Border',             role: '패널·카드 기본 보더 (ghost 버튼·아바타 원의 배경 채움도 같은 값)', semanticLight: '#E8E8EC' },
  { key: 'divider',           value: '#232329',   xamlKey: 'Pintel.Semantic.Line.Divider',            role: '표 행 구분선·내부 분할선(어두운 면 — 바탕이 밝아지는 행·카드 위에서는 line.normal* 투명형)',    semanticLight: '#EFEFF1' },
];

// Fill — 표면 채움(3단계)
export const SEMANTIC_FILL = [
  { key: 'normal',      value: '#70737c38', xamlKey: 'Pintel.Semantic.Fill.Normal',      role: '기본 채움(컨트롤 배경)',  semanticLight: '#70737C' },
  { key: 'strong',      value: '#70737c47', xamlKey: 'Pintel.Semantic.Fill.Strong',      role: '강조 채움',               semanticLight: '#70737C' },
  { key: 'alternative', value: '#70737c1f', xamlKey: 'Pintel.Semantic.Fill.Alternative', role: '약한 채움',               semanticLight: '#70737C' },
];

// Interaction — 상호작용 상태색
export const SEMANTIC_INTERACTION = [
  { key: 'inactive', value: '#5a5c63', xamlKey: 'Pintel.Semantic.Interaction.Inactive', role: '비활성(미선택) 인터랙션', semanticLight: '#989BA2' },
  { key: 'disable',  value: '#2e2f33', xamlKey: 'Pintel.Semantic.Interaction.Disable',  role: '사용 불가(disabled)',     semanticLight: '#F4F4F5' },
];

// Inverse — 반전(배경 대비) 토큰
export const SEMANTIC_INVERSE = [
  { key: 'background', value: '#ffffff', xamlKey: 'Pintel.Semantic.Inverse.Background', role: '반전 배경(다크 위 밝은 표면)', semanticLight: '#1B1C1E' },
  { key: 'label',      value: '#171719', xamlKey: 'Pintel.Semantic.Inverse.Label',      role: '반전 텍스트',                  semanticLight: '#F7F7F8' },
  { key: 'primary',    value: '#0066ff', xamlKey: 'Pintel.Semantic.Inverse.Primary',    role: '반전 위 브랜드색',             semanticLight: '#3385FF' },
];

// Static — 테마 무관 고정색
export const SEMANTIC_STATIC = [
  { key: 'white', value: '#ffffff', xamlKey: 'Pintel.Semantic.Static.White', role: '고정 흰색(테마 무관)', semanticLight: '#ffffff' },
  { key: 'black', value: '#000000', xamlKey: 'Pintel.Semantic.Static.Black', role: '고정 검정(테마 무관)', semanticLight: '#000000' },
];

// Material — 오버레이/딤 등 재질 효과
export const SEMANTIC_MATERIAL = [
  { key: 'dimmer', value: '#171719bd', xamlKey: 'Pintel.Semantic.Material.Dimmer', role: '모달/오버레이 뒤 딤 처리', semanticLight: '#171719' },
];

// Shadow — 그림자 단계. value는 CSS box-shadow 문자열(다크 기본).
//  Wanted Effect의 DROP_SHADOW 합성을 CSS box-shadow 다중값으로 매핑.
// ── 그림자(부양) 축 — **다크 실측 기반 3단.** 층(Z)이 순서를 말하고 그림자는 부양감을 말합니다.
//
//   2026-08-26 재정의. 그 전까지 이 목록은 `normal·emphasize·heavy·elevation4` 4종이었고
//   전부 **다중 레이어 · 알파 0.05~0.15 의 라이트모드 값**이었습니다. 우리 제품은 다크 전용이라
//   그 값들은 화면에서 보이지 않습니다 — 그래서 **참조가 0이었고**, 화면 107곳이 저마다
//   `0 24px 64px rgba(0,0,0,0.5)` 같은 값을 직접 적어 48종으로 흩어져 있었습니다.
//
//   당근 Seed 의 Elevation 문서가 이유를 정확히 말합니다:
//     "Shadow 의 경우 **다크 모드에서 잘 보이지 않는다는 한계**가 있습니다.
//      shadow 를 써야하는 영역(화면 전체에서 주목도가 높은 몇 안 되는 요소)에서만 사용합니다."
//   Seed 의 3단($shadow.s1/s2/s3 = y1/2/4 · blur 4/10/16 · 알파 8/10/12%)은 **밝은 배경 기준**이고,
//   우리는 같은 부양감을 내려면 blur 와 알파를 훨씬 키워야 합니다. 구조(3단·단일 레이어·
//   y·blur·알파가 함께 증가)는 Seed 를 따르고 **값은 우리 화면 실측**에서 가져왔습니다.
//
//   값 선정: 부양 그림자 107건을 blur 로 묶어 각 무리에서 **가장 많이 쓰인 값을 그대로** 골랐습니다.
//     그래야 치환이 **시각 변화 0** 이 됩니다(값을 예쁘게 고르면 38곳의 모양이 바뀝니다).
//       · blur 3~8 무리 21건 → `0 2px 6px rgba(0,0,0,0.22)` (2회)
//       · blur 40~50 무리 10건 → `0 16px 40px rgba(0,0,0,0.5)` (4회)
//       · blur 55~80 무리 41건 → `0 24px 64px rgba(0,0,0,0.5)` (**32회 — 전체 최다**)
//   이름은 Z 층과 맞췄습니다 — Seed 처럼 "층 + 표현 방법" 으로 읽히게 하려고입니다.
//
//   ⚠ **단일 레이어로 바꾼 것은 WPF 때문에도 이득입니다.** 이전 4종은 다중 레이어라
//     `check:xaml` 의 "이식 불가" 목록에 4건으로 잡혀 있었습니다(WPF DropShadowEffect 는 한 겹).
//
//   ⚠ 그림자는 부양을 표현하는 **세 방법 중 하나**입니다(Seed: Surface color · Shadow · Stroke).
//     다크에서는 앞의 둘이 더 잘 읽힙니다 — 표면 밝기(`SEM.background.*`)나 테두리(`SEM.line.*`)로
//     구분이 되면 그림자를 얹지 마세요. `0 0 0 Npx` 형태는 부양이 아니라 **링(포커스·선택)** 이고
//     `STATE.focus*` 가 공용입니다 — 이 축에 넣지 마세요.
export const SEMANTIC_SHADOW = [
  {
    key: 'raised',
    value: '0 2px 6px rgba(0,0,0,0.22)',
    xamlKey: 'Pintel.Semantic.Shadow.Raised',
    role: '작은 부양 — 칩·툴팁·표 위에 뜬 작은 카드 (Z.raised 층)',
  },
  {
    key: 'overlay',
    value: '0 16px 40px rgba(0,0,0,0.5)',
    xamlKey: 'Pintel.Semantic.Shadow.Overlay',
    role: '떠 있는 표면 — 드롭다운·팝오버·컨텍스트 메뉴 (Z.dropdown~popover 층)',
  },
  {
    key: 'modal',
    value: '0 24px 64px rgba(0,0,0,0.5)',
    xamlKey: 'Pintel.Semantic.Shadow.Modal',
    role: '화면을 덮는 표면 — 모달·확대(전체화면) 오버레이 (Z.modal 층)',
  },
];

// 시맨틱 토큰 통합(MCP 노출용) — 슬롯별 그룹
export const SEMANTIC = {
  label: SEMANTIC_LABEL,
  primary: SEMANTIC_PRIMARY,
  status: SEMANTIC_STATUS,
  background: SEMANTIC_BACKGROUND,
  line: SEMANTIC_LINE,
  fill: SEMANTIC_FILL,
  interaction: SEMANTIC_INTERACTION,
  inverse: SEMANTIC_INVERSE,
  static: SEMANTIC_STATIC,
  material: SEMANTIC_MATERIAL,
  shadow: SEMANTIC_SHADOW,
};

// SEM: 화면 인라인 스타일용 단축 객체 — 슬롯.단계 → 다크값 문자열.
//  예: SEM.label.normal, SEM.background.elevatedNormal, SEM.line.solidNormal, SEM.shadow.emphasize
//  (기존 T/TYPE/W/SP 와 독립. 시맨틱 계층을 직접 쓰고 싶을 때만 사용.)
export const SEM = Object.entries(SEMANTIC).reduce((acc, [slot, arr]) => {
  acc[slot] = arr.reduce((m, t) => { m[t.key] = t.value; return m; }, {});
  return acc;
}, {});

// N · ACCENT: SEM 과 같은 방식(배열 → key→값)의 단축 맵.
//  COLOR_NEUTRAL·COLOR_ACCENT 는 문서 표를 위해 배열이라 인라인 스타일에서 쓸 수 없었고,
//  그래서 회색조·강조색이 hex 로 하드코딩돼 있었다(check:tokens 위반 다수의 원인).
//  값은 팔레트와 동일하므로 hex → 토큰 교체 시 렌더 결과가 바뀌지 않는다.
//  예: N.neutral10('#1a1a1a') · N.neutral80('#cccccc') · ACCENT.accentCyan
export const N = COLOR_NEUTRAL.reduce((m, c) => { m[c.key] = c.value; return m; }, {});
export const ACCENT = COLOR_ACCENT.reduce((m, c) => { m[c.key] = c.value; return m; }, {});

// ─────────────────────────────────────────────────────────────────────────
// PROSE (긴 글의 위계) — 크기로 층을 만들고 굵기는 쓰지 않는 조합 토큰
// ─────────────────────────────────────────────────────────────────────────
//  왜 토큰이 여기 있나: TYPE 은 **크기 한 축**만 주고 W 는 **굵기 한 축**만 줍니다. 그런데
//    화면이 실제로 정하는 것은 「이 줄이 무슨 층인가」이고, 그걸 매번 크기·굵기·색 셋을 조합해
//    다시 정합니다. 그 조합이 화면마다 달라지면 같은 층이 페이지마다 다른 무게로 나옵니다.
//    ⚠ 실제로 업데이트 노트에서 그렇게 됐습니다 — 항목 머리와 본문을 **둘 다 14px** 로 두고
//      굵기(700)로만 갈랐더니, 굵은 줄이 문단마다 와서 **글 전체가 무거워졌습니다.**
//      강조가 많으면 강조가 아닙니다.
//
//  ★ 이 축의 규칙은 하나입니다 — **위계는 크기로, 굵기로는 만들지 않는다.**
//    오너 원칙(「위계는 텍스트 크기로, 면적 위계 금지」)과 같은 문장이고, AI 판정 배지가
//    폭 54px 고정인데도 3단 위계를 만드는 근거도 이것입니다.
//    ⚠ `lead` 와 `body` 는 **굵기가 같습니다**(둘 다 400). 갈리는 것은 크기 3px 과 글자색뿐이고
//      그걸로 충분합니다. 굵기를 쓰지 않았으니 층이 몇 단이든 **글의 무게는 그대로**입니다.
//    ⚠ 크기가 모자라면 **굵기를 올리지 말고 타이포 축에서 한 칸 위를 고르세요.**
//      700·800 은 그 위가 없을 때 쓰는 것입니다. 이 축에는 600 이상이 하나도 없습니다.
//
//  ⚠ **긴 글 전용입니다.** 표·목록·컨트롤 라벨에는 쓰지 마세요 — 거기서는 훑는 것이 목적이라
//    같은 크기에 굵기로 가르는 편이 맞고, 실제로 요약 층(날짜·성격 배지)이 그렇게 되어 있습니다.
//  ⚠ 읽기용 줄높이(`label1Reading` 14/22)를 씁니다. 줄높이를 1.7·1.8 처럼 **숫자로 적지 마세요** —
//    축에 읽기 칸이 이미 있고, 적는 순간 축 밖으로 나갑니다.
//  ⚠ `kicker` 와 `sectionHead` 에는 **색이 없습니다**(의도). 그 둘은 분류색을 쓰는 자리라
//    색을 부르는 쪽이 정합니다 — 여기에 색을 박으면 분류가 하나로 고정됩니다.
//  ⚠ xamlKey 를 아직 붙이지 않았습니다. 생성기가 조합 토큰을 낼 줄 모르는데 키만 적어 두면
//    **선언만 있고 산출이 0** 인 패턴이 됩니다(Radius·State 색이 그랬습니다). 생성기를 고칠 때 같이 붙이세요.
export const PROSE_SCALE = [
  { key: 'title', size: 'heading2', weight: 'medium', color: 'label.strong', usage: '글 한 편의 제목 — 카드/절의 머리', evidence: '업데이트 노트 날짜 카드 제목' },
  { key: 'sectionHead', size: 'headline2', weight: 'medium', color: null, usage: '글 안의 절 제목 — 색은 부르는 쪽이 정합니다', evidence: '「확인한 것」·「남긴 것」·판단 대기 묶음' },
  { key: 'lead', size: 'headline2', weight: 'regular', color: 'label.strong', usage: '항목 머리 — 「무엇을」 한 줄. 본문과 굵기가 같고 크기·색으로 갈립니다', evidence: '변경 항목의 text' },
  { key: 'body', size: 'label1Reading', weight: 'regular', color: 'label.secondary', usage: '본문 문단 — 읽기용 줄높이(14/22)', evidence: '변경 항목의 why · 확인한 것 · 남긴 것' },
  { key: 'kicker', size: 'caption2', weight: 'regular', color: null, usage: '머리표 — 분류 한 낱말. 색은 부르는 쪽이 정합니다', evidence: '성격(공용 신설·화면 변경…)' },
  { key: 'caption', size: 'label2', weight: 'regular', color: 'label.assistive', usage: '부제·출처 한 줄 — 본문보다 낮은 톤', evidence: '「근거 문서 —」 줄' },
];

// 펼쳐 쓰는 형태입니다 — `style={{ ...PROSE.lead }}`.
//   색이 없는 칸(kicker·sectionHead)은 `color` 를 뒤에 직접 주세요.
export const PROSE = PROSE_SCALE.reduce((acc, p) => {
  const [slot, key] = (p.color || '').split('.');
  acc[p.key] = {
    ...TYPE[p.size],
    fontWeight: W[p.weight],
    ...(p.color ? { color: SEM[slot][key] } : null),
  };
  return acc;
}, {});

/**
 * 본문 **안**의 강조 — 인라인이라 크기를 쓸 수 없는 유일한 자리입니다.
 *   ⚠ 그래서 이 하나만 굵기를 씁니다. 그마저 **medium(500)** 이고, 색이 이미 한 번 올려 주므로
 *     (secondary → strong) 굵기까지 올리면 문단 안에 검은 덩어리가 생겨
 *     **본문이 아니라 목록처럼** 읽힙니다.
 *   ⚠ 더 내리지도 마세요 — 400 으로 두면 색만 남아 강조 표기가 뜻을 잃습니다.
 */
export const PROSE_EMPHASIS = { fontWeight: W.medium, color: SEM.label.strong };
