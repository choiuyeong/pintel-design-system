/**
 * Pintel DS 공용 컴포넌트 — ContextMenu (id: present-menu)
 * 이 파일이 단일 출처입니다. 화면에서 import 해 재사용하세요(재작성 금지).
 * 문서/ MCP code 는 gen-component-code.mjs 가 이 파일에서 생성합니다.
 */
import { useState, useRef, useEffect } from 'react';
import { SP, T, W, TYPE, Z, R, STATE, SEM, MO, MO_MS } from '../data/tokens';
import { useExitAnim } from './useExitAnim';
import { Icon } from '../components/icons';

// 우클릭 컨텍스트 메뉴 — 커서 위치에 열리는 동작 목록
// 아이콘·순서는 Figma "Component 24"(783:1750) videoContext 세트를 따른다.
const ITEMS = [
  { label: '영상 분석 설정', icon: 'settings' },
  { label: '카메라 연동 분석 설정', sepAfter: true, icon: 'settings_video_camera' },
  { label: '선택 영상 재연결', icon: 'replace_video' },
  { label: '카메라 연결 테스트', sepBefore: true, icon: 'automation' },
  { label: '카메라 웹 연결', icon: 'language' },
  { label: '카메라 점검모드로 전환', icon: 'flip_camera_ios' },
];
const item = (extra) => ({ display: 'flex', alignItems: 'center', gap: SP[8], padding: `7px ${SP[12]}`, ...TYPE.caption1, color: '#d4d4d8', cursor: 'pointer', whiteSpace: 'nowrap', ...extra });

export function ContextMenu() {
  const [menu, setMenu] = useState(null); // { x, y }
  const [pinned, setPinned] = useState(false);
  const menuRef = useRef(null);
  // 열릴 때 첫 항목으로 포커스를 옮깁니다 — 메뉴가 떴는데 포커스가 뒤에 남아 있으면
  //   키보드 사용자에게는 아무 일도 일어나지 않은 것과 같습니다.
  useEffect(() => {
    if (!menu || !menuRef.current) return;
    const first = menuRef.current.querySelector('[role="menuitem"]');
    if (first) first.focus();
  }, [menu]);
  // 방향키로 순환하고 Escape 로 닫습니다(WAI-ARIA 메뉴 패턴). Tab 은 쓰지 않습니다 —
  //   메뉴 안에서 Tab 을 돌리면 메뉴 밖으로 나가 버립니다.
  const onMenuKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); setMenu(null); return; }
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])];
    if (!items.length) return;
    const cur = items.indexOf(document.activeElement);
    const go = (i) => { e.preventDefault(); items[(i + items.length) % items.length].focus(); };
    if (e.key === 'ArrowDown') go(cur + 1);
    else if (e.key === 'ArrowUp') go(cur - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(items.length - 1);
  };
  // 퇴장 모션 — 닫히면 `menu` 가 null 이 되어 좌표가 사라지므로 **마지막 위치를 붙잡아** 둡니다.
  //   그러지 않으면 퇴장하는 동안 그릴 좌표가 없어 애니메이션이 재생되지 않습니다.
  const lastMenu = useRef(null);
  if (menu) lastMenu.current = menu;
  const { render: panelRender, closing } = useExitAnim(Boolean(menu), MO_MS.normal);
  const at = menu || lastMenu.current;

  const openAt = (e) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ x: Math.min(e.clientX - r.left, r.width - 224), y: Math.min(e.clientY - r.top, r.height - 250) });
  };
  return (
    <div onContextMenu={openAt} onClick={() => setMenu(null)} style={{ position: 'relative', height: '100%' }}>
      {panelRender && at && (
        <div
          ref={menuRef}
          // 접근성 — 전에는 항목이 `<div onClick>` 뿐이라 키보드로 열 수도, 고를 수도 없었습니다.
          //   role="menu" + 항목 role="menuitem" 에 **열릴 때 첫 항목으로 포커스를 옮기고**(useEffect)
          //   방향키로 순환, Escape 로 닫습니다(WAI-ARIA 메뉴 패턴).
          //   항목의 tabIndex 는 -1 입니다 — 메뉴는 Tab 이 아니라 방향키로 도는 자리입니다.
          role="menu"
          aria-label="영상 컨텍스트 메뉴"
          onKeyDown={onMenuKey}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute', left: at.x, top: at.y,
            // 레이어·모서리를 공용 토큰으로 — 전에는 zIndex 40 · borderRadius 8 이 숫자로 박혀 있어
            //   Z 축(dropdown 1000)과 어긋났고 검사도 숫자 리터럴은 잡지 못했습니다.
            zIndex: Z.dropdown, borderRadius: R[8],
            width: 216, background: '#1E2229', border: '1px solid #2c3540',
            boxShadow: SEM.shadow.overlay, padding: `${SP[4]} 0`, overflow: 'hidden',
            // 등장 모션 — 공용 Select 와 **같은 패턴**입니다(index.css 의 pds-menu-in).
            //   전에는 이 메뉴만 애니메이션이 없어 툭 나타났습니다. 같은 역할(떠오르는 메뉴 패널)의
            //   공용이 서로 다르게 동작하면 그것이 축을 만든 이유가 무색해집니다.
            //   ⚠ 시간·곡선을 여기 리터럴로 적지 마세요 — MO 토큰이라야 check:motion 이 봅니다.
            // Seed 모션: 매크로(면이 나타나고 사라지는) 모션은 **등장·퇴장 곡선이 다릅니다.**
            //   길이는 둘 다 MO.normal 이고 비대칭을 만드는 것은 곡선입니다(MO.enter / MO.exit).
            animation: `pds-menu-${closing ? 'out' : 'in'} ${MO.normal} ${closing ? MO.exit : MO.enter} both`,
            pointerEvents: closing ? 'none' : undefined,
            '--pds-menuitem-ring': STATE.focusColor,
          }}>
          <div
            className="pds-menuitem" role="menuitem" tabIndex={-1}
            onClick={() => { setPinned((v) => !v); setMenu(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPinned((v) => !v); setMenu(null); } }}
            style={item({ color: '#ffd699', fontWeight: W.bold, borderBottom: '1px solid #2c3540' })}>
            <span style={{ width: 14, height: 14, flexShrink: 0, display: 'inline-flex' }}><Icon name="keep" size={14} color={T.cautionary} /></span>
            {pinned ? '고정 해제' : '고정'}
          </div>
          {ITEMS.map((m) => (
            <div
              key={m.label}
              className="pds-menuitem" role="menuitem" tabIndex={-1}
              onClick={() => setMenu(null)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMenu(null); } }}
              style={item({ ...(m.sepBefore ? { borderTop: '1px solid #2c3540' } : {}), ...(m.sepAfter ? { borderBottom: '1px solid #2c3540' } : {}) })}>
              <span style={{ width: 14, height: 14, flexShrink: 0, display: 'inline-flex' }}><Icon name={m.icon} size={14} color="#8a8a92" /></span>
              {m.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
