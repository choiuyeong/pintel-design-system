# Pintel 디자인 시스템 — 공개 레지스트리

shadcn CLI 로 Pintel 공용 컴포넌트와 토큰을 **내 프로젝트에 복사해** 씁니다.
받은 코드는 내 프로젝트의 코드가 됩니다. 업데이트는 같은 명령을 `--overwrite` 로 다시 실행해 받습니다.

## 준비

- React · JSX(Vite 등). React 19 에서 확인했습니다(18 은 확인 전). TypeScript 는 없어도 됩니다.
- 프로젝트 루트에 `jsconfig.json`(또는 `tsconfig.json`) 이 있어야 shadcn CLI 가 동작합니다.
- `components.json` 에 레지스트리를 등록합니다.

```json
{
  "registries": {
    "@pintel": "https://<레지스트리 주소>/r/{name}.json"
  }
}
```

토큰이 필요한 레지스트리라면 주소 대신 객체로 적고, 토큰은 `.env.local` 에 둡니다(커밋하지 마세요).

```json
{
  "registries": {
    "@pintel": {
      "url": "https://<레지스트리 주소>/r/{name}.json",
      "headers": { "Authorization": "Bearer ${PINTEL_REGISTRY_TOKEN}" }
    }
  }
}
```

## 받기

```bash
npx shadcn@latest add @pintel/button     # 버튼 하나 (토큰 · 공용 CSS 가 함께 옵니다)
npx shadcn@latest add @pintel/all        # 공용 전부 + 배럴(index.js)
npx shadcn@latest add @pintel/screen-login   # 화면 예시 하나(쓰는 공용이 함께 옵니다)
```

파일은 `src/pintel/` 아래에 원래 구조대로 들어갑니다(`ds/` 컴포넌트 · `data/` 토큰 · `styles/pintel.css`).

## 쓰기

앱 진입점에서 CSS 를 **한 번** 불러옵니다 — hover · 포커스 · 눌림 · 움직임이 여기 있습니다.

```jsx
import { useState } from 'react';
import './pintel/styles/pintel.css';
import { Button, Checkbox } from './pintel/ds';
import { SEM, SP } from './pintel/data/tokens';

export default function App() {
  const [on, setOn] = useState(false);
  return (
    <div style={{ minHeight: '100vh', background: SEM.background.normalNormal, padding: SP[24], display: 'flex', gap: SP[8] }}>
      <Button>확인</Button>
      <Button variant="outline">취소</Button>
      <Checkbox checked={on} onChange={setOn}>알림 받기</Checkbox>
    </div>
  );
}
```

- 페이지 바탕은 `SEM.background.normalNormal` 로 깔아 주세요 — 공용은 이 어두운 바탕을 전제로 대비를 맞췄습니다.
- Next.js(App Router)에서는 공용을 쓰는 파일 맨 위에 `'use client'` 가 필요합니다(상태 · 이벤트를 씁니다).

## 지켜 주세요

- **다크 화면 전용**입니다. 밝은 배경에서는 대비가 맞지 않습니다.
- 색 · 글자 · 간격 · 모서리는 토큰으로 씁니다 — 색 `SEM`(역할 이름) · `T` · `N`(회색조) · `ACCENT`, 글자 `TYPE` · `W`, 간격 `SP` · `SPACE`(관계 이름), 모서리 `R`, 높이 `CH`, 겹침 `Z`. 값을 직접 적으면 다음 업데이트와 어긋납니다.
- 버튼 높이는 `size` 축(xs 24 · sm 32 · default 36 · lg 40)만 씁니다. 아무것도 안 주면 `sm`(32) 입니다.
- 받은 컴포넌트를 고치면 `--overwrite` 업데이트 때 덮입니다. 고칠 것이 있으면 감싸는 컴포넌트를 따로 만드세요.

## 항목

| 이름 | 내용 |
|---|---|
| `core` | 토큰 · 아이콘 · 공용 데이터 · `pintel.css`. 다른 항목이 모두 이것을 씁니다 |
| `button` · `checkbox` · `select` … | 공용 컴포넌트 하나씩(37종) |
| `screen-*` | 계정 · 이벤트 · 설정 화면 예시 29종(1920×1080 관제 창). 데이터는 전부 지어낸 예시입니다 |
| `screen-support` | 화면 예시가 쓰는 도움 파일(권한 표 · 전광판 그림) |
| `all` | 공용 전부 + `pintel/ds/index.js` |

전체 목록은 `r/registry.json` 에 있습니다.

## 화면 예시

`screen-*` 는 완성된 관제 창 하나를 통째로 보여 주는 예시입니다. 그대로 띄워 보고, 필요한 부분을 떼어 쓰세요.

```jsx
import Login from './pintel/screens/login';
<Login />
```

- 1920×1080 고정 비율입니다(반응형 아님).
- 로그인 · 회원가입은 카드만 그립니다 — 화면 가운데 놓기와 바탕은 받는 쪽에서 감싸 주세요.
- 표 · 목록의 이름 · 연락처 · 주소는 지어낸 값입니다. 실제 데이터로 바꿔 쓰세요.
- 로고 그림은 들어 있지 않습니다(자리는 비어 있습니다). 예시 데이터의 기관명 · IP · 전화번호는 지어낸 값으로 바꿔 두었습니다.

## 출처

- 아이콘 일부는 Google Material Icons · Material Symbols 의 경로를 그대로 썼습니다 — Apache License 2.0.
- 글꼴 Pretendard JP 는 CDN 에서 불러옵니다(파일은 들어 있지 않습니다) — SIL Open Font License 1.1.
