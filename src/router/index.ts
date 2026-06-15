import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guest: true },
    },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach(async (to) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth) {
    if (!token) {
      return { name: 'login' }
    }

    const authStore = useAuthStore()
    if (!authStore.user) {
      try {
        await authStore.fetchMe()
      } catch {
        // сетевая ошибка — считаем сессию недействительной
      }
      if (!authStore.user) {
        return { name: 'login' }
      }
    }
  }

  if (to.meta.guest && token) {
    return { name: 'dashboard' }
  }
})

export default router
