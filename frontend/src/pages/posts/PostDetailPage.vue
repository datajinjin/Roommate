<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { postService, appService } from '@/services';
import { useAuthStore } from '@/stores/auth.store';
import { useUiStore } from '@/stores/ui.store';
import { ROOM_TYPE_LABELS, GENDER_LABELS } from '@/types';
import type { Post, Application } from '@/types';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import MatchScore from '@/components/post/MatchScore.vue';

const route = useRoute(); const router = useRouter();
const auth = useAuthStore(); const ui = useUiStore();
const post = ref<Post|null>(null); const loading = ref(true);
const applications = ref<Application[]>([]); const loadingApps = ref(false);
const applyModal = ref(false); const applyMsg = ref(''); const applying = ref(false);

// 궁합 점수
const match = ref<{ score: number; breakdown: any[] } | null>(null);
const matchLoading = ref(false);

onMounted(async () => {
  try { const r = await postService.getOne(route.params.id as string); post.value = r.data.data; }
  finally { loading.value = false; }
  if (isAuthor.value) loadApps();
  else if (auth.isAuthenticated) loadMatch();
});

const isAuthor = computed(() => auth.user?.id === post.value?.author.id);
const isOpen   = computed(() => post.value?.status === 'OPEN');
const depositLabel = computed(() =>
  post.value && post.value.deposit > 0 ? `${post.value.deposit.toLocaleString()}만원` : '협의'
);

async function loadMatch() {
  matchLoading.value = true;
  try {
    const r = await postService.getMatch(post.value!.id);
    if (!r.data.data.isOwn) match.value = r.data.data;
  } catch {} finally { matchLoading.value = false; }
}

async function loadApps() {
  loadingApps.value = true;
  try { const r = await postService.getApps(post.value!.id); applications.value = r.data.data; }
  finally { loadingApps.value = false; }
}

async function handleApply() {
  if (!auth.isAuthenticated) { router.push('/login'); return; }
  applying.value = true;
  try {
    await postService.apply(post.value!.id, applyMsg.value);
    ui.toast.success('신청이 완료되었습니다!');
    applyModal.value = false; applyMsg.value = '';
  } catch (e: any) { ui.toast.error(e?.response?.data?.error?.message || '신청에 실패했습니다.'); }
  finally { applying.value = false; }
}

async function handleClose() {
  if (!confirm('마감 처리하시겠습니까?')) return;
  await postService.close(post.value!.id);
  ui.toast.success('마감 처리되었습니다.');
  const r = await postService.getOne(post.value!.id); post.value = r.data.data;
}

async function handleDelete() {
  if (!confirm('삭제하시겠습니까?')) return;
  await postService.delete(post.value!.id);
  ui.toast.success('삭제되었습니다.'); router.push('/posts');
}

async function approve(id: string) { await appService.approve(id); ui.toast.success('승인했습니다.'); loadApps(); }
async function reject(id:  string) { await appService.reject(id);  ui.toast.info('거절했습니다.');  loadApps(); }

function fmtDate(d?: string|null) {
  if (!d) return '없음';
  return new Intl.DateTimeFormat('ko-KR', { year:'numeric', month:'long', day:'numeric' }).format(new Date(d));
}
const statusColor: Record<string,string> = { PENDING:'bg-amber-50 text-amber-700 border-amber-200', APPROVED:'bg-green-50 text-green-700 border-green-200', REJECTED:'bg-surface-100 text-surface-500 border-surface-200' };
const statusLabel: Record<string,string> = { PENDING:'대기중', APPROVED:'승인됨', REJECTED:'거절됨' };
</script>

