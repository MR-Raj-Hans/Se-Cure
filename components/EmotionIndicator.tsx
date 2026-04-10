'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { detectEmotion, emotionToColor, emotionToEmoji, type EmotionType } from '@/lib/ai-engine'
import { saveEmotionReading } from '@/lib/emotion-store'
import { loadSettings } from '@/lib/emotion-store'

// ─────────────────────────────────────────────────────────────────────────────
//  EmotionIndicator — Tiny colored dot showing detected emotional state
// ─────────────────────────────────────────────────────────────────────────────

interface EmotionIndicatorProps {
  inputText:    string
  recentMessages: string[]
}

export default function EmotionIndicator({ inputText, recentMessages }: EmotionIndicatorProps) {
  const [emotion,    setEmotion]    = useState<EmotionType>('neutral')
  const [enabled,    setEnabled]    = useState(true)
  const [showTip,    setShowTip]    = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevInput   = useRef('')

  useEffect(() => {
    loadSettings('ai-config').then((cfg: any) => {
      if (cfg?.emotionAwareness === false) setEnabled(false)
    })
  }, [])

  useEffect(() => {
    if (!enabled || !inputText || inputText === prevInput.current) return
    prevInput.current = inputText

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      const messages = [...recentMessages.slice(-4), inputText]
      const result   = await detectEmotion(messages)
      setEmotion(result.emotion)
      if (result.intensity >= 0.4) {
        await saveEmotionReading(result.emotion, result.intensity)
      }
    }, 2000)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [inputText, enabled, recentMessages])

  if (!enabled) return null

  return (
    <div className="relative" onMouseEnter={() => setShowTip(true)} onMouseLeave={() => setShowTip(false)}>
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width:        '8px',
          height:       '8px',
          borderRadius: '50%',
          background:   emotionToColor(emotion),
          boxShadow:    `0 0 6px ${emotionToColor(emotion)}`,
          cursor:       'default',
        }}
      />
      <AnimatePresence>
        {showTip && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute bottom-full right-0 mb-2 px-2 py-1 rounded-lg text-xs whitespace-nowrap z-50"
            style={{
              background:  'var(--bg-surface)',
              border:      '1px solid var(--border-glow)',
              color:       'var(--text-muted)',
              boxShadow:   '0 4px 16px rgba(0,0,0,0.4)',
            }}
          >
            {emotionToEmoji(emotion)} AI detected: {emotion}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
