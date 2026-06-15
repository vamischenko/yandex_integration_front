import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { organizationApi } from '@/api/organization'
import { getApiErrorMessage } from '@/utils/apiError'
import { isYandexMapsUrl, YANDEX_MAPS_URL_ERROR } from '@/utils/yandexUrl'
import type { Organization, Review, PaginationMeta } from '@/types'

export const useOrganizationStore = defineStore('organization', () => {
  const organization = ref<Organization | null>(null)
  const reviews = ref<Review[]>([])
  const meta = ref<PaginationMeta | null>(null)

  const loadingOrg = ref(false)
  const loadingReviews = ref(false)
  const savingUrl = ref(false)
  const syncing = ref(false)

  const orgError = ref<string | null>(null)
  const urlError = ref<string | null>(null)
  const reviewsError = ref<string | null>(null)

  const pollTimer = ref<ReturnType<typeof setTimeout> | null>(null)

  async function fetchOrganization() {
    loadingOrg.value = true
    orgError.value = null
    try {
      const { data } = await organizationApi.get()
      organization.value = data.data
      if (organization.value && isInProgress(organization.value.sync_status)) {
        startPolling()
      }
    } catch (e: unknown) {
      orgError.value = getApiErrorMessage(e, 'Не удалось загрузить данные')
    } finally {
      loadingOrg.value = false
    }
  }

  async function saveUrl(url: string) {
    savingUrl.value = true
    urlError.value = null

    if (!isYandexMapsUrl(url)) {
      urlError.value = YANDEX_MAPS_URL_ERROR
      savingUrl.value = false
      throw new Error(YANDEX_MAPS_URL_ERROR)
    }

    try {
      const { data } = await organizationApi.save(url)
      organization.value = data.data
      reviews.value = []
      meta.value = null
      startPolling()
    } catch (e: unknown) {
      urlError.value = getApiErrorMessage(e, 'Не удалось сохранить ссылку', 'url')
      throw e
    } finally {
      savingUrl.value = false
    }
  }

  async function syncOrganization() {
    syncing.value = true
    orgError.value = null
    try {
      const { data } = await organizationApi.sync()
      organization.value = data.data
      reviews.value = []
      meta.value = null
      startPolling()
    } catch (e: unknown) {
      orgError.value = getApiErrorMessage(e, 'Не удалось запустить синхронизацию')
    } finally {
      syncing.value = false
    }
  }

  async function fetchReviews(page = 1) {
    loadingReviews.value = true
    reviewsError.value = null
    try {
      const { data } = await organizationApi.reviews(page)
      reviews.value = data.data
      meta.value = data.meta
    } catch (e: unknown) {
      reviewsError.value = getApiErrorMessage(e, 'Не удалось загрузить отзывы')
    } finally {
      loadingReviews.value = false
    }
  }

  function startPolling() {
    stopPolling()
    pollTimer.value = setTimeout(poll, 3000)
  }

  function stopPolling() {
    if (pollTimer.value !== null) {
      clearTimeout(pollTimer.value)
      pollTimer.value = null
    }
  }

  async function poll() {
    try {
      const { data } = await organizationApi.get()
      organization.value = data.data

      if (organization.value && isInProgress(organization.value.sync_status)) {
        pollTimer.value = setTimeout(poll, 3000)
      } else {
        pollTimer.value = null
        if (organization.value?.sync_status === 'done') {
          fetchReviews(1)
        }
      }
    } catch {
      if (organization.value && isInProgress(organization.value.sync_status)) {
        pollTimer.value = setTimeout(poll, 5000)
      } else {
        pollTimer.value = null
      }
    }
  }

  function isInProgress(status: string) {
    return status === 'pending' || status === 'syncing'
  }

  const isSyncing = computed(() =>
    organization.value ? isInProgress(organization.value.sync_status) : false,
  )

  return {
    organization,
    reviews,
    meta,
    loadingOrg,
    loadingReviews,
    savingUrl,
    syncing,
    orgError,
    urlError,
    reviewsError,
    isSyncing,
    fetchOrganization,
    saveUrl,
    syncOrganization,
    fetchReviews,
    stopPolling,
  }
})
