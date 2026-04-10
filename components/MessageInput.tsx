'use client'

import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, ShieldAlert } from 'lucide-react'
import { moderateMessage, detectEmotion, type EmotionResult, type ModerationCategory } from '@/lib/ai-engine'
import { saveEmotionReading, loadSettings } from '@/lib/emotion-store'
import EmotionIndicator from '@/components/EmotionIndicator'
import MoodSuggestionCard from '@/components/MoodSuggestionCard'
import EmergencyModal from '@/components/EmergencyModal'

// ─────────────────────────────────────────────────────────────────────────────
//  MessageInput — Auto-resize textarea + emotion detection + moderation
// ─────────────────────────────────────────────────────────────────────────────

interface MessageInputProps {
  onSend:         (text: string) => Promise<void> | void
  isSending?:     boolean
  disabled?:      boolean
  placeholder?:   string
  recentMessages?: string[]
}

export default function MessageInput({
  onSend,
  isSending    = false,
  disabled     = false,
  placeholder  = 'Type an encrypted message…',
  recentMessages = [],
}: MessageInputProps) {
  const [text,          setText]          = useState('')
  const [blocked,       setBlocked]       = useState<string | null>(null)
  const [emotionResult, setEmotionResult] = useState<EmotionResult | null>(null)
  const [showMoodCard,  setShowMoodCard]  = useState(false)
  const [showEmergency, setShowEmergency] = useState(false)
  const [aiEnabled,     setAiEnabled]     = useState(true)
  const [blockedWords,  setBlockedWords]  = useState<string[]>([])
  const [categories,    setCategories]    = useState<ModerationCategory[]>([
    'hate_speech', 'explicit', 'violence', 'spam', 'phishing',
  ])
  const [trustedContact, setTrustedContact] = useState('')
  const textareaRef    = useRef<HTMLTextAreaElement>(null)
  const emotionTimer   = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load AI settings
  useEffect(() => {
    loadSettings('ai-config').then((cfg: any) => {
      if (!cfg) return
      if (cfg.moderationEnabled === false) setAiEnabled(false)
      if (Array.isArray(cfg.categoriesEnabled)) setCategories(cfg.categoriesEnabled as ModerationCategory[])
      if (cfg.trustedContact) setTrustedContact(cfg.trustedContact)
    })
    loadSettings('blocked-words').then((b) => { if (Array.isArray(b)) setBlockedWords(b as string[]) })
  }, [])

  const canSend = text.trim().length > 0 && !isSending && !disabled

  const runEmotionDetect = useCallback(async (inputText: string) => {
    if (!aiEnabled || !inputText.trim()) return
    const msgs = [...recentMessages.slice(-4), inputText]
    const result = await detectEmotion(msgs)
    setEmotionResult(result)
    if (result.action === 'suggest') {
      setShowMoodCard(true)
      setShowEmergency(false)
    } else if (result.action === 'alert' || result.action === 'emergency') {
      setShowEmergency(true)
      setShowMoodCard(false)
      await saveEmotionReading(result.emotion, result.intensity)
    } else {
      setShowMoodCard(false)
      setShowEmergency(false)
    }
  }, [aiEnabled, recentMessages])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setText(val)
    // Auto-resize
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`
    // Clear any existing moderation warning
    setBlocked(null)
    // Debounced emotion detection (2000ms)
    if (emotionTimer.current) clearTimeout(emotionTimer.current)
    emotionTimer.current = setTimeout(() => runEmotionDetect(val), 2000)
  }

  const handleSend = async () => {
    if (!canSend) return
    const msg = text.trim()

    // Run moderation before sending
    if (aiEnabled && msg) {
      const modResult = await moderateMessage(msg, blockedWords, categories)
      if (modResult.flagged) {
        setBlocked(modResult.reason ?? `Blocked: ${modResult.category}`)
        return
      }
    }

    setText('')
    setBlocked(null)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    await onSend(msg)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col flex-shrink-0">
      {/* Mood suggestion card */}
      <AnimatePresence>
        {showMoodCard && emotionResult && emotionResult.action === 'suggest' && (
          <MoodSuggestionCard result={emotionResult} onDismiss={() => setShowMoodCard(false)} />
        )}
      </AnimatePresence>

      {/* Moderation warning banner */}
      <AnimatePresence>
        {blocked && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 px-4 py-2.5 text-sm"
            style={{ background: 'rgba(239,68,68,0.08)', borderTop: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
            <ShieldAlert size={14} />
            <span>{blocked}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input row */}
      <div className="flex items-end gap-3 px-4 py-4"
        style={{ borderTop: '1px solid var(--border-glow)', background: 'var(--bg-glass)', backdropFilter: 'blur(16px)' }}>
        {/* Textarea wrapper */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            className="glass-input w-full px-4 py-3 text-sm resize-none leading-relaxed pr-16"
            placeholder={placeholder}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            id="message-input"
            style={{ maxHeight: '160px', lineHeight: '1.5', fontSize: 'var(--font-size-base, 15px)' }}
          />
          {/* Bottom-right hints */}
          <div className="absolute bottom-2 right-3 flex items-center gap-2">
            <EmotionIndicator inputText={text} recentMessages={recentMessages} />
            <span className="text-xs font-mono" style={{ color: 'var(--text-muted)', opacity: 0.4, fontSize: '10px' }}>
              ⏎ send
            </span>
          </div>
        </div>

        {/* Send button */}
        <motion.button
          whileHover={canSend ? { scale: 1.05 } : {}}
          whileTap={canSend ? { scale: 0.95 } : {}}
          onClick={handleSend}
          disabled={!canSend}
          className="btn-primary flex items-center justify-center"
          style={{ width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0, opacity: canSend ? 1 : 0.4 }}
          id="send-message-btn">
          {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </motion.button>
      </div>

      {/* Emergency modal */}
      <AnimatePresence>
        {showEmergency && emotionResult && (
          <EmergencyModal
            result={emotionResult}
            onClose={() => setShowEmergency(false)}
            trustedContact={trustedContact || undefined}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
