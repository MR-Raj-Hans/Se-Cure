'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Trash2 } from 'lucide-react'
import { saveJournalEntry, getJournalEntries, deleteJournalEntry, type JournalEntry } from '@/lib/emotion-store'

// ─────────────────────────────────────────────────────────────────────────────
//  JournalModal — Private local journal (IndexedDB only)
// ─────────────────────────────────────────────────────────────────────────────

interface JournalModalProps {
  onClose: () => void
}

export default function JournalModal({ onClose }: JournalModalProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [text,    setText]    = useState('')
  const [saving,  setSaving]  = useState(false)
  const [view,    setView]    = useState<'list' | 'new'>('list')

  useEffect(() => {
    getJournalEntries().then(setEntries)
  }, [])

  const save = async () => {
    if (!text.trim()) return
    setSaving(true)
    await saveJournalEntry(text.trim())
    setText('')
    const updated = await getJournalEntries()
    setEntries(updated)
    setSaving(false)
    setView('list')
  }

  const remove = async (id: number) => {
    await deleteJournalEntry(id)
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <motion.div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="glass-panel flex flex-col w-full max-w-lg mx-4 mb-4 sm:mb-0 overflow-hidden"
        style={{ maxHeight: '70vh', minHeight: '360px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <span className="text-lg">💭</span>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Private Journal</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView(view === 'new' ? 'list' : 'new')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all hover:scale-105"
              style={{ background: 'var(--accent-1-subtle, rgba(124,92,252,0.1))', color: 'var(--accent-1)', border: '1px solid var(--accent-1-border, rgba(124,92,252,0.3))' }}>
              <Plus size={12} /> New Entry
            </button>
            <button onClick={onClose} className="p-1 rounded-lg hover:opacity-70" style={{ color: 'var(--text-muted)' }} id="journal-close">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          <AnimatePresence mode="wait">
            {view === 'new' ? (
              <motion.div key="new" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col gap-3">
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  🔒 Your journal is 100% private and stored only on this device.
                </p>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="What's on your mind today? There's no judgment here..."
                  rows={6}
                  autoFocus
                  className="glass-input w-full px-4 py-3 text-sm resize-none"
                  id="journal-textarea"
                />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setView('list')} className="px-4 py-2 rounded-xl text-sm"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                    Cancel
                  </button>
                  <button onClick={save} disabled={!text.trim() || saving}
                    className="btn-primary px-4 py-2 text-sm disabled:opacity-50" id="journal-save">
                    {saving ? 'Saving...' : 'Save Entry'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col gap-2">
                {entries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2">
                    <span className="text-4xl">📓</span>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No entries yet</p>
                    <p className="text-xs text-center" style={{ color: 'var(--text-muted)', maxWidth: '200px' }}>
                      Start journaling — it's just for you.
                    </p>
                  </div>
                ) : entries.map((entry) => (
                  <div key={entry.id} className="p-3 rounded-xl group relative"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                          {new Date(entry.timestamp).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text-primary)' }}>
                          {entry.text}
                        </p>
                      </div>
                      <button onClick={() => entry.id !== undefined && remove(entry.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:scale-110"
                        style={{ color: 'var(--accent-3)', flexShrink: 0 }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
