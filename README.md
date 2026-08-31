# TypeGPU Studio — Universal Creation Engine

> **A proof-of-concept demo showing how natural language prompts can compile into GPU-native rendering — no DOM, no heavy frameworks, just intent → pixels.**

---

## What Is This?

TypeGPU Studio is a Nuxt 4 SPA that simulates a **prompt-to-render pipeline**. You type a natural language description ("Create a dashboard with 4 stat cards"), and the system simulates compiling that intent through a GPU rendering pipeline — showing real-time stats like FPS, node count, draw calls, and buffer usage.

It's a **visual proof-of-concept** for the idea that creation tools (v0, Lovable, etc.) could be powered by a universal GPU rendering engine instead of the DOM. The actual rendering here uses Canvas2D to simulate what a real WebGPU instanced pipeline would produce.

---

## The Demo

### Scenes
The studio includes 5 pre-built scenes that demonstrate different rendering workloads:

| Scene | Nodes | Description |
|-------|-------|-------------|
| **Stress Test** | 30,000 | Grid of instanced colored nodes — single draw call |
| **Scatter** | 8,000 | Data points with SDF-like rounded rendering |
| **Dashboard** | ~120 | Analytics UI — panels, bar charts, sparklines |
| **Data Grid** | 18,000 | Spreadsheet cells — virtualized rendering |
| **Generated App** | ~80 | AI-generated mobile UI mockup |

### Features
- **Prompt Console** — Type or click example prompts to "compile" scenes
- **Real-time Stats HUD** — FPS, frame time, node count, visible nodes, draw calls, buffer usage, zoom
- **Pipeline Visualization** — Animated Intent → IR → AST → GPU Buffer → Pixels flow
- **Interactive Canvas** — Drag to pan, scroll to zoom, double-click to reset
- **Scene Switcher** — Tab between different rendering workloads
- **Animated Hero Landing** — Particle network background with staggered reveal

---

## Tech Stack

- **Nuxt 4** — Vue 3 meta-framework (SPA mode, SSR disabled)
- **Vue 3 Composition API** — `<script setup lang="ts">` throughout
- **TypeScript** — Fully typed composables and components
- **Canvas2D** — Simulates WebGPU instanced rendering (proof-of-concept)
- **CSS Custom Properties** — Design tokens for spacing, radius, colors, typography
- **Inter + JetBrains Mono** — Font pair for UI and code

---

## How It Was Built

### The Concept

The core idea: **what if creation tools didn't render to the DOM?** What if instead, a prompt was compiled into a typed AST, serialized to a GPU instance buffer, and rendered in a single instanced draw pass?

This demo simulates that pipeline visually. The `useRenderer` composable generates scene graphs (arrays of `NodeInstance` with position, size, color, z-index, animation state), then renders them on a canvas with camera transforms, smooth animations, and real-time performance stats.

### The Prompt Journey

This project was created through an iterative prompt-based design process. Here's how it evolved:

#### Prompt 1: The Seed
> *"I want to build a demo that shows how a prompt can compile into GPU rendering. Something like v0 or Lovable but the output is a canvas, not DOM. Make it a Nuxt app."*

**Result:** The initial architecture — a Nuxt 4 SPA with a canvas renderer, a prompt console, and a hero landing page.

#### Prompt 2: The Design Language
> *"Make it dark, industrial, minimalist. Think Face Law — clean, precise, no fluff. Use a design token system with CSS custom properties. Inter for UI, JetBrains Mono for code/stats."*

**Result:** The full design system in `main.css` — CSS custom properties for spacing (`--s-1` through `--s-8`), radius (`--r-1` through `--r-pill`), colors, typography, transitions. The dark industrial aesthetic with accent blue (`#5C7CFF`).

#### Prompt 3: The Rendering Engine
> *"I need a composable that generates different scene types — a grid stress test, a scatter plot, a dashboard, a data grid. Each node should animate in with a staggered delay. Show real FPS and stats."*

**Result:** `useRenderer.ts` — the core engine with 5 scene generators, smooth camera interpolation, staggered node animations with `easeOutCubic`, and live performance stats.

