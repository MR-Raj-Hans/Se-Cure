// ─────────────────────────────────────────────────────────────────────────────
//  Password-Based Key Derivation — PBKDF2 + AES-GCM
//  Uses Web Crypto API. Runs in browser only (no server).
//  Security:
//  ✅ 200,000 PBKDF2 iterations
//  ✅ AES-GCM with 96-bit random IV per encryption
//  ✅ Output is base64-encoded (salt || iv || ciphertext) for IndexedDB storage
// ─────────────────────────────────────────────────────────────────────────────

const PBKDF2_ITERATIONS = 200_000
const PBKDF2_HASH       = 'SHA-256'
const AES_KEY_LENGTH    = 256
const GCM_IV_LENGTH     = 12

/**
 * Derive an AES-GCM CryptoKey from a user password using PBKDF2.
 * We use .buffer to ensure plain ArrayBuffer (not SharedArrayBuffer) for Web Crypto compat.
 */
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder   = new TextEncoder()
  const rawPass   = encoder.encode(password)

  const baseKey = await crypto.subtle.importKey(
    'raw',
    rawPass.buffer as ArrayBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name:       'PBKDF2',
      salt:       salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash:       PBKDF2_HASH,
    },
    baseKey,
    { name: 'AES-GCM', length: AES_KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * Encrypt a private key (Uint8Array) with a password.
 * Returns base64(salt || iv || ciphertext) — safe to store in IndexedDB.
 */
export async function encryptPrivateKey(
  secretKey: Uint8Array,
  password: string
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv   = crypto.getRandomValues(new Uint8Array(GCM_IV_LENGTH))
  const aesKey = await deriveKey(password, salt)

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    aesKey,
    secretKey.buffer as ArrayBuffer
  )

  // Concatenate: [16 bytes salt] + [12 bytes iv] + [ciphertext]
  const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength)
  combined.set(salt, 0)
  combined.set(iv, salt.length)
  combined.set(new Uint8Array(ciphertext), salt.length + iv.length)

  return btoa(String.fromCharCode(...combined))
}

/**
 * Decrypt a stored private key using the user's password.
 * @throws Error if password is wrong or data is corrupted
 */
export async function decryptPrivateKey(
  encryptedBase64: string,
  password: string
): Promise<Uint8Array> {
  const combined = Uint8Array.from(atob(encryptedBase64), (c) => c.charCodeAt(0))

  const salt       = combined.slice(0, 16)
  const iv         = combined.slice(16, 28) // 16 + 12
  const ciphertext = combined.slice(28)

  const aesKey = await deriveKey(password, salt)

  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      aesKey,
      ciphertext.buffer as ArrayBuffer
    )
    return new Uint8Array(decrypted)
  } catch {
    throw new Error('Incorrect password or corrupted key data')
  }
}
