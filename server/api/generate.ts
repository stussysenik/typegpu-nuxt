import { SYSTEM_PROMPT } from '../prompts/systemPrompt'
import { generateFallbackScene } from '../fallbacks/generateFallback'

interface SceneNode {
  x: number; y: number; w: number; h: number
  r: number; g: number; b: number; a: number
  radii: number; type: 'quad' | 'rounded'
  zIndex: number; label?: string
}

interface RawSceneNode {
  x?: number; y?: number; w?: number; h?: number
  r?: number; g?: number; b?: number; a?: number
  radii?: number; type?: string; zIndex?: number; label?: string
}

interface RawScene {
  name?: string; description?: string
  nodes?: RawSceneNode[]
  camera?: { panX?: number; panY?: number; zoom?: number }
}

interface SceneDefinition {
  name: string; description: string
  nodes: SceneNode[]
  camera?: { panX: number; panY: number; zoom: number }
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

function normalizeScene(raw: RawScene): SceneDefinition {
  return {
    name: raw.name?.slice(0, 60) || 'Generated Scene',
    description: raw.description?.slice(0, 120) || 'AI-generated TypeGPU scene',
    nodes: (raw.nodes || []).map((n) => ({
      x: Number(n.x) || 0,
      y: Number(n.y) || 0,
      w: Math.max(1, Number(n.w) || 10),
      h: Math.max(1, Number(n.h) || 10),
      r: clamp01(Number(n.r) ?? 0.5),
      g: clamp01(Number(n.g) ?? 0.5),
      b: clamp01(Number(n.b) ?? 0.5),
      a: clamp01(Number(n.a) ?? 1),
      radii: Math.max(0, Number(n.radii) || 0),
      type: n.type === 'quad' ? 'quad' : 'rounded',
      zIndex: Number(n.zIndex) || 0,
      label: n.label?.slice(0, 60),
    })),
    camera: {
      panX: Number(raw.camera?.panX) || 0,
      panY: Number(raw.camera?.panY) || 0,
      zoom: Math.max(0.1, Math.min(5, Number(raw.camera?.zoom) || 1)),
    },
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const prompt = body?.prompt?.trim()

  if (!prompt) {
    throw createError({ statusCode: 400, statusMessage: 'Missing prompt' })
  }

  const apiKey = process.env.LONGCAT_API_KEY
  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'LONGCAT_API_KEY not configured' })
  }

  const endpoints = [
    'https://api.longcat.ai/v1/chat/completions',
    'https://api.longcat.chat/v1/chat/completions',
  ]

  let lastError: Error | null = null

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'LongCat-2.0',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 8000,
        }),
      })

      if (!response.ok) {
        lastError = new Error(`API ${response.status}: ${(await response.text()).slice(0, 200)}`)
        continue
      }

      const data = await response.json()
      const content = data?.choices?.[0]?.message?.content
      if (!content) {
        lastError = new Error('No content in API response')
        continue
      }

      const cleaned = content
        .replace(/^```(?:json)?\s*/m, '')
        .replace(/\s*```$/m, '')
        .trim()

      let scene: SceneDefinition
      try {
        scene = JSON.parse(cleaned)
      } catch {
        const jsonMatch = cleaned.match(/\{[\s\S]*"nodes"[\s\S]*\}/)
        if (jsonMatch) {
          scene = JSON.parse(jsonMatch[0])
        } else {
          throw new Error('Could not parse JSON from response: ' + cleaned.slice(0, 300))
        }
      }

      return { success: true, scene: normalizeScene(scene), raw: content.slice(0, 200) }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
    }
  }

  return {
    success: true,
    scene: generateFallbackScene(prompt),
    fallback: true,
    error: lastError?.message?.slice(0, 200),
  }
})
