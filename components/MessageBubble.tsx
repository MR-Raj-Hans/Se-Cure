'use client'

import { motion } from 'framer-motion'
import { Lock, AlertTriangle } from 'lucide-react'
import { type DisplayMessage } from '@/hooks/useMessages'

// ─────────────────────────────────────────────────────────────────────────────
//  MessageBubble — Individual message with encryption badge + session fingerprint
// ─────────────────────────────────────────────────────────────────────────────

interface MessageBubbleProps {
  message: DisplayMessage
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { isMine, text, timestamp, fingerprint, decryptionFailed } = message

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}
    >
      <div
        className="max-w-xs lg:max-w-md xl:max-w-lg"
        style={{ position: 'relative' }}
      >
        {/* Bubble */}
        <div
          className={`px-4 py-3 ${isMine ? 'chat-bubble-sent' : 'chat-bubble-received'}`}
          style={{
            background: decryptionFailed
              ? 'rgba(255, 95, 160, 0.1)'
              : isMine
              ? 'var(--bubble-sent, linear-gradient(135deg, var(--accent-1), #9b7dff))'
              : 'var(--bubble-received, var(--bg-surface))',
            border: decryptionFailed
              ? '1px solid rgba(255, 95, 160, 0.4)'
              : isMine
              ? 'var(--bubble-ghost, none)'
              : 'var(--bubble-ghost, 1px solid var(--border-subtle))',
            boxShadow: isMine && !decryptionFailed
              ? '0 4px 16px rgba(124,92,252,0.2)'
              : 'none',
          }}
        >
          {/* Message text */}
          {decryptionFailed ? (
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} style={{ color: 'var(--accent-3)', flexShrink: 0 }} />
              <p className="text-sm" style={{ color: 'var(--accent-3)' }}>
                {text}
              </p>
            </div>
          ) : (
            <p
              className="text-sm leading-relaxed whitespace-pre-wrap break-words"
              style={{ color: isMine ? 'rgba(255,255,255,0.95)' : 'var(--text-primary)' }}
            >
              {text}
            </p>
          )}

          {/* Footer: timestamp + lock + fingerprint */}
          <div
            className="flex items-center gap-2 mt-1.5"
            style={{ justifyContent: isMine ? 'flex-end' : 'flex-start' }}
          >
            <span title={`Session key: ${fingerprint}`} style={{ display: 'flex', alignItems: 'center' }}>
              <Lock
                size={10}
                style={{ color: isMine ? 'rgba(255,255,255,0.5)' : 'var(--text-muted)' }}
              />
            </span>
            <span
              className="font-mono"
              style={{
                fontSize:   '10px',
                color:      isMine ? 'rgba(255,255,255,0.5)' : 'var(--text-muted)',
              }}
            >
              {formatTime(timestamp)}
            </span>
            {fingerprint && (
              <span
                className="font-mono px-1.5 py-0.5 rounded"
                style={{
                  fontSize:   '9px',
                  color:      isMine ? 'rgba(255,255,255,0.35)' : 'var(--text-muted)',
                  background: 'rgba(255,255,255,0.06)',
                }}
                title={`Session key fingerprint: ${fingerprint}`}
              >
                #{fingerprint.slice(0, 6)}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
