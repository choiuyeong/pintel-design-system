/**
 * 훅 파일 검사 — **`node --check` 가 못 잡는 것**을 봅니다.
 *   실행: node scripts/check-hooks.mjs .claude/hooks/*.mjs   (문제가 있으면 종료코드 1)
 *
 * 왜 필요한가 — 2026-09-30 에 둘 다 실제로 겪었습니다.
 *   ① **미선언 식별자**: `check-all.mjs` 가 `BLOCKED` 를 선언 없이 썼는데 그 줄이 `try/catch` 안이라
 *      **자기 catch 가 ReferenceError 를 삼켰습니다.** 훅은 멀쩡히 돌고 표식만 영영 안 써졌습니다.
 *      `node --check` 는 문법만 보므로 통과합니다 — 이 레포가 이름 붙인 「조용히 실패하는 종류」입니다.
 *   ② **템플릿 리터럴 안의 백틱**: `inject-design-context.mjs` 의 안내문에 코드 표기용 백틱이 들어가
 *      문자열이 일찍 끝나고 **파일 전체가 파싱 실패**했습니다. 그 훅은 UserPromptSubmit 이라
 *      **매 프롬프트마다 죽고 있었는데 아무도 몰랐습니다**(훅 실패는 턴을 막지 않습니다).
 *
 * ⚠ 훅은 `src` 밖이라 `npm run lint`(eslint src) 가 **보지 않습니다.** 그래서 별도 검사입니다.
 * ⚠ 이 검사는 **문법·스코프만** 봅니다 — 로직이 맞는지는 각 훅의 가짜 기록 테스트가 봅니다.
 */
import { Linter } from 'eslint';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// ⚠ 인자를 안 주면 훅 폴더를 직접 읽습니다 — npm 스크립트의 글롭은 셸에 따라 안 펼쳐집니다(Windows).
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(join(root, '.claude/hooks')).filter((f) => f.endsWith('.mjs')).map((f) => join(root, '.claude/hooks', f));

const linter = new Linter({ configType: 'flat' });
let bad = 0;
for (const f of files) {
  const msgs = linter.verify(readFileSync(f, 'utf8'), {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { console: 'readonly', process: 'readonly', Buffer: 'readonly', URL: 'readonly' },
    },
    rules: { 'no-undef': 'error' },
  });
  for (const m of msgs) { bad += 1; console.log(`${f.replace(root, '.')}:${m.line} ${m.message}`); }
}
console.log(bad ? `
[check-hooks] ❌ 훅 ${files.length}개 중 문제 ${bad}건` : `[check-hooks] ✅ 훅 ${files.length}개 · 미선언 식별자·파싱 오류 0건`);
process.exit(bad ? 1 : 0);
