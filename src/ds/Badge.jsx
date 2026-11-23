/**
 * Pintel DS 공용 컴포넌트 — Badge (id: content-badge-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 범용 배지입니다. **이벤트 위험 단계 배지는 EventBadge** 로 따로 있습니다 —
 *   색을 정하는 축이 severity 하나뿐이어야 해서 분리했습니다.
 *   여기(Badge)는 variant, 저기(EventBadge)는 severity. 한 컴포넌트에 둘 다 두지 않습니다.
 *
 * 형식은 shadcn/ui Badge 를 따릅니다(색·타이포는 우리 토큰):
 *   inline-flex · w-fit · shrink-0 · items/justify-center · gap-1 · overflow-hidden
 *   rounded-full · border 1px · px-2 · py-0.5 · text-xs · font-medium · nowrap
 *   [&>svg] 12px · pointer-events:none
 *   focus-visible ring 3px · aria-invalid  ← Base UI 변형에서 가져왔습니다
 *
 * ⚠ 상자 규격(BADGE_BOX·BADGE_SIZE)은 **이 파일이 단일 출처**이고 EventBadge 가 import 해 씁니다.
 *   두 배지가 각자 수치를 들고 있으면 반드시 어긋납니다.
 */
import { SP, TYPE, W, T, SEM, N, MO, R , STATE} from '../data/tokens';
import { badgeToneBg, badgeToneFg } from '../data/badge';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// gap·모서리는 단계와 무관하게 고정입니다 — shadcn 이 그렇게 합니다.
// 좌우 패딩(px)은 **단계별**입니다(BADGE_SIZE.px). shadcn 은 사이즈 축이 하나뿐이라 px-2 고정이 성립했지만,
//   우리가 키가 큰 lg 를 만든 순간 그 규칙이 깨졌습니다 — 모서리가 pill(radius = 높이/2)이라
//   높이 34 짜리 배지의 양끝은 **17px 깊이의 반원**입니다. 거기에 좌우 8px 만 주면
//   글자가 곡면 안으로 파고들어 "위아래는 헐렁하고 좌우는 꽉 낀" 모양이 됩니다(실제로 그렇게 보였습니다).
//   BADGE_BOX.px 는 단계 정보가 없는 호출부를 위한 기본값으로 남깁니다.
export const BADGE_BOX = {
  px: SP[8],                      // px-2 (기본값 — 단계별 값은 BADGE_SIZE[size].px)
  gap: SP[4],                     // gap-1
  radius: R.full,                 // rounded-full (shape='pill' — 기본) — R 토큰
  icon: 12,                       // [&>svg]:size-3
};

// 모서리 축(shape) — pill(기본) | rounded(사각 라운드)
//   ⚠ 전역으로 바꾸지 말고 이 축으로 고르세요. BADGE_BOX.radius 를 직접 고치면 46개 화면의
//     **모든 배지**가 함께 바뀝니다(Badge·EventBadge 가 같은 상자 규격을 공유합니다).
//
// rounded 의 값은 **크기마다 다릅니다**(BADGE_SIZE[size].radius) — 당근 Seed Design 의 Badge 모델입니다.
//   Seed: Size=Medium → $radius.r1(4px) · Size=Large → $radius.r1_5(6px).
//   즉 Seed 는 shape 토글이 없고 **radius 가 크기에 종속**됩니다(작은 배지는 덜, 큰 배지는 더 둥글게).
//   우리는 4단(xs·sm·default·lg)이라 Seed 2단에 맞춰 매핑했습니다: xs·sm·default = 4 · lg = 6(xs 는 2026-11-04 추가).
//   ⚠ 처음에 8(카드·팝업 radius)로 두었는데 Seed 기준보다 과하게 둥글어 배지가 물러 보였습니다.
//     컨테이너 radius 를 그대로 따라가면 안 됩니다 — 배지는 상자보다 작아서 같은 값이 더 둥글게 읽힙니다.
export const BADGE_SHAPE = { pill: R.full };   // rounded 는 크기별 값이라 여기 두지 않습니다

