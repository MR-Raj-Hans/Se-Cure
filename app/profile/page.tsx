'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  User, Key, Copy, Check, RotateCcw, Download, Lock,
  AlertTriangle, Loader2, ExternalLink, ChevronLeft
} from 'lucide-react'
import AddressAvatar from '@/components/AddressAvatar'
import { useWallet } from '@/hooks/useWallet'
import { useCrypto } from '@/hooks/useCrypto'
import {
  getBrowserProvider, getSigner,
  isRegistered as checkRegistered,
  getRegistrationTime,
  registerPublicKey,
  updatePublicKey,
} from '@/lib/blockchain'
import { loadKeyRecord, savePrivateKey } from '@/lib/storage'
import { encryptPrivateKey } from '@/lib/password'
import type { Signer } from 'ethers'

// ─────────────────────────────────────────────────────────────────────────────
//  Profile Page — Key management, rotation, export
// ─────────────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const router = useRouter()
  const { address, isConnected } = useWallet()
  const { keyPair, publicKeyB64, generateAndSave, isKeyLoaded } = useCrypto()

  const [registered,   setRegistered]   = useState<boolean | null>(null)
  const [regTime,      setRegTime]      = useState<number | null>(null)
  const [copied,       setCopied]       = useState(false)
  const [isRotating,   setIsRotating]   = useState(false)
  const [rotatePass,   setRotatePass]   = useState('')
  const [showRotate,   setShowRotate]   = useState(false)
  const [txHash,       setTxHash]       = useState<string | null>(null)
  const [statusMsg,    setStatusMsg]    = useState('')
  const [error,        setError]        = useState<string | null>(null)

  useEffect(() => {
    if (!address) return

    const check = async () => {
      try {
        const provider = getBrowserProvider()
        const [reg, ts] = await Promise.all([
          checkRegistered(provider, address),
          getRegistrationTime(provider, address),
        ])
        setRegistered(reg)
        setRegTime(ts)
      } catch {}
    }
    check()
  }, [address])

  const copyPubKey = async () => {
    if (!publicKeyB64) return
    await navigator.clipboard.writeText(publicKeyB64)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRotate = async () => {
    if (!rotatePass || rotatePass.length < 8) {
      setError('Password must be ≥ 8 characters')
      return
    }
    setIsRotating(true)
    setError(null)

    try {
      setStatusMsg('Generating new key pair…')
      const newPubKeyB64 = await generateAndSave(rotatePass)

      setStatusMsg('Updating key on Polygon Amoy…')
      const signer: Signer = await getSigner()
      const tx = await updatePublicKey(signer, newPubKeyB64)
      setTxHash(tx.hash)

      setStatusMsg('Waiting for confirmation…')
      await tx.wait(1)

      setStatusMsg('✅ Key rotated!')
      setShowRotate(false)
      setRotatePass('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rotation failed')
    } finally {
      setIsRotating(false)
      setStatusMsg('')
    }
  }

  const handleExport = async () => {
    const record = await loadKeyRecord()
    if (!record) return

    const data = JSON.stringify({
      version:             1,
      app:                 'Se-Cure',
      address,
      encryptedPrivateKey: record.encryptedPrivateKey,
      publicKey:           record.publicKey,
      exportedAt:          new Date().toISOString(),
    }, null, 2)

    const blob = new Blob([data], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `se-cure-keys-${address?.slice(0, 8)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center flex-1 py-20">
        <p style={{ color: 'var(--text-muted)' }}>Connect your wallet to view profile.</p>
      </div>
    )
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

      <h1 className="font-display font-bold text-3xl mb-8 gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>
        Profile
      </h1>

      {/* Identity Card */}
      <div className="glass-panel p-6 mb-5 flex items-center gap-5">
        {address && <AddressAvatar address={address} size="xl" />}
        <div className="flex-1 min-w-0">
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Wallet Address</p>
          <p className="font-mono text-sm break-all" style={{ color: 'var(--text-primary)' }}>{address}</p>
          <div className="flex items-center gap-3 mt-3">
            {registered === true && (
              <span className="text-xs font-mono px-2.5 py-1 rounded-pill" style={{ background: 'rgba(0,229,195,0.1)', border: '1px solid rgba(0,229,195,0.3)', color: 'var(--accent-2)' }}>
                ✓ Registered on-chain
              </span>
            )}
            {registered === false && (
              <span className="text-xs font-mono px-2.5 py-1 rounded-pill" style={{ background: 'rgba(255,95,160,0.1)', border: '1px solid rgba(255,95,160,0.3)', color: 'var(--accent-3)' }}>
                ✗ Not registered
              </span>
            )}
            {regTime && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Registered {new Date(regTime * 1000).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Public Key */}
      {publicKeyB64 && (
        <div className="glass-panel p-6 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Key size={16} style={{ color: 'var(--accent-1)' }} />
              <h3 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Public Key</h3>
            </div>
            <button
              onClick={copyPubKey}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-pill transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}
              id="copy-pubkey-btn"
            >
              {copied ? <Check size={12} style={{ color: 'var(--accent-2)' }} /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="font-mono text-xs break-all p-3 rounded-input" style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
            {publicKeyB64}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="glass-panel p-6 mb-5">
        <h3 className="font-medium text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Key Management</h3>

        <div className="flex flex-col gap-3">
          {/* Rotate Key */}
          <button
            onClick={() => setShowRotate(!showRotate)}
            className="flex items-center gap-3 px-4 py-3 rounded-input text-sm text-left transition-all duration-200"
            style={{ background: 'rgba(124,92,252,0.06)', border: '1px solid var(--border-glow)', color: 'var(--text-primary)' }}
            id="rotate-key-btn"
          >
            <RotateCcw size={16} style={{ color: 'var(--accent-1)' }} />
            <div>
              <div className="font-medium">Rotate Key Pair</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Generate new X25519 keys and re-register on-chain
              </div>
            </div>
          </button>

          {showRotate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex flex-col gap-3 px-4 py-3 rounded-input"
              style={{ background: 'rgba(255,95,160,0.05)', border: '1px solid rgba(255,95,160,0.2)' }}
            >
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--accent-3)' }}>
                <AlertTriangle size={14} />
                Previous conversations will no longer decrypt with the old key.
              </div>
              <input
                type="password"
                className="glass-input w-full px-4 py-3 text-sm"
                placeholder="New password for key encryption"
                value={rotatePass}
                onChange={(e) => { setRotatePass(e.target.value); setError(null) }}
                id="rotate-password-input"
              />
              {error && <p className="text-sm" style={{ color: 'var(--accent-3)' }}>{error}</p>}
              {statusMsg && <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{statusMsg}</p>}
              <button
                className="btn-primary py-2.5 text-sm flex items-center justify-center gap-2"
                onClick={handleRotate}
                disabled={isRotating}
                id="confirm-rotate-btn"
              >
                {isRotating ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                {isRotating ? statusMsg : 'Confirm Rotation'}
              </button>
            </motion.div>
          )}

          {txHash && (
            <a
              href={`https://www.oklink.com/amoy/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-xs font-mono"
              style={{ color: 'var(--accent-2)' }}
            >
              <ExternalLink size={12} /> View key rotation transaction ↗
            </a>
          )}

          {/* Export Keys */}
          <button
            onClick={handleExport}
            className="flex items-center gap-3 px-4 py-3 rounded-input text-sm text-left transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
            id="export-keys-btn"
          >
            <Download size={16} style={{ color: 'var(--accent-2)' }} />
            <div>
              <div className="font-medium">Export Encrypted Key Backup</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Downloads encrypted JSON — safe to store offline
              </div>
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  )
}
