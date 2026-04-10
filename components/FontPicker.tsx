'use client'

import { motion } from 'framer-motion'
import { FONT_COMBOS } from '@/lib/theme-engine'

// ─────────────────────────────────────────────────────────────────────────────
//  FontPicker — 8 font combo preview cards
// ─────────────────────────────────────────────────────────────────────────────

interface FontPickerProps {
  activeFont: string
  onSelect:   (id: string) => void
}

export default function FontPicker({ activeFont, onSelect }: FontPickerProps) {
  return (
    <div className="glass-panel p-4">
      <div className="grid grid-cols-2 gap-2">
        {FONT_COMBOS.map((combo) => {
          const isActive = activeFont === combo.id
          return (
            <motion.button
              key={combo.id}
              id={`font-${combo.id}`}
              onClick={() => onSelect(combo.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex flex-col gap-1 p-3 rounded-xl text-left transition-all"
              style={{
                border:     isActive ? '2px solid var(--accent-1)' : '2px solid var(--border-subtle)',
                background: isActive ? 'var(--accent-1-subtle, rgba(124,92,252,0.08))' : 'rgba(255,255,255,0.02)',
                cursor:     'pointer',
              }}
            >
              {/* Display font preview */}
              <span className="text-base font-bold truncate"
                style={{
                  fontFamily: `'${combo.display}', system-ui, sans-serif`,
                  color:      isActive ? 'var(--accent-1)' : 'var(--text-primary)',
                }}>
                {combo.name}
              </span>
              {/* Body font preview */}
              <span className="text-[10px] truncate"
                style={{
                  fontFamily: `'${combo.body}', system-ui, sans-serif`,
                  color:      'var(--text-muted)',
                }}>
                {combo.display} / {combo.body}
              </span>
              <span className="text-[10px] mt-0.5 truncate"
                style={{
                  fontFamily: `'${combo.body}', system-ui, sans-serif`,
                  color:      'var(--text-muted)',
                  opacity:    0.7,
                }}>
                The quick brown fox
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
