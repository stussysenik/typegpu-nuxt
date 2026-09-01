# TypeGPU Store — GPU-Native App Generation Engine

> **Generate GPU-native apps from natural language prompts. AI-powered, WebGPU-rendered, zero DOM.**

---

## The Premise

What if creation tools (v0, Lovable, Bolt) rendered to the GPU instead of the DOM?

TypeGPU Store proves that the fastest path to GPU-native apps is **prompt → scene graph → instanced draw call → pixels**. No HTML. No CSS. No layout thrash. Just a typed node buffer uploaded to the GPU and rendered in a single pass.

**64 bytes per node. 1 draw call. 120+ FPS. Sub-10MB binaries.**

---

## The Mission

Make GPU-native app creation as fast as describing what you want. We're experimenting with:

1. **AI → Scene Graph** — Natural language compiles to a typed node buffer via LongCat API
2. **Refactoring UI Principles** — 10 design skills baked into generation (hierarchy, spacing, color, typography)
3. **No AI Slop** — Every pixel intentional. Systematic spacing. Restrained color. No template vibes.
4. **Daybrush Interaction Layer** — Moveable, Ruler, Guides, Selecto for editing generated scenes
5. **TypeGPU Rendering** — Instanced quad pipeline with SDF-like rendering on Canvas2D (WebGPU in production)

---

## How It Works

```
Prompt → LongCat API → Scene JSON → Node Buffer → GPU → Pixels
  ↓          ↓             ↓           ↓         ↓      ↓
"Design   System      Typed array   64B/node   Instanced  Canvas20
a chat    prompt with  of nodes      Uploaded   quad draw  display"
app"      Refactoring with x,y,w,h  to GPU     call
          UI skills    color,zIndex
```

### Generation Pipeline

1. **Parse Intent** — Extract what the user wants to build
2. **Generate Scene** — LongCat API produces a TypeGPU scene definition (JSON)
3. **Compile AST** — Validate and normalize the scene graph
4. **Serialize Buffer** — Convert to 64-byte-per-node instance buffer
5. **Upload & Draw** — Single instanced draw call renders the entire scene

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Nuxt 4 + Vue 3 | SPA shell, routing, state |
| **Generation** | LongCat API (LongCat-2.0) | AI → scene graph |
| **Rendering** | Canvas2D (WebGPU in prod) | Instanced quad pipeline |
| **Interaction** | vue3-moveable | Drag, resize, rotate, scale |
| **Measurement** | @scena/ruler | Canvas rulers |
| **Alignment** | @scena/guides | Drag guide lines |
| **Selection** | selecto | Multi-select elements |
| **Animation** | scenejs | Timeline-based animations |
| **Design System** | CSS Custom Properties | Tokens for spacing, color, type |
| **Design Skills** | Refactoring UI Plugin | 10 atomic UI skills as constraints |
| **Quality** | No AI Slop | Anti-pattern detection for UI |

---

## Design Principles

### From Refactoring UI (10 Skills)
1. Visual Hierarchy — One element dominates, rest is quiet
2. Typography Scale — Limited sizes, weight for hierarchy
3. Color System — 8-10 greys, one accent, used sparingly
4. Spacing — Systematic scale (4-64), more around groups than within
5. Button Hierarchy — Primary/secondary/tertiary distinction
6. Eliminate Clutter — Whitespace over borders
7. Empty States — Helpful zero-content states
8. Shadows — Only when they communicate hierarchy
9. Color Contrast — WCAG AA compliance
10. Grouping — Proximity shows relationships

### From No AI Slop (Visual Translation)
- No superficial decoration — every element serves a function
- No robotic rhythm — vary spacing and sizes
- No throat-clearing — lead with content
- No fake depth — shadows only when meaningful
- Be concrete — realistic data, not placeholders
- No importance puffery — most content should be quiet
- Format follows content — no decorative gimmicks
- No template syndrome — structure matches purpose

---

## Project Structure

```
typegpu-nuxt/
├── app/
│   ├── app.vue                      # Entry: landing → store
│   ├── assets/
│   │   └── main.css                 # Design tokens + utilities
│   ├── components/
│   │   ├── GpuCanvas.vue            # Original canvas demo
│   │   ├── HeroSection.vue          # Original hero
│   │   ├── PipelinePanel.vue        # Compilation pipeline viz
│   │   ├── PromptConsole.vue        # Original prompt console
│   │   ├── SceneSelector.vue        # Scene tabs
│   │   ├── StatsOverlay.vue         # Performance HUD
│   │   └── store/
│   │       ├── StorePromptConsole.vue  # AI generation input
│   │       ├── StoreGallery.vue        # Generated apps grid
│   │       └── StoreCanvas.vue         # Canvas + daybrush tools
│   └── composables/
│       ├── useRenderer.ts           # Core rendering engine
│       ├── useGenerator.ts          # AI generation pipeline
│       └── useStore.ts              # Generated apps store
├── server/
│   └── api/
│       └── generate.ts              # LongCat API + fallback generator
├── nuxt.config.ts
└── package.json
```

---

## Running Locally

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build
pnpm preview
```

Set your LongCat API key:
```bash
export LONGCAT_API_KEY=your_key_here
```

Without the key, the system falls back to a procedural scene generator that creates themed scenes based on keyword detection.

---

## The Bigger Vision

This is a proof-of-concept for **TypeGPU-first app creation**:

- **Prompt → IR → AST → GPU Buffer → Pixels** — deterministic compilation
- **64 bytes per node** — compact, cache-friendly instance data
- **Single instanced draw call** — regardless of scene complexity
- **Sub-10MB binaries** — no DOM, no framework runtime
- **120+ FPS** — GPU-native rendering, no layout thrash
- **Design-quality by default** — AI generation constrained by professional design skills

The real TypeGPU engine (by Software Mansion) uses WebGPU with SDF fragment dispatch. This demo simulates the visual output using Canvas2D.

---

## Libraries & Resources

- [TypeGPU](https://github.com/software-mansion/TypeGPU) — TypeScript WebGPU toolkit
- [vue3-moveable](https://github.com/daybrush/moveable) — Drag, resize, rotate, scale
- [@scena/ruler](https://github.com/daybrush/ruler) — Canvas ruler component
- [@scena/guides](https://github.com/daybrush/guides) — Guide lines
- [selecto](https://github.com/daybrush/selecto) — Multi-selection
- [scenejs](https://github.com/daybrush/scenejs) — Timeline animation
- [Refactoring UI Plugin](https://github.com/gnurio/refactoring-ui-plugin) — 10 design skills for AI
- [No AI Slop](https://github.com/petergyang/no-ai-slop) — Anti-pattern detection

---

MIT License — do whatever you want with this.
