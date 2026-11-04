/**
 * 지식 검색 엔진(RAG v1) — 문서·공용·화면·기획 용어·토큰을 **한 순위로** 찾습니다. 모델을 부르지 않습니다.
 *   이 파일은 **무엇을 색인할지 모릅니다** — 재료는 tools.mjs 가 정해 buildIndex 에 넘깁니다
 *   (여기서 데이터를 import 하면 tools.mjs ↔ rag.mjs 가 서로를 부르는 순환이 생깁니다).
 *
 * ■ 왜 모델 없이인가 — docs/multimodal-rag-plan.md 「트랙 ③」
 *   레포에 임베딩 라이브러리가 없고, 런타임 임베딩(Workers AI)은 Cloudflare 전용이라 Netlify 엔드포인트와
 *   갈립니다. eval:mcp 는 오프라인·결정적이어야 합니다. 그래서 v1 은 한국어 bigram + BM25 입니다.
 *
 * ■ 무엇이 좋아졌나 — 실측(2026-09-30): 오너의 실제 지시 29개 중 27개가 search_components 에서 0건이었습니다.
 *   「Push badge 이것도 진행해줘」처럼 **공용 이름이 문장 안에 그대로 있어도** 못 찾았습니다 — 질의 전체를
 *   부분일치로 봤기 때문입니다. 순위 검색은 질의를 낱말로 풀어 겹치는 만큼 점수를 줍니다.
 *
 * ■ 못 하는 것 — 뜻이 같고 글자가 다른 말(「여러 개 고르기」↔「다중 선택」)은 못 잇습니다.
 *   그 다리는 별칭(aliases)이 놓습니다. v2(임베딩) 전환 조건은 이 한계로 실패하는 **실제 질의가 쌓일 때**입니다.
 *
 * ■ 확신이 없으면 없다고 말합니다 — 질의 낱말의 무게(idf) 중 절반도 못 맞힌 결과는 버리고,
 *   남은 1위도 약하면 weak 로 표시합니다. 약한 1위를 그럴듯하게 내주면 부르는 쪽은 그걸 공용으로 믿고
 *   **비슷한 화면으로 대체**합니다 — 사전이 maps:[] 로 막으려던 바로 그 실패입니다.
 */

/**
 * 기획 용어가 질의 안에 **낱말로** 들어 있나 — 맞으면 맞은 길이, 아니면 0. (lookup_term · plan_screen · 순위 가산 공용)
 *   별칭은 **낱말이 시작하는 자리**에서만 잡습니다. 전에는 공백을 지운 뒤 includes 로 봐서 낱말 경계가
 *   사라졌고, "멀티모달 RAG 파이프라인" 이 그 안의 "모달"(팝업 창)에 걸렸습니다. 사전 안에서만 이런
 *   겹침이 24건입니다(우범지역 ⊃ 지역 · 어린이보호구역 ⊃ 구역 · 미배정 채널 ⊃ 배정 …).
 *   ⚠ 뒤쪽은 열어 둡니다 — 조사가 붙습니다("투망을", "모달로").
 *   ⚠ 여러 낱말 별칭("자리 비움")은 띄어 쓰든 붙여 쓰든 잡힙니다 — 시작 자리부터 이어 붙여 봅니다.
 *   대가: 붙여 쓴 합성어 **뒤쪽**의 용어("선별관제투망"의 투망)는 못 잡습니다. 과매칭은 엉뚱한 화면에서
 *   설계를 시작하게 하고, 못 잡으면 "사전에 없는 말" 안내가 다음 수를 알려 줍니다 — 덜 잡는 쪽을 골랐습니다.
 *   ⚠ 한 글자("셀"·"핀"·"층")는 **낱말 전체가 같을 때만** 잡습니다 — 시작 자리 규칙으로도 "층" 이
 *     "층별 통계" 를 삼킵니다.
 */
