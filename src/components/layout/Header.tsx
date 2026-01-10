// App header with controls
import { useState } from 'react'
import { ModelSelector } from '../controls/ModelSelector'
import { DemoControls } from '../controls/DemoControls'
import { SendButton } from '../controls/SendButton'
import { ApiKeyModal } from '../controls/ApiKeyModal'
import { useConversationStore } from '../../lib/store/conversationStore'

export function Header() {
  const [showApiKeys, setShowApiKeys] = useState(false)
  const { pipelineStage } = useConversationStore()

  return (
    <>
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-100">PII Guard</h1>
              <p className="text-xs text-gray-500">Privacy Middleware for AI Chat</p>
            </div>
          </div>

          {/* Model Selector */}
          <ModelSelector />

          {/* Pipeline Stage Indicator */}
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-gray-500">Stage: </span>
              <span className={`font-medium ${
                pipelineStage === 'input' ? 'text-gray-400' :
                pipelineStage === 'complete' ? 'text-green-400' :
                'text-blue-400'
              }`}>
                {pipelineStage.charAt(0).toUpperCase() + pipelineStage.slice(1)}
              </span>
            </div>
            <SendButton />
          </div>
        </div>

        {/* Demo Controls Row */}
        <div className="mt-4 pt-4 border-t border-gray-800">
          <DemoControls onOpenApiKeys={() => setShowApiKeys(true)} />
        </div>
      </header>

      <ApiKeyModal isOpen={showApiKeys} onClose={() => setShowApiKeys(false)} />
    </>
  )
}
