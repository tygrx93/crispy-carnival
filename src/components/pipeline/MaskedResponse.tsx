// Panel showing the raw AI response with placeholders
import { motion } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'

export function MaskedResponse() {
  const { rawResponse, pipelineStage } = useConversationStore()

  const isActive = pipelineStage === 'receiving' || pipelineStage === 'demasking'

  // Highlight placeholders in the response
  const renderResponse = () => {
    if (!rawResponse) {
      return <span className="text-gray-500">AI response will appear here...</span>
    }

    const placeholderRegex = /\[([A-Z]+)_(\d+)\](?:'s)?/g
    const parts: JSX.Element[] = []
    let lastIndex = 0
    let match

    while ((match = placeholderRegex.exec(rawResponse)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {rawResponse.slice(lastIndex, match.index)}
          </span>
        )
      }

      const type = match[1].toLowerCase()
      parts.push(
        <span
          key={`placeholder-${match.index}`}
          className={`px-1 py-0.5 rounded bg-pii-${type}/30 text-pii-${type} font-mono text-sm border border-pii-${type}/50`}
        >
          {match[0]}
        </span>
      )

      lastIndex = match.index + match[0].length
    }

    if (lastIndex < rawResponse.length) {
      parts.push(
        <span key="text-end">
          {rawResponse.slice(lastIndex)}
        </span>
      )
    }

    return parts
  }

  return (
    <motion.div
      className="panel h-full flex flex-col"
      animate={{
        borderColor: isActive ? '#f97316' : '#1f2937',
        boxShadow: isActive ? '0 0 20px rgba(249, 115, 22, 0.2)' : 'none',
      }}
      transition={{ duration: 0.3 }}
    >
      <div className="panel-header">
        <span className="w-2 h-2 rounded-full bg-orange-500"></span>
        Raw AI Response (With Placeholders)
        {pipelineStage === 'receiving' && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-orange-400 text-xs ml-2"
          >
            ● RECEIVING
          </motion.span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="bg-gray-800 rounded-lg p-3 min-h-full">
          <div className="text-gray-100 whitespace-pre-wrap break-words text-sm leading-relaxed">
            {renderResponse()}
          </div>
        </div>
      </div>

      <div className="mt-2 text-xs text-gray-500">
        {rawResponse ? (
          <span className="text-orange-400">Response contains placeholders (no real PII)</span>
        ) : (
          'Waiting for AI response...'
        )}
      </div>
    </motion.div>
  )
}
