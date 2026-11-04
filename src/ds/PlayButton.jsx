/**
 * Pintel DS 공용 컴포넌트 — Play button (id: play-button-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { T, SP, R, SEM, MO } from '../data/tokens';
import { Icon } from '../components/icons';

/**
 * 영상 스냅샷(썸네일) 위에 중앙 정렬로 얹히는 원형 재생 버튼.
 *
 * ⚠ **WPF 가 먼저 나왔습니다**(`xaml/components/PintelDsPlayButton.xaml`, 2026-09-21).
 *   축·오프셋·그림자 판단은 거기서 정해졌고 이 파일은 같은 결정을 웹으로 옮긴 것입니다 —
 *   값을 바꿀 때는 **두 파일을 같이** 고치세요. 갈리면 같은 컴포넌트가 두 제품에서 다르게 보입니다.
 *
 * ⚠ **크기는 CONTROL_HEIGHT 축이 아닙니다.** 우리 클릭 높이 축은 24·32·36·40 이라 40(sm)만 겹칩니다.
 *   56·72 는 폼에 서는 컨트롤의 높이가 아니라 **그림 위에 얹히는 표적의 지름**이고, 크기를 정하는 것은
 *   글자·패딩이 아니라 썸네일입니다. **56·72 를 CH 축에 넣지 마세요** — 넣는 순간 축이
 *   "누를 수 있는 것의 높이" 를 뜻하지 않게 됩니다(28·30·44 를 안 넣기로 한 것과 같은 이유).
 *
 * ⚠ **광학 중심 오프셋을 주지 마세요 — 아이콘에 이미 있습니다.** `play` 글리프의 x 범위는
 *   6.8~15.35(20×20 좌표계)라 중심이 11.08 로, 상자 중심 10 보다 약 1.1 오른쪽입니다.
 *   여기서 또 밀면 두 번 밀립니다. `pause` 는 중심이 정확히 10 이라 **둘을 같은 자리에 두면 됩니다**
 *   (전환할 때 튀지 않습니다). 두 글리프 모두 `ICON_PATHS` 한 곳에서 오므로 WPF 와 같은 모양입니다.
 *
 * ⚠ **스크림은 버튼이 아니라 썸네일의 것**이지만 값은 여기서 냅니다(`PLAY_SCRIM`).
 *   화면마다 검정 알파를 지어내면 같은 버튼이 화면마다 다른 대비로 보입니다.
 *   `SEM.material.dimmer`(알파 0.74)를 쓰지 마세요 — 그건 모달 뒤를 덮는 값이라 스냅샷이 안 보입니다.
 *
 * ⚠ 그림자는 규격 문장의 `0 4px 14px α0.28` 이 아니라 축에 있는 `SEM.shadow.raised` 입니다.
 *   규격은 그림자 축(다크 실측 3단)이 서기 전에 적힌 값입니다. 밝은 스냅샷에서 덜 떠 보이면
 *   **답은 그림자가 아니라 스크림**입니다 — 근사로 네 번째 값을 만들지 마세요.
 *
 * ⚠ 호버·눌림은 CSS(`.pds-playbtn`)가 합니다. `onMouseEnter` 로 흉내 내지 마세요 —
 *   키보드 포커스를 구분하지 못해 focus-visible 이 깨집니다(공용 Button 과 같은 이유).
 *
 * @param {boolean}  playing    재생 중이면 true — 글리프가 pause 로 바뀝니다.
 * @param {string}   size       'sm'(40) | 'default'(56) | 'lg'(72). 기본 default.
 * @param {boolean}  disabled   비활성(클릭 불가 · 50% 불투명)
 * @param {function} onChange   (next: boolean) => void. 없으면 읽기 전용(상태만 표시).
 * @param {string}   ariaLabel  보조기술에 읽힐 이름. 생략하면 상태에 따라 「재생」/「일시정지」.
 */
export const PLAY_SIZE = {
  sm: { d: 40, glyph: 17 },
  default: { d: 56, glyph: 24 },
  lg: { d: 72, glyph: 30 },
};

/** 썸네일 위에 한 겹 까는 스크림. 이미지 위·버튼 아래. 검정 18%(0.18 × 255 = 46 = 0x2e). */
export const PLAY_SCRIM = `${SEM.static.black}2e`;

