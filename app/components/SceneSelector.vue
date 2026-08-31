<!-- SceneSelector — Tab-style scene switcher -->
<script setup lang="ts">
import { type PropType } from 'vue'
import type { Scene } from '~/composables/useRenderer'

defineProps({
  scenes: {
    type: Array as PropType<Scene[]>,
    required: true,
  },
  current: {
    type: Object as PropType<Scene | null>,
    default: null,
  },
})

const emit = defineEmits<{
  switch: [index: number]
}>()
</script>

<template>
  <div class="scene-selector">
    <button
      v-for="(scene, i) in scenes"
      :key="i"
      class="scene-tab"
      :class="{ active: current?.name === scene.name }"
      @click="emit('switch', i)"
    >
      {{ scene.name }}
    </button>
  </div>
</template>

<style scoped>
.scene-selector {
  display: flex;
  gap: 1px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-3);
  padding: 2px;
}

.scene-tab {
  padding: var(--s-1) var(--s-3);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-dim);
  border-radius: var(--r-2);
  transition: all var(--t-fast);
  white-space: nowrap;
}

.scene-tab:hover {
  color: var(--text);
  background: var(--surface-2);
}

.scene-tab.active {
  color: white;
  background: var(--accent);
}
</style>
