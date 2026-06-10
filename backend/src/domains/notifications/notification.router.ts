import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../../middleware/authenticate';

export const notificationRouter = Router();

// 내 알림 목록 (최근 20개)
notificationRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user!.userId, read: false },
    });
    res.json({ success: true, data: { notifications, unreadCount } });
  } catch (e) { next(e); }
});

// 알림 하나 읽음 처리
notificationRouter.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    const notif = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!notif || notif.userId !== req.user!.userId) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: '알림을 찾을 수 없습니다.' } });
    }
    await prisma.notification.update({ where: { id: req.params.id }, data: { read: true } });
    res.json({ success: true });
  } catch (e) { next(e); }
});

// 전체 읽음 처리
notificationRouter.patch('/read-all', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, read: false },
      data: { read: true },
    });
    res.json({ success: true });
  } catch (e) { next(e); }
});