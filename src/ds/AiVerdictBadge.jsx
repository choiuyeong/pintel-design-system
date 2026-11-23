/**
 * Pintel DS 공용 컴포넌트 — AI Verdict Badge (id: ai-verdict-badge-default)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 *
 * VLM(비전 언어 모델)이 이벤트에 내린 **판정**을 나타내는 배지입니다.
 *   AI 검증 · 리뷰 요청 · 미검증 · AI 오탐 4종. 선별관제 카드 · 이벤트 상세 ·
 *   이력조회 표뷰 · AI 검증 설정 네 화면에 같은 모양으로 나타납니다.
 *   ★ 「미검증」은 `reason` 으로 **왜 판정이 없는지**까지 말합니다(대기 · 판정 불가 · 대상 아님).
 *     판정은 여전히 4종이고 사유는 그 안의 세분입니다 — 근거는 `ai-verdict.js` 의
 *     `AI_UNVERIFIED_REASON` 머리말에 있습니다(「대상 아님」을 고장 지표에서 빼라는 규칙 포함).
 *
 * ⚠ **Badge · EventBadge 와 나란히 세 번째 배지입니다** — 축이 각각 다릅니다.
 *     Badge = variant(의미 6종) · EventBadge = severity(위험 단계) · 여기 = verdict(AI 판정).
 *   한 컴포넌트에 세 축을 두지 않는 이유는 Badge 헤더에 적힌 것과 같습니다.
 *   특히 **EventBadge 와는 한 화면에 동시에 뜹니다** — 등급은 VLM 과 무관하게 자동으로 정해지고
 *   이 배지는 "AI 가 뭐라고 했나"만 말합니다. 색이 겹치면 두 축이 하나로 읽힙니다.
 *
 * ⚠ **목록에서는 폭이 54px 고정입니다**(기본값). 단독으로 서는 자리(상세 패널의 메타 행처럼
 *   한 줄에 값 하나)에서는 `width="auto"` 로 내용 폭 + 패딩 8 을 씁니다 — 정렬할 상대가 없으면
 *   고정 폭의 근거가 없고, 옆에 선 다른 배지와 좌우 여백만 어긋납니다.
 * ⚠ 폭 말고는 공용 Badge 와 같은 축입니다(글자 12px · 높이 20 · 모서리 R[4]),
 *   근거·대가는 `src/data/ai-verdict.js` 의 AI_VERDICT_BOX 주석에 있습니다.
 *   호출부에서 폭을 덮지 마세요 — 폭이 흔들리면 이 배지가 존재하는 이유(목록 정렬)가 사라집니다.
 *
 * 색·굵기 정의는 `src/data/ai-verdict.js` 가 단일 출처입니다(검사 스크립트가 같은 값을 읽습니다).
 */
import { TYPE, T, R, SP, MO, STATE } from '../data/tokens';
import { AI_VERDICT_BOX } from '../data/ai-verdict.js';

