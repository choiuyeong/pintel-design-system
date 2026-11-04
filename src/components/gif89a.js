/**
 * GIF89a 인코더 — 애니메이션 GIF 한 장을 바이트로 만듭니다.
 *
 * ■ 왜 직접 쓰는가
 *   브라우저는 GIF 를 **만들지 못합니다**(읽기만 합니다). `canvas.toBlob` 은 png·jpeg·webp 뿐이고
 *   `MediaRecorder` 는 webm 을 냅니다 — webm 은 문서·발표 자료에 붙지 않아 이 자리의 답이 아닙니다.
 *   라이브러리를 더할 수도 있었지만, **색을 재 보니 195색**이라(5비트 양자화) 팔레트를 그대로 담을 수 있고
 *   그러면 인코더에서 제일 어려운 부분(색 줄이기)이 통째로 빠집니다. 남는 것은 LZW 뿐이라 직접 씁니다.
 *
 * ■ 범위 — 이것만 합니다
 *   전역 팔레트 · 프레임마다 같은 크기 · 루프 무한. **투명은 지원하지 않습니다**(아래 이유).
 *   부분 프레임(바뀐 사각형만)·지역 팔레트·디더링은 없습니다 — 우리 그림에 필요가 없습니다.
 *
 * ⚠ **GIF 의 알파는 1비트입니다.** 「투명이냐 아니냐」뿐이라 반투명이 표현되지 않습니다.
 *   우리 화살표는 가장자리가 **발광으로 부드럽게 번지므로**, 투명 GIF 로 만들면 그 번짐이
 *   톱니로 잘려 나갑니다. 그래서 이 인코더를 쓰는 쪽은 **배경을 칠해서** 넘겨야 합니다.
 *
 * ⚠ 색은 **5비트로 줄여** 팔레트를 만듭니다(채널당 32단). 그 이상 줄이면 청록의 계조가 띠를 만들고,
 *   안 줄이면 1219색이라 256 에 안 들어갑니다. 재 본 값이지 고른 값이 아닙니다.
 */

/** 채널을 5비트로 — 팔레트 키와 실제 색이 **같은 함수**에서 나와야 어긋나지 않습니다. */
const q5 = (v) => (v >> 3) * 255 / 31;
const key5 = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

/**
 * LZW — GIF 변형입니다(TIFF 와 코드 폭을 올리는 시점이 다릅니다).
 *   ⚠ 폭은 `next` 가 `1<<size` 에 **닿는 순간** 올립니다. 한 칸 어긋나면 디코더가 다른 코드로 읽어
 *     그림이 조용히 무너집니다 — 파일은 열리는데 내용만 깨지므로 눈으로만 잡힙니다.
 *   ⚠ 4096 에서는 폭을 더 못 올리므로 사전을 비우고 Clear 를 보냅니다.
 */
function lzw(minCodeSize, px) {
  const CLEAR = 1 << minCodeSize;
  const EOI = CLEAR + 1;
  let size = minCodeSize + 1;
  let next = EOI + 1;
  let dict = new Map();
  const out = [];
  let acc = 0;
  let nbits = 0;
  const put = (code) => {
    acc |= code << nbits;
    nbits += size;
    while (nbits >= 8) { out.push(acc & 0xff); acc >>>= 8; nbits -= 8; }
  };
  put(CLEAR);
  let w = px[0];
  for (let i = 1; i < px.length; i += 1) {
    const c = px[i];
    const k = (w << 12) | c;
    const seen = dict.get(k);
    if (seen !== undefined) { w = seen; continue; }
    put(w);
    // ⚠ 폭은 **사전에 넣기 전에** 올립니다. 디코더는 사전이 인코더보다 항상 **하나 뒤**라
    //   넣은 뒤에 올리면 딱 한 코드가 서로 다른 폭으로 읽히고, 그 지점부터 비트가 어긋나 그림이
    //   통째로 무너집니다(파일은 열리는데 화면만 비는 증상). 왕복 시험으로 잡았습니다.
    if (next === (1 << size) && size < 12) size += 1;
    if (next < 4096) {
      dict.set(k, next);
      next += 1;
    } else {
      put(CLEAR);
      dict = new Map();
      next = EOI + 1;
      size = minCodeSize + 1;
    }
    w = c;
  }
  put(w);
  put(EOI);
  if (nbits > 0) out.push(acc & 0xff);
  return out;
}

