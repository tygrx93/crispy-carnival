// Main App component
import { useEffect, useState } from 'react'
import { Header } from './components/layout/Header'
import { PipelineView } from './components/layout/PipelineView'
import { ConversationHistory } from './components/layout/ConversationHistory'
import { useMappingStore } from './lib/store/mappingStore'

function App() {
  const { loadFromStorage } = useMappingStore()
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    loadFromStorage()
  }, [])

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-gray-100">
      <Header />

      <div className="flex-1 flex min-h-0">
        {/* Main Pipeline View */}
        <main className="flex-1 min-w-0">
          <PipelineView />
        </main>

        {/* History Sidebar Toggle */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-8 bg-gray-900 border-l border-gray-800 flex items-center justify-center
                     text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
        >
          <span className={`transform transition-transform ${showHistory ? 'rotate-180' : ''}`}>
            ◀
          </span>
        </button>

        {/* Conversation History Sidebar */}
        {showHistory && (
          <aside className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
            <div className="p-4 border-b border-gray-800">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                Conversation History
              </h2>
            </div>
            <div className="flex-1 min-h-0">
              <ConversationHistory />
            </div>
          </aside>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 px-6 py-2 text-xs text-gray-500 flex items-center justify-between">
        <div>
          PII Guard MVP — Privacy middleware for AI conversations
        </div>
        <div className="flex items-center gap-4">
          <span>🔒 All PII mappings stored locally</span>
          <span>|</span>
          <span>Real PII never sent to AI</span>
        </div>
      </footer>
    </div>
  )
}

export default App
