// LLM API types and interfaces

export interface LLMMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface LLMRequest {
  messages: LLMMessage[]
  model?: string
  maxTokens?: number
  temperature?: number
}

export interface LLMResponse {
  content: string
  model: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
  error?: string
}

export interface LLMProvider {
  name: string
  sendMessage: (request: LLMRequest, apiKey: string) => Promise<LLMResponse>
  validateKey: (apiKey: string) => Promise<boolean>
  defaultModel: string
  availableModels: string[]
}
