/**
 * 화면 코드에서 **시안 분기를 걷어 냅니다** — gen-template-code.mjs 가 원본 화면(MCP get_component)에 씁니다.
 *
 * 왜(2026-11-16 오너 「개발자가 MCP 링크 가지고 있으니까 잘 반영되도록 수정해줘」):
 *   원본 GIS 관제(library-gis-monitor)와 승인 전 시안 8개가 **같은 함수**(PrevaxGisScreen)라, MCP 가 원본으로 내주는 코드에
 *   시안 분기(holoUI)가 111곳 · 시안 prop 이 26곳 섞여 있었습니다. 166,287자라 25k 토큰 응답 상한에서 잘려 개발자는
 *   앞부분(시안의 3D 지도 장치)만 받았고, 무엇이 확정인지 코드로 가를 수 없었습니다 — 제품 화면에 시안 부품이 섞여 들어갔습니다.
 *
 * 방법: 「이 이름은 원본에서 늘 거짓」인 플래그(예: autoTilt)를 받아, 그 값이 정해지는 조건만 접습니다.
 *   cond ? A : B → B · cond && X → false(JSX 자식이면 통째로 지움) · cond || X → X · if (cond) … → else 쪽.
 *   const x = <거짓으로 정해지는 식> 은 x 도 거짓으로 따라갑니다(holoUI = Boolean(autoTilt) · sameCam = holoUI && …).
 *   **소스를 잘라 붙입니다**(다시 찍지 않음) — 남는 코드의 주석 · 줄바꿈 · 들여쓰기가 그대로입니다.
 *   ⚠ 값을 모르는 조건(tilt 처럼 상태)은 손대지 않습니다 — 틀리게 접느니 남깁니다.
 */
import * as espree from 'espree';

const PARSE = { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true }, range: true };
const SAFE = new Set(['Identifier', 'Literal', 'MemberExpression', 'CallExpression', 'TemplateLiteral', 'ArrayExpression', 'JSXElement', 'JSXFragment']);

/**
 * 접은 뒤 **바꾸는 쪽이 사라진 상태**도 상수입니다 — const [tilt, setTilt] = useState(false) 인데 setTilt 를 부르던 3D 보기 버튼이
 * 시안 분기와 함께 사라지면 tilt 는 늘 false 입니다. 그런 상태를 찾아 더 접습니다(바뀌는 것이 없을 때까지 · 최대 4번).
 */
export function pruneFlags(code, falseNames) {
  let names = [...falseNames];
  let out = pruneOnce(code, names);
  for (let i = 0; i < 4; i++) {
    const more = frozenStates(out).filter((n) => !names.includes(n));
    if (!more.length) break;
    names = [...names, ...more];
    out = pruneOnce(code, names);
  }
  return out;
}

function frozenStates(code) {
  const out = [];
  const re = /const \[(\w+), (set\w+)\] = useState\((false|true)\);/g;
  let m;
  while ((m = re.exec(code))) {
    const uses = code.match(new RegExp(`\\b${m[2]}\\b`, 'g')) || [];
    if (uses.length === 1 && m[3] === 'false') out.push(m[1]);   // 선언 한 번뿐 = 아무도 안 바꿈(참 상수는 아직 안 접음)
  }
  return out;
}

