<!-- StoreCanvas.vue -->
<!-- Canvas with Daybrush editing overlays: Moveable, Ruler, Guides, Selecto -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, type PropType, type InstanceType } from 'vue'
import type { useRenderer } from '~/composables/useRenderer'
import Moveable from 'vue3-moveable'
import Ruler from '@scena/ruler'
import Guides from '@scena/guides'
import Selecto from 'selecto'

interface SelectoEvent {
  added: HTMLElement[]
  removed: HTMLElement[]
}


const props = defineProps({
  renderer: {
    type: Object as PropType<ReturnType<typeof useRenderer>>,
    required: true,
  },
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const moveableRef = ref<InstanceType<typeof Moveable> | null>(null)
const rulerRef = ref<HTMLDivElement | null>(null)
const guidesRef = ref<HTMLDivElement | null>(null)
const selectoRef = ref<HTMLDivElement | null>(null)

const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const showOverlays = ref(true)
const editMode = ref<'select' | 'move' | 'ruler'>('select')

// Moveable state
const moveableTarget = ref<HTMLElement | null>(null)

let rulerInstance: Ruler | null = null
let guidesInstance: Guides | null = null
let selectoInstance: Selecto | null = null

onMounted(() => {
  if (canvasRef.value) {
    props.renderer.initRenderer(canvasRef.value)
  }

  // Initialize ruler
  if (rulerRef.value) {
    rulerInstance = new Ruler(rulerRef.value, {
      type: 'horizontal',
      segment: 5,
      zoom: 1,
      unit: 50,
      backgroundColor: '#0e0e10',
      lineColor: '#2c2c35',
      textColor: '#555',
    })
  }

  if (guidesRef.value) {
    guidesInstance = new Guides(guidesRef.value, {
      horizontalGuides: [],
      verticalGuides: [],
      backgroundColor: '#0e0e10',
      lineColor: '#2c2c35',
      textColor: '#555',
    })
  }

  // Initialize Selecto
  if (selectoRef.value && containerRef.value) {
    selectoInstance = new Selecto({
      container: containerRef.value,
      selectableTargets: ['.selectable-node'],
      selectByClick: true,
      selectFromInside: false,
      toggleContinueSelect: ['shift'],
      hitRate: 0,
      ratio: 0,
    })

    selectoInstance.on('select', (e: SelectoEvent) => {
      e.added.forEach((el) => el.classList.add('selected'))
      e.removed.forEach((el) => el.classList.remove('selected'))
    })
  }
})

onUnmounted(() => {
  props.renderer.stopLoop()
  rulerInstance?.destroy()
  guidesInstance?.destroy()
  selectoInstance?.destroy()
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})

// Moveable handlers
function onMoveableDrag({ target, transform }: { target: HTMLElement; transform: string }) {
  target.style.transform = transform
}

function onMoveableDragEnd({ target }: { target: HTMLElement }) {
  target.style.transform = ''
}

// Canvas interaction
function handleWheel(e: WheelEvent) {
  e.preventDefault()
  const factor = e.deltaY > 0 ? 0.92 : 1.08
  props.renderer.zoomBy(factor)
}

function handleMouseDown(e: MouseEvent) {
  if (editMode.value === 'select') {
    isDragging.value = true
    dragStart.value = { x: e.clientX, y: e.clientY }
  }
}

function handleMouseMove(e: MouseEvent) {
  if (!isDragging.value) return
  const dx = e.clientX - dragStart.value.x
  const dy = e.clientY - dragStart.value.y
  dragStart.value = { x: e.clientX, y: e.clientY }
  props.renderer.panBy(-dx, -dy)
}

function handleMouseUp() {
  isDragging.value = false
}

function handleDblClick() {
  props.renderer.resetCamera()
}

function toggleOverlays() {
  showOverlays.value = !showOverlays.value
}

function setMode(mode: 'select' | 'move' | 'ruler') {
  editMode.value = mode
}
</script>

<template>
  <div
    ref="containerRef"
    class="store-canvas-container"
    @wheel="handleWheel"
    @mousedown="handleMouseDown"
    @dblclick="handleDblClick"
  >
    <!-- Canvas (GPU rendering surface) -->
    <canvas ref="canvasRef" class="store-canvas" />

    <!-- Daybrush Overlays -->
    <template v-if="showOverlays">
      <!-- Top Ruler -->
      <div ref="rulerRef" class="ruler ruler-top" />

      <!-- Left Guides -->
      <div ref="guidesRef" class="guides guides-left" />

      <!-- Moveable (wraps canvas for transform interactions) -->
      <Moveable
        ref="moveableRef"
        :target="moveableTarget"
        :draggable="editMode === 'move'"
        :resizable="editMode === 'move'"
        :rotatable="editMode === 'move'"
        :scalable="editMode === 'move'"
        :origin="false"
        @drag="onMoveableDrag"
        @dragEnd="onMoveableDragEnd"
      />

      <!-- Selection Layer -->
      <div ref="selectoRef" class="selecto-layer" v-show="editMode === 'select'" />
    </template>

    <!-- Toolbar -->
    <div class="canvas-toolbar">
      <button
        class="tool-btn"
        :class="{ active: editMode === 'select' }"
        @click="setMode('select')"
        title="Select"
    >
        <span>◰</span>
      </button>
      <button
        class="tool-btn"
        :class="{ active: editMode === 'move' }"
        @click="setMode('move')"
        title="Move"
      >
        <span>✥</span>
      </button>
      <button
        class="tool-btn"
        :class="{ active: editMode === 'ruler' }"
        @click="setMode('ruler')"
        title="Ruler"
      >
        <span>⊞</span>
      </button>
      <div class="tool-divider" />
      <button class="tool-btn" @click="toggleOverlays" title="Toggle Overlays">
        <span>{{ showOverlays ? '◳' : '◲' }}</span>
      </button>
    </div>

    <!-- Zoom controls -->
    <div class="zoom-controls">
      <button class="zoom-btn" @click="renderer.zoomBy(1.2)" title="Zoom in">+</button>
      <button class="zoom-btn" @click="renderer.zoomBy(0.8)" title="Zoom out">−</button>
      <button class="zoom-btn reset" @click="renderer.resetCamera()" title="Reset">⟲</button>
    </div>

    <!-- Stats Strip -->
    <div class="canvas-stats">
      <span class="stat"><b>{{ renderer.stats.value.fps }}</b> FPS</span>
      <span class="stat"><b>{{ renderer.stats.value.nodeCount.toLocaleString() }}</b> nodes</span>
      <span class="stat"><b>1</b> draw call</span>
      <span class="stat"><b>{{ (renderer.stats.value.nodeCount * 64 / 1024).toFixed(1) }}KB</b> buffer</span>
    </div>
  </div>
</template>

<style scoped>
.store-canvas-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
}

.store-canvas-container:active {
  cursor: grabbing;
}

.store-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

/* Daybrush Overlays */
.ruler {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 20px;
  z-index: 10;
}

.ruler-top :deep(*) {
  background: #0e0e10 !important;
}

.guides {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  bottom: 0;
  z-index: 10;
}

.selecto-layer {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
}

:deep(.selecto-selection) {
  background: rgba(92, 124, 255, 0.15) !important;
  border: 1px solid rgba(92, 124, 255, 0.5) !important;
}

/* Toolbar */
.canvas-toolbar {
  position: absolute;
  top: var(--s-3);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1px;
  background: rgba(14, 14, 16, 0.9);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
  padding: 2px;
  z-index: 20;
  backdrop-filter: blur(8px);
}

.tool-btn {
  width: 32px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  color: var(--text-dim);
  border-radius: var(--r-1);
  transition: all var(--t-fast);
}

.tool-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

.tool-btn.active {
  color: var(--accent);
  background: rgba(92, 124, 255, 0.1);
}

.tool-divider {
  width: 1px;
  height: 16px;
  background: var(--border);
  margin: 0 2px;
}

/* Zoom controls */
.zoom-controls {
  position: absolute;
  bottom: var(--s-4);
  right: var(--s-4);
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: rgba(14, 14, 16, 0.9);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
  overflow: hidden;
  z-index: 20;
  backdrop-filter: blur(8px);
}

.zoom-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  color: var(--text-dim);
  transition: all var(--t-fast);
}

.zoom-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

.zoom-btn + .zoom-btn {
  border-top: 1px solid var(--border);
}

.zoom-btn.reset {
  font-size: 0.8rem;
}

/* Stats Strip */
.canvas-stats {
  position: absolute;
  bottom: var(--s-4);
  left: var(--s-4);
  display: flex;
  gap: var(--s-3);
  z-index: 20;
}

.stat {
  padding: var(--s-1) var(--s-2);
  background: rgba(14, 14, 16, 0.85);
  border: 1px solid var(--border);
  border-radius: var(--r-1);
  font-size: 0.65rem;
  font-family: var(--font-mono);
  color: var(--text-dim);
  backdrop-filter: blur(4px);
}

.stat b {
  color: var(--text);
  font-weight: 600;
}

/* Moveable overrides */
:deep(.moveable-control) {
  width: 10px !important;
  height: 10px !important;
  border: 2px solid var(--accent) !important;
  background: white !important;
  border-radius: 50% !important;
}

:deep(.moveable-line) {
  background: var(--accent) !important;
  width: 1px !important;
}

:deep(.moveable-direction) {
  color: var(--accent) !important;
}
</style>
