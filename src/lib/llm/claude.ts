// Claude (Anthropic) API integration
import { LLMProvider, LLMRequest, LLMResponse, LLMMessage } from './types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

interface AnthropicMessage {
  role: 'user' | 'assistant'
  content: string
}

interface AnthropicRequest {
  model: string
  max_tokens: number
  messages: AnthropicMessage[]
}

interface AnthropicResponse {
  id: string
  type: string
  role: string
  content: Array<{ type: string; text: string }>
  model: string
  usage: {
    input_tokens: number
    output_tokens: number
  }
}

async function sendMessage(request: LLMRequest, apiKey: string): Promise<LLMResponse> {
  const model = request.model || 'claude-sonnet-4-20250514'

  const body: AnthropicRequest = {
    model,
    max_tokens: request.maxTokens || 4096,
    messages: request.messages.map(m => ({
      role: m.role,
      content: m.content,
    })),
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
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

    const data: AnthropicResponse = await response.json()

    return {
      content: data.content[0]?.text || '',
      model: data.model,
      usage: {
        inputTokens: data.usage.input_tokens,
        outputTokens: data.usage.output_tokens,
      },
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
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'Hi' }],
      }),
    })

    // 200 = valid, 401 = invalid key, other errors might be rate limits etc.
    return response.ok || response.status === 429
  } catch {
    return false
  }
}

export const claudeProvider: LLMProvider = {
  name: 'Claude',
  sendMessage,
  validateKey,
  defaultModel: 'claude-sonnet-4-20250514',
  availableModels: [
    'claude-sonnet-4-20250514',
    'claude-opus-4-20250514',
    'claude-3-5-haiku-20241022',
  ],
}
