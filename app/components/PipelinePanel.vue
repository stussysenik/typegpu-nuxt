<!-- PipelinePanel — Shows the compilation pipeline visualization -->
<!-- Intent → IR → AST → GPU Buffer → Pixels -->
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, type PropType } from 'vue'
import type { RenderStats, Scene } from '~/composables/useRenderer'

const props = defineProps({
  stats: {
    type: Object as PropType<RenderStats>,
    required: true,
  },
  scene: {
    type: Object as PropType<Scene | null>,
    default: null,
  },
})

const pipelineStages = [
  { name: 'Intent', icon: '◇', desc: 'Prompt → IR' },
  { name: 'Compile', icon: '⟐', desc: 'Typed AST' },
  { name: 'Serialize', icon: '⧫', desc: 'NDJSON pipe' },
  { name: 'Upload', icon: '△', desc: 'GPU buffer' },
  { name: 'Draw', icon: '▸', desc: 'Single pass' },
]

const activeStage = ref(0)
let interval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  interval = setInterval(() => {
    activeStage.value = (activeStage.value + 1) % pipelineStages.length
  }, 1200)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})

const nodeSize = computed(() => {
  if (!props.scene) return '0'
  const bytes = 64
  const total = props.scene.nodes.length * bytes
  if (total > 1024 * 1024) return (total / (1024 * 1024)).toFixed(1) + ' MB'
  return (total / 1024).toFixed(1) + ' KB'
})
</script>

<template>
  <div class="pipeline-panel">
    <div class="panel-header">
      <span class="panel-title">PIPELINE</span>
    </div>

    <!-- Pipeline stages -->
    <div class="pipeline-flow">
      <div
        v-for="(stage, i) in pipelineStages"
        :key="i"
        class="pipeline-stage"
        :class="{ active: i === activeStage, done: i < activeStage }"
      >
        <div class="stage-icon">{{ stage.icon }}</div>
        <div class="stage-info">
          <span class="stage-name">{{ stage.name }}</span>
          <span class="stage-desc">{{ stage.desc }}</span>
        </div>
        <div class="stage-line" v-if="i < pipelineStages.length - 1" />
      </div>
    </div>

    <!-- Buffer info -->
    <div class="buffer-info">
      <div class="info-row">
        <span class="info-label">Node Size</span>
        <span class="info-value">68 B</span>
      </div>
      <div class="info-row">
        <span class="info-label">Total Buffer</span>
        <span class="info-value">{{ nodeSize }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Draw Calls</span>
        <span class="info-value">{{ stats.drawCalls }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Visible</span>
        <span class="info-value">{{ stats.visibleCount.toLocaleString() }}</span>
      </div>
    </div>

    <!-- Architecture note -->
    <div class="arch-note">
      <div class="note-header">⟁ Architecture</div>
      <p class="note-text">
        Structured AST parsed to canonical IR, serialized via NDJSON pipe,
        uploaded as instance buffer, rendered in a single instanced draw pass
        with SDF fragment dispatch.
      </p>
    </div>
  </div>
</template>

<style scoped>
.pipeline-panel {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  padding: var(--s-4);
  overflow-y: auto;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.panel-title {
  font-size: 0.6rem;
  font-weight: 600;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-family: var(--font-mono);
}

/* Pipeline Flow */
.pipeline-flow {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.pipeline-stage {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-2) var(--s-3);
  border-radius: var(--r-2);
  transition: all var(--t-base);
  position: relative;
}

.pipeline-stage.active {
  background: rgba(92, 124, 255, 0.08);
}

.pipeline-stage.done {
  opacity: 0.5;
}

.stage-icon {
  font-size: 0.85rem;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--r-1);
  background: var(--surface-2);
  color: var(--text-dim);
  transition: all var(--t-base);
}

.pipeline-stage.active .stage-icon {
  background: var(--accent);
  color: white;
}

.pipeline-stage.done .stage-icon {
  background: var(--success);
  color: white;
}

.stage-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
}

.stage-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text);
}

.stage-desc {
  font-size: 0.65rem;
  color: var(--text-faint);
  font-family: var(--font-mono);
}

.stage-line {
  position: absolute;
  left: 35px;
  bottom: -8px;
  width: 1px;
  height: 8px;
  background: var(--border);
}

.pipeline-stage.active .stage-line {
  background: var(--accent);
}

/* Buffer Info */
.buffer-info {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  padding: var(--s-3);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 0.65rem;
  color: var(--text-faint);
  font-family: var(--font-mono);
}

.info-value {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-hover);
  font-family: var(--font-mono);
}

/* Architecture Note */
.arch-note {
  padding: var(--s-3);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
}

.note-header {
  font-size: 0.65rem;
  font-weight: 600;
  color: var(--text-dim);
  margin-bottom: var(--s-2);
  font-family: var(--font-mono);
}

.note-text {
  font-size: 0.7rem;
  color: var(--text-faint);
  line-height: 1.5;
}
</style>
