import { generateGridScene, generateScatterScene, generateDashboardScene, generateDataGridScene, generateAppScene } from './scenes'

export interface NodeInstance {
  x: number
  y: number
  w: number
  h: number
  r: number
  g: number
  b: number
  a: number
  radii: number
  type: 'quad' | 'rounded' | 'text'
  label?: string
  zIndex: number
  visible: boolean
  animProgress: number
  animDelay: number
  _startTime?: number
}

export interface Scene {
  name: string
  description: string
  nodes: NodeInstance[]
  camera: { panX: number; panY: number; zoom: number }
}

export interface RenderStats {
  fps: number
  frameTime: number
  nodeCount: number
  visibleCount: number
  drawCalls: number
  bufferUsage: number
  zoom: number
}

export function useRenderer() {
  const scenes = ref<Scene[]>([])
  const currentScene = ref<Scene | null>(null)
  const stats = ref<RenderStats>({
    fps: 0,
    frameTime: 0,
    nodeCount: 0,
    visibleCount: 0,
    drawCalls: 1,
    bufferUsage: 0,
    zoom: 1.0,
  })

  const camera = reactive({
    panX: 0,
    panY: 0,
    zoom: 1.0,
    targetPanX: 0,
    targetPanY: 0,
    targetZoom: 1.0,
  })

  let animFrame: number | null = null
  let lastTime = 0
  let frameCount = 0
  let fpsAccum = 0
  let canvas: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null

  function initRenderer(canvasEl: HTMLCanvasElement) {
    canvas = canvasEl
    ctx = canvas.getContext('2d')!

    scenes.value = [
      generateGridScene(200, 150),
      generateScatterScene(8000),
      generateDashboardScene(),
      generateDataGridScene(150, 120),
      generateAppScene(),
    ]

    loadScene(scenes.value[0])
    startLoop()
  }

  function loadScene(scene: Scene) {
    currentScene.value = scene
    const cam = scene.camera
    camera.targetPanX = cam.panX
    camera.targetPanY = cam.panY
    camera.targetZoom = cam.zoom
    camera.panX = cam.panX
    camera.panY = cam.panY
    camera.zoom = cam.zoom

    const now = performance.now()
    scene.nodes.forEach(n => {
      n.animProgress = 0
      n._startTime = now + n.animDelay
    })
  }

  function switchScene(index: number) {
    if (index >= 0 && index < scenes.value.length) {
      loadScene(scenes.value[index])
    }
  }

  function startLoop() {
    lastTime = performance.now()

    function loop(time: number) {
      if (!canvas || !ctx || !currentScene.value) {
        animFrame = requestAnimationFrame(loop)
        return
      }

      const delta = time - lastTime
      lastTime = time
      fpsAccum += delta
      frameCount++
      if (fpsAccum >= 500) {
        stats.value.fps = Math.round(1000 / (fpsAccum / frameCount))
        stats.value.frameTime = +(fpsAccum / frameCount).toFixed(2)
        frameCount = 0
        fpsAccum = 0
      }

      camera.panX += (camera.targetPanX - camera.panX) * 0.08
      camera.panY += (camera.targetPanY - camera.panY) * 0.08
      camera.zoom += (camera.targetZoom - camera.zoom) * 0.08

      const container = canvas.parentElement
      if (container) {
        const dpr = window.devicePixelRatio || 1
        const w = container.clientWidth
        const h = container.clientHeight
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr
          canvas.height = h * dpr
          canvas.style.width = w + 'px'
          canvas.style.height = h + 'px'
        }
      }

      const dpr = window.devicePixelRatio || 1
      const w = canvas.width / dpr
      const h = canvas.height / dpr

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, w, h)
      ctx!.fillStyle = '#0E0E10'
      ctx!.fillRect(0, 0, w, h)

      drawGrid(ctx!, w, h)

      ctx!.save()
      const zoom = camera.zoom
      const offsetX = w / 2 - camera.panX * zoom
      const offsetY = h / 2 - camera.panY * zoom
      ctx!.translate(offsetX, offsetY)
      ctx!.scale(zoom, zoom)

      const sorted = [...currentScene.value.nodes].sort((a, b) => a.zIndex - b.zIndex)

      let visibleCount = 0
      for (const node of sorted) {
        if (!node.visible) continue
        if (node._startTime && time < node._startTime) continue
        if (node.animProgress < 1) {
          node.animProgress = Math.min(1, node.animProgress + 0.03)
        }

        const p = easeOutCubic(node.animProgress)
        const scale = 0.5 + p * 0.5
        const alpha = p * node.a
        const cx = node.x + node.w / 2
        const cy = node.y + node.h / 2

        ctx!.globalAlpha = alpha

        if (node.type === 'rounded' && node.radii > 0) {
          drawRoundedRect(
            ctx!,
            cx - (node.w * scale) / 2,
            cy - (node.h * scale) / 2,
            node.w * scale,
            node.h * scale,
            node.radii * scale,
            node.r, node.g, node.b
          )
        } else {
          ctx!.fillStyle = `rgba(${node.r * 255 | 0},${node.g * 255 | 0},${node.b * 255 | 0},${alpha})`
          ctx!.fillRect(
            cx - (node.w * scale) / 2,
            cy - (node.h * scale) / 2,
            node.w * scale,
            node.h * scale
          )
        }
        visibleCount++
      }

      ctx!.globalAlpha = 1
      ctx!.restore()

      stats.value.nodeCount = currentScene.value.nodes.length
      stats.value.visibleCount = visibleCount
      stats.value.zoom = zoom
      stats.value.bufferUsage = currentScene.value.nodes.length * 64

      animFrame = requestAnimationFrame(loop)
    }

    animFrame = requestAnimationFrame(loop)
  }

  function stopLoop() {
    if (animFrame) {
      cancelAnimationFrame(animFrame)
      animFrame = null
    }
  }

  function resetCamera() {
    if (currentScene.value) {
      const cam = currentScene.value.camera
      camera.targetPanX = cam.panX
      camera.targetPanY = cam.panY
      camera.targetZoom = cam.zoom
    }
  }

  function zoomBy(factor: number) {
    camera.targetZoom = Math.max(0.1, Math.min(5, camera.targetZoom * factor))
  }

  function panBy(dx: number, dy: number) {
    camera.targetPanX += dx / camera.targetZoom
    camera.targetPanY += dy / camera.targetZoom
  }

  return {
    scenes,
    currentScene,
    stats,
    camera,
    initRenderer,
    loadScene,
    switchScene,
    resetCamera,
    zoomBy,
    panBy,
    stopLoop,
  }
}

// --- Canvas drawing helpers ---

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
  cr: number, cg: number, cb: number
) {
  r = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
  ctx.fillStyle = `rgb(${cr * 255 | 0},${cg * 255 | 0},${cb * 255 | 0})`
  ctx.fill()
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.strokeStyle = 'rgba(44, 44, 53, 0.3)'
  ctx.lineWidth = 0.5
  const step = 40
  for (let x = 0; x < w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}
