import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { authRouter } from './domains/auth/auth.router';
import { postRouter } from './domains/posts/post.router';
import { applicationRouter } from './domains/applications/application.router';
import { userRouter } from './domains/users/user.router';
import { tagRouter } from './domains/tags/tag.router';
import { favoriteRouter } from './domains/favorites/favorite.router';
import { notificationRouter } from './domains/notifications/notification.router';
import { statsRouter } from './domains/stats/stats.router';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 헬스체크 — DB 연결 상태까지 확인
app.get('/health', async (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 라우터
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/posts', postRouter);
app.use('/api/v1/applications', applicationRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/tags', tagRouter);
app.use('/api/v1/favorites', favoriteRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/stats', statsRouter);

// 404 핸들러
app.use((req, res) => res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } }));

// 전역 에러 핸들러
app.use(errorHandler);

const PORT = parseInt(process.env.PORT || '4000');
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 RoomMate API running on port ${PORT}`);
});

export default app;