'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  generateKeyPair,
  generateEphemeralSessionKey,
  pubKeyToBase64,
  base64ToPubKey,
  type KeyPair,
  type SessionKey,
} from '@/lib/crypto'
import { encryptPrivateKey, decryptPrivateKey } from '@/lib/password'
import { savePrivateKey, loadKeyRecord, type KeyRecord } from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  Global Crypto State — Persists securely in memory across route changes
// ─────────────────────────────────────────────────────────────────────────────

interface CryptoState {
  keyPair:      KeyPair | null
  publicKeyB64: string | null
  sessionKey:   SessionKey | null
  isKeyLoaded:  boolean
  error:        string | null
}

const DEFAULT_STATE: CryptoState = {
  keyPair:      null,
  publicKeyB64: null,
  sessionKey:   null,
  isKeyLoaded:  false,
  error:        null,
}

function getGlobalState(): CryptoState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  if (!(window as any).__CRYPTO_STATE) {
    (window as any).__CRYPTO_STATE = DEFAULT_STATE
  }
  return (window as any).__CRYPTO_STATE
}

const listeners = new Set<(state: CryptoState) => void>()

function setGlobalState(update: Partial<CryptoState>) {
  if (typeof window === 'undefined') return
  const current = getGlobalState()
  const next = { ...current, ...update }
  ;(window as any).__CRYPTO_STATE = next
  listeners.forEach((listener) => listener(next))
}

export function useCrypto() {
  const [state, setState] = useState<CryptoState>(getGlobalState())

  useEffect(() => {
    // In case state changed between render and effect
    setState(getGlobalState())
    listeners.add(setState)
    return () => { listeners.delete(setState) }
  }, [])

  /**
   * Generate a new key pair, encrypt with password, save to IndexedDB.
   * Returns the base64 public key for on-chain registration.
   */
  const generateAndSave = useCallback(async (password: string): Promise<string> => {
    const keyPair = generateKeyPair()
    const publicKeyB64 = pubKeyToBase64(keyPair.publicKey)
    const encryptedPrivateKey = await encryptPrivateKey(keyPair.secretKey, password)

    await savePrivateKey(encryptedPrivateKey, publicKeyB64)

    const session = generateEphemeralSessionKey()

    setGlobalState({
      keyPair,
      publicKeyB64,
      sessionKey: session,
      isKeyLoaded: true,
      error: null,
    })

    return publicKeyB64
  }, [])

  /**
   * Load keys from IndexedDB by decrypting with the user's password.
   * Returns true if successful, false if password is wrong.
   */
  const loadKey = useCallback(async (password: string): Promise<boolean> => {
    try {
      const record = await loadKeyRecord()
      if (!record) {
        setGlobalState({ error: 'No key found in storage' })
        return false
      }

      const secretKey = await decryptPrivateKey(record.encryptedPrivateKey, password)
      const publicKey = base64ToPubKey(record.publicKey)
      const session   = generateEphemeralSessionKey()

      setGlobalState({
        keyPair:      { publicKey, secretKey },
        publicKeyB64: record.publicKey,
        sessionKey:   session,
        isKeyLoaded:  true,
        error:        null,
      })

      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to unlock keys'
      setGlobalState({ error: msg })
      return false
    }
  }, [])

  /**
   * Check if a key exists in storage (without decrypting).
   */
  const checkKeyExists = useCallback(async (): Promise<KeyRecord | undefined> => {
    return loadKeyRecord()
  }, [])

  /**
   * Rotate the ephemeral session key (new fingerprint per conversation).
   */
  const rotateSessionKey = useCallback(() => {
    const session = generateEphemeralSessionKey()
    setGlobalState({ sessionKey: session })
    return session
  }, [])

  /**
   * Clear in-memory keys (called on logout/lock).
   */
  const clearKeys = useCallback(() => {
    setGlobalState({
      keyPair:      null,
      publicKeyB64: null,
      sessionKey:   null,
      isKeyLoaded:  false,
      error:        null,
    })
  }, [])

  return {
    ...state,
    generateAndSave,
    loadKey,
    checkKeyExists,
    rotateSessionKey,
    clearKeys,
  }
}
