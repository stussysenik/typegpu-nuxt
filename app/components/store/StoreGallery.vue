<!-- StoreGallery.vue -->
<!-- Grid of generated TypeGPU apps with mini canvas previews -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from '~/composables/useStore'
import type { GeneratedApp } from '~/composables/useGenerator'

const categories = [
  { id: 'all', label: 'All Apps' },
  { id: 'dashboard', label: 'Dashboards' },
  { id: 'social', label: 'Social' },
  { id: 'chat', label: 'Chat' },
  { id: 'music', label: 'Music' },
] as const

function getCategory(app: GeneratedApp): string {
  const combined = (app.name + ' ' + app.description + ' ' + app.prompt).toLowerCase()
  if (combined.includes('dashboard') || combined.includes('analytics')) return 'dashboard'
  if (combined.includes('social') || combined.includes('feed') || combined.includes('twitter')) return 'social'
  if (combined.includes('chat') || combined.includes('message')) return 'chat'
  if (combined.includes('music') || combined.includes('player')) return 'music'
  return 'all'
}

function getPalette(app: GeneratedApp): number[][] {
  const colors: number[][] = []
  const seen = new Set<string>()
  for (const node of app.scene.nodes) {
    const key = Math.round(node.r * 4) + '-' + Math.round(node.g * 4) + '-' + Math.round(node.b * 4)
    if (!seen.has(key) && node.a > 0.3) {
      seen.add(key)
      colors.push([node.r, node.g, node.b])
      if (colors.length >= 5) break
    }
  }
  return colors
}

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function formatTime(ts: number): string {
  const diff = Date.now() - ts
  const mins = diff / 60000
  if (mins < 1) return 'just now'
  if (mins < 60) return rtf.format(-Math.floor(mins), 'minute')
  const hours = mins / 60
  if (hours < 24) return rtf.format(-Math.floor(hours), 'hour')
  return rtf.format(-Math.floor(hours / 24), 'day')
}

const store = useStore()
const selectedCategory = ref('all')

function selectApp(app: GeneratedApp) {
  store.setActiveApp(app.id)
}

const filteredApps = computed(() => {
  if (selectedCategory.value === 'all') return store.apps.value
  return store.apps.value.filter(a => getCategory(a) === selectedCategory.value)
})
</script>

<template>
  <div class="store-gallery">
    <!-- Category Filter -->
    <div class="gallery-header">
      <h2 class="gallery-title">Generated Apps</h2>
      <div class="category-tabs">
        <button
          v-for="cat in categories"
          :key="cat.id"
          class="cat-tab"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectedCategory = cat.id"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <!-- Grid -->
    <div class="gallery-grid" v-if="filteredApps.length > 0">
      <div
        v-for="app in filteredApps"
        :key="app.id"
        class="app-card"
        :class="{ active: store.activeAppId.value === app.id }"
        @click="selectApp(app)"
      >
        <!-- Mini Preview Canvas -->
        <div class="card-preview">
          <div class="preview-placeholder">
            <span class="preview-node-count">{{ app.scene.nodes.length }}</span>
            <span class="preview-label">nodes</span>
          </div>
          <!-- Color palette preview -->
          <div class="palette-strip">
            <div
              v-for="(color, ci) in getPalette(app)"
              :key="ci"
              class="palette-color"
              :style="{ background: `rgb(${color.map(c => Math.round(c * 255)).join(',')})` }"
            />
          </div>
        </div>

        <!-- Card Info -->
        <div class="card-info">
          <div class="card-name">{{ app.name }}</div>
          <div class="card-desc">{{ app.description }}</div>
          <div class="card-meta">
            <span class="card-time">{{ formatTime(app.createdAt) }}</span>
            <span v-if="app.fallback" class="card-badge">fallback</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div class="gallery-empty" v-else>
      <div class="empty-icon">◈</div>
      <div class="empty-title">No apps yet</div>
      <div class="empty-desc">Generate your first GPU-native app using the prompt console</div>
    </div>
  </div>
</template>


<style scoped>
.store-gallery {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.gallery-header {
  padding: var(--s-4);
  border-bottom: 1px solid var(--border);
}

.gallery-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text);
  margin-bottom: var(--s-3);
}

.category-tabs {
  display: flex;
  gap: var(--s-1);
  overflow-x: auto;
}

.cat-tab {
  padding: var(--s-1) var(--s-2);
  font-size: 0.65rem;
  font-weight: 500;
  color: var(--text-faint);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-1);
  white-space: nowrap;
  transition: all var(--t-fast);
}

.cat-tab:hover {
  color: var(--text-dim);
  border-color: var(--surface-3);
}

.cat-tab.active {
  color: var(--accent);
  background: rgba(92, 124, 255, 0.08);
  border-color: rgba(92, 124, 255, 0.3);
}

/* Grid */
.gallery-grid {
  flex: 1;
  overflow-y: auto;
  padding: var(--s-3);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--s-3);
  align-content: start;
}

.app-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-3);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--t-fast);
}

.app-card:hover {
  border-color: var(--surface-3);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.app-card.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent), 0 4px 12px rgba(92, 124, 255, 0.15);
}

/* Preview */
.card-preview {
  position: relative;
  height: 100px;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.preview-node-count {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text);
  font-family: var(--font-mono);
}

.preview-label {
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-faint);
}

.palette-strip {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  display: flex;
}

.palette-color {
  flex: 1;
  height: 100%;
}

/* Card Info */
.card-info {
  padding: var(--s-2) var(--s-3);
}

.card-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: 0.65rem;
  color: var(--text-faint);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: var(--s-1);
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-time {
  font-size: 0.6rem;
  color: var(--text-faint);
  font-family: var(--font-mono);
}

.card-badge {
  font-size: 0.55rem;
  padding: 1px 4px;
  border-radius: var(--r-1);
  background: rgba(255, 180, 50, 0.12);
  color: #ffb432;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Empty State */
.gallery-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--s-8);
  text-align: center;
}

.empty-icon {
  font-size: 2rem;
  color: var(--accent);
  opacity: 0.4;
  margin-bottom: var(--s-3);
}

.empty-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-dim);
  margin-bottom: var(--s-1);
}

.empty-desc {
  font-size: 0.7rem;
  color: var(--text-faint);
  max-width: 200px;
  line-height: 1.4;
}
</style>
