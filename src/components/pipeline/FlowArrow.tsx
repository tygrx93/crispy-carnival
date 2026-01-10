// Animated arrow showing data flow between panels
import { motion } from 'framer-motion'

interface FlowArrowProps {
  direction: 'down' | 'right'
  isActive?: boolean
  label?: string
}

export function FlowArrow({ direction, isActive = false, label }: FlowArrowProps) {
  const isDown = direction === 'down'

  return (
    <div className={`flex ${isDown ? 'flex-col' : ''} items-center justify-center ${isDown ? 'py-2' : 'px-2'}`}>
      {label && (
        <span className="text-xs text-gray-500 mb-1">{label}</span>
      )}
      <motion.div
        className={`flex ${isDown ? 'flex-col' : ''} items-center`}
        animate={{
          opacity: isActive ? 1 : 0.3,
        }}
      >
        {/* Arrow line */}
        <motion.div
          className={`${isDown ? 'w-0.5 h-4' : 'w-4 h-0.5'} bg-gradient-to-${isDown ? 'b' : 'r'} from-blue-500 to-green-500`}
          animate={{
            scaleY: isActive && isDown ? [1, 1.2, 1] : 1,
            scaleX: isActive && !isDown ? [1, 1.2, 1] : 1,
          }}
          transition={{
            duration: 0.6,
            repeat: isActive ? Infinity : 0,
            ease: 'easeInOut',
          }}
        />

        {/* Arrow head */}
        <motion.svg
          viewBox="0 0 12 12"
          className={`${isDown ? 'w-3 h-3' : 'w-3 h-3'} text-green-500`}
          animate={{
            y: isActive && isDown ? [0, 2, 0] : 0,
            x: isActive && !isDown ? [0, 2, 0] : 0,
          }}
          transition={{
            duration: 0.6,
            repeat: isActive ? Infinity : 0,
            ease: 'easeInOut',
          }}
        >
          {isDown ? (
            <path
              d="M2 4 L6 8 L10 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M4 2 L8 6 L4 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </motion.svg>
      </motion.div>
    </div>
  )
}