// 크기 단계 — shadcn Badge 에는 사이즈 축이 없습니다(한 벌뿐).
//   'default' 는 shadcn 기본값과 정확히 일치합니다(12px + py-0.5 + 테두리 = 18px).
//   sm·lg 는 관제 화면의 밀도 요구 때문에 우리가 넓힌 확장입니다.
//     sm 은 shadcn 방식대로 세로 패딩만 줄이고, lg 는 글자까지 키웁니다(아래 이탈 근거 참고).
//   높이 = 줄 상자(TYPE 의 lineHeight) + 세로 패딩×2 + 테두리 2:
//     xs 14+0+2 = 16 · sm 14+4+2 = 20 · default 16+4+2 = 22(shadcn 과 동일) · lg 20+8+2 = 30
// ⚠ spec 의 높이는 **실측값**이어야 합니다. 세 값이 17/18/30 으로 적혀 있던 시기가 있었고
//    실제는 20/22/34 였습니다(lineHeight 를 1 로 누르던 것을 걷어낸 §3-5 수정 때 코드·주석만 고치고
//    spec 문자열이 안 따라왔습니다). 이 문자열이 문서·MCP 로 그대로 나가므로 틀리면 화면이 틀린 수치를 베낍니다.
//
// lg 의 비율 재조정(2026-08-19) — shadcn 방식에서 **두 군데 의도적으로 이탈**합니다.
//   ① 글자를 키웁니다(12 → 14px). lg 는 "영상 위에서 멀리서 읽는" 단계인데 글자가 default 와 같아
//      커지는 것이 여백뿐이었습니다. 읽기 쉬움은 글자 크기에서 옵니다.
//   ② 좌우 패딩을 단계별로 넓힙니다(8 → 12). pill 은 반경이 높이의 절반이라, 키가 커지면
//      양끝 곡면이 깊어집니다. 좌우를 8 에 두면 글자가 곡면에 파고들어 좌우가 꽉 낀 모양이 됩니다.
//   높이는 34 → **30** 으로 내렸습니다. py 6 + 14px 글자는 세로가 남아 알약이 세로로 길어 보였고,
//      py 4 로 줄이니 좌우(12)와 위아래가 시각적으로 맞습니다. 후보 4종을 실제로 렌더해 비교한 결과입니다.
//      ⚠ 이 4px 변화로 오버레이 배지 화면의 높이가 바뀝니다 — 절대배치라 겹침은 없지만 재검수했습니다.
//   lg 의 자리는 "영상 위"만이 아닙니다 — **이벤트명 + 등급을 말하는 배지는 어디서든 lg** 로 두세요.
//     이벤트 자동 팝업(D-3)이 실시간 영상 그리드 위에 뜨는데, 그리드 셀 배지는 lg(30)인데 팝업 헤더가
//     default(22)라 색·문법·역할이 같은 배지가 한 화면에 두 크기로 있었습니다(실측 30 vs 22).
//     크기는 "어느 층에 있나"가 아니라 "무엇을 말하나"를 따릅니다.
export const BADGE_SIZE = {
  // xs — 촘촘한 목록 행(높이 24) 안의 표식(2026-11-04 NVR UI 장치 목록 PTZ · 오너 「좀 깔끔하고 이쁘게」 → 「작은 알약」 선택).
  //   sm(20)은 24 행에서 위아래 2px 만 남아 행을 꽉 채운 덩어리로 보였습니다. 글자는 sm 과 같은 caption2 — 세로 패딩만 0 · 좌우 6 으로 줄여 높이 16.
  //   ⚠ 경계(DESIGN.md 「배지 크기는 무엇을 말하나로」): 행의 **부가 속성 표식**(능력 · 종류)에만 — 상태 · 등급 · 건수는 xs 로 내리지 않습니다.
  //     누를 수 있는 배지(onClick)에 쓰지 마세요 — 클릭 대상이 16px 이 되고, overflow:hidden 이라 .pds-hit24 덮개도 잘립니다. EventBadge 는 xs 를 받지 않습니다.
  xs:      { key: 'xs',      type: TYPE.caption2, py: '0',   px: SP[6],  icon: 12, radius: R[4], spec: '11px/14 · pill · py 0 / px 6 (높이 16) — 촘촘한 목록 행(24) 안 표식 · shape=rounded 시 radius 4' },
  sm:      { key: 'sm',      type: TYPE.caption2, py: SP[2], px: SP[8],  icon: 12, radius: R[4], spec: '11px/14 · pill · py 2 / px 8 (높이 20) · shape=rounded 시 radius 4' },
  default: { key: 'default', type: TYPE.caption1, py: SP[2], px: SP[8],  icon: 12, radius: R[4], spec: '12px/16 · pill · py 2 / px 8 (높이 22) — shadcn 기본 · shape=rounded 시 radius 4(Seed r1)' },
  lg:      { key: 'lg',      type: TYPE.label1,   py: SP[4], px: SP[8],  icon: 14, radius: R[6], spec: '14px/20 · pill · py 4 / px 8 (높이 30) — 글자 한 단 크게(영상 오버레이 · 이벤트 팝업 헤더) · shape=rounded 시 radius 6(Seed r1_5)' },
};
export const BADGE_SIZE_ALIAS = { M: 'default', S: 'sm' };