// 정의는 데이터에 있고 여기서는 그대로 재수출합니다 — 화면이 `../ds` 배럴 하나만 보게 하려는 것입니다.
export { AI_VERDICT, AI_VERDICT_BOX, AI_UNVERIFIED_REASON } from '../data/ai-verdict.js';
import { AI_VERDICT, AI_UNVERIFIED_REASON } from '../data/ai-verdict.js';

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/**
 * AI 판정 배지 — 12px · 높이 20 · 모서리 R[4] · 가운데 정렬. 폭은 width 축이 정합니다.
 *
 * @param verdict  'verified' | 'review' | 'unverified' | 'falseAlarm' (기본 unverified)
 *                 ⚠ 기본값이 `unverified` 인 것은 의도입니다 — 판정을 모르면 "모른다"고 말해야 합니다.
 *                   기본을 `verified` 로 두면 게이트가 죽었을 때 화면이 검증됐다고 거짓말합니다.
 * @param width    'auto' 면 내용 폭 + 좌우 패딩 8. 생략하면 **54px 고정**(기본).
 *                 목록(선별관제 카드·이력조회 표뷰)은 기본값을, **한 줄에 값 하나인 자리**
 *                 (상세 패널 메타 행)는 'auto' 를 씁니다 — 정렬할 상대가 없으면 고정 폭의 근거가 없고,
 *                 오히려 좌우 여백이 1.25px 라 옆에 선 다른 배지(패딩 8)와 형태가 어긋납니다.
 * @param shape    'rounded'(모서리 4 — 공용 Badge 와 같음 · 기본) | 'pill'(완전한 알약). 낱말은 공용 Badge 의 shape 와 같습니다. pill 은 **홀로 서는 자리(사진 위)** 에만 — 목록 · 메타 행처럼 등급 · 그룹 배지와 나란한 자리는 rounded 그대로(ai-verdict.js AI_VERDICT_BOX). 2026-11-16 · 오너 확인 전.
 * @param reason   `verdict='unverified'` 일 때만 보는 **사유** — 'pending' | 'failed' | 'notTarget'.
 *                 주면 문구가 「대기」·「판정 불가」·「대상 아님」으로 바뀝니다(생략하면 「미검증」).
 *                 ⚠ **색·채움·굵기는 바뀌지 않습니다** — 셋 다 3단입니다. 사유는 판정이 아니라
 *                   **판정이 없는 이유**라, 장식을 주면 목록에서 「리뷰 요청」과 경쟁합니다.
 *                 ⚠ 다른 판정에는 **무시됩니다.** 「AI 검증 · 대기」 같은 모순된 짝을 만들 수 없게 합니다.
 * @param label    문구를 덮습니다. **거의 쓰지 마세요** — 4종 문구는 기획 확정이고,
 *                 폭 54px 이 그 문구 실측(최대 51.5px)에서 나왔습니다. 긴 글자는 잘립니다.
 * @param onClick  주면 누를 수 있는 배지가 됩니다(그때만 tabIndex·role·focus 링이 붙습니다).
 *                 정적 라벨에 focus 링을 달면 절대 발동하지 않는 죽은 스타일이 됩니다.
 * @param title    툴팁. 미지정이면 그 판정의 뜻(AI_VERDICT[*].desc)이 들어갑니다 —
 *                 배지 문구 3~5자만으로는 뜻이 전달되지 않습니다.
 */
