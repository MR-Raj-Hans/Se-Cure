'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
//  BreathingModal — 4-7-8 breathing exercise animation
// ─────────────────────────────────────────────────────────────────────────────

type Phase = 'inhale' | 'hold' | 'exhale' | 'rest'

const PHASES: { phase: Phase; duration: number; label: string; color: string }[] = [
  { phase: 'inhale', duration: 4, label: 'Inhale',     color: '#34d399' },
  { phase: 'hold',   duration: 7, label: 'Hold',       color: '#818cf8' },
  { phase: 'exhale', duration: 8, label: 'Exhale',     color: '#60a5fa' },
  { phase: 'rest',   duration: 1, label: 'Rest...',    color: '#94a3b8' },
]

interface BreathingModalProps {
  onClose: () => void
}

export default function BreathingModal({ onClose }: BreathingModalProps) {
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [counter,  setCounter]  = useState(PHASES[0].duration)
  const [running,  setRunning]  = useState(true)
  const [cycles,   setCycles]   = useState(0)

  const current = PHASES[phaseIdx]

  useEffect(() => {
    if (!running) return
    if (counter <= 0) {
      const next = (phaseIdx + 1) % PHASES.length
      setPhaseIdx(next)
      setCounter(PHASES[next].duration)
      if (next === 0) setCycles((c) => c + 1)
      return
    }
    const id = setTimeout(() => setCounter((c) => c - 1), 1000)
    return () => clearTimeout(id)
  }, [counter, running, phaseIdx])

  const circleScale = current.phase === 'inhale' ? 1.5 :
                      current.phase === 'hold'   ? 1.5 :
                      current.phase === 'exhale' ? 1.0 : 1.0

  return (
    <motion.div className="fixed inset-0 z-[300] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-panel p-8 flex flex-col items-center gap-6 max-w-sm w-full mx-4"
        style={{ textAlign: 'center' }}>
        <div className="flex items-center justify-between w-full">
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>4-7-8 Breathing</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:opacity-70" style={{ color: 'var(--text-muted)' }} id="breathe-close">
            <X size={16} />
          </button>
        </div>

        {/* Breathing circle */}
        <div className="relative flex items-center justify-center" style={{ width: '180px', height: '180px' }}>
          {/* Ripple rings */}
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="absolute rounded-full"
              style={{ width: '100%', height: '100%', border: `1px solid ${current.color}`, opacity: 0.2 - i * 0.05 }}
              animate={{ scale: running ? [1, 1.3 + i * 0.1] : 1, opacity: running ? [0.15, 0] : 0 }}
              transition={{ duration: current.duration, repeat: Infinity, ease: 'easeOut', delay: i * 0.3 }} />
          ))}
          {/* Main circle */}
          <motion.div className="rounded-full flex flex-col items-center justify-center gap-1"
            style={{ width: '120px', height: '120px', background: `${current.color}20`, border: `2px solid ${current.color}` }}
            animate={{ scale: circleScale }}
            transition={{ duration: current.duration, ease: current.phase === 'inhale' ? 'easeIn' : current.phase === 'exhale' ? 'easeOut' : 'linear' }}>
            <span className="text-2xl font-bold" style={{ color: current.color }}>{counter}</span>
            <span className="text-xs font-medium" style={{ color: current.color }}>{current.label}</span>
          </motion.div>
        </div>

        {/* Phase indicators */}
        <div className="flex gap-2">
          {PHASES.map((p, i) => (
            <div key={p.phase} className="flex flex-col items-center gap-1">
              <div className="w-2 h-2 rounded-full transition-all"
                style={{ background: i === phaseIdx ? p.color : 'rgba(255,255,255,0.1)', transform: i === phaseIdx ? 'scale(1.3)' : 'scale(1)' }} />
              <span className="text-[9px]" style={{ color: i === phaseIdx ? p.color : 'var(--text-muted)' }}>{p.duration}s</span>
            </div>
          ))}
        </div>

        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {cycles > 0 ? `${cycles} cycle${cycles > 1 ? 's' : ''} complete 🌿` : 'Breathe deeply and slowly.'}
        </p>

        <div className="flex gap-3">
          <button onClick={() => setRunning((r) => !r)}
            className="px-4 py-2 rounded-xl text-sm transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
            {running ? 'Pause' : 'Resume'}
          </button>
          <button onClick={onClose} className="btn-primary px-4 py-2 text-sm" id="breathe-done">
            Done ✓
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
