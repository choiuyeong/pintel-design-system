/**
 * Pintel DS 공용 컴포넌트 — Loading (id: loading-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, TYPE, SP, MO, SEM, ACCENT, N } from '../data/tokens';
// 전역 keyframes 필요(index.css): pds-spin, pds-bar

// status 축 — 앞 4개는 상태(뜻이 있는 색), 'media' 는 **뜻 없는 전경 강조**입니다.
//  media 를 따로 둔 이유: 재생 진행처럼 "상태"가 아닌 것에 positive/cautionary 를 쓰면
//  바가 진행률이 아니라 상태로 읽힙니다(초록=정상, 주황=주의). 전경 강조 팔레트에서 뽑아
//  뜻을 실어 나르지 않는 색으로 씁니다.
//  media 는 ACCENT.accentCyan 입니다. 두 가지가 이 값을 정했습니다:
//    ① 대비 — 채움과 트랙(track='strong')의 경계가 "얼마나 갔는지"를 읽는 자리입니다.
//       이전 값(ACCENT.accentRedOrange)은 그 경계 대비가 2.55 로 그래픽 기준 3:1 에 미달했고,
//       accentCyan 은 3.33 으로 넘깁니다(트랙을 어둡게 해서 올리는 방법은 트랙이 배경에 묻혀 1.54 가 됩니다).
//    ② 뜻 — 주황 계열은 T.cautionary(주의)와 가까워, 관제 화면에서 진행 바가 위험 신호처럼 읽혔습니다.
//       차가운 계열은 이벤트 위험도(경고 배지·BBox 의 살몬/핑크)와 확실히 갈립니다.
//  ⚠ T.info 를 쓰지 마세요 — 그건 상태 라벨("발생영상")의 색입니다. 같은 색을 두 뜻에 쓰면
//    "한 색 = 한 뜻"이 깨집니다. media 는 뜻 없는 전경 강조라 그 충돌이 없습니다.
//  (여기 hex 를 적지 마세요 — 이 주석은 생성물 components-code.js 로 그대로 나가고,
//   그 파일이 lint 의 색 하드코딩 규칙에 걸립니다. 토큰 이름으로만 씁니다.)
const ARC  = { default: T.primaryStrong, neutral: N.neutral99, cautionary: T.cautionary, negative: T.error, positive: T.positive, media: ACCENT.accentCyan };
const FILL = { default: T.primary,       neutral: N.neutral99, cautionary: T.cautionary, negative: T.error, positive: T.positive, media: ACCENT.accentCyan };

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// 원형 스피너 — 트랙 #2e2e2e + 활성 호(status 색)
export function Spinner({ size = 40, status = 'default', thickness = 4 }) {
  return (
    <div role='status' aria-label='로딩 중' style={{
      width: size, height: size, borderRadius: '50%', boxSizing: 'border-box',
      border: `${thickness}px solid #2e2e2e`, borderTopColor: ARC[status],
      animation: 'pds-spin 0.8s linear infinite',
    }} />
  );
}

// 두께 축 — shadcn 스케일. sm 4 는 기존 로딩 바, md 8 은 shadcn Progress(h-2)와 같은 값으로
//   재생 진행처럼 **위치를 읽어야 하는** 자리에 씁니다(4px 에서는 채움 끝을 눈으로 짚기 어렵습니다).
// xs(3) 는 **미디어 스크러버**용입니다 — 재생 위치는 트랙 두께가 아니라 채움의 끝이 말합니다.
//   md(8) 는 shadcn Progress 규격(작업 진행률)이고, 스크러버로 쓰면 바가 두꺼워 UI 가 무거워집니다.
export const LINEAR_SIZE = { xs: 3, sm: 4, md: 8 };

// 선형 바 — indeterminate(value 생략) / determinate(value 0~100)
//  size  — 'xs'(3px, 미디어 스크러버) | 'sm'(기본 4px) | 'md'(8px, shadcn Progress 규격)
//  track — 트랙(채워지지 않은 구간) 색
//    'default' 어두운 중립(#1e1e1e). 기존 로딩 바 그대로.
//    'neutral' SEM.line.solidNormal — 팝업·패널(어두운 표면) 위에서 **트랙이 보여야 할 때.**
//              default 는 패널 배경과 거의 같은 밝기라 트랙이 사라져 진행 구간의 끝이 안 읽힙니다.
//    'strong'  SEM.interaction.inactive — 미디어 스크러버처럼 **트랙 전체 길이가 한눈에 보여야 할 때.**
//              neutral 보다 한 단 밝아 "남은 구간"이 배경에 묻히지 않습니다(macOS 플레이어 대비 관계).
//    'tint'    채움색 20%(shadcn 의 bg-primary/20). 색을 한 가족으로 묶고 싶을 때.
//              ⚠ 채움까지 같은 색 계열이 되어 바 전체가 그 색 덩어리로 읽힙니다 — 상태색(positive 등)에
//                쓰면 "진행률"이 아니라 "상태"로 읽히므로, 넓은 바에는 'neutral' 을 먼저 검토하세요.
//  ⚠ 채움에는 자체 반경을 주지 않습니다 — 트랙이 overflow:hidden 으로 양 끝을 깎으므로(shadcn 과 동일)
//    채움의 **오른쪽 끝이 직각으로 남아 현재 위치를 정확히 가리킵니다.** 반경을 주면 끝이 둥글어져
//    위치가 1~2px 흐려집니다.
export function LinearLoading({ value, status = 'default', size = 'sm', track = 'default' }) {
  const h = LINEAR_SIZE[size] || LINEAR_SIZE.sm;
  const trackBg = track === 'neutral' ? SEM.line.solidNormal
    : track === 'strong' ? SEM.interaction.inactive
      : track === 'tint' ? hexA(FILL[status], 0.2)
        : '#1e1e1e';
  return (
    <div style={{
      position: 'relative', width: '100%', height: h, borderRadius: 9999, overflow: 'hidden',
      background: trackBg,
    }}>
      {value == null
        // indeterminate — 트랙 가운데를 미끄러지는 알약. 양 끝이 아무 값도 가리키지 않으므로 둥글게 둡니다.
        ? <div style={{ position: 'absolute', top: 0, bottom: 0, borderRadius: 9999, background: FILL[status], animation: 'pds-bar 1.2s ease-in-out infinite' }} />
        // determinate — 오른쪽 끝이 **현재 값**이라 각을 세웁니다. 왼쪽 끝은 트랙의 overflow:hidden 이 깎습니다.
        : <div style={{ height: '100%', width: `${value}%`, background: FILL[status], transition: `width ${MO.base} ${MO.standard}` }} />}
    </div>
  );
}

// 영역(region) 로딩 예시
function CctvPanel({ isLoading, children }) {
  if (!isLoading) return children;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP[16], padding: SP[24] }}>
      <Spinner size={40} />
      <span style={{ ...TYPE.body2, color: '#888' }}>영상 분석 중…</span>
    </div>
  );
}
