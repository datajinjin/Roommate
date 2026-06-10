<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { userService } from '@/services';
import { ROOM_TYPE_LABELS } from '@/types';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue';

const auth = useAuthStore();
const tab = ref<'my-posts'|'applications'>('my-posts');
const myPosts = ref<any[]>([]); const apps = ref<any[]>([]); const loading = ref(true);

onMounted(async () => {
  const [pr, ar] = await Promise.all([userService.getMyPosts(), userService.getMyApps()]);
  myPosts.value = pr.data.data; apps.value = ar.data.data; loading.value = false;
});

const appLabel: Record<string,string> = { PENDING:'대기중', APPROVED:'승인됨', REJECTED:'거절됨' };
const appVariant: Record<string,any>  = { PENDING:'warning', APPROVED:'success', REJECTED:'default' };
function fmtDate(d: string) { return new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric'}).format(new Date(d)); }
</script>

<template>
  <div class="page-container py-8">
    <div class="mb-6">
      <h1 class="text-h2 text-surface-900">대시보드</h1>
      <p class="text-sm text-surface-500 mt-0.5">{{ auth.user?.name }}님의 현황</p>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
      <div v-for="s in [{l:'등록한 방',v:myPosts.length},{l:'구하는 중',v:myPosts.filter(p=>p.status==='OPEN').length},{l:'신청 내역',v:apps.length},{l:'승인됨',v:apps.filter(a=>a.status==='APPROVED').length}]" :key="s.l"
        class="bg-white border border-surface-200 rounded-xl p-4">
        <div class="text-2xl font-bold text-surface-900">{{ s.v }}</div>
        <div class="text-xs text-surface-500 mt-0.5">{{ s.l }}</div>
      </div>
    </div>

    <div class="flex gap-1 p-1 bg-surface-100 rounded-xl w-fit mb-6">
      <button v-for="t in [{k:'my-posts',l:'내 매물'},{k:'applications',l:'신청 내역'}]" :key="t.k"
        :class="['px-4 py-1.5 text-sm font-medium rounded-lg transition-all', tab===t.k ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700']"
        @click="tab=t.k as any">{{ t.l }}</button>
    </div>

    <div v-if="tab==='my-posts'">
      <div v-if="loading" class="space-y-3"><div v-for="i in 3" :key="i" class="h-20 bg-surface-100 rounded-xl animate-skeleton"/></div>
      <div v-else-if="myPosts.length" class="space-y-3">
        <div v-for="p in myPosts" :key="p.id" class="card p-4 flex items-center justify-between gap-4 hover:border-surface-300 transition-colors">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1 flex-wrap">
              <BaseBadge :variant="p.status==='OPEN'?'success':'default'">{{ p.status==='OPEN'?'구하는 중':'완료' }}</BaseBadge>
              <BaseBadge variant="outline">{{ ROOM_TYPE_LABELS[p.roomType] }}</BaseBadge>
            </div>
            <p class="text-sm font-medium text-surface-900 truncate">{{ p.title }}</p>
            <p class="text-xs text-surface-500 mt-0.5">신청 {{ p._count.applications }}명 · {{ fmtDate(p.createdAt) }}</p>
          </div>
          <RouterLink :to="`/posts/${p.id}`"><BaseButton size="sm" variant="secondary">보기</BaseButton></RouterLink>
        </div>
      </div>
      <BaseEmptyState v-else title="등록한 매물이 없습니다" description="방 정보를 등록해보세요">
        <template #action><RouterLink to="/posts/create"><BaseButton>방 등록하기</BaseButton></RouterLink></template>
      </BaseEmptyState>
    </div>

    <div v-if="tab==='applications'">
      <div v-if="loading" class="space-y-3"><div v-for="i in 3" :key="i" class="h-20 bg-surface-100 rounded-xl animate-skeleton"/></div>
      <div v-else-if="apps.length" class="space-y-3">
        <div v-for="a in apps" :key="a.id" class="card p-4 flex items-center justify-between gap-4 hover:border-surface-300 transition-colors">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <BaseBadge :variant="appVariant[a.status]">{{ appLabel[a.status] }}</BaseBadge>
              <BaseBadge variant="outline">{{ ROOM_TYPE_LABELS[a.post?.roomType] }}</BaseBadge>
            </div>
            <p class="text-sm font-medium text-surface-900 truncate">{{ a.post?.title }}</p>
            <p class="text-xs text-surface-500 mt-0.5">{{ fmtDate(a.createdAt) }}</p>
          </div>
          <RouterLink v-if="a.post" :to="`/posts/${a.post.id}`"><BaseButton size="sm" variant="secondary">보기</BaseButton></RouterLink>
        </div>
      </div>
      <BaseEmptyState v-else title="신청 내역이 없습니다" description="마음에 드는 방에 입주 신청해보세요">
        <template #action><RouterLink to="/posts"><BaseButton>방 탐색하기</BaseButton></RouterLink></template>
      </BaseEmptyState>
    </div>
  </div>
</template>
