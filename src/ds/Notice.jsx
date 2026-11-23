/**
 * Pintel DS 공용 컴포넌트 — Notice (id: feedback-notice)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * 무엇인가: **아이콘 + 상태 문구 + 조치 버튼**으로 이루어진 한 줄 알림 띠입니다.
 *   "지금 무언가 어긋나 있고, 누르면 그걸 처리하러 갈 수 있다"를 한 줄로 말합니다.
 *
 * Section message(feedback-section-message)와의 경계 — 겹치지 않습니다:
 *   · Section message = **영역 내부** 인라인 메시지(카드·폼 안에서 그 영역에 대해 말함)
 *   · Notice(이 파일) = **화면·앱 전역** 상태 + 조치(타이틀바 중앙 · 패널 헤더 우측)
 *   Section message 문서의 antiPattern 이 "타이틀바·탭 위 전역 경고 배너로 사용 금지"를
 *   명시하고 있어, 이 용도를 그쪽에 흡수시키면 공용이 자기 문서를 어기게 됩니다.
 *
 * 왜 신설했나: 같은 아이디어가 화면마다 3번 갈라져 있었습니다 —
 *   PrevaxTitleBar(37화면, 알약 + 인라인 span 버튼) · 알람 설정 패널 헤더(맨몸 + Tbtn, W.semibold)
 *   · 이벤트 표시 패널 헤더(맨몸 + Tbtn, W.bold). 문구 색도 alternative/cautionary 로 엇갈렸습니다.
 *
 * 축(axis):
 *   variant — 'pill'(칩 크롬 있음) | 'capsule'(iOS 결 — 테 없음 · 완전한 알약 · fill.alternative 채움 · 조치도 알약 · 2026-11-11 타이틀바) | 'plain'(크롬 없음)
 *     ⚠ 문구 색이 variant 에 따라 달라지는 것은 의도입니다. pill 은 칩 크롬이 이미 "구분된 덩어리"
 *       라는 신호를 주므로 문구를 중립색으로 두고, plain 은 크롬이 없어 문구 색이 유일한 신호입니다.
 *   severity — 'caution' | 'error' | 'positive'
 *     info 는 넣지 않았습니다 — Foundation 아이콘 세트에 info 글리프가 없어(warning 과 error 가
 *     같은 글리프를 공유) 잘못된 아이콘을 붙이게 됩니다. 아이콘이 생기면 그때 축을 넓히세요.
 *
 * 조치 버튼은 공용 Button(size='xs', 24px)입니다 — 예전 인라인 span·Tbtn 은 hover·focus-visible 이
 *   그 자리에서만 사라지는 공용 이탈이었습니다.
 */
import { T, W, TYPE, SP, SEM, N, MO, R } from '../data/tokens';
import { Icon } from '../components/icons';
import { Button } from './Button.jsx';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

// 상태 축 — 시스템 상태 팔레트(SEM.status)를 씁니다.
//   선별관제 3밴드(EVENT_BADGE_SEV)는 이벤트 위험도 전용이라 여기 끌어오지 않습니다.
export const NOTICE_SEV = {
  caution:  { key: 'caution',  token: T.cautionary, icon: 'warning',      desc: '조치가 필요하지만 즉시는 아님(비활성 장비·지연)' },
  error:    { key: 'error',    token: T.error,      icon: 'error',        desc: '장애·연결 끊김 등 즉시 조치' },
  positive: { key: 'positive', token: T.positive,   icon: 'check_circle', desc: '정상 복구·완료 확인' },
};

export const NOTICE_BOX = {
  gap: SP[8],
  radius: '6px',
  icon: 14,
  // 알약 안쪽 여백 — 오른쪽은 조치 버튼이 들어오므로 좁게 둡니다(버튼이 자기 패딩을 갖습니다).
  pillPad: `3px 3px 3px ${SP[8]}`,
  pillPadBare: `3px ${SP[8]}`,   // action 이 없을 때는 좌우 대칭
};

/**
 * 전역 상태 알림 띠.
 * @param severity 'caution'(기본) | 'error' | 'positive'
 * @param variant  'pill'(기본) | 'capsule'(타이틀바 — iOS 결) | 'plain'(패널 헤더 등 이미 구분된 줄 안)
 * @param action   조치 버튼 라벨(예: '관리'). 없으면 버튼을 그리지 않습니다.
 * @param onAction 조치 버튼 클릭 핸들러
 * @param children 상태 문구. 색만으로 구분하지 않도록 항상 글로 적습니다(색맹 접근성).
 */
export function Notice({
  severity = 'caution',
  variant = 'pill',
  action,
  onAction,
  children,
  ariaLabel,
  style,
}) {
  const s = NOTICE_SEV[severity] || NOTICE_SEV.caution;
  // capsule — iOS 결 알약(오너 2026-11-11 타이틀바 경고 「여기 스트로크를 빼고 좀더 ios 느낌나게 만들어줘」): 테두리 없음 · 완전한 알약(R.full) · 채움 SEM.fill.alternative(형제 iOS 결 옅은 칸과 같은 토큰 — 처음 흰 8% 는 축 없는 raw 알파였음 · 코치 K-22) · 조치 버튼도 알약(⚠ 확인 대기 축 Button pill 에 기댐).
  //   pill(기본) 은 그대로라 다른 호출부 변화 0. 웹만(XAML PintelDsNotice 미반영 — design-guide-compliance 2절).
  const capsule = variant === 'capsule';
  const pill = variant === 'pill' || capsule;
  return (
    <div
      role="status"
      aria-label={ariaLabel}
      data-severity={s.key}
      data-variant={capsule ? 'capsule' : pill ? 'pill' : 'plain'}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: NOTICE_BOX.gap,
        flexShrink: 0, whiteSpace: 'nowrap',
        ...(pill ? {
          background: capsule ? SEM.fill.alternative : hexA(N.neutral99, 0.05),
          border: capsule ? 'none' : `1px solid ${SEM.line.solidAlternative}`,
          borderRadius: capsule ? R.full : NOTICE_BOX.radius,
          padding: action ? NOTICE_BOX.pillPad : NOTICE_BOX.pillPadBare,
        } : null),
        transition: `color ${MO.fast} ${MO.standard}`,
        ...style,
      }}
    >
      <span style={{ display: 'inline-flex', flexShrink: 0, pointerEvents: 'none' }}>
        <Icon name={s.icon} size={NOTICE_BOX.icon} color={s.token} />
      </span>
      <span style={{
        ...TYPE.caption1,
        fontWeight: pill ? W.medium : W.semibold,
        // pill 은 칩 크롬이 신호를 지므로 문구를 중립색으로, plain 은 문구 색이 유일한 신호입니다.
        color: pill ? SEM.label.alternative : s.token,
      }}>{children}</span>
      {action && (
        <Button variant="default" size="xs" shape={capsule ? 'pill' : 'default'} onClick={onAction}>{action}</Button>
      )}
    </div>
  );
}
