import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService } from '@/services';
import type { User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user  = ref<User|null>(null);
  const token = ref<string|null>(localStorage.getItem('accessToken'));
  const loading = ref(false);
  const isAuthenticated = computed(() => !!token.value);

  async function login(email: string, password: string) {
    loading.value = true;
    try {
      const r = await authService.login({ email, password });
      token.value = r.data.data.accessToken;
      user.value  = r.data.data.user;
      localStorage.setItem('accessToken', token.value!);
    } finally { loading.value = false; }
  }

  async function register(email: string, password: string, name: string) {
    loading.value = true;
    try {
      const r = await authService.register({ email, password, name });
      token.value = r.data.data.accessToken;
      user.value  = r.data.data.user;
      localStorage.setItem('accessToken', token.value!);
    } finally { loading.value = false; }
  }

  async function logout() {
    await authService.logout().catch(()=>{});
    user.value = null; token.value = null;
    localStorage.removeItem('accessToken');
  }

  async function fetchMe() {
    if (!token.value) return;
    try {
      const { userService } = await import('@/services');
      const r = await userService.getMe();
      user.value = r.data.data;
    } catch (e: any) {
      // 토큰이 진짜 만료/무효(401)일 때만 로그아웃.
      // 그 외 일시적 네트워크 오류나 서버 지연에는 로그인 상태 유지.
      if (e?.response?.status === 401) {
        await logout();
      }
    }
  }

  return { user, token, loading, isAuthenticated, login, register, logout, fetchMe };
});