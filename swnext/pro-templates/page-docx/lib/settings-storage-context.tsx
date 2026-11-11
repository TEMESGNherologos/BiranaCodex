"use client"

import * as React from "react"

import {
  type SettingsStorage,
  localStorageAdapter,
} from "@/components/tiptap-templates/page-docx/lib/settings-storage"

const SettingsStorageContext =
  React.createContext<SettingsStorage>(localStorageAdapter)

export function SettingsStorageProvider({
  storage,
  children,
}: {
  /** When omitted, the localStorage adapter is used. */
  storage?: SettingsStorage
  children: React.ReactNode
}) {
  const value = storage ?? localStorageAdapter
  return (
    <SettingsStorageContext.Provider value={value}>
      {children}
    </SettingsStorageContext.Provider>
  )
}

/**
 * Returns the current {@link SettingsStorage} from context.
 * Defaults to the localStorage adapter when no provider is mounted.
 */
export function useSettingsStorage(): SettingsStorage {
  return React.useContext(SettingsStorageContext)
}
