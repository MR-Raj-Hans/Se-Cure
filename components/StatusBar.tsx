'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, MoreVertical } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'
import SettingsDrawer from '@/components/settings/SettingsDrawer'

// ─────────────────────────────────────────────────────────────────────────────
//  StatusBar — Top bar: logo, network, XMTP status, address, settings ⋮ button
// ─────────────────────────────────────────────────────────────────────────────

interface StatusBarProps {
  isXmtpConnected?: boolean
}

export default function StatusBar({ isXmtpConnected = false }: StatusBarProps) {
  const { address, truncatedAddress, isConnected, isCorrectNetwork } = useWallet()
  const [copied,   setCopied]   = useState(false)
  const [mounted,  setMounted]  = useState(false)
  const [settings, setSettings] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const copyAddress = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-between px-5 py-3"
        style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-glow)', height: '56px', flexShrink: 0 }}>
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-lg gradient-text" style={{ fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
            Se-Cure
          </span>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between px-5 py-3"
        style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-glow)', height: '56px', flexShrink: 0 }}>
        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-lg gradient-text" style={{ fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
            Se-Cure
          </span>
        </div>

        {/* Right: Network + XMTP + Address + ⋮ */}
        <div className="flex items-center gap-3">
          {/* Network badge */}
          {isCorrectNetwork ? (
            <span className="network-badge">Polygon Amoy</span>
          ) : (
            <span className="px-3 py-1 rounded-pill text-xs font-mono"
              style={{ background: 'rgba(255, 95, 160, 0.1)', border: '1px solid rgba(255, 95, 160, 0.3)', color: 'var(--accent-3)' }}>
              Wrong Network
            </span>
          )}

          {/* XMTP status */}
          <div className="flex items-center gap-1.5">
            {isXmtpConnected ? (
              <>
                <div className="online-dot animate-pulse-glow" />
                <span className="text-xs font-mono" style={{ color: 'var(--accent-2)' }}>XMTP</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full" style={{ background: 'var(--text-muted)' }} />
                <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>XMTP</span>
              </>
            )}
          </div>

          {/* Wallet address */}
          {isConnected && (
            <button onClick={copyAddress}
              className="flex items-center gap-2 px-3 py-1.5 rounded-input transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}
              title="Copy full address" id="copy-address-btn">
              <span className="font-mono text-xs">{truncatedAddress}</span>
              <motion.div key={copied ? 'check' : 'copy'} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                {copied ? <Check size={12} style={{ color: 'var(--accent-2)' }} /> : <Copy size={12} />}
              </motion.div>
            </button>
          )}

          {/* Settings ⋮ button */}
          <button
            onClick={() => setSettings(true)}
            id="settings-open-btn"
            className="p-2 rounded-xl transition-all duration-200 hover:scale-110"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}
            title="Settings"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>

      {/* Settings Drawer */}
      <SettingsDrawer isOpen={settings} onClose={() => setSettings(false)} />
    </>
  )
}
