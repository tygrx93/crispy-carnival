// Demo controls: sample prompts, step mode, etc.
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'
import { useMappingStore } from '../../lib/store/mappingStore'
import { samplePrompts } from '../../data/samplePrompts'

interface DemoControlsProps {
  onOpenApiKeys: () => void
}

export function DemoControls({ onOpenApiKeys }: DemoControlsProps) {
  const {
    setCurrentInput,
    isStepMode,
    setStepMode,
    clearConversation,
    showMaskedView,
    toggleMaskedView,
  } = useConversationStore()
  const { clearAll: clearMappings } = useMappingStore()
  const [showSamples, setShowSamples] = useState(false)

  const handleSelectSample = (prompt: string) => {
    setCurrentInput(prompt)
    setShowSamples(false)
  }

  const handleClearAll = () => {
    clearConversation()
    clearMappings()
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Sample Prompts */}
      <div className="relative">
        <button
          onClick={() => setShowSamples(!showSamples)}
          className="btn btn-secondary text-sm flex items-center gap-2"
        >
          📝 Sample Prompts
          <svg
            className={`w-4 h-4 transition-transform ${showSamples ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <AnimatePresence>
          {showSamples && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 mt-2 w-72 bg-gray-800 rounded-lg border border-gray-700 shadow-xl z-20"
            >
              {samplePrompts.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectSample(sample.prompt)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg
                           border-b border-gray-700 last:border-0 transition-colors"
                >
                  <div className="font-medium text-gray-200">{sample.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{sample.description}</div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Step Mode Toggle */}
      <button
        onClick={() => setStepMode(!isStepMode)}
        className={`btn text-sm ${isStepMode ? 'bg-purple-600 text-white' : 'btn-secondary'}`}
      >
        {isStepMode ? '⏸ Step Mode ON' : '▶ Step Mode'}
      </button>

      {/* Show/Hide Masked View */}
      <button
        onClick={toggleMaskedView}
        className={`btn text-sm ${showMaskedView ? 'bg-green-600 text-white' : 'btn-secondary'}`}
      >
        {showMaskedView ? '👁 AI Vision ON' : '👁 AI Vision OFF'}
      </button>

      {/* API Keys */}
      <button onClick={onOpenApiKeys} className="btn btn-secondary text-sm">
        🔑 API Keys
      </button>

      {/* Clear All */}
      <button
        onClick={handleClearAll}
        className="btn btn-secondary text-sm text-red-400 hover:text-red-300"
      >
        🗑 Clear All
      </button>
    </div>
  )
}
