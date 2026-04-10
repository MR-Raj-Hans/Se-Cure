'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wallet, AlertTriangle, Loader2, ArrowRight } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'

// ─────────────────────────────────────────────────────────────────────────────
//  WalletConnect — MetaMask connect + Polygon Amoy chain switch
// ─────────────────────────────────────────────────────────────────────────────

interface WalletConnectProps {
  onConnected?: () => void
}

export default function WalletConnect({ onConnected }: WalletConnectProps) {
  const [mounted, setMounted] = useState(false)

  const {
    address,
    isConnected,
    isConnecting,
    isCorrectNetwork,
    isSwitching,
    connectWallet,
    switchToPolygonAmoy,
    truncatedAddress,
  } = useWallet()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleConnect = async () => {
    connectWallet()
    if (onConnected) onConnected()
  }

  // SSR Hydration safeguard: Render plain button on server
  if (!mounted) {
    return (
      <button
        className="btn-primary px-8 py-4 text-base flex items-center gap-3"
        disabled
      >
        <Wallet size={20} />
        Connect MetaMask
      </button>
    )
  }

  if (isConnected && isCorrectNetwork) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-3 px-5 py-3 rounded-pill"
        style={{
          background: 'rgba(0, 229, 195, 0.1)',
          border:     '1px solid rgba(0, 229, 195, 0.3)',
        }}
      >
        <div className="online-dot" />
        <span className="font-mono text-sm" style={{ color: 'var(--accent-2)' }}>
          {truncatedAddress}
        </span>
      </motion.div>
    )
  }

  if (isConnected && !isCorrectNetwork) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-3"
      >
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-pill text-sm"
          style={{
            background: 'rgba(255, 95, 160, 0.1)',
            border:     '1px solid rgba(255, 95, 160, 0.3)',
            color:      'var(--accent-3)',
          }}
        >
          <AlertTriangle size={14} />
          Wrong Network
        </div>

        <button
          className="btn-primary px-6 py-3 text-sm flex items-center gap-2"
          onClick={switchToPolygonAmoy}
          disabled={isSwitching}
          id="switch-network-btn"
        >
          {isSwitching ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ArrowRight size={16} />
          )}
          Switch to Polygon Amoy
        </button>
      </motion.div>
    )
  }

  return (
    <button
      className="btn-primary px-8 py-4 text-base flex items-center gap-3"
      onClick={handleConnect}
      disabled={isConnecting}
      id="connect-wallet-btn"
    >
      {isConnecting ? (
        <Loader2 size={20} className="animate-spin" />
      ) : (
        <Wallet size={20} />
      )}
      {isConnecting ? 'Connecting…' : 'Connect MetaMask'}
    </button>
  )
}
