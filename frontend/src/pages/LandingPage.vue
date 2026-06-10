<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth.store';

const auth = useAuthStore();

const canvasRef = ref<HTMLCanvasElement | null>(null);
let animFrame: number;

onMounted(() => {
  const obs = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
    }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;
  const mouse = { x: -9999, y: -9999 };

  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resize();
  window.addEventListener('resize', resize);

  const section = canvas.parentElement;
  section?.addEventListener('mousemove', (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  section?.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  const nodes = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.5 + 1,
  }));

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    nodes.forEach(n => {
      const dx = mouse.x - n.x, dy = mouse.y - n.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 120) { n.x += dx * 0.03; n.y += dy * 0.03; }
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
    });
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const dx = nodes[i].x-nodes[j].x, dy = nodes[i].y-nodes[j].y;
        const d = Math.sqrt(dx*dx+dy*dy);
        if (d < 150) {
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(249,115,22,${(1-d/150)*0.5})`; ctx.lineWidth = 0.8; ctx.stroke();
        }
      }
    }
    nodes.forEach(n => {
      const dx = mouse.x-n.x, dy = mouse.y-n.y;
      const near = Math.sqrt(dx*dx+dy*dy) < 120;
      ctx.beginPath(); ctx.arc(n.x, n.y, near ? n.r*2.5 : n.r, 0, Math.PI*2);
      ctx.fillStyle = near ? 'rgba(249,115,22,1)' : 'rgba(249,115,22,0.5)'; ctx.fill();
    });
    animFrame = requestAnimationFrame(draw);
  };
  draw();

  onUnmounted(() => { cancelAnimationFrame(animFrame); window.removeEventListener('resize', resize); });
});

const features = [
  { icon: '🏠', title: '상세 조건 필터', desc: '지역, 월세 범위, 방 타입, 선호 성별로 나에게 딱 맞는 방을 빠르게 찾으세요.' },
  { icon: '👤', title: '라이프스타일 매칭', desc: 'MBTI, 수면 패턴, 흡연 여부, 청결도까지 — 나와 진짜 잘 맞는 사람을 찾으세요.' },
  { icon: '✅', title: '신청·승인 시스템', desc: '무작위 DM 없이. 신청 → 승인 → 연락까지 한 화면에서 깔끔하게.' },
];
const reviews = [
  {
    name: '김지수',
    desc: '마포구 · 직장인',
    color: 'rgba(249,115,22,0.2)',
    content: '에브리타임에서 룸메 구하다가 너무 힘들었는데 여기서 3일 만에 찾았어요. 라이프스타일 미리 확인하고 연락하니까 훨씬 편했어요.',
  },
  {
    name: '이민호',
    desc: '관악구 · 대학원생',
    color: 'rgba(99,102,241,0.2)',
    content: 'MBTI랑 수면 패턴 보고 연락했더니 정말 잘 맞는 룸메이트를 만났어요. 이런 플랫폼이 진작에 있었으면 좋았을 텐데.',
  },
  {
    name: '박서연',
    desc: '성동구 · 프리랜서',
    color: 'rgba(16,185,129,0.2)',
    content: '신청하고 승인받는 과정이 깔끔해서 좋았어요. 카카오톡 오픈채팅처럼 난잡하지 않고 딱 필요한 사람이랑만 연락할 수 있었어요.',
  },
];
</script>

<template>
  <div class="overflow-x-hidden bg-surface-950 text-white">

    <!-- Navbar -->
    <header class="fixed top-0 inset-x-0 z-50 h-14 border-b border-white/5 bg-surface-950/80 backdrop-blur-md">
      <div class="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
        <RouterLink to="/" class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-md bg-brand-500 flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <span class="text-sm font-semibold tracking-tight text-white">RoomMate</span>
        </RouterLink>
        <nav class="hidden md:flex items-center gap-8 text-sm text-surface-400">
        <a href="#how"      class="hover:text-white transition-colors">사용 방법</a>
        <a href="#reviews"  class="hover:text-white transition-colors">후기</a>
        <a href="#features" class="hover:text-white transition-colors">기능</a>
        <RouterLink to="/posts" class="hover:text-white transition-colors">방 탐색</RouterLink>
        </nav>
        <div class="flex items-center gap-3">
          <!-- 로그인 상태 -->
          <template v-if="auth.isAuthenticated">
            <RouterLink to="/posts">
              <button class="px-3 py-1.5 text-sm text-surface-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">방 탐색</button>
            </RouterLink>
            <RouterLink to="/dashboard">
              <button class="px-3 py-1.5 text-sm text-surface-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">대시보드</button>
            </RouterLink>
            <RouterLink to="/posts/create">
              <button class="px-4 py-1.5 text-sm font-medium bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors active:scale-95">+ 방 등록</button>
            </RouterLink>
            <RouterLink to="/profile">
              <div class="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 cursor-pointer hover:ring-2 hover:ring-brand-500/40 transition-all">
                {{ auth.user?.name?.[0] ?? '?' }}
              </div>
            </RouterLink>
          </template>
          <!-- 비로그인 상태 -->
          <template v-else>
            <RouterLink to="/login">
              <button class="px-3 py-1.5 text-sm text-surface-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">로그인</button>
            </RouterLink>
            <RouterLink to="/posts/create">
              <button class="px-3 py-1.5 text-sm text-surface-400 hover:text-white hover:bg-white/5 rounded-lg transition-all border border-white/10">방 등록하기</button>
            </RouterLink>
            <RouterLink to="/register">
              <button class="px-4 py-1.5 text-sm font-medium bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors active:scale-95">시작하기</button>
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <!-- ① Hero -->
    <section class="relative min-h-screen flex items-center justify-center px-6 pt-14">
      <canvas ref="canvasRef" class="absolute inset-0 w-full h-full pointer-events-none opacity-70"/>
      <div class="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"/>
      <div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-brand-500/8 rounded-full blur-3xl pointer-events-none"/>

      <div class="relative z-10 text-center max-w-4xl mx-auto">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-medium mb-8 animate-fade-in">
          <span class="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"/>
          서울 전 지역 룸메이트 매칭 플랫폼
        </div>
        <h1 class="text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.04em] leading-[1.05] text-white mb-6 animate-fade-up">
          나에게 딱 맞는<br/>
          <span class="text-surface-500">룸메이트를 찾으세요.</span>
        </h1>
        <p class="text-lg text-surface-400 max-w-xl mx-auto mb-10 leading-relaxed animate-fade-up" style="animation-delay:0.1s;opacity:0">
          라이프스타일, 수면 패턴, MBTI까지.<br/>진짜 잘 맞는 룸메이트를 찾는 가장 스마트한 방법.
        </p>
        <div class="flex items-center justify-center gap-3 animate-fade-up" style="animation-delay:0.2s;opacity:0">
          <RouterLink to="/register">
            <button class="h-12 px-8 text-sm font-semibold bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-all active:scale-95">
              무료로 시작하기
            </button>
          </RouterLink>
          <RouterLink to="/posts">
            <button class="h-12 px-8 text-sm font-semibold bg-white/5 text-white border border-white/10 rounded-xl hover:bg-white/10 transition-all">
              방 탐색하기 →
            </button>
          </RouterLink>
        </div>
        <p class="mt-6 text-xs text-surface-600 animate-fade-up" style="animation-delay:0.3s;opacity:0">회원가입 30초 · 완전 무료</p>
      </div>
    </section>

    <!-- ② Stats -->
    <section class="border-t border-white/5">
      <div class="max-w-4xl mx-auto px-6 py-14 grid grid-cols-3 gap-8">
        <div v-for="s in [{n:'1,200+',l:'등록된 매물'},{n:'98%',l:'매칭 만족도'},{n:'서울 25개',l:'구 전체 커버'}]"
          :key="s.l" class="text-center reveal">
          <div class="text-3xl font-bold tracking-tight text-white mb-1">{{ s.n }}</div>
          <div class="text-sm text-surface-500">{{ s.l }}</div>
        </div>
      </div>
    </section>

    <!-- ③ 사용 방법 — 토스 스타일 교차 레이아웃 -->
    <section id="how" class="py-24 border-t border-white/5">
      <div class="max-w-6xl mx-auto px-6 space-y-32">

        <!-- Step 1 — 텍스트 왼쪽 -->
        <div class="grid md:grid-cols-2 gap-12 items-center reveal">
          <div>
            <p class="text-xs font-semibold text-brand-400 tracking-widest uppercase mb-4">STEP 01</p>
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-5">
              원하는 조건으로<br/>방을 탐색하세요.
            </h2>
            <p class="text-surface-400 leading-relaxed text-base mb-6">
              지역구, 방 유형, 월세 범위, 선호 성별까지.<br/>
              복잡한 검색 없이 딱 맞는 조건만 필터링해서 빠르게 찾을 수 있어요.
            </p>
            <RouterLink to="/posts">
              <button class="h-10 px-5 text-sm font-medium bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white/10 transition-all">
                방 탐색하기 →
              </button>
            </RouterLink>
          </div>
          <!-- 목업 카드 -->
          <div class="relative">
            <div class="bg-white/[0.03] border border-white/8 rounded-2xl p-6 space-y-3">
              <div class="flex gap-2 flex-wrap">
                <span v-for="t in ['마포구','원룸','월 50만원 이하','여성 선호']" :key="t"
                  class="px-3 py-1 text-xs font-medium bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-full">
                  {{ t }}
                </span>
              </div>
              <div v-for="i in 3" :key="i"
                class="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-xl hover:border-white/10 transition-all cursor-pointer">
                <div>
                  <div class="text-sm font-medium text-white mb-1">합정역 도보 5분 원룸 룸메이트 구해요</div>
                  <div class="text-xs text-surface-500">마포구 · 원룸 · <span class="text-brand-400 font-medium">월 55만원</span></div>
                </div>
                <div class="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 shrink-0">김</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2 — 텍스트 오른쪽 -->
        <div class="grid md:grid-cols-2 gap-12 items-center reveal">
          <!-- 목업 카드 -->
          <div class="order-2 md:order-1 relative">
            <div class="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
              <div class="flex items-center gap-3 mb-5">
                <div class="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center text-lg font-bold text-brand-400">이</div>
                <div>
                  <div class="text-sm font-semibold text-white">이서연</div>
                  <div class="text-xs text-brand-400 font-mono">INFJ</div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="bg-white/[0.04] rounded-lg p-3">
                  <div class="text-surface-500 mb-1">취침 시간</div>
                  <div class="text-white font-medium">자정 이전</div>
                </div>
                <div class="bg-white/[0.04] rounded-lg p-3">
                  <div class="text-surface-500 mb-1">흡연</div>
                  <div class="text-white font-medium">비흡연 🚭</div>
                </div>
                <div class="bg-white/[0.04] rounded-lg p-3">
                  <div class="text-surface-500 mb-1">청결도</div>
                  <div class="text-white font-medium">★★★★☆</div>
                </div>
                <div class="bg-white/[0.04] rounded-lg p-3">
                  <div class="text-surface-500 mb-1">반려동물</div>
                  <div class="text-white font-medium">없음</div>
                </div>
              </div>
              <div class="mt-4 flex flex-wrap gap-2">
                <span v-for="t in ['조용한편','깔끔해요','재택근무']" :key="t"
                  class="px-2.5 py-1 text-xs bg-white/5 border border-white/10 text-surface-300 rounded-full">{{ t }}</span>
              </div>
            </div>
          </div>
          <div class="order-1 md:order-2">
            <p class="text-xs font-semibold text-brand-400 tracking-widest uppercase mb-4">STEP 02</p>
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-5">
              라이프스타일로<br/>나와 맞는 사람을 확인하세요.
            </h2>
            <p class="text-surface-400 leading-relaxed text-base">
              MBTI, 수면 패턴, 흡연 여부, 청결도, 반려동물까지.<br/>
              입주 전에 미리 라이프스타일을 확인하고 연락하세요.
            </p>
          </div>
        </div>

        <!-- Step 3 — 텍스트 왼쪽 -->
        <div class="grid md:grid-cols-2 gap-12 items-center reveal">
          <div>
            <p class="text-xs font-semibold text-brand-400 tracking-widest uppercase mb-4">STEP 03</p>
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-5">
              신청하고<br/>승인받으면 끝.
            </h2>
            <p class="text-surface-400 leading-relaxed text-base">
              난잡한 DM, 카카오톡 오픈채팅 없이.<br/>
              신청 메시지 전송 → 집주인 승인 → 연락.<br/>
              한 화면에서 모든 과정이 끝납니다.
            </p>
          </div>
          <!-- 목업 카드 -->
          <div class="relative">
            <div class="bg-white/[0.03] border border-white/8 rounded-2xl p-6 space-y-3">
              <div v-for="(a, i) in [
                {name:'박지훈', msg:'안녕하세요! INFP입니다. 조용히 생활해요.', status:'APPROVED', color:'text-green-400', bg:'bg-green-500/10 border-green-500/20'},
                {name:'최민서', msg:'늦게 귀가하는 편인데 괜찮을까요?', status:'PENDING', color:'text-amber-400', bg:'bg-amber-500/10 border-amber-500/20'},
                {name:'김태영', msg:'청결 중요시합니다. 같이 규칙 정해요!', status:'REJECTED', color:'text-surface-500', bg:'bg-white/5 border-white/5'},
              ]" :key="i" class="flex items-start justify-between gap-3 p-4 bg-white/[0.03] border border-white/5 rounded-xl">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <div class="w-6 h-6 rounded-full bg-brand-500/20 flex items-center justify-center text-[10px] font-bold text-brand-400">{{ a.name[0] }}</div>
                    <span class="text-sm font-medium text-white">{{ a.name }}</span>
                  </div>
                  <p class="text-xs text-surface-500 line-clamp-1">{{ a.msg }}</p>
                </div>
                <span :class="['text-xs px-2 py-1 rounded-full border shrink-0 font-medium', a.bg, a.color]">
                  {{ a.status === 'APPROVED' ? '승인됨' : a.status === 'PENDING' ? '대기중' : '거절됨' }}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
<!-- ④ Features -->
<section id="features" class="py-24 border-t border-white/5">
  <div class="max-w-5xl mx-auto px-6">

    <!-- 섹션 헤더 -->
    <div class="text-center mb-16 reveal">
      <p class="text-xs font-semibold text-brand-400 tracking-widest uppercase mb-3">왜 RoomMate인가</p>
      <h2 class="text-3xl sm:text-4xl font-bold tracking-tight mb-4">룸메이트 찾기,<br/>이제 제대로 하세요.</h2>
      <p class="text-surface-400 text-base max-w-md mx-auto leading-relaxed">
        단순한 방 구하기가 아니라, 함께 살 사람을 찾는 경험을 설계했어요.
      </p>
    </div>

    <!-- 큰 카드 2개 -->
    <div class="grid md:grid-cols-2 gap-4 mb-4">

      <!-- 카드 1 — 라이프스타일 매칭 -->
      <div class="reveal p-8 rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/12 hover:bg-white/[0.04] transition-all duration-300 group">
        <div class="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-500/30 transition-colors">
          <span class="text-lg">👤</span>
        </div>
        <h3 class="text-xl font-bold text-white mb-3">라이프스타일이 맞아야<br/>진짜 룸메이트예요.</h3>
        <p class="text-surface-400 text-sm leading-relaxed mb-6">
          MBTI, 수면 패턴, 흡연 여부, 청결도, 반려동물까지.<br/>
          입주 전에 미리 알 수 있어요.
        </p>
        <!-- 라이프스타일 태그 -->
        <div class="flex flex-wrap gap-2">
          <span v-for="t in ['INFJ','비흡연','자정 이전 취침','청결도 ★★★★','반려동물 없음','재택근무']" :key="t"
            class="px-3 py-1.5 text-xs bg-white/5 border border-white/10 text-surface-300 rounded-full">
            {{ t }}
          </span>
        </div>
      </div>

      <!-- 카드 2 — 필터 검색 -->
      <div class="reveal p-8 rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/12 hover:bg-white/[0.04] transition-all duration-300 group">
        <div class="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-500/30 transition-colors">
          <span class="text-lg">🔍</span>
        </div>
        <h3 class="text-xl font-bold text-white mb-3">원하는 조건만<br/>정확하게 찾으세요.</h3>
        <p class="text-surface-400 text-sm leading-relaxed mb-6">
          지역, 월세 범위, 방 유형, 선호 성별.<br/>
          필요한 조건만 설정하면 딱 맞는 매물만 보여요.
        </p>
        <!-- 필터 태그들 -->
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="text-xs text-surface-500 w-14 shrink-0">지역</span>
            <div class="flex gap-1.5 flex-wrap">
              <span v-for="t in ['마포구','성동구','관악구']" :key="t"
                class="px-2.5 py-1 text-xs bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-full">{{ t }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-surface-500 w-14 shrink-0">월세</span>
            <span class="px-2.5 py-1 text-xs bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-full">50만원 이하</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-surface-500 w-14 shrink-0">유형</span>
            <div class="flex gap-1.5">
              <span v-for="t in ['원룸','오피스텔']" :key="t"
                class="px-2.5 py-1 text-xs bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-full">{{ t }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 작은 카드 3개 -->
    <div class="grid sm:grid-cols-3 gap-4 mb-4">
      <div v-for="f in [
        { icon:'✅', title:'신청·승인 시스템', desc:'신청 메시지 전송 → 집주인 승인 → 연락. 한 화면에서 끝.' },
        { icon:'📊', title:'대시보드 관리', desc:'내가 등록한 방, 신청 내역을 한눈에 관리하세요.' },
        { icon:'🔒', title:'안전한 인증', desc:'JWT 기반 보안 인증으로 신뢰할 수 있는 환경.' },
      ]" :key="f.title"
        class="reveal p-6 rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04] transition-all duration-200 hover:-translate-y-1">
        <div class="text-2xl mb-4">{{ f.icon }}</div>
        <h3 class="text-base font-bold text-white mb-2">{{ f.title }}</h3>
        <p class="text-sm text-surface-500 leading-relaxed">{{ f.desc }}</p>
      </div>
    </div>

    <!-- 넓은 배너 카드 -->
    <div class="reveal p-8 rounded-2xl border border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/8 transition-all duration-300">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 class="text-xl font-bold text-white mb-2">지금 서울에 <span class="text-brand-400">1,200개</span>의 매물이 있어요.</h3>
          <p class="text-surface-400 text-sm leading-relaxed">
            마포구, 관악구, 성동구, 강남구 등 서울 전 지역.<br/>
            매일 새로운 매물이 등록되고 있어요.
          </p>
        </div>
        <RouterLink to="/posts" class="shrink-0">
          <button class="h-11 px-6 text-sm font-semibold bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-all active:scale-95 whitespace-nowrap">
            지금 탐색하기 →
          </button>
        </RouterLink>
      </div>
    </div>

  </div>
</section>
<!-- ⑤ 후기 -->
<section id="reviews" class="py-24 border-t border-white/5">
  <div class="max-w-5xl mx-auto px-6">
    <div class="text-center mb-14 reveal">
      <p class="text-xs font-semibold text-brand-400 tracking-widest uppercase mb-3">사용자 후기</p>
      <h2 class="text-3xl sm:text-4xl font-bold tracking-tight">실제로 룸메이트를<br/>찾은 사람들의 이야기</h2>
    </div>

    <div class="grid sm:grid-cols-3 gap-4">
      <div v-for="r in reviews" :key="r.name"
        class="reveal p-6 rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/12 hover:bg-white/[0.04] transition-all duration-200">
        <!-- 별점 -->
        <div class="flex gap-0.5 mb-4">
          <span v-for="i in 5" :key="i" class="text-brand-400 text-sm">★</span>
        </div>
        <!-- 후기 내용 -->
        <p class="text-sm text-surface-300 leading-relaxed mb-5">{{ r.content }}</p>
        <!-- 작성자 -->
        <div class="flex items-center gap-3 pt-4 border-t border-white/5">
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-brand-400 shrink-0"
            :style="`background: ${r.color}`">
            {{ r.name[0] }}
          </div>
          <div>
            <div class="text-xs font-semibold text-white">{{ r.name }}</div>
            <div class="text-xs text-surface-500">{{ r.desc }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
    <!-- ⑤ CTA -->
    <section class="py-32 border-t border-white/5 text-center">
      <div class="max-w-xl mx-auto px-6 reveal">
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight mb-5">
          지금 바로 시작하세요.
        </h2>
        <p class="text-surface-400 text-base mb-10 leading-relaxed">
          매달 수백 명이 RoomMate에서<br/>새로운 룸메이트를 만나고 있습니다.
        </p>
        <RouterLink to="/register">
          <button class="h-12 px-10 text-sm font-semibold bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-all active:scale-95">
            무료로 시작하기
          </button>
        </RouterLink>
        <p class="mt-4 text-xs text-surface-600">신용카드 불필요 · 회원가입 30초</p>
      </div>
    </section>

    <!-- Footer -->
    <footer class="border-t border-white/5 py-10 px-6">
      <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <div class="w-5 h-5 rounded-md bg-brand-500 flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
            </svg>
          </div>
          <span class="text-sm font-medium text-surface-400">RoomMate</span>
        </div>
        <p class="text-xs text-surface-600">© 2024 RoomMate. 나에게 딱 맞는 룸메이트를 찾으세요.</p>
      </div>
    </footer>

  </div>
</template>

<style scoped>
.reveal { opacity:0; transform:translateY(20px); transition: opacity .6s ease, transform .6s ease; }
.reveal.revealed { opacity:1; transform:translateY(0); }
</style>