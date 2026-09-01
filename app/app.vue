<!-- TypeGPU Store — GPU-Native App Generation Engine -->
<!-- Where AI meets WebGPU: prompt → generate → render → share -->
<script setup lang="ts">
import { ref, onMounted, watch, watchEffect } from 'vue'
import { useRenderer } from '~/composables/useRenderer'
import { useGenerator } from '~/composables/useGenerator'
import { useStore } from '~/composables/useStore'
import StorePromptConsole from '~/components/store/StorePromptConsole.vue'
import StoreGallery from '~/components/store/StoreGallery.vue'
import StoreCanvas from '~/components/store/StoreCanvas.vue'

const renderer = useRenderer()
const generator = useGenerator()
const store = useStore()

const phase = ref<'landing' | 'store'>('landing')
const showGallery = ref(true)

onMounted(() => {
  store.load()
})

// Auto-persist store on every change
watchEffect(() => {
  store.apps.value
  store.activeAppId.value
  store.save()
})

watch(() => generator.generatedScene.value, (scene) => {
  if (scene) renderer.loadScene(scene)
})

watch(() => store.activeApp.value, (app) => {
  if (app) renderer.loadScene(app.scene)
})

function enterStore() {
  phase.value = 'store'
}

function backToLanding() {
  phase.value = 'landing'
}
</script>

<template>
  <div class="app-shell">
    <!-- Landing / Hero -->
    <div v-if="phase === 'landing'" class="landing">
      <div class="landing-bg">
        <div class="bg-orb orb-1" />
        <div class="bg-orb orb-2" />
        <div class="bg-orb orb-3" />
      </div>

      <div class="landing-content">
        <div class="landing-badge">
          <span class="badge-dot" />
          GPU-Native App Generation
        </div>

        <h1 class="landing-title">
          <span class="title-line">Generate apps that</span>
          <span class="title-line accent">render on the GPU.</span>
        </h1>

        <p class="landing-subtitle">
          TypeGPU Store turns natural language prompts into GPU-native scenes —
          instanced rendering, single draw call, zero DOM. Built with WebGPU,
          designed with Refactoring UI principles, edited with daybrush tools.
        </p>

        <div class="landing-actions">
          <button class="cta-primary" @click="enterStore">
            <span>Open Store</span>
            <span class="cta-arrow">→</span>
          </button>
          <button class="cta-secondary" @click="enterStore">
            Browse Gallery
          </button>
        </div>

        <div class="landing-stats">
          <div class="stat-item">
            <span class="stat-value">64B</span>
            <span class="stat-label">per node</span>
          </div>
          <div class="stat-divider" />
          <div class="stat-item">
            <span class="stat-value">1</span>
            <span class="stat-label">draw call</span>
          </div>
          <div class="stat-divider" />
          <div class="stat-item">
            <span class="stat-value">120+</span>
            <span class="stat-label">FPS</span>
          </div>
          <div class="stat-divider" />
          <div class="stat-item">
            <span class="stat-value">&lt;10MB</span>
            <span class="stat-label">binary</span>
          </div>
        </div>

        <!-- Tech Stack -->
        <div class="tech-stack">
          <div class="tech-label">Powered by</div>
          <div class="tech-items">
            <span class="tech-item">TypeGPU</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">WebGPU</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">Moveable</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">Ruler</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">Selecto</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">Scene.js</span>
            <span class="tech-sep">+</span>
            <span class="tech-item">Refactoring UI</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Store Interface -->
    <div v-else class="store">
      <!-- Top Bar -->
      <header class="store-header">
        <div class="header-left">
          <button class="back-btn" @click="backToLanding" title="Back">
            ◂
          </button>
          <div class="logo">
            <span class="logo-mark">◈</span>
            <span class="logo-name">TYPE<span class="logo-gpu">GPU</span></span>
          </div>
          <span class="header-sep">/</span>
          <span class="header-context">Store</span>
        </div>

        <div class="header-center">
          <div class="header-stats">
            <span class="h-stat"><b>{{ store.apps.value.length }}</b> apps generated</span>
            <span class="h-stat-sep">·</span>
            <span class="h-stat"><b>{{ renderer.stats.value.fps }}</b> FPS</span>
          </div>
        </div>

        <div class="header-right">
          <button
            class="header-toggle"
            :class="{ active: showGallery }"
            @click="showGallery = !showGallery"
          >
            <span>⊞</span>
            Gallery
          </button>
          <button class="header-btn" @click="renderer.resetCamera()">
            <span>⟲</span>
            Reset
          </button>
        </div>
      </header>

      <!-- Main Workspace -->
      <div class="workspace" :class="{ 'no-gallery': !showGallery }">
        <!-- Left: Prompt Console -->
        <StorePromptConsole />

        <!-- Center: Canvas -->
        <div class="canvas-area">
          <StoreCanvas :renderer="renderer" />
        </div>

        <!-- Right: Gallery -->
        <StoreGallery v-if="showGallery" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* === Landing === */
