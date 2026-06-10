<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary'|'secondary'|'ghost'|'danger';
  size?: 'sm'|'md'|'lg';
  loading?: boolean;
  disabled?: boolean;
  type?: 'button'|'submit'|'reset';
}>(), { variant:'primary', size:'md', loading:false, disabled:false, type:'button' });

const base = 'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap';
const variants = {
  primary:   'bg-brand-500 text-white hover:bg-brand-600 active:scale-[0.98]',
  secondary: 'bg-white text-surface-700 border border-surface-200 hover:bg-surface-50 hover:border-surface-300 active:scale-[0.98]',
  ghost:     'text-surface-600 hover:bg-surface-100 hover:text-surface-900 active:scale-[0.98]',
  danger:    'bg-red-500 text-white hover:bg-red-600 active:scale-[0.98]',
};
const sizes = { sm:'h-8 px-3 text-xs rounded-lg gap-1.5', md:'h-9 px-4 text-sm rounded-lg gap-2', lg:'h-11 px-6 text-sm rounded-xl gap-2' };
</script>
<template>
  <button :type="type" :class="[base, variants[variant], sizes[size]]" :disabled="disabled||loading">
    <svg v-if="loading" class="animate-spin h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
    </svg>
    <slot />
  </button>
</template>
