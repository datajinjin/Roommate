<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { Post } from '@/types';
import { ROOM_TYPE_LABELS, GENDER_LABELS } from '@/types';
import { useAuthStore } from '@/stores/auth.store';
import { useFavoriteStore } from '@/stores/favorite.store';
import { useUiStore } from '@/stores/ui.store';
import BaseBadge from '@/components/ui/BaseBadge.vue';

const props = defineProps<{ post: Post }>();
const auth = useAuthStore();
const favStore = useFavoriteStore();
const ui = useUiStore();

const favorited = ref(false);
const favLoading = ref(false);

onMounted(() => {
  favorited.value = favStore.isFavorited(props.post.id);
});

// 보증금 표시: 0이면 "협의"
const depositLabel = computed(() =>
  props.post.deposit > 0 ? `보증금 ${props.post.deposit.toLocaleString()}만원` : '보증금 협의'
);

async function toggleFavorite(e: Event) {
  e.preventDefault();
  e.stopPropagation();
  if (!auth.isAuthenticated) {
    ui.toast.info('로그인이 필요해요.');
    return;
  }
  if (favLoading.value) return;
  favLoading.value = true;
  // 낙관적 업데이트 — 즉각 반응
  favorited.value = !favorited.value;
  try {
    const result = await favStore.toggle(props.post.id);
    favorited.value = result;
  } catch {
    favorited.value = !favorited.value; // 실패 시 롤백
    ui.toast.error('잠시 후 다시 시도해주세요.');
  } finally {
    favLoading.value = false;
  }
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7)  return `${days}일 전`;
  if (days < 30) return `${Math.floor(days / 7)}주 전`;
  return `${Math.floor(days / 30)}개월 전`;
}
</script>

<template>
  <RouterLink :to="`/posts/${post.id}`"
    class="group relative flex flex-col p-5 rounded-2xl border border-surface-200 bg-white transition-all duration-200 hover:border-surface-300 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] hover:-translate-y-1">

    <!-- 찜 버튼 -->
    <button
      class="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white/60 backdrop-blur-sm hover:bg-surface-100 transition-all active:scale-90"
      :aria-label="favorited ? '찜 취소' : '찜하기'"
      @click="toggleFavorite"
    >
      <svg class="w-[18px] h-[18px] transition-all duration-200"
        :class="favorited ? 'fill-red-500 stroke-red-500 scale-110' : 'fill-none stroke-surface-400 group-hover:stroke-surface-500'"
        stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
      </svg>
    </button>

    <!-- 상단 뱃지 -->
    <div class="flex items-center gap-1.5 mb-3 pr-9">
      <BaseBadge :variant="post.status === 'OPEN' ? 'success' : 'default'">
        {{ post.status === 'OPEN' ? '구하는 중' : '마감' }}
      </BaseBadge>
      <BaseBadge variant="outline">{{ ROOM_TYPE_LABELS[post.roomType] }}</BaseBadge>
    </div>

    <!-- 제목 -->
    <h3 class="text-[15px] font-semibold text-surface-900 mb-2 line-clamp-2 leading-snug group-hover:text-brand-600 transition-colors">
      {{ post.title }}
    </h3>

    <!-- 위치 -->
    <div class="flex items-center gap-1 mb-4 text-surface-500">
      <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
      <span class="text-xs truncate">{{ post.location }}</span>
    </div>

    <!-- 가격: 월 분담금 강조 -->
    <div class="mb-4">
      <div class="flex items-baseline gap-1">
        <span class="text-xs text-surface-400 font-medium">월</span>
        <span class="text-xl font-bold text-surface-900 tracking-tight">{{ post.rent.toLocaleString() }}</span>
        <span class="text-sm font-semibold text-surface-700">만원</span>
        <span class="text-[11px] text-surface-400 ml-0.5">분담</span>
      </div>
      <div class="text-xs text-surface-400 mt-0.5">{{ depositLabel }}</div>
    </div>

    <!-- 태그 -->
    <div class="flex flex-wrap gap-1.5 mb-4">
      <span v-for="tag in post.tags.slice(0, 3)" :key="tag.id"
        class="px-2 py-0.5 text-[11px] font-medium bg-surface-100 text-surface-600 rounded-md">
        {{ tag.name }}
      </span>
      <span v-if="post.tags.length > 3" class="px-1.5 py-0.5 text-[11px] text-surface-400 self-center">
        +{{ post.tags.length - 3 }}
      </span>
    </div>

    <!-- 푸터 -->
    <div class="flex items-center justify-between pt-3.5 mt-auto border-t border-surface-100">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-6 h-6 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
          {{ post.author.name[0] }}
        </div>
        <span class="text-xs text-surface-600 font-medium truncate">{{ post.author.name }}</span>
        <span v-if="post.author.age" class="text-xs text-surface-400 shrink-0">{{ post.author.age }}세</span>
      </div>
      <span class="text-[11px] text-surface-400 shrink-0">{{ timeAgo(post.createdAt) }}</span>
    </div>
  </RouterLink>
</template>