import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
  routes: [
    { path: '/',         component: () => import('@/layouts/LandingLayout.vue'),
      children: [{ path: '', name: 'landing', component: () => import('@/pages/LandingPage.vue') }] },
    { path: '/',         component: () => import('@/layouts/AuthLayout.vue'),
      children: [
        { path: 'login',    name: 'login',    component: () => import('@/pages/auth/LoginPage.vue') },
        { path: 'register', name: 'register', component: () => import('@/pages/auth/RegisterPage.vue') },
      ]},
    { path: '/',         component: () => import('@/layouts/DefaultLayout.vue'),
      children: [
        { path: 'posts',          name: 'posts',        component: () => import('@/pages/posts/PostListPage.vue') },
        { path: 'posts/:id',      name: 'post-detail',  component: () => import('@/pages/posts/PostDetailPage.vue') },
        { path: 'posts/create',   name: 'post-create',  component: () => import('@/pages/posts/PostCreatePage.vue'), meta: { requiresAuth: true } },
        { path: 'posts/:id/edit', name: 'post-edit',    component: () => import('@/pages/posts/PostEditPage.vue'),   meta: { requiresAuth: true } },
        { path: 'favorites',      name: 'favorites',    component: () => import('@/pages/favorites/FavoritesPage.vue'), meta: { requiresAuth: true } },
        { path: 'stats',          name: 'stats',        component: () => import('@/pages/stats/StatsPage.vue') },
        { path: 'dashboard',      name: 'dashboard',    component: () => import('@/pages/dashboard/DashboardPage.vue'), meta: { requiresAuth: true } },
        { path: 'profile',        name: 'profile',      component: () => import('@/pages/profile/ProfilePage.vue'),  meta: { requiresAuth: true } },
      ]},
    { path: '/:pathMatch(.*)*', component: () => import('@/pages/NotFoundPage.vue') },
  ],
});

router.beforeEach(async to => {
  const auth = useAuthStore();
  if (auth.token && !auth.user) await auth.fetchMe();
  if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } };
  if ((to.name === 'login' || to.name === 'register') && auth.isAuthenticated) return { name: 'posts' };
});

export default router;