// 숫자 슬롯(count)의 글자 — 배지 글자보다 **한 단 큽니다.** 숫자가 요점이기 때문입니다.
//   ⚠ 새 크기를 만들지 않았습니다: 이미 있는 타이포 축에서 한 칸 위를 고른 것뿐입니다.
//     화면들이 여기에 raw 14px 를 적고 있었는데, default 배지(caption1 12) 기준 한 단 위가
//     label2(13) 라 **14 는 축 밖 값이었습니다**(두 화면이 같은 실수를 공유했습니다).
export const BADGE_COUNT_TYPE = { xs: TYPE.caption1, sm: TYPE.caption1, default: TYPE.label2, lg: TYPE.label1 };

// 색 축 — shadcn Badge 의 variant 6종. 색·글자는 우리 토큰.
export const BADGE_VARIANT = {
  default: { bg: T.primary, fg: N.neutral99, bd: 'transparent', ring: T.primaryStrong },
  secondary: { bg: SEM.background.elevatedAlternative, fg: SEM.label.neutral, bd: 'transparent', ring: SEM.line.normalStrong },
  destructive: { bg: T.error, fg: N.neutral99, bd: 'transparent', ring: T.error },
  // ⚠ outline 만 테두리를 남깁니다 — 이 variant 의 **정체가 테두리**입니다.
  //   여기서 테두리를 지우면 ghost 와 완전히 같아져 축이 하나 사라집니다.
  //   "테두리 없는 배지" 가 필요하면 secondary(채움) 나 tone(연한 채움) 을 쓰세요.
  outline: { bg: 'transparent', fg: SEM.label.normal, bd: SEM.line.solidNormal, ring: SEM.line.normalStrong },
  ghost: { bg: 'transparent', fg: SEM.label.secondary, bd: 'transparent', ring: SEM.line.normalStrong },
  link: { bg: 'transparent', fg: T.primaryStrong, bd: 'transparent', ring: T.primaryStrong },
};

