export interface User {
  id: number
  name: string
  email: string
}

export type SyncStatus = 'idle' | 'pending' | 'syncing' | 'done' | 'failed'

export interface Organization {
  id: number
  url: string
  yandex_id: string | null
  name: string | null
  rating: number | null
  reviews_count: number
  ratings_count: number
  sync_status: SyncStatus
  sync_error: string | null
  last_synced_at: string | null
}

export interface Review {
  id: number
  author: string
  author_avatar: string | null
  rating: number
  text: string | null
  reviewed_at: string | null
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ReviewsResponse {
  data: Review[]
  meta: PaginationMeta
}
