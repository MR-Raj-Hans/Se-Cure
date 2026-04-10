'use client'

import { motion } from 'framer-motion'
import { MessageSquare, Shield, Zap } from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
//  Chat Index Page — Welcome state when no conversation selected
// ─────────────────────────────────────────────────────────────────────────────

export default function ChatPage() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-6 text-center max-w-sm px-8"
      >
        {/* Central icon */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center"
          style={{
            background:  'linear-gradient(135deg, rgba(124,92,252,0.15), rgba(0,229,195,0.1))',
            border:      '1px solid var(--border-glow)',
            boxShadow:   '0 0 40px rgba(124,92,252,0.1)',
          }}
        >
          <MessageSquare size={36} style={{ color: 'var(--accent-1)' }} />
        </div>

        <div>
          <h2
            className="font-display font-bold text-2xl mb-2 gradient-text"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            Select a Conversation
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Choose a contact from the sidebar or start a new encrypted conversation with any wallet address.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-col gap-2 w-full">
          {[
            { icon: Shield, text: 'TweetNaCl X25519 Encryption', color: 'var(--accent-1)' },
            { icon: Zap,    text: 'XMTP P2P Transport',          color: 'var(--accent-2)' },
            { icon: MessageSquare, text: 'Zero Server Messaging', color: 'var(--accent-3)' },
          ].map(({ icon: Icon, text, color }) => (
            <div
              key={text}
              className="flex items-center gap-3 px-4 py-3 rounded-input text-sm"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border:     '1px solid var(--border-subtle)',
                color:      'var(--text-muted)',
              }}
            >
              <Icon size={14} style={{ color, flexShrink: 0 }} />
              {text}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
