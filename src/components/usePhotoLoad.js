import { useEffect, useState } from 'react';

// 사진 파일 하나가 떴는지 — 'none'(경로 없음) · 'loading' · 'ready' · 'error'.
//   왜: 배경 그림(backgroundImage)은 못 불러와도 아무 신호가 없어 자리가 그냥 비었습니다(고속검색_01 · 오너 2026-12-23 「이미지가 … 안될때 스켈레톤도 적용되어있는거지?」).
//   한 번 뜬 파일은 기억해 같은 사진을 쓰는 칸이 다시 깜빡이지 않습니다. 못 불러온 파일은 칸이 새로 설 때 다시 시도합니다.
const seen = new Map();

export function usePhotoLoad(url) {
  const [, redraw] = useState(0);
  useEffect(() => {
    if (!url || seen.get(url) === 'ready') return undefined;
    let live = true;
    const done = (s) => () => { seen.set(url, s); if (live) redraw((n) => n + 1); };
    const img = new Image();
    img.onload = done('ready');
    img.onerror = done('error');
    img.src = url;
    return () => { live = false; };
  }, [url]);
  return url ? seen.get(url) ?? 'loading' : 'none';
}
