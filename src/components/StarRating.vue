<template>
  <span class="stars" :aria-label="`${displayRating} из 5`">
    <span
      v-for="i in 5"
      :key="i"
      class="star"
      :class="starClass(i)"
    >★</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ rating: number }>()

const displayRating = computed(() => Math.round(props.rating * 10) / 10)

function starClass(index: number): Record<string, boolean> {
  const value = props.rating
  const fraction = value % 1
  const isHalf = index === Math.ceil(value) && fraction >= 0.25 && fraction < 0.75
  return {
    'star--filled': !isHalf && index <= Math.floor(value),
    'star--half': isHalf,
  }
}
</script>

<style scoped>
.stars {
  display: inline-flex;
  gap: 1px;
  font-size: 16px;
  line-height: 1;
}

.star {
  color: #d1d5db;
}

.star--filled {
  color: #f59e0b;
}

.star--half {
  background: linear-gradient(90deg, #f59e0b 50%, #d1d5db 50%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
</style>
