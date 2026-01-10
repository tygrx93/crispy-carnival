// Input panel where user types their message with real PII
import { useConversationStore } from '../../lib/store/conversationStore'
import { PIIEntity, PII_COLORS } from '../../lib/types'

interface InputPanelProps {
  entities: PIIEntity[]
}

export function InputPanel({ entities }: InputPanelProps) {
  const { currentInput, setCurrentInput, pipelineStage, isProcessing } = useConversationStore()

  const isDisabled = isProcessing || (pipelineStage !== 'input' && pipelineStage !== 'complete')

  // Create highlighted version of input
  const renderHighlightedInput = () => {
    if (!currentInput || entities.length === 0) {
      return <span className="text-gray-400">{currentInput || 'Type your message with real names, emails, etc...'}</span>
    }

    // Sort entities by position
    const sorted = [...entities].sort((a, b) => a.startIndex - b.startIndex)

    const parts: JSX.Element[] = []
    let lastEnd = 0

    sorted.forEach((entity, idx) => {
      // Add text before this entity
      if (entity.startIndex > lastEnd) {
        parts.push(
          <span key={`text-${idx}`}>
            {currentInput.slice(lastEnd, entity.startIndex)}
          </span>
        )
      }

      // Add highlighted entity
      const colorClass = PII_COLORS[entity.type]
      parts.push(
        <mark key={`entity-${idx}`} className={`pii-highlight ${colorClass}`}>
          {entity.value}
        </mark>
      )

      lastEnd = entity.endIndex
    })

    // Add remaining text
    if (lastEnd < currentInput.length) {
      parts.push(
        <span key="text-end">
          {currentInput.slice(lastEnd)}
        </span>
      )
    }

    return parts
  }

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-header">
        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
        User Input (Raw with PII)
      </div>

      <div className="flex-1 relative">
        <textarea
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          disabled={isDisabled}
          placeholder="Type your message with real names, emails, phone numbers, addresses..."
          className="w-full h-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-gray-100
                     placeholder-gray-500 resize-none focus:outline-none focus:ring-2
                     focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
        />

        {/* Overlay showing highlighted PII (visible when not editing) */}
        {entities.length > 0 && !isDisabled && (
          <div className="absolute bottom-2 left-2 right-2 bg-gray-800/90 rounded p-2 text-xs border border-gray-700">
            <div className="text-gray-400 mb-1">Detected PII preview:</div>
            <div className="text-sm whitespace-pre-wrap break-words max-h-20 overflow-y-auto">
              {renderHighlightedInput()}
            </div>
          </div>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500">
        {entities.length > 0 ? (
          <span className="text-green-400">✓ {entities.length} PII entities detected</span>
        ) : (
          currentInput ? 'No PII detected yet...' : 'Enter text containing personal information'
        )}
      </div>
    </div>
  )
}
