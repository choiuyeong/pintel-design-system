# XAML 드리프트 보고서 — 제품 테마/화면 vs 디자인 시스템 공용

> 자동 생성: `node scripts/report-xaml-drift.mjs`. 근거는 제품 XAML 원본과 `src/data/tokens.js`입니다.
> **이 문서는 교정을 수행하지 않습니다.** 제품 레포 변경은 승인·브랜치 정리 후 별도 작업입니다.

## 요약

- 스캔: 제품 XAML **146개 파일**
- 폐기 Primary 사용: **108건 / 32개 파일**
- 오프팔레트(공통 테마 — 판정 대상): **25종**
- 오프팔레트(제품 화면 포함 전체 — 판정 보류): 175종
- 교체 대상 확정 Primary: `#0066FF`

## ① 폐기 Primary 교체 목록 (알파 보존)

단순 문자열 치환은 금지입니다 — `#AARRGGBB` 형태가 섞여 있어 알파를 살려야 선택 배경의 투명도가 유지됩니다.

| 현재 값 | 교체 값 | 건수 |
|---|---|---|
| `#1751D9` | `#0066FF` | 40 |
| `#381751D9` | `#380066FF` | 38 |
| `#FF1751D9` | `#FF0066FF` | 10 |
| `#FF3471FF` | `#FF0066FF` | 6 |
| `#3471FF` | `#0066FF` | 4 |
| `#2E1751D9` | `#2E0066FF` | 3 |
| `#141751D9` | `#140066FF` | 1 |
| `#1A1751D9` | `#1A0066FF` | 1 |
| `#1A3471FF` | `#1A0066FF` | 1 |
| `#333471FF` | `#330066FF` | 1 |
| `#121751D9` | `#120066FF` | 1 |
| `#471751D9` | `#470066FF` | 1 |
| `#241751D9` | `#240066FF` | 1 |

### 파일별 위치

**Lib/Page/Live/MultiMonitor/AddMonitorWindowDialog.xaml** (10건) — L32, L40, L43, L49, L51, L79, L118, L140, L169, L169

**Lib/Page/Live/VideoEventsManagement.xaml** (8건) — L116, L120, L200, L255, L257, L257, L338, L340

**Lib/Page/Report/Reports/InOut.xaml** (6건) — L46, L53, L146, L147, L186, L190

**Lib/Page/Report/Reports/TrafficCount.xaml** (6건) — L46, L53, L146, L147, L186, L190

**Lib/Page/Report/Reports/TrafficPedestrian.xaml** (6건) — L46, L53, L146, L147, L186, L190

**PREVAX/PageSetting.xaml** (5건) — L29, L31, L52, L72, L84

**Lib/Page/Report/Reports/EventReport.xaml** (4건) — L47, L54, L145, L149

**Lib/Page/Report/Reports/TrafficOccupancy.xaml** (4건) — L46, L53, L144, L148

**Lib/Page/Report/Reports/TrafficQueue.xaml** (4건) — L46, L53, L144, L148

**Lib/Page/Report/Reports/TrafficSpeed.xaml** (4건) — L46, L53, L145, L149

**Lib/Page/Setting/manage_equipment/VMSDisplayConfig.xaml** (4건) — L135, L136, L187, L189

**Lib/Page/Systems/UserAccessLog.xaml** (4건) — L57, L61, L176, L178

**Lib/PREVAXCommon/Themes/PintelDsButtonsDx.xaml** (4건) — L60, L62, L101, L103

**Lib/Page/Live/LiveAreaInfoManagement.xaml** (3건) — L83, L87, L96

**Lib/Page/Live/MultiMonitor/DragnetGroupPicker.xaml** (3건) — L27, L37, L40

**Lib/Page/Setting/manage_equipment/CameraDataCopyForm.xaml** (3건) — L39, L46, L64

**Lib/Page/Setting/manage_users/PermissionSettings.xaml** (3건) — L36, L37, L112

**Lib/Page/Setting/area_info/LinkAnalyzer.xaml** (2건) — L53, L57

**Lib/Page/Setting/area_info/LinkCamera.xaml** (2건) — L53, L57

**Lib/Page/Setting/area_info/LinkExtEquipment.xaml** (2건) — L53, L57

**Lib/Page/Setting/manage_equipment/ColumnSettingForm.xaml** (2건) — L68, L72

**Lib/Page/Setting/manage_equipment/ExternalEquipDataForm.xaml** (2건) — L79, L80

**Lib/Page/Setting/manage_equipment/ManagerWin.xaml** (2건) — L117, L121

**Lib/Page/Systems/SystemChangelog.xaml** (2건) — L192, L194

**Lib/PREVAXCommon/Themes/PintelDsButtons.xaml** (2건) — L68, L70

**Lib/PREVAXCommon/Themes/PintelDsForm.xaml** (2건) — L268, L272

**Lib/PREVAXCommon/Themes/PintelDsGrid.xaml** (2건) — L66, L70

**Lib/PREVAXCommon/Themes/PintelDsTokens.xaml** (2건) — L19, L20

**PREVAX/PageSystems.xaml** (2건) — L29, L31

**Lib/Page/Live/AreaPanel.xaml** (1건) — L85

