import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../../middleware/authenticate';

export const favoriteRouter = Router();

// 찜하기 / 찜 취소 (토글)
favoriteRouter.post('/:postId', authenticate, async (req, res, next) => {
  try {
    const { postId } = req.params;
    const userId = req.user!.userId;

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: '매물을 찾을 수 없습니다.' } });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      res.json({ success: true, data: { favorited: false } });
    } else {
      await prisma.favorite.create({ data: { userId, postId } });
      res.json({ success: true, data: { favorited: true } });
    }
  } catch (e) { next(e); }
});

// 내 찜 목록
favoriteRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.userId },
      include: {
        post: {
          select: {
            id: true, title: true, location: true, district: true,
            roomType: true, rent: true, deposit: true, status: true,
            preferGender: true, createdAt: true,
            author: { select: { id: true, name: true, age: true, gender: true, mbti: true } },
            tags: { select: { tag: { select: { id: true, name: true, color: true } } } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      data: favorites.map(f => ({
        ...f,
        post: { ...f.post, tags: f.post.tags.map((pt: any) => pt.tag) },
      })),
    });
  } catch (e) { next(e); }
});

// 특정 매물 찜 여부 확인
favoriteRouter.get('/check/:postId', authenticate, async (req, res, next) => {
  try {
    const existing = await prisma.favorite.findUnique({
      where: { userId_postId: { userId: req.user!.userId, postId: req.params.postId } },
    });
    res.json({ success: true, data: { favorited: !!existing } });
  } catch (e) { next(e); }
});