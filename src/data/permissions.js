/**
 * 권한 카탈로그 — **정의의 단일 출처**입니다.
 *
 * 왜 데이터로 두나: 화면 두 개(`PermissionSettings.jsx` 의 권한 설정 · 신규 게이트 화면)와
 *   XAML 생성기(`generateXaml`)가 같은 목록을 읽어야 합니다. 화면 안에 배열을 두면
 *   한쪽만 고쳐지고 그 차이가 눈에 안 보입니다(`event-severity.js`·`icons.js` 와 같은 이유).
 *
 * ⚠ **지어낸 값이 아닙니다.** 코드·라벨은 제품 원본에서 그대로 읽었습니다:
 *   · enum 값   `PINTEL/Lib/PREVAXCommon/PREVAXEnum.cs` 의 `Permission`
 *   · 한국어 라벨 `PINTEL/config/array.xml` 의 `common:t_permissions`(코드 0 제외 43항목)
 *   · 표시 순서  permission-additions-5features-architecture.md §8 「SortNumber 목표 상태 전체표」
 *   · 부모 귀속  같은 문서 §1-2 의 4단 if/elseif 체인을 그대로 계산한 결과입니다
 *                (① 0x0F00~0x0FFF 는 끝자리와 무관하게 전부 SharedFunction 평면 자식
 *                 ② 0x0A00 초과 + 끝자리 '0' 은 부모가 **고정 상수** SettingPageShow
 *                 ③ 하드코드 특례 2건 + 설계가 신설을 요구한 1건
 *                 ④ 그 외는 러닝 상태 parentPerm 상속)
 *
 * ⚠ **이전 목록(23행)은 실제 enum 과 어긋나 있었습니다** — 0x0A70 을 「실시간 영상」,
 *   0x0A80 을 「지역 정보 설정」으로 적고 있었는데 실제로는 「권한설정 화면 보기」·
 *   「카메라 그룹 관리 화면 보기」입니다. 사이트가 틀린 권한 트리를 보이고 있었습니다.
 *
 * 필드
 *   sort     — 표시 순서(§8 목표표의 SortNumber). 조회 순서와는 별개입니다.
 *   id/code  — 같은 값의 16진/10진. array.xml 은 10진, enum·코드는 16진을 씁니다.
 *   enumName — `Permission` 열거자 이름. 설계 문서와 대조할 때 쓰는 키입니다.
 *   depth    — 0 최상위 · 1 화면 · 2 액션. parent 로부터 계산된 값입니다.
 *   isNew    — 설계는 확정됐으나 **아직 제품에 없는** 게이트(array.xml·DB 시드 미적용).
 *   hidden   — 최고관리자 전용이라 UI 에 존재를 노출하지 않는 항목.
 *
 * ⚠ **등급 3열(user·mgr·admin)은 화면 예시용 기본값입니다** — 실제 값은 DB
 *   `master.grade_menu_info` 에 있고 현장마다 다릅니다. 「조회는 넓게 · 편집과 삭제는 좁게」
 *   라는 규칙으로 채웠고, 이 값을 제품 기본값으로 인용하지 마세요.
 */

/** 아직 제품에 없는 게이트는 6종이고 **라벨의 확정 상태가 둘로 갈립니다.**
 *  · permission-additions 트랙 4종 = **미확정**. 설계가 기능명만 주고 array.xml 문구는
 *    「데이터 작업」으로 남겨 뒀습니다(§1-5). 여기 적힌 것은 그 기능명이며 제품 라벨이 아닙니다.
 *  · VLM 트랙 2종 = **오너 확정**(2026-08-28, 권한 2단). 라벨·code 4쌍이 설계 §15-5-3 (P) 에 있습니다.
 *  어느 쪽이든 확정되면 이 파일이 아니라 array.xml 이 공용이 됩니다. */