function pruneOnce(code, falseNames) {
  const ast = espree.parse(code, PARSE);
  const env = new Map(falseNames.map((n) => [n, false]));

  // 정해진 참 · 거짓(모르면 undefined)
  const val = (n) => {
    if (!n) return undefined;
    switch (n.type) {
      case 'Identifier': return env.has(n.name) ? env.get(n.name) : undefined;
      case 'Literal': return Boolean(n.value);
      case 'UnaryExpression': { if (n.operator !== '!') return undefined; const v = val(n.argument); return v === undefined ? undefined : !v; }
      case 'LogicalExpression': {
        const l = val(n.left);
        const r = val(n.right);
        if (n.operator === '&&') return l === false || r === false ? false : (l === true ? r : undefined);
        if (n.operator === '||') return l === true || r === true ? true : (l === false ? r : undefined);
        return undefined;
      }
      case 'CallExpression': return n.callee.type === 'Identifier' && n.callee.name === 'Boolean' && n.arguments.length === 1 ? val(n.arguments[0]) : undefined;
      case 'ConditionalExpression': { const t = val(n.test); return t === undefined ? undefined : val(t ? n.consequent : n.alternate); }
      default: return undefined;
    }
  };
  const wrap = (node, text) => (SAFE.has(node.type) ? text : `(${text})`);
  // 값이 늘 참 · 거짓인 식(비교 · 부정 · 논리) — 「count && false」는 0 을 그릴 수 있어 이런 식만 접습니다.
  const isBoolish = (n) => n.type === 'BinaryExpression' || n.type === 'UnaryExpression' || n.type === 'LogicalExpression' || (n.type === 'Literal' && typeof n.value === 'boolean');
  // 플래그에서 값이 정해지는 식인가 — 플래그 이름이 안에 있어야 합니다. 「let seq = 0」 같은 리터럴 · 바뀌는 변수를 거짓으로 묶지 않으려고(2026-11-16 seq += 1 이 false += 1 로 깨짐).
  const mentionsEnv = (n) => Boolean(n) && typeof n === 'object' && (n.type === 'Identifier' ? env.has(n.name) : Object.keys(n).some((k) => k !== 'range' && k !== 'loc' && (Array.isArray(n[k]) ? n[k].some(mentionsEnv) : (n[k] && typeof n[k].type === 'string' && mentionsEnv(n[k])))));
  // ⚠ **참 · 거짓 식만** 따라갑니다(비교 · 부정 · 논리 · Boolean() · 플래그 이름). 값으로 정해지는 const(문자열 · 숫자 —
  //   const media = holoUI && … ? mode : 'snap')를 따라가면 'snap' 의 참 · 거짓(true)이 들어가 비교 자리가 「true === 'live'」로 남았습니다(2026-11-16 코치 K-36).
  //   그런 선언은 오른쪽 식만 접고(→ 'snap') 이름은 그대로 둡니다 — 그 이름으로 갈리는 시안 블록은 화면 쪽에서 holoUI && 를 직접 붙입니다(DESIGN.md).
  const boolInit = (n) => isBoolish(n) || (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'Boolean') || (n.type === 'Identifier' && env.has(n.name));
  const derived = (decl, d) => decl.kind === 'const' && d.id.type === 'Identifier' && d.init && boolInit(d.init) && mentionsEnv(d.init) && val(d.init) !== undefined;
  const isEnvRef = (n) => n.type === 'Identifier' && env.has(n.name);
  const HOOKS = new Set(['useEffect', 'useLayoutEffect', 'useMemo', 'useCallback']);
  const endsInReturn = (n) => n.type === 'ReturnStatement' || (n.type === 'BlockStatement' && n.body.length > 0 && n.body[n.body.length - 1].type === 'ReturnStatement');
  const isEmpty = (n) => (n.type === 'Literal' && (n.value === null || n.value === false)) || (n.type === 'Identifier' && n.name === 'undefined');

  const children = (node) => {
    const out = [];
    for (const k of Object.keys(node)) {
      if (k === 'parent' || k === 'range' || k === 'loc') continue;
      const v = node[k];
      if (Array.isArray(v)) v.forEach((c) => { if (c && typeof c.type === 'string' && c.range) out.push(c); });
      else if (v && typeof v.type === 'string' && v.range) out.push(v);
    }
    return out.sort((a, b) => a.range[0] - b.range[0]);
  };

  const render = (node, test = false) => {
    let s = '';
    let at = node.range[0];
    let dead = false;
    for (const c of children(node)) {
      if (c.range[0] < at) continue;   // 겹침(같은 노드를 두 키가 가리킴 — shorthand 속성 등)
      if (dead) { at = c.range[1]; continue; }
      // 조건 자리(&& · || 안 · ? 의 test · if 의 test)는 참 · 거짓만 봅니다 — 그 자리에서만 「X && 참 → X」로 접습니다.
      const childTest = (node.type === 'LogicalExpression' && (c === node.left || test)) || ((node.type === 'ConditionalExpression' || node.type === 'IfStatement') && c === node.test);
      s += code.slice(at, c.range[0]) + transform(c, node, childTest);
      at = c.range[1];
      // 블록 안에서 접힌 if 가 무조건 return 이 되면 그 뒤 문장은 닿지 않습니다 — 지웁니다.
      if (node.type === 'BlockStatement' && c.type === 'IfStatement' && val(c.test) === true && endsInReturn(c.consequent)) dead = true;
    }
    if (dead) return s + '\n' + code.slice(node.range[1] - 1, node.range[1]);
    return s + code.slice(at, node.range[1]);
  };

  function transform(node, parent, test = false) {
    switch (node.type) {
      case 'Identifier': {
        // 값 자리의 플래그 → 그 값(holo={holoUI} → holo={false}). 선언 · 키 · 속성 이름 · 매개변수는 그대로.
        if (!isEnvRef(node) || !parent) return render(node);
        if ((parent.type === 'VariableDeclarator' && parent.id === node) || (parent.type === 'Property' && parent.key === node && !parent.computed) || (parent.type === 'MemberExpression' && parent.property === node && !parent.computed)) return render(node);
        if (/Function/.test(parent.type) && parent.params.includes(node)) return render(node);
        if (parent.type === 'AssignmentPattern' && parent.left === node) return render(node);
        if (parent.type === 'ArrayPattern' || parent.type === 'RestElement') return render(node);   // 구조 분해 자리(const [tilt, setTilt]) — 이름이지 값이 아님
        return String(env.get(node.name));
      }
      case 'Property': {
        if (parent && parent.type === 'ObjectPattern') return render(node);
        if (node.shorthand && isEnvRef(node.value)) return node.key.name + ': ' + env.get(node.value.name);
        return render(node);
      }
      case 'ObjectPattern': {
        // 함수 매개변수의 시안 prop 은 뺍니다(원본에서 늘 비어 있음).
        if (parent && (/Function/.test(parent.type) || (parent.type === 'AssignmentPattern' && parent.left === node)) && node.properties.some((p) => p.type === 'Property' && falseNames.includes(p.key.name))) {
          const keep = node.properties.filter((p) => !(p.type === 'Property' && falseNames.includes(p.key.name)));
          return '{ ' + keep.map((p) => render(p)).join(', ') + ' }';
        }
        return render(node);
      }
      case 'ArrayExpression': {
        // 훅 의존성 배열의 플래그는 뺍니다([holoUI, tilt] → [tilt]).
        if (parent && parent.type === 'CallExpression' && parent.callee.type === 'Identifier' && HOOKS.has(parent.callee.name) && parent.arguments[1] === node && node.elements.some((e) => e && isEnvRef(e))) {
          return '[' + node.elements.filter((e) => e && !isEnvRef(e)).map((e) => transform(e, node)).join(', ') + ']';
        }
        return render(node);
      }
      case 'VariableDeclaration': {
        // 플래그로만 정해지는 참 · 거짓 선언(const holoUI = Boolean(autoTilt))은 지웁니다 — 쓰는 자리가 다 접혀 남는 것이 없습니다.
        if (node.declarations.every((d) => derived(node, d) && (isBoolish(d.init) || d.init.type === 'CallExpression' || d.init.type === 'Identifier'))) {
          node.declarations.forEach((d) => env.set(d.id.name, val(d.init)));
          return '';
        }
        return render(node);
      }
      case 'CallExpression': {
        if (node.callee.type === 'Identifier' && node.callee.name === 'Boolean' && node.arguments.length === 1) { const v = val(node.arguments[0]); if (v !== undefined) return String(v); }
        return render(node);
      }
      case 'VariableDeclarator': {
        const out = render(node);
        if (parent && derived(parent, node)) env.set(node.id.name, val(node.init));
        return out;
      }
      case 'ConditionalExpression': {
        const t = val(node.test);
        if (t === undefined) return render(node);
        const pick = t ? node.consequent : node.alternate;
        return wrap(pick, transform(pick, node));
      }
      case 'LogicalExpression': {
        const l = val(node.left);
        const r = val(node.right);
        if (node.operator === '&&' && l === false) return 'false';
        if (node.operator === '&&' && r === false && isBoolish(node.left)) return 'false';
        if (node.operator === '&&' && r === true && test) return wrap(node.left, transform(node.left, node, true));
        if (node.operator === '||' && r === true && isBoolish(node.left)) return 'true';
        if (node.operator === '||' && r === false && test) return wrap(node.left, transform(node.left, node, true));
        if (node.operator === '&&' && l === true) return wrap(node.right, transform(node.right, node));
        if (node.operator === '||' && l === true) return 'true';
        if (node.operator === '||' && l === false) return wrap(node.right, transform(node.right, node));
        return render(node);
      }
      case 'JSXExpressionContainer': {
        // JSX 자식 자리에서 거짓으로 정해지면 칸째 지웁니다({false} · {null} 를 남기지 않음). 속성 값 자리는 값이 있어야 해 남깁니다.
        const inChildren = parent && (parent.type === 'JSXElement' || parent.type === 'JSXFragment');
        const e = node.expression;
        if (inChildren && e) {
          if (e.type === 'LogicalExpression' && e.operator === '&&' && (val(e.left) === false || (val(e.right) === false && isBoolish(e.left)) || (val(e.left) === undefined && e.left.type === 'LogicalExpression' && e.left.operator === '&&' && val(e.left.right) === false && isBoolish(e.left.left)))) return '';
          if (e.type === 'ConditionalExpression') { const t = val(e.test); if (t !== undefined && isEmpty(t ? e.consequent : e.alternate)) return ''; }
        }
        return render(node);
      }
      case 'IfStatement': {
        const t = val(node.test);
        if (t === false) return node.alternate ? transform(node.alternate, node) : '';
        if (t === true) return transform(node.consequent, node);
        return render(node);
      }
      default:
        return render(node);
    }
  }

  const out = render(ast);
  // 접은 결과가 문법적으로 맞는지 — 깨지면 그 줄을 붙여 던져 생성을 멈춥니다.
  try { espree.parse(out, PARSE); } catch (e) {
    const line = out.split('\n')[(e.lineNumber || 1) - 1] || '';
    throw new Error(`${e.message} (${e.lineNumber}행: ${line.trim().slice(0, 160)})`);
  }
  return out;
}
