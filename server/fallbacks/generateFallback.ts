interface SceneNode {
  x: number
  y: number
  w: number
  h: number
  r: number
  g: number
  b: number
  a: number
  radii: number
  type: 'quad' | 'rounded'
  zIndex: number
  label?: string
}

interface SceneDefinition {
  name: string
  description: string
  nodes: SceneNode[]
  camera?: { panX: number; panY: number; zoom: number }
}

const rgb = (values: number[]): { r: number; g: number; b: number; a: number } => ({
  r: values[0], g: values[1], b: values[2], a: values[3] ?? 1,
})

export function generateFallbackScene(prompt: string): SceneDefinition {
  const lower = prompt.toLowerCase()
  const nodes: SceneNode[] = []

  const isDashboard = lower.includes('dashboard') || lower.includes('analytics')
  const isChat = lower.includes('chat') || lower.includes('message')
  const isSocial = lower.includes('social') || lower.includes('twitter') || lower.includes('feed')
  const isFitness = lower.includes('fitness') || lower.includes('health') || lower.includes('workout')
  const isMusic = lower.includes('music') || lower.includes('player') || lower.includes('spotify')
  const isSettings = lower.includes('settings') || lower.includes('profile')

  const themes: Record<string, { primary: [number, number, number]; accent: [number, number, number] }> = {
    dashboard: { primary: [0.36, 0.42, 0.95], accent: [0.4, 0.8, 0.6] },
    chat: { primary: [0.4, 0.6, 0.9], accent: [0.6, 0.4, 0.9] },
    social: { primary: [0.3, 0.7, 0.9], accent: [0.9, 0.4, 0.5] },
    fitness: { primary: [0.3, 0.8, 0.5], accent: [1.0, 0.6, 0.2] },
    music: { primary: [0.7, 0.3, 0.9], accent: [0.3, 0.8, 0.7] },
    settings: { primary: [0.5, 0.5, 0.6], accent: [0.3, 0.6, 0.9] },
  }

  let theme = themes.dashboard
  if (isChat) theme = themes.chat
  else if (isSocial) theme = themes.social
  else if (isFitness) theme = themes.fitness
  else if (isMusic) theme = themes.music
  else if (isSettings) theme = themes.settings

  const [pr, pg, pb] = theme.primary
  const [ar, ag, ab] = theme.accent

  const bg = [0.05, 0.05, 0.06]
  const surface = [0.08, 0.08, 0.10]
  const surface2 = [0.10, 0.10, 0.13]
  const surface3 = [0.13, 0.13, 0.17]
  const text = [0.90, 0.90, 0.93]
  const textDim = [0.50, 0.50, 0.55]
  const textFaint = [0.30, 0.30, 0.35]

  nodes.push({ x: 0, y: 0, w: 800, h: 600, ...rgb(bg), radii: 0, type: 'quad', zIndex: 0 })

  if (isDashboard || (!isChat && !isSocial && !isMusic)) {
    buildDashboard(nodes, pr, pg, pb, ar, ag, ab, surface, surface2, text, textDim, textFaint)
  } else if (isChat) {
    buildChat(nodes, pr, pg, pb, surface, surface2, surface3, text, textDim, textFaint)
  } else if (isSocial) {
    buildSocial(nodes, pr, pg, pb, ar, ag, ab, surface, surface2, surface3, text, textDim, textFaint)
  } else {
    buildGeneric(nodes, pr, pg, pb, surface, surface2, text, textFaint)
  }

  return {
    name: isDashboard ? 'Analytics Dashboard' : isChat ? 'Chat App' : isSocial ? 'Social Feed' : isMusic ? 'Music Player' : isFitness ? 'Fitness Tracker' : 'Generated App',
    description: `Procedurally generated from: "${prompt.slice(0, 40)}"`,
    nodes,
    camera: { panX: 0, panY: 0, zoom: 0.95 },
  }
}

