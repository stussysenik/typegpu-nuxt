<!-- PromptConsole — Left panel with prompt input and generation history -->
<script setup lang="ts">
import { ref, nextTick, type PropType } from 'vue'
import type { RenderStats, Scene } from '~/composables/useRenderer'

const props = defineProps({
  scene: {
    type: Object as PropType<Scene | null>,
    default: null,
  },
  stats: {
    type: Object as PropType<RenderStats>,
    required: true,
  },
})

interface Message {
  id: number
  role: 'user' | 'system' | 'assistant'
  text: string
  timestamp: number
}

const prompt = ref('')
const messages = ref<Message[]>([
  { id: 0, role: 'system', text: 'TypeGPU Studio v0.1 — Universal Creation Engine ready.', timestamp: Date.now() - 5000 },
])
const isGenerating = ref(false)
const inputRef = ref<HTMLTextAreaElement | null>(null)

const examplePrompts = [
  'Create a dashboard with 4 stat cards and a bar chart',
  'Generate a scatter plot with 10,000 data points',
  'Build a data grid with 50,000 cells',
  'Make a mobile app UI with list items',
]

let msgId = 1

async function submitPrompt(text?: string) {
  const p = text || prompt.value.trim()
  if (!p || isGenerating.value) return

  messages.value.push({
    id: msgId++,
    role: 'user',
    text: p,
    timestamp: Date.now(),
  })
  prompt.value = ''
  isGenerating.value = true

  await nextTick()
  scrollToBottom()

  // Simulate generation
  await simulateGeneration(p)
}

async function simulateGeneration(prompt: string) {
  // Add "compiling" message
  messages.value.push({
    id: msgId++,
    role: 'assistant',
    text: `Compiling "${prompt}"...`,
    timestamp: Date.now(),
  })
  await nextTick()
  scrollToBottom()

  await delay(600)

  // Update to "generating AST"
  messages.value[messages.value.length - 1].text = `→ Parsing intent to IR...`
  await delay(400)
  messages.value[messages.value.length - 1].text = `→ Building canonical AST (${props.stats.nodeCount.toLocaleString()} nodes)...`
  await delay(500)
  messages.value[messages.value.length - 1].text = `→ Serializing via NDJSON pipe...`
  await delay(300)
  messages.value[messages.value.length - 1].text = `→ Uploading instance buffer (${(props.stats.bufferUsage / 1024).toFixed(0)} KB)...`
  await delay(400)
  messages.value[messages.value.length - 1].text = `✓ Rendered "${prompt}" — ${props.stats.nodeCount.toLocaleString()} nodes at ${props.stats.fps} FPS`

  isGenerating.value = false
  await nextTick()
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    const container = document.querySelector('.console-messages')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    submitPrompt()
  }
}
</script>

<template>
  <div class="prompt-console">
    <!-- Header -->
    <div class="console-header">
      <span class="console-title">PROMPT</span>
      <span class="console-count">{{ messages.length }}</span>
    </div>

    <!-- Messages -->
    <div class="console-messages">
      <TransitionGroup name="list">
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message"
          :class="`msg-${msg.role}`"
        >
          <div class="msg-role">
            {{ msg.role === 'user' ? 'you' : msg.role === 'system' ? 'sys' : 'gpu' }}
          </div>
          <div class="msg-text">{{ msg.text }}</div>
        </div>
      </TransitionGroup>

      <!-- Generating indicator -->
      <div v-if="isGenerating" class="generating-indicator">
        <span class="gen-dot" />
        <span class="gen-dot" />
        <span class="gen-dot" />
      </div>
    </div>

    <!-- Example prompts -->
    <div class="example-prompts">
      <button
        v-for="ex in examplePrompts"
        :key="ex"
        class="example-btn"
        :disabled="isGenerating"
        @click="submitPrompt(ex)"
      >
        {{ ex }}
      </button>
    </div>

    <!-- Input -->
    <div class="console-input">
      <textarea
        ref="inputRef"
        v-model="prompt"
        placeholder="Describe what you want to create..."
        rows="2"
        @keydown="handleKeydown"
      />
      <button
        class="send-btn"
        :disabled="!prompt.trim() || isGenerating"
        @click="submitPrompt()"
      >
        ↵
      </button>
    </div>
  </div>
</template>

<style scoped>
.prompt-console {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s-3) var(--s-4);
  border-bottom: 1px solid var(--border);
}

.console-title {
  font-size: 0.6rem;
  font-weight: 600;
  color: var(--text-faint);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-family: var(--font-mono);
}

.console-count {
  font-size: 0.65rem;
  color: var(--text-faint);
  font-family: var(--font-mono);
  background: var(--surface-2);
  padding: 1px 6px;
  border-radius: var(--r-1);
}

/* Messages */
.console-messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--s-3) var(--s-4);
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
}

.message {
  display: flex;
  flex-direction: column;
  gap: 2px;
  animation: fadeIn 0.3s ease;
}

.msg-role {
  font-size: 0.6rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-family: var(--font-mono);
}

.msg-user .msg-role { color: var(--accent); }
.msg-system .msg-role { color: var(--text-faint); }
.msg-assistant .msg-role { color: var(--success); }

.msg-text {
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--text-dim);
  word-break: break-word;
}

.msg-user .msg-text { color: var(--text); }
.msg-assistant .msg-text { color: var(--text-dim); }

/* Generating indicator */
.generating-indicator {
  display: flex;
  gap: 4px;
  padding: var(--s-2) 0;
}

.gen-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  animation: pulse 1.2s ease-in-out infinite;
}

.gen-dot:nth-child(2) { animation-delay: 0.2s; }
.gen-dot:nth-child(3) { animation-delay: 0.4s; }

/* Example prompts */
.example-prompts {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  padding: var(--s-2) var(--s-4);
  border-top: 1px solid var(--border);
}

.example-btn {
  text-align: left;
  padding: var(--s-2) var(--s-3);
  font-size: 0.7rem;
  color: var(--text-faint);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
  transition: all var(--t-fast);
  line-height: 1.4;
}

.example-btn:hover:not(:disabled) {
  color: var(--text-dim);
  border-color: var(--border-strong);
  background: var(--surface-2);
}

.example-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Input */
.console-input {
  display: flex;
  align-items: flex-end;
  gap: var(--s-2);
  padding: var(--s-3) var(--s-4);
  border-top: 1px solid var(--border);
}

.console-input textarea {
  flex: 1;
  resize: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
  padding: var(--s-2) var(--s-3);
  font-size: 0.78rem;
  line-height: 1.4;
  min-height: 48px;
  max-height: 100px;
  transition: border-color var(--t-fast);
}

.console-input textarea:focus {
  border-color: var(--accent);
}

.console-input textarea::placeholder {
  color: var(--text-faint);
}

.send-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent);
  color: white;
  border-radius: var(--r-2);
  font-size: 0.9rem;
  transition: all var(--t-fast);
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background: var(--accent-hover);
}

.send-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
