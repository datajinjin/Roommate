# 🏠 RoomMate

> 라이프스타일 기반 룸메이트 매칭 플랫폼

이미 입주한 세입자가 **월세를 함께 부담할 룸메이트**를 찾는 서비스입니다.  
MBTI, 수면 패턴, 흡연 여부, 청결도 등 라이프스타일 궁합을 점수로 계산해 진짜 잘 맞는 룸메이트를 찾을 수 있어요.

---

## ✨ 주요 기능

1. **회원가입 / 로그인** — JWT 기반 인증, 토큰 자동 복원
2. **방 매물 등록 / 탐색** — 지역, 방 유형, 월 분담금, 성별 필터
3. **입주 신청 / 승인·거절** — 신청 메시지 전송 → 집주인 승인 → 연락
4. **라이프스타일 프로필** — MBTI, 수면 패턴, 흡연, 청결도, 음주, 반려동물
5. **궁합 점수** — 두 사람의 라이프스타일을 가중치 합산 방식으로 0~100점 계산
6. **찜하기** — 관심 매물 저장 및 찜 목록 관리
7. **알림 시스템** — 신청 승인/거절 시 실시간 알림 (읽음 처리)
8. **통계 대시보드** — 지역별 매물 수(막대 차트), 방 유형별 분포(도넛 차트), 평균 월 분담금
9. **대시보드** — 내가 등록한 방, 신청 내역 한눈에 관리

---

## 🛠 기술 스택

| 구분 | 기술 |
|------|------|
| **Frontend** | Vue 3, Vite, Pinia, Vue Router, TailwindCSS, Axios, Chart.js |
| **Backend** | Node.js, Express.js, TypeScript, Prisma ORM, Zod |
| **Database** | PostgreSQL 15 |
| **Infra** | Docker, Docker Compose, Nginx |
| **인증** | JWT (Access Token + HttpOnly Cookie Refresh) |

---

## 🏗 아키텍처
브라우저 (Vue 3)
↓ Axios HTTP
Nginx (Port 80)
↓ /api/* 프록시
Express API (Port 4000)
↓ Prisma ORM
PostgreSQL (Port 5432)

**도메인 구조 (백엔드):**
src/domains/
├── auth/          # 회원가입, 로그인, 토큰 갱신
├── posts/         # 매물 CRUD, 궁합 점수 API
├── applications/  # 신청, 승인, 거절
├── users/         # 프로필 조회 및 수정
├── favorites/     # 찜하기 토글
├── notifications/ # 알림 목록, 읽음 처리
├── stats/         # 서비스 통계
└── tags/          # 라이프스타일 태그

---

## ⚙️ 설계 결정

**왜 월세 분담만 다루나요?**  
보증금을 나누면 권리관계가 복잡해지고 분쟁 소지가 생겨요.  
RoomMate는 "기존 입주자가 보증금을 부담하고, 월세만 함께 나눌 룸메이트를 찾는다"는 명확한 모델에 집중합니다.

**궁합 점수는 어떻게 계산하나요?**  
단순 일치/불일치가 아니라 항목별 가중치를 다르게 적용해요.

| 항목 | 가중치 | 방식 |
|------|--------|------|
| 흡연 여부 | 30점 | 일치 시 만점 |
| 수면 패턴 | 25점 | 거리 기반 (인접하면 부분 점수) |
| 청결도 | 25점 | 거리 기반 |
| 반려동물 | 12점 | 일치 시 만점 |
| MBTI | 8점 | 일치 알파벳 수 비례 |

**왜 Prisma + TypeScript인가요?**  
타입 안전성을 보장하면서 DB 스키마를 코드로 관리할 수 있어요.  
`prisma.$transaction` 으로 신청 승인 + 알림 생성을 원자적으로 처리합니다.

---

## 🚀 빠른 시작

### 1. 실행

```bash
docker compose up --build
```

### 2. DB 테이블 생성 (최초 1회)

```bash
docker exec roommate_api npx prisma db push
```

### 3. 시드 데이터 (선택)

```bash
docker exec roommate_api node dist/prisma/seed.js
```

### 4. 브라우저 접속
http://localhost

---

## 👤 테스트 계정

| 이메일 | 비밀번호 | 이름 | 특징 |
|--------|----------|------|------|
| kim@test.com | password123 | 김지수 | ISFJ, 자정 이전 취침, 청결도 4 |
| lee@test.com | password123 | 이민호 | INTJ, 새벽 1~2시 취침, 청결도 3 |
| park@test.com | password123 | 박서연 | ENFP, 새벽 2시 이후 취침, 청결도 3 |
| choi@test.com | password123 | 최준혁 | INTP, 새벽 1~2시 취침, 청결도 4 |
| jung@test.com | password123 | 정유진 | ESFJ, 자정 이전 취침, 청결도 5 |

> 전체 15명 계정 모두 `password123` 으로 로그인 가능

---

## 📁 프로젝트 구조
roommate/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # DB 스키마
│   │   └── seed.ts          # 시드 데이터 (15명, 25개 매물)
│   ├── src/
│   │   ├── domains/         # 도메인별 라우터/컨트롤러/서비스
│   │   ├── lib/             # Prisma 클라이언트, JWT, 궁합 점수 계산
│   │   ├── middleware/      # 인증, 검증, 에러 핸들러
│   │   └── app.ts           # Express 앱 진입점
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/           # 라우트별 페이지 컴포넌트
│   │   ├── components/      # 재사용 컴포넌트 (PostCard, MatchScore 등)
│   │   ├── stores/          # Pinia 상태 관리
│   │   └── services/        # Axios API 호출
│   └── Dockerfile
└── docker-compose.yml

---

## 📝 환경 변수

`.env` 파일 (backend):

```env
DATABASE_URL=postgresql://roommate:roommate@db:5432/roommate
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=4000
```

---

*© 2024 RoomMate — 나에게 딱 맞는 룸메이트를 찾으세요.*