/**
 * @param variant  default · secondary · destructive · outline · ghost · link
 * @param tone     **임의 색**(데이터에서 오는 상태색). 주면 variant 를 덮습니다.
 *                 배경 = tone **10%** · 테두리 **없음** · 글자 = tone(4.5 미만이면 흰 쪽으로 올림 — 아래).
 *                 ⚠ 한때 여기에 "12% · 테두리 40%" 라 적혀 있었는데 코드와 달랐습니다(2026-09-02 정정).
 *                   오너 지시로 배지에서 스트로크를 없앤 뒤(2026-08-27) 주석만 옛 값으로 남아 있었습니다.
 *                 ⚠ 글자는 tone 그대로가 아니라 **4.5 를 넘도록 흰색 쪽으로 올린 색**입니다(src/data/badge.js badgeToneFg ·
 *                   기준 = 떠 있는 카드 elevatedNormal 위 tone 10% · 이미 넘는 tone 은 그대로). 채움 · 점은 원색 그대로입니다.
 *                   전에는 채움과 글자가 같은 색이라 어두운 tone 이 다크 배경에서 미달이었습니다 — T.primary 3.02 ·
 *                   T.primaryStrong 3.96 · 등급 위험색 3.91(선별관제 밴드 머리 · 공군NPU 목록 칩 · 2026-10-27 오너 승인으로 공용에서 고침).
 *                   화면에서 tone 을 바꾸거나 다른 모양으로 그려 피하지 마세요(DESIGN 「유형별 건수 칩」).
 *                   (⚠ 이 주석에 hex 를 적지 마세요 — 이 파일 소스는 components-code.js 에 **문자열로**
 *                    실려서, 주석 안 hex 도 하드코딩으로 잡힙니다.)
 *                   (고정되지 않은 강조색을 고를 때는 여전히 밝은 ACCENT 계열이 읽기 좋습니다.)
 *                 ⚠ shadcn variant 는 의미가 고정된 6종이라, 등급·유형처럼 **색이 데이터에서 오는**
 *                   배지를 담지 못합니다. 화면들이 CBadge 를 따로 그려 온 이유가 이것이라 축을 넓혔습니다.
 * @param dot      앞에 6px 색 점(tone 색). 상태 배지 표기 공용.
 * @param count    라벨 뒤의 **강조 숫자**. unit 과 함께 씁니다(예: count={12} unit="건").
 *                 ⚠ 이 축이 없어서 화면들이 배지 안에 span 을 끼워 넣어 숫자를 그렸고,
 *                   GIS 관제와 선별관제가 **글자 하나(회/건)만 다른 같은 마크업**을 각자 들고 있었습니다.
 *                   한쪽을 보고 옮겨 적은 자국이라, 축으로 올려 한 곳에서 정합니다.
 *                 ⚠ 숫자는 배지 글자보다 **한 단 큽니다**(caption2 배지면 caption1). 숫자가 요점이기
 *                   때문이고, 크기를 라벨과 같게 두면 훑을 때 숫자가 안 잡힙니다.
 *                 ⚠ tabular-nums 가 필수입니다 — 비례폭 숫자는 값이 바뀔 때마다 배지 너비가
 *                   들썩여 목록이 흔들립니다.
 *                 ⚠ 0 도 표시합니다(호출부에서 숨기지 마세요). "0건"은 "없음"을 말하는 정보이고,
 *                   숨기면 그 유형이 아예 없는 것과 구분되지 않습니다. 흐리게는 호출부가 정합니다.
 * @param unit     숫자 뒤 단위(건·회·대…). 숫자보다 작고 흐립니다.
 * @param size     xs · sm · default · lg  (예전 키 M·S 도 받습니다 · xs = 목록 행 안 높이 16)
 * @param onClick  주면 **누를 수 있는 배지**가 됩니다 — 그때만 tabIndex·role·focus 링이 붙습니다.
 *                 정적 라벨에 focus 링을 달면 절대 발동하지 않는 죽은 스타일이 됩니다.
 * @param invalid  aria-invalid 상태(값 오류 표시)
 */
