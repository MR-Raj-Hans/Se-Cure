'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAccount } from 'wagmi'

export default function RootPage() {
  const router = useRouter()
  const { isConnected } = useAccount()

  useEffect(() => {
    if (isConnected) {
      router.replace('/chat')
    } else {
      router.replace('/auth')
    }
  }, [isConnected, router])

  return (
    <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-12 h-12 rounded-full animate-spin"
          style={{
            border: '2px solid rgba(124,92,252,0.2)',
            borderTopColor: 'var(--accent-1)',
          }}
        />
        <p className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
          Initializing Se-Cure…
        </p>
      </div>
    </div>
  )
}
