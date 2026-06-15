<template>
  <div class="review-card">
    <div class="review-header">
      <div class="review-author-block">
        <img
          v-if="review.author_avatar"
          :src="review.author_avatar"
          :alt="review.author"
          class="review-avatar"
          loading="lazy"
        />
        <div v-else class="review-avatar review-avatar--placeholder">
          {{ review.author[0]?.toUpperCase() }}
        </div>
        <div>
          <p class="review-author">{{ review.author }}</p>
          <p v-if="review.reviewed_at" class="review-date">{{ formatDate(review.reviewed_at) }}</p>
        </div>
      </div>
      <StarRating :rating="review.rating" />
    </div>
    <p v-if="review.text" class="review-text">{{ review.text }}</p>
    <p v-else class="review-text review-text--empty">Без текста</p>
  </div>
</template>

<script setup lang="ts">
import StarRating from './StarRating.vue'
import type { Review } from '@/types'
import { formatDate } from '@/utils/formatDate'

defineProps<{ review: Review }>()
</script>

<style scoped>
.review-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.review-author-block {
  display: flex;
  align-items: center;
  gap: 10px;
}

.review-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.review-avatar--placeholder {
  background: #3b82f6;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 15px;
}

.review-author {
  font-weight: 500;
  font-size: 14px;
  color: #1a1a1a;
  margin: 0;
}

.review-date {
  font-size: 12px;
  color: #9ca3af;
  margin: 2px 0 0;
}

.review-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.6;
  margin: 0;
  white-space: pre-line;
}

.review-text--empty {
  color: #9ca3af;
  font-style: italic;
}
</style>
