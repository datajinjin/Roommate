<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useUiStore } from '@/stores/ui.store';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';

const router = useRouter(); const route = useRoute();
const auth = useAuthStore(); const ui = useUiStore();
const email = ref(''); const password = ref(''); const error = ref('');

async function handleLogin() {
  error.value = '';
  try {
    await auth.login(email.value, password.value);
    ui.toast.success('환영합니다!');
    router.push((route.query.redirect as string) || '/posts');
  } catch (e: any) { error.value = e?.response?.data?.error?.message || '로그인에 실패했습니다.'; }
}
</script>
<template>
  <div class="animate-fade-up">
    <div class="mb-7 text-center">
      <h1 class="text-xl font-semibold tracking-tight text-surface-900 mb-1">다시 오셨네요</h1>
      <p class="text-sm text-surface-500">RoomMate에 로그인하세요</p>
    </div>
    <div class="bg-white border border-surface-200 rounded-2xl p-6 shadow-sm">
      <form class="space-y-4" @submit.prevent="handleLogin">
        <BaseInput v-model="email"    label="이메일"   type="email"    placeholder="you@email.com" />
        <BaseInput v-model="password" label="비밀번호" type="password" placeholder="••••••••" />
        <p v-if="error" class="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{{ error }}</p>
        <BaseButton type="submit" size="lg" class="w-full" :loading="auth.loading">로그인</BaseButton>
      </form>
      <div class="mt-4 pt-4 border-t border-surface-100 text-center">
        <p class="text-xs text-surface-500">계정이 없으신가요? <RouterLink to="/register" class="text-brand-600 font-medium hover:text-brand-700 ml-1">회원가입</RouterLink></p>
      </div>
    </div>
    <div class="mt-4 p-3 bg-surface-50 border border-surface-200 rounded-xl text-center">
      <p class="text-xs text-surface-500 mb-1">테스트 계정</p>
      <p class="text-xs font-mono text-surface-700">kim@test.com / password123</p>
    </div>
  </div>
</template>