/** 호버 확대 배율 — 이 버튼에는 글자도 테두리도 없어, 커지는 것이 「누를 수 있다」의 유일한 신호입니다. */
const HOVER_SCALE = 1.06;

export function PlayButton({ playing = false, size = 'default', disabled = false, onChange, ariaLabel }) {
  const s = PLAY_SIZE[size] || PLAY_SIZE.default;
  const interactive = !disabled && typeof onChange === 'function';
  return (
    <button
      type="button"
      className="pds-playbtn"
      // ⚠ **읽기 전용과 비활성은 다릅니다**(공용 Switch 와 같은 규칙). onChange 가 없다고 흐려 놓으면
      //   문서·목업의 「보여 주기만 하는」 버튼이 전부 고장난 것처럼 보입니다. 흐리는 것은 disabled 뿐이고,
      //   조작할 수 없을 때는 탭 순서에서만 뺍니다.
      disabled={disabled || undefined}
      tabIndex={interactive ? undefined : -1}
      // 상태를 **이름으로** 말합니다. aria-pressed 를 쓰면 "재생 버튼, 눌림" 이 되는데,
      //   재생 중에 필요한 말은 「지금 누르면 무엇이 되나」(일시정지)입니다.
      aria-label={ariaLabel || (playing ? '일시정지' : '재생')}
      onClick={interactive ? () => onChange(!playing) : undefined}
      style={{
        width: `${s.d}px`, height: `${s.d}px`,
        // 원이므로 반지름은 지름의 절반입니다 — R 스케일의 칸이 아니라 형태의 결과입니다
        //   (RADIUS 축은 상자의 모서리용이고, 여기에 R[16] 을 적으면 축이 뜻을 잃습니다).
        borderRadius: '50%',
        // 면 색 — 토큰에 알파만 얹습니다(0.92 × 255 = 235 = 0xeb). hex 를 새로 적지 않습니다.
        '--pds-play-face': `${SEM.static.white}eb`,
        '--pds-play-face-hover': SEM.static.white,
        '--pds-play-shadow': SEM.shadow.raised,
        '--pds-play-scale': HOVER_SCALE,
        '--pds-play-dur': MO.fast,
        '--pds-play-ease': MO.standard,
      }}
    >
      <span className="pds-playbtn-face">
        <Icon name={playing ? 'pause' : 'play'} size={s.glyph} color={T.primary} />
      </span>
    </button>
  );
}

/**
 * 썸네일 + 스크림 + 가운데 재생 버튼을 한 번에 조립한 것.
 *
 * 왜 함께 두나: 세 조각을 화면이 매번 조립하면 **스크림을 빠뜨리거나 알파를 새로 지어냅니다** —
 *   그러면 밝은 스냅샷에서 흰 버튼이 묻힙니다(버튼만 공용이면 막지 못하는 실패입니다).
 * ⚠ 16:9 · radius 10 은 규격입니다. 바꿔야 하면 규격을 먼저 고치세요.
 *
 * @param {string}    src        스냅샷 이미지 주소
 * @param {ReactNode} children   좌상단 라벨 같은 덧붙임(LIVE 배지 등). 버튼 위에 얹힙니다.
 * 나머지 prop 은 PlayButton 과 같습니다.
 */
export function PlayThumbnail({ src, alt = '', playing = false, size = 'default', disabled = false, onChange, ariaLabel, children }) {
  return (
    <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: R[10], overflow: 'hidden', background: SEM.background.normalNormal }}>
      {src ? <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
      {/* 스크림 — 이미지 위, 버튼 아래. 버튼이 어떤 스냅샷에서도 읽히게 하는 유일한 장치입니다. */}
      <span style={{ position: 'absolute', inset: 0, background: PLAY_SCRIM, pointerEvents: 'none' }} />
      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <PlayButton playing={playing} size={size} disabled={disabled} onChange={onChange} ariaLabel={ariaLabel} />
      </span>
      {children != null ? <span style={{ position: 'absolute', top: SP[8], left: SP[8] }}>{children}</span> : null}
    </div>
  );
}