**Lib/Page/Live/VideoScreen.xaml** (1건) — L203

**Lib/Page/Monitoring/EventLog.xaml** (1건) — L99

## ② 오프팔레트 판정 — 공통 테마 범위

제품 화면 리터럴까지 합치면 175종이지만, 판정은 공통 테마 25종으로 한정합니다.
나머지는 ①(폐기 Primary 교정) 작업에서 같은 파일을 열 때 함께 정리하는 편이 효율적입니다.

`웹` 열은 이 디자인 시스템 소스에서 같은 hex 가 쓰인 횟수입니다.
웹과 제품이 같은 색을 쓰고 있다면 제품이 틀린 게 아니라 **토큰이 없는 것**입니다.

| 색 | 제품 | 웹 | 최근접 DS 토큰 | 거리 | 권고 |
|---|---|---|---|---|---|
| `#212227` | 13 | 2 | `SEM.background.elevatedNormal` (#212225) | 2 | 제품 → `SEM.background.elevatedNormal` 값으로 교정(거리 2, 육안 구분 어려움) |
| `#C4C4CC` | 8 | 146 | `SEM.label.neutral` (#C2C4C8) | 4 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#8A8A92` | 8 | 410 | `N.neutral60` (#999999) | 22 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#2E2E35` | 7 | 224 | `SEM.line.solidAlternative` (#2E2F33) | 2 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#E8E8EC` | 6 | 174 | `N.neutral90` (#E6E6E6) | 7 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#16161A` | 6 | 163 | `SEM.inverse.label` (#171719) | 2 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#2A2A30` | 5 | 467 | `SEM.line.solidAlternative` (#2E2F33) | 7 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#1A1A1F` | 5 | 111 | `SEM.background.normalNormal` (#1B1C1E) | 2 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#D4D4D8` | 4 | 304 | `N.neutral80` (#CCCCCC) | 16 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#141417` | 4 | 168 | `SEM.background.elevatedAlternative` (#141415) | 2 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#232329` | 4 | 226 | `N.neutral15` (#262626) | 5 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#3A3A42` | 3 | 152 | `SEM.line.solidNormal` (#37383C) | 7 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#626262` | 3 | 0 | `N.neutral40` (#666666) | 7 | 제품 → `N.neutral40` 값으로 교정(거리 7, 육안 구분 어려움) |
| `#282A31` | 3 | 0 | `SEM.line.solidAlternative` (#2E2F33) | 8 | 제품 → `SEM.line.solidAlternative` 값으로 교정(거리 8, 육안 구분 어려움) |
| `#9A9AA2` | 2 | 275 | `SEM.label.disable` (#989BA2) | 2 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#6F6F77` | 2 | 148 | `SEM.line.normalNormal` (#70737C) | 6 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#17171B` | 1 | 5 | `SEM.inverse.label` (#171719) | 2 | 제품 → `SEM.inverse.label` 값으로 교정(거리 2, 육안 구분 어려움) |
| `#242429` | 1 | 4 | `N.neutral15` (#262626) | 4 | 제품 → `N.neutral15` 값으로 교정(거리 4, 육안 구분 어려움) |
| `#7F7F87` | 1 | 95 | `N.neutral50` (#808080) | 7 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#E4E4E8` | 1 | 56 | `N.neutral90` (#E6E6E6) | 3 | **DS 흡수** — 웹·제품이 이미 같은 색을 쓴다(토큰만 없음) |
| `#202126` | 1 | 0 | `SEM.background.elevatedNormal` (#212225) | 2 | 제품 → `SEM.background.elevatedNormal` 값으로 교정(거리 2, 육안 구분 어려움) |
| `#B1B1B2` | 1 | 28 | `N.neutral70` (#B3B3B3) | 3 | 제품 → `N.neutral70` 값으로 교정(거리 3, 육안 구분 어려움) |
| `#4A4A52` | 1 | 14 | `N.neutral30` (#4D4D4D) | 7 | 제품 → `N.neutral30` 값으로 교정(거리 7, 육안 구분 어려움) |
| `#5A5A62` | 1 | 24 | `SEM.interaction.inactive` (#5A5C63) | 2 | 제품 → `SEM.interaction.inactive` 값으로 교정(거리 2, 육안 구분 어려움) |
| `#00A9FF` | 1 | 33 | `ACCENT.accentCyan` (#1FC8E6) | 50 | DS 흡수 검토 — 웹에도 있으나 사용량 적음 |

## ③ 선행 조건 (교정 착수 전)

1. `prevax_gui` 작업 브랜치 정리 — 미커밋 변경이 섞이면 되돌리기 어렵습니다.
2. 교정은 전용 브랜치에서 한 번에. 부분 교정은 "고쳤다"는 기록만 남고 폐기값이 살아남습니다.
3. **WPF 빌드·시각 확인은 사람이 해야 합니다.** 이 레포의 자동 검증(CDP)은 웹만 측정합니다.

## ④ 재현 방법

```bash
npm run check:xaml                      # 공통 테마 범위
node scripts/check-xaml.mjs --scope product   # 제품 전체
node scripts/report-xaml-drift.mjs      # 이 문서 재생성
```