export function Badge({
  variant = 'default', tone = null, dot = false,
  size = 'default', shape = 'pill', onClick, invalid = false,
  count = null, unit = null,
  title, ariaLabel, children, style,
}) {
  const z = BADGE_SIZE[BADGE_SIZE_ALIAS[size] || size] || BADGE_SIZE.default;
  const COUNT_TYPE = BADGE_COUNT_TYPE;
  // tone 이 있으면 임의 색 배지(연한 채움 + 같은 계열 글자 — 4.5 미만이면 흰 쪽으로 올림). 없으면 shadcn variant.
  // tone 배지는 **테두리 없이 채움만**으로 읽습니다(오너 결정 2026-08-27 · "배지 스트로크 없애줘").
  //   채움 세기는 **0.10** 입니다 — 테두리를 지운 뒤 16% 로 올려 봤더니 칩이 너무 진해
  //   표를 훑을 때 글자보다 배경이 먼저 보였습니다(오너 피드백 "좀 더 연하게").
  //   ⚠ 연하게 할수록 **대비는 오히려 좋아집니다** — 채움이 배경을 덜 밝히기 때문입니다
  //     (16% 에서 5.19 → 10% 에서 더 높아짐. 실측으로 확인).
  //     제약은 대비가 아니라 "칩 모양이 보이는가" 이고, 0.10 이 그 하한입니다.
  const v = tone
    ? { bg: badgeToneBg(tone), fg: badgeToneFg(tone), bd: 'transparent', ring: tone }   // 채움 · 글자 규칙의 정본 = src/data/badge.js(XAML 생성기 · 대비 검사와 같은 값)
    : (BADGE_VARIANT[variant] || BADGE_VARIANT.default);
  const interactive = typeof onClick === 'function';
  return (
    <span
      className="pds-badge"
      data-variant={variant} data-size={z.key}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-invalid={invalid || undefined}
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
      onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
      style={{
        // 색만 변수로 내려보내고 상태(:focus-visible / [aria-invalid])는 index.css 의 .pds-badge 가 처리합니다.
        '--pds-badge-ring': hexA(v.ring.startsWith('#') ? v.ring : T.primaryStrong, STATE.focusAlpha),
        display: 'inline-flex', width: 'fit-content', flexShrink: 0,
        alignItems: 'center', justifyContent: 'center', gap: BADGE_BOX.gap,
        overflow: 'hidden', whiteSpace: 'nowrap',
        // pill 은 고정 9999, rounded 는 크기별 값(Seed 모델). 모르는 값이 오면 pill 로 떨어집니다.
        padding: `${z.py} ${z.px || BADGE_BOX.px}`, borderRadius: shape === 'rounded' ? z.radius : (BADGE_SHAPE[shape] ?? BADGE_BOX.radius),
        border: `1px solid ${v.bd}`,   // 자리를 항상 잡아 variant 가 색만 바꿔도 크기가 안 흔들립니다
        background: v.bg, color: v.fg,
        // ⚠ lineHeight 를 1 로 누르지 마세요. shadcn 의 text-xs 는 12px/16px 이고,
        //   높이는 **줄 상자 + 세로 패딩 + 테두리** 로 정해집니다(16+2+2+1+1 = 22).
        //   1 로 덮으면 줄 상자가 12px 이 되어 shadcn 보다 4px 낮아집니다.
        ...z.type, fontWeight: W.medium,
        textDecoration: variant === 'link' ? 'underline' : 'none',
        textUnderlineOffset: variant === 'link' ? '4px' : undefined,
        cursor: interactive ? 'pointer' : 'default',
        transition: `color ${MO.fast} ${MO.standard}, box-shadow ${MO.fast} ${MO.standard}`,
        ...style,
      }}
    >
      {dot && (
        <span style={{
          width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0,
          background: tone || v.fg,
        }} />
      )}
      {children}
      {count != null && (
        <span style={{
          // 한 단 큰 글자 — 배지 크기 축을 따라갑니다(sm→caption1 · default→label2 · lg→label1).
          ...COUNT_TYPE[z.key],
          fontWeight: W.bold,
          // 비례폭 숫자는 값이 바뀔 때마다 배지 너비가 들썩입니다.
          fontVariantNumeric: 'tabular-nums',
          marginLeft: SP[4],
        }}>{count}</span>
      )}
      {count != null && unit && (
        <span style={{ ...z.type, fontWeight: W.regular, opacity: 0.7, marginLeft: SP[2] }}>{unit}</span>
      )}
    </span>
  );
}
