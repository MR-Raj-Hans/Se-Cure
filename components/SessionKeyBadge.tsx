'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, Key } from 'lucide-react'
import { type SessionKey } from '@/lib/crypto'

// ─────────────────────────────────────────────────────────────────────────────
//  SessionKeyBadge — Shows session key fingerprint with rotate action
// ─────────────────────────────────────────────────────────────────────────────

interface SessionKeyBadgeProps {
  sessionKey?:   SessionKey | null
  onRotate?:     () => void
}

export default function SessionKeyBadge({ sessionKey, onRotate }: SessionKeyBadgeProps) {
  const [rotating, setRotating] = useState(false)

  const handleRotate = async () => {
    if (!onRotate) return
    setRotating(true)
    onRotate()
    setTimeout(() => setRotating(false), 600)
  }

  if (!sessionKey) {
    return (
      <div
        className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border:     '1px solid var(--border-subtle)',
          color:      'var(--text-muted)',
        }}
      >
        <Key size={10} />
        No session
      </div>
    )
  }

  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
      style={{
        background: 'rgba(124, 92, 252, 0.08)',
        border:     '1px solid rgba(124, 92, 252, 0.2)',
        color:      'var(--accent-1)',
      }}
      title={`Session key fingerprint. Created: ${new Date(sessionKey.createdAt).toLocaleTimeString()}`}
    >
      <Key size={10} />
      <span>#{sessionKey.fingerprint.slice(0, 8)}</span>

      {onRotate && (
        <motion.button
          onClick={handleRotate}
          className="ml-1 opacity-60 hover:opacity-100 transition-opacity"
          whileTap={{ scale: 0.85 }}
          title="Rotate session key"
          id="rotate-session-key-btn"
        >
          <motion.div
            animate={rotating ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 0.5 }}
          >
            <RefreshCw size={10} />
          </motion.div>
        </motion.button>
      )}
    </div>
  )
}
