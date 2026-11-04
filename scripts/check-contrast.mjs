/**
 * WCAG 대비 검사 — 디자인 시스템에서 실제 쓰이는 "텍스트 × 배경" 조합을 검증합니다.
 *   실행:  node scripts/check-contrast.mjs   (또는 npm run check:contrast)
 *
 * critical=true 조합이 AA(일반 4.5 / 큰 텍스트 3.0)를 통과하지 못하면 종료코드 1(=CI 실패).
 * placeholder·disabled 처럼 의도적으로 낮은 대비는 critical=false(정보성)로 둡니다.
 */
import { contrastRatio, wcagLevel } from '../src/data/contrast.js';
import { badgeToneFg, BADGE_TONE } from '../src/data/badge.js';
import { COLOR_NEUTRAL, T, SEM } from '../src/data/tokens.js';
// 배지 채움/글자색은 공용이 단일 출처다 — 여기에 hex 를 다시 적으면 공용을 고쳐도 검사는 옛 값을 본다.
import { EVENT_BADGE_SEV } from '../src/data/event-severity.js';
import { AI_VERDICT } from '../src/data/ai-verdict.js';

const N = Object.fromEntries(COLOR_NEUTRAL.map((c) => [c.key, c.value]));

// AI 판정 배지는 **반투명 채움** 위에 글자를 올린다 — 글자를 표면색과 바로 견주면
//   실제로 눈에 닿는 배경보다 어두운 값을 재게 되어 대비를 과소평가한다.
//   그래서 채움을 표면에 합성한 실제 배경을 만들어 그 위에서 잰다.
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const over = (base, tint, a) => {
  if (!tint || !a) return base;
  const b = rgb(base), t = rgb(tint);
  return '#' + b.map((v, i) => Math.round(v * (1 - a) + t[i] * a).toString(16).padStart(2, '0')).join('');
};
// 배지가 놓이는 표면 — 이벤트 카드·표 행 모두 패널(neutral10) 계열이다.
const AI_SURFACE = COLOR_NEUTRAL.find((c) => c.key === 'neutral10').value;

