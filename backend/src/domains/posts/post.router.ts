import { Router } from 'express';
import { postController } from './post.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { CreatePostDto, UpdatePostDto } from './post.dto';
import { applicationController } from '../applications/application.controller';
import { ApplyDto } from '../applications/application.dto';
import { prisma } from '../../lib/prisma';
import { calculateMatchScore } from '../../lib/matchScore';

export const postRouter = Router();
postRouter.get('/',            postController.findAll.bind(postController));
postRouter.get('/:id',         postController.findOne.bind(postController));
postRouter.post('/',           authenticate, validate(CreatePostDto), postController.create.bind(postController));
postRouter.patch('/:id',       authenticate, validate(UpdatePostDto), postController.update.bind(postController));
postRouter.delete('/:id',      authenticate, postController.delete.bind(postController));
postRouter.patch('/:id/close', authenticate, postController.close.bind(postController));

// 매물 작성자와 나의 라이프스타일 궁합 점수
postRouter.get('/:id/match', authenticate, async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      select: {
        authorId: true,
        author: {
          select: { smoking: true, sleepTime: true, cleanLevel: true, petAllowed: true, mbti: true, drinking: true },
        },
      },
    });
    if (!post) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: '매물을 찾을 수 없습니다.' } });
    }

    // 본인 게시글이면 궁합 계산 안 함
    if (post.authorId === req.user!.userId) {
      return res.json({ success: true, data: { isOwn: true } });
    }

    const me = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { smoking: true, sleepTime: true, cleanLevel: true, petAllowed: true, mbti: true, drinking: true },
    });
    if (!me) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' } });
    }

    const result = calculateMatchScore(me, post.author);
    res.json({ success: true, data: { isOwn: false, ...result } });
  } catch (e) { next(e); }
});

postRouter.post('/:postId/apply',       authenticate, validate(ApplyDto), applicationController.apply.bind(applicationController));
postRouter.get('/:postId/applications', authenticate, applicationController.listByPost.bind(applicationController));