<!-- StatsOverlay — Real-time performance HUD -->
<script setup lang="ts">
import { computed, type PropType } from 'vue'
import type { RenderStats } from '~/composables/useRenderer'

const props = defineProps({
  stats: {
    type: Object as PropType<RenderStats>,
    required: true,
  },
})

const fpsColor = computed(() => {
  if (props.stats.fps >= 120) return 'var(--accent-hover)'
  if (props.stats.fps >= 60) return 'var(--success)'
  if (props.stats.fps >= 30) return 'var(--warning)'
  return 'var(--danger)'
})

const bufferMB = computed(() => {
  return (props.stats.bufferUsage / (1024 * 1024)).toFixed(2)
})
</script>

<template>
  <div class="stats-overlay glass">
    <div class="stats-header">
      <span class="stats-dot" />
      <span class="stats-title">GPU STATS</span>
    </div>

    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-label">FPS</span>
        <span class="stat-value" :style="{ color: fpsColor }">
          {{ stats.fps || '—' }}
        </span>
      </div>
      <div class="stat-item">
        <span class="stat-label">FRAME</span>
        <span class="stat-value">{{ stats.frameTime ? stats.frameTime + 'ms' : '—' }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">NODES</span>
        <span class="stat-value">{{ stats.nodeCount.toLocaleString() }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">VISIBLE</span>
        <span class="stat-value">{{ stats.visibleCount.toLocaleString() }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">DRAW</span>
        <span class="stat-value">{{ stats.drawCalls }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">BUFFER</span>
        <span class="stat-value">{{ bufferMB }}MB</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">ZOOM</span>
        <span class="stat-value">{{ stats.zoom.toFixed(2) }}×</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats-overlay {
  position: absolute;
  top: var(--s-4);
  left: var(--s-4);
  border: 1px solid var(--border);
  border-radius: var(--r-3);
  padding: var(--s-3) var(--s-4);
  min-width: 170px;
  z-index: 10;
}

.stats-header {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  margin-bottom: var(--s-3);
  padding-bottom: var(--s-2);
  border-bottom: 1px solid var(--border);
}

.stats-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--success);
  animation: pulse 2s ease-in-out infinite;
}

.stats-title {
  font-size: 0.6rem;
  font-weight: 600;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s-2) var(--s-4);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.stat-label {
  font-size: 0.6rem;
  font-weight: 500;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-family: var(--font-mono);
}

.stat-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--accent-hover);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}
</style>