// { label, fg, bg, large?, critical? } — critical 기본 true
const CASES = [
  // 본문·라벨 텍스트 × 다크 표면(패널/카드/딥)
  { label: '기본 텍스트(neutral90) / 패널(neutral10)', fg: N.neutral90, bg: N.neutral10 },
  { label: '본문 텍스트(neutral80) / 패널(neutral10)', fg: N.neutral80, bg: N.neutral10 },
  { label: '본문 텍스트(neutral80) / 카드(neutral15)', fg: N.neutral80, bg: N.neutral15 },
  { label: '본문 텍스트(neutral80) / 딥 배경(neutral5)', fg: N.neutral80, bg: N.neutral5 },
  { label: '보조 텍스트(neutral70) / 패널(neutral10)', fg: N.neutral70, bg: N.neutral10 },
  { label: '보조 텍스트(neutral70) / 카드(neutral15)', fg: N.neutral70, bg: N.neutral15 },
  // 의도적으로 낮은 대비(정보성) — placeholder/disabled
  { label: '플레이스홀더/비활성(neutral60) / 패널(neutral10)', fg: N.neutral60, bg: N.neutral10, critical: false },
  { label: '약한 텍스트(neutral50) / 패널(neutral10)', fg: N.neutral50, bg: N.neutral10, critical: false },
  // 상태색 텍스트 × 다크 표면
  { label: '성공(positive) / 카드(neutral15)', fg: T.positive, bg: N.neutral15 },
  { label: '주의(cautionary) / 카드(neutral15)', fg: T.cautionary, bg: N.neutral15 },
  { label: '위험(error) / 카드(neutral15)', fg: T.error, bg: N.neutral15 },
  // Primary — 버튼/강조
  { label: '버튼 텍스트(#FFFFFF) / Primary(#0066FF)', fg: '#FFFFFF', bg: T.primary },
  { label: 'Primary 텍스트/아이콘(#0066FF) / 패널(neutral10)', fg: T.primary, bg: N.neutral10, large: true },
  { label: 'PrimaryStrong 링크(#3385FF) / 패널(neutral10)', fg: T.primaryStrong, bg: N.neutral10 },
  // 이벤트 배지(선별관제 3밴드) — **채움 배경 위 글자**. 영상 위에서 등급을 읽는 자리라 관제 정보의 1급 전달자다.
  //   이 조합이 목록에 없어서 흰 글자 2.97:1 이 오래 안 잡혔다(check:all 은 계속 "critical 실패 0" 이라고 답했다).
  //   ⚠ 지금은 critical:false 다 — 글자색을 어둡게 할지(공용 팔레트는 그대로) 사람이 정해야 하는 지점이라
  //      게이트로 올리면 결정 전에 빌드가 멈춘다. 결정 뒤 critical 을 지워(=true) 게이트로 승격할 것.
  { label: '배지 글자(EventBadge.danger.tx) / 위험 채움(#F0436A)', fg: EVENT_BADGE_SEV.danger.tx, bg: EVENT_BADGE_SEV.danger.token, critical: false },
  { label: '배지 글자(EventBadge.warning.tx) / 경고 채움(#C9847A)', fg: EVENT_BADGE_SEV.warning.tx, bg: EVENT_BADGE_SEV.warning.token, critical: false },
  { label: '배지 글자(EventBadge.caution.tx) / 주의 채움(#F5EFE0)', fg: EVENT_BADGE_SEV.caution.tx, bg: EVENT_BADGE_SEV.caution.token, critical: false },
  // 등급 띠(선별관제 28px 세로 띠) — **배지와 같은 채움 위 같은 글자**인데 목록에 없었다.
  //   배지만 2026-08-19 에 tx 로 옮기고 띠는 화면에서 `isLight()` 로 흰/검을 다시 골라,
  //   위험 3.67 · 경고 2.97 이 **띠에만** 남아 있었다(2026-09-30 발견). 이제 공용 SeverityBand 가
  //   정본 tx 를 쓰므로 값은 배지와 같지만, **다시 갈라지면 여기서 잡히도록** 줄을 남긴다.
  //   ⚠ 이 자리에는 글자만이 아니라 **아이콘**도 들어간다 — 비텍스트 대비 기준은 3:1 이다.
  { label: '등급 띠 글자·아이콘 / 위험 채움(#F0436A)', fg: EVENT_BADGE_SEV.danger.tx, bg: EVENT_BADGE_SEV.danger.token, critical: false },
  { label: '등급 띠 글자·아이콘 / 경고 채움(#C9847A)', fg: EVENT_BADGE_SEV.warning.tx, bg: EVENT_BADGE_SEV.warning.token, critical: false },
  { label: '등급 띠 글자·아이콘 / 주의 채움(#F5EFE0)', fg: EVENT_BADGE_SEV.caution.tx, bg: EVENT_BADGE_SEV.caution.token, critical: false },
  // 공용 Badge tone(바탕 = tone 10% · 글자 = tone)을 **등급 위험색**으로 쓴 칩 — 렌더 실측(probe:contrast)에서만 잡히던 것을 정적으로도 냅니다.
  //   밴드 머리 칩 4.24(compliance 44) · 공군NPU 카메라별 목록 머리 3.93 → 2026-10-27 오너 지시로 공용 모양(tone + dot)으로 되돌림 · 렌더 3.82(probe:contrast --click)
  //   → 같은 날 목록 바탕을 어둡게 해(normalAlternative 70%) 계산 약 4.51 — 겨우 통과 → 오너 영역 그림으로 목록이 판과 같은 유리 블록(밝기는 판보다 약 4 낮음)이 되어 렌더 4.04 미달(공용 수정 대기).
  //   — 화면에서 우회하지 않음(DESIGN 「유형별 건수 칩」). 렌더 바탕(유리 사이드바)은 아래 정적 쌍과 달라 그 자리는 probe 로만 잡힙니다.
  //   → 2026-10-27 오너 승인으로 **공용 Badge 에서 고침** — 글자를 liftForContrast 로 흰 쪽으로 올림(위험색은 흰 15% · 채움 · 점은 원색). 이제 critical(래칫):
  //     공용 Badge 와 **같은 모듈**(src/data/badge.js — 기준 면 · 채움 알파 · 글자 함수)에서 읽으므로, 공용 쪽 값이 바뀌어 미달이 되면 여기서 바로 실패합니다.
  { label: '공용 Badge tone 위험 글자(올린 색) / 위험 10% over 떠 있는 카드(기준 면)', fg: badgeToneFg(EVENT_BADGE_SEV.danger.token), bg: over(BADGE_TONE.surface, EVENT_BADGE_SEV.danger.token, BADGE_TONE.fillAlpha), critical: true },
  { label: '공용 Badge tone 위험 글자(올린 색) / 위험 10% over 패널(normalNormal)', fg: badgeToneFg(EVENT_BADGE_SEV.danger.token), bg: over(SEM.background.normalNormal, EVENT_BADGE_SEV.danger.token, BADGE_TONE.fillAlpha), critical: true },
  { label: '공용 Badge tone Primary 글자(올린 색) / Primary 10% over 떠 있는 카드(기준 면)', fg: badgeToneFg(T.primaryStrong), bg: over(BADGE_TONE.surface, T.primaryStrong, BADGE_TONE.fillAlpha), critical: true },
  // AI 판정 배지(VLM) — **옅은 채움 위 밝은 글자**. 원색을 그대로 12px 글자로 쓰면 눈이 아파서
  //   글자에는 밝은 파생값을 쓰는데, 그 파생값이 DS 팔레트에 없으므로 여기서 재는 것이 유일한 검증이다.
  //   ⚠ ai-verdict.js 의 tone·bgAlpha·fg 중 무엇이든 바꾸면 이 4줄이 그대로 답을 준다.
  ...Object.values(AI_VERDICT).map((v) => ({
    label: `AI 판정 배지 「${v.label}」 글자(${v.fg}) / 채움 위 표면`,
    fg: v.fg, bg: over(AI_SURFACE, v.tone, v.bgAlpha),
  })),
  // 컨텍스트 메뉴(우클릭) — 실제 사용값
  { label: '메뉴 항목(#d4d4d8) / 메뉴 패널(#1E2229)', fg: '#d4d4d8', bg: '#1E2229' },
  { label: '메뉴 강조 "고정"(#ffd699) / 메뉴 패널(#1E2229)', fg: '#ffd699', bg: '#1E2229' },
  { label: '메뉴 아이콘(#8a8a92) / 메뉴 패널(#1E2229)', fg: '#8a8a92', bg: '#1E2229', large: true },
];

