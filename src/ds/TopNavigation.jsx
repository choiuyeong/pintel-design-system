/**
 * Pintel DS 공용 컴포넌트 — Top navigation (id: nav-top)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useState } from 'react';
import { T, SP, R, W, CH, TYPE, SEM, LAYOUT, Z } from '../data/tokens';
import { Button } from './Button.jsx';
import { Radio } from './Radio.jsx';
import { ActionArea } from './ActionArea.jsx';
import { Notice } from './Notice.jsx';

/**
 * PREVAX 전 화면이 공유하는 **상단 타이틀바 크롬**.
 *
 * ⚠ **이미 46개 화면이 쓰고 있던 것을 여기로 옮긴 것입니다** — 새로 만든 공용이 아닙니다.
 *   전에는 `src/components/Library.jsx`(화면 파일) 안에 있었고, 그래서
 *     · Progress Board 의 React 열이 **Not Ready** 로 나왔고(정본 목록에 없으니까),
 *     · MCP `get_component('nav-top')` 이 **공용 코드를 주지 못했습니다.**
 *   구현은 있는데 「공용이 아니었던」 상태였습니다. 코드는 그대로 옮겼습니다 — 시각 변경 없음.
 *   ⚠ `Library.jsx` 는 호환을 위해 이 파일에서 받아 **다시 내보냅니다.** 46곳을 한 번에 고치지
 *     않으려는 것이고, 새 화면은 `src/ds` 에서 바로 가져오세요.
 *
 * ⚠ 새 화면에서 **상단 바를 다시 그리지 마세요.** 이 크롬이 제품의 정체성이라 조금만 달라도
 *   「다른 프로그램」처럼 보입니다(문서 usage 의 지시이기도 합니다).
 *
 * ⚠ 화면 안 콘텐츠 전환은 이 컴포넌트가 아니라 **탭(PrevaxTabBar)·Category** 가 합니다.
 *
 * ⚠ 높이는 `LAYOUT.shell.titleBar`(40)입니다 — 숫자를 적지 마세요. 탭바(32)·툴바(44)도 같은 곳에 있습니다.
 *
 * @param {string}    datetime        우측에 표시할 현재 시각 문자열
 * @param {string}    warning         중앙 경고 배너 문구. 빈 값이면 배너를 감춥니다.
 * @param {object}    away            자리 비움 상태(대리 관제사 정보). 있으면 복귀 안내가 뜹니다.
 * @param {function}  onApplyAway     자리 비움 적용 콜백
 * @param {function}  onRestore       복귀 콜백
 * @param {ReactNode} landing         좌측 브랜드 영역을 대체할 내용(시작 화면용). 기본 null.
 * @param {boolean}   defaultUserMenu 계정 메뉴를 처음부터 펼친 상태로 둘지(문서·목업용). 기본 false.
 */
/** 창 컨트롤(— ▢ ✕) 글자 스타일 — 타이틀바 전용이라 같이 옮겼습니다. */
const prevaxWinBtn = { fontSize: '12px', color: SEM.label.secondary, cursor: 'pointer', lineHeight: 1 };

const AWAY_OPERATORS = [
  { name: '박민지', initial: '박', dept: '담당 8대 · 2지역' },
  { name: '이수진', initial: '이', dept: '담당 6대 · 3지역' },
  { name: '정하늘', initial: '정', dept: '담당 5대 · 1지역' },
];

