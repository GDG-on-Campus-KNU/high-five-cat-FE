# 만나냥 (high-five-cat-FE)

경북대학교 캠퍼스 고양이를 찍어서 도감을 채우는 모바일 웹앱의 프론트엔드입니다.

- **배포:** https://high-five-cat-fe-6kmv.vercel.app
- **백엔드:** [GDG-on-Campus-KNU/high-five-cat](https://github.com/GDG-on-Campus-KNU/high-five-cat) · API 명세는 그 레포의 [`docs/API.md`](https://github.com/GDG-on-Campus-KNU/high-five-cat/blob/main/docs/API.md)

## 주요 기능

- **캠퍼스 지도:** 최근 1시간 동안 목격된 고양이를 구역별 핀으로 보여줍니다. 시간이 지날수록 핀이 흐려집니다.
- **사진 촬영:** 캠퍼스 안에서만 촬영할 수 있습니다. 갤러리 업로드를 막으려고 카메라를 직접 띄웁니다. 올리면 AI가 어떤 고양이인지 판별합니다.
- **도감:** 캠퍼스 고양이 6마리 중 만난 친구는 사진으로, 아직 못 만난 친구는 ???로 보여줍니다.
- **사진 타임라인:** 날짜별로 내가 찍은 기록을 봅니다.
- **랭킹:** 도감 달성도와 누적 촬영 횟수로 순위를 매깁니다.
- **로그인:** 경북대 Google 계정(@knu.ac.kr)으로 로그인하고, 처음이면 닉네임을 정합니다.

## 시작하기

Node.js 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # 아래 "환경 변수"를 보고 값 채우기
npm run dev                  # http://localhost:5173
```

### 환경 변수 (`.env.local`)

| 이름 | 설명 |
| --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 웹 클라이언트 ID. 백엔드가 토큰을 검증할 때 쓰는 값과 같아야 합니다. 없으면 로그인 화면에 설정 안내가 뜹니다. |
| `API_PROXY_TARGET` | 개발 서버가 `/api` 요청을 넘길 백엔드 주소. 기본값은 로컬 백엔드 `http://127.0.0.1:8000`이고, 배포된 백엔드를 쓰려면 `https://35.212.204.85.sslip.io`를 넣습니다. |
| `VITE_API_BASE` | 백엔드를 다른 주소로 직접 호출할 때만 씁니다(CORS 허용 필요). 보통은 비워 둡니다. |

`.env.local`은 git에 올라가지 않습니다.

### 로그인이 안 될 때

Google 로그인 버튼이 `The given origin is not allowed` 오류를 내면, Google Cloud Console에서 그 OAuth 클라이언트의 **승인된 JavaScript 원본**에 지금 접속한 주소를 추가해야 합니다. 예: `http://localhost:5173`, 배포 주소.

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 (같은 Wi-Fi의 폰에서도 접속 가능) |
| `npm run dev:https` | 자체 서명 HTTPS 개발 서버 (폰에서 카메라·위치 테스트용) |
| `npm run build` | 타입 체크 + 프로덕션 빌드 (`dist/`) |
| `npm run typecheck` | 타입 체크만 |
| `npm test` | 테스트 (vitest) |

## 개발 팁

### 집에서 위치 테스트하기

개발 서버(`npm run dev`)에서는 화면 오른쪽 위에 **🧪 위치 테스트 위젯**이 뜹니다. "경북대 안", "경계 근처", "경북대 밖", "정확도 낮음" 중에 골라 실제 GPS 대신 쓸 수 있습니다. 주소 뒤에 `?loc=inside`(`edge`, `outside`, `weak`)를 붙여도 됩니다.

배포 빌드에서는 위젯과 `?loc=`가 꺼져 있습니다.

### 폰에서 테스트하기

카메라와 위치는 **HTTPS(또는 localhost)에서만** 동작합니다. 폰에서 IP 주소로 접속하면 동작하지 않으니 아래 중 하나를 쓰세요.

- `npm run dev:https` 실행 후 `https://<PC IP>:5173` 접속 (인증서 경고는 무시하고 진행)
- `cloudflared tunnel --url http://localhost:5173`으로 HTTPS 터널 열기

### 알아두면 좋은 규칙

- **위치 정확도 10m 이하**여야 촬영할 수 있습니다(백엔드 기준). 실내나 건물 사이에서는 잘 안 잡힐 수 있습니다.
- **아이콘은 단색 SVG**를 [`MaskIcon`](src/components/MaskIcon.tsx)으로 그리고, 누름 상태는 색만 바꿉니다. 이미지를 바꿔 끼우거나 `visibility`를 바꾸면 iOS 사파리에서 버튼을 두 번 눌러야 하는 문제가 생깁니다.
- **디자인 토큰**(색, 글자 크기, 글래스 효과)은 [`src/index.css`](src/index.css) 맨 위에 있습니다.
- **배경 패턴은 화면에 고정**되고 콘텐츠만 스크롤됩니다. 마지막 콘텐츠와 하단 네비 사이는 39px입니다([`AppShell`](src/components/AppShell.tsx)).

## 폴더 구조

```
src/
├─ api.ts              # 백엔드 API 호출 + 오류 코드 → 안내 문구
├─ auth.ts, session.ts # Google 로그인, 가입, 토큰 저장
├─ Root.tsx            # 라우트 목록
├─ pages/              # 화면 (capture/ 촬영, dex/ 도감·타임라인, my/ 마이페이지)
├─ components/         # 공통 컴포넌트 (헤더, 하단 네비, 사진 프레임, 칩, 토글 등)
├─ layouts/            # 로그인 후 공통 레이아웃 (위치, 지도 데이터, 토스트)
├─ map/, geo/          # 지도 좌표 변환 (위경도 ↔ 지도 일러스트 픽셀)
├─ config/             # 캠퍼스 경계, 구역, 지도 기준점
├─ hooks/              # 위치(useGeolocation), API 불러오기(useLoad)
└─ dev/                # 개발용 위치 테스트 위젯 (배포 빌드에선 꺼짐)
shared/
└─ campus_boundary.geojson  # 캠퍼스 경계 (촬영 가능 여부 미리 판정용)
```

## 화면과 경로

| 경로 | 화면 |
| --- | --- |
| `/login`, `/login/verify` | 1.1 로그인, 1.1.1 계정 인증 (Google 로그인, 닉네임 가입) |
| `/onboarding/permissions` | 1.1.1.3 접근 권한 (카메라, 위치) |
| `/` | 2 홈 지도 |
| `/zone/:zoneId` | 2.1.2 구역별 동물 정보 |
| `/capture` | 2.2 사진 촬영 |
| `/capture/:imageId` | 2.2.2 AI 판별 결과, 2.2.5 인식 실패 (셔터 직후엔 임시 음수 ID로 열고 업로드를 기다림) |
| `/capture/:imageId/existing/:animalId` | 2.2.4 기존 개체에 사진 추가 |
| `/dex`, `/dex/:animalId` | 2.3 동물 도감, 2.3.1 개체 상세, 2.3.2 미발견 개체 |
| `/timeline` | 2.3.3 사진 타임라인 |
| `/ranking` | 2.4 랭킹 |
| `/my`, `/my/account`, `/my/logout` | 2.5 마이페이지, 계정 및 권한, 로그아웃 |
| `/gps` | 2.7 GPS 범위 안내 (캠퍼스 밖에서 촬영하려 할 때) |

## 배포

Vercel에 배포합니다. `main`에 push하면 자동으로 배포됩니다.

- [`vercel.json`](vercel.json)이 `/api/*` 요청을 백엔드(`https://35.212.204.85.sslip.io`)로 넘깁니다. 같은 주소로 요청하는 셈이라 **CORS 설정이 필요 없습니다.** 백엔드 주소가 바뀌면 여기를 고치세요.
- 나머지 경로는 모두 `index.html`로 보내서, `/dex` 같은 주소에서 새로고침해도 404가 나지 않습니다.
- Vercel **Settings → Environment Variables**에 `VITE_GOOGLE_CLIENT_ID`를 넣어야 합니다. 이 값은 빌드할 때 코드에 들어가므로, 바꾼 뒤에는 다시 배포해야 반영됩니다.
- 자동 배포가 안 될 때는 로컬에서 `npx vercel --prod`로 직접 올릴 수 있습니다.

## 기술 스택

React 19 · TypeScript · Vite 6 · React Router 7 · Pretendard · Vitest
