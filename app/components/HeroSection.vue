<!-- HeroSection — The landing experience -->
<!-- Animated, impressive, shows the TypeGPU value proposition -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{
  launch: []
  enter: []
}>()

const loaded = ref(false)
const showSubtitle = ref(false)
const showCTA = ref(false)
const particles = ref<Array<{ x: number; y: number; vx: number; vy: number; size: number; hue: number; life: number }>>([])
let animFrame: number | null = null
let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null

onMounted(() => {
  setTimeout(() => { loaded.value = true }, 100)
  setTimeout(() => { showSubtitle.value = true }, 400)
  setTimeout(() => { showCTA.value = true }, 800)

  // Init particle canvas
  canvas = document.getElementById('hero-particles') as HTMLCanvasElement
  if (canvas) {
    ctx = canvas.getContext('2d')!
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    initParticles()
    startParticleLoop()
  }
})

onUnmounted(() => {
  if (animFrame) cancelAnimationFrame(animFrame)
  window.removeEventListener('resize', resizeCanvas)
})

function resizeCanvas() {
  if (!canvas) return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

function initParticles() {
  const count = 60
  for (let i = 0; i < count; i++) {
    particles.value.push({
      x: Math.random() * (canvas?.width || 1200),
      y: Math.random() * (canvas?.height || 800),
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: 1 + Math.random() * 2,
      hue: 220 + Math.random() * 40,
      life: Math.random(),
    })
  }
}

function startParticleLoop() {
  function loop() {
    if (!ctx || !canvas) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (const p of particles.value) {
      p.x += p.vx
      p.y += p.vy
      p.life += 0.002

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1

      const alpha = 0.3 + Math.sin(p.life * Math.PI * 2) * 0.2
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${alpha})`
      ctx.fill()

      // Draw connections
      for (const p2 of particles.value) {
        const dx = p.x - p2.x
        const dy = p.y - p2.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 120 && dist > 0) {
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p2.x, p2.y)
          ctx.strokeStyle = `hsla(${p.hue}, 60%, 60%, ${0.06 * (1 - dist / 120)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    }

    animFrame = requestAnimationFrame(loop)
  }
  animFrame = requestAnimationFrame(loop)
}
</script>

<template>
  <div class="hero">
    <!-- Particle background -->
    <canvas id="hero-particles" class="hero-particles" />

    <!-- Gradient orbs -->
    <div class="hero-orb orb-1" />
    <div class="hero-orb orb-2" />

    <!-- Content -->
    <div class="hero-content" :class="{ loaded }">
      <div class="hero-badge">
        <span class="badge-dot" />
        Universal Creation Engine
      </div>

      <h1 class="hero-title">
        <span class="title-line">Create anything.</span>
        <span class="title-line gradient-text">Render everywhere.</span>
      </h1>

      <p class="hero-subtitle" :class="{ visible: showSubtitle }">
        TypeGPU compiles your intent into GPU-native rendering.
        Sub-10MB binaries. 120 FPS. Zero DOM.
        The universal engine behind v0, Lovable, and every creation tool —
        <em>open-sourced</em>.
      </p>

      <div class="hero-cta" :class="{ visible: showCTA }">
        <button class="cta-primary" @click="emit('launch')">
          <span class="cta-icon">▶</span>
          Launch Studio
        </button>
        <button class="cta-secondary" @click="emit('enter')">
          Skip to Demo →
        </button>
      </div>

      <!-- Stats strip -->
      <div class="hero-stats" :class="{ visible: showCTA }">
        <div class="hero-stat">
          <span class="stat-num gradient-text">4.4MB</span>
          <span class="stat-label">Binary Size</span>
        </div>
        <div class="hero-stat">
          <span class="stat-num gradient-text">300+</span>
          <span class="stat-label">FPS</span>
        </div>
        <div class="hero-stat">
          <span class="stat-num gradient-text">100K</span>
          <span class="stat-label">Nodes</span>
        </div>
        <div class="hero-stat">
          <span class="stat-num gradient-text">1</span>
          <span class="stat-label">Draw Call</span>
        </div>
      </div>
    </div>

    <!-- Scroll indicator -->
    <div class="scroll-hint" :class="{ visible: showCTA }">
      <div class="scroll-arrow" />
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--s-8) var(--s-6);
  overflow: hidden;
}

.hero-particles {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
  pointer-events: none;
}

.orb-1 {
  width: 500px;
  height: 500px;
  background: var(--accent);
  top: -10%;
  right: -5%;
  animation: float 8s ease-in-out infinite;
}

.orb-2 {
  width: 400px;
  height: 400px;
  background: var(--purple);
  bottom: -10%;
  left: -5%;
  animation: float 10s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(30px, -20px); }
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 720px;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-content.loaded {
  opacity: 1;
  transform: translateY(0);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-1) var(--s-3);
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--r-pill);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: var(--s-6);
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: pulse 2s ease-in-out infinite;
}

.hero-title {
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin-bottom: var(--s-5);
}

.title-line {
  display: block;
}

.hero-subtitle {
  font-size: 1.05rem;
  color: var(--text-dim);
  max-width: 540px;
  margin: 0 auto var(--s-7);
  line-height: 1.7;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.5s ease 0.2s;
}

.hero-subtitle.visible {
  opacity: 1;
  transform: translateY(0);
}

.hero-subtitle em {
  color: var(--accent-hover);
  font-style: normal;
  font-weight: 500;
}

.hero-cta {
  display: flex;
  gap: var(--s-3);
  justify-content: center;
  flex-wrap: wrap;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.5s ease 0.3s;
}

.hero-cta.visible {
  opacity: 1;
  transform: translateY(0);
}

.cta-primary {
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-3) var(--s-6);
  background: var(--accent);
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
  border-radius: var(--r-3);
  transition: all var(--t-fast);
  box-shadow: 0 4px 20px rgba(92, 124, 255, 0.3);
}

.cta-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(92, 124, 255, 0.4);
}

.cta-primary:active {
  transform: translateY(0);
}

.cta-icon {
  font-size: 0.7rem;
}

.cta-secondary {
  display: inline-flex;
  align-items: center;
  padding: var(--s-3) var(--s-5);
  background: var(--surface-2);
  color: var(--text);
  font-size: 0.9rem;
  font-weight: 500;
  border: 1px solid var(--border);
  border-radius: var(--r-3);
  transition: all var(--t-fast);
}

.cta-secondary:hover {
  background: var(--border);
  border-color: var(--border-strong);
}

/* Stats strip */
.hero-stats {
  display: flex;
  gap: var(--s-7);
  justify-content: center;
  margin-top: var(--s-8);
  padding-top: var(--s-6);
  border-top: 1px solid var(--border);
  opacity: 0;
  transition: opacity 0.6s ease 0.6s;
}

.hero-stats.visible {
  opacity: 1;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-1);
}

.stat-num {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: var(--font-mono);
}

.stat-label {
  font-size: 0.7rem;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Scroll hint */
.scroll-hint {
  position: absolute;
  bottom: var(--s-6);
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.4s ease 1s;
}

.scroll-hint.visible {
  opacity: 1;
}

.scroll-arrow {
  width: 20px;
  height: 20px;
  border-right: 2px solid var(--text-faint);
  border-bottom: 2px solid var(--text-faint);
  transform: rotate(45deg);
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: rotate(45deg) translateY(0); }
  50% { transform: rotate(45deg) translateY(6px); }
}

@media (max-width: 640px) {
  .hero-stats {
    gap: var(--s-5);
  }
  .stat-num {
    font-size: 1.2rem;
  }
}
</style>
