# RoomMate 🏠

> 나에게 딱 맞는 룸메이트를 찾는 스마트한 방법

## 빠른 시작

```bash
docker compose up --build

# 테이블 생성 (최초 1회)
docker exec roommate_api npx prisma db push

# 시드 데이터 (선택)
docker exec roommate_api npx ts-node prisma/seed.ts
```

브라우저: **http://localhost**

## 테스트 계정

| 이메일 | 비밀번호 |
|--------|---------|
| kim@test.com | password123 |
| lee@test.com | password123 |
| park@test.com | password123 |

## 기술 스택

- **Frontend**: Vue 3, Vite, Pinia, TailwindCSS, Axios
- **Backend**: Node.js, Express.js, TypeScript, Prisma ORM
- **DB**: PostgreSQL 15
- **Infra**: Docker, Docker Compose, Nginx

## 주요 기능

1. 회원가입 / 로그인 (JWT)
2. 방 매물 등록 / 탐색 (필터: 지역, 유형, 월세, 성별)
3. 입주 신청 / 승인·거절 시스템
4. 라이프스타일 프로필 (MBTI, 수면 패턴, 흡연 여부 등)
5. 대시보드 (내 매물 관리, 신청 내역)
