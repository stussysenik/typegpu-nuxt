/**
 * useRenderer.ts
 * Simulated TypeGPU rendering engine — produces animated node buffers
 * that mimic what the real Valoric WebGPU engine would output.
 * 
 * This drives the canvas: instanced quad pipeline with SDF-like rendering,
 * camera transforms, pan/zoom — all on Canvas2D to prove the visual concept.
 */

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
  // Animation state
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

  // Camera state
  const camera = reactive({
    panX: 0,
    panY: 0,
    zoom: 1.0,
    targetPanX: 0,
    targetPanY: 0,
    targetZoom: 1.0,
  })

  // Animation state
  let animFrame: number | null = null
  let lastTime = 0
  let frameCount = 0
  let fpsAccum = 0
  let canvas: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null

  /**
   * Generate a grid stress test scene — colored nodes with smooth animation
   */
  function generateGridScene(cols: number, rows: number): Scene {
    const nodes: NodeInstance[] = []
    const nodeSize = 18
    const gap = 4
    const step = nodeSize + gap
    const count = cols * rows

    for (let i = 0; i < count; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = col * step + 20
      const y = row * step + 20

      // HSL-based coloring for smooth gradients
      const hue = (col / cols) * 200 + (row / rows) * 60
      const rgb = hslToRgb(hue / 360, 0.6, 0.5)

      nodes.push({
        x, y,
        w: nodeSize,
        h: nodeSize,
        r: rgb[0],
        g: rgb[1],
        b: rgb[2],
        a: 0.9,
        radii: (i % 5 === 0) ? nodeSize * 0.4 : 0,
        type: (i % 5 === 0) ? 'rounded' : 'quad',
        zIndex: 0,
        visible: true,
        animProgress: 0,
        animDelay: (col + row) * 8,
      })
    }

    return {
      name: 'Stress Test',
      description: `${count.toLocaleString()} instanced nodes — single draw call`,
      nodes,
      camera: { panX: 0, panY: 0, zoom: 0.7 },
    }
  }

  /**
   * Generate a scatter plot scene
   */
  function generateScatterScene(count: number): Scene {
    const nodes: NodeInstance[] = []

    for (let i = 0; i < count; i++) {
      const hash1 = pseudoRandom(i)
      const hash2 = pseudoRandom(i + 10000)
      const hash3 = pseudoRandom(i + 20000)

      const x = hash1 * 900 + 50
      const y = hash2 * 500 + 80
      const size = 4 + hash3 * 14

      const rgb = hslToRgb(hash1, 0.7, 0.55)

      nodes.push({
        x, y,
        w: size,
        h: size,
        r: rgb[0],
        g: rgb[1],
        b: rgb[2],
        a: 0.85,
        radii: size * 0.3,
        type: 'rounded',
        zIndex: 0,
        visible: true,
        animProgress: 0,
        animDelay: i * 2,
      })
    }

    return {
      name: 'Scatter',
      description: `${count.toLocaleString()} data points — instanced SDF`,
      nodes,
      camera: { panX: 0, panY: 0, zoom: 1.0 },
    }
  }

  /**
   * Generate a dashboard scene — panels, charts, cards
   */
  function generateDashboardScene(): Scene {
    const nodes: NodeInstance[] = []
    let delay = 0

    // Background panel
    nodes.push({
      x: 20, y: 20, w: 760, h: 560,
      r: 0.08, g: 0.08, b: 0.10, a: 1,
      radii: 8, type: 'rounded', zIndex: 0, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // Header bar
    nodes.push({
      x: 20, y: 20, w: 760, h: 48,
      r: 0.12, g: 0.12, b: 0.16, a: 1,
      radii: 8, type: 'rounded', zIndex: 1, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // Header nav items
    for (let i = 0; i < 5; i++) {
      nodes.push({
        x: 40 + i * 80, y: 30, w: 60, h: 28,
        r: 0.3, g: 0.5, b: 0.9, a: 0.6,
        radii: 4, type: 'rounded', zIndex: 2, visible: true,
        animProgress: 0, animDelay: delay++,
      })
    }

    // Chart bars
    for (let i = 0; i < 20; i++) {
      const h = 30 + ((i * 7 + 3) % 15) * 9
      const colors = [[0.3, 0.6, 1.0], [0.4, 0.8, 0.6], [1.0, 0.6, 0.3], [0.8, 0.4, 0.9]]
      const c = colors[i % 4]
      nodes.push({
        x: 40 + i * 36, y: 400 - h, w: 28, h,
        r: c[0], g: c[1], b: c[2], a: 0.85,
        radii: 3, type: 'rounded', zIndex: 3, visible: true,
        animProgress: 0, animDelay: delay++,
      })
    }

    // Stat cards grid
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 40 + col * 180
        const y = 100 + row * 120
        nodes.push({
          x, y, w: 160, h: 100,
          r: 0.10, g: 0.10, b: 0.14, a: 1,
          radii: 6, type: 'rounded', zIndex: 2, visible: true,
          animProgress: 0, animDelay: delay++,
        })
        // Mini sparkline
        for (let k = 0; k < 8; k++) {
          const sh = 10 + ((k * 3 + row + col) % 6) * 6
          nodes.push({
            x: x + 10 + k * 18, y: y + 72 - sh, w: 12, h: sh,
            r: 0.3, g: 0.7, b: 0.5, a: 0.7,
            radii: 2, type: 'rounded', zIndex: 3, visible: true,
            animProgress: 0, animDelay: delay++,
          })
        }
      }
    }

    return {
      name: 'Dashboard',
      description: 'Analytics dashboard — panels, charts, sparklines',
      nodes,
      camera: { panX: 0, panY: 0, zoom: 0.95 },
    }
  }

  /**
   * Generate a data grid scene — spreadsheet-like
   */
  function generateDataGridScene(cols: number, rows: number): Scene {
    const nodes: NodeInstance[] = []
    const cellW = 80
    const cellH = 22

    for (let i = 0; i < cols * rows; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = col * cellW
      const y = row * cellH

      let r, g, b
      if (row === 0) {
        r = 0.15; g = 0.15; b = 0.20
      } else if (row % 2 === 0) {
        r = 0.08; g = 0.08; b = 0.10
      } else {
        r = 0.10; g = 0.10; b = 0.12
      }

      nodes.push({
        x, y, w: cellW - 1, h: cellH - 1,
        r, g, b, a: 1,
        radii: 0, type: 'quad', zIndex: 0, visible: true,
        animProgress: 0,
        animDelay: row < 10 ? row * 30 + col * 3 : 9999, // Only animate visible rows
      })
    }

    return {
      name: 'Data Grid',
      description: `${(cols * rows).toLocaleString()} cells — virtualized rendering`,
      nodes,
      camera: { panX: 0, panY: 0, zoom: 0.85 },
    }
  }

  /**
   * Generate a "generated app" scene — shows what the AI created
   */
  function generateAppScene(): Scene {
    const nodes: NodeInstance[] = []
    let delay = 0

    // App frame / phone mockup
    nodes.push({
      x: 200, y: 30, w: 400, h: 580,
      r: 0.12, g: 0.12, b: 0.15, a: 1,
      radii: 20, type: 'rounded', zIndex: 0, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // Status bar
    nodes.push({
      x: 215, y: 45, w: 370, h: 24,
      r: 0.08, g: 0.08, b: 0.10, a: 0.8,
      radii: 12, type: 'rounded', zIndex: 1, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // Hero card
    nodes.push({
      x: 220, y: 85, w: 360, h: 140,
      r: 0.36, g: 0.42, b: 0.95, a: 1,
      radii: 10, type: 'rounded', zIndex: 2, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // Section title bar
    nodes.push({
      x: 220, y: 245, w: 360, h: 30,
      r: 0.14, g: 0.14, b: 0.18, a: 0.6,
      radii: 4, type: 'rounded', zIndex: 2, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    // List items
    for (let i = 0; i < 5; i++) {
      const y = 290 + i * 55
      // Avatar circle
      nodes.push({
        x: 230, y: y + 5, w: 36, h: 36,
        r: 0.4, g: 0.6, b: 0.9, a: 0.8,
        radii: 18, type: 'rounded', zIndex: 3, visible: true,
        animProgress: 0, animDelay: delay++,
      })
      // Text line 1
      nodes.push({
        x: 276, y: y + 8, w: 180, h: 10,
        r: 0.16, g: 0.16, b: 0.20, a: 0.9,
        radii: 3, type: 'rounded', zIndex: 3, visible: true,
        animProgress: 0, animDelay: delay++,
      })
      // Text line 2
      nodes.push({
        x: 276, y: y + 24, w: 120, h: 8,
        r: 0.12, g: 0.12, b: 0.16, a: 0.6,
        radii: 3, type: 'rounded', zIndex: 3, visible: true,
        animProgress: 0, animDelay: delay++,
      })
      // Action button
      nodes.push({
        x: 520, y: y + 10, w: 50, h: 24,
        r: 0.3, g: 0.6, b: 0.9, a: 0.7,
        radii: 6, type: 'rounded', zIndex: 3, visible: true,
        animProgress: 0, animDelay: delay++,
      })
    }

    // Bottom nav bar
    nodes.push({
      x: 215, y: 570, w: 370, h: 32,
      r: 0.10, g: 0.10, b: 0.13, a: 0.9,
      radii: 8, type: 'rounded', zIndex: 4, visible: true,
      animProgress: 0, animDelay: delay++,
    })

    return {
      name: 'Generated App',
      description: 'AI-generated mobile UI — 68 bytes per node',
      nodes,
      camera: { panX: 0, panY: 0, zoom: 1.0 },
    }
  }

  /**
   * Initialize the renderer with a canvas
   */
  function initRenderer(canvasEl: HTMLCanvasElement) {
    canvas = canvasEl
    ctx = canvas.getContext('2d')!

    // Generate all scenes
    scenes.value = [
      generateGridScene(200, 150),
      generateScatterScene(8000),
      generateDashboardScene(),
      generateDataGridScene(150, 120),
      generateAppScene(),
    ]

    // Load first scene
    loadScene(scenes.value[0])

    // Start render loop
    startLoop()
  }

  /**
   * Load a scene by index
   */
  function loadScene(scene: Scene) {
    currentScene.value = scene
    const cam = scene.camera
    camera.targetPanX = cam.panX
    camera.targetPanY = cam.panY
    camera.targetZoom = cam.zoom
    camera.panX = cam.panX
    camera.panY = cam.panY
    camera.zoom = cam.zoom

    // Reset animation progress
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

  /**
   * The render loop — draws all visible nodes with animation
   */
  function startLoop() {
    lastTime = performance.now()

    function loop(time: number) {
      if (!canvas || !ctx || !currentScene.value) {
        animFrame = requestAnimationFrame(loop)
        return
      }

      // FPS calculation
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

      // Smooth camera interpolation
      camera.panX += (camera.targetPanX - camera.panX) * 0.08
      camera.panY += (camera.targetPanY - camera.panY) * 0.08
      camera.zoom += (camera.targetZoom - camera.zoom) * 0.08

      // Resize canvas if needed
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

      // Reset transform and clear
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, w, h)

      // Draw background
      ctx!.fillStyle = '#0E0E10'
      ctx!.fillRect(0, 0, w, h)

      // Draw grid lines (subtle)
      drawGrid(ctx!, w, h)

      ctx!.save()
      // Apply camera transform
      const zoom = camera.zoom
      const offsetX = w / 2 - camera.panX * zoom
      const offsetY = h / 2 - camera.panY * zoom
      ctx!.translate(offsetX, offsetY)
      ctx!.scale(zoom, zoom)

      // Sort by z-index
      const sorted = [...currentScene.value.nodes].sort((a, b) => a.zIndex - b.zIndex)

      let visibleCount = 0
      for (const node of sorted) {
        if (!node.visible) continue

        // Animate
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

      // Update stats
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

// --- Helpers ---

function pseudoRandom(seed: number): number {
  let x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r, g, b
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }
  return [r, g, b]
}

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


