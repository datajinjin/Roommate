import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import type { UpdateProfileDtoType } from './user.dto';

const SEL = { id:true, email:true, name:true, age:true, gender:true, bio:true, job:true,
  profileImage:true, location:true, mbti:true, sleepTime:true, smoking:true,
  drinking:true, petAllowed:true, cleanLevel:true, instagramUrl:true, createdAt:true };

export class UserService {
  async findMe(id: string) {
    const u = await prisma.user.findUnique({ where: { id }, select: SEL });
    if (!u) throw ApiError.notFound();
    return u;
  }
  async updateMe(id: string, dto: UpdateProfileDtoType) {
    return prisma.user.update({ where: { id }, data: dto as any, select: SEL });
  }
  async getMyPosts(id: string) {
    return prisma.post.findMany({
      where: { authorId: id }, orderBy: { createdAt: 'desc' },
      select: { id:true, title:true, district:true, roomType:true, rent:true, status:true, createdAt:true,
        tags: { select: { tag: { select: { id:true, name:true, color:true } } } },
        _count: { select: { applications: true } } },
    }).then(ps => ps.map(p => ({ ...p, tags: p.tags.map((pt:any) => pt.tag) })));
  }
  async getMyApplications(id: string) {
    return prisma.application.findMany({
      where: { applicantId: id }, orderBy: { createdAt: 'desc' },
      include: { post: { select: { id:true, title:true, district:true, roomType:true, rent:true, status:true,
        author: { select: { id:true, name:true } } } } },
    });
  }
}
export const userService = new UserService();
