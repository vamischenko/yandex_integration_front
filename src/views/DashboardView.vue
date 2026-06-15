<template>
  <div class="dashboard">
    <header class="header">
      <h1 class="header-title">Яндекс.Отзывы</h1>
      <div class="header-right">
        <span class="header-user">{{ authStore.user?.email }}</span>
        <button class="btn btn--ghost" @click="handleLogout">Выйти</button>
      </div>
    </header>

    <main class="content">
      <div v-if="orgStore.loadingOrg && !org" class="state-placeholder">
        Загрузка…
      </div>

      <p v-else-if="orgStore.orgError && !org" class="error-msg card">
        {{ orgStore.orgError }}
      </p>

      <!-- Форма ввода ссылки -->
      <section v-if="!orgStore.loadingOrg || org" class="card">
        <h2 class="section-title">Карточка организации</h2>

        <form class="url-form" @submit.prevent="handleSaveUrl">
          <input
            v-model="urlInput"
            class="input"
            :class="{ 'input--error': !!orgStore.urlError }"
            type="url"
            placeholder="https://yandex.ru/maps/org/название/1234567890/"
            :disabled="orgStore.savingUrl || isSyncing"
          />
          <button
            class="btn btn--primary"
            type="submit"
            :disabled="!urlInput.trim() || orgStore.savingUrl || isSyncing"
          >
            {{ orgStore.savingUrl ? 'Сохранение…' : 'Сохранить' }}
          </button>
        </form>

        <p v-if="orgStore.urlError" class="error-msg">{{ orgStore.urlError }}</p>

        <p v-if="!org && !orgStore.urlError" class="hint">
          Вставьте ссылку на карточку организации в Яндекс.Картах — после сохранения начнётся загрузка отзывов.
        </p>
      </section>

      <!-- Статус и данные организации -->
      <section v-if="org" class="card">
        <div class="org-header">
          <div>
            <h2 class="org-name">{{ org.name ?? 'Загружается…' }}</h2>
            <p class="org-url">{{ org.url }}</p>
          </div>
          <button
            v-if="org.sync_status === 'done' || org.sync_status === 'failed'"
            class="btn btn--secondary"
            :disabled="orgStore.syncing"
            @click="orgStore.syncOrganization()"
          >
            {{ orgStore.syncing ? 'Запуск…' : 'Обновить' }}
          </button>
        </div>

        <!-- Синхронизация в процессе -->
        <div v-if="isSyncing" class="sync-banner sync-banner--pending">
          <span class="spinner" /> Идёт загрузка отзывов, это может занять несколько минут…
        </div>

        <!-- Ошибка синхронизации -->
        <div v-else-if="org.sync_status === 'failed'" class="sync-banner sync-banner--error">
          Ошибка: {{ org.sync_error ?? 'Не удалось получить данные' }}
        </div>

        <p v-else-if="orgStore.orgError" class="error-msg">{{ orgStore.orgError }}</p>

        <!-- Статистика -->
        <div v-else-if="org.sync_status === 'done'" class="stats">
          <div class="stat">
            <p class="stat-label">Средний рейтинг</p>
            <div class="stat-rating">
              <span class="stat-value">{{ org.rating?.toFixed(1) }}</span>
              <StarRating :rating="org.rating ?? 0" />
            </div>
          </div>
          <div class="stat">
            <p class="stat-label">Отзывов</p>
            <p class="stat-value">{{ org.reviews_count.toLocaleString('ru-RU') }}</p>
          </div>
          <div class="stat">
            <p class="stat-label">Оценок</p>
            <p class="stat-value">{{ org.ratings_count.toLocaleString('ru-RU') }}</p>
          </div>
          <div v-if="org.last_synced_at" class="stat">
            <p class="stat-label">Обновлено</p>
            <p class="stat-value stat-value--sm">{{ formatDateTime(org.last_synced_at) }}</p>
          </div>
        </div>
      </section>

      <!-- Список отзывов -->
      <section v-if="org?.sync_status === 'done'" class="card">
        <div class="reviews-header">
          <h2 class="section-title">Отзывы</h2>
          <span v-if="meta" class="reviews-total">
            {{ meta.total.toLocaleString('ru-RU') }} отзывов
          </span>
        </div>

        <div v-if="orgStore.loadingReviews" class="state-placeholder">
          Загрузка…
        </div>

        <div v-else-if="orgStore.reviewsError" class="error-msg">
          {{ orgStore.reviewsError }}
        </div>

        <template v-else>
          <div v-if="orgStore.reviews.length === 0" class="state-placeholder">
            Отзывов пока нет
          </div>

          <div v-else class="reviews-list">
            <ReviewCard
              v-for="review in orgStore.reviews"
              :key="review.id"
              :review="review"
            />
          </div>

          <!-- Пагинация -->
          <div v-if="orgStore.reviews.length > 0 && meta && meta.last_page > 1" class="pagination">
            <button
              class="btn btn--ghost btn--sm"
              :disabled="meta.current_page === 1"
              @click="changePage(meta.current_page - 1)"
            >
              ← Назад
            </button>

            <div class="pagination-pages">
              <button
                v-for="page in visiblePages"
                :key="page"
                class="btn btn--sm"
                :class="page === meta.current_page ? 'btn--primary' : 'btn--ghost'"
                @click="changePage(page)"
              >
                {{ page }}
              </button>
            </div>

            <button
              class="btn btn--ghost btn--sm"
              :disabled="meta.current_page === meta.last_page"
              @click="changePage(meta.current_page + 1)"
            >
              Вперёд →
            </button>
          </div>
        </template>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useOrganizationStore } from '@/stores/organization'
