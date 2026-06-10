<script setup lang="ts">
import { useUiStore } from '@/stores/ui.store';
import ToastContainer from '@/components/ui/ToastContainer.vue';
const ui = useUiStore();
</script>
<template>
  <RouterView />
  <ToastContainer :toasts="ui.toasts" @remove="ui.remove" />
</template>
