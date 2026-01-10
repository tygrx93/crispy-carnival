// Send button with pipeline execution
import { motion } from 'framer-motion'
import { useConversationStore } from '../../lib/store/conversationStore'
import { useMappingStore } from '../../lib/store/mappingStore'
import { maskText, demaskText } from '../../lib/pii/masker'
import { sendMessage as sendLLMMessage, LLMMessage } from '../../lib/llm'

export function SendButton() {
  const {
    currentInput,
    maskedInput,
    pipelineStage,
    isProcessing,
    isStepMode,
    currentProvider,
    apiKeys,
    messages,
    setDetectedEntities,
    setMaskedInput,
    setRawResponse,
    setDemaskedResponse,
    setPipelineStage,
    setProcessing,
    addMessage,
    advanceStage,
    resetPipeline,
  } = useConversationStore()

  const { addMappings, mappings } = useMappingStore()

  const hasApiKey = !!apiKeys[currentProvider]
  const canSend = currentInput.trim() && hasApiKey && !isProcessing

  const runDetection = () => {
    const result = maskText(currentInput, mappings)
    setDetectedEntities(result.entities)
    setMaskedInput(result.maskedText)
    addMappings(result.mappingsUsed)
    return result
  }

  const runLLMCall = async () => {
    // Build conversation history (masked)
    const history: LLMMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.maskedContent,
    }))

    // Add current message
    history.push({
      role: 'user',
      content: maskedInput,
    })

    const response = await sendLLMMessage(currentProvider, { messages: history }, apiKeys[currentProvider])

    if (response.error) {
      throw new Error(response.error)
    }

    return response.content
  }

  const runDemasking = (rawResponse: string) => {
    return demaskText(rawResponse, mappings)
  }

  const handleSend = async () => {
    if (!canSend) return

    setProcessing(true)

    try {
      // Stage 1: Detection
      setPipelineStage('detecting')
      const detectionResult = runDetection()

      if (isStepMode) {
        setPipelineStage('masking')
        return
      }

      // Stage 2: Masking (already done in detection)
      setPipelineStage('masking')
      await new Promise((r) => setTimeout(r, 300)) // Visual delay

      // Stage 3: Sending
      setPipelineStage('sending')

      // Stage 4: Receiving
      const rawResponse = await runLLMCall()
      setRawResponse(rawResponse)
      setPipelineStage('receiving')
      await new Promise((r) => setTimeout(r, 300))

      // Stage 5: De-masking
      setPipelineStage('demasking')
      const finalResponse = runDemasking(rawResponse)
      setDemaskedResponse(finalResponse)
      await new Promise((r) => setTimeout(r, 300))

      // Stage 6: Complete
      setPipelineStage('complete')

      // Add messages to history
      addMessage({
        id: `user-${Date.now()}`,
        role: 'user',
        content: currentInput,
        maskedContent: detectionResult.maskedText,
        timestamp: Date.now(),
      })

      addMessage({
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: finalResponse,
        maskedContent: rawResponse,
        timestamp: Date.now(),
        model: currentProvider,
      })
    } catch (error) {
      console.error('Pipeline error:', error)
      setRawResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setDemaskedResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setPipelineStage('complete')
    } finally {
      setProcessing(false)
    }
  }

  const handleAdvanceStep = async () => {
    if (!isStepMode) return

    const stages = ['masking', 'sending', 'receiving', 'demasking', 'complete']
    const currentIndex = stages.indexOf(pipelineStage)

    if (pipelineStage === 'masking') {
      // Move to sending
      setPipelineStage('sending')
      setProcessing(true)

      // Actually send
      try {
        const rawResponse = await runLLMCall()
        setRawResponse(rawResponse)
        setPipelineStage('receiving')
      } catch (error) {
        setRawResponse(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
        setPipelineStage('receiving')
      }
      setProcessing(false)
    } else if (pipelineStage === 'receiving') {
      // Move to demasking
      const { rawResponse } = useConversationStore.getState()
      const finalResponse = runDemasking(rawResponse)
      setDemaskedResponse(finalResponse)
      setPipelineStage('demasking')
    } else if (pipelineStage === 'demasking') {
      // Complete and add to history
      const { currentInput, maskedInput, rawResponse, demaskedResponse } = useConversationStore.getState()

      addMessage({
        id: `user-${Date.now()}`,
        role: 'user',
        content: currentInput,
        maskedContent: maskedInput,
        timestamp: Date.now(),
      })

      addMessage({
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: demaskedResponse,
        maskedContent: rawResponse,
        timestamp: Date.now(),
        model: currentProvider,
      })

      setPipelineStage('complete')
    } else if (pipelineStage === 'complete') {
      // Reset for new message
      resetPipeline()
    }
  }

  const handleNewMessage = () => {
    resetPipeline()
  }

  // Determine button state
  if (pipelineStage === 'complete') {
    return (
      <button onClick={handleNewMessage} className="btn btn-primary">
        ✓ New Message
      </button>
    )
  }

  if (isStepMode && pipelineStage !== 'input') {
    return (
      <motion.button
        onClick={handleAdvanceStep}
        className="btn bg-purple-600 hover:bg-purple-500 text-white"
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 1, repeat: Infinity }}
        disabled={isProcessing}
      >
        {isProcessing ? 'Processing...' : `Next Step →`}
      </motion.button>
    )
  }

  return (
    <button
      onClick={handleSend}
      disabled={!canSend}
      className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isProcessing ? (
        <span className="flex items-center gap-2">
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            ⟳
          </motion.span>
          Processing...
        </span>
      ) : !hasApiKey ? (
        '🔑 Add API Key'
      ) : (
        'Send with Privacy Guard →'
      )}
    </button>
  )
}
