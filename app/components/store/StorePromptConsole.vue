<!-- StorePromptConsole.vue -->
<!-- AI Prompt Input + Generation Pipeline Visualization -->
<script setup lang="ts">
import { ref, nextTick, watchEffect } from 'vue'
import { useGenerator } from '~/composables/useGenerator'
import { useStore } from '~/composables/useStore'
import type { GeneratedApp } from '~/composables/useGenerator'

const generator = useGenerator()
const store = useStore()

const prompt = ref('')
const messagesContainer = ref<HTMLElement | null>(null)

const examplePrompts = [
  'A fitness dashboard with heart rate chart, step counter, and weekly progress',
  'A music player now playing view with album art and waveform',
  'A social media feed with posts, likes, and trending sidebar',
  'A chat app with message list, typing indicator, and user avatars',
  'A settings page with profile, notifications, and theme toggle',
  'A crypto portfolio with BTC/ETH prices and portfolio allocation',
]

async function handleGenerate() {
  if (!prompt.value.trim() || generator.isGenerating.value) return

  const app = await generator.generate(prompt.value.trim())
  if (app) {
    store.addApp(app)
    prompt.value = ''
  }
}

function handleExampleClick(example: string) {
  prompt.value = example
  handleGenerate()
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleGenerate()
  }
}

// Auto-scroll messages
watchEffect(async () => {
  // Track message count and content to trigger scroll
  generator.messages.value.length
  generator.messages.value[generator.messages.value.length - 1]?.text
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
})

const stageLabel: Record<string, string> = {
  idle: 'Ready',
  parsing: 'Parsing Intent',
  generating: 'Generating Scene',
  compiling: 'Compiling AST',
  serializing: 'Serializing Buffer',
  rendering: 'Uploading to GPU',
  complete: 'Complete',
  error: 'Error',
}
</script>

<template>
  <div class="prompt-console">
    <!-- Header -->
    <div class="console-header">
      <div class="console-title">
        <span class="console-icon">◈</span>
        <span>Generate</span>
      </div>
      <div class="console-badge" :class="generator.stage.value">
        {{ stageLabel[generator.stage.value] || 'Idle' }}
      </div>
    </div>

    <!-- Pipeline Progress -->
    <div class="pipeline-progress" v-if="generator.stage.value !== 'idle'">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: generator.progress.value + '%' }" />
      </div>
      <div class="pipeline-stages">
        <span v-for="s in ['parsing', 'generating', 'compiling', 'serializing', 'rendering', 'complete']"
          :key="s"
          class="stage-dot"
          :class="{
            active: generator.stage.value === s,
            done: ['parsing', 'generating', 'compiling', 'serializing', 'rendering', 'complete'].indexOf(generator.stage.value) >= ['parsing', 'generating', 'compiling', 'serializing', 'rendering', 'complete'].indexOf(s),
          }"
        />
      </div>
    </div>

    <!-- Messages -->
    <div class="messages" ref="messagesContainer">
      <TransitionGroup name="msg">
        <div
          v-for="(msg, i) in generator.messages.value"
          :key="msg.timestamp + '-' + i"
          class="message"
          :class="msg.stage"
        >
          <span class="msg-stage">{{ msg.stage }}</span>
          <span class="msg-text">{{ msg.text }}</span>
        </div>
      </TransitionGroup>
      <div v-if="generator.messages.value.length === 0" class="empty-hint">
        Describe the GPU app you want to generate
      </div>
    </div>

    <!-- Example Prompts -->
    <div class="examples" v-if="!generator.isGenerating.value">
      <div class="examples-label">Try:</div>
      <div class="examples-list">
        <button
          v-for="example in examplePrompts"
          :key="example"
          class="example-chip"
          @click="handleExampleClick(example)"
        >
          {{ example.length > 40 ? example.slice(0, 40) + '...' : example }}
        </button>
      </div>
    </div>

    <!-- Input Area -->
    <div class="input-area">
      <textarea
        v-model="prompt"
        class="prompt-input"
        placeholder="Describe a GPU-native app..."
        rows="2"
        :disabled="generator.isGenerating.value"
        @keydown="handleKeydown"
      />
      <button
        class="generate-btn"
        :disabled="!prompt.trim() || generator.isGenerating.value"
        @click="handleGenerate"
      >
        <span v-if="generator.isGenerating.value" class="spinner" />
        <span v-else>Generate</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.prompt-console {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg);
  border-right: 1px solid var(--border);
}

