<script setup lang="ts">
defineProps<{ open: boolean; title?: string; }>();
defineEmits(['close']);
</script>
<template>
  <Teleport to="body">
    <Transition enter-active-class="transition-all duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition-all duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="$emit('close')" />
        <div class="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl border border-surface-200 p-6">
          <div v-if="title" class="flex items-center justify-between mb-5">
            <h3 class="text-h3 text-surface-900">{{ title }}</h3>
            <button class="p-1.5 hover:bg-surface-100 rounded-lg transition-colors" @click="$emit('close')">
              <svg class="w-4 h-4 text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
