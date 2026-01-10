// Panel showing the masked version of the prompt (what the AI sees)
import { motion } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'

export function MaskedPrompt() {
  const { maskedInput, currentInput, pipelineStage } = useConversationStore()

  const isActive = pipelineStage === 'masking' || pipelineStage === 'sending'

  // Highlight placeholders in the masked text
  const renderMaskedText = () => {
    if (!maskedInput) {
      return <span className="text-gray-500">Masked prompt will appear here...</span>
    }

    // Find all placeholders and highlight them
    const placeholderRegex = /\[([A-Z]+)_(\d+)\]/g
    const parts: JSX.Element[] = []
    let lastIndex = 0
    let match

    while ((match = placeholderRegex.exec(maskedInput)) !== null) {
      // Add text before placeholder
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {maskedInput.slice(lastIndex, match.index)}
          </span>
        )
      }

      // Add highlighted placeholder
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

    // Add remaining text
    if (lastIndex < maskedInput.length) {
      parts.push(
        <span key="text-end">
          {maskedInput.slice(lastIndex)}
        </span>
      )
    }

    return parts
  }

  return (
    <motion.div
      className="panel h-full flex flex-col"
      animate={{
        borderColor: isActive ? '#22c55e' : '#1f2937',
        boxShadow: isActive ? '0 0 20px rgba(34, 197, 94, 0.2)' : 'none',
      }}
      transition={{ duration: 0.3 }}
    >
      <div className="panel-header">
        <span className="w-2 h-2 rounded-full bg-green-500"></span>
        Masked Prompt (What AI Sees)
        {isActive && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-green-400 text-xs ml-2"
          >
            ● SENDING
          </motion.span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="bg-gray-800 rounded-lg p-3 min-h-full">
          <div className="text-gray-100 whitespace-pre-wrap break-words text-sm leading-relaxed">
            {renderMaskedText()}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs">
        {maskedInput && (
          <>
            <span className="text-green-400">✓ PII Removed</span>
            <span className="text-gray-600">|</span>
            <span className="text-gray-500">
              {currentInput.length} chars → {maskedInput.length} chars
            </span>
          </>
        )}
      </div>
    </motion.div>
  )
}