.landing {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.landing-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.15;
  animation: orbFloat 12s ease-in-out infinite;
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: var(--accent);
  top: 10%;
  left: 20%;
  animation-delay: 0s;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: #7c5cff;
  top: 50%;
  right: 15%;
  animation-delay: -4s;
}

.orb-3 {
  width: 250px;
  height: 250px;
  background: #3cc878;
  bottom: 15%;
  left: 40%;
  animation-delay: -8s;
}

.landing-content {
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 680px;
  padding: var(--s-8);
}

.landing-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-1) var(--s-3);
  background: rgba(92, 124, 255, 0.08);
  border: 1px solid rgba(92, 124, 255, 0.2);
  border-radius: var(--r-pill);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--accent);
  margin-bottom: var(--s-6);
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: pulse 2s ease infinite;
}

.landing-title {
  font-size: 2.8rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
  margin-bottom: var(--s-5);
}

.title-line {
  display: block;
  color: var(--text);
}

.title-line.accent {
  background: linear-gradient(135deg, var(--accent), #7c5cff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.landing-subtitle {
  font-size: 0.9rem;
  color: var(--text-dim);
  line-height: 1.6;
  margin-bottom: var(--s-6);
  max-width: 540px;
  margin-left: auto;
  margin-right: auto;
}

.landing-actions {
  display: flex;
  gap: var(--s-3);
  justify-content: center;
  margin-bottom: var(--s-8);
}

.cta-primary {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-3) var(--s-6);
  background: var(--accent);
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: var(--r-3);
  transition: all var(--t-fast);
}

.cta-primary:hover {
  background: #6d8aff;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(92, 124, 255, 0.3);
}

.cta-arrow {
  transition: transform var(--t-fast);
}

.cta-primary:hover .cta-arrow {
  transform: translateX(3px);
}

.cta-secondary {
  padding: var(--s-3) var(--s-5);
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-size: 0.85rem;
  font-weight: 500;
  border-radius: var(--r-3);
  transition: all var(--t-fast);
}

.cta-secondary:hover {
  color: var(--text);
  border-color: var(--surface-3);
}

/* Landing Stats */
.landing-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-4);
  margin-bottom: var(--s-8);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text);
  font-family: var(--font-mono);
}

.stat-label {
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-faint);
}

.stat-divider {
  width: 1px;
  height: 28px;
  background: var(--border);
}

/* Tech Stack */
.tech-stack {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-2);
  flex-wrap: wrap;
}

.tech-label {
  font-size: 0.65rem;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.tech-items {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  flex-wrap: wrap;
  justify-content: center;
}

.tech-item {
  padding: 2px 6px;
  font-size: 0.65rem;
  font-family: var(--font-mono);
  color: var(--text-dim);
  background: var(--surface);
  border-radius: var(--r-1);
}

.tech-sep {
  font-size: 0.6rem;
  color: var(--text-faint);
}

/* === Store === */
.store {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.store-header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--s-4);
  border-bottom: 1px solid var(--border);
  background: rgba(248, 248, 250, 0.95);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
  z-index: 50;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.back-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  color: var(--text-dim);
  border-radius: var(--r-1);
  transition: all var(--t-fast);
}

.back-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  font-weight: 700;
  font-size: 0.85rem;
  letter-spacing: -0.02em;
}

.logo-mark {
  color: var(--accent);
  font-size: 1rem;
}

.logo-gpu {
  color: var(--accent);
}

.header-sep {
  color: var(--text-faint);
  font-size: 0.7rem;
}

.header-context {
  font-size: 0.8rem;
  color: var(--text-dim);
  font-weight: 500;
}

.header-center {
  display: flex;
  align-items: center;
  gap: var(--s-3);
}

.header-stats {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-size: 0.7rem;
  color: var(--text-dim);
  font-family: var(--font-mono);
}

.h-stat b {
  color: var(--text);
}

.h-stat-sep {
  color: var(--text-faint);
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.header-toggle {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  padding: var(--s-1) var(--s-2);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-dim);
  border-radius: var(--r-1);
  transition: all var(--t-fast);
}

.header-toggle:hover {
  color: var(--text);
  background: var(--surface-2);
}

.header-toggle.active {
  color: var(--accent);
  background: rgba(92, 124, 255, 0.08);
}

.header-btn {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  padding: var(--s-1) var(--s-2);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-dim);
  border-radius: var(--r-1);
  transition: all var(--t-fast);
}

.header-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

/* Workspace */
.workspace {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr 260px;
  gap: 1px;
  background: var(--border);
  overflow: hidden;
}

.workspace.no-gallery {
  grid-template-columns: 280px 1fr;
}

.workspace > * {
  background: var(--bg);
}

.canvas-area {
  position: relative;
  overflow: hidden;
}

@keyframes orbFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(20px, -15px) scale(1.05); }
  66% { transform: translate(-15px, 10px) scale(0.95); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

@media (max-width: 1024px) {
  .workspace {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
  }

  .landing-title {
    font-size: 2rem;
  }
}
</style>