function buildDashboard(
  nodes: SceneNode[], pr: number, pg: number, pb: number, ar: number, ag: number, ab: number,
  surface: number[], surface2: number[], text: number[], textDim: number[], textFaint: number[],
) {
  nodes.push({ x: 0, y: 0, w: 800, h: 48, ...rgb(surface), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 16, y: 14, w: 80, h: 20, ...rgb([pr, pg, pb]), radii: 4, type: 'rounded', zIndex: 2, label: 'Logo' })

  const navItems = ['Overview', 'Analytics', 'Reports', 'Settings']
  navItems.forEach((item, i) => {
    nodes.push({ x: 120 + i * 90, y: 16, w: 70, h: 16, ...rgb(i === 0 ? [pr, pg, pb] : textFaint), radii: 3, type: 'rounded', zIndex: 2, label: item })
  })

  const statValues = ['$24.5K', '1,847', '3.2%', '98.5%']
  const statLabels = ['Revenue', 'Users', 'Growth', 'Uptime']
  for (let i = 0; i < 4; i++) {
    const x = 16 + i * 194
    nodes.push({ x, y: 64, w: 182, h: 80, ...rgb(surface2), radii: 8, type: 'rounded', zIndex: 1 })
    nodes.push({ x: x + 12, y: 76, w: 60, h: 10, ...rgb(textFaint), radii: 2, type: 'rounded', zIndex: 2, label: statLabels[i] })
    nodes.push({ x: x + 12, y: 92, w: 100, h: 24, ...rgb(text), radii: 0, type: 'rounded', zIndex: 2, label: statValues[i] })
    for (let k = 0; k < 8; k++) {
      const sh = 4 + ((k * 3 + i) % 5) * 3
      nodes.push({ x: x + 12 + k * 14, y: 128 - sh, w: 10, h: sh, ...rgb(i === 2 ? [ar, ag, ab] : [pr, pg, pb]), radii: 2, type: 'rounded', zIndex: 3 })
    }
  }

  nodes.push({ x: 16, y: 160, w: 480, h: 280, ...rgb(surface2), radii: 8, type: 'rounded', zIndex: 1 })
  nodes.push({ x: 28, y: 172, w: 120, h: 14, ...rgb(textDim), radii: 3, type: 'rounded', zIndex: 2, label: 'Monthly Revenue' })

  const barValues = [45, 62, 38, 75, 52, 88, 65, 72, 48, 91, 58, 76]
  barValues.forEach((val, i) => {
    const h = (val / 100) * 200
    nodes.push({ x: 28 + i * 36, y: 412 - h, w: 28, h, ...rgb(i === 9 ? [ar, ag, ab] : [pr, pg, pb]), radii: 3, type: 'rounded', zIndex: 2 })
  })

  nodes.push({ x: 512, y: 160, w: 272, h: 280, ...rgb(surface2), radii: 8, type: 'rounded', zIndex: 1 })
  nodes.push({ x: 524, y: 172, w: 80, h: 12, ...rgb(textDim), radii: 3, type: 'rounded', zIndex: 2, label: 'Activity' })

  for (let i = 0; i < 5; i++) {
    const y = 196 + i * 48
    nodes.push({ x: 524, y: y, w: 32, h: 32, ...rgb(i % 2 === 0 ? [ar, ag, ab] : [pr, pg, pb]), radii: 16, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 564, y: y + 4, w: 140, h: 10, ...rgb(text), radii: 2, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 564, y: y + 18, w: 90, h: 8, ...rgb(textFaint), radii: 2, type: 'rounded', zIndex: 3 })
  }

  nodes.push({ x: 16, y: 456, w: 768, h: 128, ...rgb(surface2), radii: 8, type: 'rounded', zIndex: 1 })
  nodes.push({ x: 28, y: 468, w: 100, h: 12, ...rgb(textDim), radii: 3, type: 'rounded', zIndex: 2, label: 'Recent Transactions' })
  for (let row = 0; row < 3; row++) {
    const y = 492 + row * 24
    nodes.push({ x: 28, y, w: 160, h: 10, ...rgb(text), radii: 2, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 220, y, w: 80, h: 10, ...rgb(textDim), radii: 2, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 600, y, w: 80, h: 10, ...rgb(row === 1 ? [ar, ag, ab] : text), radii: 2, type: 'rounded', zIndex: 3 })
  }
}

function buildChat(
  nodes: SceneNode[], pr: number, pg: number, pb: number,
  surface: number[], surface2: number[], surface3: number[],
  text: number[], textDim: number[], textFaint: number[],
) {
  nodes.push({ x: 0, y: 0, w: 240, h: 600, ...rgb(surface), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 16, y: 16, w: 120, h: 16, ...rgb(text), radii: 3, type: 'rounded', zIndex: 2, label: 'Messages' })

  for (let i = 0; i < 8; i++) {
    const y = 56 + i * 60
    nodes.push({ x: 16, y, w: 36, h: 36, ...rgb(i === 0 ? [pr, pg, pb] : surface3), radii: 18, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 60, y: y + 4, w: 100, h: 10, ...rgb(i === 0 ? text : textDim), radii: 2, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 60, y: y + 20, w: 140, h: 8, ...rgb(textFaint), radii: 2, type: 'rounded', zIndex: 3 })
  }

  nodes.push({ x: 240, y: 0, w: 560, h: 600, ...rgb([0.05, 0.05, 0.06]), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 240, y: 0, w: 560, h: 48, ...rgb(surface), radii: 0, type: 'quad', zIndex: 2 })

  const messages = [
    { left: true, text: 'Hey! How\'s the project going?' },
    { left: false, text: 'Going great! Just shipped the new dashboard' },
    { left: true, text: 'Nice! Can you share a preview?' },
    { left: false, text: 'Sure, check it out ↗' },
  ]
  messages.forEach((msg, i) => {
    const y = 80 + i * 56
    const w = 180
    const x = msg.left ? 256 : 792 - w
    nodes.push({ x, y, w, h: 36, ...rgb(msg.left ? surface2 : [pr, pg, pb]), radii: 12, type: 'rounded', zIndex: 3 })
  })

  nodes.push({ x: 256, y: 552, w: 512, h: 32, ...rgb(surface2), radii: 16, type: 'rounded', zIndex: 3 })
  nodes.push({ x: 272, y: 562, w: 80, h: 12, ...rgb(textFaint), radii: 3, type: 'rounded', zIndex: 4, label: 'Type a message...' })
}

