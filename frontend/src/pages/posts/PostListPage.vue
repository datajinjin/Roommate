<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { postService } from '@/services';
import type { Post } from '@/types';
import { ROOM_TYPE_LABELS } from '@/types';
import { useAuthStore } from '@/stores/auth.store';
import PostCard from '@/components/post/PostCard.vue';
import PostCardSkeleton from '@/components/post/PostCardSkeleton.vue';
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue';
import BaseButton from '@/components/ui/BaseButton.vue';

const auth  = useAuthStore();
const posts = ref<Post[]>([]);
const loading = ref(true);
const total = ref(0); const totalPages = ref(1); const page = ref(1);

const filters = ref({ district:'ALL', roomType:'ALL', status:'OPEN', maxRent:'', search:'', sort:'latest' });

const districts = ['ALL','강남구','관악구','광진구','마포구','성동구','서대문구','송파구','용산구','종로구','중구'];
const roomTypes = Object.entries(ROOM_TYPE_LABELS) as [string,string][];
let searchTimer: ReturnType<typeof setTimeout>;

async function fetchPosts() {
  loading.value = true;
  try {
    const params: any = { page: page.value, limit: 12, sort: filters.value.sort };
    if (filters.value.district !== 'ALL') params.district = filters.value.district;
    if (filters.value.roomType !== 'ALL') params.roomType = filters.value.roomType;
    if (filters.value.status  !== 'ALL') params.status   = filters.value.status;
    if (filters.value.maxRent)           params.maxRent  = filters.value.maxRent;
    if (filters.value.search)            params.search   = filters.value.search;
    const r = await postService.getAll(params);
    posts.value = r.data.posts; total.value = r.data.meta.total; totalPages.value = r.data.meta.totalPages;
  } finally { loading.value = false; }
}

function setFilter(key: string, val: string) {
  (filters.value as any)[key] = val; page.value = 1; fetchPosts();
}

watch(() => filters.value.search, val => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { page.value = 1; fetchPosts(); }, 400);
});

onMounted(fetchPosts);
</script>

<template>
  <div class="page-container py-8">
    <div class="flex items-end justify-between mb-6 gap-4">
      <div>
        <h1 class="text-h2 text-surface-900">방 탐색</h1>
        <p class="text-sm text-surface-500 mt-0.5"><span class="font-medium text-surface-700">{{ total }}</span>개의 매물이 있습니다</p>
      </div>
      <RouterLink v-if="auth.isAuthenticated" to="/posts/create">
        <BaseButton size="md">+ 방 등록</BaseButton>
      </RouterLink>
    </div>

    <!-- Filters -->
    <div class="space-y-3 mb-6">
      <!-- Search -->
      <div class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input v-model="filters.search" type="text" placeholder="지역, 방 조건으로 검색..." class="input-base pl-9" />
      </div>

      <!-- District -->
      <div class="flex flex-wrap gap-1.5">
        <button v-for="d in districts" :key="d"
          :class="['px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all', filters.district===d ? 'bg-brand-500 text-white' : 'bg-white border border-surface-200 text-surface-600 hover:border-surface-300']"
          @click="setFilter('district', d)">
          {{ d === 'ALL' ? '전체 지역' : d }}
        </button>
      </div>

      <!-- Room type & status & sort row -->
      <div class="flex flex-wrap items-center gap-2">
        <select class="input-base w-auto text-xs h-8 py-0" :value="filters.roomType" @change="setFilter('roomType', ($event.target as HTMLSelectElement).value)">
          <option value="ALL">전체 유형</option>
          <option v-for="[k,v] in roomTypes" :key="k" :value="k">{{ v }}</option>
        </select>
        <div class="flex gap-1.5">
          <button v-for="s in [{v:'OPEN',l:'구하는 중'},{v:'ALL',l:'전체'},{v:'CLOSED',l:'완료'}]" :key="s.v"
            :class="['px-2.5 py-1 text-xs rounded-lg border transition-all', filters.status===s.v ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-200 text-surface-500 hover:border-surface-300']"
            @click="setFilter('status', s.v)">{{ s.l }}</button>
        </div>
        <div class="flex items-center gap-1.5 ml-auto">
          <input v-model="filters.maxRent" type="number" placeholder="최대 월세 (만원)" class="input-base w-36 text-xs h-8 py-0" @change="fetchPosts" />
          <select class="input-base w-auto text-xs h-8 py-0" :value="filters.sort" @change="setFilter('sort', ($event.target as HTMLSelectElement).value)">
            <option value="latest">최신순</option>
            <option value="rent_asc">월세 낮은순</option>
            <option value="rent_desc">월세 높은순</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div v-if="loading" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <PostCardSkeleton v-for="i in 9" :key="i" />
    </div>
    <template v-else>
      <div v-if="posts.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <PostCard v-for="post in posts" :key="post.id" :post="post" />
      </div>
      <BaseEmptyState v-else title="매물이 없습니다" description="조건을 바꿔보거나 직접 방을 등록해보세요">
        <template #action>
          <RouterLink v-if="auth.isAuthenticated" to="/posts/create"><BaseButton>방 등록하기</BaseButton></RouterLink>
        </template>
      </BaseEmptyState>

      <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 mt-8">
        <button :disabled="page<=1" class="px-3 py-1.5 text-sm border border-surface-200 rounded-lg disabled:opacity-40 hover:bg-surface-50" @click="page--; fetchPosts()">← 이전</button>
        <span class="text-sm text-surface-500 px-2">{{ page }} / {{ totalPages }}</span>
        <button :disabled="page>=totalPages" class="px-3 py-1.5 text-sm border border-surface-200 rounded-lg disabled:opacity-40 hover:bg-surface-50" @click="page++; fetchPosts()">다음 →</button>
      </div>
    </template>
  </div>
</template>
