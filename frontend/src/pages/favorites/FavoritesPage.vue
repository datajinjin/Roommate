<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { favoriteService } from '@/services';
import { useFavoriteStore } from '@/stores/favorite.store';
import type { Post } from '@/types';
import PostCard from '@/components/post/PostCard.vue';
import PostCardSkeleton from '@/components/post/PostCardSkeleton.vue';
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue';
import BaseButton from '@/components/ui/BaseButton.vue';

const posts = ref<Post[]>([]);
const loading = ref(true);
const favStore = useFavoriteStore();

onMounted(async () => {
  await favStore.syncFavorites();
  try {
    const r = await favoriteService.getMyFavorites();
    posts.value = r.data.data.map((f: any) => f.post);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="page-container py-8">
    <div class="mb-6">
      <h1 class="text-h2 text-surface-900">찜한 매물</h1>
      <p class="text-sm text-surface-500 mt-0.5">
        관심 있는 매물 <span class="font-medium text-surface-700">{{ posts.length }}</span>개
      </p>
    </div>

    <div v-if="loading" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <PostCardSkeleton v-for="i in 6" :key="i" />
    </div>

    <template v-else>
      <div v-if="posts.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <PostCard v-for="post in posts" :key="post.id" :post="post" />
      </div>

      <BaseEmptyState
        v-else
        title="찜한 매물이 없습니다"
        description="마음에 드는 방에 하트를 눌러 저장해보세요"
      >
        <template #icon>
          <svg class="w-6 h-6 text-surface-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
        </template>
        <template #action>
          <RouterLink to="/posts"><BaseButton>방 탐색하기</BaseButton></RouterLink>
        </template>
      </BaseEmptyState>
    </template>
  </div>
</template>