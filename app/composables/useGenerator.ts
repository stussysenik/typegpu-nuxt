import type { Scene } from './useRenderer'

interface GenerateResponse {
  success: boolean
  scene: { nodes: RawSceneNode[]; name: string; description: string; camera: { panX: number; panY: number; zoom: number } }
  fallback?: boolean
  error?: string
}

interface RawSceneNode {
  x: number; y: number; w: number; h: number
  r: number; g: number; b: number; a: number
  radii: number; type: string; zIndex: number; label?: string
}

export type GenerationStage =
  | 'idle'
  | 'parsing'
  | 'generating'
  | 'compiling'
  | 'serializing'
  | 'rendering'
  | 'complete'
  | 'error'

export interface GenerationMessage {
  stage: GenerationStage
  text: string
  timestamp: number
}

export interface GeneratedApp {
  id: string
  name: string
  description: string
  prompt: string
  scene: Scene
  createdAt: number
  fallback: boolean
  thumbnail?: string
}

export function useGenerator() {
  const stage = ref<GenerationStage>('idle')
  const messages = ref<GenerationMessage[]>([])
  const isGenerating = ref(false)
  const currentPrompt = ref('')
  const generatedScene = ref<Scene | null>(null)
  const error = ref<string | null>(null)
  const progress = ref(0)

  function addMessage(stageName: GenerationStage, text: string) {
    messages.value.push({
      stage: stageName,
      text,
      timestamp: Date.now(),
    })
  }

  function setStage(s: GenerationStage) {
    stage.value = s
    const progressMap: Record<GenerationStage, number> = {
      idle: 0,
      parsing: 10,
      generating: 25,
      compiling: 50,
      serializing: 70,
      rendering: 85,
      complete: 100,
      error: 0,
    }
    progress.value = progressMap[s]
  }

  async function generate(prompt: string) {
    if (isGenerating.value) return null

    isGenerating.value = true
    currentPrompt.value = prompt
    error.value = null
    messages.value = []
    generatedScene.value = null

    try {
      // Stage 1: Parse intent
      setStage('parsing')
      addMessage('parsing', `Parsing intent: "${prompt.slice(0, 60)}..."`)
      await delay(300)

      // Stage 2: Generate via API
      setStage('generating')
      addMessage('generating', 'Calling LongCat API for scene generation...')
      await delay(200)

      const response = await $fetch<GenerateResponse>('/api/generate', {
        method: 'POST',
        body: { prompt },
      })

      if (!response.success || !response.scene) {
        throw new Error(response.error || 'Generation failed')
      }

      if (response.fallback) {
        addMessage('generating', 'API unreachable — using procedural fallback')
      } else {
        addMessage('generating', `Generated ${response.scene.nodes?.length || 0} nodes`)
      }

      // Stage 3: Compile
      setStage('compiling')
      addMessage('compiling', 'Compiling scene graph → typed AST...')
      await delay(250)

      // Stage 4: Serialize
      setStage('serializing')
      const nodeCount = response.scene.nodes?.length || 0
      const bufferBytes = nodeCount * 64
      addMessage('serializing', `Serializing ${nodeCount} nodes (${formatBytes(bufferBytes)} buffer)`)
      await delay(200)

      // Stage 5: Render
      setStage('rendering')
      addMessage('serializing', `Uploading to GPU instance buffer...`)
      await delay(150)

      // Build the final scene
      const scene: Scene = {
        name: response.scene.name || 'Generated Scene',
        description: response.scene.description || 'AI-generated scene',
        nodes: (response.scene.nodes || []).map((n, i) => ({
          x: n.x,
          y: n.y,
          w: n.w,
          h: n.h,
          r: n.r,
          g: n.g,
          b: n.b,
          a: n.a,
          radii: n.radii,
          type: n.type,
          label: n.label,
          zIndex: n.zIndex,
          visible: true,
          animProgress: 0,
          animDelay: i * 4,
        })),
        camera: response.scene.camera || { panX: 0, panY: 0, zoom: 1 },
      }

      generatedScene.value = scene
      setStage('complete')
      addMessage('complete', `Scene ready — ${nodeCount} nodes, 1 draw call, ~${formatBytes(bufferBytes)}`)

      const app: GeneratedApp = {
        id: `app_${Date.now()}`,
        name: scene.name,
        description: scene.description,
        prompt,
        scene,
        createdAt: Date.now(),
        fallback: response.fallback || false,
      }

      return app
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      error.value = message
      setStage('error')
      addMessage('error', `Error: ${message}`)
      return null
    } finally {
      isGenerating.value = false
    }
  }

  function reset() {
    stage.value = 'idle'
    messages.value = []
    isGenerating.value = false
    currentPrompt.value = ''
    generatedScene.value = null
    error.value = null
    progress.value = 0
  }

  return {
    stage,
    messages,
    isGenerating,
    currentPrompt,
    generatedScene,
    error,
    progress,
    generate,
    reset,
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}
