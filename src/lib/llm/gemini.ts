// Gemini (Google) API integration
import { LLMProvider, LLMRequest, LLMResponse } from './types'

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

interface GeminiContent {
  role: 'user' | 'model'
  parts: Array<{ text: string }>
}

interface GeminiRequest {
  contents: GeminiContent[]
  generationConfig?: {
    maxOutputTokens?: number
    temperature?: number
  }
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>
      role: string
    }
    finishReason: string
  }>
  usageMetadata?: {
    promptTokenCount: number
    candidatesTokenCount: number
    totalTokenCount: number
  }
}

async function sendMessage(request: LLMRequest, apiKey: string): Promise<LLMResponse> {
  const model = request.model || 'gemini-1.5-flash'
  const url = `${GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`

  // Convert messages to Gemini format
  const contents: GeminiContent[] = request.messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const body: GeminiRequest = {
    contents,
    generationConfig: {
      maxOutputTokens: request.maxTokens || 4096,
      temperature: request.temperature || 0.7,
    },
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const error = await response.text()
      return {
        content: '',
        model,
        error: `API error (${response.status}): ${error}`,
      }
    }

    const data: GeminiResponse = await response.json()

    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

    return {
      content,
      model,
      usage: data.usageMetadata ? {
        inputTokens: data.usageMetadata.promptTokenCount,
        outputTokens: data.usageMetadata.candidatesTokenCount,
      } : undefined,
    }
  } catch (error) {
    return {
      content: '',
      model,
      error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    }
  }
}

async function validateKey(apiKey: string): Promise<boolean> {
  if (!apiKey || apiKey.length < 10) return false

  try {
    const url = `${GEMINI_API_URL}/gemini-1.5-flash:generateContent?key=${apiKey}`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
        generationConfig: { maxOutputTokens: 1 },
      }),
    })

    return response.ok || response.status === 429
  } catch {
    return false
  }
}

export const geminiProvider: LLMProvider = {
  name: 'Gemini',
  sendMessage,
  validateKey,
  defaultModel: 'gemini-1.5-flash',
  availableModels: [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-2.0-flash',
  ],
}
