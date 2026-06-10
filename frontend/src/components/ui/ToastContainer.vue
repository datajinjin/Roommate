<script setup lang="ts">
import type { ToastType } from '@/stores/ui.store';
defineProps<{ toasts: { id:number; type:ToastType; message:string }[] }>();
defineEmits(['remove']);
const icons: Record<ToastType,string> = { success:'M5 13l4 4L19 7', error:'M6 18L18 6M6 6l12 12', info:'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' };
const colors: Record<ToastType,string> = { success:'bg-green-50 border-green-200 text-green-800', error:'bg-red-50 border-red-200 text-red-800', info:'bg-blue-50 border-blue-200 text-blue-800' };
const ic: Record<ToastType,string> = { success:'text-green-500', error:'text-red-500', info:'text-blue-500' };
</script>
<template>
  <div class="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80">
    <TransitionGroup enter-active-class="transition-all duration-300" enter-from-class="opacity-0 translate-x-4" enter-to-class="opacity-100 translate-x-0" leave-active-class="transition-all duration-200" leave-from-class="opacity-100" leave-to-class="opacity-0 scale-95">
      <div v-for="t in toasts" :key="t.id" :class="['flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg', colors[t.type]]">
        <svg :class="['w-4 h-4 mt-0.5 shrink-0', ic[t.type]]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" :d="icons[t.type]"/>
        </svg>
        <p class="text-sm flex-1 font-medium">{{ t.message }}</p>
        <button class="opacity-60 hover:opacity-100" @click="$emit('remove', t.id)">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
