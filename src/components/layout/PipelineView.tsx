// Main 6-panel pipeline layout
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { InputPanel } from '../pipeline/InputPanel'
import { MappingTable } from '../pipeline/MappingTable'
import { MaskedPrompt } from '../pipeline/MaskedPrompt'
import { MaskedResponse } from '../pipeline/MaskedResponse'
import { FinalResponse } from '../pipeline/FinalResponse'
import { FlowArrow } from '../pipeline/FlowArrow'
import { useConversationStore } from '../../lib/store/conversationStore'
import { useMappingStore } from '../../lib/store/mappingStore'
import { detectPII } from '../../lib/pii/detector'
import { maskText } from '../../lib/pii/masker'

export function PipelineView() {
  const {
    currentInput,
    detectedEntities,
    pipelineStage,
    setDetectedEntities,
    setMaskedInput,
  } = useConversationStore()
  const { mappings, addMappings, loadFromStorage, isLoaded } = useMappingStore()

  // Load mappings on mount
  useEffect(() => {
    if (!isLoaded) {
      loadFromStorage()
    }
  }, [isLoaded, loadFromStorage])

  // Live detection as user types
  useEffect(() => {
    if (pipelineStage !== 'input' && pipelineStage !== 'complete') return

    const timer = setTimeout(() => {
      if (currentInput.trim()) {
        const result = maskText(currentInput, mappings)
        setDetectedEntities(result.entities)
        setMaskedInput(result.maskedText)
        // Don't persist mappings until actual send
      } else {
        setDetectedEntities([])
        setMaskedInput('')
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [currentInput, mappings, pipelineStage])

  const isOutboundActive = ['detecting', 'masking', 'sending'].includes(pipelineStage)
  const isInboundActive = ['receiving', 'demasking', 'complete'].includes(pipelineStage)

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      {/* Outbound Flow: User → Mask → AI */}
      <div className="flex-1 min-h-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Outbound</span>
          <span className="text-xs text-gray-600">Your message → AI</span>
          {isOutboundActive && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-green-400"
            >
              ● Active
            </motion.span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4 h-[calc(100%-2rem)]">
          <InputPanel entities={detectedEntities} />
          <div className="relative">
            <MappingTable highlightedMappings={[]} compact />
            {/* Arrow overlay */}
            <div className="absolute -left-4 top-1/2 -translate-y-1/2">
              <FlowArrow direction="right" isActive={pipelineStage === 'detecting'} />
            </div>
            <div className="absolute -right-4 top-1/2 -translate-y-1/2">
              <FlowArrow direction="right" isActive={pipelineStage === 'masking'} />
            </div>
          </div>
          <MaskedPrompt />
        </div>
      </div>

      {/* Center Arrow */}
      <div className="flex justify-center">
        <div className="flex items-center gap-4">
          <div className="h-px w-20 bg-gray-700" />
          <motion.div
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              pipelineStage === 'sending'
                ? 'bg-green-600 text-white'
                : pipelineStage === 'receiving'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-800 text-gray-400'
            }`}
            animate={{
              scale: ['sending', 'receiving'].includes(pipelineStage) ? [1, 1.05, 1] : 1,
            }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            {pipelineStage === 'sending' && '📤 Sending to AI...'}
            {pipelineStage === 'receiving' && '📥 Receiving response...'}
            {!['sending', 'receiving'].includes(pipelineStage) && '⟷ AI API'}
          </motion.div>
          <div className="h-px w-20 bg-gray-700" />
        </div>
      </div>

      {/* Inbound Flow: AI → Demask → User */}
      <div className="flex-1 min-h-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Inbound</span>
          <span className="text-xs text-gray-600">AI → Your view</span>
          {isInboundActive && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-blue-400"
            >
              ● Active
            </motion.span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4 h-[calc(100%-2rem)]">
          <MaskedResponse />
          <div className="relative">
            <MappingTable highlightedMappings={[]} compact />
            {/* Arrow overlay */}
            <div className="absolute -left-4 top-1/2 -translate-y-1/2">
              <FlowArrow direction="right" isActive={pipelineStage === 'receiving'} />
            </div>
            <div className="absolute -right-4 top-1/2 -translate-y-1/2">
              <FlowArrow direction="right" isActive={pipelineStage === 'demasking'} />
            </div>
          </div>
          <FinalResponse />
        </div>
      </div>
    </div>
  )
}
