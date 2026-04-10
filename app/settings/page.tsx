'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  Settings, ChevronLeft, ToggleLeft, ToggleRight,
  Trash2, AlertTriangle, X, Loader2
} from 'lucide-react'
import { clearAllData } from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  Settings Page — Toggles and danger zone
// ─────────────────────────────────────────────────────────────────────────────

interface ToggleRowProps {
  label:       string
  description: string
  value:       boolean
  onChange:    (v: boolean) => void
  id:          string
}

function ToggleRow({ label, description, value, onChange, id }: ToggleRowProps) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4 rounded-input transition-all duration-200"
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)' }}
    >
      <div className="flex-1 pr-4">
        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{description}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        id={id}
        className="transition-all duration-200"
        style={{ color: value ? 'var(--accent-1)' : 'var(--text-muted)' }}
      >
        {value ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()

  const [sessionAutoRotate,   setSessionAutoRotate]   = useState(false)
  const [ipfsBackup,          setIpfsBackup]          = useState(false)
  const [notifications,       setNotifications]       = useState(false)
  const [showClearConfirm,    setShowClearConfirm]    = useState(false)
  const [isClearing,          setIsClearing]          = useState(false)
  const [clearDone,           setClearDone]           = useState(false)

  const handleClearAll = async () => {
    setIsClearing(true)
    try {
      await clearAllData()
      setClearDone(true)
      setTimeout(() => {
        router.push('/auth')
      }, 1500)
    } catch {
      setIsClearing(false)
    }
  }

  const handleNotifications = async (v: boolean) => {
    if (v && 'Notification' in window) {
      const perm = await Notification.requestPermission()
      setNotifications(perm === 'granted')
    } else {
      setNotifications(v)
    }
  }

  return (
    <motion.div
      className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Back */}
      <button
        onClick={() => router.push('/chat')}
        className="flex items-center gap-2 mb-6 text-sm transition-all duration-200"
        style={{ color: 'var(--text-muted)' }}
      >
        <ChevronLeft size={16} /> Back to Chat
      </button>

      <div className="flex items-center gap-3 mb-8">
        <Settings size={24} style={{ color: 'var(--accent-1)' }} />
        <h1 className="font-display font-bold text-3xl gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>
          Settings
        </h1>
      </div>

      {/* Security Settings */}
      <div className="glass-panel p-6 mb-5">
        <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          SECURITY
        </h2>
        <div className="flex flex-col gap-2">
          <ToggleRow
            id="toggle-session-rotation"
            label="Auto Session Key Rotation"
            description="Automatically rotate ephemeral session keys every 24 hours"
            value={sessionAutoRotate}
            onChange={setSessionAutoRotate}
          />
          <ToggleRow
            id="toggle-ipfs-backup"
            label="IPFS Message Backup"
            description="Backup encrypted messages to IPFS for cross-device access"
            value={ipfsBackup}
            onChange={setIpfsBackup}
          />
          <ToggleRow
            id="toggle-notifications"
            label="Desktop Notifications"
            description="Receive notifications for new encrypted messages"
            value={notifications}
            onChange={handleNotifications}
          />
        </div>
      </div>

      {/* Network Info */}
      <div className="glass-panel p-6 mb-5">
        <h2 className="font-medium text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          NETWORK
        </h2>
        <div className="flex flex-col gap-2">
          {[
            ['Blockchain',       'Polygon Amoy Testnet (chainId: 80002)'],
            ['Messaging',        'XMTP Protocol'],
            ['Encryption',       'TweetNaCl X25519 + XSalsa20-Poly1305'],
            ['Key Derivation',   'PBKDF2 (200k iterations) + AES-256-GCM'],
            ['Storage',          'IndexedDB (browser-local)'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between px-4 py-3 rounded-input"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)' }}
            >
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span className="text-xs font-mono" style={{ color: 'var(--text-primary)' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div
        className="glass-panel p-6"
        style={{ borderColor: 'rgba(255,95,160,0.3)' }}
      >
        <h2 className="font-medium text-sm mb-4 flex items-center gap-2" style={{ color: 'var(--accent-3)' }}>
          <AlertTriangle size={14} /> DANGER ZONE
        </h2>

        <button
          onClick={() => setShowClearConfirm(true)}
          className="flex items-center gap-3 px-4 py-3 rounded-input text-sm w-full text-left transition-all duration-200"
          style={{
            background: 'rgba(255,95,160,0.06)',
            border:     '1px solid rgba(255,95,160,0.3)',
            color:      'var(--accent-3)',
          }}
          id="clear-data-btn"
        >
          <Trash2 size={16} />
          <div>
            <div className="font-medium">Clear All Local Data</div>
            <div className="text-xs mt-0.5" style={{ color: 'rgba(255,95,160,0.7)' }}>
              Permanently deletes keys, messages, and contacts from this browser
            </div>
          </div>
        </button>
      </div>

      {/* Clear confirm modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 px-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel p-8 max-w-sm w-full"
            >
              {clearDone ? (
                <div className="text-center">
                  <p className="font-display font-bold text-xl mb-2" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--accent-2)' }}>
                    ✓ Cleared
                  </p>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Redirecting to auth…</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--accent-3)' }}>
                      Confirm Clear
                    </h3>
                    <button onClick={() => setShowClearConfirm(false)}>
                      <X size={18} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  </div>
                  <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                    This will permanently delete your encryption keys, all messages, and contacts from this browser.
                    <strong style={{ color: 'var(--accent-3)' }}> This cannot be undone.</strong>
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowClearConfirm(false)}
                      className="flex-1 py-2.5 rounded-input text-sm transition-all duration-200"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
                      id="cancel-clear-btn"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleClearAll}
                      disabled={isClearing}
                      className="flex-1 py-2.5 rounded-input text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200"
                      style={{ background: 'var(--accent-3)', color: 'white' }}
                      id="confirm-clear-btn"
                    >
                      {isClearing ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      {isClearing ? 'Clearing…' : 'Delete Everything'}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