/** 하위 블록 — GIF 는 바이트 덩어리를 **255 이하로 쪼개** 길이를 앞에 답니다. 0 이 끝 표시입니다. */
function subBlocks(bytes, push) {
  for (let i = 0; i < bytes.length; i += 255) {
    const part = bytes.slice(i, i + 255);
    push(part.length);
    part.forEach(push);
  }
  push(0);
}

/**
 * 프레임 여러 장 → GIF89a `Uint8Array`.
 *
 * @param frames  `ImageData` 배열(전부 같은 크기). 알파는 **무시**합니다 — 위 주석의 이유.
 * @param delayCs 프레임 간격, **1/100초** 단위(GIF 의 단위가 그렇습니다).
 */
export function encodeGif(frames, delayCs) {
  const { width: w, height: h } = frames[0];

  // ── ① 전역 팔레트 — 모든 프레임을 함께 보고 만듭니다.
  //    프레임마다 따로 만들면 같은 색이 장마다 다른 번호를 받아 재생 중에 색이 흔들립니다.
  const index = new Map();
  const table = [];
  for (const f of frames) {
    const d = f.data;
    for (let i = 0; i < d.length; i += 4) {
      const k = key5(d[i], d[i + 1], d[i + 2]);
      if (!index.has(k)) {
        if (table.length >= 256) continue;   // 256 을 넘으면 가장 가까운 색으로 떨어집니다(아래)
        index.set(k, table.length);
        table.push([q5(d[i]), q5(d[i + 1]), q5(d[i + 2])]);
      }
    }
  }
  // ⚠ 넘친 색은 **버리지 않고** 가장 가까운 팔레트 항목으로 보냅니다. 버리면 구멍이 뚫립니다.
  const nearest = (r, g, b) => {
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < table.length; i += 1) {
      const [pr, pg, pb] = table[i];
      const dd = (pr - r) ** 2 + (pg - g) ** 2 + (pb - b) ** 2;
      if (dd < bd) { bd = dd; best = i; }
    }
    return best;
  };
  const at = (r, g, b) => {
    const hit = index.get(key5(r, g, b));
    return hit !== undefined ? hit : nearest(q5(r), q5(g), q5(b));
  };

  // 팔레트 크기는 **2의 거듭제곱**이어야 합니다 — 남는 칸은 검정으로 채웁니다.
  let bits = 1;
  while ((1 << bits) < table.length) bits += 1;
  const tableSize = 1 << bits;

  const bytes = [];
  const push = (b) => bytes.push(b & 0xff);
  const push16 = (n) => { push(n); push(n >> 8); };
  const pushStr = (s) => { for (const ch of s) push(ch.charCodeAt(0)); };

  // ── ② 머리
  pushStr('GIF89a');
  push16(w); push16(h);
  push(0x80 | ((bits - 1) & 7));   // 전역 팔레트 있음 · 크기
  push(0);                          // 배경색 번호
  push(0);                          // 픽셀 종횡비
  for (let i = 0; i < tableSize; i += 1) {
    const c = table[i] || [0, 0, 0];
    push(c[0]); push(c[1]); push(c[2]);
  }

  // ── ③ 무한 반복 — 이 확장이 없으면 **한 번만 돌고 멈춥니다.**
  push(0x21); push(0xff); push(11);
  pushStr('NETSCAPE2.0');
  push(3); push(1); push16(0); push(0);

  // ── ④ 프레임
  for (const f of frames) {
    push(0x21); push(0xf9); push(4);
    push(0);                 // 폐기 방식 0 · 투명 없음(위 주석)
    push16(delayCs);
    push(0);                 // 투명 번호(안 씀)
    push(0);
    push(0x2c);              // 이미지 시작
    push16(0); push16(0); push16(w); push16(h);
    push(0);                 // 지역 팔레트 없음 · 인터레이스 없음

    const d = f.data;
    const px = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < d.length; i += 4, p += 1) px[p] = at(d[i], d[i + 1], d[i + 2]);
    // ⚠ 최소 코드 크기는 **2 이상**이어야 합니다. 팔레트가 2색이어도 1 은 규격 위반입니다.
    const min = Math.max(2, bits);
    push(min);
    subBlocks(lzw(min, px), push);
  }

  push(0x3b);   // 끝
  return new Uint8Array(bytes);
}
