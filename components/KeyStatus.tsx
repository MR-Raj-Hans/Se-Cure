'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { isRegistered as checkRegistered, getBrowserProvider } from '@/lib/blockchain'

// ─────────────────────────────────────────────────────────────────────────────
//  KeyStatus — Chip showing if address has on-chain public key registered
// ─────────────────────────────────────────────────────────────────────────────

interface KeyStatusProps {
  address: string
}

type Status = 'loading' | 'verified' | 'not-found' | 'error'

export default function KeyStatus({ address }: KeyStatusProps) {
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    if (!address) return

    setStatus('loading')
    const check = async () => {
      try {
        const provider = getBrowserProvider()
        const registered = await checkRegistered(provider, address)
        setStatus(registered ? 'verified' : 'not-found')
      } catch {
        setStatus('error')
      }
    }

    check()
  }, [address])

  if (status === 'loading') {
    return (
      <div
        className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <Loader2 size={11} className="animate-spin" />
        Checking key…
      </div>
    )
  }

  if (status === 'verified') {
    return (
      <div
        className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
        style={{
          background: 'rgba(0, 229, 195, 0.1)',
          border:     '1px solid rgba(0, 229, 195, 0.3)',
          color:      'var(--accent-2)',
        }}
        title="Public key registered on Polygon Amoy"
      >
        <CheckCircle size={11} />
        Key Verified ✓
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div
        className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
        style={{
          background: 'rgba(255, 95, 160, 0.1)',
          border:     '1px solid rgba(255, 95, 160, 0.3)',
          color:      'var(--accent-3)',
        }}
        title="No public key found on-chain for this address"
      >
        <XCircle size={11} />
        Key Not Found
      </div>
    )
  }

  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-mono"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
    >
      Key Unknown
    </div>
  )
}
