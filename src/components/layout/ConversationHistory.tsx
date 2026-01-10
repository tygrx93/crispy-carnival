// Conversation history sidebar
import { motion, AnimatePresence } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'
import { PII_COLORS } from '../../lib/types'

export function ConversationHistory() {
  const { messages, showMaskedView } = useConversationStore()

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 text-sm p-4">
        <div className="text-center">
          <div className="text-4xl mb-2">💬</div>
          <div>Conversation history will appear here</div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <AnimatePresence>
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg p-3 ${
              message.role === 'user'
                ? 'bg-blue-900/30 border border-blue-800/50'
                : 'bg-gray-800 border border-gray-700'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs font-medium ${
                message.role === 'user' ? 'text-blue-400' : 'text-gray-400'
              }`}>
                {message.role === 'user' ? 'You' : 'AI'}
              </span>
              {message.model && (
                <span className="text-xs text-gray-500">
                  via {message.model}
                </span>
              )}
              <span className="text-xs text-gray-600">
                {new Date(message.timestamp).toLocaleTimeString()}
              </span>
            </div>

            <div className="text-sm text-gray-200 whitespace-pre-wrap">
              {showMaskedView ? (
                <span className="font-mono text-xs text-gray-400">
                  {message.maskedContent}
                </span>
              ) : (
                message.content
              )}
            </div>

            {showMaskedView && (
              <div className="mt-2 pt-2 border-t border-gray-700">
                <div className="text-xs text-gray-500">Original:</div>
                <div className="text-sm text-gray-300 mt-1">
                  {message.content}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
