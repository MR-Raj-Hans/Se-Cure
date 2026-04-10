'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { type Client } from '@xmtp/xmtp-js'
import {
  fetchMessages,
  sendEncryptedMessage,
  streamMessages,
} from '@/lib/messaging'
import {
  encryptMessage,
  decryptMessage,
  DecryptionError,
  type KeyPair,
  type SessionKey,
} from '@/lib/crypto'
import { base64ToPubKey } from '@/lib/crypto'
import {
  saveMessage,
  getMessages,
  buildConversationId,
  type MessageRecord,
} from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  useMessages — Per-conversation message state with encryption + XMTP streaming
// ─────────────────────────────────────────────────────────────────────────────

interface UseMessagesOptions {
  xmtp:               Client | null
  peerAddress:        string
  myAddress:          string
  myKeyPair:          KeyPair | null
  peerPublicKeyB64:   string | null
  sessionKey:         SessionKey | null
}

export interface DisplayMessage {
  id:              number | string
  sender:          string
  text:            string
  timestamp:       number
  isMine:          boolean
  fingerprint:     string
  decryptionFailed?: boolean
}

export function useMessages({
  xmtp,
  peerAddress,
  myAddress,
  myKeyPair,
  peerPublicKeyB64,
  sessionKey,
}: UseMessagesOptions) {
  const [messages,    setMessages]    = useState<DisplayMessage[]>([])
  const [isSending,   setIsSending]   = useState(false)
  const [isLoading,   setIsLoading]   = useState(true)
  const [error,       setError]       = useState<string | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const conversationId = buildConversationId(myAddress, peerAddress)

  /** Attempt to decrypt an encrypted payload, returning decrypted text or error flag */
  const tryDecrypt = useCallback(
    (
      payload: string,
      senderAddress: string
    ): { text: string; failed: boolean } => {
      if (!myKeyPair) return { text: '[Key not loaded]', failed: true }

      try {
        const isMine = senderAddress.toLowerCase() === myAddress.toLowerCase()

        if (isMine) {
          // Self-sent: we encrypted to peer's key using our secret
          // DecryptionError is expected here for sent messages — show as plaintext from DB
          return { text: '[Sent message]', failed: false }
        }

        if (!peerPublicKeyB64)
          return { text: '[Peer key not found]', failed: true }

        const peerPubKey = base64ToPubKey(peerPublicKeyB64)
        const text = decryptMessage(payload, peerPubKey, myKeyPair.secretKey)
        return { text, failed: false }
      } catch (err) {
        if (err instanceof DecryptionError) {
          return { text: '[Decryption failed — key mismatch or corrupted]', failed: true }
        }
        return { text: '[Unknown error]', failed: true }
      }
    },
    [myKeyPair, myAddress, peerPublicKeyB64]
  )

  /** Convert a MessageRecord to DisplayMessage */
  const toDisplayMessage = useCallback(
    (record: MessageRecord): DisplayMessage => ({
      id:              record.id ?? `${record.timestamp}-${record.sender}`,
      sender:          record.sender,
      text:            record.decryptedText || tryDecrypt(record.encryptedPayload, record.sender).text,
      timestamp:       record.timestamp,
      isMine:          record.sender.toLowerCase() === myAddress.toLowerCase(),
      fingerprint:     record.sessionKeyFingerprint,
      decryptionFailed: record.decryptedText?.startsWith('[') ?? false,
    }),
    [myAddress, tryDecrypt]
  )

  /** Load stored messages from IndexedDB on mount */
  useEffect(() => {
    if (!myAddress || !peerAddress) return

    const load = async () => {
      setIsLoading(true)
      const stored = await getMessages(conversationId)
      setMessages(stored.map(toDisplayMessage))
      setIsLoading(false)
    }

    load()
  }, [conversationId, myAddress, peerAddress, toDisplayMessage])

  /** Set up XMTP stream on mount, cleanup on unmount */
  useEffect(() => {
    if (!xmtp || !myKeyPair || !peerAddress) return

    const setupStream = async () => {
      // Fetch historical XMTP messages first
      try {
        const history = await fetchMessages(xmtp, peerAddress)
        for (const msg of history) {
          const payload = msg.content as string
          const { text, failed } = tryDecrypt(payload, msg.senderAddress)

          const record: Omit<MessageRecord, 'id'> = {
            conversationId,
            sender:                msg.senderAddress,
            encryptedPayload:      payload,
            decryptedText:         text,
            timestamp:             msg.sent.getTime(),
            sessionKeyFingerprint: sessionKey?.fingerprint ?? 'unknown',
            xmtpId:                msg.id,
          }

          await saveMessage(record)
        }

        const stored = await getMessages(conversationId)
        setMessages(stored.map(toDisplayMessage))
      } catch {
        // History fetch failed — stream will still work
      }

      // Start live stream
      const cleanup = await streamMessages(xmtp, peerAddress, async (xmtpMsg) => {
        const payload = xmtpMsg.content as string
        const { text, failed } = tryDecrypt(payload, xmtpMsg.senderAddress)

        const record: Omit<MessageRecord, 'id'> = {
          conversationId,
          sender:                xmtpMsg.senderAddress,
          encryptedPayload:      payload,
          decryptedText:         text,
          timestamp:             xmtpMsg.sent.getTime(),
          sessionKeyFingerprint: sessionKey?.fingerprint ?? 'unknown',
          xmtpId:                xmtpMsg.id,
        }

        await saveMessage(record)

        const display: DisplayMessage = {
          id:              xmtpMsg.id,
          sender:          xmtpMsg.senderAddress,
          text:            failed ? '[Decryption failed]' : text,
          timestamp:       xmtpMsg.sent.getTime(),
          isMine:          xmtpMsg.senderAddress.toLowerCase() === myAddress.toLowerCase(),
          fingerprint:     sessionKey?.fingerprint ?? 'unknown',
          decryptionFailed: failed,
        }

        setMessages((prev) => {
          // Deduplicate by id
          if (prev.some((m) => m.id === xmtpMsg.id)) return prev
          return [...prev, display]
        })
      })

      cleanupRef.current = cleanup
    }

    setupStream()

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
    }
  }, [xmtp, peerAddress, myKeyPair, conversationId, sessionKey, tryDecrypt, toDisplayMessage, myAddress])

  /** Send an encrypted message */
  const sendMessage = useCallback(
    async (plaintext: string) => {
      if (!xmtp || !myKeyPair || !peerPublicKeyB64) {
        setError('Cannot send: missing XMTP client or keys')
        return
      }

      setIsSending(true)
      setError(null)

      try {
        const peerPubKey = base64ToPubKey(peerPublicKeyB64)
        const payload    = encryptMessage(plaintext, peerPubKey, myKeyPair.secretKey)

        await sendEncryptedMessage(xmtp, peerAddress, payload)

        // Save sent message locally (with plaintext for display)
        const record: Omit<MessageRecord, 'id'> = {
          conversationId,
          sender:                myAddress,
          encryptedPayload:      payload,
          decryptedText:         plaintext,
          timestamp:             Date.now(),
          sessionKeyFingerprint: sessionKey?.fingerprint ?? 'unknown',
        }

        await saveMessage(record)

        const display: DisplayMessage = {
          id:          `sent-${Date.now()}`,
          sender:      myAddress,
          text:        plaintext,
          timestamp:   Date.now(),
          isMine:      true,
          fingerprint: sessionKey?.fingerprint ?? 'unknown',
        }

        setMessages((prev) => [...prev, display])
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Send failed'
        setError(msg)
      } finally {
        setIsSending(false)
      }
    },
    [xmtp, myKeyPair, peerPublicKeyB64, peerAddress, myAddress, conversationId, sessionKey]
  )

  return {
    messages,
    isSending,
    isLoading,
    error,
    sendMessage,
  }
}
