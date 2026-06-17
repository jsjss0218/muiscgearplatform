# 🎧 사운드마켓 (SoundMarket)

음향기기·녹음 스튜디오 전문 **중고거래 마켓플레이스 MVP**.
모바일 우선(Mobile-first) 반응형으로 설계되었습니다.

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui (base-ui 기반)
- **Backend**: Supabase (Postgres + Auth + Storage + Realtime)

---

## 주요 기능

| 영역 | 내용 |
| --- | --- |
| 매물 목록 | 검색(제목), 타입(음향기기/스튜디오)·카테고리·가격대·지역 필터, 정렬 |
| 매물 상세 | 이미지 갤러리(스와이프), 스펙, 판매자 정보, 찜, 채팅 시작 |
| 매물 등록 | 사진 다중 업로드(Supabase Storage), 기기/스튜디오 분기 입력 |
| 1:1 채팅 | Supabase Realtime 기반 실시간 메시지 |
| 인증 | Supabase Auth(이메일/비밀번호) + **휴대폰 본인인증 게이트** |
| 찜 / 후기 / 신고 | 찜 목록, 거래 후기(평점 캐시), 신고 |

> **본인인증 게이트**: 매물 등록·채팅 시작·이미지 업로드는 휴대폰 인증을 완료한 사용자만 가능합니다.
> RLS 정책(`is_phone_verified()`)과 트리거(`guard_phone_verified`)로 DB 레벨에서 강제되어 클라이언트 위변조가 불가능합니다.

---

## 폴더 구조

```
.
├── src/
│   ├── app/                      # App Router 라우트
│   │   ├── page.tsx              # 홈 = 매물 목록(검색·필터)
│   │   ├── layout.tsx            # 공통 레이아웃(헤더/하단탭/토스트)
│   │   ├── login/                # 로그인·회원가입
│   │   ├── verify-phone/         # 휴대폰 본인인증 게이트
│   │   ├── listings/
│   │   │   ├── new/              # 매물 등록 폼
│   │   │   └── [id]/             # 매물 상세
│   │   ├── chats/
│   │   │   ├── page.tsx          # 채팅 목록
│   │   │   └── [id]/             # 실시간 채팅방
│   │   ├── favorites/            # 찜 목록
│   │   ├── settings/            # 내 정보
│   │   └── search/              # 검색(→ 홈으로)
│   ├── components/
│   │   ├── ui/                   # shadcn/ui 컴포넌트
│   │   ├── layout/              # site-header, bottom-nav
│   │   ├── listings/           # card, filters, form, image-uploader, gallery ...
│   │   ├── chat/               # chat-room
│   │   └── auth/               # logout-button
│   ├── lib/
│   │   ├── supabase/           # client(브라우저)/server/middleware
│   │   ├── data.ts             # 서버 데이터 조회 헬퍼
│   │   ├── constants.ts        # 카테고리/지역/라벨 상수
│   │   ├── format.ts           # 가격/시간 포맷
│   │   └── storage.ts          # Storage 공개 URL 헬퍼
│   ├── types/database.ts        # DB 타입 정의
│   └── proxy.ts                 # 세션 갱신/보호 라우트(Next 16 proxy)
└── supabase/
    └── migrations/             # SQL 마이그레이션(스키마·RLS·트리거·Storage·Realtime)
```

---

## 데이터베이스 스키마

| 테이블 | 설명 |
| --- | --- |
| `users` | 공개 프로필 (auth.users 와 1:1), 휴대폰 인증·평점 캐시 |
| `listings` | 매물 공통 정보 (`type`: `gear` \| `studio`) |
| `gear_details` | 음향기기 상세 (카테고리/브랜드/상태/거래방법) |
| `studio_details` | 스튜디오 상세 (유형/이용방식/요금/편의시설) |
| `listing_images` | 매물 이미지 (Storage 경로) |
| `chats` / `messages` | 1:1 대화방 / 메시지 (Realtime) |
| `favorites` | 찜 |
| `reviews` | 거래 후기 (평점 → users 캐시 자동 갱신) |
| `reports` | 신고 |

모든 테이블에 **RLS** 적용. 정책 요약:

- **읽기**: 매물/프로필/후기는 공개, 채팅/메시지/찜/신고는 본인 관련 행만
- **쓰기**: 본인 소유 행만, 매물 등록·채팅 시작·이미지 업로드는 휴대폰 인증 필요

---

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 설정

[supabase.com](https://supabase.com/dashboard) 에서 프로젝트 생성 후, 환경변수를 설정합니다.

```bash
cp .env.example .env.local
# .env.local 에 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 입력
```

### 3. 마이그레이션 적용

[Supabase CLI](https://supabase.com/docs/guides/cli) 사용:

```bash
# pip install 가 아닌, supabase CLI 설치 필요
npm install -g supabase
supabase link --project-ref <your-project-ref>
supabase db push
```

또는 Supabase 대시보드 SQL Editor 에서 `supabase/migrations/*.sql` 파일을
번호 순서(0001 → 0005)대로 실행합니다.

### 4. Auth 설정 (휴대폰 인증)

휴대폰 OTP 인증을 위해 Supabase 대시보드에서 SMS Provider(예: Twilio)를 설정해야 합니다.
`Authentication → Providers → Phone` 에서 활성화하세요.

### 5. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 접속.

> 환경변수가 없으면 "데모 모드"로 동작하여 빈 목록이 표시됩니다(앱은 정상 구동).

---

## 스크립트

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 실행
npm run lint     # ESLint
```
