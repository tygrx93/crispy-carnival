// Zustand store for PII mappings
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { PIIMapping, PIIType } from '../types'
import { loadMappings, saveMappings, clearMappings as clearStoredMappings } from '../pii/masker'

interface MappingState {
  mappings: PIIMapping[]
  isLoaded: boolean

  // Actions
  loadFromStorage: () => void
  addMapping: (mapping: PIIMapping) => void
  addMappings: (mappings: PIIMapping[]) => void
  updateMapping: (id: string, updates: Partial<PIIMapping>) => void
  removeMapping: (id: string) => void
  clearAll: () => void
  getMappingByPlaceholder: (placeholder: string) => PIIMapping | undefined
  getMappingByOriginal: (original: string, type: PIIType) => PIIMapping | undefined
}

export const useMappingStore = create<MappingState>()(
  subscribeWithSelector((set, get) => ({
    mappings: [],
    isLoaded: false,

    loadFromStorage: () => {
      const mappings = loadMappings()
      set({ mappings, isLoaded: true })
    },

    addMapping: (mapping) => {
      set((state) => {
        const exists = state.mappings.some(m => m.id === mapping.id)
        if (exists) return state

        const newMappings = [...state.mappings, mapping]
        saveMappings(newMappings)
        return { mappings: newMappings }
      })
    },

    addMappings: (newMappings) => {
      set((state) => {
        const existingIds = new Set(state.mappings.map(m => m.id))
        const toAdd = newMappings.filter(m => !existingIds.has(m.id))

        if (toAdd.length === 0) return state

        const updatedMappings = [...state.mappings, ...toAdd]
        saveMappings(updatedMappings)
        return { mappings: updatedMappings }
      })
    },

    updateMapping: (id, updates) => {
      set((state) => {
        const mappings = state.mappings.map(m =>
          m.id === id ? { ...m, ...updates } : m
        )
        saveMappings(mappings)
        return { mappings }
      })
    },

    removeMapping: (id) => {
      set((state) => {
        const mappings = state.mappings.filter(m => m.id !== id)
        saveMappings(mappings)
        return { mappings }
      })
    },

    clearAll: () => {
      clearStoredMappings()
      set({ mappings: [] })
    },

    getMappingByPlaceholder: (placeholder) => {
      return get().mappings.find(m => m.placeholder === placeholder)
    },

    getMappingByOriginal: (original, type) => {
      const normalized = original.toLowerCase().trim()
      return get().mappings.find(
        m => m.type === type && m.original.toLowerCase() === normalized
      )
    },
  }))
)
