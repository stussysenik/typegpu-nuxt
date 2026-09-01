import type { Scene, NodeInstance } from './useRenderer'

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l, l, l]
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
  return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)]
}

export function generateGridScene(cols: number, rows: number): Scene {
  const nodes: NodeInstance[] = []
  const nodeSize = 18
  const gap = 4
  const step = nodeSize + gap
  const count = cols * rows

  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const hue = (col / cols) * 200 + (row / rows) * 60
    const rgb = hslToRgb(hue / 360, 0.6, 0.5)

    nodes.push({
      x: col * step + 20,
      y: row * step + 20,
      w: nodeSize,
      h: nodeSize,
      r: rgb[0], g: rgb[1], b: rgb[2],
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

export function generateScatterScene(count: number): Scene {
  const nodes: NodeInstance[] = []

  for (let i = 0; i < count; i++) {
    const hash1 = pseudoRandom(i)
    const hash2 = pseudoRandom(i + 10000)
    const hash3 = pseudoRandom(i + 20000)
    const rgb = hslToRgb(hash1, 0.7, 0.55)

    nodes.push({
      x: hash1 * 900 + 50,
      y: hash2 * 500 + 80,
      w: 4 + hash3 * 14,
      h: 4 + hash3 * 14,
      r: rgb[0], g: rgb[1], b: rgb[2],
      a: 0.85,
      radii: (4 + hash3 * 14) * 0.3,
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

export function generateDashboardScene(): Scene {
  const nodes: NodeInstance[] = []
  let delay = 0

  const push = (n: Omit<NodeInstance, 'animProgress' | 'animDelay'> & { animDelay?: number }) => {
    nodes.push({ ...n, animProgress: 0, animDelay: n.animDelay ?? delay++ })
  }

  push({ x: 20, y: 20, w: 760, h: 560, r: 0.08, g: 0.08, b: 0.10, a: 1, radii: 8, type: 'rounded', zIndex: 0, visible: true })
  push({ x: 20, y: 20, w: 760, h: 48, r: 0.12, g: 0.12, b: 0.16, a: 1, radii: 8, type: 'rounded', zIndex: 1, visible: true })

  for (let i = 0; i < 5; i++) {
    push({ x: 40 + i * 80, y: 30, w: 60, h: 28, r: 0.3, g: 0.5, b: 0.9, a: 0.6, radii: 4, type: 'rounded', zIndex: 2, visible: true })
  }

  for (let i = 0; i < 20; i++) {
    const h = 30 + ((i * 7 + 3) % 15) * 9
    const colors = [[0.3, 0.6, 1.0], [0.4, 0.8, 0.6], [1.0, 0.6, 0.3], [0.8, 0.4, 0.9]]
    const c = colors[i % 4]
    push({ x: 40 + i * 36, y: 400 - h, w: 28, h, r: c[0], g: c[1], b: c[2], a: 0.85, radii: 3, type: 'rounded', zIndex: 3, visible: true })
  }

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 40 + col * 180
      const y = 100 + row * 120
      push({ x, y, w: 160, h: 100, r: 0.10, g: 0.10, b: 0.14, a: 1, radii: 6, type: 'rounded', zIndex: 2, visible: true })
      for (let k = 0; k < 8; k++) {
        const sh = 10 + ((k * 3 + row + col) % 6) * 6
        push({ x: x + 10 + k * 18, y: y + 72 - sh, w: 12, h: sh, r: 0.3, g: 0.7, b: 0.5, a: 0.7, radii: 2, type: 'rounded', zIndex: 3, visible: true })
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

export function generateDataGridScene(cols: number, rows: number): Scene {
  const nodes: NodeInstance[] = []
  const cellW = 80
  const cellH = 22

  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    let r: number, g: number, b: number
    if (row === 0) { r = 0.15; g = 0.15; b = 0.20 }
    else if (row % 2 === 0) { r = 0.08; g = 0.08; b = 0.10 }
    else { r = 0.10; g = 0.10; b = 0.12 }

    nodes.push({
      x: col * cellW,
      y: row * cellH,
      w: cellW - 1,
      h: cellH - 1,
      r, g, b, a: 1,
      radii: 0,
      type: 'quad',
      zIndex: 0,
      visible: true,
      animProgress: 0,
      animDelay: row < 10 ? row * 30 + col * 3 : 9999,
    })
  }

  return {
    name: 'Data Grid',
    description: `${(cols * rows).toLocaleString()} cells — virtualized rendering`,
    nodes,
    camera: { panX: 0, panY: 0, zoom: 0.85 },
  }
}

export function generateAppScene(): Scene {
  const nodes: NodeInstance[] = []
  let delay = 0

  const push = (n: Omit<NodeInstance, 'animProgress' | 'animDelay'> & { animDelay?: number }) => {
    nodes.push({ ...n, animProgress: 0, animDelay: n.animDelay ?? delay++ })
  }

  push({ x: 200, y: 30, w: 400, h: 580, r: 0.12, g: 0.12, b: 0.15, a: 1, radii: 20, type: 'rounded', zIndex: 0, visible: true })
  push({ x: 215, y: 45, w: 370, h: 24, r: 0.08, g: 0.08, b: 0.10, a: 0.8, radii: 12, type: 'rounded', zIndex: 1, visible: true })
  push({ x: 220, y: 85, w: 360, h: 140, r: 0.36, g: 0.42, b: 0.95, a: 1, radii: 10, type: 'rounded', zIndex: 2, visible: true })
  push({ x: 220, y: 245, w: 360, h: 30, r: 0.14, g: 0.14, b: 0.18, a: 0.6, radii: 4, type: 'rounded', zIndex: 2, visible: true })

  for (let i = 0; i < 5; i++) {
    const y = 290 + i * 55
    push({ x: 230, y: y + 5, w: 36, h: 36, r: 0.4, g: 0.6, b: 0.9, a: 0.8, radii: 18, type: 'rounded', zIndex: 3, visible: true })
    push({ x: 276, y: y + 8, w: 180, h: 10, r: 0.16, g: 0.16, b: 0.20, a: 0.9, radii: 3, type: 'rounded', zIndex: 3, visible: true })
    push({ x: 276, y: y + 24, w: 120, h: 8, r: 0.12, g: 0.12, b: 0.16, a: 0.6, radii: 3, type: 'rounded', zIndex: 3, visible: true })
    push({ x: 520, y: y + 10, w: 50, h: 24, r: 0.3, g: 0.6, b: 0.9, a: 0.7, radii: 6, type: 'rounded', zIndex: 3, visible: true })
  }

  push({ x: 215, y: 570, w: 370, h: 32, r: 0.10, g: 0.10, b: 0.13, a: 0.9, radii: 8, type: 'rounded', zIndex: 4, visible: true })

  return {
    name: 'Generated App',
    description: 'AI-generated mobile UI — 68 bytes per node',
    nodes,
    camera: { panX: 0, panY: 0, zoom: 1.0 },
  }
}