#### Prompt 4: The Pipeline Visualization
> *"Add a panel that shows the compilation pipeline — Intent → Compile → Serialize → Upload → Draw. Animate through the stages. Show buffer info and architecture notes."*

**Result:** `PipelinePanel.vue` — animated stage indicator, buffer size calculations, and an architecture note explaining the NDJSON pipe → GPU buffer → single draw pass flow.

#### Prompt 5: The Prompt Console
> *"The left panel should be a prompt console. User types something, it simulates the compilation steps with animated messages — parsing intent, building AST, serializing, uploading buffer. Include clickable example prompts."*

**Result:** `PromptConsole.vue` — chat-like message history, simulated compilation steps with delays, example prompt buttons, Enter-to-send, generating indicator.

#### Prompt 6: Polish & Hero
> *"The hero section needs to be impressive. Particle network background, gradient orbs, staggered text reveal, stats strip showing 4.3MB binary, 300+ FPS, 100K nodes, 1 draw call."*

**Result:** `HeroSection.vue` — canvas particle system with connection lines, floating gradient orbs, staggered reveal animations, stats strip, dual CTA buttons.

#### Prompt 7: Interaction
> *"Make the canvas interactive — drag to pan, scroll to zoom, double-click to reset. Add zoom controls in the corner. Show interaction hints."*

**Result:** `GpuCanvas.vue` — full mouse interaction, zoom controls, camera reset, interaction hint overlay.

### Key Design Decisions

1. **Canvas2D over WebGPU** — The real TypeGPU engine uses WebGPU, but this demo uses Canvas2D to prove the visual concept without requiring WebGPU support. The node buffer structure (64 bytes per node) mirrors what a real instanced pipeline would use.

2. **Simulated compilation** — The prompt console doesn't actually compile anything. It simulates the pipeline stages with timed messages. This is intentional — it's a UX demo, not a working compiler.

3. **Single draw call philosophy** — The stats always show "1 draw call" to reinforce the core message: all nodes rendered in one instanced pass.

4. **Animation as proof** — Staggered node animations with `easeOutCubic` demonstrate that even complex scenes can animate smoothly at 60+ FPS.

5. **No external UI library** — Everything is hand-crafted Vue components with CSS custom properties. No Tailwind, no component library. This keeps the bundle tiny and demonstrates the "sub-10MB binary" claim.

---

## Project Structure

```
typegpu-nuxt/
├── app/
│   ├── app.vue                    # Entry point — orchestrates hero + studio
│   ├── assets/
│   │   └── main.css               # Design system (tokens, animations, utilities)
│   ├── components/
│   │   ├── GpuCanvas.vue          # Canvas surface + interaction
│   │   ├── HeroSection.vue        # Landing page with particles
│   │   ├── PipelinePanel.vue      # Compilation pipeline visualization
│   │   ├── PromptConsole.vue      # Left panel — prompt input + history
│   │   ├── SceneSelector.vue      # Tab-based scene switcher
│   │   └── StatsOverlay.vue       # Real-time performance HUD
│   └── composables/
│       └── useRenderer.ts         # Core rendering engine + scene generators
├── nuxt.config.ts                 # Nuxt config (SPA mode, no SSR)
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.json
└── README.md
```

---

## Running Locally

```bash
# Install dependencies
pnpm install

# Start dev server on http://localhost:3000
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

---

## The Bigger Vision

This demo is a **taste** of what a universal creation engine could look like:

- **Prompt → IR → AST → GPU Buffer → Pixels** — a deterministic compilation pipeline
- **64 bytes per node** — compact, cache-friendly instance data
- **Single instanced draw call** — regardless of scene complexity
- **Sub-10MB binaries** — no DOM, no framework runtime in production
- **120+ FPS** — GPU-native rendering with no layout thrash

The real TypeGPU engine (by Valoric) uses WebGPU with SDF fragment dispatch. This demo simulates the visual output using Canvas2D to make the concept accessible without WebGPU support.

---

## License

MIT — do whatever you want with this.

---

*Built with iterative prompt engineering. Each feature was designed, refined, and polished through targeted prompts — proving that the prompt-to-creation pipeline works even for building the demo itself.* 🔁
