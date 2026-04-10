'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, MessageSquare } from 'lucide-react'
import MessageBubble from './MessageBubble'
import { type DisplayMessage } from '@/hooks/useMessages'

// ─────────────────────────────────────────────────────────────────────────────
//  ChatWindow — Scrollable message thread with date separators
// ─────────────────────────────────────────────────────────────────────────────

interface ChatWindowProps {
  messages:   DisplayMessage[]
  myAddress:  string
  isLoading?: boolean
}

function groupByDate(messages: DisplayMessage[]) {
  const groups: { date: string; messages: DisplayMessage[] }[] = []

  for (const msg of messages) {
    const dateStr = new Date(msg.timestamp).toLocaleDateString('en-US', {
      weekday: 'long',
      month:   'long',
      day:     'numeric',
    })
    const last = groups[groups.length - 1]
    if (last && last.date === dateStr) {
      last.messages.push(msg)
    } else {
      groups.push({ date: dateStr, messages: [msg] })
    }
  }

  return groups
}

export default function ChatWindow({ messages, myAddress, isLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-8 h-8 rounded-full animate-spin"
            style={{ border: '2px solid rgba(124,92,252,0.2)', borderTopColor: 'var(--accent-1)' }}
          />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Loading messages…
          </p>
        </div>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-4 text-center px-8"
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(124,92,252,0.1)', border: '1px solid var(--border-glow)' }}
          >
            <Lock size={24} style={{ color: 'var(--accent-1)' }} />
          </div>
          <div>
            <h3
              className="font-display font-bold text-lg mb-1"
              style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}
            >
              End-to-End Encrypted
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Messages are encrypted with TweetNaCl before sending.
              <br />No server can read your conversation.
            </p>
          </div>
          <div
            className="text-xs font-mono px-4 py-2 rounded-pill"
            style={{ background: 'rgba(0,229,195,0.08)', color: 'var(--accent-2)', border: '1px solid rgba(0,229,195,0.2)' }}
          >
            Send the first message ↓
          </div>
        </motion.div>
      </div>
    )
  }

  const groups = groupByDate(messages)

  return (
    <div
      className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-1"
      id="chat-window"
    >
      <AnimatePresence initial={false}>
        {groups.map((group) => (
          <div key={group.date} className="flex flex-col gap-1">
            {/* Date separator */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px" style={{ background: 'var(--border-subtle)' }} />
              <span className="text-xs font-mono px-3" style={{ color: 'var(--text-muted)' }}>
                {group.date}
              </span>
              <div className="flex-1 h-px" style={{ background: 'var(--border-subtle)' }} />
            </div>

            {group.messages.map((msg) => (
              <MessageBubble key={String(msg.id)} message={msg} />
            ))}
          </div>
        ))}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  )
}
