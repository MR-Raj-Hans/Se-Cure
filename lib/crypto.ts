import nacl from 'tweetnacl'
import { encodeBase64, decodeBase64 } from 'tweetnacl-util'

// ─────────────────────────────────────────────────────────────────────────────
//  Se-Cure Crypto Engine — TweetNaCl X25519 + XSalsa20-Poly1305
//
//  NOTE: We use native TextEncoder/TextDecoder instead of tweetnacl-util's
//  encodeUTF8/decodeUTF8 to avoid Uint8Array<ArrayBufferLike> type conflicts
//  with strict TypeScript 5+.
//
//  Security Rules:
//  ✅ ONLY nacl.randomBytes() for randomness — NEVER Math.random()
//  ✅ Private keys NEVER stored in plaintext — always PBKDF2+AES-GCM encrypted
//  ✅ Ephemeral session keys stay in memory only — discarded on tab close
// ─────────────────────────────────────────────────────────────────────────────

/** Encode a UTF-8 string to Uint8Array using native Web API */
function utf8Encode(str: string): Uint8Array {
  return new TextEncoder().encode(str)
}

/** Decode a Uint8Array to UTF-8 string using native Web API */
function utf8Decode(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes)
}

// ─── Types ────────────────────────────────────────────────────────────────────

export class DecryptionError extends Error {
  constructor(message = 'Failed to decrypt message. The key may be wrong or the message corrupted.') {
    super(message)
    this.name = 'DecryptionError'
  }
}

export interface KeyPair {
  publicKey: Uint8Array
  secretKey: Uint8Array
}

export interface SessionKey extends KeyPair {
  fingerprint: string  // hex string of first 8 bytes of public key
  createdAt:   number
}

export interface EncryptedPayload {
  nonce:      string  // base64
  ciphertext: string  // base64
}

// ─── Key Generation ───────────────────────────────────────────────────────────

/** Generate a new X25519 key pair for persistent identity. */
export function generateKeyPair(): KeyPair {
  return nacl.box.keyPair()
}

/**
 * Generate an ephemeral session key pair (memory-only).
 * This is DISCARDED when the tab closes — never persisted.
 */
export function generateEphemeralSessionKey(): SessionKey {
  const pair        = nacl.box.keyPair()
  const fingerprint = Array.from(pair.publicKey.slice(0, 8))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  return {
    publicKey:  pair.publicKey,
    secretKey:  pair.secretKey,
    fingerprint,
    createdAt:  Date.now(),
  }
}

// ─── Encryption ───────────────────────────────────────────────────────────────

/**
 * Encrypt a plaintext message using NaCl box (X25519 Diffie-Hellman +
 * XSalsa20-Poly1305 authenticated encryption).
 * Returns a base64-encoded JSON payload.
 */
export function encryptMessage(
  message:         string,
  recipientPubKey: Uint8Array,
  senderSecretKey: Uint8Array
): string {
  const nonce        = nacl.randomBytes(nacl.box.nonceLength)  // 24 bytes
  const messageBytes = utf8Encode(message)
  const ciphertext   = nacl.box(messageBytes, nonce, recipientPubKey, senderSecretKey)

  if (!ciphertext) throw new Error('Encryption failed')

  const payload: EncryptedPayload = {
    nonce:      encodeBase64(nonce),
    ciphertext: encodeBase64(ciphertext),
  }

  // Outer base64 encode ensures the payload is a safe transport string
  return encodeBase64(utf8Encode(JSON.stringify(payload)))
}

/**
 * Decrypt a NaCl box payload.
 * @throws DecryptionError if the key is wrong or data is corrupted
 */
export function decryptMessage(
  payloadBase64:      string,
  senderPubKey:       Uint8Array,
  recipientSecretKey: Uint8Array
): string {
  try {
    const rawBytes    = decodeBase64(payloadBase64)
    const payloadJson = utf8Decode(rawBytes)
    const payload: EncryptedPayload = JSON.parse(payloadJson)

    const nonce      = decodeBase64(payload.nonce)
    const ciphertext = decodeBase64(payload.ciphertext)
    const decrypted  = nacl.box.open(ciphertext, nonce, senderPubKey, recipientSecretKey)

    if (!decrypted) throw new DecryptionError()

    return utf8Decode(decrypted)
  } catch (err) {
    if (err instanceof DecryptionError) throw err
    throw new DecryptionError()
  }
}

// ─── Key Format Utilities ─────────────────────────────────────────────────────

/** Serialize a Uint8Array public key to base64 for on-chain storage */
export function pubKeyToBase64(pubKey: Uint8Array): string {
  return encodeBase64(pubKey)
}

/** Deserialize a base64 public key (from chain) to Uint8Array */
export function base64ToPubKey(str: string): Uint8Array {
  return decodeBase64(str)
}

/** Compute a short hex fingerprint from a public key */
export function computeFingerprint(pubKey: Uint8Array): string {
  return Array.from(pubKey.slice(0, 8))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Truncate a base64 public key string for display */
export function truncatePubKey(base64Key: string, chars = 16): string {
  if (base64Key.length <= chars) return base64Key
  return `${base64Key.slice(0, chars)}…`
}
