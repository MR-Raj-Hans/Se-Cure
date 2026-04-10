'use client'

import { motion } from 'framer-motion'
import { BUBBLE_STYLES } from '@/lib/theme-engine'

// ─────────────────────────────────────────────────────────────────────────────
//  ChatBubbleDesign — 5 bubble style preview cards
// ─────────────────────────────────────────────────────────────────────────────

interface ChatBubbleDesignProps {
  activeBubble: string
  onSelect:     (id: string) => void
}

export default function ChatBubbleDesign({ activeBubble, onSelect }: ChatBubbleDesignProps) {
  return (
    <div className="glass-panel p-4">
      <div className="grid grid-cols-5 gap-2">
        {BUBBLE_STYLES.map((style) => {
          const isActive = activeBubble === style.id
          return (
            <motion.button
              key={style.id}
              id={`bubble-${style.id}`}
              onClick={() => onSelect(style.id)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex flex-col items-center gap-2 p-2 rounded-xl transition-all"
              style={{
                border:     isActive ? '2px solid var(--accent-1)' : '2px solid var(--border-subtle)',
                background: isActive ? 'var(--accent-1-subtle, rgba(124,92,252,0.08))' : 'rgba(255,255,255,0.02)',
                cursor:     'pointer',
              }}
            >
              {/* Mock chat bubbles */}
              <div className="w-full flex flex-col gap-1 py-1">
                {/* Received */}
                <div className="self-start px-2 py-1 text-[9px]"
                  style={{
                    background:   style.ghost ? 'transparent' : 'var(--bubble-received, #1a1a26)',
                    border:       style.ghost ? '1px solid var(--accent-1)' : 'none',
                    borderRadius: style.borderRadius.replace('18px 18px 4px 18px', '4px 18px 18px 18px'), // flip for received
                    color:        style.ghost ? 'var(--accent-1)' : 'var(--text-primary)',
                    maxWidth:     '80%',
                  }}>
                  Hi 👋
                </div>
                {/* Sent */}
                <div className="self-end px-2 py-1 text-[9px] text-white"
                  style={{
                    background:   style.ghost ? 'transparent' : 'var(--accent-1)',
                    border:       style.ghost ? '1px solid var(--accent-1)' : 'none',
                    borderRadius: style.borderRadius,
                    color:        style.ghost ? 'var(--accent-1)' : 'white',
                    maxWidth:     '80%',
                  }}>
                  Hey!
                </div>
              </div>
              <span className="text-[9px] font-medium"
                style={{ color: isActive ? 'var(--accent-1)' : 'var(--text-muted)' }}>
                {style.name}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