let failures = 0;
const rows = CASES.map((c) => {
  const critical = c.critical !== false;
  const lvl = wcagLevel(contrastRatio(c.fg, c.bg), { large: c.large });
  const pass = c.large ? lvl.aa : lvl.aa; // wcagLevel이 large 반영
  const mark = pass ? 'AA ✅' : (lvl.aaLarge ? 'AA(large만) ⚠️' : 'FAIL ❌');
  if (!pass && critical) failures += 1;
  return { critical, label: c.label, ratio: lvl.ratio, size: c.large ? 'large' : 'normal', verdict: mark };
});

const pad = (s, n) => String(s).padEnd(n);
console.log('WCAG 대비 검사 (AA: 일반 4.5 / 큰 텍스트 3.0)\n');
console.log(pad('결과', 16) + pad('비율', 8) + pad('크기', 8) + '조합');
console.log('-'.repeat(96));
for (const r of rows) {
  console.log(pad(r.verdict, 16) + pad(r.ratio, 8) + pad(r.size, 8) + r.label + (r.critical ? '' : '  (정보성)'));
}
console.log('-'.repeat(96));
console.log(`\ncritical 실패: ${failures}건`);

if (failures > 0) {
  console.error(`\n❌ AA 미달(critical) ${failures}건 — 색 조합을 조정하거나 텍스트 색을 한 단계 밝게 하세요.`);
  process.exit(1);
} else {
  console.log('\n✅ critical 조합 전부 AA 통과.');
}
