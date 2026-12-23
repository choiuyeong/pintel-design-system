/**
 * 기획 용어 사전 (PLAN_TERMS) — 기획서에 실제로 쓰인 자연어 → 공용 화면·컴포넌트 매핑
 *
 * 왜 필요한가: 기획서·회의에서는 "투망", "자리 비움", "대리 진입", "동적 칼럼" 같은 도메인 자연어를 씁니다.
 *   그 말을 그대로 MCP(plan_screen / search_components / get_component)에 던졌을 때 공용에 도달해야
 *   화면을 상상해서 새로 만드는 일이 없어집니다. 이 파일이 그 사전입니다.
 *
 * 원칙 — 상상하지 않는다:
 *   · meaning 은 기획서에 적힌 정의를 옮긴 것이며, source 에 그 문서를 남깁니다(prevax_gui/docs 기준 상대경로).
 *   · maps 는 실재하는 id 만 적습니다. 공용 화면이 없으면 maps: [] + note 로 "없음"을 밝힙니다(추정 금지).
 *   · 기획 정의가 없는 말(오너 질문에서 나온 말)도 빼 두지 않습니다 — meaning 에 「기획 정의 없음 — 오너 질문(날짜)」,
 *     maps: [] + note(대체 금지 · 확인한 제품 · 기획 사실)로 남깁니다. 빼 두면 lookup 이 0건이라 역할 검색이 비슷한 화면을 내줍니다
 *     (선례 「디지털 트윈」 · 「프로그램 정보」 코치 K-92 · 2026-12-02 「객체 추적 루트」 — 답만 하고 안 남겼다가 같은 지적을 다시 받음).
 *   · aliases 는 같은 것을 가리키는 다른 표현(구어·코드명·영문)이며, MCP 검색어로 그대로 쓰입니다.
 *     ⚠ **낱말이 시작하는 자리에서만** 잡힙니다(mcp/tools.mjs `termHit`) — "모달"은 "멀티모달"에 걸리지 않고,
 *       한 글자 별칭("셀")은 낱말 전체가 같아야 잡힙니다. 붙여 쓴 합성어 뒤쪽을 잡고 싶으면 그 합성어를 별칭으로 넣으세요.
 *     ⚠ 별칭은 기획서 · 제품 코드에 있는 말만 넣습니다 — 참고 그림의 말 · 일반 명사구는 넣기 전에 lookup_term · plan_screen 으로
 *       다른 용어(투망 등)나 기획 제외 항목을 덮는지 확인합니다(2026-11-11 「이동 경로」 — 투망 쪽 말 · 4.1 제외인데 고속검색으로 끌려감 · 코치 K-19).
 *
 * kind: 'screen'(화면·동작) | 'data'(저장·권한 구조) | 'ui'(표현·컴포넌트) | 'process'(문서·작업 방식)
 */

