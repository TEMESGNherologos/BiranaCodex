export interface SettingsStorage {
  get<T = unknown>(key: string): T | null
  set<T = unknown>(key: string, value: T): void
  remove(key: string): void
}

/** Default adapter — persists to `window.localStorage` as JSON. */
export const localStorageAdapter: SettingsStorage = {
  get<T>(key: string): T | null {
    if (typeof window === "undefined") return null
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  },
  set<T>(key: string, value: T): void {
    if (typeof window === "undefined") return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Quota exceeded or storage unavailable — silently drop the write.
    }
  },
  remove(key: string): void {
    if (typeof window === "undefined") return
    window.localStorage.removeItem(key)
  },
}

/** No-op store. Reads always return `null`; writes are dropped. */
export const noopStorage: SettingsStorage = {
  get: () => null,
  set: () => {},
  remove: () => {},
}
