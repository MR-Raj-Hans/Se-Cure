'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, type Transition } from 'framer-motion'
import { Shield, Key, Lock, Unlock, CheckCircle, AlertTriangle, Eye, EyeOff, Loader2, ExternalLink } from 'lucide-react'
import WalletConnect from '@/components/WalletConnect'
import AddressAvatar from '@/components/AddressAvatar'
import { useWallet } from '@/hooks/useWallet'
import { useCrypto } from '@/hooks/useCrypto'
import { getBrowserProvider, getSigner, isRegistered, registerPublicKey } from '@/lib/blockchain'

// ─────────────────────────────────────────────────────────────────────────────
//  Auth Page — Step-by-step onboarding: connect → key setup → enter app
// ─────────────────────────────────────────────────────────────────────────────

type AuthStep = 'connect' | 'key-check' | 'new-user' | 'existing-user' | 'done'

const FADE_TRANSITION: Transition = { duration: 0.35, ease: 'easeOut' }

const fadeSlide = {
  initial:    { opacity: 0, y: 20 },
  animate:    { opacity: 1, y: 0 },
  exit:       { opacity: 0, y: -10 },
  transition: FADE_TRANSITION,
}

export default function AuthPage() {
  const router = useRouter()
  const { address, isConnected, isCorrectNetwork } = useWallet()
  const { generateAndSave, loadKey, checkKeyExists, isKeyLoaded, error: cryptoError } = useCrypto()

  const [step,           setStep]           = useState<AuthStep>('connect')
  const [password,       setPassword]       = useState('')
  const [confirmPass,    setConfirmPass]    = useState('')
  const [showPass,       setShowPass]       = useState(false)
  const [isProcessing,   setIsProcessing]   = useState(false)
  const [txHash,         setTxHash]         = useState<string | null>(null)
  const [statusMsg,      setStatusMsg]      = useState('')
  const [localError,     setLocalError]     = useState<string | null>(null)

  // Advance from connect → key-check when wallet is ready
  useEffect(() => {
    if (isConnected && isCorrectNetwork && step === 'connect') {
      setStep('key-check')
      checkWalletState()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, isCorrectNetwork])

  async function checkWalletState() {
    if (!address) return
    setIsProcessing(true)
    setStatusMsg('Checking on-chain registration…')

    try {
      const provider = getBrowserProvider()
      const onChain  = await isRegistered(provider, address)
      const localKey = await checkKeyExists()

      if (onChain && localKey) {
        setStep('existing-user')
      } else {
        setStep('new-user')
      }
    } catch {
      setLocalError('Failed to contact blockchain. Check your network.')
      setStep('new-user')
    } finally {
      setIsProcessing(false)
      setStatusMsg('')
    }
  }

  async function handleNewUser() {
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPass) {
      setLocalError('Passwords do not match')
      return
    }

    setIsProcessing(true)
    setLocalError(null)

    try {
      // 1. Generate keys + encrypt + save to IndexedDB
      setStatusMsg('Generating encryption key pair…')
      const pubKeyB64 = await generateAndSave(password)

      // 2. Register public key on-chain
      setStatusMsg('Registering public key on Polygon Amoy…')
      const signer = await getSigner()
      const tx = await registerPublicKey(signer, pubKeyB64)
      setTxHash(tx.hash)

      setStatusMsg('Waiting for confirmation…')
      await tx.wait(1)

      setStatusMsg('✅ Registered!')
      setStep('done')
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setIsProcessing(false)
    }
  }

  async function handleExistingUser() {
    if (!password) {
      setLocalError('Enter your password to unlock')
      return
    }

    setIsProcessing(true)
    setLocalError(null)

    try {
      setStatusMsg('Decrypting private key…')
      const ok = await loadKey(password)
      if (ok) {
        setStep('unlocking')
        // Automatically enter app after 1.8 seconds of animation
        setTimeout(() => {
          router.push('/chat')
        }, 1800)
      } else {
        setLocalError(cryptoError || 'Incorrect password')
      }
    } catch {
      setLocalError('Failed to unlock. Check your password.')
    } finally {
      setIsProcessing(false)
      setStatusMsg('')
    }
  }

  const enterApp = () => router.push('/chat')

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--bg-base)' }}
    >
      {/* Background glow orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div style={{
          position: 'absolute', top: '10%', left: '15%',
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,92,252,0.08) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '15%', right: '10%',
          width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,229,195,0.06) 0%, transparent 70%)',
        }} />
      </div>

      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' } as Transition}
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, var(--accent-1), #9b7dff)', boxShadow: '0 0 32px var(--accent-1-glow)' }}
            >
              <Shield size={24} color="white" />
            </div>
          </div>
          <h1
            className="text-5xl font-black gradient-text"
            style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-0.02em' }}
          >
            Se-Cure
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Zero trust · Zero server · Zero plaintext
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8">
          <AnimatePresence mode="wait">

            {/* ── Step: Connect ── */}
            {step === 'connect' && (
              <motion.div key="connect" {...fadeSlide} className="flex flex-col items-center gap-6">
                <div className="text-center">
                  <h2 className="font-display font-bold text-xl mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Connect Your Wallet
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Your identity lives on Polygon Amoy. Connect MetaMask to begin.
                  </p>
                </div>

                <WalletConnect />

                <div
                  className="flex flex-col gap-1.5 w-full px-4 py-3 rounded-input text-xs"
                  style={{ background: 'rgba(124,92,252,0.06)', border: '1px solid var(--border-glow)', color: 'var(--text-muted)' }}
                >
                  <div className="flex items-center gap-2"><Lock size={11} /> End-to-end encrypted with TweetNaCl</div>
                  <div className="flex items-center gap-2"><Key size={11} /> Private key never leaves your browser</div>
                  <div className="flex items-center gap-2"><Shield size={11} /> Identity anchored on Polygon Amoy</div>
                </div>
              </motion.div>
            )}

            {/* ── Step: Key Check ── */}
            {step === 'key-check' && (
              <motion.div key="key-check" {...fadeSlide} className="flex flex-col items-center gap-4 py-4">
                <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent-1)' }} />
                <p style={{ color: 'var(--text-muted)' }}>{statusMsg || 'Checking registration…'}</p>
                {address && <AddressAvatar address={address} size="lg" />}
              </motion.div>
            )}

            {/* ── Step: New User ── */}
            {step === 'new-user' && (
              <motion.div key="new-user" {...fadeSlide} className="flex flex-col gap-5">
                <div>
                  <h2 className="font-display font-bold text-xl mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Secure Your Keys
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    We'll generate an X25519 key pair and encrypt it with your password.
                  </p>
                </div>

                {address && (
                  <div className="flex items-center gap-3 p-3 rounded-input" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                    <AddressAvatar address={address} size="sm" />
                    <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{address}</span>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="glass-input w-full px-4 py-3 pr-12 text-sm"
                      placeholder="Choose a strong password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setLocalError(null) }}
                      id="password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <input
                    type={showPass ? 'text' : 'password'}
                    className="glass-input w-full px-4 py-3 text-sm"
                    placeholder="Confirm password"
                    value={confirmPass}
                    onChange={(e) => { setConfirmPass(e.target.value); setLocalError(null) }}
                    id="confirm-password-input"
                  />
                </div>

                {localError && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--accent-3)' }}>
                    <AlertTriangle size={14} /> {localError}
                  </div>
                )}

                {statusMsg && (
                  <p className="text-sm text-center" style={{ color: 'var(--text-muted)' }}>{statusMsg}</p>
                )}

                {txHash && (
                  <a
                    href={`https://www.oklink.com/amoy/tx/${txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs font-mono"
                    style={{ color: 'var(--accent-2)' }}
                    id="tx-link"
                  >
                    <ExternalLink size={12} /> View transaction
                  </a>
                )}

                <button
                  className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2"
                  onClick={handleNewUser}
                  disabled={isProcessing || !password}
                  id="create-keys-btn"
                >
                  {isProcessing ? (
                    <><Loader2 size={16} className="animate-spin" /> {statusMsg || 'Processing…'}</>
                  ) : (
                    <><Key size={16} /> Generate Keys & Register</>
                  )}
                </button>
              </motion.div>
            )}

            {/* ── Step: Existing User ── */}
            {step === 'existing-user' && (
              <motion.div key="existing-user" {...fadeSlide} className="flex flex-col gap-5">
                <div>
                  <h2 className="font-display font-bold text-xl mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Welcome Back
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Enter your password to decrypt and load your keys.
                  </p>
                </div>

                {address && (
                  <div className="flex items-center gap-3 p-3 rounded-input" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                    <AddressAvatar address={address} size="sm" />
                    <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{address}</span>
                    <span
                      className="ml-auto text-xs font-mono px-2 py-0.5 rounded-pill flex items-center gap-1"
                      style={{ background: 'rgba(0,229,195,0.1)', color: 'var(--accent-2)', border: '1px solid rgba(0,229,195,0.3)' }}
                    >
                      <CheckCircle size={10} /> Registered
                    </span>
                  </div>
                )}

                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="glass-input w-full px-4 py-3 pr-12 text-sm"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setLocalError(null) }}
                    onKeyDown={(e) => e.key === 'Enter' && handleExistingUser()}
                    id="unlock-password-input"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {localError && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--accent-3)' }}>
                    <AlertTriangle size={14} /> {localError}
                  </div>
                )}

                <button
                  className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2"
                  onClick={handleExistingUser}
                  disabled={isProcessing || !password}
                  id="unlock-btn"
                >
                  {isProcessing ? (
                    <><Loader2 size={16} className="animate-spin" /> Unlocking…</>
                  ) : (
                    <><Lock size={16} /> Unlock Se-Cure</>
                  )}
                </button>
              </motion.div>
            )}

            {/* ── Step: Unlocking Animation ── */}
            {step === 'unlocking' && (
              <motion.div key="unlocking" {...fadeSlide} className="flex flex-col items-center gap-6 py-8">
                <div className="relative flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.8, rotate: -15, opacity: 0 }}
                    animate={{ scale: [0.8, 1.2, 1], rotate: [-15, 0], opacity: 1 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="w-24 h-24 rounded-full flex items-center justify-center relative z-10"
                    style={{ background: 'linear-gradient(135deg, var(--accent-1), #9b7dff)', boxShadow: '0 0 50px var(--accent-1-glow)' }}
                  >
                    <motion.div
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                    >
                      <Unlock size={44} color="white" />
                    </motion.div>
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0, opacity: 0.8 }}
                    animate={{ scale: 3, opacity: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                    className="absolute inset-0 rounded-full"
                    style={{ border: '2px solid var(--accent-1)' }}
                  />
                </div>
                <div className="text-center mt-2">
                  <h2 className="font-display font-bold text-2xl mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                    Unlocked
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Loading encrypted sessions…
                  </p>
                </div>
              </motion.div>
            )}

            {/* ── Step: Done ── */}
            {step === 'done' && (
              <motion.div key="done" {...fadeSlide} className="flex flex-col items-center gap-6 py-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, var(--accent-1), #9b7dff)', boxShadow: '0 0 40px var(--accent-1-glow)' }}
                >
                  <CheckCircle size={36} color="white" />
                </motion.div>

                <div className="text-center">
                  <h2 className="font-display font-bold text-2xl mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                    You're Secured
                  </h2>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Keys loaded. Identity verified on-chain. Ready to message.
                  </p>
                </div>

                {txHash && (
                  <a
                    href={`https://www.oklink.com/amoy/tx/${txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-mono flex items-center gap-1"
                    style={{ color: 'var(--accent-2)' }}
                  >
                    <ExternalLink size={11} /> Key registered on-chain ↗
                  </a>
                )}

                <button
                  className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
                  onClick={enterApp}
                  id="enter-app-btn"
                >
                  <Shield size={18} /> Enter Se-Cure
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          Your private key never leaves your device. Encrypted with AES-256-GCM.
        </p>
      </motion.div>
    </div>
  )
}