export const PLAN_TERMS = [
  // ───────────────────────── 화면 · 동작 ─────────────────────────
  {
    term: '선별관제',
    aliases: ['이벤트 검토', '이벤트 판정 화면', '판정 화면', 'MonitoringPage', 'MonitoringShow'],
    meaning: '이벤트를 검토·판정하는 화면. 코드상 MonitoringPage, 권한 MonitoringShow.',
    kind: 'screen',
    maps: ['library-selective', 'library-selective-active', 'selective-console-default'],
    source: 'plan/features/dragnet-monitoring.md',
  },
  {
    term: '셀 (cell)',
    aliases: ['셀', '분할 한 칸', '영상 한 칸', 'VideoScreen', '라이브 셀'],
    meaning: '실시간영상 화면 분할 한 칸. 카메라 1대를 표시한다. 코드상 VideoScreen.',
    kind: 'screen',
    maps: ['library-live'],
    source: 'plan/features/dragnet-monitoring.md',
  },
  {
    term: '격자 (grid)',
    aliases: ['격자', '분할 화면', '분할 배치', '1분할 4분할 9분할', 'VideoLayout', 'salvo view', 'multicamera view'],
    meaning: '여러 셀을 분할(1/4/9/16…)로 배열한 영상 배치. 코드상 VideoLayout. 해외 대응 개념은 Salvo view · Multicamera view.',
    kind: 'screen',
    maps: ['library-live', 'event-grid-default'],
    source: 'plan/features/dragnet-monitoring.md · analysis/dragnet-monitoring-overseas-research.md',
  },
  {
    term: '투망 관제',
    aliases: ['투망', '투명창', '조사창', '주변 카메라 보기', '그룹 동시 호출', 'salvo', 'camera group call-up', 'dragnet'],
    meaning: '기준 카메라가 속한 그룹의 카메라를 한 번에 펼쳐 보는 동작. 여는 창은 비영속 임시 창(투명창·조사창)이다. 오너 재정의로 "투망 = 같은 그룹 카메라를 함께 봄"이며, 해외 개념으로는 그룹 동시 호출(Salvo)·주변 카메라 확인(Spot/adjacent monitoring)에 대응한다.',
    kind: 'screen',
    maps: ['library-dragnet', 'library-selective-eventdetail'],
    source: 'plan/features/dragnet-monitoring.md · analysis/dragnet-monitoring-overseas-research.md',
  },
  {
    term: '고속검색',
    aliases: ['고속검색', '고속 검색', '인상착의 검색', '썸네일 검색', '속성 검색', 'J-3', 'J-4'],
    meaning: '(기획) 4.2 고속검색(다음 버전 · target-menu-structure.md:5) — ⓐ 썸네일 + 필터 검색은 현행 이벤트조회에 있음 · ⓑ 고속은 인덱스 · 성능 보강 · ⓒ 속성(색상 · 성별 · 소지품) 검색은 analyzer 메타데이터(V8) 블로킹(J-3). 썸네일 → 전후 영상(J-4). (Library) library-fast-search 는 오너 참고 그림(2026-11-11)의 내용을 옮긴 에이전트 해석 · 오너 확인 전 — 대상 크롭 유사도 · 카메라 사이 이동 경로는 기획에 없음(유사도는 기획 제외 C-7 재식별 · V8 블로킹 속성에 기댐).',
    kind: 'screen',
    maps: ['library-fast-search', 'library-fast-search-01', 'library-event-search'],
    note: '고속검색_02 · _03 · _04 는 같은 기능을 레이캐스트 · 팔란티어 · 스페이스X 결로 짠 실험 화면이라 maps 에 넣지 않습니다(색 토큰 밖 값 · 탭 막대 없음 · 오너 결정 대기).',
    source: 'prevax_gui docs/plan/dev-scope.md §4.2 · docs/analysis/coverage-matrix.md J-3 · J-4(도봉 SFR-028) · 오너 지시 2026-11-11 「이런 컨텐츠를 담은 고속검색 창을 우리의 디자인을 입혀서 다르게 만들어줘」 · docs/specs/library-fast-search.md',
  },
  {
    // 별칭은 제품 코드의 말만(영문 라벨 · 리소스 키 · 옵션 이름) — 오너 말 「객체 추적 루트」는 낱말 시작 일치로 이 항목에 닿습니다(머리말 termHit).
    term: '객체 추적',
    aliases: ['Object Tracking', 'ci_view_tracking', 'VIDOPS_OBJECT_TRACKING'],
    meaning: '(제품) 실시간영상 툴바 토글의 라벨입니다 — 객체 BBox 표시 on/off 와 표시 종류 필터이며, 시간축 추적 · 궤적 표출은 클라이언트에 없습니다. 「객체 필터」로 개명 확정(plan/features/live-toolbar-labels.md:31). (기획) 카메라 사이에서 같은 대상을 잇는 재식별 · 객체 추적 ID 는 완전 제외(plan/dev-scope.md:86 · :95 C-7 — analyzer 추론 의존) · PTZ 자동추적도 제외(:176 G-1). 「객체 추적 루트」는 기획 정의 없음 — 오너 질문(2026-12-02 「선별관제 고속검색이랑 객체 추적 루트 기능에서 필요할만한 에셋은 뭐가 있을까?」)에서 나온 말입니다.',
    kind: 'screen',
    maps: [],
    note: '⚠ 추적 경로 공용 화면 없음 — 기획도 없습니다. library-fast-search 의 이동 경로(오너 참고 그림을 옮긴 에이전트 해석 · 오너 확인 전)나 library-dragnet(같은 그룹 카메라 — 경로 인접은 4.1 제외 · plan/features/dragnet-monitoring.md:62)으로 대체하지 마세요. 오너 말 「객체 추적 루트」는 한 기능이 아니라 두 기능을 함께 부르는 말입니다(오너 답 2026-12-10 「ⓐ 고속검색의 이동 경로 · ⓑ 투망 두개야」) — ⓐ 이동 경로는 library-fast-search 지도 보기(기획 없음 · 에이전트 해석), ⓑ 는 「투망 관제」 항목(같은 그룹 카메라 격자 · 지도 진입과 경로 인접은 4.1 제외). 이 항목(툴바 라벨)의 maps 는 그래서 비워 둡니다 — 두 화면 중 하나로 이 말을 대체하지 마세요.',
    source: 'plan/features/live-toolbar-labels.md :31 · analysis/live-toolbar-toggles-research.md :171 · :275 · plan/dev-scope.md :86 · :95 · :176 · plan/features/dragnet-monitoring.md :62 · :147',
  },
  {
    term: 'NVR',
    aliases: ['NVR', 'NVR UI', 'NVR 영상', '녹화기', '네트워크 영상 녹화기', 'network video recorder'],
    meaning: '카메라·영상 파일 채널을 받아 녹화하는 장비. 이 시스템에서는 NVR 에 물린 채널을 장치 트리에서 골라 분할 화면(16분할)에 띄우고, 칸마다 스트림 정보(코덱·해상도·fps·비트레이트)를 보며 PTZ 로 돌리는 화면을 가리킨다. 기획 문서 없음 — 오너 지시와 NVR 클라이언트 캡처가 근거.',
    kind: 'screen',
    maps: ['library-nvr', 'library-nvr-settings', 'library-nvr-log', 'library-nvr-status', 'library-nvr-playback'],
    source: '재생 탭 2026-11-11 「재생 탭인데 여태 학습해온 디자인에 맞게 적용하고 위치 UX를 개선해서 만들어줘」(docs/specs/library-nvr-playback.md) / 오너 지시 2026-11-04 「nvr 영상들을 관리하는 페이지 · 라이브러리에 NVR UI」 + 참고 캡처 · docs/specs/library-nvr.md / 설정 탭(카메라 장치 리스트) — 같은 날 「설정창도 만들어줘」 · docs/specs/library-nvr-settings.md / 로그 탭(시스템 로그) · 상태 탭(녹화 장치 상태) — 2026-11-10 · 11-11 「로그 영역도 만들어줘」 · 「상태창도 만들어줘」 · docs/specs/library-nvr-log.md · library-nvr-status.md',
  },
  {
    term: '기준 카메라',
    aliases: ['기준 카메라', '발동 카메라', '대상 카메라', '사건 카메라'],
    meaning: '투망을 발동시킨 그 카메라(이벤트·셀·지도 마커의 대상).',
    kind: 'screen',
    maps: ['library-dragnet', 'camera-radius-default'],
    source: 'plan/features/dragnet-monitoring.md',
  },
  {
    term: '페이지 순환',
    aliases: ['순환', '자동 전환', '순차 순회', '자동 순회', 'page rotation', 'carousel', 'guard tour', 'sequence'],
    meaning: '일정 시간마다 화면(페이지/지역)을 자동으로 돌려 가며 보는 현행 기능. 단일 지역 순환 / 전체 지역 순환 2종.',
    kind: 'screen',
    maps: ['library-auto-switch'],
    source: 'plan/features/focus-monitoring.md · analysis/dragnet-monitoring-overseas-research.md',
  },
  {
    term: '페이지 전환',
    aliases: ['페이지 넘김', '다음 페이지', '이전 페이지', 'GoToNextPage'],
    meaning: '사용자가 다음/이전 페이지로 수동으로 넘기는 동작(자동 순환과 구분).',
    kind: 'screen',
    maps: ['library-live', 'nav-pagination'],
    source: 'plan/features/focus-monitoring.md',
  },
  {
    term: '고정 (핀)',
    aliases: ['고정', '핀', 'pin', '집중 보기', 'Focus', '붙박이'],
    meaning: '특정 셀을 순환·전환에서 제외해 그 자리에 붙박이로 유지하는 동작(기획 신설).',
    kind: 'screen',
    maps: ['library-live-focus'],
    source: 'plan/features/focus-monitoring.md',
  },
  {
    term: '지역 (area)',
    aliases: ['지역', 'area', 'area_section', '구역'],
    meaning: '카메라 묶음 계층. 화면은 area_section 단위로 채워진다.',
    kind: 'screen',
    maps: ['library-live', 'library-camera-group'],
    source: 'plan/features/focus-monitoring.md',
  },
  {
    term: '메뉴 설정',
    aliases: ['현장 단위 메뉴', '메뉴 사용 여부', '현장 구성', '메뉴별 사용 여부', 'menu setting'],
    meaning: '이 현장에서 어떤 메뉴를 쓸지 정하는 축. 계정 권한과 **다른 축**이고 둘은 AND 로 걸린다 — 권한은 「누가 쓸 수 있나」, 메뉴 설정은 「이 현장이 그 메뉴를 쓰나」다. 끈 메뉴는 권한 설정 화면에서 행 자체가 사라진다(납품처에 제품 전체 메뉴를 노출하지 않기 위해). 2상태 토글만 있고 「미설정」은 없다 — DB 컬럼이 3상태를 담지 못한다.',
    kind: 'screen',
    maps: ['library-menu-setting'],
    source: 'design/menu-setting-architecture.md (rev8) · design/menu-setting/design-note.md (rev7)',
  },
  {
    term: '시작 화면',
    aliases: ['랜딩', '랜딩 화면', '시작화면', '로그인 후 화면', 'landing', '기본값(선별관제)'],
    meaning: '로그인 직후 처음 열리는 탭. 사용자별 값이고 적용은 다음 로그인부터다(고른 즉시 화면이 바뀌지 않는다). 미설정이면 등급별 기본값으로 떨어진다. ⚠ **신설 라벨이다** — 제품 config 전수 0건이고 기획 승인 대기 중이다. 「시작 페이지」로 바꿔 쓰지 말 것: 제품에서 「페이지」는 목록 쪽수를 뜻한다.',
    kind: 'screen',
    maps: ['library-landing-setting', 'library-landing-noscreen'],
    source: 'design/landing-screen-rule-architecture.md · design/landing-screen-rule/design-note.md (rev3)',
  },
  {
    term: '게이트 (권한)',
    aliases: ['권한 게이트', 'permission gate', '신규 게이트', 'SortNumber'],
    meaning: '한 기능을 쓸 수 있는지 가르는 Permission 항목. 카탈로그 공용은 제품의 PREVAXEnum.cs(값)와 array.xml t_permissions(한국어 라벨)이고, 매트릭스 표시 순서는 SortNumber 다. ⚠ **부모 귀속을 눈으로 정하지 말 것** — 0x0F00 대역은 끝자리와 무관하게 전부 공통 기능의 평면 자식이고, 0x0A00 초과 + 끝자리 0 은 부모가 고정 상수다. 설계 §1-2 의 4단 체인이 공용이다.',
    kind: 'data',
    maps: ['library-permission', 'library-permission-gates'],
    source: 'design/permission-additions-5features-architecture.md',
  },
  {
    term: '자리 비움',
    aliases: ['자리비움', '부재', '부재중', 'presence', '근무 부재 상태', '자리 비움 토글'],
    meaning: '관제사가 자리를 비워 감지 이벤트를 볼 수 없는 상태. 판정은 관제사가 직접 켜는 수동 토글이며(오너 확정 C-1) 로그아웃 기반이 아니다. "지금 근무 중인지/부재인지"를 시스템이 보유하는 개념이 presence이고 현행 구현은 0건(신설).',
    kind: 'screen',
    maps: ['library-selective-away'],
    source: 'plan/features/operator-handover.md',
  },
  {
    term: '백업자',
    aliases: ['백업자', 'backup', '대리 수신자', '수신자 지정', '대신 받는 사람'],
    meaning: '부재 관제사를 대신해 그 담당 이벤트를 받는 관제사. 부재자가 "자리 비움"을 누르는 그 자리에서 현재 근무 중인 다른 관제사 목록에서 1명을 선택한다(오너 확정 C-2, 사전 지정 아님).',
    kind: 'screen',
    maps: ['library-selective-away'],
    source: 'plan/features/operator-handover.md',
  },
  {
    term: '전달 (라우팅)',
    aliases: ['전달', '라우팅', 'routing', 'delivery', '이벤트 배분', '부재 중 이벤트 자동 전달'],
    meaning: '부재자에게 표출됐어야 할 이벤트를 선택된 백업자 1명의 이벤트 목록·알림에 수신시키는 것. 이벤트만 넘어가며 라이브 영상 그리드 편입은 아니다(C-3). 라우팅은 어떤 이벤트를 누구 화면에 보낼지 정하는 배분 규칙을 뜻한다.',
    kind: 'screen',
    maps: ['library-selective-away', 'library-alarm-settings'],
    source: 'plan/features/operator-handover.md',
  },
  {
    term: '온디맨드 단건 보기',
    aliases: ['온디맨드', 'on-demand', '단건 보기', '클릭할 때만 열기'],
    meaning: '백업자가 대신 받은 이벤트를 클릭할 때만 그 부재자 담당 카메라를 단건으로 확인하는 방식. 상시 그리드 편입이 아니라 필요 순간에만 연다(C-3 — 부하·혼잡 최소).',
    kind: 'screen',
    maps: ['library-selective-eventdetail'],
    source: 'plan/features/operator-handover.md',
  },
  {
    term: '미배치 채널',
    aliases: ['미배치', '미배정 채널', '배치 안 된 카메라', '화면에 없는 채널', 'unassigned'],
    meaning: '분할 화면에 배치되지 않아 관제사 시야에 없는 채널. 이를 별도로 실시간 확인하는 경로가 F-2.',
    kind: 'screen',
    maps: ['library-unassigned'],
    source: 'plan/features/unassigned-channels.md',
  },
  {
    term: '이벤트 자동 팝업',
    aliases: ['자동 팝업', '발생영상 자동 추출', '발생영상 자동 표출', '이벤트 창', '영상 창', 'D-3'],
    meaning: '이벤트 발생 시 해당 채널·발생영상을 별도 창으로 자동 띄우는 기능(D-3).',
    kind: 'screen',
    maps: ['library-event-popup', 'library-event-popup-live', 'library-auto-window-unified'],
    source: 'plan/features/event-popup-video.md · plan/features/event-video-window.md',
  },
  {
    term: '이벤트 표시 설정',
    aliases: ['사용자별 필터', '이벤트 유형 필터', '표출 on off', '등급 설정', 'UserSeverityWindow', 'I-4'],
    meaning: '사용자별로 어떤 이벤트 유형을 관제에서 볼지(표출 on/off)와 알람 등급을 정하는 설정. 명칭은 "이벤트 표시 설정"으로 통일(평가 환류 m6). 기존 "등급 설정" 창(UserSeverityWindow)을 표출 on/off 차원까지 확장한 것.',
    kind: 'screen',
    maps: ['library-event-display', 'library-event-display-proxy', 'library-event-display-simple'],
    source: 'plan/features/user-filter.md',
  },
  {
    term: '대리 편집 (대리 진입)',
    aliases: ['대리', '대리 설정', '대리 진입', '관리자 대리 편집', '남의 설정 바꾸기', '행 액션'],
    meaning: '관리자가 타 사용자의 이벤트 표시 설정을 대신 편집하는 것. 편집 UI는 자가와 공유하고 진입점만 2개다(자가 = 이벤트 정의의 등급 설정 / 대리 = 계정 관리에서 사용자 선택). 진입 위치는 툴바 버튼이 아니라 사용자 **행 액션**으로 확정(평가 환류 M1). 권한은 관리자만(V-I4-4).',
    kind: 'screen',
    maps: ['library-account-mgmt', 'library-event-display-proxy', 'library-account-mgmt-noperm'],
    source: 'plan/features/user-filter.md · plan/decisions/user-filter-eval-disposition.md',
  },
  {
    term: '3단 우선',
    aliases: ['3단', '본인 관리자 전역', '층', '우선 병합', '기본값으로 되돌리기'],
    meaning: '값 충돌 시 본인 조정값 > 관리자 기본값 > 전역 기본값 순으로 적용하는 규칙(오너 확정 (c)). 현행은 2단 병합이라 관리자 층을 하나 끼운 형태이며, 성립시키려면 관리자 기본과 본인 조정을 출처 구분해 저장해야 한다.',
    kind: 'data',
    maps: ['library-event-display', 'library-event-display-simple'],
    source: 'plan/features/user-filter.md',
  },
  {
    term: '검지',
    aliases: ['검지', '감지', 'active_status', '검지 on off', '이벤트 활성화'],
    meaning: '카메라 영상에서 침입·배회 등 이벤트를 실제로 잡아내는 감지 로직. DB analysis_config_info.active_status 컬럼으로 켜고/끈다. 표출(화면에 보이기)과 구분되며, 여러 기획이 "검지 불간섭"을 하드 제약으로 둔다.',
    kind: 'data',
    maps: ['library-event-activation'],
    source: 'plan/features/event-activation-mgmt.md · plan/features/operator-handover.md',
  },
  {
    term: '그레인 (grain)',
    aliases: ['그레인', 'grain', '적용 단위', '어느 단위로 바뀌는가'],
    meaning: '동작이 적용되는 단위. 이벤트 활성화에서는 검지 on/off가 실제로 어느 단위(카메라·ROI·이벤트 종류)로 바뀌는지를 가리킨다.',
    kind: 'data',
    maps: ['library-event-activation'],
    source: 'design/event-activation-mgmt-architecture.md',
  },
  {
    term: '카메라 그룹',
    aliases: ['그룹', '논리 그룹', '소속 그룹', '우범지역', '어린이보호구역', 'group_camera_info', 'group_info'],
    meaning: '사용자가 임의로 묶은 논리 카메라 묶음(우범지역·어린이보호구역 등). 코드상 group_camera_info / group_info.',
    kind: 'screen',
    maps: ['library-camera-group'],
    source: 'plan/features/dragnet-monitoring.md',
  },
  {
    term: '역조회',
    aliases: ['역조회', '카메라가 속한 그룹', '그룹 역방향 조회'],
    meaning: '카메라 id로 그 카메라가 속한 그룹(들)을 찾는 질의. 현행 부재이며 투망을 위해 신설이 필요하다.',
    kind: 'data',
    maps: ['library-camera-group'],
    source: 'plan/features/dragnet-monitoring.md',
  },
  {
    term: '정탐 · 오탐 (verdict)',
    aliases: ['verdict', '판정', '정탐', '오탐', 'event_verdict', 'Normal Wrong'],
    meaning: '이벤트가 맞았는지 틀렸는지의 판정. event_verdict 값 Normal = 정탐, Wrong = 오탐.',
    kind: 'data',
    maps: ['library-event-search', 'library-history'],
    source: 'plan/decisions/eventsearch-eval-disposition.md',
  },
  {
    term: '조치 여부 (is_action_exist)',
    aliases: ['조치', '미조치', '조치완료', '조치 상태', 'cbConfiged', 'cbNotConfiged', 'is_action_exist'],
    meaning: '이벤트에 조치가 기록됐는지. 필터는 선별관제가 전체 · 미조치 · 조치완료(Segmented), 제품 이벤트 조회가 조치 · 미조치(체크박스 둘)이고, 목록 값은 조치완료 · 미조치(회색 · 주황).',
    kind: 'data',
    maps: ['library-event-search', 'library-selective-active'],
    source: 'plan/decisions/eventsearch-eval-disposition.md',
    note: '⚠ 정탐 · 오탐(verdict)과 다른 축입니다(§3-1 — 현행 「이벤트 판정」 그룹의 실제 내용이 조치 여부라 두 그룹을 분리하기로 결정). 선별관제 목업은 판정한 건을 조치완료로 셉니다 — 기획 확인 전까지 목업 가정입니다.',
  },
  {
    term: '담당 카메라 배정',
    aliases: ['배정', '관제 카메라 할당', '담당 카메라', 'assigned_camera_info', '필터 적용자', '전 카메라 열람자'],
    meaning: '사용자별 담당 카메라 배정(assigned_camera_info). 권한 AccoutGroupSettingEdit가 명시적으로 false인 비-슈퍼관리자만 이 배정에 든 카메라의 영상·이벤트로 필터되어 본다 — 그런 사용자를 "필터 적용자", 전부 보는 사용자를 "전 카메라 열람자"라 부른다.',
    kind: 'data',
    maps: ['library-permission', 'library-permission2', 'library-camera-group'],
    source: 'plan/features/operator-handover.md',
  },

  // ───────────────────────── 표현 · 컴포넌트 ─────────────────────────
  {
    term: '심각도 (등급)',
    aliases: ['심각도', '등급', 'severity', '알람 등급', 'EventSeverity', '위험도'],
    meaning: '이벤트의 위험 수준. 사용자별로 개별 저장되며(user_event_severity_info) None이면 하이라이트가 꺼진다. 디자인에서는 severity 팔레트와 Event Badge로 표현한다.',
    kind: 'ui',
    maps: ['event-badge-default', 'badge-guide', 'color-status'],
    source: 'plan/features/user-filter.md',
  },
  {
    term: '동적 칼럼',
    aliases: ['동적 칼럼', '자동 증감 칼럼', 'evt_ 칼럼', '이벤트 종류만큼 늘어나는 열'],
    meaning: '선택한 카메라 집합에 실존하는 이벤트 종류만큼 자동으로 늘고 줄는 그리드 세로줄(evt_{event_id}).',
    kind: 'ui',
    maps: ['table-default', 'library-event-activation'],
    source: 'plan/features/event-activation-mgmt.md',
  },
  {
    term: '고정 칼럼',
    aliases: ['고정 칼럼', 'frozen column', 'fixed column', '스크롤해도 남는 열'],
    meaning: '가로 스크롤해도 자리에 고정되는 칼럼(DevExpress GridColumn.Fixed).',
    kind: 'ui',
    maps: ['table-default'],
    source: 'design/event-activation-mgmt-architecture.md',
  },
  {
    term: 'unbound 칼럼',
    aliases: ['unbound 칼럼', '계산 칼럼', '코드가 채우는 열'],
    meaning: 'DB 컬럼에 직접 바인딩되지 않고 코드가 값을 계산해 채우는 칼럼(UnboundType=String).',
    kind: 'ui',
    maps: ['table-default'],
    source: 'design/event-activation-mgmt-architecture.md',
  },
  {
    term: 'SDR (Software Defined Road)',
    aliases: ['SDR', 'Software Defined Road', '노면 표출', '노면 투사', '오버레이'],
    meaning: '길 위에 빛으로 지시를 투사하는 장치. 전광판이 「무엇이 온다」를, 노면이 「너는 어떻게」를 말한다.',
    kind: 'screen',
    maps: ['sdr-board-default', 'library-sdr-overlay'],
    source: 'design/sdr-overlay-designer.md · 02_SDR_노면_어휘_규칙.html',
  },
  {
    term: '어휘 (노면)',
    aliases: ['어휘', '노면 어휘', 'vocab', '구역', '셰브론', '서행'],
    meaning: '노면에 투사되는 표출의 종류. 초록 구역 · 셰브론 · 문구 「서행」 · 구역 안 화살표 넷뿐이고 모양·색은 문서 02 가 고정한다(디자인 대상 아님).',
    kind: 'data',
    maps: ['library-sdr-overlay'],
    // ⚠ 규칙 둘(한 화면에 한 어휘 · 셰브론 단독 금지)은 화면이 **차단**으로 강제합니다.
    //   판정 함수는 src/data/sdr.js 의 SDR_VOCAB_RULES 이고, 문구를 화면에 손으로 적지 않습니다.
    source: 'design/sdr-overlay-designer.md §4',
  },
  {
    term: 'PM (개인형 이동장치)',
    aliases: ['PM', '개인형 이동장치', '킥보드', '전동킥보드'],
    meaning: '전동킥보드 등. ⚠ 전광판 문구에는 「킥보드」로 적고 「PM」은 콘솔 안에서만 씁니다 — 길에서 쓰는 말이 아닙니다.',
    kind: 'data',
    maps: ['sdr-board-default'],
    source: 'design/sdr-overlay-designer.md 약어',
  },
  {
    term: '모달',
    aliases: ['모달', 'modal', '별도 창', 'ShowDialog', '부모를 막는 창'],
    meaning: 'ShowDialog()로 띄워 부모 창을 블록하는 별도 창.',
    kind: 'ui',
    maps: ['present-popup', 'library-event-display'],
    source: 'design/permission-settings-inline.md',
  },
  {
    term: '인라인 (UC)',
    aliases: ['인라인', 'inline', 'UC', 'UserControl', '임베드', '창 아님'],
    meaning: '별도 창을 열지 않고 콘텐츠 영역에 끼워 넣는 UserControl 형태. 모달과 대비되는 배치 방식.',
    kind: 'ui',
    maps: ['library-permission2', 'card-panel'],
    source: 'design/permission-settings-inline.md',
  },
  {
    term: '우클릭 메뉴',
    aliases: ['우클릭', '컨텍스트 메뉴', '라이브 셀 우클릭', 'context menu', '마우스 오른쪽'],
    meaning: '셀·행에서 마우스 오른쪽 버튼으로 여는 명령 목록. 라이브 셀 우클릭이 여러 기능의 주 진입점으로 쓰인다.',
    kind: 'ui',
    maps: ['present-menu', 'library-live'],
    source: 'plan/features/dragnet-monitoring.md · plan/features/live-toolbar-revamp.md',
  },
  {
    term: '빈 상태',
    aliases: ['빈 상태', '빈 화면', '데이터 없음', 'empty state', '권한 없음 화면'],
    meaning: '표시할 데이터가 없거나 권한이 없어 내용을 못 보여줄 때의 화면 상태. 기획서가 화면마다 별도로 요구한다.',
    kind: 'ui',
    maps: ['feedback-fallback', 'library-account-mgmt-noperm'],
    source: 'handoff/README.md',
  },
  {
    term: 'BBox',
    aliases: ['BBox', 'bounding box', '경계상자', '객체 박스', '라이브 오버레이'],
    meaning: '탐지 객체를 둘러싼 사각 표시. 객체 유형 필터는 이 라이브 오버레이 표현 계층만 바꾸고 알람 채널에는 영향을 주지 않는다.',
    kind: 'ui',
    maps: ['intersection-overlay-default', 'library-live'],
    source: 'plan/features/user-filter.md',
  },

  // ───────────────────────── 문서 · 작업 방식 ─────────────────────────
  {
    term: 'HI-FI',
    aliases: ['HI-FI', 'hifi', '고충실 시안', '실제 색이 입혀진 시안'],
    meaning: '실제 색·타이포·컴포넌트·간격이 입혀진 고충실 시안. 회색조 저충실 프로토타입과 구분된다.',
    kind: 'process',
    maps: ['prompting-guide'],
    source: 'design/camera-form/design-note.md',
  },
  {
    term: '리스킨',
    aliases: ['리스킨', 'reskin', '겉모습만 교체', '동작 불변'],
    meaning: '동작·구조는 그대로 두고 겉모습(색·간격·폰트·테두리)만 새 디자인으로 교체하는 작업.',
    kind: 'process',
    maps: ['prompting-guide', 'foundation-overview-default'],
    source: 'design/event-activation-mgmt-architecture.md',
  },
  {
    term: 'pintel-ds',
    aliases: ['pintel-ds', '핀텔 디자인 시스템', '공통 테마', 'PintelDsForm'],
    meaning: '사내 디자인 방향. 공통 테마 PintelDsForm.xaml 및 머지 사전(PintelDsButtonsDx · PintelDsCheckBox · PintelDsGrid · PintelDsScrollBar).',
    kind: 'process',
    maps: ['foundation-overview-default'],
    source: 'design/event-activation-mgmt-architecture.md',
  },


  // ───────────────────────── 공용 화면이 아직 없는 용어(추정 금지) ─────────────────────────
  {
    term: '프로그램 정보',
    aliases: ['버전 정보', '릴리즈 정보', 'RELEASE 버전', '라이선스 정보', '라이센스 정보', 'ProgramInfo', '제품 정보'],
    meaning: '설정 > 정보 아래의 고정 항목. 제품 버전(PREVAX 버전 · RELEASE 버전) 패널과 라이선스(패키지 · 사용자 · 카메라 사용 · 만료일 · 체험 남은 날) 패널을 보여 줍니다. 권한 게이트가 없어 어떤 계정으로도 열립니다.',
    kind: 'screen',
    maps: [],
    note: '공용 화면 없음 — 제품 화면만 존재(PINTEL/Lib/Page/Setting/environment_settings/ProgramInfo.xaml). Library 설정 화면에는 메뉴 이름뿐입니다. 공군NPU 슬라이드 환경설정의 「정보」 묶음(버전 두 줄)은 시연용 사이드바 설정이라 이 화면이 아닙니다 — 대체하지 말고, 만들 때는 제품 ProgramInfo.xaml 에서 출발합니다(2026-11-26).',
    source: 'analysis/menu-setting-research.md :429 · :545 · design/menu-setting-architecture.md C-5 · C-11',
  },
  {
    term: '다중 모니터 관제',
    aliases: ['다중 모니터', '멀티 모니터', '다른 모니터에 창 생성', 'DXWindow', '멀티윈도우'],
    meaning: '창을 다른 모니터로 띄워 여러 화면에서 동시에 관제하는 것. DXWindow 기반 멀티윈도우 패턴.',
    kind: 'screen',
    maps: [],
    note: '공용 화면 없음 — 기획만 존재(plan/features/multi-monitor.md). 필요하면 화면 신설이 선행돼야 하며, 있는 화면으로 대체하지 마세요.',
    source: 'plan/features/multi-monitor.md · plan/features/multi-monitor-pc-adaptive.md',
  },
  {
    term: '라이브 이어받기',
    aliases: ['이어받기', '인수인계', '근무 교대', 'handover'],
    meaning: '교대하는 관제사가 앞 사람의 관제 상태를 이어받는 동작.',
    kind: 'screen',
    maps: [],
    note: '공용 화면 없음 — 기획만 존재(plan/features/operator-handover.md). 자리 비움·백업자와 다른 항목이므로 library-selective-away 로 대체하지 마세요.',
    source: 'plan/features/operator-handover.md',
  },
  {
    term: '전광판 (VMS)',
    aliases: ['전광판', '가변정보표시판', 'VMS', 'VMS 화면구성', '전광판 화면구성', 'VMSDisplayConfig', '표출 정보', '표출 설정'],
    meaning: '도로변 가변정보표시판(Variable Message Sign). 설정 > 장비 관리 > 외부장비에 등록하고, 수정 창의 "전광판 화면구성" 버튼에서 화면 목록·영역 좌표·스케줄·레이아웃 캔버스를 설정한다. 코드상 VMSDisplayConfig.',
    kind: 'screen',
    maps: ['library-vms-display', 'library-vms-display2', 'library-vms-display3'],
    note: '⚠ 약어 충돌 — 영상 업계의 VMS(Video Management System, 영상관리시스템)와 철자가 같지만 다른 대상입니다. 외부장비·표출·전광판 문맥이면 이쪽입니다.',
    source: 'PINTEL/Lib/Page/Setting/manage_equipment/VMSDisplayConfig.xaml · PINTEL/config/resources.xml',
  },
  {
    term: '멀티모달 RAG',
    aliases: ['멀티모달 RAG', 'RAG', '검색 증강 생성', 'Retrieval-Augmented Generation', 'CA-RAG', '복합 데이터 처리 파이프라인', 'VSS', '자연어 영상 검색', '캡션 자연어 검색', 'AI 설명 텍스트 검색'],
    meaning: '영상·이미지·텍스트를 검색 대상으로 색인해 두고(캡션 텍스트 또는 임베딩), 질의에 맞는 근거(클립·시간 구간)를 찾아 답·요약을 만드는 방식. 업계 사례는 NVIDIA VSS(청크별 조밀 캡션 + CA-RAG) · Verkada(CLIP 임베딩) · Hanwha(특징 벡터)이며, 제품 쪽 정의는 아직 없다.',
    kind: 'process',
    maps: [],
    note: '⚠ 공용 화면 없음 — **기획도 없습니다.** 캡션 자연어 검색은 오너가 다음 범위로 미뤘고(N-19, 2026-08-11 "지금 하기 어려울 것 같음"), 고속·속성 검색(J-3·J-4)은 4.2 범위 밖입니다. ⚠ 현행 이벤트 조회(썸네일 + 필터)로 대체하지 마세요 — 성격이 "찾기"로 다르고 텍스트 검색창 자체가 신규 컨트롤입니다(N-19 ⓐ·ⓒ). ⚠ "자연어 검색이 된다"가 "캡션을 저장한다"를 뜻하지 않습니다 — 텍스트냐 임베딩이냐는 업계에서도 갈리는 지점이고 우리는 정하지 않았습니다(리서치 쟁점 4). ⚠ AI 판정(verdict)·게이트와 다른 축입니다 — 그쪽은 이벤트를 걸러내고, 이쪽은 쌓인 것을 찾습니다. ⚠ 시안을 만들어도 **Library 등록과 maps 채우기는 기획이 확정된 뒤**입니다 — 순서는 기획 프로토타입(prevax_gui/docs/plan/prototypes, 회색조) → Library 이고, 먼저 등록하면 plan_screen 이 추측으로 만든 화면을 출발점으로 내줍니다. 계획안: docs/multimodal-rag-plan.md.',
    source: 'analysis/vlm-captioning-display-research.md §1·§3-1·§8-6·쟁점 4 · design/vlm-alarm-gate.md N-19 · plan/dev-scope.md J-3',
  },
  {
    term: '디지털 트윈',
    aliases: ['디지털 트윈', '디지털트윈', 'digital twin', '트윈'],
    meaning: '기획 정의 없음 — 오너 질문(2026-10-22 「관제에서 디지털 트윈이 될 만한 요소가 뭔가 있을까?」)에서 나온 말입니다. prevax_gui/docs 에 「트윈」 0건.',
    kind: 'screen',
    maps: [],
    note: '⚠ 공용 화면 없음 — **기획도 없습니다.** GIS 관제 · GIS 관제 2(웹) · 눕혀 보기 시안으로 대체하지 마세요. ' +
      '제품 DB 에 있는 현장 데이터(master-schema.sql): 카메라 위치 · 바라보는 방향(map_camera_info.viewing_direction) · PTZ 여부(camera_info.ptz_status) · 고장(camera_status_info) · ' +
      '장비 위치 · 상태(map_equipment_info · equipment_status_info) · 전광판 운영 상태와 이벤트 연동 문구(led_vms_operation_state · led_vms_screen_text_info) · 분석기 위치 · 구역 / 교차로(area_subsection_info) · 교통 흐름 단계(map_traffic_flow_display_criteria) · 히트맵 단계(heatmap_config_type). ' +
      '없는 것: 화각의 각도 · 거리(시안의 화각은 목업) · 건물 3D · 실내 평면도(area_camera_coordinate_info 의 x · y · angle 은 뜻 미확인). ' +
      '⚠ 시안을 만들어도 Library 등록과 maps 채우기는 기획이 확정된 뒤입니다(멀티모달 RAG 와 같은 순서). ' +
      '후보 정리(업계 사례 · 요소 ①~⑩ · 선별관제 적용 순위 · 제외 확정 L-2 비상벨 / M-4 방송): docs/digital-twin-plan.md. ' +
      '2026-12-08 오너 지시(「이런식의 디지털 트윈 적용 버전도 하나 만들어줘 GIS에」)로 눕혀 보기 시안에 ④ 밀도 기둥 옵션(값 목업 · 처음 기본 끔 → 같은 날 오너 「흰색으로 기본 바꿔줘」로 시안 기본 흰색 → 2026-12-10 「이게 기본화면으로」로 바닥 · 에이전트 해석)을 넣었습니다 — 오너가 자리를 지목한 비교 옵션이지 트윈의 정의나 출발점이 아닙니다. 「디지털 트윈 화면」 요청에 이 시안을 내주지 마세요.',
    source: '오너 질문 2026-10-22 · prevax_gui/docs/analysis/db-schema/master-schema.sql',
  },
  {
    term: '동일개소',
    aliases: ['동일개소', '동일 개소', '개소', '같은 개소', '한 기둥', '같은 폴', '폴 카메라'],
    meaning: '발주처 요구서 문구 — 「전체화면에서 동일개소 내 다른 위치 CCTV 전환」(도봉 SFR-022 · 영등포 SFR-008). 한 설치 지점(기둥 · 함체)에 달린 여러 카메라를 가리키는 말로 읽힙니다.',
    kind: 'data',
    maps: [],
    note: '⚠ 제품에 개소 · 폴 키가 없습니다 — map_camera_info 는 카메라당 좌표 1행입니다. 가장 가까운 것은 area_section(「구간 = 개소 단위」 · event-autoswitch.md · 자기 좌표 map_area_section_info)과 카메라 그룹이고, 무엇으로 볼지는 F-9 「주변」 정의 V-AS-3 과 함께 오너 결정입니다. ' +
      '⚠ GIS 눕혀 보기 시안의 폴 묶음(폴 카메라 · 면 카메라 기둥)은 목업 가정이라 이 말의 공용 화면으로 쓰지 마세요.',
    source: 'prevax_gui/docs/analysis/requirements-도봉구청.md · requirements-영등포구청.md · plan/features/event-autoswitch.md · analysis/db-schema/master-schema.sql',
  },
  {
    term: '비상벨',
    aliases: ['비상벨', 'IP 비상벨', '비상 호출', '스피커', '방송 스피커', '폴 장비', '폴대 장비', '부가 장비'],
    meaning: '발주처 요구서의 현장 설비 — IP 비상벨(비상 호출 버튼 · 마이크 · 양방향 통화) · 실외 스피커(경고 방송). 카메라와 같은 폴 · 함체에 붙는 장비로 읽힙니다(용산 · 영등포 요구서 수량 표).',
    kind: 'data',
    maps: [],
    note: '⚠ 공용 화면 없음 — 비상벨 연동(자동 팝업 · 양방향 통화 L-2)과 경고 방송(M-4)은 4.1 개발 범위에서 제외 확정입니다(dev-scope §1-4 · :512 · coverage-matrix :166 · :180). ' +
      '제품 DB 에 장비 종류 · 상태(equipment_status_info — 오류 종류별) · 위치(map_equipment_info)는 있지만 비상벨이 장비 종류인지는 미확인이고, 장비를 폴 · 카메라에 묶는 키는 없습니다(「동일개소」). ' +
      '⚠ GIS 눕혀 보기 시안의 옵션 「폴 장비」(2026-12-03 · 목업)를 이 말의 공용 화면으로 쓰지 마세요.',
    source: 'prevax_gui/docs/analysis/requirements-용산구청.md · requirements-영등포구청.md · analysis/coverage-matrix.md · plan/dev-scope.md · docs/digital-twin-plan.md 4절',
  },
  {
    term: '미확인',
    aliases: ['미확인', '미확인 건수', '미확인 알림', '미확인 이벤트'],
    meaning: '기획 정의 없음 — 오너 참고 그림(2026-10-23 공군NPU 슬라이드 오른쪽 끝 「7 미확인」 세로 탭)의 말입니다. 안 본 알림(공용 PushBadge 의 뜻)인지 미조치(조치 전)인지 정해지지 않았습니다.',
    kind: 'data',
    maps: [],
    note: '⚠ 공군NPU 탭의 숫자는 알림 패널 등급 칸의 합(npuAlertCounts · 시연 값)입니다 — 오너 결정 전에 미조치 수나 읽지 않은 수로 바꾸지 마세요. ' +
      '「미조치」(조치 전 · 이벤트 상태)와 같은 말로 합치지 마세요 — 그것이 바로 정해지지 않은 질문입니다(compliance 46 · 48 ㉢). 목업 이벤트 상태값으로도 정의 없이 쓰이고 있습니다(Library.jsx).',
    source: '오너 참고 그림 2026-10-23 · docs/design-guide-compliance.md 46 · 48',
  },
  {
    term: '미처리 이벤트 배지',
    aliases: ['미처리 이벤트 배지', '미처리 배지', '카메라별 미처리'],
    meaning: '카메라별 미처리 이벤트 개수를 보이는 배지 — 「이 카메라에 처리할 게 있다」는 처리 촉구 신호(F-2 미배치 채널 뷰 셀). 제품 집계는 event_info COUNT(*) · is_action_exist <> y(R12 LoadPendingEventCounts)이고 VLM 오탐은 세지 않는다(게이트 P2).',
    kind: 'ui',
    maps: ['library-unassigned', 'library-unassigned2'],
    note: '⚠ 지도(GIS) 핀 위 배지 · 지도 범례 · 색 기준(위험이 들어온 뒤 RED_HOLD_MS(8초 · 2026-12-03 전 5초) 빨강 · 10건 이상 주황)은 기획 없음 — 오너 2026-10-20 지시의 시안 값입니다(library-auto-gis-tilt · 승인 전). 그 시안을 이 말의 공용으로 쓰지 마세요. 지도 배지가 이 배지와 같은 집계인지도 정해지지 않았습니다. 「미조치」와 같은 말인지는 「미확인」 항목과 같은 미결입니다. 별칭에 맨 낱말 「미처리」는 넣지 않습니다(낱말 시작 매칭이라 다른 미처리 말이 끌려옴).',
    source: 'plan/features/unassigned-channels.md(106 · 155 · 290) · plan/features/vlm-caption-display.md R12(237 · 528) · plan/target-menu-structure.md:60',
  },

  // ───────────────────────── VLM (AI 검증) ─────────────────────────
  //  공용 트랙: docs/plan/features/vlm-caption-display.md (오너 확정 P1~P32, 재론 금지) ·
  //             docs/design/vlm-alarm-gate.md (설계 · L-*/N-* 한계·무변경 계약) ·
  //             docs/design/vlm-alarm-gate/vlm-alarm-gate-hifi.html (HI-FI 10차 · 화면 공용은 §9)
  //  ⚠ 아래 대부분이 **maps 가 비어 있습니다** — 기획은 확정됐는데 **우리 공용 화면이 아직 없습니다.**
  //    비슷한 화면으로 대체하지 마세요. 화면을 만들면 그때 id 를 채웁니다.
  //
  //  도메인 한 줄 — VLM 은 이벤트 스트림에 붙는 **판정·설명 계층**이다. 이벤트를 만들지도 지우지도 않고
  //    "관제사에게 올릴지(게이트)" 와 "뭐라고 설명할지(캡션)" 만 정한다. 둘은 독립적으로 켜고 끌 수 있다.
  //  그레인 3층 — 이벤트(verdict·caption·reason) / event_type(검증 대상) / 현장(게이트).
  //    이 구분이 흐려지면 "사용자별 게이트" 같은 것이 생긴다(기획이 이미 기각 — T-5).
  //  도메인 밖 — 등급 판정 · 조치 상태 · 알림 발송(R7) · VLM 장애 감지(P13) ·
  //    그리고 **비용·처리량**(P28 이 근거로 쓰는 것 자체를 금지. 근거는 "이용 통제권").
  {
    term: 'VLM',
    aliases: ['비전 언어 모델', 'Vision Language Model', 'AI 검증', 'AI 판정', '캡션 생성'],
    meaning: '영상 이벤트를 보고 설명문(캡션)과 판정을 내는 비전 언어 모델. 제품에서는 이벤트 오탐을 걸러내는 "알람 게이트"와 이벤트 설명 표출 두 가지로 쓰인다.',
    kind: 'process',
    maps: [],
    note: '⚠ 공용 화면 없음. 기획은 확정(P1~P32)이고 인계 차단 조건도 해소됐으나 우리 Library 에 화면이 없습니다.',
    source: 'plan/features/vlm-caption-display.md',
  },
  {
    term: 'verdict',
    aliases: ['판정값', 'vlm_verdict', 'AI 판정값'],
    meaning: 'VLM 이 이벤트에 매기는 판정값 4종 — 1 참 · 2 불확실 · 3/NULL 무응답 · 0 거짓(오탐). 그레인은 이벤트당 1 이며 vlm_verdict 컬럼에 담긴다. 화면에서는 이 값이 그대로 배지 4종으로 표시된다.',
    kind: 'data',
    maps: [],
    note: '⚠ 사람 판정(정탐/오탐 버튼)과 **다른 축**입니다 — 사람 쪽은 2 가 오탐, VLM 쪽은 2 가 불확실이라 숫자가 정반대입니다. 문구에 AI 접두를 붙이는 이유가 이것입니다. ⚠ confidence(확신도)는 **어느 화면에도 노출하지 않습니다**.',
    source: 'design/vlm-alarm-gate/vlm-alarm-gate-hifi.html §0-2',
  },
  {
    term: '알람 게이트',
    aliases: ['VLM 알람 게이트', '게이트', '오탐 차단', 'AI 게이트', 'vlm_gate_config'],
    meaning: 'VLM 이 오탐(verdict 0)으로 판정한 이벤트를 관제사에게 올리지 않고 걸러내는 관문. 기본 켜짐(T-2). 그레인은 현장당 1 이며 master.vlm_gate_config 에 담긴다 — 끄면 그 현장 모든 관제사가 함께 꺼진다.',
    kind: 'process',
    maps: [],
    note: '⚠ 공용 화면 없음. 스위치가 놓일 신규 화면 `AI 검증 설정` 이 아직 우리 쪽에 없습니다. ⚠ **실행 조건은 3개 AND**(P32·T-7): ① 현장 설정 켜짐 ② vlm_verdict 컬럼 존재 ③ menu_info.use_or_not 이 "n" 이 아님. ③ 을 "메뉴 표출 결과"로 바꿔 쓰면 최고관리자에게 현장 축이 적용되지 않아 **사용자별 게이트**가 됩니다(기각된 것). ⚠ 게이트는 **표출만 막고 데이터를 지우지 않습니다** — 이력조회에서 전건 조회 가능(가역성)한 것이 게이트를 신뢰할 수 있게 하는 조건입니다.',
    source: 'plan/features/vlm-caption-display.md · design/vlm-alarm-gate.md',
  },
  {
    term: '사람 판정 우선',
    aliases: ['VG-9', '사람이 판정한 건', '판정 후 통과'],
    meaning: '관제사가 이미 정탐/오탐을 누른 이벤트는 VLM 이 오탐이라 해도 게이트를 통과시킨다는 규칙. 기계 판정보다 사람 판정이 위라는 도메인 불변식이다.',
    kind: 'process',
    maps: [],
    note: '⚠ 이 규칙 때문에 **선별관제에도 `AI 오탐` 배지가 나타납니다** — 게이트가 켜져 있어도 그렇습니다. 그때가 **AI 와 사람이 반대를 가리키는 유일한 화면 상태**라 두 표시가 모순으로 읽히지 않는지 확인이 필요합니다.',
    source: 'design/vlm-alarm-gate.md VG-9',
  },
  {
    term: 'AI 검증 배지',
    aliases: ['AI 검증', '리뷰 요청', '미검증', 'AI 오탐', '판정 배지', 'VLM 배지'],
    meaning: 'VLM 판정 상태를 나타내는 배지. **사전 전체는 4종** — `AI 검증`(참) · `리뷰 요청`(불확실, 사람 확인 필요) · `미검증`(VLM 이 값을 채우지 않음) · `AI 오탐`(거짓). 시각 위계 3단은 앞의 세 종에 걸리고 `AI 오탐` 은 조건부로 덧붙는다.',
    kind: 'ui',
    maps: ['content-badge-default'],
    note: '⚠ `미검증` 은 **컬럼 부재를 알려주지 못합니다** — 컬럼이 없으면 배지 영역 자체가 Collapsed 라 아무것도 뜨지 않습니다. 유효 범위는 "VLM 이 값을 채우지 않은 경우" 뿐입니다. ⚠ 시각 위계는 **행동이 필요한 쪽(리뷰 요청)이 더 눈에 띄어야** 합니다. ⚠ 이벤트 로그에는 표출하지 않습니다(V-15 — 등급 표시 우선). ⚠ 폭 54px 고정은 기획값이지만 **캡션 정렬을 위한 것**이라, 배지가 이름 줄 오른쪽 끝에 붙는 배치(HI-FI C안)에서는 그 근거가 사라집니다 — 우리 공용 Badge 는 내용 폭입니다.',
    source: 'plan/features/vlm-caption-display.md §3-4-1 · design/vlm-alarm-gate/vlm-alarm-gate-hifi.html §0-2',
  },
  {
    term: 'AI 오탐',
    aliases: ['verdict 0', 'AI 거짓', 'AI가 오탐이라 한 건'],
    meaning: 'VLM 이 거짓(오탐)으로 판정한 이벤트. 게이트가 켜져 있으면 걸러지므로 화면에 잘 나타나지 않는다.',
    kind: 'ui',
    maps: ['content-badge-default'],
    note: '⚠ 화면에 나타나는 경로는 **둘뿐**입니다 — ① 게이트가 꺼져 있음 ② 사람이 이미 판정함(VG-9). ⚠ 사람 판정 버튼의 `오탐` 과 **다른 축**이라 AI 접두를 반드시 붙입니다.',
    source: 'design/vlm-alarm-gate/vlm-alarm-gate-hifi.html §0-2-a',
  },
  {
    term: '캡션',
    aliases: ['AI 설명', 'AI 캡션', '이벤트 설명문', 'caption', 'vlm_caption'],
    meaning: 'VLM 이 생성한 이벤트 설명문. 표출은 **1줄 고정**(오너 확정). 문장 패턴에 기대는 가공(어미 자르기 등)을 하지 않는다(P10).',
    kind: 'ui',
    maps: [],
    note: '⚠ 공용 컴포넌트 없음 — 1줄 말줄임 + 그 아래 근거 펼침 구조가 우리 쪽에 없습니다. ⚠ **근거(AI 근거)와 다른 정보**입니다 — 두 값이 완전히 같은 경우는 5% 뿐입니다. 캡션만 보여주고 근거를 접으면 판단 재료가 사라집니다. ⚠ 1줄은 **표시 방식**이지 생성 요청이 아닙니다 — 저장된 문장을 그대로 쓰고 화면이 정한 줄 수만 보여줍니다(작성 측 변경 0).',
    source: 'plan/features/vlm-caption-display.md',
  },
  {
    term: 'AI 근거',
    aliases: ['판정 근거', 'vlm_reason', '근거 펼침'],
    meaning: 'VLM 이 그 판정을 내린 이유. 캡션과 다른 정보이며 이벤트 상세 패널에서만 볼 수 있다.',
    kind: 'ui',
    maps: [],
    note: '⚠ **`리뷰 요청` 인 건만 기본 펼침**이고 나머지는 접힘입니다(P30) — 사용자가 누른 결과가 아니라 화면이 열릴 때의 초기 상태입니다. 기준은 **근거 길이가 아니라 배지 종류**입니다. ⚠ 목록(카드·이벤트 로그·이력조회 표)에는 근거를 넣지 않습니다.',
    source: 'plan/features/vlm-caption-display.md P30 · design/vlm-alarm-gate/vlm-alarm-gate-hifi.html §7-1',
  },
  {
    term: '차단 건수',
    aliases: ['AI가 걸러낸 이벤트', '걸러낸 건수', 't_AI_BLOCKED_COUNT'],
    meaning: '게이트가 걸러낸 이벤트 수를 알리는 줄. 문구 공용은 "AI가 걸러낸 이벤트 {0}건"(키 t_AI_BLOCKED_COUNT). 누르면 이력조회로 이동하며 조건이 자동 전달된다.',
    kind: 'ui',
    maps: ['library-history'],
    note: '이동 대상은 기존 이력조회 화면이지만 **VLM 필터 축과 조건 주입 진입점은 아직 없습니다**(기획 Q-29). ⚠ 상태가 **4가지**입니다 — N>0(링크) · 0건(평문으로 되돌림) · 권한 없음(흐림 + 안내 1줄) · 게이트 미실행(**문구 자체를 띄우지 않음**). 0건과 미실행은 다릅니다. ⚠ 독립 알람 창(R7)에는 이 줄을 얹지 않습니다(P24 — 알림을 줄이려는 목적에 역행).',
    source: 'plan/features/vlm-caption-display.md §3-1-2 · §3-1-3',
  },
  {
    term: 'VLM 대상 설정',
    aliases: ['대상 설정', '검증 대상', 'vlm_target_info'],
    meaning: '어떤 이벤트 유형을 VLM 에 태울지 고르는 설정. 그레인은 event_type 단독, 저장은 테이블 master.vlm_target_info(행 지향). 기본값 전체 ON(P27).',
    kind: 'data',
    maps: [],
    note: '⚠ **행이 없으면 = 미설정 = 기본값 = ON(검증 대상)** 입니다(P26 3차 최종). 우리 테이블은 **사람이 끈 것만** 기억합니다 — 시딩하지 않으며, 빈 테이블이 정상 초기 상태입니다. ⚠ 제품 선례(EventDB.cs 의 FirstOrDefault(...).Value 패턴)는 **폴백이 반대**라 그대로 베끼면 전건 OFF 가 되고, 게이트가 조용히 무력화되는데 증상이 없습니다. ⚠ 목록은 시딩이 아니라 **매번 조회**로 만듭니다(array.xml 후보 × DB 사용 여부). ⚠ 공용 화면 없음 — 기존 화면 3곳은 모두 배제됐고 **신규 화면**으로 확정됐습니다(U-1).',
    source: 'plan/decisions/vlm-target-setting-placement-disposition.md',
  },
  {
    term: 'AI 검증 설정',
    aliases: ['AI 검증 설정 화면', 'VLM 설정 화면', 'AiVerifySetting'],
    meaning: '게이트 스위치와 대상 유형 목록을 함께 두는 신규 설정 화면(P31). 설정 > 시스템 설정 아래에 놓인다.',
    kind: 'screen',
    maps: [],
    note: '⚠ 공용 화면 없음 — **아직 만들지 않았습니다.** 비슷한 설정 화면으로 대체하지 마세요. ⚠ 권한은 **2단**입니다 — 보기(AiVerifySettingShow)가 없으면 다비 항목 자체가 안 보이고, 변경(AiVerifySettingEdit)만 없으면 보이되 못 바꿉니다. ⚠ 목록 규모가 **현장마다 7~49개**로 갈립니다 — 검색·접기 같은 도구는 스크롤이 생길 때만 나타나야 합니다.',
    source: 'plan/decisions/vlm-target-setting-placement-disposition.md P31 · design/vlm-alarm-gate/vlm-alarm-gate-hifi.html §9',
  },
  {
    term: '최근 AI 판정',
    aliases: ['O-1', '최근 판정 시각', 'vlm_updated_at'],
    meaning: '유형별로 VLM 판정이 마지막으로 들어온 시각(MAX(vlm_updated_at)). 대상 설정 화면의 관측 수단이며, 값이 없으면 대시(—)로 적는다.',
    kind: 'ui',
    maps: [],
    note: '⚠ 이 열이 잡아내는 것은 **"체크를 껐는데 시각이 계속 갱신되는" 조합** 입니다 — 작성 측이 설정을 읽지 않고 있다는 뜻입니다. ⚠ 반대로 시각이 멈춘 것은 **증거가 아닙니다** — 그 유형의 이벤트가 안 났을 수도, VLM 이 멈췄을 수도 있고 화면은 둘을 구별하지 못합니다(P13 범위 밖).',
    source: 'plan/features/vlm-caption-display.md §4-3-1',
  },
];

/** 용어 → 공용 id 역색인. MCP 검색·plan_screen 가중에 사용. */
export const PLAN_TERM_ALIASES = {};
for (const t of PLAN_TERMS) {
  const words = [t.term, ...(t.aliases || [])];
  for (const id of t.maps || []) {
    if (!PLAN_TERM_ALIASES[id]) PLAN_TERM_ALIASES[id] = [];
    for (const w of words) if (!PLAN_TERM_ALIASES[id].includes(w)) PLAN_TERM_ALIASES[id].push(w);
  }
}
