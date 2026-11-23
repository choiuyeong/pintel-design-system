/**
 * Pintel DS 공용 컴포넌트 — Switch (id: control-switch)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, STATE, MO, TYPE, W, SEM } from '../data/tokens';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/**
 * 켜짐/꺼짐 두 상태를 즉시 전환하는 토글.
 *
 * 왜 이제야 공용이 되었나: 문서(`control-switch`)에는 처음부터 있었지만 `src/ds` 에 파일이
 *   없어 **공용이 아니었습니다.** 그동안 화면들은 저마다 인라인 `Sw` 를 그렸고
 *   `check:pattern` 이 그것을 「대응 공용 없음 — 신설 후보」로 잡고 있었습니다
 *   (VideoOptionsToolbar · PrevaxAutoSwitchScreen). 메뉴 설정이 세 번째 사용처가 되면서
 *   더 미룰 수 없어졌습니다 — 인라인을 하나 더 그리면 A 기준선이 늘어 검사가 실패합니다.
 *
 * ⚠ **축은 2단입니다.** 문서에 적혀 있던 `small` 36×20 은 **참조가 0곳이라 축에서 뺐습니다**
 *   (W.light 가 죽은 축이었던 것과 같은 상황 — 아무도 안 쓰는 칸을 남기면 축이 아니라 장식입니다).
 *   대신 화면이 실제로 쓰던 30×18 을 `sm` 으로 올렸습니다. 두 값 다 참조가 있습니다.
 *
 * ⚠ **높이가 CONTROL_HEIGHT 축(24·32·36·40)을 밑돕니다** — 22px·18px 입니다. 이것은 위반이
 *   아니라 스위치의 형태가 그렇습니다(트랙은 글리프이지 버튼 상자가 아닙니다). 대신 클릭
 *   영역을 `.pds-hit24` 로 24×24 보장합니다 — **키울 것은 클릭 영역이지 글리프가 아닙니다.**
 *   ⚠ **라벨이 있어도 붙입니다**(2026-10-01 · 오너 승인). 전에는 「라벨까지가 클릭 영역이라 이미 넓다」며 뺐는데
 *   그건 **폭만** 본 판단이었습니다 — 라벨 줄 높이는 트랙과 같아 클릭 높이가 24 를 밑돌았습니다(선별관제 「실시간 갱신」
 *   98×18 실측). 덮개는 `max(100%, 24px)` 라 폭은 그대로 두고 높이만 24 로 채웁니다. 스위치는 잎(안에 다른 클릭 대상이
 *   없음)이라 덮개가 남의 클릭을 가져가지 않습니다.
 *
 * ⚠ **저장 버튼이 있는 폼에도 씁니다.** 문서의 *"제출이 필요한 폼 항목에는 Checkbox"* 는
 *   일반 지침이고, 메뉴 설정은 기획 요건(RM-2)이 **2상태 토글**을 못박았습니다. 판단이
 *   갈리는 자리라 여기 적어 둡니다 — 새 화면에서 고민되면 Checkbox 가 기본입니다.
 *
 * @param {boolean}   checked   켜짐 여부
 * @param {boolean}   disabled  비활성(클릭 불가 · 40% 불투명)
 * @param {string}    size      'default'(40×22) | 'sm'(30×18). 기본 default.
 * @param {string}    look      'default'(원 손잡이) | 'glass'(iOS 26 결 — 넓은 트랙 · 알약 손잡이 · 누르는 동안 유리 렌즈). 기본 default.
 * @param {function}  onChange  (next: boolean) => void. 없으면 읽기 전용(상태만 표시).
 * @param {ReactNode} children  라벨. 생략하면 트랙만 렌더합니다.
 * @param {string}    ariaLabel 라벨을 생략했을 때 보조기술에 읽힐 이름.
 */
export const SWITCH_SIZE = {
  default: { track: 22, width: 40, thumb: 18 },
  sm: { track: 18, width: 30, thumb: 14 },
};

