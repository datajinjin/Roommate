<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useNotificationStore } from '@/stores/notification.store';

const router = useRouter();
const store = useNotificationStore();
const open = ref(false);
const bellRef = ref<HTMLElement | null>(null);

onMounted(() => {
  store.fetch();
  document.addEventListener('click', handleClickOutside);
});
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

function handleClickOutside(e: MouseEvent) {
  if (bellRef.value && !bellRef.value.contains(e.target as Node)) open.value = false;
}

function toggle() {
  open.value = !open.value;
  if (open.value) store.fetch();
}

async function handleClick(n: { id: string; link?: string | null }) {
  await store.readOne(n.id);
  open.value = false;
  if (n.link) router.push(n.link);
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return '방금';
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  return `${Math.floor(hr / 24)}일 전`;
}
</script>

<template>
  <div ref="bellRef" class="relative">
    <button class="relative p-2 hover:bg-surface-100 rounded-lg transition-colors" @click="toggle">
      <svg class="w-5 h-5 text-surface-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
      </svg>
      <!-- 안 읽은 알림 뱃지 -->
      <span v-if="store.unreadCount > 0"
        class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center
               text-[10px] font-bold text-white bg-red-500 rounded-full">
        {{ store.unreadCount > 9 ? '9+' : store.unreadCount }}
      </span>
    </button>

    <!-- 드롭다운 -->
    <Transition
      enter-active-class="transition-all duration-150"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open"
        class="absolute right-0 mt-2 w-80 bg-white border border-surface-200 rounded-xl shadow-lg overflow-hidden z-50">
        <!-- 헤더 -->
        <div class="flex items-center justify-between px-4 py-3 border-b border-surface-100">
          <span class="text-sm font-semibold text-surface-900">알림</span>
          <button v-if="store.unreadCount > 0"
            class="text-xs text-brand-600 hover:text-brand-700 font-medium"
            @click="store.readAll()">
            전체 읽음
          </button>
        </div>

        <!-- 목록 -->
        <div class="max-h-80 overflow-y-auto">
          <div v-if="store.notifications.length === 0" class="py-12 text-center">
            <p class="text-sm text-surface-400">새로운 알림이 없습니다</p>
          </div>
          <button
            v-for="n in store.notifications"
            :key="n.id"
            class="w-full text-left px-4 py-3 border-b border-surface-50 hover:bg-surface-50 transition-colors"
            :class="!n.read ? 'bg-brand-50/40' : ''"
            @click="handleClick(n)"
          >
            <div class="flex items-start gap-2">
              <span v-if="!n.read" class="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
              <div :class="['flex-1 min-w-0', n.read ? 'pl-3.5' : '']">
                <p class="text-sm font-medium text-surface-900 mb-0.5">{{ n.title }}</p>
                <p class="text-xs text-surface-500 line-clamp-2 leading-relaxed">{{ n.message }}</p>
                <p class="text-[11px] text-surface-400 mt-1">{{ timeAgo(n.createdAt) }}</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>