const TERM_SPLIT = /[\s·,.:;!?/()[\]{}「」『』"'“”‘’<>~|]+/;
const termNorm = (x) => String(x).toLowerCase().split(TERM_SPLIT).join('');
export function termHit(text, word) {
  const wn = termNorm(word);
  if (!wn) return 0;
  const toks = String(text).toLowerCase().split(TERM_SPLIT).filter(Boolean);
  if (wn.length === 1) return toks.includes(wn) ? 1 : 0;
  for (let i = 0; i < toks.length; i++) {
    if (toks.slice(i).join('').startsWith(wn)) return wn.length;
  }
  return 0;
}

/**
 * 낱말 조각으로 풉니다.
 *   · 한글 연속 구간 → 2글자씩(bigram). 한 글자 구간은 그대로. 조사가 붙어도 앞 bigram 이 살아 남습니다.
 *   · 라틴·숫자 → 낱말. 낙타 표기(PushBadge)·점(Control.Segmented)은 나누고, 한 글자 라틴은 버립니다.
 */
export function tokenize(text) {
  const out = [];
  for (const m of String(text || '').matchAll(/[가-힣]+|[A-Za-z0-9]+/g)) {
    const s = m[0];
    if (/^[가-힣]/.test(s)) {
      if (s.length === 1) out.push(s);
      else for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
    } else {
      for (const w of s.split(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Za-z])(?=[0-9])|(?<=[0-9])(?=[A-Za-z])/)) {
        const lw = w.toLowerCase();
        if (lw.length >= 2 || /^[0-9]$/.test(lw)) out.push(lw);
      }
    }
  }
  return out;
}

/**
 * 요청 말투 — 질의의 **무게(idf)에서 뺍니다**. 「그림자 써도 돼?」에서 「써도·돼」가 희귀해 무게를 가져가
 *   그림자를 다룬 문서가 전부 「절반도 못 맞혔다」로 버려졌습니다(2026-09-30 실측, 결과 0건).
 *   ⚠ 뜻을 가진 말은 넣지 마세요 — 여기 있는 것은 **어떤 질문에도 붙는 꼬리**뿐입니다.
 */
const STOP = new Set(tokenize('해줘 해주세요 주세요 해줄래 이것도 이거 저거 그거 이것 써도 돼 되나요 될까 되나 어떻게 뭐야 뭘 줘 좀 진행해줘 진행해주세요 만들어줘 넣어줘 바꿔줘 없애줘 알려줘 싶어 하고싶어 있어 있나 해도 봐줘 이어서'
  // 의문 어미(2026-10-07) — 「디자인 책임자는 누구인가」 「승인하면 안 되나」가 문서에 답이 있는데도 weak 였습니다.
  + ' 누구인가 무엇인가 뭔가 인가요 하면 안되나 안돼 되는지 맞나 맞아'));

const K1 = 1.2;
const B = 0.75;
const NAME_WEIGHT = 3;       // 이름·별칭의 낱말은 본문보다 세 배 — 「배지」를 찾으면 배지 문서가 배지를 언급한 문서보다 앞서야 합니다
export const NAME_BONUS = 4;        // 이름이 질의 안에 **통째로** 있으면(termHit) 곱해 올립니다 — 「Push badge 이것도 진행해줘」
export const MIN_COVERAGE = 0.5;    // 질의 무게의 절반도 못 맞히면 후보에서 뺍니다(이름 통째 일치는 예외)
export const WEAK_COVERAGE = 0.7;   // 1위가 이보다 약하면 weak — 「없을 수 있다」를 부르는 쪽에 알립니다

/**
 * units: [{ kind, id, title, names?: string[], text, next?, extra? }]
 *   names 는 이름·별칭(가중·통째 일치 대상), text 는 본문입니다.
 */
