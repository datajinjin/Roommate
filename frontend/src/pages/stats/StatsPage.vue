<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue';
import { statsService } from '@/services';
import {
  Chart, BarController, BarElement, DoughnutController, ArcElement,
  CategoryScale, LinearScale, Tooltip, Legend,
} from 'chart.js';

Chart.register(BarController, BarElement, DoughnutController, ArcElement, CategoryScale, LinearScale, Tooltip, Legend);

const loading = ref(true);
const stats = ref<any>(null);
const districtCanvas = ref<HTMLCanvasElement | null>(null);
const roomTypeCanvas = ref<HTMLCanvasElement | null>(null);

const BRAND = '#F97316';
const PALETTE = ['#F97316', '#FB923C', '#FDBA74', '#FED7AA', '#6366F1', '#818CF8'];

// 인사이트 (해석 문장)
const topDistrict = computed(() => stats.value?.byDistrict?.[0]?.name ?? '-');
const topRoomType = computed(() => {
  if (!stats.value?.byRoomType?.length) return '-';
  return [...stats.value.byRoomType].sort((a: any, b: any) => b.count - a.count)[0].label;
});

onMounted(async () => {
  try {
    const r = await statsService.getStats();
    stats.value = r.data.data;
  } finally {
    loading.value = false;
  }
  // 화면이 완전히 그려진 뒤 차트 렌더 (타이밍 보장)
  await nextTick();
  requestAnimationFrame(() => renderCharts());
});

function renderCharts() {
  if (!stats.value) return;

  if (districtCanvas.value) {
    new Chart(districtCanvas.value, {
      type: 'bar',
      data: {
        labels: stats.value.byDistrict.map((d: any) => d.name),
        datasets: [{
          data: stats.value.byDistrict.map((d: any) => d.count),
          backgroundColor: BRAND,
          borderRadius: 6,
          maxBarThickness: 28,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: '#F1F1F3' } },
          y: { grid: { display: false }, ticks: { font: { size: 12 } } },
        },
      },
    });
  }

  if (roomTypeCanvas.value) {
    new Chart(roomTypeCanvas.value, {
      type: 'doughnut',
      data: {
        labels: stats.value.byRoomType.map((r: any) => r.label),
        datasets: [{
          data: stats.value.byRoomType.map((r: any) => r.count),
          backgroundColor: PALETTE,
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { font: { size: 12 }, padding: 16, usePointStyle: true } } },
      },
    });
  }
}
</script>

<template>
  <div class="page-container py-8">
    <div class="mb-7">
      <h1 class="text-h2 text-surface-900">서비스 통계</h1>
      <p class="text-sm text-surface-500 mt-0.5">RoomMate의 실시간 매물 현황이에요</p>
    </div>

    <div v-if="loading" class="space-y-4">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div v-for="i in 4" :key="i" class="h-24 bg-surface-100 rounded-xl animate-skeleton"/>
      </div>
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="h-80 bg-surface-100 rounded-xl animate-skeleton"/>
        <div class="h-80 bg-surface-100 rounded-xl animate-skeleton"/>
      </div>
    </div>

    <template v-else-if="stats">
      <!-- 핵심 지표 카드 -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div class="card p-5">
          <div class="text-xs text-surface-500 mb-1">전체 매물</div>
          <div class="text-2xl font-bold text-surface-900">{{ stats.totalPosts }}<span class="text-sm font-normal text-surface-400 ml-0.5">개</span></div>
        </div>
        <div class="card p-5">
          <div class="text-xs text-surface-500 mb-1">구하는 중</div>
          <div class="text-2xl font-bold text-brand-600">{{ stats.openPosts }}<span class="text-sm font-normal text-surface-400 ml-0.5">개</span></div>
        </div>
        <div class="card p-5">
          <div class="text-xs text-surface-500 mb-1">가입 유저</div>
          <div class="text-2xl font-bold text-surface-900">{{ stats.totalUsers }}<span class="text-sm font-normal text-surface-400 ml-0.5">명</span></div>
        </div>
        <div class="card p-5">
          <div class="text-xs text-surface-500 mb-1">누적 신청</div>
          <div class="text-2xl font-bold text-surface-900">{{ stats.totalApplications }}<span class="text-sm font-normal text-surface-400 ml-0.5">건</span></div>
        </div>
      </div>

      <!-- 인사이트 카드 -->
      <div class="grid sm:grid-cols-3 gap-3 mb-4">
        <div class="card p-4 flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">📍</div>
          <div>
            <div class="text-xs text-surface-500">매물이 가장 많은 지역</div>
            <div class="text-sm font-semibold text-surface-900">{{ topDistrict }}</div>
          </div>
        </div>
        <div class="card p-4 flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">🏠</div>
          <div>
            <div class="text-xs text-surface-500">가장 많은 방 유형</div>
            <div class="text-sm font-semibold text-surface-900">{{ topRoomType }}</div>
          </div>
        </div>
        <div class="card p-4 flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">💰</div>
          <div>
            <div class="text-xs text-surface-500">평균 월 분담금</div>
            <div class="text-sm font-semibold text-surface-900">{{ stats.avgRent }}만원</div>
          </div>
        </div>
      </div>

      <!-- 월 분담금 분포 -->
      <div class="card p-5 mb-4">
        <div class="text-sm font-semibold text-surface-900 mb-4">월 분담금 분포</div>
        <div class="grid grid-cols-3 gap-4">
          <div class="text-center">
            <div class="text-xs text-surface-500 mb-1">최저</div>
            <div class="text-xl font-bold text-surface-900">{{ stats.minRent }}<span class="text-xs text-surface-400">만원</span></div>
          </div>
          <div class="text-center border-x border-surface-100">
            <div class="text-xs text-surface-500 mb-1">평균</div>
            <div class="text-xl font-bold text-brand-600">{{ stats.avgRent }}<span class="text-xs text-surface-400">만원</span></div>
          </div>
          <div class="text-center">
            <div class="text-xs text-surface-500 mb-1">최고</div>
            <div class="text-xl font-bold text-surface-900">{{ stats.maxRent }}<span class="text-xs text-surface-400">만원</span></div>
          </div>
        </div>
      </div>

      <!-- 차트 -->
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="card p-5">
          <div class="text-sm font-semibold text-surface-900 mb-4">지역별 매물 수</div>
          <div class="h-80"><canvas ref="districtCanvas"/></div>
        </div>
        <div class="card p-5">
          <div class="text-sm font-semibold text-surface-900 mb-4">방 유형별 분포</div>
          <div class="h-80"><canvas ref="roomTypeCanvas"/></div>
        </div>
      </div>
    </template>
  </div>
</template>