.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s-3) var(--s-4);
  border-bottom: 1px solid var(--border);
}

.console-title {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text);
}

.console-icon {
  color: var(--accent);
  font-size: 0.9rem;
}

.console-badge {
  font-size: 0.6rem;
  font-family: var(--font-mono);
  padding: 2px 6px;
  border-radius: var(--r-1);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--surface-2);
  color: var(--text-dim);
}

.console-badge.generating,
.console-badge.parsing,
.console-badge.compiling,
.console-badge.serializing,
.console-badge.rendering {
  background: rgba(92, 124, 255, 0.12);
  color: var(--accent);
  animation: pulse 1.5s ease infinite;
}

.console-badge.complete {
  background: rgba(60, 200, 120, 0.12);
  color: #3cc878;
}

.console-badge.error {
  background: rgba(255, 80, 80, 0.12);
  color: #ff5050;
}

/* Pipeline Progress */
.pipeline-progress {
  padding: var(--s-3) var(--s-4);
  border-bottom: 1px solid var(--border);
}

.progress-bar {
  height: 2px;
  background: var(--surface-2);
  border-radius: 1px;
  overflow: hidden;
  margin-bottom: var(--s-2);
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 1px;
  transition: width 0.4s ease;
}

.pipeline-stages {
  display: flex;
  justify-content: space-between;
}

.stage-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--surface-3);
  transition: all 0.3s ease;
}

.stage-dot.active {
  background: var(--accent);
  box-shadow: 0 0 6px rgba(92, 124, 255, 0.5);
  transform: scale(1.3);
}

.stage-dot.done {
  background: rgba(92, 124, 255, 0.5);
}

/* Messages */
.messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--s-3) var(--s-4);
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  min-height: 0;
}

.message {
  display: flex;
  gap: var(--s-2);
  align-items: flex-start;
  font-size: 0.72rem;
  line-height: 1.4;
  animation: msgSlide 0.3s ease;
}

.msg-stage {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-faint);
  flex-shrink: 0;
  width: 60px;
  padding-top: 1px;
}

.msg-text {
  color: var(--text-dim);
}

.message.complete .msg-text {
  color: #3cc878;
}

.message.error .msg-text {
  color: #ff5050;
}

.empty-hint {
  color: var(--text-faint);
  font-size: 0.72rem;
  text-align: center;
  padding: var(--s-6) 0;
  opacity: 0.6;
}

/* Examples */
.examples {
  padding: var(--s-3) var(--s-4);
  border-top: 1px solid var(--border);
}

.examples-label {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-faint);
  margin-bottom: var(--s-2);
}

.examples-list {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
}

.example-chip {
  text-align: left;
  padding: var(--s-1) var(--s-2);
  font-size: 0.68rem;
  color: var(--text-dim);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-1);
  transition: all var(--t-fast);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.example-chip:hover {
  color: var(--text);
  border-color: var(--accent);
  background: rgba(92, 124, 255, 0.04);
}

/* Input Area */
.input-area {
  padding: var(--s-3) var(--s-4);
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.prompt-input {
  width: 100%;
  resize: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-2);
  padding: var(--s-2) var(--s-3);
  font-size: 0.75rem;
  font-family: var(--font-ui);
  color: var(--text);
  line-height: 1.5;
  transition: border-color var(--t-fast);
}

.prompt-input:focus {
  outline: none;
  border-color: var(--accent);
}

.prompt-input::placeholder {
  color: var(--text-faint);
}

.prompt-input:disabled {
  opacity: 0.5;
}

.generate-btn {
  width: 100%;
  padding: var(--s-2) var(--s-3);
  background: var(--accent);
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: var(--r-2);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-2);
  transition: all var(--t-fast);
}

.generate-btn:hover:not(:disabled) {
  background: #6d8aff;
  transform: translateY(-1px);
}

.generate-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

/* Animations */
@keyframes msgSlide {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.msg-enter-active {
  transition: all 0.3s ease;
}

.msg-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
</style>
