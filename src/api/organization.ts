import api from './client'
import type { Organization, ReviewsResponse } from '@/types'

export const organizationApi = {
  get: () => api.get<{ data: Organization | null }>('/organization'),

  save: (url: string) =>
    api.post<{ data: Organization }>('/organization', { url }),

  sync: () => api.post<{ data: Organization }>('/organization/sync'),

  reviews: (page: number) =>
    api.get<ReviewsResponse>('/organization/reviews', { params: { page } }),
}
