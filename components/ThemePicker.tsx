'use client'

import { motion } from 'framer-motion'
import { THEMES } from '@/lib/theme-engine'

// ─────────────────────────────────────────────────────────────────────────────
//  ThemePicker — 4-column grid of 20 theme preview cards
// ─────────────────────────────────────────────────────────────────────────────

interface ThemePickerProps {
  activeTheme: string
  onSelect:    (id: string) => void
}

export default function ThemePicker({ activeTheme, onSelect }: ThemePickerProps) {
  return (
    <div className="glass-panel p-4">
      <div className="grid grid-cols-4 gap-2">
        {THEMES.map((theme) => {
          const isActive = activeTheme === theme.id
          const bg    = theme.vars['--bg-base']
          const a1    = theme.vars['--accent-1']
          const a2    = theme.vars['--accent-2'] ?? a1
          const sent  = theme.vars['--bubble-sent']
          const recvd = theme.vars['--bubble-received']
          const tp    = theme.vars['--text-primary']
          const tm    = theme.vars['--text-muted']
          return (
            <motion.button
              key={theme.id}
              id={`theme-${theme.id}`}
              onClick={() => onSelect(theme.id)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="flex flex-col overflow-hidden transition-all"
              style={{
                width:        '100%',
                height:       '110px',
                borderRadius: '10px',
                border:       isActive ? `2px solid ${a1}` : '2px solid transparent',
                outline:      isActive ? `1px solid ${a1}20` : 'none',
                position:     'relative',
                cursor:       'pointer',
                background:   'transparent',
              }}
            >
              {/* Top: gradient preview + mock bubbles */}
              <div className="flex-1 flex flex-col justify-end p-1.5 gap-1"
                style={{ background: bg }}>
                {/* Gradient band */}
                <div className="absolute inset-x-0 top-0 h-5"
                  style={{ background: `linear-gradient(135deg, ${a1}, ${a2})`, opacity: 0.6 }} />
                {/* Received bubble */}
                <div className="self-start px-1.5 py-0.5 rounded text-[8px] max-w-[70%] truncate"
                  style={{ background: recvd, color: tp, borderRadius: '6px 6px 6px 2px' }}>
                  Hello 👋
                </div>
                {/* Sent bubble */}
                <div className="self-end px-1.5 py-0.5 rounded text-[8px] max-w-[70%] truncate text-white"
                  style={{ background: sent, borderRadius: '6px 6px 2px 6px' }}>
                  Hey! 😊
                </div>
              </div>

              {/* Bottom: name */}
              <div className="flex items-center gap-1 px-1.5 py-1 flex-shrink-0"
                style={{ background: theme.dark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)' }}>
                <span className="text-[8px]">{theme.emoji}</span>
                <span className="text-[8px] truncate font-medium"
                  style={{ color: theme.dark ? '#ffffff' : '#000000' }}>
                  {theme.name}
                </span>
              </div>

              {/* Checkmark overlay */}
              {isActive && (
                <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ background: a1 }}>
                  <span className="text-white text-[8px] font-bold">✓</span>
                </div>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
