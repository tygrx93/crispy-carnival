// LLM Provider registry and unified interface
import { claudeProvider } from './claude'
import { geminiProvider } from './gemini'
import { LLMProvider, LLMRequest, LLMResponse } from './types'

export type { LLMMessage, LLMRequest, LLMResponse, LLMProvider } from './types'

export type ProviderName = 'claude' | 'gemini'

const providers: Record<ProviderName, LLMProvider> = {
  claude: claudeProvider,
  gemini: geminiProvider,
}

export function getProvider(name: ProviderName): LLMProvider {
  return providers[name]
}

export function getAvailableProviders(): ProviderName[] {
  return Object.keys(providers) as ProviderName[]
}

export async function sendMessage(
  providerName: ProviderName,
  request: LLMRequest,
  apiKey: string
): Promise<LLMResponse> {
  const provider = getProvider(providerName)
  return provider.sendMessage(request, apiKey)
}

export async function validateApiKey(
  providerName: ProviderName,
  apiKey: string
): Promise<boolean> {
  const provider = getProvider(providerName)
  return provider.validateKey(apiKey)
}
