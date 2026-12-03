import { LAYOUT } from './data/tokens';
import { prefersReducedMotion } from './ds/useReducedMotion';
import { useState, useEffect, useTransition, useMemo } from 'react';
import './index.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ComponentDoc from './components/ComponentDoc';
import { Toc } from './components/Toc';
import GetStarted from './components/GetStarted';
import Library from './components/Library';
import AssetViewer from './components/AssetViewer';
import { TIERS } from './data/components';
import { LIBRARY_TEMPLATES } from './data/templates';

function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [overFrame, setOverFrame] = useState(false);   // iframe(Asset 탭) 위 — 부모 창이 안쪽 움직임을 못 들어 조준선이 가장자리에 멈춤 → 숨김(코치 K-112)

  useEffect(() => {
    const onMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    const onMouseOver = (e) => {
      setOverFrame(e.target.tagName === 'IFRAME');
      if (e.target.closest('a, button, .doc-inner-tab, .ds-sidebar-category-title, .header-tab, .ds-sidebar-item, .ds-header-logo, .doc-code-link')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };
    
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseover', onMouseOver);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, []);

  // 모양 — 검지 조준선(가운데 = 가리키는 점): 네 귀퉁이 꺾쇠(검지 박스의 모서리) + 가운데 점 + 십자 눈금 넷.
  //   오너 2026-11-24 「포인터를 좀더 보안 쪽 느낌나는거로 바꿔줘」(직전 11-23 내비게이션 화살표 → 교체) · 모양은 에이전트 해석(오너 확인 전).
  //   관제 화면의 검지 박스와 같은 말(꺾쇠 모서리)이라 「잡아낸다」로 읽히게 했습니다.
  //   누를 수 있는 것 위(hover)에서는 꺾쇠가 안으로 조여 「잠금」 · 청록으로 바뀌고 바깥 고리가 한 바퀴 훑습니다(모션 저감이면 훑지 않음 — index.css).
  return (
    <div
      className={`custom-cursor ${isHovering ? 'hover' : ''}`}
      style={{ left: position.x, top: position.y, ...(overFrame ? { opacity: 0 } : null) }}
    >
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle className="custom-cursor-scan" cx="18" cy="18" r="15" />
        <g className="custom-cursor-brackets">
          <path d="M6 12 V6 H12" />
          <path d="M24 6 H30 V12" />
          <path d="M30 24 V30 H24" />
          <path d="M12 30 H6 V24" />
        </g>
        <g className="custom-cursor-ticks">
          <path d="M18 10 V13.5" />
          <path d="M18 22.5 V26" />
          <path d="M10 18 H13.5" />
          <path d="M22.5 18 H26" />
        </g>
        <circle className="custom-cursor-dot" cx="18" cy="18" r="1.6" />
      </svg>
    </div>
  );
}

// URL 해시(#<tab>/<id>) → 현재 탭·선택 항목 복원(새로고침/딥링크 유지)
function readRoute() {
  const h = (window.location.hash || '').replace(/^#/, '');
  if (!h) return null;
  const i = h.indexOf('/');
  return i === -1 ? { tab: h, id: null } : { tab: h.slice(0, i), id: h.slice(i + 1) || null };
}

// 탭을 열 때 기본으로 여는 문서. **여기 없거나 null 이면 그 탭의 인덱스(갤러리)** 를 보여 줍니다.
//   탭 클릭과 해시 딥링크가 이 표 하나를 봅니다 — 나뉘어 있으면 두 경로가 다른 화면을 엽니다.
const TAB_DEFAULT_DOC = {
  component: null,                                  // 컴포넌트 갤러리
  foundation: 'foundation-overview-default',
  'service-domain': 'selective-overview-default',
  console: 'selective-console-default',             // 카드형 개요가 없다(가이드 문서 4개뿐)
  updates: 'library-changelog',                     // 탭에 화면이 하나뿐 — 갤러리 없이 바로 연다
  library: 'library-login',
  'ai-agent': 'library-ux-agent',
  asset: 'asset-camera-3d',                         // 빌드된 결과물을 iframe 으로 — AssetViewer(2026-12-02)
};

function App() {
  const initialRoute = readRoute();
  const [activeTab, setActiveTab] = useState(initialRoute?.tab || 'get-started');
  const [selectedComponentId, setSelectedComponentId] = useState(initialRoute?.id || null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  // 무거운 화면 마운트를 비긴급 transition으로 처리 → 클릭이 즉시 반응(메인 스레드 블로킹 완화)
  const [, startTransition] = useTransition();
  const selectComponent = (id) => startTransition(() => setSelectedComponentId(id));

  // id → 소속 탭 색인. 도메인 콘솔 가이드처럼 다른 탭 항목(Library 화면 등)을 가리키는 링크가 있어,
  //  id만 바꾸면 탭이 어긋나 빈 화면이 된다. 링크를 누르면 탭까지 함께 전환한다.
  const idTab = useMemo(() => {
    const map = {};
    for (const [tab, tier] of Object.entries(TIERS)) {
      for (const g of tier.groups || []) {
        for (const c of g.categories || []) {
          map[c.id] = tab;
          for (const k of c.children || []) map[k.id] = tab;
        }
      }
    }
    return map;
  }, []);
  const navigateTo = (id) => startTransition(() => {
    const tab = idTab[id];
    if (tab && tab !== activeTab) setActiveTab(tab);
    setSelectedComponentId(id);
  });

  useEffect(() => {
    // 스크롤 주체는 페이지입니다(스크롤바가 창 맨 오른쪽에 서도록) — window 의 스크롤만 봅니다.
    //   전에는 캡처 단계로 안쪽 컨테이너의 스크롤을 주웠는데, 그러면 사이드바·목차가 자기 안에서
    //   조금 움직여도 "맨 위로" 버튼이 뜹니다.
    const handleScroll = () => setShowBackToTop(window.scrollY > 300);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 현재 위치를 URL 해시에 기록 → 새로고침해도 같은 페이지 유지
  useEffect(() => {
    const route = `#${activeTab}${selectedComponentId ? '/' + selectedComponentId : ''}`;
    if (window.location.hash !== route) window.history.replaceState(null, '', route);
  }, [activeTab, selectedComponentId]);

  // 뒤로/앞으로·해시 직접 변경 시 상태 동기화
  useEffect(() => {
    const onHash = () => {
      const r = readRoute();
      if (r) { setActiveTab(r.tab); setSelectedComponentId(r.id); }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // ⚠ **`'smooth'` 를 리터럴로 적지 않습니다.** 전역 CSS 의 `scroll-behavior: auto !important` 는
  //   호출부가 `behavior:'auto'` 일 때만 참조되므로, JS 가 'smooth' 를 지정하면 모션 저감 설정을
  //   그대로 무시합니다(DESIGN.md 「시간 기반 연출은 스스로 묻는다」의 스크롤 판).
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

  const handleTabChange = (tabId) => {
    startTransition(() => {
      setActiveTab(tabId);
      setSelectedComponentId(TAB_DEFAULT_DOC[tabId] || null);
    });
  };

  const isGetStarted = activeTab === 'get-started';
  // 화면 예시 탭 — 제품 화면(1920)을 담으므로 셸·내비가 넓고 목차가 없습니다.
  // ⚠ updates 는 여기 넣지 않습니다 — 렌더러는 Library 를 쓰지만(아래 분기) 내용이 1920 설계
  //   화면이 아니라 문서라서, 다른 문서 탭과 같은 셸(내비 240 · 본문 900 · 목차 200)을 받아야 합니다.
  //   Asset 도 넓은 셸 · 목차 없음 — 담는 것이 화면 전체를 쓰는 완성된 페이지(iframe)라서입니다.
  const isScreenTab = activeTab === 'library' || activeTab === 'ai-agent' || activeTab === 'asset';
  // 탭에 문서가 지정돼 있으면 그것을 엽니다 — **탭 클릭과 딥링크가 같은 표를 봅니다.**
  //   전에는 두 곳이 따로 있어서 `#foundation` 딥링크가 Foundation 문서가 아니라
  //   Components 갤러리를 열었습니다(탭을 클릭하면 안 그랬으므로 눈으로는 안 잡혔습니다).
  const docId = selectedComponentId || TAB_DEFAULT_DOC[activeTab] || null;
  // 인덱스(컴포넌트 갤러리) — 고를 것을 늘어놓는 페이지라 **목차가 없습니다.**
  //   Seed 도 /components 에서 목차 열을 0 으로 접고 본문이 그 폭을 씁니다(격자 실측: 184·240·1312·0·184).
  //   목차에 담을 것이 없는데 200 을 비워 두면 본문만 좁아집니다 — 카드가 한 줄에 덜 들어갑니다.
  const isIndexPage = !isScreenTab && !isGetStarted && !docId;

  return (
    // 레이아웃 변수 — 문서 탭은 Seed 실측 치수(셸 1540 · 내비 216 · 콘텐츠 900 · 목차 200),
    //   Library·AI Agent 는 1920 설계 화면을 담아야 해서 넓은 셸(2362)과 넓은 내비(280)를 씁니다.
    //   변수를 app-layout 에 두는 이유: 헤더와 본문이 **형제**라서, 한쪽에만 두면 다른 쪽이 못 읽습니다
    //   (CSS 변수는 아래로만 흐릅니다). 여기 두면 둘 다 상속받아 로고와 사이드바가 같은 선에 섭니다.
    <div className="app-layout" style={{
      '--ds-shell-max': isScreenTab ? LAYOUT.shellMax : LAYOUT.docs.shell,
      '--ds-shell-gutter': LAYOUT.shellGutterMin,
      '--ds-nav-w': LAYOUT.docs.nav,
      '--ds-toc-w': isScreenTab || isIndexPage ? '0px' : LAYOUT.docs.toc,
      // 화면 탭은 'none' 대신 **셸 폭**을 넣습니다 — none 은 전환되지 않아 폭이 튑니다.
      //   셸 폭보다 큰 캡은 실효가 없으므로 none 과 결과가 같고, max-width 전환은 살아납니다.
      '--ds-content-max': isScreenTab ? LAYOUT.shellMax : (isIndexPage ? LAYOUT.docs.index : LAYOUT.docs.content),
      '--ds-read-max': LAYOUT.readWidth,
      '--ds-header-h': LAYOUT.docsHeader,
    }}>
      <CustomCursor />
      <Header activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="app-body">
        {(!isGetStarted || selectedComponentId) && (
          <Sidebar
            activeTier={activeTab}
            selectedId={docId}
            onSelect={selectComponent}
          />
        )}
        {/* 스크롤 주체 — 본문과 목차를 함께 감쌉니다. 목차 오른쪽(셸 맨 오른쪽)에 스크롤바가 섭니다.
            .ds-main 이 스크롤하면 스크롤바가 본문과 목차 **사이**에 생깁니다. */}
        <div className="ds-scroll">
        {isGetStarted && !selectedComponentId ? (
          <GetStarted onNavigate={selectComponent} onTabChange={handleTabChange} onOpen={navigateTo} />
        ) : activeTab === 'asset' ? (
          <AssetViewer componentId={docId} />
        ) : activeTab === 'library' || activeTab === 'ai-agent' || (activeTab === 'updates' && LIBRARY_TEMPLATES[docId]) ? (
          // selectedComponentId 가 아니라 docId — 해시 딥링크(#updates 등)는 id 없이 들어와
          //   selectedComponentId 가 null 이고, null 이면 Library 가 조용히 library-login 으로 폴백합니다.
          //   docId 는 TAB_DEFAULT_DOC 를 이미 합친 값이라 탭 클릭과 딥링크가 같은 화면을 엽니다.
          // updates 는 두 렌더러를 나눠 씁니다 — 업데이트 노트는 Library 화면(library-changelog),
          //   Coverage 는 문서(COMPONENT_DOCS)라 ComponentDoc 이 그립니다. 판정 기준은 id 가
          //   Library 공용 목록(LIBRARY_TEMPLATES)에 있는가입니다(탭 이름 하드코딩보다 데이터가 정확합니다).
          <Library componentId={docId} onNavigate={navigateTo} />
        ) : (
          <ComponentDoc componentId={docId} activeTier={activeTab} onNavigate={navigateTo} />
        )}
        {/* 목차 — **항상 마운트**합니다(폭이 애니메이션으로 접히려면 요소가 있어야 합니다).
            화면 탭에서는 --ds-toc-w 가 0 이 되고 enabled=false 로 제목도 읽지 않습니다.
            routeKey 로 라우트가 바뀔 때 제목을 다시 읽습니다. */}
        <Toc routeKey={`${activeTab}/${selectedComponentId || ''}`} enabled={!isScreenTab && !isIndexPage} />
        </div>
      </div>

      <button 
        className={`back-to-top ${showBackToTop ? 'visible' : ''}`} 
        onClick={scrollToTop}
        aria-label="Back to top"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </button>
    </div>
  );
}

export default App;
