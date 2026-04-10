'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { emotionToEmoji, type EmotionType, type EmotionResult } from '@/lib/ai-engine'
import BreathingModal from './BreathingModal'
import JournalModal from './JournalModal'

// ─────────────────────────────────────────────────────────────────────────────
//  MoodSuggestionCard — Frosted glass card above message input (action=suggest)
// ─────────────────────────────────────────────────────────────────────────────

interface MoodSuggestionCardProps {
  result:   EmotionResult
  onDismiss: () => void
}

export default function MoodSuggestionCard({ result, onDismiss }: MoodSuggestionCardProps) {
  const [joke,       setJoke]       = useState<string | null>(null)
  const [loadingJoke, setLoadingJoke] = useState(false)
  const [showBreathe, setShowBreathe] = useState(false)
  const [showJournal, setShowJournal] = useState(false)

  const fetchJoke = async () => {
    setLoadingJoke(true)
    try {
      const res  = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emotion: result.emotion }),
      })
      const data = await res.json() as { joke: string }
      setJoke(data.joke)
    } finally {
      setLoadingJoke(false)
    }
  }

  const openMusic = () => {
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent('calming music playlist')}`, '_blank')
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="mx-3 mb-2 p-4 rounded-2xl flex flex-col gap-3"
        style={{
          background:     'rgba(17,17,28,0.85)',
          backdropFilter: 'blur(20px)',
          border:         '1px solid',
          borderImage:    'linear-gradient(135deg, var(--accent-1), var(--accent-2)) 1',
          borderRadius:   '16px',
          boxShadow:      '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{emotionToEmoji(result.emotion)}</span>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Hey, I noticed you might be feeling <span style={{ color: 'var(--accent-1)' }}>{result.emotion}</span>.
              </p>
              {result.suggestion && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{result.suggestion}</p>
              )}
            </div>
          </div>
          <button onClick={onDismiss} className="flex-shrink-0 p-1 rounded-lg hover:opacity-70 transition-opacity"
            style={{ color: 'var(--text-muted)' }} id="mood-card-dismiss">
            <X size={14} />
          </button>
        </div>

        {/* Joke display */}
        <AnimatePresence>
          {joke && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}
              className="px-3 py-2 rounded-xl text-xs" style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)' }}>
              {joke}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick actions */}
        <div className="flex gap-2 flex-wrap">
          {[
            { id: 'mood-music',   icon: '🎵', label: 'Music',    action: openMusic },
            { id: 'mood-breathe', icon: '🌬️', label: 'Breathe', action: () => setShowBreathe(true) },
            { id: 'mood-joke',    icon: '😊', label: 'Joke',    action: fetchJoke },
            { id: 'mood-journal', icon: '💭', label: 'Journal', action: () => setShowJournal(true) },
          ].map((btn) => (
            <button key={btn.id} id={btn.id} onClick={btn.action}
              disabled={btn.id === 'mood-joke' && loadingJoke}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
              style={{
                background: 'rgba(124,92,252,0.12)',
                border:     '1px solid rgba(124,92,252,0.25)',
                color:      'var(--accent-1)',
              }}>
              <span>{btn.icon}</span>
              <span>{loadingJoke && btn.id === 'mood-joke' ? '...' : btn.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {showBreathe && <BreathingModal onClose={() => setShowBreathe(false)} />}
        {showJournal && <JournalModal  onClose={() => setShowJournal(false)} />}
      </AnimatePresence>
    </>
  )
}
