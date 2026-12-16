<script setup>
import { computed, ref } from 'vue'
import { currentLocale, t } from '../lib/i18n'
import { buildTagTree } from '../lib/tagTree'
import TagBranch from './TagBranch.vue'

const props = defineProps({ tags: Array, parents: Object, selected: Array })
defineEmits(['toggle'])
const query = ref('')
const roots = computed(() => buildTagTree(props.tags, props.parents, query.value, currentLocale.value))
</script>

<template>
  <div class="tag-filter">
    <input
      v-model="query"
      type="search"
      :placeholder="t('Найти тег...')"
      :aria-label="t('Поиск по тегам')"
      @keydown.esc="query = ''"
    />
    <div v-if="selected.length" class="selected-tags">
      <button
        v-for="tag in selected" :key="tag" type="button" class="tag-chip active"
        :aria-label="t('Убрать #{tag}', { tag })" @click="$emit('toggle', tag)"
      >#{{ tag }} ×</button>
    </div>
    <TagBranch
      v-if="roots.length" :nodes="roots" :selected="selected" :searching="Boolean(query.trim())"
      @toggle="$emit('toggle', $event)"
    />
    <span v-else class="hint">{{ tags.length ? t('Ничего не найдено') : t('Нет тегов') }}</span>
  </div>
</template>

<style scoped>
.tag-filter { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
input {
  min-width: 0;
  padding: 9px 10px;
  color: var(--text);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 8px;
}
.selected-tags { display: flex; flex-wrap: wrap; gap: 5px; }
button { cursor: pointer; overflow-wrap: anywhere; }
</style>
