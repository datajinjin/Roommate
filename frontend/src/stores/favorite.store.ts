import { defineStore } from 'pinia';
import { ref } from 'vue';
import { favoriteService } from '@/services';

export const useFavoriteStore = defineStore('favorite', () => {
  // 찜한 매물 id 집합 (빠른 조회용)
  const favoritedIds = ref<Set<string>>(new Set());

  async function toggle(postId: string): Promise<boolean> {
    const r = await favoriteService.toggle(postId);
    const favorited = r.data.data.favorited;
    if (favorited) favoritedIds.value.add(postId);
    else favoritedIds.value.delete(postId);
    return favorited;
  }

  function isFavorited(postId: string): boolean {
    return favoritedIds.value.has(postId);
  }

  async function syncFavorites() {
    try {
      const r = await favoriteService.getMyFavorites();
      favoritedIds.value = new Set(r.data.data.map((f: any) => f.post.id));
    } catch {}
  }

  function reset() {
    favoritedIds.value = new Set();
  }

  return { favoritedIds, toggle, isFavorited, syncFavorites, reset };
});