function buildSocial(
  nodes: SceneNode[], pr: number, pg: number, pb: number, ar: number, ag: number, ab: number,
  surface: number[], surface2: number[], surface3: number[],
  text: number[], textDim: number[], textFaint: number[],
) {
  const bg = [0.05, 0.05, 0.06]
  nodes.push({ x: 0, y: 0, w: 200, h: 600, ...rgb(surface), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 200, y: 0, w: 400, h: 600, ...rgb(bg), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 600, y: 0, w: 200, h: 600, ...rgb(surface), radii: 0, type: 'quad', zIndex: 1 })

  nodes.push({ x: 208, y: 8, w: 384, h: 80, ...rgb(surface2), radii: 12, type: 'rounded', zIndex: 2 })
  nodes.push({ x: 220, y: 20, w: 40, h: 40, ...rgb([pr, pg, pb]), radii: 20, type: 'rounded', zIndex: 3 })
  nodes.push({ x: 268, y: 24, w: 200, h: 12, ...rgb(textFaint), radii: 3, type: 'rounded', zIndex: 3, label: "What's happening?" })

  const posts = [
    { user: 'Alex Chen', handle: '@alexc', text: 'Just shipped a new feature 🚀' },
    { user: 'Sarah Dev', handle: '@sarahdev', text: 'Hot take: GPU-native UI is the future' },
    { user: 'TypeGPU', handle: '@typegpu', text: 'Announcing our public beta!' },
  ]
  posts.forEach((post, i) => {
    const y = 104 + i * 140
    nodes.push({ x: 208, y, w: 384, h: 128, ...rgb(surface2), radii: 12, type: 'rounded', zIndex: 2 })
    nodes.push({ x: 220, y: y + 12, w: 36, h: 36, ...rgb(i === 2 ? [pr, pg, pb] : [ar, ag, ab]), radii: 18, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 264, y: y + 16, w: 90, h: 10, ...rgb(text), radii: 2, type: 'rounded', zIndex: 3, label: post.user })
    nodes.push({ x: 264, y: y + 30, w: 70, h: 8, ...rgb(textFaint), radii: 2, type: 'rounded', zIndex: 3, label: post.handle })
    nodes.push({ x: 220, y: y + 56, w: 340, h: 12, ...rgb(textDim), radii: 3, type: 'rounded', zIndex: 3, label: post.text })
    for (let bi = 0; bi < 4; bi++) {
      nodes.push({ x: 220 + bi * 80, y: y + 96, w: 50, h: 10, ...rgb(textFaint), radii: 3, type: 'rounded', zIndex: 3 })
    }
  })

  nodes.push({ x: 612, y: 8, w: 176, h: 200, ...rgb(surface2), radii: 12, type: 'rounded', zIndex: 2 })
  nodes.push({ x: 624, y: 20, w: 70, h: 12, ...rgb(text), radii: 3, type: 'rounded', zIndex: 3, label: 'Trending' })
  ['#WebGPU', '#TypeGPU', '#DevTools', '#AI'].forEach((tag, i) => {
    nodes.push({ x: 624, y: 44 + i * 36, w: 120, h: 24, ...rgb(surface3), radii: 6, type: 'rounded', zIndex: 3 })
    nodes.push({ x: 632, y: 52 + i * 36, w: 80, h: 10, ...rgb(textDim), radii: 2, type: 'rounded', zIndex: 4, label: tag })
  })
}

function buildGeneric(
  nodes: SceneNode[], pr: number, pg: number, pb: number,
  surface: number[], surface2: number[], text: number[], textFaint: number[],
) {
  nodes.push({ x: 0, y: 0, w: 800, h: 48, ...rgb(surface), radii: 0, type: 'quad', zIndex: 1 })
  nodes.push({ x: 16, y: 14, w: 100, h: 20, ...rgb([pr, pg, pb]), radii: 4, type: 'rounded', zIndex: 2, label: 'App' })

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 16 + col * 261
      const y = 64 + row * 178
      nodes.push({ x, y, w: 249, h: 166, ...rgb(surface2), radii: 8, type: 'rounded', zIndex: 1 })
      nodes.push({ x: x + 12, y: y + 12, w: 100, h: 12, ...rgb(text), radii: 3, type: 'rounded', zIndex: 2 })
      nodes.push({ x: x + 12, y: y + 32, w: 180, h: 8, ...rgb(textFaint), radii: 2, type: 'rounded', zIndex: 2 })
    }
  }
}
