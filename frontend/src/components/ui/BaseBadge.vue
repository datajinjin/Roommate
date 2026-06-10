<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'default'|'success'|'warning'|'danger'|'outline'|'brand'; }>(), { variant: 'default' });
const v = { default:'bg-surface-100 text-surface-600', success:'bg-green-50 text-green-700 border border-green-200', warning:'bg-amber-50 text-amber-700 border border-amber-200', danger:'bg-red-50 text-red-700 border border-red-200', outline:'border border-surface-200 text-surface-600 bg-white', brand:'bg-brand-50 text-brand-700 border border-brand-200' };
</script>
<template>
  <span :class="['inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full', v[variant]]"><slot /></span>
</template>
