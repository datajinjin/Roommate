import { PrismaClient, RoomType, Gender } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding...');

  const tags = await Promise.all([
    prisma.tag.upsert({ where: { name: '조용한편' }, update: {}, create: { name: '조용한편', color: '#6366F1' } }),
    prisma.tag.upsert({ where: { name: '깔끔해요' }, update: {}, create: { name: '깔끔해요', color: '#10B981' } }),
    prisma.tag.upsert({ where: { name: '야간형' }, update: {}, create: { name: '야간형', color: '#F59E0B' } }),
    prisma.tag.upsert({ where: { name: '아침형' }, update: {}, create: { name: '아침형', color: '#3B82F6' } }),
    prisma.tag.upsert({ where: { name: '재택근무' }, update: {}, create: { name: '재택근무', color: '#8B5CF6' } }),
    prisma.tag.upsert({ where: { name: '반려동물있음' }, update: {}, create: { name: '반려동물있음', color: '#EF4444' } }),
    prisma.tag.upsert({ where: { name: '요리좋아함' }, update: {}, create: { name: '요리좋아함', color: '#F97316' } }),
    prisma.tag.upsert({ where: { name: '금연' }, update: {}, create: { name: '금연', color: '#14B8A6' } }),
  ]);

  const tagMap = Object.fromEntries(tags.map(t => [t.name, t]));
  const pw = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'kim@test.com' }, update: {},
      create: { email: 'kim@test.com', password: pw, name: '김지수', age: 24, gender: Gender.FEMALE,
        bio: '조용하고 깔끔하게 생활합니다. 직장인이라 평일엔 늦게 귀가해요.', job: '직장인',
        location: '서울 마포구', mbti: 'ISFJ', sleepTime: '12시 이전', smoking: false,
        drinking: '가끔', cleanLevel: 4 },
    }),
    prisma.user.upsert({
      where: { email: 'lee@test.com' }, update: {},
      create: { email: 'lee@test.com', password: pw, name: '이민호', age: 26, gender: Gender.MALE,
        bio: '대학원생입니다. 집에서 공부하는 시간이 많아요.', job: '대학원생',
        location: '서울 관악구', mbti: 'INTJ', sleepTime: '새벽 1~2시', smoking: false,
        drinking: '거의 안함', cleanLevel: 3 },
    }),
    prisma.user.upsert({
      where: { email: 'park@test.com' }, update: {},
      create: { email: 'park@test.com', password: pw, name: '박서연', age: 23, gender: Gender.FEMALE,
        bio: '프리랜서 디자이너예요. 재택근무 많이 해요!', job: '프리랜서',
        location: '서울 성동구', mbti: 'ENFP', sleepTime: '새벽 2시 이후', smoking: false,
        drinking: '가끔', cleanLevel: 3 },
    }),
  ]);

  const posts = await Promise.all([
    prisma.post.create({
      data: {
        title: '마포구 합정 원룸 룸메이트 구해요 — 여성분 환영',
        description: '합정역 도보 5분 원룸입니다. 방 2개라 각자 방 사용 가능해요. 저는 직장인이라 평일엔 늦게 귀가하고 주말에도 조용히 지내는 편입니다. 청결에 예민한 편이라 함께 규칙 정해서 지내고 싶어요. 반려동물 없으신 분 선호합니다.',
        location: '서울 마포구 합정동', district: '마포구',
        roomType: RoomType.TWOROOM, rent: 55, deposit: 500,
        moveInDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        preferGender: Gender.FEMALE, authorId: users[0].id,
        tags: { create: [
          { tag: { connect: { id: tagMap['조용한편'].id } } },
          { tag: { connect: { id: tagMap['깔끔해요'].id } } },
          { tag: { connect: { id: tagMap['금연'].id } } },
        ]},
      },
    }),
    prisma.post.create({
      data: {
        title: '관악구 신림 셰어하우스 — 대학(원)생 환영',
        description: '서울대입구역 근처 셰어하우스입니다. 공용 거실/주방 있고 각자 방은 분리되어 있어요. 공부하는 분들끼리 조용한 환경 만들고 싶어요. 가끔 같이 밥도 해먹는 분위기 좋아요.',
        location: '서울 관악구 신림동', district: '관악구',
        roomType: RoomType.SHARE, rent: 40, deposit: 300,
        moveInDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        preferGender: Gender.ANY, authorId: users[1].id,
        tags: { create: [
          { tag: { connect: { id: tagMap['조용한편'].id } } },
          { tag: { connect: { id: tagMap['요리좋아함'].id } } },
          { tag: { connect: { id: tagMap['금연'].id } } },
        ]},
      },
    }),
    prisma.post.create({
      data: {
        title: '성동구 성수 오피스텔 룸메이트 — 재택근무자 우대',
        description: '성수역 5분 거리 오피스텔입니다. 제가 프리랜서라 낮에 집에 있는 편이에요. 비슷하게 재택하시는 분이면 더 잘 맞을 것 같아요! 카페처럼 각자 작업하는 분위기 선호합니다.',
        location: '서울 성동구 성수동', district: '성동구',
        roomType: RoomType.OFFICETEL, rent: 65, deposit: 1000,
        moveInDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        preferGender: Gender.ANY, authorId: users[2].id,
        tags: { create: [
          { tag: { connect: { id: tagMap['재택근무'].id } } },
          { tag: { connect: { id: tagMap['야간형'].id } } },
        ]},
      },
    }),
    prisma.post.create({
      data: {
        title: '강남구 역삼 아파트 룸메이트 — 직장인',
        description: '역삼역 근처 아파트 방 하나 셰어합니다. 거실 공용 사용, 주방도 함께 써요. 출퇴근 직장인 환경이라 평일 낮엔 조용합니다. 깔끔하게 지내실 분 환영해요.',
        location: '서울 강남구 역삼동', district: '강남구',
        roomType: RoomType.APARTMENT, rent: 75, deposit: 1000,
        moveInDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        preferGender: Gender.ANY, authorId: users[0].id,
        tags: { create: [
          { tag: { connect: { id: tagMap['깔끔해요'].id } } },
          { tag: { connect: { id: tagMap['아침형'].id } } },
          { tag: { connect: { id: tagMap['금연'].id } } },
        ]},
      },
    }),
  ]);

  console.log(`✅ Created ${tags.length} tags, ${users.length} users, ${posts.length} posts`);
  console.log('\n📧 Test accounts:');
  console.log('  kim@test.com / password123');
  console.log('  lee@test.com / password123');
  console.log('  park@test.com / password123');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
