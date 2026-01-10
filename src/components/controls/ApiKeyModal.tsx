// Modal for entering API keys
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'
import { ProviderName, validateApiKey } from '../../lib/llm'

interface ApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const { apiKeys, setApiKey } = useConversationStore()
  const [claudeKey, setClaudeKey] = useState(apiKeys.claude)
  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini)
  const [validating, setValidating] = useState<ProviderName | null>(null)
  const [validationStatus, setValidationStatus] = useState<Record<ProviderName, boolean | null>>({
    claude: null,
    gemini: null,
  })

  const handleValidate = async (provider: ProviderName, key: string) => {
    if (!key) return

    setValidating(provider)
    const isValid = await validateApiKey(provider, key)
    setValidationStatus((prev) => ({ ...prev, [provider]: isValid }))
    setValidating(null)
  }

  const handleSave = () => {
    if (claudeKey !== apiKeys.claude) {
      setApiKey('claude', claudeKey)
    }
    if (geminiKey !== apiKeys.gemini) {
      setApiKey('gemini', geminiKey)
    }
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-gray-900 rounded-xl p-6 max-w-md w-full mx-4 border border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-gray-100 mb-4">API Keys</h2>
            <p className="text-sm text-gray-400 mb-6">
              Enter your API keys to enable AI chat. Keys are stored locally in your browser.
            </p>

            <div className="space-y-4">
              {/* Claude API Key */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  🟣 Claude (Anthropic)
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={claudeKey}
                    onChange={(e) => {
                      setClaudeKey(e.target.value)
                      setValidationStatus((prev) => ({ ...prev, claude: null }))
                    }}
                    placeholder="sk-ant-..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2
                             text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2
                             focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleValidate('claude', claudeKey)}
                    disabled={!claudeKey || validating === 'claude'}
                    className="btn btn-secondary text-sm disabled:opacity-50"
                  >
                    {validating === 'claude' ? '...' : 'Test'}
                  </button>
                </div>
                {validationStatus.claude !== null && (
                  <p className={`text-xs mt-1 ${validationStatus.claude ? 'text-green-400' : 'text-red-400'}`}>
                    {validationStatus.claude ? '✓ Valid key' : '✗ Invalid key'}
                  </p>
                )}
              </div>

              {/* Gemini API Key */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  🔵 Gemini (Google)
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => {
                      setGeminiKey(e.target.value)
                      setValidationStatus((prev) => ({ ...prev, gemini: null }))
                    }}
                    placeholder="AIza..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2
                             text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2
                             focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleValidate('gemini', geminiKey)}
                    disabled={!geminiKey || validating === 'gemini'}
                    className="btn btn-secondary text-sm disabled:opacity-50"
                  >
                    {validating === 'gemini' ? '...' : 'Test'}
                  </button>
                </div>
                {validationStatus.gemini !== null && (
                  <p className={`text-xs mt-1 ${validationStatus.gemini ? 'text-green-400' : 'text-red-400'}`}>
                    {validationStatus.gemini ? '✓ Valid key' : '✗ Invalid key'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={onClose} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSave} className="btn btn-primary">
                Save Keys
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
