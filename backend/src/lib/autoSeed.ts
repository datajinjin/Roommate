import { PrismaClient, RoomType, Gender } from '@prisma/client';

const prisma = new PrismaClient();

// 지역별 동네 + 역 (제목과 지역이 항상 일치하도록 묶음)
const areaData: Record<string, { dongs: string[]; stations: string[] }> = {
  마포구:   { dongs: ['합정동', '망원동', '연남동', '공덕동'], stations: ['합정역', '망원역', '홍대입구역', '공덕역'] },
  관악구:   { dongs: ['신림동', '봉천동', '낙성대동'], stations: ['신림역', '서울대입구역', '낙성대역'] },
  성동구:   { dongs: ['성수동', '행당동', '왕십리동'], stations: ['성수역', '왕십리역', '한양대역'] },
  강남구:   { dongs: ['역삼동', '삼성동', '논현동'], stations: ['역삼역', '선릉역', '강남역'] },
  송파구:   { dongs: ['잠실동', '방이동', '문정동'], stations: ['잠실역', '석촌역', '문정역'] },
  용산구:   { dongs: ['이태원동', '한남동', '효창동'], stations: ['이태원역', '삼각지역', '한강진역'] },
  서대문구: { dongs: ['신촌동', '연희동', '창천동'], stations: ['신촌역', '이대역', '아현역'] },
  종로구:   { dongs: ['혜화동', '명륜동', '인사동'], stations: ['혜화역', '안국역', '종로3가역'] },
  광진구:   { dongs: ['화양동', '구의동', '자양동'], stations: ['건대입구역', '구의역', '강변역'] },
  중구:     { dongs: ['신당동', '회현동', '명동'], stations: ['동대문역사문화공원역', '을지로입구역', '충무로역'] },
};

const descPool = [
  '역세권이라 교통 편하고 주변 편의시설 많아요. 깔끔하게 생활하실 분 환영합니다.',
  '조용한 동네라 생활하기 좋아요. 서로 배려하면서 지낼 룸메이트 찾습니다.',
  '신축이라 시설 깨끗해요. 각자 방 독립적으로 사용 가능합니다.',
  '주변에 마트, 카페, 공원 다 있어요. 함께 즐겁게 지낼 분 구해요.',
  '햇빛 잘 들고 통풍 좋은 방이에요. 흡연 안 하시는 분 선호합니다.',
];

const roomTypes = [RoomType.ONEROOM, RoomType.TWOROOM, RoomType.OFFICETEL, RoomType.SHARE, RoomType.APARTMENT];
const roomTypeLabels: Record<string, string> = {
  ONEROOM: '원룸', TWOROOM: '투룸', OFFICETEL: '오피스텔', APARTMENT: '아파트', SHARE: '셰어하우스',
};
const genders = [Gender.ANY, Gender.ANY, Gender.MALE, Gender.FEMALE];
const tagPool = ['조용한편', '깔끔해요', '금연', '야간형', '아침형', '재택근무', '운동좋아함', '요리좋아함', '집순이/집돌이', '활발해요'];

// 월 분담금(룸메가 매달 내는 돈) 범위
const priceRange: Record<string, { rent: [number, number] }> = {
  ONEROOM:   { rent: [25, 40] },
  TWOROOM:   { rent: [30, 50] },
  OFFICETEL: { rent: [35, 55] },
  APARTMENT: { rent: [40, 60] },
  SHARE:     { rent: [20, 38] },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function autoCreatePost() {
  try {
    const users = await prisma.user.findMany({ select: { id: true } });
    if (users.length === 0) return;

    // 1) 지역 먼저 정하고  2) 그 지역의 역/동네만 뽑음 → 항상 일치
    const district = pick(Object.keys(areaData));
    const area = areaData[district];
    const dong = pick(area.dongs);
    const station = pick(area.stations);
    const roomType = pick(roomTypes);
    const range = priceRange[roomType];

    const rent = Math.floor(Math.random() * (range.rent[1] - range.rent[0]) + range.rent[0]);
    const depositMonths = pick([0, 0, 1, 2]);
    const deposit = rent * depositMonths;

    const shuffled = [...tagPool].sort(() => 0.5 - Math.random());
    const selectedTags = shuffled.slice(0, Math.floor(Math.random() * 3) + 1);

    const tagRecords = await Promise.all(
      selectedTags.map(name =>
        prisma.tag.upsert({ where: { name }, update: {}, create: { name } })
      )
    );

    await prisma.post.create({
      data: {
        title: `${station} 근처 ${roomTypeLabels[roomType]} 룸메이트 구해요 — ${district}`,
        description: pick(descPool),
        location: `서울 ${district} ${dong}`,
        district,
        roomType,
        rent,
        deposit,
        preferGender: pick(genders),
        authorId: pick(users).id,
        moveInDate: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000),
        tags: { create: tagRecords.map(t => ({ tag: { connect: { id: t.id } } })) },
      },
    });

    console.log(`✅ Auto post: ${district} ${station} ${roomTypeLabels[roomType]} 월 ${rent}만원`);
  } catch (e) {
    console.error('Auto seed error:', e);
  }
}