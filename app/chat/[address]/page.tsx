'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import AddressAvatar from '@/components/AddressAvatar'
import KeyStatus from '@/components/KeyStatus'
import SessionKeyBadge from '@/components/SessionKeyBadge'
import ChatWindow from '@/components/ChatWindow'
import MessageInput from '@/components/MessageInput'
import { useWallet } from '@/hooks/useWallet'
import { useCrypto } from '@/hooks/useCrypto'
import { useXMTP } from '@/hooks/useXMTP'
import { useMessages } from '@/hooks/useMessages'
import { getPublicKey, getBrowserProvider, getSigner } from '@/lib/blockchain'
import { saveContact } from '@/lib/storage'
import type { Signer as XmtpSigner } from '@xmtp/xmtp-js'
import { BrowserProvider } from 'ethers'

// ─────────────────────────────────────────────────────────────────────────────
//  Conversation Page — Full message thread for a given peer address
// ─────────────────────────────────────────────────────────────────────────────

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`
}

export default function ConversationPage() {
  const params  = useParams<{ address: string }>()
  const router  = useRouter()
  const peerAddress = params.address as string

  const { address: myAddress, isConnected } = useWallet()
  const { keyPair, sessionKey, rotateSessionKey, isKeyLoaded } = useCrypto()
  const { xmtp, initClient, isInitializing, error: xmtpError } = useXMTP()

  const [peerPubKeyB64, setPeerPubKeyB64]   = useState<string | null>(null)
  const [isXmtpReady,   setIsXmtpReady]    = useState(false)

  // Fetch peer's on-chain public key
  useEffect(() => {
    if (!peerAddress) return
    const fetch = async () => {
      try {
        const provider = getBrowserProvider()
        const key = await getPublicKey(provider, peerAddress)
        setPeerPubKeyB64(key)

        // Cache contact
        if (myAddress) {
          await saveContact({
            address:   peerAddress.toLowerCase(),
            publicKey: key ?? '',
            lastSeen:  Date.now(),
            addedAt:   Date.now(),
          })
        }
      } catch {}
    }
    fetch()
  }, [peerAddress, myAddress])

  // Init XMTP once wallet is ready
  useEffect(() => {
    if (!isConnected || !myAddress || xmtp || isInitializing) return

    const init = async () => {
      try {
        const ethSigner = await getSigner()
        // Adapt ethers Signer to XMTP Signer interface
        const xmtpSigner: XmtpSigner = {
          getAddress: () => ethSigner.getAddress(),
          signMessage: (msg: string | Uint8Array) => ethSigner.signMessage(msg),
        }
        const client = await initClient(xmtpSigner)
        if (client) {
          setIsXmtpReady(true)
        }
      } catch {
        // XMTP init may fail silently; messages still load from IndexedDB
      }
    }

    init()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, myAddress])

  const { messages, isSending, isLoading, error, sendMessage } = useMessages({
    xmtp:             xmtp,
    peerAddress,
    myAddress:        myAddress ?? '',
    myKeyPair:        keyPair,
    peerPublicKeyB64: peerPubKeyB64,
    sessionKey,
  })

  const handleSend = async (text: string) => {
    if (!peerPubKeyB64) {
      alert('Cannot send: peer has no registered public key on-chain.')
      return
    }
    await sendMessage(text)
  }

  const canSend = isKeyLoaded && !!peerPubKeyB64

  return (
    <motion.div
      className="flex flex-col h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Conversation Header */}
      <div
        className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
        style={{
          background:   'var(--bg-glass)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-glow)',
          minHeight:    '64px',
        }}
      >
        {/* Back button (mobile) */}
        <button
          onClick={() => router.push('/chat')}
          className="md:hidden p-1 rounded-input transition-all duration-200"
          style={{ color: 'var(--text-muted)' }}
        >
          <ChevronLeft size={20} />
        </button>

        <AddressAvatar address={peerAddress} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {truncateAddress(peerAddress)}
            </span>
            <KeyStatus address={peerAddress} />
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <SessionKeyBadge sessionKey={sessionKey} onRotate={rotateSessionKey} />
            {isXmtpReady && (
              <div className="flex items-center gap-1.5">
                <div className="online-dot animate-pulse-glow" style={{ width: 6, height: 6 }} />
                <span className="text-xs font-mono" style={{ color: 'var(--accent-2)', fontSize: '10px' }}>XMTP live</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error banner */}
      {(error || xmtpError) && (
        <div
          className="px-5 py-2 text-sm flex items-center gap-2 flex-shrink-0"
          style={{ background: 'rgba(255,95,160,0.1)', borderBottom: '1px solid rgba(255,95,160,0.2)', color: 'var(--accent-3)' }}
        >
          ⚠ {error} {xmtpError && `| XMTP Error: ${xmtpError}`}
        </div>
      )}

      {/* Messages */}
      <ChatWindow messages={messages} myAddress={myAddress ?? ''} isLoading={isLoading} />

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        isSending={isSending}
        disabled={!canSend}
        placeholder={
          !isKeyLoaded
            ? 'Keys not loaded — go to auth first'
            : !peerPubKeyB64
            ? 'Peer has no registered public key'
            : 'Type an encrypted message…'
        }
      />
    </motion.div>
  )
}
