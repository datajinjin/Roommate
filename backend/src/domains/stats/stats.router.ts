import { Router } from 'express';
import { prisma } from '../../lib/prisma';

export const statsRouter = Router();

const ROOM_TYPE_LABELS: Record<string, string> = {
  ONEROOM: '원룸', TWOROOM: '투룸', OFFICETEL: '오피스텔',
  APARTMENT: '아파트', SHARE: '셰어하우스',
};

statsRouter.get('/', async (_req, res, next) => {
  try {
    const [totalPosts, totalUsers, openPosts, totalApplications, posts] = await Promise.all([
      prisma.post.count(),
      prisma.user.count(),
      prisma.post.count({ where: { status: 'OPEN' } }),
      prisma.application.count(),
      prisma.post.findMany({ select: { district: true, rent: true, roomType: true } }),
    ]);

    // 지역별 매물 수 (많은 순)
    const districtMap: Record<string, number> = {};
    for (const p of posts) {
      districtMap[p.district] = (districtMap[p.district] ?? 0) + 1;
    }
    const byDistrict = Object.entries(districtMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // 방 유형별 매물 수
    const roomTypeMap: Record<string, number> = {};
    for (const p of posts) {
      roomTypeMap[p.roomType] = (roomTypeMap[p.roomType] ?? 0) + 1;
    }
    const byRoomType = Object.entries(roomTypeMap)
      .map(([type, count]) => ({ type, label: ROOM_TYPE_LABELS[type] ?? type, count }));

    // 평균 / 최저 / 최고 월세
    const rents = posts.map(p => p.rent);
    const avgRent = rents.length ? Math.round(rents.reduce((s, r) => s + r, 0) / rents.length) : 0;
    const minRent = rents.length ? Math.min(...rents) : 0;
    const maxRent = rents.length ? Math.max(...rents) : 0;

    res.json({
      success: true,
      data: {
        totalPosts, totalUsers, openPosts, totalApplications,
        avgRent, minRent, maxRent,
        byDistrict, byRoomType,
      },
    });
  } catch (e) { next(e); }
});