function AwayModal({ onClose, onApply }) {
  const [sel, setSel] = useState(AWAY_OPERATORS[0].name);
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: Z.modal, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: SP[16] }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '440px', maxWidth: '100%', background: '#1d1d22', border: `1px solid ${SEM.line.solidAlternative}`, borderRadius: R[12], boxShadow: '0 32px 80px rgba(0,0,0,0.7)', overflow: 'hidden', fontFamily: T.font }}>
        {/* 헤더 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[16]} ${SP[16]} ${SP[12]}` }}>
          <span style={{ display: 'inline-flex', color: T.cautionary }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M2.5 20c0-3.3 2.7-5.3 6.5-5.3s6.5 2 6.5 5.3" /><circle cx="18" cy="7" r="2.2" /><path d="M21.5 20c0-2.4-1.3-4-3.5-4.4" /></svg>
          </span>
          <span style={{ ...TYPE.label1, fontWeight: W.bold, color: '#fff' }}>대신 받을 관제사 선택</span>
        </div>
        {/* 설명 */}
        <div style={{ padding: `0 ${SP[16]} ${SP[12]}` }}>
          <p style={{ ...TYPE.caption1, color: SEM.label.assistive, lineHeight: 1.6, margin: 0 }}>
            자리를 비우는 동안 <b style={{ color: SEM.label.normal, fontWeight: W.semibold }}>김서연</b> 담당 카메라의 이벤트를 대신 볼 관제사 한 명을 고르세요. 지금 <b style={{ color: SEM.label.normal, fontWeight: W.semibold }}>근무 중</b>(접속 + 담당 카메라 권한)인 관제사만 보입니다.
          </p>
          <p style={{ ...TYPE.caption2, color: SEM.label.faint, lineHeight: 1.6, margin: `${SP[4]} 0 0` }}>
            지금 활동 중(응답 확인)인 관제사만 보입니다 — 접속만 하고 사라진(유령) 세션은 제외합니다.
          </p>
        </div>
        {/* 관제사 목록 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP[8], padding: `0 ${SP[16]}` }}>
          {AWAY_OPERATORS.map((op) => {
            const on = sel === op.name;
            return (
              <div key={op.name} onClick={() => setSel(op.name)} style={{ display: 'flex', alignItems: 'center', gap: SP[12], padding: `${SP[12]}`, borderRadius: R[8], cursor: 'pointer', border: `1px solid ${on ? T.primary : '#2a2a30'}`, background: on ? 'rgba(0,102,255,0.12)' : 'transparent' }}>
                {/* 공용 Radio — 이전에는 이 모달이 원을 직접 그려 통계 보고서와 미선택 테두리가 달랐습니다(1.5px vs 2px). */}
                <Radio name="away-operator" size="sm" checked={on} onChange={() => setSel(op.name)} ariaLabel={op.name} />
                <span style={{ width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0, background: SEM.line.border, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...TYPE.caption1, fontWeight: W.bold, color: SEM.label.neutral }}>{op.initial}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...TYPE.label2, fontWeight: W.semibold, color: '#fff' }}>{op.name}</div>
                  <div style={{ ...TYPE.caption2, color: SEM.label.secondary }}>{op.dept}</div>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP[4], flexShrink: 0 }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: T.positive }} />
                  <span style={{ ...TYPE.caption1, fontWeight: W.medium, color: '#4ade80' }}>근무 중</span>
                </span>
              </div>
            );
          })}
        </div>
        {/* 푸터 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[16]}`, marginTop: SP[4] }}>
          <ActionArea
            hint="근무 중 관제사가 없으면 목록이 비고 안내가 표시됩니다"
            confirm={{ label: '적용', onClick: () => { if (onApply) onApply(sel); onClose(); } }}
            cancel={{ label: '취소', onClick: onClose }}
            style={{ flex: 1, minWidth: 0 }}
          />
        </div>
      </div>
    </div>
  );
}

export function PrevaxTitleBar({ datetime, warning = '3개 카메라 비활성화', away, onApplyAway, onRestore, landing = null, defaultUserMenu = false }) {
  const [userMenu, setUserMenu] = useState(defaultUserMenu);
  const [awayModal, setAwayModal] = useState(false);
  const MIc = ({ d, color }) => (
    <span style={{ width: '15px', height: '15px', flexShrink: 0, display: 'inline-flex', color: color || '#8a8a92' }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
    </span>
  );
  const item = { display: 'flex', alignItems: 'center', gap: SP[8], padding: `${SP[8]} ${SP[12]}`, ...TYPE.caption1, color: SEM.label.neutral, cursor: 'pointer', whiteSpace: 'nowrap' };
  const hov = (e, on) => { e.currentTarget.style.background = on ? 'rgba(255,255,255,0.05)' : 'transparent'; };
  return (
    <div style={{ position: 'relative', height: LAYOUT.shell.titleBar, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${SP[12]}`, background: SEM.background.elevatedAlternative, borderBottom: '1px solid #000' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP[8], minWidth: 0, flex: 1 }}>
        {/* 제목 막대 로고 = 육각 P(public/brand/favicon-hex.svg — 탭 아이콘 · 로그인 로고와 같은 파일 하나) — 오너 2026-11-26 제목 막대 그림(파란 원 + PREVAX) + 「여기에도 다 적용해줘」.
            전에는 파란 그라디언트 원(16)이었습니다. 옆 글자가 이름을 말하므로 alt 는 비웁니다(장식). ⚠ 파일 경로라 이 코드를 다른 곳으로 옮기면 그림 파일도 같이 옮겨야 합니다 —
            SVG 를 여기 다시 적지 않은 이유는 값이 두 곳이 되기 때문입니다(그라디언트를 하루에 세 번 고쳤습니다). WPF(xaml/components/PintelDsTopNavigation.xaml)는 로고 없이 글자만입니다.
            ⚠ 이 표식은 조합(파랑 바탕 · 육각 안 P)을 남의 표식에서 가져왔고 주인 · 상표는 알아보지 않았습니다(public/brand/README.md). 제품(WPF)으로 옮길 때 이 파일을 따라 옮기지 말고 회사 로고 자산을 쓰세요 — 제품에 설지는 오너 결정 대기(favicon-hex ⓕ). */}
        <img src="/brand/favicon-hex.svg" alt="" style={{ width: '16px', height: '16px', flexShrink: 0 }} />
        <span style={{ fontSize: '13px', fontWeight: W.bold, color: '#fff' }}>PREVAX 4</span>
        <span style={{ fontSize: '12px', color: SEM.label.disable, whiteSpace: 'nowrap' }}>| 마스터 ( 최고 관리자 )</span>
      </div>
      {/* 전역 경고 — 공용 Notice(feedback-notice). 알약 크롬·아이콘·조치 버튼을 여기서 다시 그리지 않습니다. */}
      {warning ? (
        <Notice variant="capsule" action="관리">{warning}</Notice>
      ) : <span style={{ flexShrink: 0 }} />}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: SP[12], fontSize: '12px', color: '#bdbdc4', flex: 1 }}>
        <span style={{ display: 'inline-flex', gap: SP[4] }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: T.positive }} />
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: T.positive }} />
        </span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{datetime}</span>
        <span style={{ cursor: 'pointer' }}>한국어 ▾</span>
        {/* 계정 메뉴 트리거 */}
        {/* ⚠ 전에는 `(() => ...) ? 'button' : undefined` 처럼 **늘 참인 식**으로 role·tabIndex 를
            달고 있었습니다(자동 교정의 흔적). 값은 맞았지만 읽는 사람을 헷갈리게 해 풀어 적었습니다.
            `pds-focus` 는 링만 주는 공용 클래스입니다 — 여기엔 전용 상태가 없어 새 클래스를 만들지 않습니다. */}
        <span
          className="pds-focus"
          onClick={() => setUserMenu((v) => !v)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setUserMenu((v) => !v); } }}
          title="계정" style={{ ...prevaxWinBtn, display: 'inline-flex', alignItems: 'center', color: away ? T.cautionary : userMenu ? T.primary : T.primaryStrong }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6.5 8-6.5s8 2.5 8 6.5" /></svg>
        </span>
        <span style={{ display: 'inline-flex', gap: SP[12], marginLeft: SP[4] }}>
          <span style={prevaxWinBtn}>—</span><span style={prevaxWinBtn}>▢</span><span style={prevaxWinBtn}>✕</span>
        </span>
      </div>
      {/* 밖을 눌러 닫는 판. **팝업을 열린 채로 시작하는 화면에는 두지 않습니다** —
          position:fixed 라 미리보기 프레임을 넘어 문서 페이지 전체를 덮습니다(verify:screen 의
          호버 함정·잘림 지적 2건이 같은 원인이었습니다). 눌러서 여는 경우에는 잠깐이라 무해합니다. */}
      {userMenu && !defaultUserMenu && <div onClick={() => setUserMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: Z.overlayBackdrop }} />}
      {userMenu && (
        <div style={{ position: 'absolute', top: '42px', right: '48px', zIndex: Z.popover, width: '230px', background: '#1d1d22', border: `1px solid ${SEM.line.solidAlternative}`, borderRadius: R[8], boxShadow: '0 18px 48px rgba(0,0,0,0.6)', padding: `${SP[4]} 0`, overflow: 'hidden' }}>
          {away ? (
            <div style={item} className="pds-focus" role="menuitem" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setUserMenu(false); if (onRestore) onRestore(); } }} onMouseEnter={(e) => hov(e, true)} onMouseLeave={(e) => hov(e, false)} onClick={() => { setUserMenu(false); if (onRestore) onRestore(); }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: T.positive, flexShrink: 0, boxShadow: `0 0 5px ${T.positive}` }} />
              <MIc d={<><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" /></>} color={T.positive} />
              <span style={{ flex: 1, color: '#9fe9b8', fontWeight: W.medium }}>근무 중으로 전환</span>
              <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>자리 비움 해제</span>
            </div>
          ) : (
            <div style={item} className="pds-focus" role="menuitem" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setUserMenu(false); setAwayModal(true); } }} onMouseEnter={(e) => hov(e, true)} onMouseLeave={(e) => hov(e, false)} onClick={() => { setUserMenu(false); setAwayModal(true); }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: T.cautionary, flexShrink: 0, boxShadow: `0 0 5px ${T.cautionary}` }} />
              <MIc d={<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c0-3 2.4-4.8 5.5-4.8s5.5 1.8 5.5 4.8" /><circle cx="17.5" cy="7" r="2" /></>} color={T.cautionary} />
              <span style={{ flex: 1, color: T.cautionary, fontWeight: W.medium }}>자리 비움</span>
              <span style={{ ...TYPE.caption2, color: SEM.label.faint }}>대신 받을 사람 선택</span>
            </div>
          )}
          {/* 시작 화면 — 라벨 왼쪽 · 값 오른쪽 한 줄. 자리 비움 행과 같은 조판입니다.
              ⚠ `›`(하위 메뉴 화살표)를 두지 않습니다 — 옆으로 펼치지 않고 **창이 열리므로**
                 거짓 신호가 됩니다(자리 비움도 어포던스 없이 창을 띄웁니다 — 제품 관례).
              ⚠ 미설정 값의 괄호 안은 **설명이 아니라 값**입니다: 지우면 「그래서 어디로 가나」를
                 못 압니다. 제품 선례가 있습니다(settingmain:t_layer_global = 기본값(전역)).
                 괄호 앞 공백 없음도 그 선례를 따른 것입니다. */}
          {landing && (
            <div
              style={{ ...item, borderTop: `1px solid ${SEM.line.border}` }}
              onMouseEnter={(e) => hov(e, true)} onMouseLeave={(e) => hov(e, false)}
              onClick={() => { setUserMenu(false); if (landing.onSelect) landing.onSelect(); }}
            >
              <MIc d={<><path d="M3 5.5h18v11H3z" /><path d="M8 20h8" /><path d="M12 16.5V20" /></>} />
              <span style={{ flex: 1 }}>시작 화면</span>
              {/* 색 축은 하나뿐입니다 — 배지·굵기·아이콘 색을 더하지 않습니다.
                  위계는 값이 있느냐 없느냐로만 냅니다. */}
              <span style={{ ...TYPE.caption2, color: landing.value ? SEM.label.normal : SEM.label.assistive }}>
                {landing.value || '기본값(선별관제)'}
              </span>
            </div>
          )}
          <div style={item} onMouseEnter={(e) => hov(e, true)} onMouseLeave={(e) => hov(e, false)} onClick={() => setUserMenu(false)}>
            <MIc d={<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /></>} />
            <span>사용자 정보 편집</span>
          </div>
          <div style={{ ...item, borderTop: `1px solid ${SEM.line.border}` }} onMouseEnter={(e) => hov(e, true)} onMouseLeave={(e) => hov(e, false)} onClick={() => setUserMenu(false)}>
            <MIc d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>} />
            <span>로그아웃</span>
          </div>
        </div>
      )}
      {awayModal && <AwayModal onClose={() => setAwayModal(false)} onApply={onApplyAway} />}
    </div>
  );
}
