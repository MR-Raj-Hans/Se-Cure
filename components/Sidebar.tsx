'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, MessageSquare, X, Loader2 } from 'lucide-react'
import AddressAvatar from './AddressAvatar'
import { type ContactRecord } from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  Sidebar — Contact list with search, unread counts, active highlight
// ─────────────────────────────────────────────────────────────────────────────

interface SidebarContact extends ContactRecord {
  lastMessage?:   string
  lastMessageAt?: number
  unreadCount?:   number
}

interface SidebarProps {
  contacts:     SidebarContact[]
  activeAddress?: string
  isLoading?:   boolean
}

function formatTime(ts?: number): string {
  if (!ts) return ''
  const d = new Date(ts)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  if (isToday) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`
}

export default function Sidebar({ contacts, activeAddress, isLoading }: SidebarProps) {
  const router   = useRouter()
  const pathname = usePathname()
  const [search,     setSearch]     = useState('')
  const [newChatAddr, setNewChatAddr] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)

  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.address.toLowerCase().includes(q) ||
      (c.nickname?.toLowerCase().includes(q) ?? false)
    )
  })

  const handleStartChat = () => {
    if (!newChatAddr.trim()) return
    const addr = newChatAddr.trim()
    setShowNewChat(false)
    setNewChatAddr('')
    router.push(`/chat/${addr}`)
  }

  return (
    <aside
      className="flex flex-col h-full"
      style={{
        width:          '280px',
        flexShrink:     0,
        background:     'var(--bg-surface)',
        borderRight:    '1px solid var(--border-glow)',
        overflow:       'hidden',
      }}
    >
      {/* Header */}
      <div className="px-4 pt-5 pb-4 flex flex-col gap-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
            Messages
          </h2>
          <button
            onClick={() => setShowNewChat(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-body font-medium transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, var(--accent-1), #9b7dff)',
              color:      'white',
              boxShadow:  '0 0 16px var(--accent-1-glow)',
            }}
            id="new-chat-btn"
          >
            <Plus size={13} /> New Chat
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            className="glass-input w-full pl-8 pr-3 py-2 text-sm"
            placeholder="Search contacts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="sidebar-search"
          />
        </div>
      </div>

      {/* New Chat modal */}
      <AnimatePresence>
        {showNewChat && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-4 py-3 flex flex-col gap-2"
            style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(124,92,252,0.05)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Enter wallet address
              </span>
              <button onClick={() => setShowNewChat(false)}>
                <X size={14} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>
            <input
              className="glass-input w-full px-3 py-2 text-xs font-mono"
              placeholder="0x…"
              value={newChatAddr}
              onChange={(e) => setNewChatAddr(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStartChat()}
              id="new-chat-address-input"
              autoFocus
            />
            <button
              className="btn-primary py-2 text-xs rounded-input"
              onClick={handleStartChat}
              disabled={!newChatAddr.trim()}
              id="start-chat-btn"
            >
              Start Conversation
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin" style={{ color: 'var(--text-muted)' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center gap-3">
            <MessageSquare size={28} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {search ? 'No contacts found' : 'No conversations yet.\nClick "New Chat" to start.'}
            </p>
          </div>
        ) : (
          filtered.map((contact) => {
            const isActive = contact.address.toLowerCase() === activeAddress?.toLowerCase()
            return (
              <motion.button
                key={contact.address}
                whileHover={{ x: 2 }}
                transition={{ duration: 0.15 }}
                onClick={() => router.push(`/chat/${contact.address}`)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-200 ${isActive ? 'chat-row-active' : ''}`}
                style={{
                  borderBottom: '1px solid var(--border-subtle)',
                  background:   isActive ? 'var(--accent-1-subtle)' : 'transparent',
                  borderLeft:   isActive ? '2px solid var(--accent-1)' : '2px solid transparent',
                }}
                id={`contact-${contact.address.slice(0, 8)}`}
              >
                <AddressAvatar address={contact.address} size="md" />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm font-medium font-mono truncate"
                      style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-primary)' }}
                    >
                      {contact.nickname || truncateAddress(contact.address)}
                    </span>
                    <span className="text-xs flex-shrink-0 ml-2" style={{ color: 'var(--text-muted)' }}>
                      {formatTime(contact.lastMessageAt || contact.lastSeen)}
                    </span>
                  </div>

                  {contact.lastMessage && (
                    <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {contact.lastMessage}
                    </p>
                  )}
                </div>

                {(contact.unreadCount ?? 0) > 0 && (
                  <span className="unread-badge flex-shrink-0">
                    {contact.unreadCount}
                  </span>
                )}
              </motion.button>
            )
          })
        )}
      </div>
    </aside>
  )
}
