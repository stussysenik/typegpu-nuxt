<!-- GpuCanvas — The rendering surface -->
<!-- Hosts the canvas element, handles resize, drag-to-pan, scroll-to-zoom -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, type PropType } from 'vue'
import type { useRenderer } from '~/composables/useRenderer'

const props = defineProps({
  renderer: {
    type: Object as PropType<ReturnType<typeof useRenderer>>,
    required: true,
  },
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })

onMounted(() => {
  if (canvasRef.value) {
    props.renderer.initRenderer(canvasRef.value)
  }
})

function handleWheel(e: WheelEvent) {
  e.preventDefault()
  const factor = e.deltaY > 0 ? 0.92 : 1.08
  props.renderer.zoomBy(factor)
}

function handleMouseDown(e: MouseEvent) {
  isDragging.value = true
  dragStart.value = { x: e.clientX, y: e.clientY }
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

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<template>
  <div
    ref="containerRef"
    class="gpu-canvas-container"
    @wheel="handleWheel"
    @mousedown="handleMouseDown"
    @dblclick="handleDblClick"
  >
    <canvas ref="canvasRef" class="gpu-canvas" />

    <!-- Zoom controls -->
    <div class="zoom-controls">
      <button class="zoom-btn" @click="renderer.zoomBy(1.2)" title="Zoom in">+</button>
      <button class="zoom-btn" @click="renderer.zoomBy(0.8)" title="Zoom out">−</button>
      <button class="zoom-btn reset" @click="renderer.resetCamera()" title="Reset view">⟲</button>
    </div>

    <!-- Interaction hint -->
    <div class="interaction-hint" v-if="!isDragging">
      <span>Drag to pan</span>
      <span>Scroll to zoom</span>
      <span>Double-click to reset</span>
    </div>
  </div>
</template>

<style scoped>
.gpu-canvas-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
}

.gpu-canvas-container:active {
  cursor: grabbing;
}

.gpu-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

/* Zoom controls */
.zoom-controls {
  position: absolute;
  bottom: var(--s-4);
  right: var(--s-4);
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-3);
  overflow: hidden;
}

.zoom-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  color: var(--text-dim);
  background: var(--surface);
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

/* Interaction hint */
.interaction-hint {
  position: absolute;
  bottom: var(--s-4);
  left: var(--s-4);
  display: flex;
  gap: var(--s-3);
}

.interaction-hint span {
  padding: var(--s-1) var(--s-2);
  background: rgba(14, 14, 16, 0.8);
  border: 1px solid var(--border);
  border-radius: var(--r-1);
  font-size: 0.65rem;
  font-family: var(--font-mono);
  color: var(--text-faint);
}
</style>