// 모양 축(look) 'glass' — iOS 26 결 토글(2026-11-10 NVR UI PTZ 프리셋 줄 · 오너 「최근 바뀐 토글로 적용해줘」 → 「애니메이션도 적용해줘」 · 오너 확인 대기).
//   「최근 바뀐 토글」은 iOS 26 의 Liquid Glass 토글로 읽었습니다(에이전트 해석). 비율은 커뮤니티 실측(트랙 약 63×28 · 손잡이 약 38×24)을
//   우리 높이 축(22 · 18)에 옮긴 것입니다 — 애플 공식 문서에는 수치가 없습니다(docs/liquid-glass-reference.md 머리말).
//   ⚠ 트랙 높이는 그대로(22 · 18)라 한 줄의 다른 컨트롤과 높이 관계가 안 바뀝니다 — 폭만 넓어집니다(40 → 50 · 30 → 40).
//   ⚠ 켬 색은 그대로 T.primary — iOS 기본 초록을 들여오지 않습니다(우리 켬 = 파랑 한 뜻).
//   ⚠ 유리는 **누르는 동안만**입니다(애플 「슬라이더 · 토글처럼 조작하는 순간에만 유리」 · liquid-glass-reference ①). 쉬는 손잡이는 흰 알약.
//     눌림 = 손잡이가 1.45배 렌즈로 부풀고(트랙 위아래로 조금 넘침) · 속이 비쳐 트랙 색이 보이고 · 테만 밝음 → 놓으면 미끄러지며 흰 알약으로 돌아옴.
//     :active 는 인라인으로 못 만들어 index.css `.pds-switch-lens` 가 맡습니다 — 그래서 손잡이 색은 인라인이 아니라 변수(--pds-switch-lens-*)로 넘깁니다
//     (인라인 background 를 적으면 :active 규칙을 이겨 렌즈가 안 됩니다).
//     모션 저감이면 부풀지 않고(색만) · 투명도 줄이기면 비치지 않습니다(흰 알약 그대로 + 테).
//   ⚠ XAML(PintelDsSwitch — ToggleButton)에는 아직 없습니다.
export const SWITCH_GLASS_SIZE = {
  default: { track: 22, width: 50, thumb: 18, thumbW: 28 },
  sm: { track: 18, width: 40, thumb: 14, thumbW: 22 },
};

export function Switch({ checked = false, disabled = false, size = 'default', look = 'default', onChange, children, ariaLabel }) {
  const glass = look === 'glass';
  const axis = glass ? SWITCH_GLASS_SIZE : SWITCH_SIZE;
  const s = axis[size] || axis.default;
  const knobW = s.thumbW || s.thumb;
  const interactive = !disabled && typeof onChange === 'function';
  const toggle = () => onChange(!checked);
  // 손잡이 여백 — 트랙과 손잡이의 차이를 절반씩 나눕니다. 두 축 모두 2px 이 나오지만
  //   숫자를 적어 두면 축을 늘릴 때 조용히 어긋나므로 계산으로 둡니다.
  const inset = (s.track - s.thumb) / 2;
  return (
    <span
      // 접근성 — 공용 Checkbox 와 같은 규칙입니다: role·aria-checked 는 **읽기 전용일 때도**
      //   붙이고(상태를 말해 주는 것은 조작 가능성과 별개), tabIndex 는 조작 가능할 때만 붙입니다.
      //   Space 는 WAI-ARIA switch 의 표준 키이고 Enter 도 함께 받습니다.
      className={
        interactive
          ? 'pds-switch pds-hit24'
          : undefined
      }
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      tabIndex={interactive ? 0 : undefined}
      data-look={glass ? 'glass' : undefined}
      onClick={interactive ? toggle : undefined}
      onKeyDown={interactive ? (e) => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
      } : undefined}
      style={{
        '--pds-switch-ring': STATE.focusColor,
        ...(glass ? {
          '--pds-switch-lens-rest': SEM.static.white,
          '--pds-switch-lens-glass': hexA(SEM.static.white, 0.14),
          '--pds-switch-lens-rim': hexA(SEM.static.white, 0.75),
        } : null),
        display: 'inline-flex', alignItems: 'center',
        ...(children != null ? {
          gap: SP[8],
          ...TYPE.caption1,
          fontWeight: W.medium,
          color: checked ? '#e4e4e8' : '#9a9aa2',
        } : null),
        cursor: disabled ? 'not-allowed' : (interactive ? 'pointer' : 'default'),
        userSelect: 'none',
        opacity: disabled ? STATE.disabledOpacity : 1,
      }}
    >
      <span
        style={{
          position: 'relative', flexShrink: 0,
          width: `${s.width}px`, height: `${s.track}px`,
          // 알약이므로 반지름은 높이의 절반입니다 — R 스케일의 칸이 아니라 형태의 결과입니다
          //   (RADIUS 축은 상자의 모서리용이고, 여기에 R[10] 을 적으면 축이 뜻을 잃습니다).
          borderRadius: `${s.track / 2}px`,
          background: checked ? T.primary : '#3a3a42',
          transition: `background ${glass ? MO.normal : MO.fast} ${MO.standard}`,
        }}
      >
        {glass ? (
          // 바깥 = 자리(미끄러짐 · 등장 강조 곡선 — 오버슈트 없이 끝에서 감속) · 안 = 렌즈(부풂 · 비침은 CSS)
          <span style={{
            position: 'absolute', top: `${inset}px`,
            left: checked ? `${s.width - knobW - inset}px` : `${inset}px`,
            width: `${knobW}px`, height: `${s.thumb}px`,
            transition: `left ${MO.layout} ${MO.enterExpressive}`,
          }}>
            <span className="pds-switch-lens" style={{ display: 'block', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: `${s.thumb / 2}px` }} />
          </span>
        ) : (
          <span
            style={{
              position: 'absolute', top: `${inset}px`,
              left: checked ? `${s.width - s.thumb - inset}px` : `${inset}px`,
              width: `${s.thumb}px`, height: `${s.thumb}px`,
              borderRadius: '50%', background: '#fff',
              transition: `left ${MO.fast} ${MO.standard}`,
            }}
          />
        )}
      </span>
      {children}
    </span>
  );
}
