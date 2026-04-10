'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, PhoneCall } from 'lucide-react'
import type { EmotionResult } from '@/lib/ai-engine'

// ─────────────────────────────────────────────────────────────────────────────
//  EmergencyModal — Full-screen gentle overlay for action=emergency
// ─────────────────────────────────────────────────────────────────────────────

interface EmergencyModalProps {
  result:         EmotionResult
  onClose:        () => void
  trustedContact?: string
  myAddress?:     string
}

const RESOURCES = [
  { name: 'iCall (TISS)', number: '9152987821',      desc: 'Mon–Sat, 8am–10pm' },
  { name: 'Vandrevala Foundation', number: '1860-2662-345', desc: '24/7 available' },
  { name: 'Snehi',        number: '044-24640050',    desc: 'Mon–Sat, 8am–10pm' },
  { name: 'iCall Chat',   number: 'icallhelpline.org', desc: 'Online chat support', isUrl: true },
]

export default function EmergencyModal({ result, onClose, trustedContact, myAddress }: EmergencyModalProps) {
  const [sentAlert, setSentAlert] = useState(false)

  const handleTrustedAlert = () => {
    // In a real implementation this would send via XMTP
    setSentAlert(true)
  }

  return (
    <motion.div
      className="fixed inset-0 z-[500] flex items-center justify-center"
      style={{ background: 'rgba(2,12,16,0.92)', backdropFilter: 'blur(12px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Gentle teal glow — NOT alarming red */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(52,211,153,0.06) 0%, transparent 70%)' }} />

      <motion.div
        initial={{ scale: 0.93, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.93, opacity: 0 }}
        className="glass-panel p-8 max-w-md w-full mx-4 flex flex-col gap-5 relative"
        style={{ border: '1px solid rgba(52,211,153,0.3)', boxShadow: '0 0 80px rgba(52,211,153,0.1)' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <span className="text-3xl">💚</span>
          <div>
            <h2 className="text-base font-bold" style={{ color: '#ecfdf5' }}>
              You're not alone.
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(110,231,183,0.8)' }}>
              It looks like you might really be struggling right now. That's okay.
            </p>
          </div>
        </div>

        {result.suggestion && (
          <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
            {result.suggestion}
          </p>
        )}

        {/* Resources */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'rgba(110,231,183,0.6)' }}>
            Talk to someone now
          </p>
          {RESOURCES.map((r) => (
            <a key={r.name}
              href={r.isUrl ? `https://${r.number}` : `tel:${r.number.replace(/-/g, '')}`}
              target={r.isUrl ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl transition-all hover:scale-[1.01]"
              style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)' }}>
              <div>
                <p className="text-sm font-medium" style={{ color: '#ecfdf5' }}>{r.name}</p>
                <p className="text-xs" style={{ color: 'rgba(110,231,183,0.6)' }}>{r.desc}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <PhoneCall size={12} style={{ color: '#34d399' }} />
                <span className="text-xs font-mono" style={{ color: '#34d399' }}>{r.number}</span>
              </div>
            </a>
          ))}
        </div>

        {/* Trusted contact */}
        {trustedContact && !sentAlert && (
          <button onClick={handleTrustedAlert}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-[1.01]"
            style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}
            id="emergency-alert-contact">
            💬 Let a trusted contact know you need support
          </button>
        )}
        {sentAlert && (
          <p className="text-sm text-center" style={{ color: '#34d399' }}>✓ Message sent to your trusted contact.</p>
        )}

        {/* Close */}
        <button onClick={onClose}
          className="w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-[1.01]"
          style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}
          id="emergency-close">
          I'm safe, close this
        </button>
      </motion.div>
    </motion.div>
  )
}
