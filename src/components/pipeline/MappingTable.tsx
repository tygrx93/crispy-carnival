// Live table showing PII ↔ placeholder mappings
import { motion, AnimatePresence } from 'framer-motion'
import { PIIMapping, PII_COLORS, PII_LABELS, PIIType } from '../../lib/types'
import { useMappingStore } from '../../lib/store/mappingStore'

interface MappingTableProps {
  highlightedMappings?: PIIMapping[]
  compact?: boolean
}

export function MappingTable({ highlightedMappings = [], compact = false }: MappingTableProps) {
  const { mappings, clearAll } = useMappingStore()

  const highlightedIds = new Set(highlightedMappings.map(m => m.id))

  // Group mappings by type
  const groupedMappings = mappings.reduce((acc, mapping) => {
    if (!acc[mapping.type]) {
      acc[mapping.type] = []
    }
    acc[mapping.type].push(mapping)
    return acc
  }, {} as Record<PIIType, PIIMapping[]>)

  if (mappings.length === 0) {
    return (
      <div className="panel h-full flex flex-col">
        <div className="panel-header">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          PII Mapping Table
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          No mappings yet. Enter text with PII to see mappings appear here.
        </div>
      </div>
    )
  }

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-header justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          PII Mapping Table
          <span className="text-gray-600">({mappings.length})</span>
        </div>
        <button
          onClick={clearAll}
          className="text-xs text-red-400 hover:text-red-300 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="text-left text-gray-400 border-b border-gray-700">
              <th className="pb-2 font-medium">Original</th>
              <th className="pb-2 font-medium">Type</th>
              <th className="pb-2 font-medium">Placeholder</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {Object.entries(groupedMappings).map(([type, typeMappings]) =>
                typeMappings.map((mapping) => {
                  const isHighlighted = highlightedIds.has(mapping.id)
                  const colorClass = PII_COLORS[mapping.type]

                  return (
                    <motion.tr
                      key={mapping.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        backgroundColor: isHighlighted ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                      }}
                      exit={{ opacity: 0, x: 10 }}
                      className="border-b border-gray-800"
                    >
                      <td className="py-2 pr-2">
                        <span className={`pii-highlight ${colorClass} text-xs`}>
                          {compact && mapping.original.length > 20
                            ? mapping.original.slice(0, 20) + '...'
                            : mapping.original}
                        </span>
                      </td>
                      <td className="py-2 pr-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded bg-gray-800 text-${colorClass.replace('pii-', 'pii-')}`}>
                          {PII_LABELS[mapping.type]}
                        </span>
                      </td>
                      <td className="py-2 font-mono text-xs text-gray-300">
                        {mapping.placeholder}
                      </td>
                    </motion.tr>
                  )
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-800 text-xs text-gray-500">
        Mappings persist for this session
      </div>
    </div>
  )
}
