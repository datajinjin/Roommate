<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';
import NotificationBell from '@/components/ui/NotificationBell.vue';

const auth = useAuthStore();
const router = useRouter();
const mobileOpen = ref(false);

async function handleLogout() {
  await auth.logout();
  router.push('/');
}
</script>

<template>
  <header class="fixed top-0 inset-x-0 z-50 h-16 bg-white/80 backdrop-blur-md border-b border-surface-200/80">
    <div class="page-container h-full flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2 group shrink-0">
        <div class="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center transition-transform group-hover:scale-105">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <span class="text-base font-semibold tracking-tight text-surface-900">RoomMate</span>
      </RouterLink>

      <nav class="hidden md:flex items-center gap-1">
        <RouterLink to="/posts" class="px-3 py-1.5 text-sm text-surface-600 hover:text-surface-900 hover:bg-surface-100 rounded-lg transition-all" active-class="text-surface-900 bg-surface-100">
          방 탐색
        </RouterLink>
        <RouterLink to="/stats" class="px-3 py-1.5 text-sm text-surface-600 hover:text-surface-900 hover:bg-surface-100 rounded-lg transition-all" active-class="text-surface-900 bg-surface-100">
          통계
        </RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/favorites" class="px-3 py-1.5 text-sm text-surface-600 hover:text-surface-900 hover:bg-surface-100 rounded-lg transition-all" active-class="text-surface-900 bg-surface-100">
          찜 목록
        </RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/dashboard" class="px-3 py-1.5 text-sm text-surface-600 hover:text-surface-900 hover:bg-surface-100 rounded-lg transition-all" active-class="text-surface-900 bg-surface-100">
          대시보드
        </RouterLink>
      </nav>

      <div class="hidden md:flex items-center gap-2">
        <template v-if="auth.isAuthenticated">
          <NotificationBell />
          <RouterLink to="/posts/create">
            <button class="h-8 px-3 text-xs font-medium bg-white border border-surface-200 text-surface-700 rounded-lg hover:bg-surface-50 hover:border-surface-300 transition-all">
              + 방 등록
            </button>
          </RouterLink>
          <RouterLink to="/profile">
            <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-xs font-semibold text-brand-700 cursor-pointer hover:ring-2 hover:ring-brand-300 transition-all">
              {{ auth.user?.name?.[0] ?? '?' }}
            </div>
          </RouterLink>
          <button class="h-8 px-3 text-xs text-surface-500 hover:bg-surface-100 rounded-lg transition-colors" @click="handleLogout">로그아웃</button>
        </template>
        <template v-else>
          <RouterLink to="/login">
            <button class="h-8 px-3 text-sm text-surface-600 hover:bg-surface-100 rounded-lg transition-colors">로그인</button>
          </RouterLink>
          <RouterLink to="/register">
            <button class="h-8 px-4 text-sm font-medium bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">시작하기</button>
          </RouterLink>
        </template>
      </div>

      <button class="md:hidden p-2 rounded-lg hover:bg-surface-100 transition-colors" @click="mobileOpen = !mobileOpen">
        <svg class="w-5 h-5 text-surface-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path v-if="!mobileOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
          <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <Transition enter-active-class="transition-all duration-200" enter-from-class="opacity-0 -translate-y-2" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition-all duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div v-if="mobileOpen" class="md:hidden bg-white border-t border-surface-200 px-4 py-3 flex flex-col gap-1">
        <RouterLink to="/posts" class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">방 탐색</RouterLink>
        <RouterLink to="/stats" class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">통계</RouterLink>
        <template v-if="auth.isAuthenticated">
          <RouterLink to="/favorites" class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">찜 목록</RouterLink>
          <RouterLink to="/dashboard" class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">대시보드</RouterLink>
          <RouterLink to="/profile"   class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">프로필</RouterLink>
          <RouterLink to="/posts/create" class="px-3 py-2 text-sm text-brand-600 font-medium hover:bg-brand-50 rounded-lg" @click="mobileOpen=false">+ 방 등록</RouterLink>
          <button class="px-3 py-2 text-sm text-surface-500 hover:bg-surface-100 rounded-lg text-left" @click="handleLogout">로그아웃</button>
        </template>
        <template v-else>
          <RouterLink to="/login"    class="px-3 py-2 text-sm text-surface-700 hover:bg-surface-100 rounded-lg" @click="mobileOpen=false">로그인</RouterLink>
          <RouterLink to="/register" class="px-3 py-2 text-sm text-brand-600 font-medium hover:bg-brand-50 rounded-lg" @click="mobileOpen=false">시작하기</RouterLink>
        </template>
      </div>
    </Transition>
  </header>
</template>