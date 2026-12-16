<script setup>
import { t } from '../lib/i18n'
import { moderationLabel } from '../lib/moderation'

defineProps({ review: Object, busy: Boolean })
defineEmits(['decide'])
</script>

<template>
  <p v-if="review.status === 'rejected'" class="error">
    {{ review.reasons.map(moderationLabel).join(', ') }}
  </p>
  <details v-if="review.scores">
    <summary>{{ t('Модерация') }}</summary>
    <p>{{ review.model }} · {{ review.version.slice(0, 12) }}</p>
    <p>{{ review.automatic_status === 'approved' ? t('Модель одобрила фото') : t('Модель отклонила фото') }}</p>
    <p v-if="review.manual_status">
      {{ review.manual_status === 'approved' ? t('Одобрено модератором') : t('Отклонено модератором') }}
    </p>
    <button type="button" class="ghost-btn" :disabled="busy || review.manual_status === 'approved'" @click="$emit('decide', 'approved')">
      {{ t('Одобрить фото') }}
    </button>
    <button type="button" class="ghost-btn" :disabled="busy || review.manual_status === 'rejected'" @click="$emit('decide', 'rejected')">
      {{ t('Отклонить фото') }}
    </button>
    <details>
      <summary>{{ t('Оценки модели') }}</summary>
      <div v-for="(score, code) in review.scores" :key="code" :class="{ error: review.automatic_reasons.includes(code) }">
        {{ moderationLabel(code) }} · {{ (score * 100).toFixed(2) }}%
      </div>
    </details>
  </details>
</template>

<style scoped>
details { min-width: 0; overflow-wrap: anywhere; }
summary { cursor: pointer; padding-block: 4px; }
button { margin: 3px; }
</style>
