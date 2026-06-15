import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import { authApi } from '@/api/auth'
import { getApiErrorMessage } from '@/utils/apiError'
import type { User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = () => !!localStorage.getItem('token')

  async function login(email: string, password: string) {
    loading.value = true
    error.value = null
    try {
      const { data } = await authApi.login(email, password)
      localStorage.setItem('token', data.token)
      user.value = data.user
    } catch (e: unknown) {
      error.value = getApiErrorMessage(e, 'Ошибка авторизации', 'email')
      throw e
    } finally {
      loading.value = false
    }
  }

  function reset() {
    user.value = null
    loading.value = false
    error.value = null
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      localStorage.removeItem('token')
      reset()
    }
  }

  async function fetchMe() {
    try {
      const { data } = await authApi.me()
      user.value = data
    } catch (e: unknown) {
      // только при 401 считаем токен недействительным
      if (axios.isAxiosError(e) && e.response?.status === 401) {
        localStorage.removeItem('token')
        user.value = null
      } else {
        throw e
      }
    }
  }

  return { user, loading, error, isAuthenticated, login, logout, fetchMe, reset }
})
