import type { GeneratedApp } from './useGenerator'

const STORAGE_KEY = 'typegpu-store'

export function useStore() {
  const apps = ref<GeneratedApp[]>([])
  const activeAppId = ref<string | null>(null)

  function load() {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        apps.value = parsed.apps || []
        activeAppId.value = parsed.activeAppId || null
      }
    } catch {
      apps.value = []
    }
  }

  function save() {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        apps: apps.value,
        activeAppId: activeAppId.value,
      }))
    } catch {}
  }

  function addApp(app: GeneratedApp) {
    apps.value.unshift(app)
    activeAppId.value = app.id
    return app
  }

  function removeApp(id: string) {
    apps.value = apps.value.filter(a => a.id !== id)
    if (activeAppId.value === id) {
      activeAppId.value = apps.value[0]?.id || null
    }
  }

  function setActiveApp(id: string | null) {
    activeAppId.value = id
  }

  const activeApp = computed(() => {
    if (!activeAppId.value) return null
    return apps.value.find(a => a.id === activeAppId.value) || null
  })

  return {
    apps,
    activeAppId,
    activeApp,
    load,
    save,
    addApp,
    removeApp,
    setActiveApp,
  }
}