export const PERM_ROWS = [
  { sort:  0, id: 0x0F00, code: 3840, enumName: 'SharedFunction', label: '공통 기능', depth: 0, parent: 0x0F00, user: true , mgr: true , admin: true  },
  { sort:  1, id: 0x0F10, code: 3856, enumName: 'AllExcute', label: '일괄처리', depth: 1, parent: 0x0F00, user: true , mgr: true , admin: true  },
  { sort:  2, id: 0x0F20, code: 3872, enumName: 'EventManagement', label: '이벤트 관리', depth: 1, parent: 0x0F00, user: true , mgr: true , admin: true  },
  { sort:  3, id: 0x0F30, code: 3888, enumName: 'DragnetShow', label: '주변 카메라 보기(투망관제)', depth: 1, parent: 0x0F00, user: true , mgr: true , admin: true  },
  { sort:  4, id: 0x0100, code:  256, enumName: 'MonitoringShow', label: '선별관제', depth: 0, parent: 0x0100, user: true , mgr: true , admin: true  },
  { sort:  5, id: 0x0101, code:  257, enumName: 'OperatorHandoverUse', label: '부재 중 이벤트 전달', depth: 1, parent: 0x0100, user: true , mgr: true , admin: true , isNew: true },
  { sort:  6, id: 0x0200, code:  512, enumName: 'LivePageShow', label: '실시간영상', depth: 0, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort:  7, id: 0x0210, code:  528, enumName: 'AreaInfoSettingShow', label: '지역정보관리 화면 보기', depth: 1, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort:  8, id: 0x0211, code:  529, enumName: 'AreaInfoSettingEdit', label: '지역정보관리 설정 변경', depth: 2, parent: 0x0210, user: false, mgr: true , admin: true  },
  { sort:  9, id: 0x0201, code:  513, enumName: 'RuleSettingPageShow', label: '영상분석설정', depth: 1, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort: 10, id: 0x0202, code:  514, enumName: 'LiveCamInterlockSetting', label: '카메라 연동 분석 설정', depth: 1, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort: 11, id: 0x0203, code:  515, enumName: 'LiveCamActiveStatusEdit', label: '점검중 ↔ 사용중 전환', depth: 1, parent: 0x0200, user: false, mgr: true , admin: true  },
  { sort: 12, id: 0x0205, code:  517, enumName: 'MultiMonitorUse', label: '다중 모니터 사용', depth: 1, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort: 13, id: 0x0204, code:  516, enumName: 'UnassignedLiveShow', label: '미배치 채널 실시간 확인', depth: 1, parent: 0x0200, user: true , mgr: true , admin: true  },
  { sort: 14, id: 0x0207, code:  519, enumName: 'UnassignedChannelManageEdit', label: '미배치채널 관리', depth: 2, parent: 0x0204, user: false, mgr: true , admin: true , isNew: true },
  { sort: 15, id: 0x0300, code:  768, enumName: 'EventPageShow', label: '이벤트조회', depth: 0, parent: 0x0300, user: true , mgr: true , admin: true  },
  { sort: 16, id: 0x0302, code:  770, enumName: 'EventExport', label: '이벤트조회 내보내기', depth: 1, parent: 0x0300, user: false, mgr: true , admin: true  },
  { sort: 17, id: 0x0400, code: 1024, enumName: 'ReportPageShow', label: '통계보고서', depth: 0, parent: 0x0400, user: true , mgr: true , admin: true  },
  { sort: 18, id: 0x0401, code: 1025, enumName: 'ReportPrint', label: '통계보고서 인쇄', depth: 1, parent: 0x0400, user: false, mgr: true , admin: true  },
  { sort: 19, id: 0x0500, code: 1280, enumName: 'SystemsPageShow', label: '이력조회', depth: 0, parent: 0x0500, user: true , mgr: true , admin: true  },
  { sort: 20, id: 0x0510, code: 1296, enumName: 'ChangelogShow', label: '시스템 변경 이력 화면 보기', depth: 1, parent: 0x0500, user: true , mgr: true , admin: true  },
  { sort: 21, id: 0x0520, code: 1312, enumName: 'UserAccessLogShow', label: '사용자 접속 이력 화면 보기', depth: 1, parent: 0x0500, user: true , mgr: true , admin: true  },
  { sort: 22, id: 0x0A00, code: 2560, enumName: 'SettingPageShow', label: '설정', depth: 0, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 23, id: 0x0A10, code: 2576, enumName: 'EquipmentManageShow', label: '장비관리 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 24, id: 0x0A11, code: 2577, enumName: 'EquipmentManageEdit', label: '장비관리 설정 변경', depth: 2, parent: 0x0A10, user: false, mgr: false, admin: true  },
  { sort: 25, id: 0x0A14, code: 2580, enumName: 'EquipmentManageDelete', label: '장비관리 삭제', depth: 2, parent: 0x0A10, user: false, mgr: false, admin: true  },
  { sort: 26, id: 0x0A12, code: 2578, enumName: 'EqExcelImportExport', label: '엑셀 내보내기/불러오기', depth: 2, parent: 0x0A10, user: false, mgr: false, admin: true  },
  { sort: 27, id: 0x0A13, code: 2579, enumName: 'EqAnalyzerRevert', label: '분석기 되돌리기', depth: 2, parent: 0x0A10, user: false, mgr: false, admin: true  },
  { sort: 28, id: 0x0A20, code: 2592, enumName: 'EventListShow', label: '이벤트 목록 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true , hidden: true },
  { sort: 29, id: 0x0A21, code: 2593, enumName: 'EventListEdit', label: '이벤트 목록 변경', depth: 2, parent: 0x0A20, user: false, mgr: false, admin: true , hidden: true },
  { sort: 30, id: 0x0A30, code: 2608, enumName: 'EventSettingShow', label: '이벤트 정의 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 31, id: 0x0A31, code: 2609, enumName: 'EventSettingEdit', label: '이벤트 정의 설정 변경', depth: 2, parent: 0x0A30, user: false, mgr: false, admin: true  },
  { sort: 32, id: 0x0A32, code: 2610, enumName: 'EventSettingDelete', label: '이벤트 정의 삭제', depth: 2, parent: 0x0A30, user: false, mgr: false, admin: true  },
  { sort: 33, id: 0x0A33, code: 2611, enumName: 'EventDisplaySettingEdit', label: '이벤트 표시 설정(자가편집)', depth: 2, parent: 0x0A30, user: false, mgr: false, admin: true , isNew: true },
  { sort: 34, id: 0x0A40, code: 2624, enumName: 'ScheduleSettingShow', label: '스케줄 정의 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 35, id: 0x0A41, code: 2625, enumName: 'ScheduleSettingEdit', label: '스케줄 정의 설정 변경', depth: 2, parent: 0x0A40, user: false, mgr: false, admin: true  },
  { sort: 36, id: 0x0A42, code: 2626, enumName: 'ScheduleSettingDelete', label: '스케줄 정의 삭제', depth: 2, parent: 0x0A40, user: false, mgr: false, admin: true  },
  { sort: 37, id: 0x0A50, code: 2640, enumName: 'AccountSettingShow', label: '계정관리 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 38, id: 0x0A51, code: 2641, enumName: 'AccoutGroupSettingEdit', label: '카메라 배정 정보 변경', depth: 2, parent: 0x0A50, user: false, mgr: false, admin: true  },
  { sort: 39, id: 0x0A53, code: 2643, enumName: 'AccountInfoSettingEdit', label: '계정 등록/수정', depth: 2, parent: 0x0A50, user: false, mgr: false, admin: true  },
  { sort: 40, id: 0x0A54, code: 2644, enumName: 'AccountInfoSettingDelete', label: '계정 삭제', depth: 2, parent: 0x0A50, user: false, mgr: false, admin: true  },
  { sort: 41, id: 0x0A55, code: 2645, enumName: 'AccountEventDisplayEdit', label: '이벤트 표시 설정(대리편집)', depth: 2, parent: 0x0A50, user: false, mgr: false, admin: true , isNew: true },
  { sort: 42, id: 0x0A60, code: 2656, enumName: 'DataRetentionPeriodShow', label: '데이터 보관기간 설정', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 43, id: 0x0A70, code: 2672, enumName: 'PermissionSettingShow', label: '권한설정 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 44, id: 0x0A71, code: 2673, enumName: 'AccountPermissionSettingEdit', label: '계정권한 설정 변경', depth: 2, parent: 0x0A70, user: false, mgr: false, admin: true  },
  { sort: 45, id: 0x0A80, code: 2688, enumName: 'CameraGroupManageShow', label: '카메라 그룹 관리 화면 보기', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true  },
  { sort: 46, id: 0x0A81, code: 2689, enumName: 'CameraGroupManageEdit', label: '카메라 그룹 관리 편집', depth: 2, parent: 0x0A80, user: false, mgr: false, admin: true  },
  // ── VLM 알람 게이트 트랙(vlm-alarm-gate 설계 13판 §15-5-3 (P) 「권한 공용」) ──
  //   ⚠ 이 둘은 permission-additions 트랙이 아니라 **다른 트랙**이 확정한 것입니다.
  //     13판에서 「권한 1단 → 2단」으로 갈렸고(0x0A90 하나 → Show·Edit 두 벌),
  //     12판까지의 값(2704 단일)을 인용하면 code 가 하나 어긋납니다.
  //   부모가 실시간영상이 아니라 **설정**인 것은 의도입니다 — 스위치는 설정>환경설정 화면에 있지만
  //     권한 체계상 「설정 변경」 축입니다.
  { sort: 47, id: 0x0A90, code: 2704, enumName: 'AiVerifySettingShow', label: 'AI 검증 설정', depth: 1, parent: 0x0A00, user: false, mgr: true , admin: true , isNew: true },
  { sort: 48, id: 0x0A91, code: 2705, enumName: 'AiVerifySettingEdit', label: 'AI 검증 설정 변경', depth: 2, parent: 0x0A90, user: false, mgr: false, admin: true , isNew: true },
];

/** depth 의 다른 이름 — 행 배경을 고르는 자리가 이 이름을 씁니다.
 *  두 축을 따로 저장하지 않는 이유: 손으로 적으면 depth 와 kind 가 어긋난 행이 생깁니다. */
export const PERM_KIND = ['main', 'menu', 'item'];
export const permKind = (row) => PERM_KIND[row.depth] || 'item';

/** 화면에 그리는 행 — 최고관리자 전용 항목은 존재를 노출하지 않습니다. */
export const PERM_ROWS_VISIBLE = PERM_ROWS.filter((r) => !r.hidden);

/** 설계는 끝났으나 제품에 아직 없는 게이트. 신규 화면이 이 목록으로 표식을 답니다. */
export const PERM_ROWS_NEW = PERM_ROWS.filter((r) => r.isNew);

/** **현행** 제품에 실제로 있는 행. 기존 권한 설정 화면은 이것을 그립니다.
 *  ⚠ 신규 게이트를 섞지 마세요 — 그러면 「지금 제품이 이렇다」와 「이렇게 될 것이다」가
 *    한 화면에서 구별되지 않고, 없는 권한을 있는 것처럼 보이게 됩니다. */
export const PERM_ROWS_CURRENT = PERM_ROWS_VISIBLE.filter((r) => !r.isNew);

/** 등급 3열의 표시 이름 — 제품 실값입니다(accountsetting:t_user·t_manager·t_admin).
 *  ⚠ 「상위관리자」는 낡은 표기이고, 최고관리자(Super_Admin)는 화면에 드러내지 않습니다. */
export const PERM_GRADES = [
  { key: 'user', label: '사용자' },
  { key: 'mgr', label: '운영자' },
  { key: 'admin', label: '관리자' },
];
