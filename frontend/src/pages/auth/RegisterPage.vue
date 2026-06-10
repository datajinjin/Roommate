<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useUiStore } from '@/stores/ui.store';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseInput from '@/components/ui/BaseInput.vue';

const router = useRouter(); const auth = useAuthStore(); const ui = useUiStore();
const name = ref(''); const email = ref(''); const password = ref(''); const error = ref('');

async function handle() {
  error.value = '';
  if (password.value.length < 8) { error.value = '비밀번호는 8자 이상이어야 합니다.'; return; }
  try {
    await auth.register(email.value, password.value, name.value);
    ui.toast.success('가입이 완료되었습니다!');
    router.push('/posts');
  } catch (e: any) { error.value = e?.response?.data?.error?.message || '가입에 실패했습니다.'; }
}
</script>
<template>
  <div class="animate-fade-up">
    <div class="mb-7 text-center">
      <h1 class="text-xl font-semibold tracking-tight text-surface-900 mb-1">시작하세요</h1>
      <p class="text-sm text-surface-500">무료로 계정을 만들고 룸메이트를 찾으세요</p>
    </div>
    <div class="bg-white border border-surface-200 rounded-2xl p-6 shadow-sm">
      <form class="space-y-4" @submit.prevent="handle">
        <BaseInput v-model="name"     label="이름"     placeholder="홍길동" />
        <BaseInput v-model="email"    label="이메일"   type="email"    placeholder="you@email.com" />
        <BaseInput v-model="password" label="비밀번호" type="password" placeholder="8자 이상 입력하세요" />
        <p v-if="error" class="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{{ error }}</p>
        <BaseButton type="submit" size="lg" class="w-full" :loading="auth.loading">계정 만들기</BaseButton>
      </form>
      <div class="mt-4 pt-4 border-t border-surface-100 text-center">
        <p class="text-xs text-surface-500">이미 계정이 있으신가요? <RouterLink to="/login" class="text-brand-600 font-medium ml-1">로그인</RouterLink></p>
      </div>
    </div>
  </div>
</template>
