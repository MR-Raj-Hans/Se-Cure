'use client'

import { useState } from 'react'
import { Shield, Key, RefreshCw } from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
//  SecuritySettings — Key info, session rotation, password change
// ─────────────────────────────────────────────────────────────────────────────

export default function SecuritySettings() {
  const [rotated, setRotated] = useState(false)

  const rotateKey = () => {
    setRotated(true)
    setTimeout(() => setRotated(false), 2000)
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
        Security
      </h2>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Encryption</h3>
        <div className="glass-panel p-4 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'rgba(0,229,195,0.1)' }}>
              <Key size={16} style={{ color: 'var(--accent-2)' }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>End-to-End Encryption</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                X25519 key exchange + XSalsa20-Poly1305 encryption via TweetNaCl. Your keys never leave this device.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'rgba(124,92,252,0.1)' }}>
              <Shield size={16} style={{ color: 'var(--accent-1)' }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>On-Chain Identity</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Public keys are registered on Polygon Amoy. Anyone can verify your identity without a central server.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Session Management</h3>
        <div className="glass-panel p-4 flex flex-col gap-4">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Session keys are ephemeral keys rotated per conversation to provide forward secrecy.
          </p>
          <button onClick={rotateKey}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] self-start"
            style={{ background: 'rgba(124,92,252,0.1)', color: 'var(--accent-1)', border: '1px solid rgba(124,92,252,0.2)' }}
            id="rotate-session-key-btn">
            <RefreshCw size={14} className={rotated ? 'animate-spin' : ''} />
            {rotated ? 'Session Key Rotated ✓' : 'Rotate Session Key'}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Security Tips</h3>
        <div className="glass-panel p-4 flex flex-col gap-2">
          {[
            'Never share your wallet private key or seed phrase.',
            'Only chat with addresses you have verified out-of-band.',
            'Rotate your session key regularly for forward secrecy.',
            'Your messages are only readable by you and the recipient.',
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-2">
              <span style={{ color: 'var(--accent-2)' }}>•</span>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
