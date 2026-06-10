<template>
  <div class="p-5 rounded-xl border border-surface-200 bg-white">
    <div class="flex gap-2 mb-3"><div class="h-5 w-14 rounded-full bg-surface-100 animate-skeleton"/><div class="h-5 w-16 rounded-full bg-surface-100 animate-skeleton"/></div>
    <div class="h-4 w-3/4 rounded bg-surface-100 animate-skeleton mb-1.5"/>
    <div class="h-4 w-1/2 rounded bg-surface-100 animate-skeleton mb-3"/>
    <div class="h-5 w-28 rounded bg-surface-100 animate-skeleton mb-3"/>
    <div class="flex gap-1.5 mb-3.5"><div v-for="i in 3" :key="i" class="h-5 w-14 rounded bg-surface-100 animate-skeleton"/></div>
    <div class="flex items-center gap-1.5 pt-3 border-t border-surface-100">
      <div class="w-5 h-5 rounded-full bg-surface-100 animate-skeleton"/><div class="h-3 w-16 rounded bg-surface-100 animate-skeleton"/>
    </div>
  </div>
</template>
