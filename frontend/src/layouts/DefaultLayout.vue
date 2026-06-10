<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue';
import AppFooter from '@/components/layout/AppFooter.vue';
</script>
<template>
  <div class="min-h-screen flex flex-col bg-surface-50">
    <AppHeader />
    <main class="flex-1 pt-16"><RouterView /></main>
    <AppFooter />
  </div>
</template>