import ReviewCard from '@/components/ReviewCard.vue'
import StarRating from '@/components/StarRating.vue'
import { formatDateTime } from '@/utils/formatDate'

const router = useRouter()
const authStore = useAuthStore()
const orgStore = useOrganizationStore()

const urlInput = ref('')

const org = computed(() => orgStore.organization)
const meta = computed(() => orgStore.meta)
const isSyncing = computed(() => orgStore.isSyncing)

const visiblePages = computed(() => {
  if (!meta.value) return []
  const { current_page, last_page } = meta.value
  const pages: number[] = []
  const delta = 2
  for (let i = Math.max(1, current_page - delta); i <= Math.min(last_page, current_page + delta); i++) {
    pages.push(i)
  }
  return pages
})

onMounted(async () => {
  await orgStore.fetchOrganization()
  if (org.value) {
    urlInput.value = org.value.url
    if (org.value.sync_status === 'done') {
      orgStore.fetchReviews(1)
    }
  }
})

onUnmounted(() => {
  orgStore.stopPolling()
})

async function handleSaveUrl() {
  try {
    await orgStore.saveUrl(urlInput.value.trim())
  } catch {
    // ошибка в orgStore.urlError
  }
}

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'login' })
}

function changePage(page: number) {
  orgStore.fetchReviews(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 24px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-user {
  font-size: 14px;
  color: #6b7280;
}

.content {
  max-width: 860px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px;
}

.url-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.input {
  flex: 1;
  padding: 10px 14px;
  border: 1.5px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s;
  min-width: 0;
}

.input:focus {
  border-color: #3b82f6;
}

.input--error {
  border-color: #ef4444;
}

.input:disabled {
  background: #f9fafb;
  color: #9ca3af;
}

.error-msg {
  font-size: 14px;
  color: #ef4444;
  margin: 8px 0 0;
}

.error-msg--block {
  background: #fef2f2;
  border-radius: 8px;
  padding: 12px 16px;
  margin: 0;
}

.hint {
  font-size: 14px;
  color: #6b7280;
  margin: 12px 0 0;
  line-height: 1.5;
}

.org-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.org-name {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px;
}

.org-url {
  font-size: 13px;
  color: #9ca3af;
  margin: 0;
  word-break: break-all;
}

.sync-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
}

.sync-banner--pending {
  background: #eff6ff;
  color: #1d4ed8;
}

.sync-banner--error {
  background: #fef2f2;
  color: #b91c1c;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #9ca3af;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.stat-value--sm {
  font-size: 14px;
  font-weight: 500;
}

.stat-rating {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reviews-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.reviews-total {
  font-size: 14px;
  color: #6b7280;
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.state-placeholder {
  text-align: center;
  padding: 40px;
  color: #9ca3af;
  font-size: 14px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
  flex-wrap: wrap;
}

.pagination-pages {
  display: flex;
  gap: 4px;
}

.btn {
  padding: 9px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn--sm {
  padding: 6px 12px;
  font-size: 13px;
}

.btn--primary {
  background: #3b82f6;
  color: #fff;
}

.btn--primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn--secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn--secondary:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn--ghost {
  background: transparent;
  color: #6b7280;
  border: 1px solid #e5e7eb;
}

.btn--ghost:hover:not(:disabled) {
  background: #f9fafb;
}
</style>
