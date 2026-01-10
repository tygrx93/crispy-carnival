// PII Entity Types
export type PIIType =
  | 'PERSON'
  | 'EMAIL'
  | 'PHONE'
  | 'ADDRESS'
  | 'COMPANY'
  | 'DATE'
  | 'FINANCIAL'
  | 'ACCOUNT'

// Detected PII entity
export interface PIIEntity {
  id: string
  type: PIIType
  value: string           // Original value (e.g., "John Smith")
  placeholder: string     // Masked value (e.g., "[PERSON_1]")
  startIndex: number      // Position in original text
  endIndex: number
  confidence: number      // 0-1 detection confidence
}

// Mapping between original value and placeholder
export interface PIIMapping {
  id: string
  type: PIIType
  original: string
  placeholder: string
  createdAt: number
  lastUsed: number
}

// Chat message
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string           // Original content (with real PII for user, de-masked for assistant)
  maskedContent: string     // Masked version
  timestamp: number
  model?: string
}

// LLM Provider
export type LLMProvider = 'claude' | 'gemini'

export interface LLMConfig {
  provider: LLMProvider
  apiKey: string
  model: string
}

// Pipeline stage for step-by-step mode
export type PipelineStage =
  | 'input'
  | 'detecting'
  | 'masking'
  | 'sending'
  | 'receiving'
  | 'demasking'
  | 'complete'

// Detection result
export interface DetectionResult {
  entities: PIIEntity[]
  maskedText: string
  mappingsUsed: PIIMapping[]
}

// API Response
export interface LLMResponse {
  content: string
  model: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
}

// Color mapping for UI
export const PII_COLORS: Record<PIIType, string> = {
  PERSON: 'pii-person',
  EMAIL: 'pii-email',
  PHONE: 'pii-phone',
  ADDRESS: 'pii-address',
  COMPANY: 'pii-company',
  DATE: 'pii-date',
  FINANCIAL: 'pii-financial',
  ACCOUNT: 'pii-account',
}

export const PII_LABELS: Record<PIIType, string> = {
  PERSON: 'Person',
  EMAIL: 'Email',
  PHONE: 'Phone',
  ADDRESS: 'Address',
  COMPANY: 'Company',
  DATE: 'Date',
  FINANCIAL: 'Financial',
  ACCOUNT: 'Account',
}
