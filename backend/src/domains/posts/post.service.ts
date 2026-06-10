import { RoomType, Gender, PostStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import type { CreatePostDtoType, UpdatePostDtoType } from './post.dto';

const SELECT = {
  id: true, title: true, description: true, location: true, district: true,
  roomType: true, rent: true, deposit: true, moveInDate: true,
  preferGender: true, status: true, createdAt: true, updatedAt: true,
  author: { select: { id: true, name: true, profileImage: true, age: true, gender: true, mbti: true } },
  tags: { select: { tag: { select: { id: true, name: true, color: true } } } },
  _count: { select: { applications: true } },
};

const fmt = (p: any) => ({ ...p, tags: p.tags.map((pt: any) => pt.tag) });

export class PostService {
  async findAll(q: Record<string, string>) {
    const page  = Math.max(1, parseInt(q.page  || '1'));
    const limit = Math.min(20, parseInt(q.limit || '12'));
    const where: any = {};
    if (q.district && q.district !== 'ALL') where.district = q.district;
    if (q.roomType && q.roomType !== 'ALL') where.roomType = q.roomType as RoomType;
    if (q.status   && q.status   !== 'ALL') where.status   = q.status   as PostStatus;
    if (q.preferGender && q.preferGender !== 'ALL') where.preferGender = q.preferGender as Gender;
    if (q.search) where.OR = [
      { title:       { contains: q.search, mode: 'insensitive' } },
      { location:    { contains: q.search, mode: 'insensitive' } },
      { description: { contains: q.search, mode: 'insensitive' } },
    ];
    if (q.maxRent) where.rent = { lte: parseInt(q.maxRent) };
    const orderBy: any = q.sort === 'rent_asc' ? { rent: 'asc' } : q.sort === 'rent_desc' ? { rent: 'desc' } : { createdAt: 'desc' };
    const [posts, total] = await Promise.all([
      prisma.post.findMany({ where, orderBy, skip: (page-1)*limit, take: limit, select: SELECT }),
      prisma.post.count({ where }),
    ]);
    return { posts: posts.map(fmt), meta: { page, limit, total, totalPages: Math.ceil(total/limit) } };
  }

  async findOne(id: string) {
    const p = await prisma.post.findUnique({ where: { id }, select: SELECT });
    if (!p) throw ApiError.notFound('게시글을 찾을 수 없습니다.');
    return fmt(p);
  }

  async create(authorId: string, dto: CreatePostDtoType) {
    const tagIds = await this.resolveTags(dto.tagNames);
    const p = await prisma.post.create({
      data: {
        title: dto.title, description: dto.description, location: dto.location,
        district: dto.district, roomType: dto.roomType as RoomType,
        rent: dto.rent, deposit: dto.deposit,
        moveInDate: dto.moveInDate ? new Date(dto.moveInDate) : null,
        preferGender: (dto.preferGender || 'ANY') as Gender, authorId,
        tags: { create: tagIds.map(id => ({ tag: { connect: { id } } })) },
      },
      select: SELECT,
    });
    return fmt(p);
  }

  async update(id: string, userId: string, dto: UpdatePostDtoType) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw ApiError.notFound();
    if (post.authorId !== userId) throw ApiError.forbidden();
    const data: any = { ...dto };
    delete data.tagNames;
    if (dto.moveInDate) data.moveInDate = new Date(dto.moveInDate);
    if (dto.tagNames !== undefined) {
      const ids = await this.resolveTags(dto.tagNames);
      await prisma.postTag.deleteMany({ where: { postId: id } });
      await prisma.postTag.createMany({ data: ids.map(tagId => ({ postId: id, tagId })) });
    }
    return fmt(await prisma.post.update({ where: { id }, data, select: SELECT }));
  }

  async delete(id: string, userId: string) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw ApiError.notFound();
    if (post.authorId !== userId) throw ApiError.forbidden();
    await prisma.post.delete({ where: { id } });
  }

  async close(id: string, userId: string) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw ApiError.notFound();
    if (post.authorId !== userId) throw ApiError.forbidden();
    return fmt(await prisma.post.update({ where: { id }, data: { status: 'CLOSED' }, select: SELECT }));
  }

  private async resolveTags(names: string[]): Promise<string[]> {
    return Promise.all(names.map(async name => {
      const t = await prisma.tag.upsert({ where: { name }, update: {}, create: { name } });
      return t.id;
    }));
  }
}

export const postService = new PostService();
