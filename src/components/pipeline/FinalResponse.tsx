// Panel showing the final de-masked response
import { motion } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'
import { PIIMapping, PII_COLORS } from '../../lib/types'
import { useMappingStore } from '../../lib/store/mappingStore'

export function FinalResponse() {
  const { demaskedResponse, rawResponse, pipelineStage } = useConversationStore()
  const { mappings } = useMappingStore()

  const isActive = pipelineStage === 'demasking' || pipelineStage === 'complete'

  // Highlight restored PII in the final response
  const renderFinalResponse = () => {
    if (!demaskedResponse) {
      return <span className="text-gray-500">De-masked response will appear here...</span>
    }

    // Find all original values that were restored
    let result = demaskedResponse
    const highlights: Array<{ start: number; end: number; value: string; type: string }> = []

    // Find positions of restored values
    for (const mapping of mappings) {
      let searchFrom = 0
      let index

      while ((index = result.indexOf(mapping.original, searchFrom)) !== -1) {
        // Check if this wasn't in the raw response (meaning it was restored)
        const wasPlaceholder = rawResponse.includes(mapping.placeholder)

        if (wasPlaceholder) {
          highlights.push({
            start: index,
            end: index + mapping.original.length,
            value: mapping.original,
            type: mapping.type,
          })
        }

        searchFrom = index + 1
      }
    }

    if (highlights.length === 0) {
      return <span>{demaskedResponse}</span>
    }

    // Sort by position and render
    highlights.sort((a, b) => a.start - b.start)

    const parts: JSX.Element[] = []
    let lastEnd = 0

    // Remove overlapping highlights
    const nonOverlapping: typeof highlights = []
    for (const h of highlights) {
      if (h.start >= lastEnd) {
        nonOverlapping.push(h)
        lastEnd = h.end
      }
    }

    lastEnd = 0
    for (let i = 0; i < nonOverlapping.length; i++) {
      const h = nonOverlapping[i]

      if (h.start > lastEnd) {
        parts.push(
          <span key={`text-${i}`}>
            {demaskedResponse.slice(lastEnd, h.start)}
          </span>
        )
      }

      const colorClass = PII_COLORS[h.type as keyof typeof PII_COLORS]
      parts.push(
        <mark key={`highlight-${i}`} className={`pii-highlight ${colorClass}`}>
          {h.value}
        </mark>
      )

      lastEnd = h.end
    }

    if (lastEnd < demaskedResponse.length) {
      parts.push(
        <span key="text-end">
          {demaskedResponse.slice(lastEnd)}
        </span>
      )
    }

    return parts
  }

  return (
    <motion.div
      className="panel h-full flex flex-col"
      animate={{
        borderColor: isActive && demaskedResponse ? '#3b82f6' : '#1f2937',
        boxShadow: isActive && demaskedResponse ? '0 0 20px rgba(59, 130, 246, 0.2)' : 'none',
      }}
      transition={{ duration: 0.3 }}
    >
      <div className="panel-header">
        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
        Final Response (PII Restored)
        {pipelineStage === 'complete' && demaskedResponse && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-blue-400 text-xs ml-2"
          >
            ✓ COMPLETE
          </motion.span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="bg-gray-800 rounded-lg p-3 min-h-full">
          <div className="text-gray-100 whitespace-pre-wrap break-words text-sm leading-relaxed">
            {renderFinalResponse()}
          </div>
        </div>
      </div>

      <div className="mt-2 text-xs text-gray-500">
        {demaskedResponse ? (
          <span className="text-blue-400">✓ Original values restored for display</span>
        ) : (
          'Final response will appear here after de-masking'
        )}
      </div>
    </motion.div>
  )
}
