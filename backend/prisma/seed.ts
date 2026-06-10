import { PrismaClient, RoomType, Gender } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding...');

  // 기존 데이터 정리
  await prisma.application.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  // 태그
  const tagDefs = [
    ['조용한편', '#6366F1'], ['깔끔해요', '#10B981'], ['야간형', '#F59E0B'],
    ['아침형', '#3B82F6'], ['재택근무', '#8B5CF6'], ['반려동물있음', '#EF4444'],
    ['요리좋아함', '#F97316'], ['금연', '#14B8A6'], ['운동좋아함', '#06B6D4'],
    ['집순이/집돌이', '#84CC16'], ['활발해요', '#EC4899'], ['취준생', '#F43F5E'],
  ];
  const tagMap: Record<string, any> = {};
  for (const [name, color] of tagDefs) {
    tagMap[name] = await prisma.tag.create({ data: { name, color } });
  }

  const pw = await bcrypt.hash('password123', 10);

  // 사용자 15명 — 라이프스타일 제각각
  const userDefs = [
    { email: 'kim@test.com',  name: '김지수', age: 24, gender: Gender.FEMALE, job: '직장인',   location: '서울 마포구',   mbti: 'ISFJ', sleepTime: '자정 이전',    smoking: false, drinking: '가끔',     cleanLevel: 4, bio: '조용하고 깔끔하게 생활합니다. 평일엔 늦게 귀가해요.' },
    { email: 'lee@test.com',  name: '이민호', age: 26, gender: Gender.MALE,   job: '대학원생', location: '서울 관악구',   mbti: 'INTJ', sleepTime: '새벽 1~2시',   smoking: false, drinking: '거의 안함', cleanLevel: 3, bio: '대학원생입니다. 집에서 공부하는 시간이 많아요.' },
    { email: 'park@test.com', name: '박서연', age: 23, gender: Gender.FEMALE, job: '프리랜서', location: '서울 성동구',   mbti: 'ENFP', sleepTime: '새벽 2시 이후', smoking: false, drinking: '가끔',     cleanLevel: 3, bio: '프리랜서 디자이너예요. 재택근무 많이 해요!' },
    { email: 'choi@test.com', name: '최준혁', age: 27, gender: Gender.MALE,   job: '개발자',   location: '서울 강남구',   mbti: 'INTP', sleepTime: '새벽 1~2시',   smoking: false, drinking: '거의 안함', cleanLevel: 4, bio: '개발자입니다. 주말엔 주로 집에서 코딩해요.' },
    { email: 'jung@test.com', name: '정유진', age: 25, gender: Gender.FEMALE, job: '간호사',   location: '서울 송파구',   mbti: 'ESFJ', sleepTime: '자정 이전',    smoking: false, drinking: '가끔',     cleanLevel: 5, bio: '간호사예요. 교대 근무라 생활 패턴이 불규칙해요.' },
    { email: 'han@test.com',  name: '한동훈', age: 28, gender: Gender.MALE,   job: '직장인',   location: '서울 마포구',   mbti: 'ENFJ', sleepTime: '새벽 1~2시',   smoking: false, drinking: '주 1회',   cleanLevel: 3, bio: '스타트업 다녀요. 주로 늦게 퇴근합니다.' },
    { email: 'yoon@test.com', name: '윤소희', age: 22, gender: Gender.FEMALE, job: '대학생',   location: '서울 관악구',   mbti: 'ISFP', sleepTime: '새벽 2시 이후', smoking: false, drinking: '가끔',     cleanLevel: 3, bio: '대학교 4학년, 취준 중이에요.' },
    { email: 'oh@test.com',   name: '오태양', age: 29, gender: Gender.MALE,   job: '직장인',   location: '서울 용산구',   mbti: 'ESTP', sleepTime: '밤 11시 이전',  smoking: false, drinking: '주 1회',   cleanLevel: 4, bio: '운동 좋아하는 직장인이에요. 아침형 인간!' },
    { email: 'seo@test.com',  name: '서지안', age: 25, gender: Gender.FEMALE, job: '디자이너', location: '서울 서대문구', mbti: 'INFP', sleepTime: '자정 이전',    smoking: false, drinking: '거의 안함', cleanLevel: 4, bio: '차분한 성격이에요. 식물 키우는 거 좋아해요.' },
    { email: 'kang@test.com', name: '강현우', age: 30, gender: Gender.MALE,   job: '직장인',   location: '서울 강남구',   mbti: 'ENTJ', sleepTime: '밤 11시 이전',  smoking: false, drinking: '주 1회',   cleanLevel: 4, bio: '규칙적인 생활 선호합니다. 깔끔해요.' },
    { email: 'lim@test.com',  name: '임채원', age: 23, gender: Gender.FEMALE, job: '대학생',   location: '서울 광진구',   mbti: 'ENFP', sleepTime: '새벽 1~2시',   smoking: false, drinking: '가끔',     cleanLevel: 3, bio: '건대 근처 대학생이에요. 활발한 편!' },
    { email: 'shin@test.com', name: '신재민', age: 27, gender: Gender.MALE,   job: '프리랜서', location: '서울 성동구',   mbti: 'ISTP', sleepTime: '새벽 2시 이후', smoking: false, drinking: '거의 안함', cleanLevel: 3, bio: '영상 편집 프리랜서예요. 야간형입니다.' },
    { email: 'moon@test.com', name: '문하늘', age: 24, gender: Gender.FEMALE, job: '직장인',   location: '서울 종로구',   mbti: 'ISFJ', sleepTime: '자정 이전',    smoking: false, drinking: '가끔',     cleanLevel: 5, bio: '깔끔한 거 정말 중요하게 생각해요.' },
    { email: 'bae@test.com',  name: '배준서', age: 26, gender: Gender.MALE,   job: '대학원생', location: '서울 중구',     mbti: 'INFJ', sleepTime: '자정 이전',    smoking: false, drinking: '거의 안함', cleanLevel: 4, bio: '조용히 지내요. 책 읽는 거 좋아합니다.' },
    { email: 'noh@test.com',  name: '노은채', age: 25, gender: Gender.FEMALE, job: '직장인',   location: '서울 송파구',   mbti: 'ESFP', sleepTime: '새벽 1~2시',   smoking: false, drinking: '주 1회',   cleanLevel: 3, bio: '사교적이에요. 같이 밥 먹을 룸메 환영!' },
  ];

  const users: any[] = [];
  for (const u of userDefs) {
    users.push(await prisma.user.create({ data: { ...u, password: pw } }));
  }

  // 지역별 동네/역
  const areas: Record<string, { dong: string; station: string }[]> = {
    마포구:   [{ dong: '합정동', station: '합정역' }, { dong: '망원동', station: '망원역' }, { dong: '연남동', station: '홍대입구역' }],
    관악구:   [{ dong: '신림동', station: '신림역' }, { dong: '봉천동', station: '서울대입구역' }],
    성동구:   [{ dong: '성수동', station: '성수역' }, { dong: '왕십리동', station: '왕십리역' }],
    강남구:   [{ dong: '역삼동', station: '역삼역' }, { dong: '삼성동', station: '선릉역' }],
    송파구:   [{ dong: '잠실동', station: '잠실역' }, { dong: '방이동', station: '석촌역' }],
    용산구:   [{ dong: '이태원동', station: '이태원역' }, { dong: '한남동', station: '한강진역' }],
    서대문구: [{ dong: '신촌동', station: '신촌역' }, { dong: '연희동', station: '홍대입구역' }],
    광진구:   [{ dong: '화양동', station: '건대입구역' }, { dong: '구의동', station: '구의역' }],
    종로구:   [{ dong: '혜화동', station: '혜화역' }, { dong: '명륜동', station: '혜화역' }],
    중구:     [{ dong: '신당동', station: '동대문역사문화공원역' }, { dong: '회현동', station: '회현역' }],
  };

  const rl: Record<string, string> = { ONEROOM: '원룸', TWOROOM: '투룸', OFFICETEL: '오피스텔', APARTMENT: '아파트', SHARE: '셰어하우스' };
  const rentR: Record<string, [number, number]> = {
    ONEROOM: [25, 40], TWOROOM: [30, 50], OFFICETEL: [35, 55], APARTMENT: [40, 60], SHARE: [20, 38],
  };
  const descs = [
    '역세권이라 교통 편하고 주변 편의시설 많아요. 깔끔하게 생활하실 분 환영합니다.',
    '조용한 동네라 생활하기 좋아요. 서로 배려하면서 지낼 룸메이트 찾습니다.',
    '신축이라 시설 깨끗해요. 각자 방 독립적으로 사용 가능합니다.',
    '주변에 마트, 카페, 공원 다 있어요. 함께 즐겁게 지낼 분 구해요.',
    '햇빛 잘 들고 통풍 좋아요. 금연하시는 분 선호합니다.',
    '집에서 보내는 시간이 많아 조용한 분이면 좋겠어요. 반려동물은 없어요.',
  ];
  const tagSets = [
    ['조용한편', '깔끔해요', '금연'], ['야간형', '재택근무'], ['아침형', '운동좋아함', '금연'],
    ['요리좋아함', '활발해요'], ['집순이/집돌이', '조용한편'], ['깔끔해요', '금연'],
    ['취준생', '조용한편'], ['재택근무', '깔끔해요', '금연'],
  ];
  const districts = Object.keys(areas);
  const roomTypes = Object.keys(rl);
  const genders = [Gender.ANY, Gender.ANY, Gender.MALE, Gender.FEMALE];
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

  // 매물 25개 — 다양한 사용자가 올린 것처럼
  let count = 0;
  for (let i = 0; i < 25; i++) {
    const district = pick(districts);
    const spot = pick(areas[district]);
    const roomType = pick(roomTypes);
    const [min, max] = rentR[roomType];
    const rent = Math.floor(Math.random() * (max - min) + min);
    const author = pick(users);
    const tagList = pick(tagSets);

    await prisma.post.create({
      data: {
        title: `${spot.station} 근처 ${rl[roomType]} 룸메이트 구해요 — ${district}`,
        description: pick(descs),
        location: `서울 ${district} ${spot.dong}`,
        district,
        roomType: roomType as RoomType,
        rent,
        deposit: 0, // 보증금은 전부 협의 (기존 입주자 부담)
        preferGender: pick(genders),
        status: 'OPEN',
        authorId: author.id,
        moveInDate: new Date(Date.now() + Math.floor(Math.random() * 30 + 3) * 86400000),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 14) * 86400000),
        tags: { create: tagList.map(name => ({ tag: { connect: { id: tagMap[name].id } } })) },
      },
    });
    count++;
  }

  console.log(`✅ 태그 ${tagDefs.length}개, 사용자 ${users.length}명, 매물 ${count}개 생성 완료`);
  console.log('📧 테스트 계정: kim@test.com / password123');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());