import { T, W, TYPE, SP, R } from '../data/tokens';
import { FS01_COLORS } from '../data/fast-search-01.js';

// 고속검색_02 · _03 · _04 가 함께 쓰는 작은 부품 — 화면마다 결(색 · 모서리)만 다르고 뜻은 같은 것 셋입니다. 결은 부르는 쪽이 넘깁니다.
//   사진 칸은 Fs04Photo(FastSearch04.jsx), 옷차림 그림은 FsFigure(FastSearch01.jsx)에 있습니다.

// 옷 색 표시 — 색 이름 글자와 늘 함께 씁니다(색만으로 말하지 않음). square = 네모 칩 · line = 가장자리 선 색 · inside = 칩 안쪽 선 색.
export function FsSwatch({ name, size = 12, square = false, line, inside }) {
  const hex = FS01_COLORS.find((c) => c.name === name)?.hex;
  return <span aria-hidden="true" style={{ flex: 'none', width: size, height: size, borderRadius: square ? R[2] : R.full, boxSizing: 'border-box', background: hex, border: line ? `1px solid ${line}` : 'none', boxShadow: inside ? `inset 0 0 0 2px ${hex}, inset 0 0 0 3px ${inside}` : 'none' }} />;
}

// 누르면 켜지고 꺼지는 고르기 — 뼈대(눌림 상태 · 초점 링)만 갖고, 모양은 look(on) 이 정합니다.
export function FsPick({ on, onClick, look, children, ...more }) {
  return <button type="button" aria-pressed={on} className="pds-focus" onClick={onClick} {...more} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: SP[6], padding: 0, boxSizing: 'border-box', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: T.font, ...TYPE.label2, whiteSpace: 'nowrap', ...look(on) }}>{children}</button>;
}

// 키 안내 — 키 + 하는 일. keyStyle · labelStyle 이 결을 정합니다.
export function FsKeyHint({ keys, label, keyStyle, labelStyle }) {
  return <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'baseline', gap: SP[6], ...TYPE.caption1, whiteSpace: 'nowrap', ...labelStyle }}><b style={{ fontWeight: W.bold, ...keyStyle }}>{keys}</b>{label}</span>;
}
