<!-- TypeGPU Studio — Universal Creation Engine -->
<!-- Entry point: orchestrates the full demo experience -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRenderer } from '~/composables/useRenderer'
import GpuCanvas from '~/components/GpuCanvas.vue'
import StatsOverlay from '~/components/StatsOverlay.vue'
import SceneSelector from '~/components/SceneSelector.vue'
import PipelinePanel from '~/components/PipelinePanel.vue'
import PromptConsole from '~/components/PromptConsole.vue'
import HeroSection from '~/components/HeroSection.vue'

const renderer = useRenderer()

const phase = ref<'hero' | 'studio'>('hero')
const showPipeline = ref(true)
const launched = ref(false)

function launchStudio() {
  phase.value = 'studio'
  launched.value = true
}

function enterStudio() {
  phase.value = 'studio'
}

onUnmounted(() => {
  renderer.stopLoop()
})
</script>

<template>
  <div class="app-shell">
    <!-- Hero / Landing -->
    <HeroSection
      v-if="phase === 'hero'"
      @launch="launchStudio"
      @enter="enterStudio"
    />

    <!-- Studio Interface -->
    <Transition name="fade" mode="out-in">
      <div v-if="phase === 'studio'" class="studio">
        <!-- Top Bar -->
        <header class="studio-header">
          <div class="header-left">
            <div class="logo">
              <span class="logo-mark">◈</span>
              <span class="logo-name">TYPE<span class="logo-gpu">GPU</span></span>
            </div>
            <span class="header-divider">/</span>
            <span class="header-context">Studio</span>
          </div>

          <div class="header-center">
            <SceneSelector
              :scenes="renderer.scenes.value"
              :current="renderer.currentScene.value"
              @switch="renderer.switchScene"
            />
          </div>

          <div class="header-right">
            <button
              class="header-btn"
              :class="{ active: showPipeline }"
              @click="showPipeline = !showPipeline"
            >
              <span class="btn-icon">⟊</span>
              Pipeline
            </button>
            <button class="header-btn" @click="phase = 'hero'">
              <span class="btn-icon">◂</span>
              Back
            </button>
          </div>
        </header>

        <!-- Main Workspace -->
        <div class="workspace">
          <!-- Left: Prompt Console -->
          <PromptConsole
            :scene="renderer.currentScene.value"
            :stats="renderer.stats.value"
          />

          <!-- Center: Canvas + Stats -->
          <div class="canvas-area">
            <GpuCanvas :renderer="renderer" />
            <StatsOverlay :stats="renderer.stats.value" />
          </div>

          <!-- Right: Pipeline -->
          <PipelinePanel
            v-if="showPipeline"
            :stats="renderer.stats.value"
            :scene="renderer.currentScene.value"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.studio {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  animation: fadeIn 0.4s ease;
}

/* Header */
.studio-header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--s-4);
  border-bottom: 1px solid var(--border);
  background: rgba(14, 14, 16, 0.95);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
  z-index: 50;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--s-3);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: -0.02em;
}

.logo-mark {
  color: var(--accent);
  font-size: 1.1rem;
}

.logo-gpu {
  color: var(--accent);
}

.header-divider {
  color: var(--text-faint);
  font-size: 0.75rem;
}

.header-context {
  font-size: 0.8rem;
  color: var(--text-dim);
  font-weight: 500;
}

.header-center {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.header-btn {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  padding: var(--s-1) var(--s-3);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-dim);
  border-radius: var(--r-2);
  transition: all var(--t-fast);
}

.header-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

.header-btn.active {
  color: var(--accent);
  background: rgba(92, 124, 255, 0.08);
}

.btn-icon {
  font-size: 0.7rem;
}

/* Workspace */
.workspace {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr 240px;
  gap: 1px;
  background: var(--border);
  overflow: hidden;
}

.workspace > * {
  background: var(--bg);
}

.canvas-area {
  position: relative;
  overflow: hidden;
}

@media (max-width: 1024px) {
  .workspace {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }
}
</style>
