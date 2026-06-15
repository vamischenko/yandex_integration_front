<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="login-title">Войти в систему</h1>

      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="field">
          <label class="label" for="email">Email</label>
          <input
            id="email"
            v-model="email"
            class="input"
            :class="{ 'input--error': !!authStore.error }"
            type="email"
            placeholder="admin@example.com"
            autocomplete="email"
            required
          />
        </div>

        <div class="field">
          <label class="label" for="password">Пароль</label>
          <input
            id="password"
            v-model="password"
            class="input"
            :class="{ 'input--error': !!authStore.error }"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            required
          />
        </div>

        <p v-if="authStore.error" class="error-msg">{{ authStore.error }}</p>

        <button class="btn btn--primary" type="submit" :disabled="authStore.loading">
          <span v-if="authStore.loading">Вход…</span>
          <span v-else>Войти</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')

async function handleSubmit() {
  try {
    await authStore.login(email.value, password.value)
    router.push({ name: 'dashboard' })
  } catch {
    // ошибка уже в authStore.error
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  padding: 16px;
}

.login-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.1);
  padding: 40px 36px;
  width: 100%;
  max-width: 400px;
}

.login-title {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 28px;
  color: #1a1a1a;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 14px;
  font-weight: 500;
  color: #444;
}

.input {
  padding: 10px 14px;
  border: 1.5px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.15s;
}

.input:focus {
  border-color: #3b82f6;
}

.input--error {
  border-color: #ef4444;
}

.error-msg {
  font-size: 14px;
  color: #ef4444;
  margin: 0;
}

.btn {
  padding: 11px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn--primary {
  background: #3b82f6;
  color: #fff;
  margin-top: 4px;
}

.btn--primary:hover:not(:disabled) {
  background: #2563eb;
}
</style>
