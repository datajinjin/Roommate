<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  score: number;
  breakdown: { label: string; matched: boolean; detail: string }[];
}>();

// 점수대별 색상/문구
const tier = computed(() => {
  if (props.score >= 80) return { color: '#10B981', ring: 'stroke-green-500', label: '아주 잘 맞아요', emoji: '✨' };
  if (props.score >= 60) return { color: '#F97316', ring: 'stroke-brand-500', label: '잘 맞는 편이에요', emoji: '😊' };
  if (props.score >= 40) return { color: '#F59E0B', ring: 'stroke-amber-500', label: '보통이에요', emoji: '🙂' };
  return { color: '#94A3B8', ring: 'stroke-surface-400', label: '신중히 살펴보세요', emoji: '🤔' };
});

// 원형 게이지 계산
const radius = 52;
const circumference = 2 * Math.PI * radius;
const dashOffset = computed(() => circumference * (1 - props.score / 100));
</script>

<template>
  <div class="card p-6">
    <div class="flex items-center gap-2 mb-5">
      <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
      </svg>
      <h3 class="text-sm font-semibold text-surface-900">라이프스타일 궁합</h3>
    </div>

    <!-- 원형 게이지 -->
    <div class="flex flex-col items-center mb-5">
      <div class="relative w-32 h-32">
        <svg class="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <!-- 배경 원 -->
          <circle cx="60" cy="60" :r="radius" fill="none" stroke="#F1F1F3" stroke-width="9" />
          <!-- 점수 원 -->
          <circle cx="60" cy="60" :r="radius" fill="none" :stroke="tier.color" stroke-width="9"
            stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="dashOffset"
            class="transition-all duration-1000 ease-out" />
        </svg>
        <!-- 가운데 점수 -->
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-3xl font-bold text-surface-900 tracking-tight">{{ score }}</span>
          <span class="text-xs text-surface-400 font-medium">/ 100</span>
        </div>
      </div>
      <p class="mt-3 text-sm font-semibold text-surface-800">{{ tier.emoji }} {{ tier.label }}</p>
    </div>

    <!-- 항목별 분석 -->
    <div class="space-y-2">
      <div v-for="item in breakdown" :key="item.label"
        class="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-50">
        <div class="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
          :class="item.matched ? 'bg-green-100' : 'bg-surface-200'">
          <svg v-if="item.matched" class="w-2.5 h-2.5 text-green-600" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
          </svg>
          <svg v-else class="w-2.5 h-2.5 text-surface-400" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </div>
        <span class="text-xs font-medium text-surface-700 w-20 shrink-0">{{ item.label }}</span>
        <span class="text-xs text-surface-500 flex-1 truncate">{{ item.detail }}</span>
      </div>
    </div>

    <p class="mt-4 text-[11px] text-surface-400 text-center leading-relaxed">
      프로필의 라이프스타일 정보를 기반으로 계산된 점수예요.<br/>참고용으로 활용하세요.
    </p>
  </div>
</template>