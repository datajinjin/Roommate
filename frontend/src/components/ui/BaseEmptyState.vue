<script setup lang="ts">
defineProps<{ title: string; description?: string; }>();
</script>
<template>
  <div class="flex flex-col items-center justify-center py-20 px-4 text-center">
    <div class="w-12 h-12 rounded-2xl bg-surface-100 flex items-center justify-center mb-4">
      <slot name="icon">
        <svg class="w-6 h-6 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        </svg>
      </slot>
    </div>
    <h3 class="text-sm font-semibold text-surface-800 mb-1">{{ title }}</h3>
    <p v-if="description" class="text-sm text-surface-500 max-w-xs">{{ description }}</p>
    <div class="mt-5"><slot name="action" /></div>
  </div>
</template>
