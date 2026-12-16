<script setup>
import { ref } from 'vue'
import { t } from '../lib/i18n'

defineProps({ nodes: Array, selected: Array, searching: Boolean })
defineEmits(['toggle'])
const expanded = ref(new Set())
function toggleBranch(name) {
  if (expanded.value.has(name)) expanded.value.delete(name)
  else expanded.value.add(name)
}
</script>

<template>
  <div class="tag-branch">
    <template v-for="node in nodes" :key="node.name">
      <div v-if="node.children.length" class="branch">
        <div class="branch-head">
          <button
            v-if="!searching" type="button" class="disclosure"
            :aria-label="t('Подтеги «{name}»', { name: node.label })"
            :aria-expanded="expanded.has(node.name)" @click="toggleBranch(node.name)"
          ><span aria-hidden="true">›</span></button>
          <button
            type="button" class="branch-label" :title="'#' + node.name"
            :aria-pressed="selected.includes(node.name)" @click="$emit('toggle', node.name)"
          >{{ node.label }}</button>
        </div>
        <TagBranch
          v-if="searching || expanded.has(node.name)" :nodes="node.children"
          :selected="selected" :searching="searching" @toggle="$emit('toggle', $event)"
        />
      </div>
      <button
        v-else class="tag-chip" type="button" :aria-pressed="selected.includes(node.name)"
        @click="$emit('toggle', node.name)"
      >#{{ node.name }}</button>
    </template>
  </div>
</template>

<style scoped>
.tag-branch { display: flex; flex-wrap: wrap; gap: 5px; }
.branch { flex: 0 0 100%; min-width: 0; }
.branch-head { display: flex; align-items: center; gap: 3px; }
.branch > .tag-branch {
  margin: 4px 0 6px 12px;
  padding-left: 8px;
  border-left: 1px solid var(--line);
}
button { cursor: pointer; overflow-wrap: anywhere; min-height: 28px; }
.branch-head button {
  background: transparent;
  color: var(--text);
  border: 0;
  border-radius: 7px;
  min-height: 32px;
}
.disclosure { flex: 0 0 32px; padding: 0; }
.disclosure span { display: block; font-size: 22px; line-height: 1; }
.disclosure[aria-expanded="true"] span { transform: rotate(90deg); }
.branch-label { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex: 1; font: inherit; font-size: 14px; font-weight: 600; text-align: left; }
.branch-label::after {
  content: '';
  flex: none;
  width: 15px;
  height: 15px;
  border-radius: 4px;
  border: 1px solid var(--line);
  text-align: center;
  line-height: 14px;
}
.branch-label[aria-pressed="true"]::after { content: '✓'; }
button:hover { background: var(--chip); }
button[aria-pressed="true"] { background: #38664e; color: white; }
</style>