export function buildIndex(units) {
  const postings = new Map();   // 조각 → [[문서 번호, 빈도], …]
  const lens = [];
  units.forEach((u, i) => {
    const tf = new Map();
    for (const t of tokenize([u.title, ...(u.names || [])].join(' '))) tf.set(t, (tf.get(t) || 0) + NAME_WEIGHT);
    for (const t of tokenize(u.text)) tf.set(t, (tf.get(t) || 0) + 1);
    let len = 0;
    for (const [t, n] of tf) {
      len += n;
      if (!postings.has(t)) postings.set(t, []);
      postings.get(t).push([i, n]);
    }
    lens.push(len);
  });
  const avg = lens.reduce((a, b) => a + b, 0) / Math.max(1, lens.length);
  return { units, postings, lens, avg, N: units.length };
}

const idfOf = (index, t) => {
  const df = (index.postings.get(t) || []).length;
  return Math.log(1 + (index.N - df + 0.5) / (df + 0.5));
};

/** 질의 낱말이 가장 많이 겹치는 문장 한 줄 — 「왜 이게 나왔나」를 부르는 쪽이 바로 보게 합니다. */
export function snippetOf(text, qset, max = 160) {
  // 마크다운 강조·코드 표시는 지웁니다 — 미리보기는 평문으로 읽히고, 별표가 남으면 문장 끝이 잘려 보입니다.
  const sentences = String(text || '').split(/\n+|(?<=[.!?。])\s+/)
    .map((s) => s.replace(/\*\*|`/g, '').replace(/^[#>*|\-\s]+/, '').trim()).filter(Boolean);
  let best = sentences[0] || '';
  let bestN = -1;
  for (const s of sentences) {
    const n = new Set(tokenize(s).filter((t) => qset.has(t))).size;
    if (n > bestN) { best = s; bestN = n; }
  }
  return best.length > max ? `${best.slice(0, max - 1)}…` : best;
}

/**
 * @returns {{ hits: Array, weak: boolean, coverageTop: number }}
 *   hits[] = { unit, score, coverage, nameHit }
 */
export function search(index, query, { kinds = null, limit = 8 } = {}) {
  // 무게에서 빼는 것은 요청 말투뿐입니다. ⚠ **색인에 없는 낱말은 분모에 남깁니다** — 빼면 「초광속엔진」이
  //   「엔진」 하나만 남아 덮은 비율 100% 가 되고, 없는 말에 그럴듯한 답을 냅니다(실제로 그렇게 나왔습니다).
  const q = [...new Set(tokenize(query))].filter((t) => !STOP.has(t));
  if (!q.length) return { hits: [], weak: true, coverageTop: 0 };
  const idf = new Map(q.map((t) => [t, idfOf(index, t)]));
  const idfSum = [...idf.values()].reduce((a, b) => a + b, 0) || 1;
  const acc = new Map();   // 문서 번호 → { s, matched }
  for (const t of q) {
    for (const [i, n] of (index.postings.get(t) || [])) {
      const norm = n * (K1 + 1) / (n + K1 * (1 - B + B * index.lens[i] / index.avg));
      const a = acc.get(i) || { s: 0, matched: 0 };
      a.s += idf.get(t) * norm;
      a.matched += idf.get(t);
      acc.set(i, a);
    }
  }
  const hits = [];
  for (const [i, a] of acc) {
    const u = index.units[i];
    if (kinds && !kinds.includes(u.kind)) continue;
    const coverage = a.matched / idfSum;
    const nameHit = [u.title, ...(u.names || [])].some((w) => String(w).length >= 2 && termHit(query, w));
    if (!nameHit && coverage < MIN_COVERAGE) continue;
    // 넓게 맞힌 쪽이 좁게 여러 번 맞힌 쪽보다 앞서도록 덮은 비율을 곱합니다(문장 질의에서 차이가 큽니다).
    const score = a.s * coverage * (nameHit ? NAME_BONUS : 1);
    hits.push({ unit: u, score, coverage, nameHit });
  }
  hits.sort((x, y) => y.score - x.score);
  const top = hits[0];
  return {
    hits: hits.slice(0, limit),
    weak: !top || (!top.nameHit && top.coverage < WEAK_COVERAGE),
    coverageTop: top ? top.coverage : 0,
  };
}
