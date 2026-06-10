import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';

export class ApplicationService {
  async apply(postId: string, applicantId: string, message?: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw ApiError.notFound('게시글을 찾을 수 없습니다.');
    if (post.status === 'CLOSED') throw ApiError.badRequest('마감된 게시글입니다.');
    if (post.authorId === applicantId) throw ApiError.badRequest('본인 게시글에는 신청할 수 없습니다.');
    const exists = await prisma.application.findUnique({ where: { postId_applicantId: { postId, applicantId } } });
    if (exists) throw ApiError.conflict('이미 신청한 게시글입니다.');
    return prisma.application.create({
      data: { postId, applicantId, message },
      include: { applicant: { select: { id: true, name: true, age: true, gender: true, mbti: true, bio: true } } },
    });
  }

  async listByPost(postId: string, requesterId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw ApiError.notFound();
    if (post.authorId !== requesterId) throw ApiError.forbidden();
    return prisma.application.findMany({
      where: { postId },
      include: { applicant: { select: { id: true, name: true, age: true, gender: true, mbti: true, bio: true, profileImage: true, job: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

 async updateStatus(id: string, requesterId: string, status: 'APPROVED' | 'REJECTED') {
    const app = await prisma.application.findUnique({ where: { id }, include: { post: true } });
    if (!app) throw ApiError.notFound();
    if (app.post.authorId !== requesterId) throw ApiError.forbidden();

    // 트랜잭션으로 신청 상태 변경 + 알림 생성을 한 번에 처리
    const [updated] = await prisma.$transaction([
      prisma.application.update({ where: { id }, data: { status } }),
      prisma.notification.create({
        data: {
          userId: app.applicantId,
          title: status === 'APPROVED' ? '🎉 신청이 승인됐어요!' : '신청 결과 안내',
          message: status === 'APPROVED'
            ? `"${app.post.title}" 입주 신청이 승인됐습니다. 이제 집주인과 연락할 수 있어요!`
            : `"${app.post.title}" 입주 신청이 아쉽게도 거절됐습니다. 다른 좋은 방을 찾아보세요.`,
          link: `/posts/${app.postId}`,
        },
      }),
    ]);

    return updated;
  }
}
export const applicationService = new ApplicationService();