export function AiVerdictBadge({
  verdict = 'unverified', reason, label, width, shape = 'rounded', onClick, title, ariaLabel, style,
}) {
  const v = AI_VERDICT[verdict] || AI_VERDICT.unverified;
  // 사유는 **미검증에서만** 읽습니다 — 다른 판정에 사유를 넘기면 조용히 무시합니다.
  //   그렇게 두면 「AI 검증 · 대기」 같은 **모순된 짝**이 화면에 나타날 수 없습니다.
  const r = v.key === 'unverified' && reason ? AI_UNVERIFIED_REASON[reason] : null;
  const interactive = typeof onClick === 'function';
  return (
    <span
      className="pds-badge"
      data-verdict={v.key} data-tier={v.tier} data-reason={r ? r.key : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={ariaLabel}
      title={title ?? (r ? r.desc : v.desc)}
      onClick={onClick}
      onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
      style={{
        // 색만 변수로 내려보내고 :focus-visible 은 index.css 의 .pds-badge 가 처리합니다(Badge 와 동일).
        '--pds-badge-ring': hexA(v.tone || T.primaryStrong, STATE.focusAlpha),
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        // 폭 축 — 기본은 54 고정(목록 정렬), width="auto" 면 내용 폭 + 좌우 패딩 8.
        //   ⚠ 54 고정의 근거는 **목록에서 캡션 시작이 세로로 정렬돼야 한다**는 것입니다.
        //     상세 패널처럼 **한 줄에 값 하나**인 자리에는 정렬할 상대가 없어 그 근거가 없고,
        //     오히려 좌우 여백이 1.25px 라 옆에 선 다른 배지(패딩 8)와 형태가 어긋납니다.
        // ⚠ 위아래 패딩 없이 줄 상자(12/16)를 높이 20 가운데에 둡니다.
        //   2026-10-08 에는 아래 패딩 SP[2] 로 글자를 1px 올렸습니다(Pretendard 는 잉크가 아래로 치우쳐 위 5.25 · 아래 3.75px 이었음).
        //   그 뒤 글꼴이 **Pretendard JP** 로 바뀌며 잉크가 위로 올라가, 같은 패딩이면 위 2.5~3.3 · 아래 5.5~6.5px 로 **위에 붙었습니다**
        //   (오너 지적 2026-10-16 「배지들의 상하 가운데 정렬이 잘 안 맞는다」 · 2배 캡처 실측). 패딩을 빼면 위 3.5~4.1 · 아래 4.5~5.5px 로,
        //   공용 Badge(미조치 · 조치완료 위 5 · 아래 6)와 같은 쪽으로 반 픽셀 남짓 치우친 정도입니다. 글꼴을 바꾸면 다시 재세요.
        ...(width === 'auto'
          ? { padding: `0 ${SP[8]}` }
          : { width: `${AI_VERDICT_BOX.width}px`, padding: 0 }),
        flex: '0 0 auto', boxSizing: 'border-box',
        overflow: 'hidden', whiteSpace: 'nowrap',
        // shape 'pill' — 완전한 알약(R.full). iOS 결 화면에서 둘레가 모두 알약일 때 이 배지만 각지지 않게(2026-11-16 GIS 시안 「더 정갈하게」 · 사례 C-43 · C-48). 기본은 공용 Badge 와 같은 R[4].
        borderRadius: shape === 'pill' ? R.full : (AI_VERDICT_BOX.radius ?? R[4]),
        // ⚠ **테두리가 없습니다.** 공용 Badge 와 같은 규칙(옅은 채움 + 밝은 글자)입니다 —
        //   근거·대가는 `src/data/ai-verdict.js` 머리말 「테두리를 없앤 이유」에 있습니다.
        //   `border` 를 되살리지 마세요: 「리뷰 요청」이 화면에서 유일하게 테두리를 두른 요소가 되어
        //   상태 표시가 아니라 누를 수 있는 컨트롤로 읽힙니다.
        // ★ 높이 20px 은 **명시합니다**(전에는 줄 상자 16 + 테두리 2 = 18 로 저절로 나왔습니다).
        //   테두리를 없앤 지금은 그 계산이 16px 을 주므로, 없는 유도식을 흉내 내는 대신 값을 적습니다.
        //   ⚠ 패딩 1px 로 만들지 마세요 — SP 스케일 밖 값이라 `check:spacing` 기준선을 늘립니다.
        //   20 은 **공용 Badge 축과 같은 값**입니다(BADGE_SIZE.default = caption1 12/16 + py 2 = 20).
        //   ⚠ HI-FI 는 `.aib { height:18px }` 이라 **명세와 2px 다릅니다**(오너 확정 2026-09-02) —
        //     같은 블록에 서는 등급·그룹 배지가 20 이라 18 로 두면 셋이 어긋나 보입니다.
        height: `${AI_VERDICT_BOX.height}px`,
        background: v.tone && v.bgAlpha > 0 ? hexA(v.tone, v.bgAlpha) : 'transparent',
        color: v.fg,
        // ⚠ lineHeight 를 1 로 누르지 마세요 — 줄 상자(12/16)가 높이 20 안에서 가운데 서야 합니다.
        ...TYPE.caption1, fontWeight: v.weight,
        cursor: interactive ? 'pointer' : 'default',
        transition: `color ${MO.fast} ${MO.standard}, box-shadow ${MO.fast} ${MO.standard}`,
        ...style,
      }}
    >
      {label || (r ? r.label : v.label)}
    </span>
  );
}