<template>
  <div class="page-container py-8">
    <RouterLink to="/posts" class="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-surface-900 mb-6 transition-colors group">
      <svg class="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      목록으로
    </RouterLink>

    <div v-if="loading" class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-3">
        <div class="h-7 w-3/4 bg-surface-100 rounded animate-skeleton"/>
        <div class="h-4 w-full bg-surface-100 rounded animate-skeleton"/>
      </div>
    </div>

    <template v-else-if="post">
      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Main -->
        <div class="lg:col-span-2 space-y-5">
          <div class="card p-6">
            <div class="flex flex-wrap gap-2 mb-4">
              <BaseBadge :variant="post.status==='OPEN'?'success':'default'">{{ post.status==='OPEN'?'구하는 중':'완료' }}</BaseBadge>
              <BaseBadge variant="outline">{{ ROOM_TYPE_LABELS[post.roomType] }}</BaseBadge>
              <BaseBadge variant="outline">{{ GENDER_LABELS[post.preferGender] }} 선호</BaseBadge>
            </div>

            <h1 class="text-h2 text-surface-900 mb-3 leading-snug">{{ post.title }}</h1>

            <div class="flex flex-wrap gap-4 text-sm text-surface-500 mb-5 pb-5 border-b border-surface-100">
              <div class="flex items-center gap-1.5">
                <div class="w-5 h-5 rounded-full bg-brand-100 flex items-center justify-center text-[10px] font-semibold text-brand-700">{{ post.author.name[0] }}</div>
                <span>{{ post.author.name }}</span>
                <span v-if="post.author.age">· {{ post.author.age }}세</span>
              </div>
              <div class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
                <span>{{ post.location }}</span>
              </div>
            </div>

            <!-- Price highlight: 월 분담금 강조 -->
            <div class="mb-5 p-4 bg-brand-50 rounded-xl border border-brand-100">
              <div class="flex items-baseline gap-1.5">
                <span class="text-sm font-medium text-brand-400">월</span>
                <span class="text-2xl font-bold text-brand-700 tracking-tight">{{ post.rent.toLocaleString() }}만원</span>
                <span class="text-sm text-brand-500 font-medium">분담</span>
              </div>
              <div class="text-xs text-brand-400/80 mt-1">보증금 {{ depositLabel }} · 보증금은 기존 입주자가 부담해요</div>
            </div>

            <p class="text-surface-700 leading-relaxed whitespace-pre-wrap mb-5">{{ post.description }}</p>

            <div v-if="post.moveInDate" class="text-sm text-surface-500 mb-4">
              입주 가능일: <span class="font-medium text-surface-700">{{ fmtDate(post.moveInDate) }}</span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span v-for="tag in post.tags" :key="tag.id" class="px-2.5 py-1 text-xs font-mono bg-surface-100 text-surface-600 rounded-lg border border-surface-200">{{ tag.name }}</span>
            </div>
          </div>

          <!-- Applications (author only) -->
          <div v-if="isAuthor" class="card p-6">
            <h2 class="text-h3 text-surface-900 mb-4">신청자 목록 <span class="text-sm font-normal text-surface-500">({{ applications.length }}명)</span></h2>
            <div v-if="loadingApps" class="space-y-3"><div v-for="i in 2" :key="i" class="h-16 bg-surface-100 rounded-xl animate-skeleton"/></div>
            <div v-else-if="applications.length" class="space-y-3">
              <div v-for="app in applications" :key="app.id" class="flex items-start justify-between gap-4 p-4 rounded-xl border border-surface-100 hover:border-surface-200 transition-colors">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <div class="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-[10px] font-semibold text-brand-700 shrink-0">{{ app.applicant?.name?.[0] }}</div>
                    <span class="text-sm font-medium text-surface-800">{{ app.applicant?.name }}</span>
                    <span v-if="(app.applicant as any)?.age" class="text-xs text-surface-400">{{ (app.applicant as any).age }}세</span>
                    <span v-if="(app.applicant as any)?.mbti" class="text-xs font-mono text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">{{ (app.applicant as any).mbti }}</span>
                    <span :class="['text-xs px-2 py-0.5 rounded-full border', statusColor[app.status]]">{{ statusLabel[app.status] }}</span>
                  </div>
                  <p v-if="app.message" class="text-xs text-surface-500 line-clamp-2 ml-8">{{ app.message }}</p>
                </div>
                <div v-if="app.status==='PENDING'" class="flex gap-2 shrink-0">
                  <BaseButton size="sm" variant="secondary" @click="reject(app.id)">거절</BaseButton>
                  <BaseButton size="sm" @click="approve(app.id)">승인</BaseButton>
                </div>
              </div>
            </div>
            <div v-else class="py-8 text-center text-sm text-surface-400">아직 신청자가 없습니다</div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-4">
          <div class="card p-5 space-y-3">
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div class="bg-surface-50 rounded-lg p-3"><div class="text-xs text-surface-500 mb-0.5">월 분담금</div><div class="font-semibold text-surface-900">{{ post.rent.toLocaleString() }}만원</div></div>
              <div class="bg-surface-50 rounded-lg p-3"><div class="text-xs text-surface-500 mb-0.5">보증금</div><div class="font-semibold text-surface-900">{{ depositLabel }}</div></div>
              <div class="bg-surface-50 rounded-lg p-3 col-span-2"><div class="text-xs text-surface-500 mb-0.5">입주 가능일</div><div class="font-semibold text-surface-900 text-xs">{{ fmtDate(post.moveInDate) }}</div></div>
            </div>

            <template v-if="isAuthor">
              <BaseButton v-if="isOpen" variant="danger" class="w-full" @click="handleClose">마감 처리</BaseButton>
              <RouterLink :to="`/posts/${post.id}/edit`"><BaseButton variant="secondary" class="w-full">수정하기</BaseButton></RouterLink>
              <BaseButton variant="ghost" class="w-full text-red-500 hover:bg-red-50" @click="handleDelete">삭제하기</BaseButton>
            </template>
            <template v-else>
              <BaseButton v-if="isOpen" size="lg" class="w-full" @click="applyModal=true">입주 신청하기</BaseButton>
              <div v-else class="w-full text-center py-2.5 text-sm text-surface-400 bg-surface-50 rounded-xl border border-surface-200">마감된 매물입니다</div>
            </template>
          </div>

          <!-- 궁합 점수 -->
          <MatchScore v-if="match" :score="match.score" :breakdown="match.breakdown" />

          <!-- 비로그인 시 궁합 유도 -->
          <div v-else-if="!auth.isAuthenticated && !isAuthor" class="card p-6 text-center">
            <svg class="w-8 h-8 text-brand-300 mx-auto mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
            <p class="text-sm text-surface-600 mb-3">이 룸메이트와 얼마나 잘 맞는지<br/>궁합 점수를 확인해보세요</p>
            <RouterLink to="/login"><BaseButton size="sm" variant="secondary">로그인하고 궁합 보기</BaseButton></RouterLink>
          </div>

          <div class="card p-5">
            <h3 class="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">등록자 정보</h3>
            <div class="flex items-center gap-3 mb-3">
              <div class="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center font-semibold text-white">{{ post.author.name[0] }}</div>
              <div>
                <div class="text-sm font-medium text-surface-900">{{ post.author.name }}</div>
                <div v-if="post.author.mbti" class="text-xs font-mono text-brand-600">{{ post.author.mbti }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <BaseModal :open="applyModal" title="입주 신청" @close="applyModal=false">
      <div class="space-y-4">
        <div>
          <label class="label-base">신청 메시지 (선택)</label>
          <textarea v-model="applyMsg" rows="4" placeholder="자기소개, 라이프스타일, 입주 희망일 등을 적어주세요" class="input-base resize-none"/>
        </div>
        <div class="flex gap-2">
          <BaseButton variant="secondary" class="flex-1" @click="applyModal=false">취소</BaseButton>
          <BaseButton class="flex-1" :loading="applying" @click="handleApply">신청하기</BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>