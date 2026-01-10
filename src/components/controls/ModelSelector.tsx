// Model/provider selector
import { useConversationStore } from '../../lib/store/conversationStore'
import { getProvider, ProviderName } from '../../lib/llm'

const providers: Array<{ id: ProviderName; name: string; icon: string }> = [
  { id: 'claude', name: 'Claude', icon: '🟣' },
  { id: 'gemini', name: 'Gemini', icon: '🔵' },
]

export function ModelSelector() {
  const { currentProvider, setProvider, apiKeys } = useConversationStore()

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-400">Model:</span>
      <div className="flex bg-gray-800 rounded-lg p-1">
        {providers.map((provider) => {
          const isActive = currentProvider === provider.id
          const hasKey = !!apiKeys[provider.id]

          return (
            <button
              key={provider.id}
              onClick={() => setProvider(provider.id)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span className="mr-1.5">{provider.icon}</span>
              {provider.name}
              {!hasKey && (
                <span className="ml-1 text-yellow-500 text-xs">⚠</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
