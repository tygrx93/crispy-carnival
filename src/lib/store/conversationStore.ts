// Zustand store for conversation state
import { create } from 'zustand'
import { Message, PipelineStage, LLMProvider, PIIEntity, PIIMapping } from '../types'

interface ConversationState {
  // Messages
  messages: Message[]

  // Current input
  currentInput: string
  detectedEntities: PIIEntity[]
  maskedInput: string

  // Current response processing
  rawResponse: string
  demaskedResponse: string

  // Pipeline state
  pipelineStage: PipelineStage
  isStepMode: boolean
  isProcessing: boolean

  // LLM settings
  currentProvider: LLMProvider
  apiKeys: Record<LLMProvider, string>

  // UI state
  showMaskedView: boolean

  // Actions
  setCurrentInput: (input: string) => void
  setDetectedEntities: (entities: PIIEntity[]) => void
  setMaskedInput: (masked: string) => void
  setRawResponse: (response: string) => void
  setDemaskedResponse: (response: string) => void
  setPipelineStage: (stage: PipelineStage) => void
  setStepMode: (enabled: boolean) => void
  setProcessing: (processing: boolean) => void
  setProvider: (provider: LLMProvider) => void
  setApiKey: (provider: LLMProvider, key: string) => void
  toggleMaskedView: () => void
  addMessage: (message: Message) => void
  clearConversation: () => void
  resetPipeline: () => void
  advanceStage: () => void
}

// Stage progression order
const STAGE_ORDER: PipelineStage[] = [
  'input',
  'detecting',
  'masking',
  'sending',
  'receiving',
  'demasking',
  'complete',
]

// Load API keys from localStorage
function loadApiKeys(): Record<LLMProvider, string> {
  try {
    const stored = localStorage.getItem('pii-guard-api-keys')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load API keys:', e)
  }
  return { claude: '', gemini: '' }
}

// Save API keys to localStorage
function saveApiKeys(keys: Record<LLMProvider, string>): void {
  try {
    localStorage.setItem('pii-guard-api-keys', JSON.stringify(keys))
  } catch (e) {
    console.error('Failed to save API keys:', e)
  }
}

export const useConversationStore = create<ConversationState>()((set, get) => ({
  messages: [],
  currentInput: '',
  detectedEntities: [],
  maskedInput: '',
  rawResponse: '',
  demaskedResponse: '',
  pipelineStage: 'input',
  isStepMode: false,
  isProcessing: false,
  currentProvider: 'claude',
  apiKeys: loadApiKeys(),
  showMaskedView: true,

  setCurrentInput: (input) => set({ currentInput: input }),

  setDetectedEntities: (entities) => set({ detectedEntities: entities }),

  setMaskedInput: (masked) => set({ maskedInput: masked }),

  setRawResponse: (response) => set({ rawResponse: response }),

  setDemaskedResponse: (response) => set({ demaskedResponse: response }),

  setPipelineStage: (stage) => set({ pipelineStage: stage }),

  setStepMode: (enabled) => set({ isStepMode: enabled }),

  setProcessing: (processing) => set({ isProcessing: processing }),

  setProvider: (provider) => set({ currentProvider: provider }),

  setApiKey: (provider, key) => {
    set((state) => {
      const newKeys = { ...state.apiKeys, [provider]: key }
      saveApiKeys(newKeys)
      return { apiKeys: newKeys }
    })
  },

  toggleMaskedView: () => set((state) => ({ showMaskedView: !state.showMaskedView })),

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }))
  },

  clearConversation: () => {
    set({
      messages: [],
      currentInput: '',
      detectedEntities: [],
      maskedInput: '',
      rawResponse: '',
      demaskedResponse: '',
      pipelineStage: 'input',
    })
  },

  resetPipeline: () => {
    set({
      currentInput: '',
      detectedEntities: [],
      maskedInput: '',
      rawResponse: '',
      demaskedResponse: '',
      pipelineStage: 'input',
      isProcessing: false,
    })
  },

  advanceStage: () => {
    const { pipelineStage } = get()
    const currentIndex = STAGE_ORDER.indexOf(pipelineStage)
    if (currentIndex < STAGE_ORDER.length - 1) {
      set({ pipelineStage: STAGE_ORDER[currentIndex + 1] })
    }
  },
}))
