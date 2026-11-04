/**
 * 핀텔 디자인 시스템 아이콘 세트 (Figma MCP "디자인 시스템 3" Icon 심볼 추출)
 * 모든 path는 Figma export 원본. 16.67 등 하위 viewBox 아이콘은 20×20 박스 중앙으로 정규화(translate).
 * 사용: <Icon name="search" size={20} color="#B1B1B2" />
 */
import { ICON_PATHS } from '../data/icons.js';
import { T } from '../data/tokens';

// Check ON/OFF — 사각(rounded-square) 체크박스 합성 아이콘(20×20 박스, 2색). Library 화면 표준과 일치.
// ON  = 16px 라운드 사각(radius 4) 브랜드색(T.primary #0066FF) 채움 + 흰색 체크
// OFF = 동일 라운드 사각 외곽선(rgba(112,115,124,0.52), Library checkBorderOff)
const CHECK_ON = (
  <>
    <rect x="2" y="2" width="16" height="16" rx="4" fill={T.primary} />
    <path transform="translate(-2.4 -2.4) scale(1.24)" d="M8.12623 13.1262C8.51675 13.5168 9.14992 13.5168 9.54044 13.1262L14.125 8.54167C14.4472 8.2195 14.4472 7.69717 14.125 7.375C13.8028 7.05283 13.2805 7.05283 12.9583 7.375L9.54044 10.7929C9.14992 11.1834 8.51675 11.1834 8.12623 10.7929L7.04167 9.70833C6.7195 9.38617 6.19717 9.38617 5.875 9.70833C5.55283 10.0305 5.55283 10.5528 5.875 10.875L8.12623 13.1262Z" fill="#ffffff" />
  </>
);
// check_mixed — **부분 선택(Indeterminate)**. Seed 가 부모–자식 관계를 이 상태로 표현합니다
//   ("자식 일부만 선택하면 부모 Checkbox 는 Indeterminate 로 표시됩니다").
//   ⚠ 상자는 check_on 과 **같은 rect** 입니다(x2 y2 16×16 r4) — 크기가 다르면 같은 열에서 부모만 튑니다.
//     달라지는 것은 안쪽 글리프뿐입니다: 체크 → 가로 막대.
//   ⚠ 합성(2색)이라 ICON_PATHS 가 아니라 여기 node 로 둡니다 — check_on/check_off 와 같은 이유이고,
//     WPF 산출물에서도 함께 빠집니다(Geometry 하나로 낼 수 없습니다).
const CHECK_MIXED = (
  <>
    <rect x="2" y="2" width="16" height="16" rx="4" fill={T.primary} />
    <rect x="5.5" y="9" width="9" height="2" rx="1" fill="#fff" />
  </>
);
const CHECK_OFF = (
  <>
    <rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="none" stroke="rgba(112,115,124,0.52)" strokeWidth="1.2" />
  </>
);

// nest_cam_outdoor_in (Figma 753:1685) — 실내 CCTV 카메라. 외곽선(stroke) 글리프이므로 node로 렌더.
// 원본 viewBox 15.516×12.937 → 20×20 박스 중앙 정규화(translate 2.242 3.531). 색은 세트 뉴트럴(#B1B1B2).
const NEST_CAM_OUTDOOR_IN = (
  <path
    transform="translate(2.242 3.531)"
    d="M8.04199 0.5C8.60612 0.500038 9.13769 0.600525 9.63965 0.798828C10.1493 1.00025 10.6195 1.28354 11.0508 1.65137L11.0557 1.65527L14.5977 4.59277L14.6025 4.59766C14.8595 4.80526 14.9879 5.05117 15.0117 5.36133C15.0362 5.67997 14.9511 5.95946 14.7402 6.22266L9.95117 11.9893C9.72478 12.2568 9.46231 12.3954 9.14453 12.4297C8.83543 12.463 8.56336 12.3815 8.30176 12.1602L8.2998 12.1582L4.77832 9.2207V9.21973L4.77246 9.21484C4.44711 8.95203 4.16647 8.65289 3.92969 8.31641C3.868 8.22874 3.80875 8.13976 3.75293 8.04883L3.59473 7.77051L3.53125 7.66699C3.37209 7.44084 3.13599 7.31421 2.91406 7.25977C2.66162 7.19784 2.38101 7.21564 2.13477 7.32227C1.99178 7.38422 1.83737 7.41695 1.66699 7.41699H1C0.723966 7.41699 0.500175 7.19299 0.5 6.91699V2.25C0.5 1.97386 0.723857 1.75 1 1.75H1.66699C1.95681 1.75006 2.20367 1.83722 2.42676 2.01562C2.68013 2.21832 3.03102 2.33861 3.35449 2.36914C3.66331 2.39826 4.09402 2.35625 4.39453 2.0498C4.74572 1.69149 5.14653 1.38668 5.59766 1.13477C6.35617 0.711265 7.16862 0.5 8.04199 0.5Z"
    fill="none"
    stroke="#B1B1B2"
    strokeWidth="1"
    strokeLinejoin="round"
    strokeLinecap="round"
  />
);

// 경로형 아이콘 35종은 **데이터 파일이 단일 출처**입니다(src/data/icons.js) —
//   Node 도구(생성기·검사)가 읽어야 하는데 이 파일은 JSX 라 import 할 수 없습니다.
//   합성(2색) 아이콘 3종만 JSX 노드라 여기 남습니다.
const ICONS = {
  ...ICON_PATHS,
  check_on: { node: CHECK_ON },
  check_off: { node: CHECK_OFF },
  check_mixed: { node: CHECK_MIXED },
  nest_cam_outdoor_in: { node: NEST_CAM_OUTDOOR_IN },
};


export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, size = 20, color, style }) {
  const ic = ICONS[name];
  // 없는 이름은 **오류가 아니라 빈 자리**가 됩니다 — 화면은 멀쩡해 보이고 아이콘만 사라집니다.
  //   `check:icon` 이 리터럴 이름은 잡지만 `name={s.icon}` 같은 **동적 이름은 정적으로 못 봅니다**(26건).
  //   그래서 개발 중에는 콘솔로 알립니다. 배포 번들에서는 이 블록이 통째로 사라집니다.
  if (!ic) {
    if (import.meta.env?.DEV) {
      console.warn(`[Icon] 공용 세트에 없는 이름: "${name}" — 아무것도 그려지지 않습니다. ICON_NAMES 를 확인하세요.`);
    }
    return null;
  }
  if (ic.node) {
    // 합성(2색) 아이콘 — color prop은 무시하고 고정 색으로 렌더
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" style={style} xmlns="http://www.w3.org/2000/svg">
        {ic.node}
      </svg>
    );
  }
  // transform: rotate(중심 10,10 기준) + translate 결합
  const tp = [];
  if (ic.rotate) tp.push(`rotate(${ic.rotate} 10 10)`);
  if (ic.tx || ic.ty) tp.push(`translate(${ic.tx || 0} ${ic.ty || 0})`);
  const t = tp.length ? tp.join(' ') : undefined;
  return (
    <svg width={size} height={size} viewBox={ic.vb || "0 0 20 20"} fill="none" style={style} xmlns="http://www.w3.org/2000/svg">
      <path d={ic.d} transform={t} fill={color || ic.c} fillOpacity={ic.o ?? 1} />
    </svg>
  );
}
